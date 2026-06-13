// Shim for electron — replaces Electron APIs with web-compatible equivalents
import { resolve } from 'node:path'

// Injected by vite define
declare const __APP_VERSION__: string

import { WebSocket } from 'ws'

const TAG = '[electron-shim]'

const appDataDir = process.env.APP_DATA_DIR || resolve(process.cwd(), 'AppData')

// Electron-specific process extensions
;(process as any).resourcesPath = process.env.APP_RESOURCES_DIR || resolve(process.cwd(), 'resources')

// ====================== Utility ======================
const _log = (name: string, ...args: any[]) => {
  console.log(`${TAG} ${name}`, ...args)
}

_log('resourcesPath: ', process.resourcesPath)

// ====================== IPC Handler Registry ======================
type IpcHandler = (event: any, ...args: any[]) => Promise<any> | any

const invokeHandlers = new Map<string, IpcHandler>()
const pushHandlers = new Map<string, IpcHandler>()

// ====================== Client Subscription Tracking ======================
const channelSubscribers = new Map<string, Set<WebSocket>>()
const clientSubscriptions = new Map<WebSocket, Set<string>>()

function clientSub(ws: WebSocket, channel: string): void {
  let subs = channelSubscribers.get(channel)
  if (!subs) {
    subs = new Set()
    channelSubscribers.set(channel, subs)
  }
  subs.add(ws)
  let chs = clientSubscriptions.get(ws)
  if (!chs) {
    chs = new Set()
    clientSubscriptions.set(ws, chs)
  }
  chs.add(channel)
}

function clientUnsub(ws: WebSocket, channel: string): void {
  channelSubscribers.get(channel)?.delete(ws)
  clientSubscriptions.get(ws)?.delete(channel)
}

function cleanupClient(ws: WebSocket): void {
  const chs = clientSubscriptions.get(ws)
  if (chs) {
    for (const ch of chs) channelSubscribers.get(ch)?.delete(ws)
  }
  clientSubscriptions.delete(ws)
}

function wsSend(ws: WebSocket, msg: object): void {
  if (ws.readyState === WebSocket.OPEN) {
    const json = JSON.stringify(msg)
    _log('wsSend', json)
    ws.send(json)
  }
}

export function broadcastToChannel(channel: string, ...args: any[]): void {
  const subs = channelSubscribers.get(channel)
  if (subs) {
    const data = JSON.stringify({ type: 'push', channel, args })
    _log(`broadcastToChannel: subs.count=${subs.size}, channel=${channel}, args=[${args}]`)
    for (const ws of subs) {
      if (ws.readyState === WebSocket.OPEN) ws.send(data)
    }
  }
}

// ====================== WebContents ======================

let _wcIdCounter = 0
let __wsConnectionIdCounter = 0

export class WebContents {
  readonly id: number
  readonly session: Record<string, any> = _createSessionObj()
  #destroyed = false
  #destroyHandlers = new Set<(...args: any[]) => void>()
  #eventHandlers = new Map<string, Set<(...args: any[]) => void>>()
  #ws: WebSocket | null

  constructor(ws: WebSocket | null) {
    this.id = ++_wcIdCounter
    this.#ws = ws
    if (ws) {
      ws.on('close', () => this.#markDestroyed())
      ws.on('error', () => {})
    }
  }

  #fireEvent(event: string) {
    const hs = this.#eventHandlers.get(event)
    if (hs)
      hs.forEach((h) => {
        try {
          h()
        } catch {}
      })
  }

  #markDestroyed() {
    if (this.#destroyed) return
    this.#destroyed = true
    this.#destroyHandlers.forEach((h) => {
      try {
        h()
      } catch {}
    })
    this.#destroyHandlers.clear()
    this.#fireEvent('destroyed')
    this.#eventHandlers.clear()
  }

  isDestroyed() {
    return this.#destroyed || (this.#ws ? this.#ws.readyState === (3 as any) : false)
  }

  isCrashed() {
    return false
  }

  send(channel: string, ...args: any[]) {
    if (this.#destroyed) return
    if (this.#ws && this.#ws.readyState === WebSocket.OPEN) {
      this.#ws.send(JSON.stringify({ type: 'push', channel, args }))
    } else if (!this.#ws) {
      broadcastToChannel(channel, ...args)
    }
  }

  on(event: string, handler: (...args: any[]) => void) {
    let hs = this.#eventHandlers.get(event)
    if (!hs) {
      hs = new Set()
      this.#eventHandlers.set(event, hs)
    }
    hs.add(handler)
  }

  once(event: string, handler: (...args: any[]) => void) {
    if (event === 'destroyed') {
      this.#destroyHandlers.add(handler)
    }
  }

  setWindowOpenHandler(..._args: any[]) {}
  setUserAgent(_ua: string) {}
  getUserAgent() {
    return ''
  }
  getURL() {
    return ''
  }
  reload() {}
  loadURL(...args: any[]) {
    _log('webContents.loadURL', ...args)
  }
  executeJavaScript(_code: string): Promise<any> {
    return Promise.resolve()
  }
  openDevTools() {}
  closeDevTools() {}
  toggleDevTools() {}
  setIgnoreMenuShortcuts(..._args: any[]) {}

  getAllWebContents(): WebContents[] {
    return [webContents]
  }
}

// Singleton webContents for broadcasting
export const webContents = new WebContents(null)

// ====================== Setup IPC on unified WSS ======================
export function setupIpcWs(unifiedWss: any): void {
  if ((globalThis as any).__ipcWsSet) return
  ;(globalThis as any).__ipcWsSet = true
  console.log(`${TAG} [ipc-ws] setupIpcWs on unified WSS`)

  // Register connection ID query handler (uses event.connectionId per-request)
  invokeHandlers.set('server-redux:get-connection-id', async (event: any) => {
    return event.connectionId ?? 0
  })

  unifiedWss.on('connection', (ws: WebSocket, req: any) => {
    if (!(req.url || '').startsWith('/socket/ipc')) return

    const connectionId = ++__wsConnectionIdCounter
    ;(ws as any).__connectionId = connectionId
    console.log(`${TAG} [ipc-ws] client connected, id=${connectionId}`)
    clientSubscriptions.set(ws, new Set())

    const sender = new WebContents(ws)

    ws.on('message', (raw) => {
      let msg: any
      try {
        msg = JSON.parse(raw.toString())
      } catch {
        return
      }
      console.log(`${TAG} [ipc-ws] message:`, msg.type, msg.channel || '[]', msg.args || '[]')

      const event = { sender, connectionId }

      switch (msg.type) {
        case 'invoke': {
          const handler = invokeHandlers.get(msg.channel)
          if (handler) {
            try {
              Promise.resolve(handler(event, ...(msg.args ?? [])))
                .then((result) => wsSend(ws, { type: 'invoke-response', id: msg.id, result }))
                .catch((err) => wsSend(ws, { type: 'invoke-error', id: msg.id, error: err?.message ?? String(err) }))
            } catch (syncErr: any) {
              wsSend(ws, { type: 'invoke-error', id: msg.id, error: syncErr?.message ?? String(syncErr) })
            }
          } else {
            wsSend(ws, { type: 'invoke-error', id: msg.id, error: `No handler for: ${msg.channel}` })
          }
          break
        }
        case 'send': {
          const handler = pushHandlers.get(msg.channel) ?? invokeHandlers.get(msg.channel)
          if (handler) {
            try {
              Promise.resolve(handler(event, ...(msg.args ?? []))).catch(() => {})
            } catch {
              /* ignore sync errors for fire-and-forget */
            }
          }
          break
        }
        case 'subscribe':
          if (msg.channel) clientSub(ws, msg.channel)
          break
        case 'unsubscribe':
          if (msg.channel) clientUnsub(ws, msg.channel)
          break
      }
    })

    ws.on('close', () => {
      cleanupClient(ws)
      console.log(`${TAG} [ipc-ws] client disconnected, id=${connectionId}`)
    })

    ws.on('error', () => {
      /* close follows */
    })
  })
}

// ====================== ipcMain ======================
export const ipcMain: Record<string, any> = {
  handle(channel: string, handler: IpcHandler) {
    console.log(`${TAG} ipcMain.handle:`, channel)
    invokeHandlers.set(channel, handler)
  },
  handleOnce(channel: string, handler: IpcHandler) {
    console.log(`${TAG} ipcMain.handleOnce:`, channel)
    const once: IpcHandler = (event, ...args) => {
      invokeHandlers.delete(channel)
      return handler(event, ...args)
    }
    invokeHandlers.set(channel, once)
  },
  on(channel: string, handler: IpcHandler) {
    console.log(`${TAG} ipcMain.on:`, channel)
    pushHandlers.set(channel, handler)
  },
  once(...args: any[]) {
    _log('ipcMain.once', ...args)
  },
  removeHandler(channel: string) {
    invokeHandlers.delete(channel)
  },
  removeAllListeners(channel?: string) {
    if (channel) {
      invokeHandlers.delete(channel)
      pushHandlers.delete(channel)
    } else {
      invokeHandlers.clear()
      pushHandlers.clear()
    }
  },
  broadcast(channel: string, ...args: any[]) {
    broadcastToChannel(channel, ...args)
  }
}

// ====================== app ======================
export const app: Record<string, any> = {
  getPath: (name: string) => resolve(appDataDir, name),
  setPath: (...args: any[]) => {
    _log('app.setPath', ...args)
  },
  getName: () => 'Cherry Studio for Web',
  getVersion: () => __APP_VERSION__,
  getLocale: () => 'en-US',
  isPackaged: true,
  on: (...args: any[]) => {
    _log('app.on', ...args)
  },
  whenReady: async () => {
    console.log(`${TAG} app.whenReady`)
  },
  quit: () => {
    _log('app.quit → ignored (web server)')
  },
  exit: (code?: number) => {
    _log('app.exit', code)
  },
  getAppPath: () => resolve(__dirname),
  setProxy: () => Promise.resolve(),
  requestSingleInstanceLock: () => true,
  setAsDefaultProtocolClient: (..._args: any[]) => {
    _log('app.setAsDefaultProtocolClient', ..._args)
  },
  disableHardwareAcceleration: () => {
    _log('app.disableHardwareAcceleration')
  },
  commandLine: {
    getSwitchValue: (...args: any[]) => {
      _log('app.commandLine.getSwitchValue', ...args)
      return ''
    },
    appendSwitch: (...args: any[]) => {
      _log('app.commandLine.appendSwitch', ...args)
    }
  }
}

// ====================== BrowserWindow ======================

let _bwIdCounter = 0

export class BrowserWindow {
  readonly id: number
  webContents: WebContents
  #destroyed = false

  static getAllWindows() {
    return [_defaultWin]
  }
  static fromWebContents() {
    return _defaultWin
  }

  constructor(...args: any[]) {
    this.id = Math.floor(Math.random() * 100000) + ++_bwIdCounter
    this.webContents = new WebContents(null)
    _log('BrowserWindow.constructor', ...args)
  }

  isDestroyed() {
    return this.#destroyed
  }
  loadURL(...args: any[]) {
    _log('BrowserWindow.loadURL', ...args)
    return Promise.resolve()
  }
  loadFile(...args: any[]) {
    _log('BrowserWindow.loadFile', ...args)
    return Promise.resolve()
  }
  on(...args: any[]) {
    _log('BrowserWindow.on', ...args)
  }
  once(...args: any[]) {
    _log('BrowserWindow.once', ...args)
  }
  show() {
    _log('BrowserWindow.show')
  }
  hide() {
    _log('BrowserWindow.hide')
  }
  close() {
    _log('BrowserWindow.close')
  }
  destroy() {
    this.#destroyed = true
    _log('BrowserWindow.destroy')
  }
  focus() {
    _log('BrowserWindow.focus')
  }
  blur() {
    _log('BrowserWindow.blur')
  }
  minimize() {
    _log('BrowserWindow.minimize')
  }
  maximize() {
    _log('BrowserWindow.maximize')
  }
  setSize(..._args: any[]) {}
  setPosition(..._args: any[]) {}
  getSize() {
    return [800, 600]
  }
  getPosition() {
    return [0, 0]
  }
  setAlwaysOnTop(...args: any[]) {
    _log('BrowserWindow.setAlwaysOnTop', ...args)
  }
  setVisibleOnAllWorkspaces(...args: any[]) {
    _log('BrowserWindow.setVisibleOnAllWorkspaces', ...args)
  }
  setSkipTaskbar(...args: any[]) {
    _log('BrowserWindow.setSkipTaskbar', ...args)
  }
  setTitle(...args: any[]) {
    _log('BrowserWindow.setTitle', ...args)
  }
  getTitle() {
    return ''
  }
  setWindowButtonVisibility(..._args: any[]) {}
  isFocused(): boolean {
    return true
  }
  isMaximized(): boolean {
    return true
  }
  setMinimumSize(width: number, height: number) {}
  isFullScreen() {}
}

const _defaultWin = new BrowserWindow()

// ====================== shell ======================
export const shell: Record<string, any> = {
  openExternal: (...args: any[]) => {
    _log('shell.openExternal', ...args)
  },
  openPath: (...args: any[]) => {
    _log('shell.openPath', ...args)
  },
  showItemInFolder: (...args: any[]) => {
    _log('shell.showItemInFolder', ...args)
  }
}

// ====================== dialog ======================
export const dialog: Record<string, any> = {
  showOpenDialog: (...args: any[]) => {
    _log('dialog.showOpenDialog', ...args)
    return Promise.resolve({ canceled: true, filePaths: [] })
  },
  showSaveDialog: (...args: any[]) => {
    _log('dialog.showSaveDialog', ...args)
    return Promise.resolve({ canceled: true, filePath: '' })
  },
  showMessageBox: (...args: any[]) => {
    _log('dialog.showMessageBox', ...args)
    return Promise.resolve({ response: 0 })
  },
  showErrorBox: (title: string, content: string) => {
    _log('dialog.showErrorBox', title, content)
  }
}

// ====================== nativeTheme ======================
const _nativeThemeEvents = new Map<string, Set<(...args: any[]) => void>>()
let _themeSource = 'system'
let _shouldUseDarkColors = false

function _fireNativeThemeUpdated(): void {
  const hs = _nativeThemeEvents.get('updated')
  if (hs)
    hs.forEach((h) => {
      try {
        h()
      } catch {
        /* isolate */
      }
    })
}

export const nativeTheme: Record<string, any> = {
  get themeSource() {
    return _themeSource
  },
  set themeSource(val) {
    if (val === _themeSource) return
    _themeSource = val
    if (val === 'dark') {
      _shouldUseDarkColors = true
      _fireNativeThemeUpdated()
    } else if (val === 'light') {
      _shouldUseDarkColors = false
      _fireNativeThemeUpdated()
    }
    // 'system': keep current shouldUseDarkColors, don't fire —
    // the server has no OS preference to detect
  },
  get shouldUseDarkColors() {
    return _shouldUseDarkColors
  },
  set shouldUseDarkColors(val) {
    _shouldUseDarkColors = val
  },
  on(event: string, handler: (...args: any[]) => void) {
    let hs = _nativeThemeEvents.get(event)
    if (!hs) {
      hs = new Set()
      _nativeThemeEvents.set(event, hs)
    }
    hs.add(handler)
  },
  removeListener(event: string, handler: (...args: any[]) => void) {
    _nativeThemeEvents.get(event)?.delete(handler)
  },
  removeAllListeners(event?: string) {
    if (event) _nativeThemeEvents.delete(event)
    else _nativeThemeEvents.clear()
  }
}
export type NativeTheme = typeof nativeTheme

// ====================== session ======================
function _createSessionObj(): Record<string, any> {
  let _ua = ''
  let _beforeSendHeaders: ((details: any, cb: any) => void) | null = null
  return {
    getUserAgent: () => _ua,
    setUserAgent: (ua: string) => {
      _ua = ua
    },
    setPermissionRequestHandler: (..._args: any[]) => {},
    flushStorageData: () => {},
    closeAllConnections: () => {},
    setProxy: () => Promise.resolve(),
    cookies: {
      flushStore: () => Promise.resolve()
    },
    webRequest: {
      onBeforeSendHeaders(handler: ((details: any, cb: any) => void) | null) {
        _beforeSendHeaders = handler
      },
      onHeadersReceived(filter: any, listener: any) {}
    }
  }
}
export const session: Record<string, any> = {
  defaultSession: _createSessionObj(),
  fromPartition: (...args: any[]) => {
    _log('session.fromPartition', ...args)
    return _createSessionObj()
  }
}

// ====================== net ======================
export const net: Record<string, any> = {
  request: (...args: any[]) => {
    _log('net.request', ...args)
    return {}
  },
  fetch: (...args: any[]) => {
    _log('net.fetch', ...args)
    return globalThis.fetch(...args)
  }
}

// ====================== clipboard ======================
export const clipboard: Record<string, any> = {
  writeText: (...args: any[]) => {
    _log('clipboard.writeText', ...args)
  },
  readText: (...args: any[]) => {
    _log('clipboard.readText', ...args)
    return ''
  }
}

// ====================== screen ======================
export const screen: Record<string, any> = {
  getPrimaryDisplay: (...args: any[]) => {
    _log('screen.getPrimaryDisplay', ...args)
    return {}
  },
  getAllDisplays: (...args: any[]) => {
    _log('screen.getAllDisplays', ...args)
    return []
  }
}

// ====================== systemPreferences ======================
export const systemPreferences: Record<string, any> = {
  isTrustedAccessibilityClient: (...args: any[]) => {
    _log('systemPreferences.isTrustedAccessibilityClient', ...args)
    return false
  }
}

// ====================== globalShortcut ======================
export const globalShortcut: Record<string, any> = {
  register: (...args: any[]) => {
    _log('globalShortcut.register', ...args)
  },
  unregister: (...args: any[]) => {
    _log('globalShortcut.unregister', ...args)
  }
}

// ====================== Menu ======================
export const Menu: any = class {
  static buildFromTemplate(...args: any[]) {
    _log('Menu.buildFromTemplate', ...args)
    return { popup() {} }
  }
  static setApplicationMenu(...args: any[]) {
    _log('Menu.setApplicationMenu', ...args)
  }
}

// ====================== Tray ======================
export const Tray: any = class {
  constructor(...args: any[]) {
    _log('Tray.constructor', ...args)
  }
  setToolTip(...args: any[]) {
    _log('Tray.setToolTip', ...args)
  }
  setContextMenu(...args: any[]) {
    _log('Tray.setContextMenu', ...args)
  }
  destroy() {
    _log('Tray.destroy')
  }
  setImage(...args: any[]) {
    _log('Tray.setImage', ...args)
  }
  on(...args: any[]) {
    _log('Tray.on', ...args)
  }
}

// ====================== powerMonitor ======================
export const powerMonitor: Record<string, any> = {
  on: (...args: any[]) => {
    _log('powerMonitor.on', ...args)
  }
}

// ====================== safeStorage ======================
export const safeStorage: Record<string, any> = {
  isEncryptionAvailable: () => false,
  encryptString: (plain: string) => Buffer.from(plain, 'utf-8'),
  decryptString: (encrypted: Buffer) => encrypted.toString('utf-8')
}

// ====================== Notification ======================
export const Notification: any = class {
  title: string
  body: string
  private _handlers: Map<string, Set<(...args: any[]) => void>> = new Map()
  constructor(options: { title: string; body: string }) {
    this.title = options.title
    this.body = options.body
  }
  on(event: string, handler: (...args: any[]) => void) {
    let hs = this._handlers.get(event)
    if (!hs) {
      hs = new Set()
      this._handlers.set(event, hs)
    }
    hs.add(handler)
  }
  show() {
    _log('Notification.show', this.title, this.body)
  }
}

// ====================== BrowserView ======================
export const BrowserView: any = class {
  webContents: any
  constructor(options?: any) {
    _log('BrowserView.constructor', options)
    this.webContents = { ...webContents }
  }
  setBounds(...args: any[]) {
    _log('BrowserView.setBounds', ...args)
  }
  setAutoResize(...args: any[]) {
    _log('BrowserView.setAutoResize', ...args)
  }
  destroy() {
    _log('BrowserView.destroy')
  }
}

// ====================== crashReporter ======================
export const crashReporter: Record<string, any> = {
  start: (...args: any[]) => {
    _log('crashReporter.start', ...args)
  },
  addExtraParameter: (...args: any[]) => {
    _log('crashReporter.addExtraParameter', ...args)
  },
  removeExtraParameter: (...args: any[]) => {
    _log('crashReporter.removeExtraParameter', ...args)
  }
}

// ====================== NativeImage ======================

export class NativeImage {
  constructor(path: string | undefined) {}

  resize(size: any): NativeImage {
    return this
  }

  createFromPath(path: string): NativeImage {
    return new NativeImage(path)
  }

  setTemplateImage(option: boolean) {}
}

export const nativeImage = new NativeImage(undefined)

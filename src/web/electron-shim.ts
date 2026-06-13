export type OpenDialogOptions = any

// ====================== WebSocket IPC Client ======================

type Listener = (...args: any[]) => void

type PendingInvoke = {
  resolve: (value: any) => void
  reject: (error: Error) => void
  timer: ReturnType<typeof setTimeout>
}

type PendingSubscription = {
  channel: string
  attempts: number
  timer: ReturnType<typeof setTimeout> | null
}

const IPC_PATH = '/socket/ipc'
const INVOKE_TIMEOUT = 30000
const REGISTER_TIMEOUT = 15000
const MAX_REGISTER_ATTEMPTS = 3
const RECONNECT_BASE_MS = 1000
const RECONNECT_MAX_MS = 30000

// ---- Connection state machine ----
export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'ready'

let connectionState: ConnectionState = 'disconnected'
let connectionId: number | null = null
const connectionEventListeners = new Set<(state: ConnectionState, connectionId: number | null) => void>()

function emitConnectionEvent(): void {
  for (const handler of connectionEventListeners) {
    try {
      handler(connectionState, connectionId)
    } catch {
      /* isolate */
    }
  }
}

export function getConnectionState(): ConnectionState {
  return connectionState
}

export function getConnectionId(): number | null {
  return connectionId
}

export function onConnectionStateChange(
  handler: (state: ConnectionState, connectionId: number | null) => void
): () => void {
  connectionEventListeners.add(handler)
  // Fire immediately with current state
  try {
    handler(connectionState, connectionId)
  } catch {
    /* isolate */
  }
  return () => {
    connectionEventListeners.delete(handler)
  }
}

// ---- Connection state ----
let ws: WebSocket | null = null
let idCounter = 0
let reconnectAttempt = 0
let reconnectTimer: ReturnType<typeof setTimeout> | null = null

// ---- Persistent listener registry (never cleared, survives all reconnections) ----
const listeners = new Map<string, Set<Listener>>()

// ---- Pending subscriptions (channels waiting to be subscribed on next connection) ----
const pendingSubs = new Map<string, PendingSubscription>()

// ---- One-shot invoke promises ----
const pendingInvokes = new Map<string, PendingInvoke>()

// ---- Outgoing queues (flushed on connection open) ----
const invokeQueue: { id: string; channel: string; args: any[] }[] = []
const sendQueue: string[] = []

// ---- Utility ----

function wsUrl(): string {
  return `${location.protocol === 'https:' ? 'wss:' : 'ws:'}//${location.host}${IPC_PATH}`
}

function nextId(): string {
  return `ipc_${++idCounter}_${Date.now()}`
}

function jitter(baseMs: number): number {
  return baseMs + Math.random() * baseMs * 0.3
}

function wsSendData(data: string): void {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(data)
  }
}

function wsSendObj(msg: object): void {
  wsSendData(JSON.stringify(msg))
}

// ---- Registration tracking ----

function failSubscription(channel: string, reason: string): void {
  pendingSubs.delete(channel)
  // Listener stays registered — will be re-subscribed on next connection
  console.warn(`[ipc] Subscription ${reason}: ${channel}`)
}

function startSubscription(channel: string): void {
  // Already waiting for subscription on this connection cycle
  if (pendingSubs.has(channel)) return

  // If connected, send immediately — no tracking needed
  if (ws && ws.readyState === WebSocket.OPEN) {
    wsSendObj({ type: 'subscribe', channel })
    return
  }

  const entry: PendingSubscription = {
    channel,
    attempts: 0,
    timer: null
  }

  entry.timer = setTimeout(() => {
    failSubscription(channel, `timeout (${REGISTER_TIMEOUT}ms)`)
  }, REGISTER_TIMEOUT)

  pendingSubs.set(channel, entry)

  if (!ws || ws.readyState === WebSocket.CLOSED) {
    connect()
  }
}

// ---- Connection ----

function onWsOpen(): void {
  reconnectAttempt = 0

  // Set connected state (ID not yet available)
  connectionState = 'connected'
  connectionId = null
  emitConnectionEvent()

  // Step 1: Send pending subscription requests (tracks attempts / timeout)
  for (const [channel, sub] of pendingSubs) {
    if (sub.attempts >= MAX_REGISTER_ATTEMPTS) {
      failSubscription(channel, `exhausted (${MAX_REGISTER_ATTEMPTS} attempts)`)
      continue
    }
    sub.attempts++
    wsSendObj({ type: 'subscribe', channel })
    if (sub.timer) clearTimeout(sub.timer)
    pendingSubs.delete(channel)
  }

  // Step 2: Ensure ALL listener channels are subscribed.
  // Channels already handled above are no longer in pendingSubs, but channels
  // added by on() calls that happened while connected (or from prior connection
  // cycles whose trackers expired) still need to be sent.
  for (const channel of listeners.keys()) {
    // Skip channels already sent in step 1 (they were just deleted from pendingSubs)
    wsSendObj({ type: 'subscribe', channel })
  }

  // Step 3: Flush invoke queue (request-response messages)
  while (invokeQueue.length > 0) {
    const item = invokeQueue.shift()!
    wsSendObj({ type: 'invoke', id: item.id, channel: item.channel, args: item.args })
  }

  // Step 4: Flush send queue (fire-and-forget messages)
  while (sendQueue.length > 0) {
    wsSendData(sendQueue.shift()!)
  }

  // Step 5: Request connection ID from server (async)
  ipcRenderer
    .invoke('server-redux:get-connection-id')
    .then((id: number) => {
      connectionId = id
      connectionState = 'ready'
      emitConnectionEvent()
      console.log(`[ipc] Connection ready, id=${id}`)
    })
    .catch((err: Error) => {
      console.warn('[ipc] Failed to get connection ID:', err.message)
      // Stay in 'connected' state — ID is not available
      emitConnectionEvent()
    })
}

function onWsMessage(raw: MessageEvent): void {
  let msg: any
  try {
    msg = JSON.parse(raw.data)
  } catch {
    return
  }

  if (msg.type === 'invoke-response') {
    const p = pendingInvokes.get(msg.id)
    if (p) {
      clearTimeout(p.timer)
      pendingInvokes.delete(msg.id)
      p.resolve(msg.result)
    }
  } else if (msg.type === 'invoke-error') {
    const p = pendingInvokes.get(msg.id)
    if (p) {
      clearTimeout(p.timer)
      pendingInvokes.delete(msg.id)
      p.reject(new Error(msg.error))
    }
  } else if (msg.type === 'push') {
    const cbs = listeners.get(msg.channel)
    if (cbs) {
      cbs.forEach((cb) => {
        try {
          cb({}, ...(msg.args ?? []))
        } catch {
          /* isolate */
        }
      })
    }
  }
}

function onWsClose(): void {
  ws = null

  // Reset connection state
  connectionState = 'disconnected'
  connectionId = null
  emitConnectionEvent()

  // Clear per-connection subscription trackers.
  // Listeners persist and will be re-subscribed on next open.
  for (const [, sub] of pendingSubs) {
    if (sub.timer) clearTimeout(sub.timer)
  }
  pendingSubs.clear()

  // Reject in-flight one-shot invokes. Queued invokes/sends are kept and will
  // be flushed on reconnect.
  for (const [, p] of pendingInvokes) {
    clearTimeout(p.timer)
    p.reject(new Error('IPC connection closed'))
  }
  pendingInvokes.clear()

  scheduleReconnect()
}

function scheduleReconnect(): void {
  if (reconnectTimer) return
  const delay = Math.min(RECONNECT_BASE_MS * Math.pow(2, Math.min(reconnectAttempt, 5)), RECONNECT_MAX_MS)
  reconnectAttempt++
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null
    connect()
  }, jitter(delay))
}

function connect(): void {
  if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return
  if (reconnectTimer) {
    clearTimeout(reconnectTimer)
    reconnectTimer = null
  }

  connectionState = 'connecting'
  connectionId = null
  emitConnectionEvent()

  ws = new WebSocket(wsUrl())
  ws.onopen = onWsOpen
  ws.onmessage = onWsMessage
  ws.onclose = onWsClose
  ws.onerror = () => {
    /* onclose follows */
  }
}

connect()

// ---- Local invoke handlers (bypass WebSocket for browser-native operations) ----

type LocalInvokeHandler = (...args: any[]) => any | Promise<any>

const localInvokeHandlers: Record<string, LocalInvokeHandler> = {
  'selection:write-to-clipboard': (text: string) => navigator.clipboard.writeText(text),
  'settings-window:open': (path: string = 'windows/settings/provider') => {
    const url = `${location.origin}${path}`
    const win = window.open(url, '_blank')
    return Promise.resolve(win ? 'ok' : 'blocked')
  }
}

// ====================== Public API ======================

export const ipcRenderer = {
  invoke(channel: string, ...args: any[]): Promise<any> {
    // Check for local handler first — no WebSocket needed
    const local = localInvokeHandlers[channel]
    if (local) {
      try {
        return Promise.resolve(local(...args))
      } catch (e) {
        return Promise.reject(e)
      }
    }

    const id = nextId()
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pendingInvokes.delete(id)
        reject(new Error(`IPC invoke timeout: ${channel}`))
      }, INVOKE_TIMEOUT)

      pendingInvokes.set(id, { resolve, reject, timer })

      if (ws && ws.readyState === WebSocket.OPEN) {
        wsSendObj({ type: 'invoke', id, channel, args })
      } else {
        invokeQueue.push({ id, channel, args })
        if (!ws || ws.readyState === WebSocket.CLOSED) {
          connect()
        }
      }
    })
  },

  on(channel: string, callback: Listener): () => void {
    let set = listeners.get(channel)
    if (!set) {
      set = new Set()
      listeners.set(channel, set)
    }
    set.add(callback)

    startSubscription(channel)

    return () => {
      set.delete(callback)
      if (set.size === 0) {
        listeners.delete(channel)
        // Cancel any pending subscription tracker for this channel
        const sub = pendingSubs.get(channel)
        if (sub) {
          if (sub.timer) clearTimeout(sub.timer)
          pendingSubs.delete(channel)
        }
        wsSendObj({ type: 'unsubscribe', channel })
      }
    }
  },

  send(channel: string, ...args: any[]): void {
    const data = JSON.stringify({ type: 'send', channel, args })
    if (ws && ws.readyState === WebSocket.OPEN) {
      wsSendData(data)
    } else {
      sendQueue.push(data)
      if (!ws || ws.readyState === WebSocket.CLOSED) {
        connect()
      }
    }
  },

  removeListener(channel: string, callback: Listener): void {
    const set = listeners.get(channel)
    if (!set) return
    set.delete(callback)
    if (set.size === 0) {
      listeners.delete(channel)
      const sub = pendingSubs.get(channel)
      if (sub) {
        if (sub.timer) clearTimeout(sub.timer)
        pendingSubs.delete(channel)
      }
      wsSendObj({ type: 'unsubscribe', channel })
    }
  },

  off(channel: string, callback: Listener): void {
    this.removeListener(channel, callback)
  }
}

// ====================== Remaining electron module shims ======================

export const contextBridge = {
  exposeInMainWorld(key: string, value: any) {
    ;(window as any)[key] = value
  }
}

export const shell = {
  openExternal(url: string, _options?: any) {
    window.open(url, '_blank')
  }
}

export const webUtils = {
  getPathForFile(file: File): string {
    return (file as any).path || ''
  }
}

// ---- clipboard (browser-native, no IPC) ----
export const clipboard = {
  writeText(text: string): void {
    navigator.clipboard.writeText(text).catch(() => {
      console.warn('[electron-shim] clipboard.writeText failed')
    })
  },
  readText(): string {
    // clipboard.readText() is async in the browser but sync in Electron.
    // Return empty string synchronously; callers needing async can use the
    // navigator.clipboard API directly.
    return ''
  },
  readTextAsync(): Promise<string> {
    return navigator.clipboard.readText()
  },
  writeHTML(_html: string): void {},
  readHTML(): string {
    return ''
  },
  writeImage(_image: any): void {},
  readImage(): any {
    return null
  },
  clear(): void {},
  availableFormats(): string[] {
    return []
  }
}

// ---- nativeTheme (browser-native, no IPC) ----
const _nativeThemeEvents = new Map<string, Set<(...args: any[]) => void>>()
const _darkQuery = window.matchMedia('(prefers-color-scheme: dark)')

function _fireNativeThemeEvent(event: string): void {
  const hs = _nativeThemeEvents.get(event)
  if (hs)
    hs.forEach((h) => {
      try {
        h()
      } catch {
        /* isolate */
      }
    })
}

_darkQuery.addEventListener('change', () => _fireNativeThemeEvent('updated'))

export const nativeTheme = {
  get shouldUseDarkColors(): boolean {
    return _darkQuery.matches
  },
  get shouldUseHighContrastColors(): boolean {
    return window.matchMedia('(prefers-contrast: high)').matches
  },
  get shouldUseInvertedColorScheme(): boolean {
    return window.matchMedia('(inverted-colors: inverted)').matches
  },
  themeSource: 'system' as 'system' | 'light' | 'dark',
  on(event: string, handler: (...args: any[]) => void): void {
    let hs = _nativeThemeEvents.get(event)
    if (!hs) {
      hs = new Set()
      _nativeThemeEvents.set(event, hs)
    }
    hs.add(handler)
  },
  removeListener(event: string, handler: (...args: any[]) => void): void {
    _nativeThemeEvents.get(event)?.delete(handler)
  },
  removeAllListeners(event?: string): void {
    if (event) _nativeThemeEvents.delete(event)
    else _nativeThemeEvents.clear()
  }
}

// ---- process (browser shim, no IPC) ----
export const process = {
  get platform(): string {
    return 'web'
  },
  get versions(): Record<string, string> {
    return { electron: 'web', node: 'web', chrome: navigator.userAgent.match(/Chrome\/(\d+)/)?.[1] || '' }
  },
  get env(): Record<string, string> {
    return { NODE_ENV: 'production' }
  },
  contextIsolated: true,
  get type(): string {
    return 'renderer'
  }
}

// ---- webFrame (browser shim, no IPC) ----
export const webFrame = {
  insertCSS(css: string): string {
    const el = document.createElement('style')
    el.textContent = css
    document.head.appendChild(el)
    return `css_${Date.now()}`
  },
  setZoomFactor(factor: number): void {
    if (typeof factor === 'number' && factor > 0) {
      ;(document.body.style as any).zoom = String(factor)
    }
  },
  setZoomLevel(level: number): void {
    // Electron zoom level: 0 = 100%, 1 = 120%, -1 = 80%
    const factor = Math.pow(1.2, level)
    this.setZoomFactor(factor)
  }
}

// 注入process（最小化 shim，仅满足部分库对 process.env 的访问）
globalThis.process = {
  env: {
    DEBUG: ''
  }
} as any

// ====================== Redux store 同步 ======================
// 监听后端 dispatch 广播，同步到前端的 window.store。
// 收到的是 "window.store.dispatch(JSON_ACTION)" 格式的代码字符串，
// 只取 JSON 部分，用 JSON.parse 安全解析后直接调用 window.store.dispatch()。
ipcRenderer.on('__execute_javascript__', (_event: any, jsCode: string) => {
  if (typeof jsCode !== 'string') return
  const match = jsCode.match(/^window\.store\.dispatch\((.+)\)$/)
  if (!match) return
  try {
    const action = JSON.parse(match[1])
    if (action && typeof action.type === 'string') {
      ;(window as any).store?.dispatch(action)
    }
  } catch {
    console.warn('[electron-shim] Failed to sync dispatch:', jsCode.substring(0, 200))
  }
})

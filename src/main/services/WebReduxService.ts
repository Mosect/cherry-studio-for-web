import { promises as fs } from 'node:fs'
import { resolve } from 'node:path'

import { loggerService } from '@logger'
import { IpcChannel } from '@shared/IpcChannel'
import { ipcMain } from 'electron'

const logger = loggerService.withContext('WebReduxService')

const STATE_DIR = resolve(process.env.APP_DATA_DIR || resolve(process.cwd(), 'AppData'), 'Data', 'redux-state')

/** 原子写入：先写临时文件再 rename，防止崩溃导致文件损坏 */
async function atomicWrite(filePath: string, data: string): Promise<void> {
  const tmpPath = filePath + '.tmp'
  await fs.writeFile(tmpPath, data, 'utf-8')
  await fs.rename(tmpPath, filePath)
}

export const invalidateApiServerProvidersCacheForAction = (_actionType: string): void => {
  // Web 版暂不需要缓存失效逻辑
}

export class ReduxService {
  private state: Record<string, any> = {}
  private versions: Record<string, number> = {}

  constructor() {
    this.init()
  }

  private async init(): Promise<void> {
    await this.loadFromFiles()
    this.registerIpcHandlers()
    logger.info(`WebReduxService initialized, slices=${Object.keys(this.state).length}`)
    ipcMain.handle(IpcChannel.ReduxStoreReady, () => {})
  }

  private async loadFromFiles(): Promise<void> {
    await fs.mkdir(STATE_DIR, { recursive: true }).catch(() => {})

    const stateFile = resolve(STATE_DIR, '__state__.json')
    try {
      const content = await fs.readFile(stateFile, 'utf-8')
      const data = JSON.parse(content)
      if (data && typeof data === 'object') {
        const { versions, ...slices } = data
        if (versions && typeof versions === 'object') {
          this.versions = versions
        }
        this.state = slices
      }
    } catch {
      logger.info('No existing state file, starting fresh')
    }
  }

  private async persistAll(): Promise<void> {
    const stateFile = resolve(STATE_DIR, '__state__.json')
    const payload = { ...this.state, versions: this.versions }
    await atomicWrite(stateFile, JSON.stringify(payload, null, 2))
  }

  private registerIpcHandlers(): void {
    ipcMain.handle(
      'server-redux:state-changed',
      async (
        event: any,
        payload: {
          changes: Array<{ slice: string; state: any; version: number }>
        }
      ) => {
        if (!payload.changes || payload.changes.length === 0) {
          return { success: false, error: 'No changes' }
        }

        logger.info(
          `IN  changes=[${payload.changes.map((c) => `${c.slice}@v${c.version}`).join(', ')}], connId=${event.connectionId}`
        )
        logger.info(
          `IN  server versions: ${Object.entries(this.versions)
            .map(([s, v]) => `${s}=${v}`)
            .join(', ')}`
        )

        const updated: Array<{ slice: string; version: number }> = []
        const rejected: Array<{ slice: string; currentVersion: number }> = []

        for (const change of payload.changes) {
          const currentVersion = this.versions[change.slice] ?? 1
          if (change.version !== currentVersion) {
            rejected.push({ slice: change.slice, currentVersion })
            continue
          }
          this.state[change.slice] = change.state
          this.versions[change.slice] = currentVersion + 1
          updated.push({ slice: change.slice, version: currentVersion + 1 })
        }

        if (updated.length > 0) {
          await this.persistAll()
          logger.info(
            `OUT updated=[${updated.map((u) => `${u.slice}=${u.version}`).join(', ')}], rejected=[${rejected.map((r) => `${r.slice}@${r.currentVersion}`).join(', ')}], connId=${event.connectionId}`
          )

          // Broadcast the update to ALL web clients (including the sender)
          ;(ipcMain as any).broadcast('server-redux:state-changed', {
            changes: updated.map((u) => ({
              slice: u.slice,
              state: this.state[u.slice],
              version: u.version
            })),
            sourceConnectionId: event.connectionId
          })
          logger.info(
            `BROADCAST changes=[${updated.map((u) => `${u.slice}@v${u.version}`).join(', ')}], sourceConnId=${event.connectionId}`
          )
        }

        if (rejected.length > 0) {
          logger.warn(
            `VERSION MISMATCH connId=${event.connectionId}: ${rejected.map((r) => `${r.slice} sent=${payload.changes.find((c) => c.slice === r.slice)?.version} server=${r.currentVersion}`).join('; ')}`
          )
        }

        return { success: updated.length > 0, updated, rejected }
      }
    )

    ipcMain.handle('server-redux:get-full-state', async (event: any) => {
      const state = await this.getState()
      logger.info(
        `get-full-state: returning ${Object.keys(state).length} slices, versions=[${Object.entries(this.versions)
          .map(([s, v]) => `${s}=${v}`)
          .join(', ')}], connId=${event.connectionId}`
      )
      return { states: state, versions: { ...this.versions } }
    })
  }

  async select<T = any>(selector: string): Promise<T> {
    const path = selector.replace(/^state\./, '')
    if (!path) return this.state as T
    const keys = path.split('.')
    let current: any = this.state
    for (const key of keys) {
      if (current == null) return undefined as T
      current = current[key]
    }
    return current as T
  }

  async getState(): Promise<any> {
    return { ...this.state }
  }

  async dispatch(_action: any): Promise<void> {
    // Web 版 dispatch 由客户端 redux-helper.ts 直接处理
  }

  async batch(actions: any[]): Promise<void> {
    // Web 版暂不支持批量 dispatch
    logger.warn(`batch() called with ${actions.length} actions — no-op in web version`)
  }
}

export const reduxService = new ReduxService()

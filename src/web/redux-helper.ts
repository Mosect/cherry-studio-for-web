/**
 * Redux 持久化状态变化监听与推送辅助模块
 *
 * 1. 使用 createListenerMiddleware 监听所有持久化 slice 的状态变更，
 *    通过 pushDispatchToServer() 推送到后台服务器。
 * 2. 监听服务器推送的状态变更（server-redux:full-state-changed /
 *    server-redux:state-changed），更新本地 Redux store。
 *
 * 接入方式：在 store/index.ts 中将 createPersistWatcher() 返回的 middleware
 * 加入 configureStore 的 middleware 链即可 —— IPC 监听器会在中间件首次连接
 * store 时自动初始化。
 */

import { createListenerMiddleware, type Middleware, type Reducer } from '@reduxjs/toolkit'
import { isWeb } from '@renderer/config/constant'
import { isEqual } from 'lodash'

import { getConnectionId, onConnectionStateChange } from './electron-shim'

const LOG_TAG = '[redux-helper]'

const REDUX_PERSISTED_SLICES = [
  'assistants',
  'backup',
  'codeTools',
  'nutstore',
  'paintings',
  'llm',
  'settings',
  'shortcuts',
  'knowledge',
  'minapps',
  'websearch',
  'mcp',
  'memory',
  'copilot',
  'openclaw',
  'selectionStore',
  'preprocess',
  'inputTools',
  'translate',
  'ocr',
  'note'
]

export const persistWatcher = createPersistWatcher(REDUX_PERSISTED_SLICES)

/** 单次变更描述 */
export interface PersistStateChange {
  /** 发生变更的 slice 名称 */
  slice: string
  /** 变更前的状态 */
  prevState: unknown
  /** 变更后的状态 */
  currState: unknown
}

/** 每个 slice 的版本号，key 为 slice 名称，value 为版本号 */
let sliceVersions: Record<string, number> = {}

/** 是否已完成全量状态同步 */
let synced = false

/** 正在应用服务器下发的状态，避免产生本地→服务器的推送回路 */
let applyingFromServer = false

/** createPersistWatcher 的去抖推送状态 */
let debounceTimer: ReturnType<typeof setTimeout> | null = null
let pendingChanges: PersistStateChange[] = []
let latestState: any = null
const DEBOUNCE_MS = 300

/**
 * 将持久化状态变更通过 IPC（已全局 shim 为 WebSocket）推送到后台服务器。
 *
 * @param changes 发生变更的 slice 列表（含前后状态）
 * @param state   变更后的完整 state
 */
export function pushDispatchToServer(changes: PersistStateChange[], _state: any): void {
  if (changes.length === 0) return
  // 尚未同步全量状态，不推送
  if (!synced) {
    console.log(`${LOG_TAG} skip push — not synced yet, slices=${changes.map((c) => c.slice).join(',')}`)
    return
  }

  const payload = {
    changes: changes.map(({ slice, currState }) => ({
      slice,
      state: currState,
      version: sliceVersions[slice] ?? 1
    }))
  }

  console.log(`${LOG_TAG} pushing changes:`, JSON.stringify(payload.changes.map((c) => `${c.slice}@v${c.version}`)))

  // 推送变更到服务器，并更新本地版本号
  window.electron?.ipcRenderer
    ?.invoke('server-redux:state-changed', payload)
    .then((result: any) => {
      console.log(`${LOG_TAG} push result:`, JSON.stringify(result))
      if (result?.updated) {
        for (const { slice, version } of result.updated) {
          sliceVersions[slice] = version
        }
      }
    })
    .catch((err: Error) => {
      console.warn(`${LOG_TAG} push failed:`, err.message)
    })
}

/**
 * 计算当前与上一次状态之间发生变更的持久化 slice 列表
 */
function computeChanges(prev: any, curr: any, slices: string[]): PersistStateChange[] {
  return slices
    .filter((slice) => !isEqual(prev[slice], curr[slice]))
    .map((slice) => ({
      slice,
      prevState: prev[slice],
      currState: curr[slice]
    }))
}

/** 去抖回调：将积累的变更推送到服务器 */
function flushPending(): void {
  if (applyingFromServer) {
    console.log(
      `${LOG_TAG} flushPending: skip — applyingFromServer=true, discarding ${pendingChanges.length} pending changes`
    )
    pendingChanges = []
    latestState = null
    return
  }
  if (pendingChanges.length > 0) {
    console.log(
      `${LOG_TAG} flushPending: pushing ${pendingChanges.length} changes:`,
      pendingChanges.map((c) => c.slice).join(', ')
    )
    pushDispatchToServer(pendingChanges, latestState)
    pendingChanges = []
    latestState = null
  }
}

/** 清除所有待推送的本地变更（服务器下发全量状态时调用） */
function clearPendingChanges(): void {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }
  pendingChanges = []
  latestState = null
}

/**
 * 创建持久化状态变更监听中间件。
 *
 * 中间件首次接入 store 时自动初始化 IPC 监听器，接收服务器推送的状态变更。
 *
 * @param slices 需要监听的持久化 slice 名称列表
 * @returns ListenerMiddleware 实例，需在 configureStore 的 middleware 链中注册
 *
 * @example
 * ```ts
 * // store/index.ts
 * import { createPersistWatcher, createPersistAwareRootReducer } from '../web/redux-helper'
 *
 * const PERSISTED_SLICES = ['settings', 'llm', ...]
 * const persistWatcher = createPersistWatcher(PERSISTED_SLICES)
 *
 * const store = configureStore({
 *   reducer: persistReducer(persistConfig, createPersistAwareRootReducer(rootReducer, PERSISTED_SLICES)),
 *   middleware: (getDefaultMiddleware) =>
 *     getDefaultMiddleware().concat(persistWatcher.middleware),
 * })
 * ```
 */
export function createPersistWatcher(slices: string[]) {
  const listenerMiddleware = createListenerMiddleware()

  listenerMiddleware.startListening({
    predicate: (_action: any, currentState: any, previousState: any) => {
      return slices.some((slice) => !isEqual(previousState[slice], currentState[slice]))
    },
    effect: async (_action, listenerApi) => {
      // 如果是服务器下发的状态变更，不产生推送回路
      if (applyingFromServer) return

      const curr = listenerApi.getState()
      const prev = listenerApi.getOriginalState()
      const changes = computeChanges(prev, curr, slices)

      if (changes.length === 0) return

      console.log(
        `${LOG_TAG} detected changes:`,
        changes
          .map(
            (c) =>
              `${c.slice}[${c.prevState === undefined ? 'undef' : 'set'}→${c.currState === undefined ? 'undef' : 'set'}]`
          )
          .join(', ')
      )
      const changeSlices = changes.map((c) => c.slice).join(',')
      console.log(
        `${LOG_TAG} changes keys per slice:`,
        changes.map((c) => `${c.slice}=${Object.keys((c.currState as any) ?? {}).length}keys`).join(', ')
      )

      pendingChanges = pendingChanges.concat(changes)
      latestState = curr

      if (debounceTimer) clearTimeout(debounceTimer)
      debounceTimer = setTimeout(() => {
        console.log(`${LOG_TAG} debounce flush for:`, changeSlices)
        flushPending()
      }, DEBOUNCE_MS)
    }
  })

  // 包裹原始 middleware，在首次接入 store 时自动初始化 IPC 监听器
  const originalMiddleware = listenerMiddleware.middleware
  let ipcInitialized = false

  const wrappedMiddleware: Middleware<{}, any> = (api) => {
    if (!ipcInitialized) {
      ipcInitialized = true
      setupIPCEventListeners(api.dispatch, slices, api.getState)
    }
    const nextHandler = originalMiddleware(api)
    return (next) => (action) => nextHandler(next)(action)
  }

  return { ...listenerMiddleware, middleware: wrappedMiddleware }
}

/**
 * 设置 IPC 监听器，接收服务器推送的状态变更。
 *
 * - `server-redux:full-state-changed`: 全量更新所有持久化 slice 的状态
 * - `server-redux:state-changed`: 更新指定 slice 的状态
 */
function setupIPCEventListeners(dispatch: any, slices: string[], getState?: () => any): void {
  // 监听连接状态 — 当连接就绪（ready）时全量获取状态
  onConnectionStateChange((state) => {
    if (state === 'ready' && getConnectionId() !== null) {
      fetchFullState(dispatch, getState, slices)
    }
  })

  // 处理服务器广播的单次/批量状态变更
  const handleStateChanged = (_event: any, message: any) => {
    // 跳过自己推送的更新（服务器已应用，本地无需重复更新）
    if (message.sourceConnectionId !== undefined && message.sourceConnectionId === getConnectionId()) {
      console.log(`${LOG_TAG} recv broadcast: skip self (connId=${message.sourceConnectionId})`)
      return
    }

    const changes = message.changes ?? (message.slice ? [message] : [])
    console.log(
      `${LOG_TAG} recv broadcast:`,
      changes.map((c: any) => `${c.slice}@v${c.version}`).join(', '),
      `sourceConnId=${message.sourceConnectionId}`
    )

    for (const change of changes) {
      const slice = change.slice || message.slice
      if (!slices.includes(slice)) continue

      // 更新 per-slice 版本号
      if (change.version) {
        sliceVersions[slice] = change.version
      }

      pendingChanges = pendingChanges.filter((c) => c.slice !== slice)

      applyingFromServer = true
      dispatch({ type: 'SERVER_PATCH_PERSISTED_STATE', payload: { slice, state: change.state ?? change } })
      applyingFromServer = false
    }
  }

  const handleFullStateChanged = (_event: any, message: any) => {
    console.log(
      `${LOG_TAG} recv full-state: slices=${Object.keys(message.states ?? {}).length}, versions=${Object.keys(message.versions ?? {}).length}`
    )
    if (message.versions) {
      sliceVersions = { ...message.versions }
    }

    clearPendingChanges()
    applyingFromServer = true
    dispatch({ type: 'SERVER_SET_ALL_PERSISTED_STATE', payload: { states: message.states } })
    applyingFromServer = false
  }

  window.electron?.ipcRenderer?.on('server-redux:state-changed', handleStateChanged)
  window.electron?.ipcRenderer?.on('server-redux:full-state-changed', handleFullStateChanged)
}

/**
 * 连接就绪后全量获取服务器端状态并应用到本地 store
 */
async function fetchFullState(dispatch: any, getState?: () => any, slices?: string[]): Promise<void> {
  try {
    console.log(`${LOG_TAG} fetchFullState: requesting full state from server...`)
    const result = await window.electron?.ipcRenderer?.invoke('server-redux:get-full-state')
    if (result) {
      sliceVersions = result.versions ?? {}
      synced = true
      console.log(
        `${LOG_TAG} fetchFullState: synced, slices=${Object.keys(result.states ?? {}).length}, versions=${JSON.stringify(result.versions)}`
      )

      clearPendingChanges()
      applyingFromServer = true
      dispatch({ type: 'SERVER_SET_ALL_PERSISTED_STATE', payload: { states: result.states } })
      applyingFromServer = false

      // After clearing missing slices, push local state back so server stays in sync
      const serverSlices = new Set(Object.keys(result.states ?? {}))
      if (getState && slices) {
        const curState = getState()
        const missingChanges: PersistStateChange[] = []
        for (const slice of slices) {
          if (!serverSlices.has(slice) && curState[slice] !== undefined) {
            missingChanges.push({ slice, currState: curState[slice], prevState: undefined })
          }
        }
        if (missingChanges.length > 0) {
          console.log(
            `${LOG_TAG} fetchFullState: pushing ${missingChanges.length} locally-reset slices:`,
            missingChanges.map((c) => c.slice).join(', ')
          )
          pushDispatchToServer(missingChanges, curState)
        }
      }
    } else {
      console.warn(`${LOG_TAG} fetchFullState: received empty result`)
    }
  } catch (err) {
    console.error(`${LOG_TAG} fetchFullState failed:`, err)
  }
}

/**
 * 包装根 reducer，支持服务器推送的特殊 action，用于直接更新持久化 slice 状态。
 *
 * 支持的 action type:
 * - `SERVER_PATCH_PERSISTED_STATE`: 更新单个 slice 的状态
 * - `SERVER_SET_ALL_PERSISTED_STATE`: 全量替换所有持久化 slice 的状态
 *
 * @param rootReducer 原始根 reducer
 * @param slices      持久化 slice 名称列表
 */
export function createPersistAwareRootReducer(rootReducer: Reducer) {
  if (!isWeb) return rootReducer
  return (state: any, action: any) => {
    if (action.type === 'SERVER_PATCH_PERSISTED_STATE') {
      if (REDUX_PERSISTED_SLICES.includes(action.payload.slice)) {
        return { ...state, [action.payload.slice]: action.payload.state }
      }
      return rootReducer(state, action)
    }

    if (action.type === 'SERVER_SET_ALL_PERSISTED_STATE') {
      const patched = { ...state }
      for (const slice of REDUX_PERSISTED_SLICES) {
        if (action.payload.states[slice] !== undefined) {
          patched[slice] = action.payload.states[slice]
        } else {
          // 服务端没有该切片时客户端也清除，保持完全同步
          delete patched[slice]
        }
      }
      return patched
    }

    return rootReducer(state, action)
  }
}

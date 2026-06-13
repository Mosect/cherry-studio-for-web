# IPC 通道使用报告

> 基于 `packages/shared/IpcChannel.ts` 枚举定义生成
> 生成日期: 2026-06-08

---

## 概述

- **总计 IPC 通道数**: 约 280+ 个（枚举定义）
- **注册方式**:
  - `ipcMain.handle(channel, handler)` — 请求-响应模式（renderer → main 调用，返回 Promise）
  - `ipcMain.on(channel, handler)` — 纯事件模式
  - `webContents.send(channel, data)` — 主进程主动推送事件到渲染进程
- **注册入口**:
  - `src/main/ipc.ts` — 主注册文件（`registerIpc()` 函数），约 210+ 个 handler
  - 各 Service 内部注册（`registerIpcHandler()` 模式）—— `StoreSyncService`, `SelectionService`, `ApiServerService`, `ReduxService`, `LoggerService`, `sessionStreamIpc`, `tool-permissions.ts`, `PythonService`
- **未使用的枚举值**: `Gemini_*` (5个), `Minapp`, `Provider_AddKey` 在源码中无任何引用
- **类型来源**: renderer 侧类型来源于 `src/preload/index.ts`（`contextBridge` 暴露的 `window.api`）及 `src/renderer/src/types/` 下的类型定义

---

## 分类详表

### 1. App (`app:*`)

| 通道 | Renderer API 签名 (入参 → 出参) | Handler 入参 | 注册方式 | 注册位置 | 依赖文件 |
|---|---|---|---|---|---|
| `App_Info` | `() => Promise<AppInfo>` | 无 | `ipcMain.handle` | `ipc.ts:141` | `ipc.ts` |
| `App_Proxy` | `(proxy: string \| undefined, bypassRules?: string) => Promise<void>` | `proxy: string, bypassRules?: string` | `ipcMain.handle` | `ipc.ts:156` | `ipc.ts` |
| `App_Reload` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:171` | `ipc.ts` |
| `App_Quit` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:172` | `ipc.ts` |
| `App_QuitAndInstall` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:182` | `ipc.ts` |
| `App_SetLanguage` | `(lang: string) => Promise<void>` | `language` | `ipcMain.handle` | `ipc.ts:185` | `ipc.ts` |
| `App_SetEnableSpellCheck` | `(isEnable: boolean) => Promise<void>` | `isEnable: boolean` | `ipcMain.handle` | `ipc.ts:190` | `ipc.ts` |
| `App_SetSpellCheckLanguages` | `(languages: string[]) => Promise<void>` | `languages: string[]` | `ipcMain.handle` | `ipc.ts:199` | `ipc.ts` |
| `App_SetLaunchOnBoot` | `(isActive: boolean) => Promise<void>` | `isLaunchOnBoot: boolean` | `ipcMain.handle` | `ipc.ts:211` | `ipc.ts` |
| `App_SetLaunchToTray` | `(isActive: boolean) => Promise<void>` | `isActive: boolean` | `ipcMain.handle` | `ipc.ts:216` | `ipc.ts` |
| `App_SetTray` | `(isActive: boolean) => Promise<void>` | `isActive: boolean` | `ipcMain.handle` | `ipc.ts:221` | `ipc.ts` |
| `App_SetTrayOnClose` | `(isActive: boolean) => Promise<void>` | `isActive: boolean` | `ipcMain.handle` | `ipc.ts:226` | `ipc.ts` |
| `App_SetAutoUpdate` | `(isActive: boolean) => Promise<void>` | `isActive: boolean` | `ipcMain.handle` | `ipc.ts:231` | `ipc.ts` |
| `App_SetTestPlan` | `(isActive: boolean) => Promise<void>` | `isActive: boolean` | `ipcMain.handle` | `ipc.ts:236` | `ipc.ts` |
| `App_SetTestChannel` | `(channel: UpgradeChannel) => Promise<void>` | `channel: UpgradeChannel` | `ipcMain.handle` | `ipc.ts:244` | `ipc.ts` |
| `App_SetTheme` | `(theme: ThemeMode) => Promise<void>` | `theme: ThemeMode` | `ipcMain.handle` | `ipc.ts:318` | `ipc.ts` |
| `App_HandleZoomFactor` | `(delta: number, reset?: boolean) => Promise<number>` | `delta: number, reset?: boolean` | `ipcMain.handle` | `ipc.ts:322` | `ipc.ts` |
| `App_GetCacheSize` | `() => Promise<string>` | 无 → `string` | `ipcMain.handle` | `ipc.ts:353` | `ipc.ts` |
| `App_ClearCache` | `() => Promise<{ success: boolean, error?: string }>` | 无 | `ipcMain.handle` | `ipc.ts:329` | `ipc.ts` |
| `App_Select` | `(options: OpenDialogOptions) => Promise<string \| null>` | `options: OpenDialogOptions` | `ipcMain.handle` | `ipc.ts:391` | `ipc.ts` |
| `App_HasWritePermission` | `(path: string) => Promise<boolean>` | `filePath: string` | `ipcMain.handle` | `ipc.ts:404` | `ipc.ts` |
| `App_ResolvePath` | `(path: string) => Promise<string>` | `filePath: string` | `ipcMain.handle` | `ipc.ts:409` | `ipc.ts` |
| `App_IsPathInside` | `(childPath: string, parentPath: string) => Promise<boolean>` | `childPath, parentPath: string` | `ipcMain.handle` | `ipc.ts:414` | `ipc.ts` |
| `App_SetAppDataPath` | `(path: string) => Promise<void>` | `filePath: string` | `ipcMain.handle` | `ipc.ts:419` | `ipc.ts` |
| `App_GetDataPathFromArgs` | `() => Promise<string \| undefined>` | 无 | `ipcMain.handle` | `ipc.ts:424` | `ipc.ts` |
| `App_FlushAppData` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:431` | `ipc.ts` |
| `App_IsNotEmptyDir` | `(path: string) => Promise<boolean>` | `path: string` | `ipcMain.handle` | `ipc.ts:443` | `ipc.ts` |
| `App_Copy` | `(oldPath: string, newPath: string, occupiedDirs?: string[]) => Promise<{ success: boolean, error?: string }>` | `oldPath, newPath: string, occupiedDirs: string[]` | `ipcMain.handle` | `ipc.ts:448` | `ipc.ts` |
| `App_SetStopQuitApp` | `(stop: boolean, reason: string) => Promise<void>` | `stop?: boolean, reason?: string` | `ipcMain.handle` | `ipc.ts:368` | `ipc.ts` |
| `App_RelaunchApp` | `(options?: RelaunchOptions) => Promise<void>` | `options?: RelaunchOptions` | `ipcMain.handle` | `ipc.ts:467` | `ipc.ts` |
| `App_ResetData` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:490` | `ipc.ts` |
| `App_CheckForUpdate` | `() => Promise<any>` | 无 | `ipcMain.handle` | `ipc.ts:493` | `ipc.ts` |
| `App_IsBinaryExist` | `(name: string) => Promise<boolean>` | `name: string` | `ipcMain.handle` | `ipc.ts:856` | `ipc.ts` |
| `App_GetBinaryPath` | `(name: string) => Promise<string>` | `name: string` | `ipcMain.handle` | `ipc.ts:857` | `ipc.ts` |
| `App_InstallUvBinary` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:858` | `ipc.ts` |
| `App_InstallBunBinary` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:859` | `ipc.ts` |
| `App_InstallOvmsBinary` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:860` | `ipc.ts` |
| `App_LogToMain` | `(source: LogSourceWithContext, level: LogLevel, message: string, data: any[]) => Promise<void>` | `source, level, message, data` | `ipcMain.handle` | `LoggerService.ts:382` | `LoggerService.ts` |
| `App_SetFullScreen` | `(value: boolean) => Promise<void>` | `value: boolean` | `ipcMain.handle` | `ipc.ts:285` | `ipc.ts` |
| `App_IsFullScreen` | `() => Promise<boolean>` | 无 | `ipcMain.handle` | `ipc.ts:289` | `ipc.ts` |
| `App_GetSystemFonts` | `() => Promise<string[]>` | 无 | `ipcMain.handle` | `ipc.ts:294` | `ipc.ts` |
| `App_GetIpCountry` | `() => Promise<string>` | 无 | `ipcMain.handle` | `ipc.ts:305` | `ipc.ts` |
| `App_GetDiskInfo` | `(directoryPath: string) => Promise<{ free: number; size: number } \| null>` | `directoryPath: string` | `ipcMain.handle` | `ipc.ts:968` | `ipc.ts` |
| `APP_CrashRenderProcess` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:1168` | `ipc.ts` |
| `App_MacIsProcessTrusted` | `() => Promise<boolean>` | 无 | `ipcMain.handle` | `ipc.ts:275` | `ipc.ts` (仅 macOS) |
| `App_MacRequestProcessTrust` | `() => Promise<boolean>` | 无 | `ipcMain.handle` | `ipc.ts:280` | `ipc.ts` (仅 macOS) |
| `App_QuoteToMain` | `(text: string) => Promise<void>` | `text: string` | `ipcMain.handle` | `ipc.ts:932` | `ipc.ts`, `WindowService.ts:733` |
| `App_SetDisableHardwareAcceleration` | `(isDisable: boolean) => Promise<void>` | `isDisable: boolean` | `ipcMain.handle` | `ipc.ts:934` | `ipc.ts` |
| `App_SetUseSystemTitleBar` | `(isActive: boolean) => Promise<void>` | `isActive: boolean` | `ipcMain.handle` | `ipc.ts:937` | `ipc.ts` |
| `App_SaveData` | — 仅推送 — | 无（`webContents.send`） | **主→渲染** | `ipc.ts:131`, `WindowService.ts:377` | `ipc.ts`, `WindowService.ts` |

> **AppInfo 类型**: `{ version, isPackaged, appPath, configPath, appDataPath, resourcesPath, filesPath, logsPath, arch, isPortable, installPath }`
> **ThemeMode 枚举**: `'light' \| 'dark' \| 'system'`

### 2. Notification (`notification:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `Notification_Send` | `(notification: Notification) => Promise<void>` | `notification: Notification` | `ipcMain.handle` | `ipc.ts:498` |
| `Notification_OnClick` | — 仅推送 — | — | `ipcMain.handle` | `ipc.ts:501` |

> **Notification 类型**: `{ id: string, type: NotificationType, title: string, message: string, timestamp: number, progress?: number, meta?: T, actionKey?: string, silent?: boolean, channel?: 'system' \| 'in-app', source: NotificationSource }`

### 3. Config (`config:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `Config_Set` | `(key: string, value: any, isNotify?: boolean) => Promise<void>` | `key: string, value: any, isNotify?: boolean` | `ipcMain.handle` | `ipc.ts:309` |
| `Config_Get` | `(key: string) => Promise<any>` | `key: string` | `ipcMain.handle` | `ipc.ts:313` |

### 4. Open (`open:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `Open_Path` | `(path: string) => Promise<void>` | `path: string` | `ipcMain.handle` | `ipc.ts:677` |
| `Open_Website` | `(url: string) => Promise<void>` | `url: string` | `ipcMain.handle` | `ipc.ts:173` |

### 5. MiniWindow (`miniwindow:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `MiniWindow_Show` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:785` |
| `MiniWindow_Hide` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:786` |
| `MiniWindow_Close` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:787` |
| `MiniWindow_Toggle` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:788` |
| `MiniWindow_SetPin` | `(isPinned: boolean) => Promise<void>` | `isPinned` | `ipcMain.handle` | `ipc.ts:789` |

### 6. Webview (`webview:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `Webview_SetOpenLinkExternal` | `(webviewId: number, isExternal: boolean) => Promise<void>` | `webviewId: number, isExternal: boolean` | `ipcMain.handle` | `ipc.ts:906` |
| `Webview_SetSpellCheckEnabled` | `(webviewId: number, isEnable: boolean) => Promise<void>` | `webviewId: number, isEnable: boolean` | `ipcMain.handle` | `ipc.ts:909` |
| `Webview_PrintToPDF` | `(webviewId: number) => Promise<any>` | `webviewId: number` | `ipcMain.handle` | `ipc.ts:916` |
| `Webview_SaveAsHTML` | `(webviewId: number) => Promise<any>` | `webviewId: number` | `ipcMain.handle` | `ipc.ts:921` |
| `Webview_SearchHotkey` | — 监听事件 — `onFindShortcut(cb: (payload: WebviewKeyEvent) => void)` | — **仅推送** `webContents.send` | 主→渲染 | `WebviewService.ts:106` |

> **WebviewKeyEvent**: `{ webviewId: number, key: string, control: boolean, meta: boolean, shift: boolean, alt: boolean }`

### 7. MCP (`mcp:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `Mcp_AddServer` | — 仅推送 — | — | **主→渲染** `webContents.send` | `mcp-install.ts:25` |
| `Mcp_RemoveServer` | `(server: MCPServer) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:800` |
| `Mcp_RestartServer` | `(server: MCPServer) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:801` |
| `Mcp_StopServer` | `(server: MCPServer) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:802` |
| `Mcp_ListTools` | `(server: MCPServer, context?: SpanContext) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:803` |
| `Mcp_CallTool` | `({ server, name, args, callId }, context?) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:804` |
| `Mcp_ListPrompts` | `(server: MCPServer) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:805` |
| `Mcp_GetPrompt` | `({ server, name, args? }) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:806` |
| `Mcp_ListResources` | `(server: MCPServer) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:807` |
| `Mcp_GetResource` | `({ server, uri }) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:808` |
| `Mcp_GetInstallInfo` | `() => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:809` |
| `Mcp_ServersChanged` | — 仅推送 — | — | **主→渲染** | 未在 main 找到（renderer 监听） |
| `Mcp_ServersUpdated` | — 仅推送 — | — | **主→渲染** | 未在 main 找到（renderer 监听） |
| `Mcp_CheckConnectivity` | `(server: any) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:810` |
| `Mcp_UploadDxt` | `async (file: File) => Promise<{ success: boolean, error?: string }>` | `fileBuffer: ArrayBuffer, fileName: string` | `ipcMain.handle` | `ipc.ts:831` |
| `Mcp_AbortTool` | `(callId: string) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:811` |
| `Mcp_ResolveHubTool` | `(nameOrId: string) => Promise<{ serverId: string, toolName: string } \| null>` | `nameOrId: string` | `ipcMain.handle` | `ipc.ts:812` |
| `Mcp_GetServerVersion` | `(server: MCPServer) => Promise<string \| null>` | 透传 | `ipcMain.handle` | `ipc.ts:816` |
| `Mcp_GetServerLogs` | `(server: MCPServer) => Promise<MCPServerLogEntry[]>` | 透传 | `ipcMain.handle` | `ipc.ts:817` |
| `Mcp_Progress` | — 仅推送 — | — | **主→渲染** `webContents.send` | `MCPService.ts:968` |
| `Mcp_ServerLog` | — 监听事件 — `onServerLog(cb)` | — **仅推送** `webContents.send` | **主→渲染** | `MCPService.ts:254` |

> **MCPServerLogEntry**: `{ timestamp: number, level: 'debug' \| 'info' \| 'warn' \| 'error' \| 'stderr' \| 'stdout', message: string, data?: any, source?: string }`

### 8. Python (`python:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `Python_Execute` | `(script: string, context?: Record<string, any>, timeout?: number) => Promise<any>` | `script, context?, timeout?` | `ipcMain.handle` | `ipc.ts:849` |
| `python-execution-response`（raw） | — 内部使用 — | `response: PythonExecutionResponse` | `ipcMain.on` | `PythonService.ts:41` |

### 9. Agent Messages (`agent-message:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `AgentMessage_PersistExchange` | `(payload) => Promise<any>` | `payload` | `ipcMain.handle` | `ipc.ts:252` |
| `AgentMessage_GetHistory` | `({ sessionId }: { sessionId: string }) => Promise<AgentPersistedMessage[]>` | `{ sessionId: string }` | `ipcMain.handle` | `ipc.ts:261` |

### 10. Agent Tool Permission (`agent-tool-permission:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `AgentToolPermission_Request` | — 仅推送 — | — | **主→渲染** `broadcastToRenderer` | `tool-permissions.ts:316` |
| `AgentToolPermission_Response` | `({ requestId, behavior, updatedInput?, message?, updatedPermissions? }) => Promise<void>` | `payload: ToolPermissionResponsePayload` | `ipcMain.handle` | `tool-permissions.ts:168` |
| `AgentToolPermission_Result` | — 仅推送 — | — | **主→渲染** `broadcastToRenderer` | `tool-permissions.ts:153` |

### 11. Agent Session Stream (`agent-session-stream:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `AgentSessionStream_Subscribe` | `(sessionId: string) => Promise<{ success: boolean }>` | `{ sessionId: string }` | `ipcMain.handle` | `sessionStreamIpc.ts:11` |
| `AgentSessionStream_Unsubscribe` | `(sessionId: string) => Promise<{ success: boolean }>` | `{ sessionId: string }` | `ipcMain.handle` | `sessionStreamIpc.ts:25` |
| `AgentSessionStream_Abort` | `(sessionId: string) => Promise<{ success: boolean }>` | `{ sessionId: string }` | `ipcMain.handle` | `sessionStreamIpc.ts:34` |
| `AgentSessionStream_Chunk` | — 监听事件 — `onChunk(cb)` | — **仅推送** `webContents.send` | **主→渲染** | `sessionStreamIpc.ts:17` |

> **AgentSessionStream_Chunk 数据类型**: `{ sessionId, agentId, type, chunk?, error?, userMessage?: { chatId, userId, userName, text, images?, files? } }`

### 12. Agent Session (`agent-session:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `AgentSession_Changed` | — 监听事件 — `onSessionChanged(cb)` | — **仅推送** `{ agentId, sessionId, headless? }` | **主→渲染** | `sessionStreamIpc.ts:43` |

### 13. WeChat / Feishu

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `WeChat_QrLogin` | — 监听事件 — `onQrLogin(cb)` | — **仅推送** `{ channelId, agentId, url, status, userId? }` | **主→渲染** | `WeChatAdapter.ts:126` |
| `WeChat_HasCredentials` | `(channelId: string) => Promise<{ exists: boolean, userId?: string }>` | `channelId: string` | `ipcMain.handle` | `ipc.ts:1187` |
| `Feishu_QrLogin` | — 监听事件 — `onQrLogin(cb)` | — **仅推送** `{ channelId, agentId, url, status, appId?, appSecret? }` | **主→渲染** | `FeishuAdapter.ts:600` |

### 14. Channel (`channel:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `Channel_GetLogs` | `(channelId: string) => Promise<ChannelLogEntry[]>` | `channelId: string` | `ipcMain.handle` | `ipc.ts:820` |
| `Channel_GetStatuses` | `() => Promise<ChannelStatusEvent[]>` | 无 | `ipcMain.handle` | `ipc.ts:825` |
| `Channel_Log` | — 监听事件 — `onLog(cb)` | — **仅推送** `ChannelLogEntry` | **主→渲染** | 未在 main 找到（renderer 监听） |
| `Channel_StatusChange` | — 监听事件 — `onStatusChange(cb)` | — **仅推送** `ChannelStatusEvent` | **主→渲染** | 未在 main 找到（renderer 监听） |

> **ChannelLogEntry**: `{ timestamp, level, message, channelId }`
> **ChannelStatusEvent**: `{ channelId, connected, error? }`

### 15. Copilot (`copilot:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `Copilot_GetAuthMessage` | `(headers?: Record<string, string>) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:863` |
| `Copilot_GetCopilotToken` | `(device_code: string, headers?: Record<string, string>) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:864` |
| `Copilot_SaveCopilotToken` | `(access_token: string) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:865` |
| `Copilot_GetToken` | `(headers?: Record<string, string>) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:866` |
| `Copilot_Logout` | `() => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:867` |
| `Copilot_GetUser` | `(token: string) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:868` |

### 16. CherryIN OAuth (`cherryin:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `CherryIN_SaveToken` | `(accessToken: string, refreshToken?: string) => Promise<void>` | 透传 | `ipcMain.handle` | `ipc.ts:871` |
| `CherryIN_HasToken` | `() => Promise<boolean>` | 透传 | `ipcMain.handle` | `ipc.ts:872` |
| `CherryIN_GetBalance` | `(apiHost: string) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:873` |
| `CherryIN_Logout` | `(apiHost: string) => Promise<void>` | 透传 | `ipcMain.handle` | `ipc.ts:874` |
| `CherryIN_StartOAuthFlow` | `(oauthServer: string, apiHost?: string) => Promise<void>` | 透传 | `ipcMain.handle` | `ipc.ts:875` |
| `CherryIN_ExchangeToken` | `(code: string, state: string) => Promise<void>` | 透传 | `ipcMain.handle` | `ipc.ts:876` |

### 17. Obsidian (`obsidian:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `Obsidian_GetVaults` | `() => Promise<string[]>` | 无 | `ipcMain.handle` | `ipc.ts:879` |
| `Obsidian_GetFiles` | `(vaultName: string) => Promise<any>` | `vaultName` | `ipcMain.handle` | `ipc.ts:883` |

### 18. Nutstore (`nutstore:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `Nutstore_GetSsoUrl` | `() => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:888` |
| `Nutstore_DecryptToken` | `(token: string) => Promise<any>` | `token: string` | `ipcMain.handle` | `ipc.ts:889` |
| `Nutstore_GetDirectoryContents` | `(token: string, path: string) => Promise<any>` | `token, path: string` | `ipcMain.handle` | `ipc.ts:890` |

### 19. AES (`aes:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `Aes_Encrypt` | `(text: string, secretKey: string, iv: string) => Promise<string>` | `text, secretKey, iv: string` | `ipcMain.handle` | `ipc.ts:792` |
| `Aes_Decrypt` | `(encryptedData: string, iv: string, secretKey: string) => Promise<string>` | `encryptedData, iv, secretKey: string` | `ipcMain.handle` | `ipc.ts:795` |

### 20. VertexAI (`vertexai:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `VertexAI_GetAuthHeaders` | `(params: { projectId: string, serviceAccount?: { privateKey: string, clientEmail: string } }) => Promise<any>` | `params` | `ipcMain.handle` | `ipc.ts:772` |
| `VertexAI_GetAccessToken` | `(params: { projectId: string, serviceAccount?: { privateKey: string, clientEmail: string } }) => Promise<any>` | `params` | `ipcMain.handle` | `ipc.ts:776` |
| `VertexAI_ClearAuthCache` | `(projectId: string, clientEmail?: string) => Promise<void>` | `projectId: string, clientEmail?: string` | `ipcMain.handle` | `ipc.ts:780` |

### 21. Window (`window:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `Windows_ResetMinimumSize` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:720` |
| `Windows_SetMinimumSize` | `(width: number, height: number) => Promise<void>` | `width, height: number` | `ipcMain.handle` | `ipc.ts:715` |
| `Windows_GetSize` | `() => Promise<[number, number]>` | 无 | `ipcMain.handle` | `ipc.ts:730` |
| `Windows_Minimize` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:737` |
| `Windows_Maximize` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:742` |
| `Windows_Unmaximize` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:747` |
| `Windows_Close` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:752` |
| `Windows_IsMaximized` | `() => Promise<boolean>` | 无 | `ipcMain.handle` | `ipc.ts:757` |
| `Windows_MaximizedChanged` | — 监听事件 — `onMaximizedChange(cb)` | — **仅推送** `boolean` | **主→渲染** | `ipc.ts:764,768` |
| `Windows_Resize` | — 仅推送 — | — **仅推送** `[number, number]` | **主→渲染** | `WindowService.ts:220,235,240,244` |
| `Windows_NavigateToAbout` | — 仅推送 — | — | **主→渲染** | `AppMenuService.ts:41` |

### 22. Knowledge Base (`knowledge-base:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `KnowledgeBase_Create` | `(base: KnowledgeBaseParams, context?: SpanContext) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:691` |
| `KnowledgeBase_Reset` | `(base: KnowledgeBaseParams) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:692` |
| `KnowledgeBase_Delete` | `(id: string) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:693` |
| `KnowledgeBase_Add` | `({ base, item, userId?, forceReload? }) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:694` |
| `KnowledgeBase_Remove` | `({ uniqueId, uniqueIds, base }) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:695` |
| `KnowledgeBase_Search` | `({ search, base }, context?: SpanContext) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:696` |
| `KnowledgeBase_Rerank` | `({ search, base, results }, context?) => Promise<any>` | 透传 | `ipcMain.handle` | `ipc.ts:697` |

### 23. File (`file:*` / `fs:*` / `pdf:*`)

| 通道 | Renderer API 签名 (入参 → 出参) | Handler 委托 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `File_Open` | `(options?: OpenDialogOptions) => Promise<any>` | `fileManager.open` | `ipcMain.handle` | `ipc.ts:600` |
| `File_OpenPath` | `(path: string) => Promise<any>` | `fileManager.openPath` | `ipcMain.handle` | `ipc.ts:601` |
| `File_Save` | `(path: string, content: string \| ArrayBufferView, options?: any) => Promise<void>` | `fileManager.save` | `ipcMain.handle` | `ipc.ts:602` |
| `File_Select` | `(options?: OpenDialogOptions) => Promise<FileMetadata[] \| null>` | `fileManager.selectFile` | `ipcMain.handle` | `ipc.ts:603` |
| `File_Upload` | `(file: FileMetadata) => Promise<any>` | `fileManager.uploadFile` | `ipcMain.handle` | `ipc.ts:604` |
| `File_Clear` | `(spanContext?: SpanContext) => Promise<void>` | `fileManager.clear` | `ipcMain.handle` | `ipc.ts:605` |
| `File_Read` | `(fileId: string, detectEncoding?: boolean) => Promise<any>` | `fileManager.readFile` | `ipcMain.handle` | `ipc.ts:606` |
| `File_ReadExternal` | `(filePath: string, detectEncoding?: boolean) => Promise<any>` | `fileManager.readExternalFile` | `ipcMain.handle` | `ipc.ts:607` |
| `File_Delete` | `(fileId: string) => Promise<void>` | `fileManager.deleteFile` | `ipcMain.handle` | `ipc.ts:608` |
| `File_DeleteDir` | `(dirPath: string) => Promise<void>` | `fileManager.deleteDir` | `ipcMain.handle` | `ipc.ts:609` |
| `File_DeleteExternalFile` | `(filePath: string) => Promise<void>` | `fileManager.deleteExternalFile` | `ipcMain.handle` | `ipc.ts:610` |
| `File_DeleteExternalDir` | `(dirPath: string) => Promise<void>` | `fileManager.deleteExternalDir` | `ipcMain.handle` | `ipc.ts:611` |
| `File_Move` | `(path: string, newPath: string) => Promise<void>` | `fileManager.moveFile` | `ipcMain.handle` | `ipc.ts:612` |
| `File_MoveDir` | `(dirPath: string, newDirPath: string) => Promise<void>` | `fileManager.moveDir` | `ipcMain.handle` | `ipc.ts:613` |
| `File_Rename` | `(path: string, newName: string) => Promise<void>` | `fileManager.renameFile` | `ipcMain.handle` | `ipc.ts:614` |
| `File_RenameDir` | `(dirPath: string, newName: string) => Promise<void>` | `fileManager.renameDir` | `ipcMain.handle` | `ipc.ts:615` |
| `File_Get` | `(filePath: string) => Promise<FileMetadata \| null>` | `fileManager.getFile` | `ipcMain.handle` | `ipc.ts:616` |
| `File_SelectFolder` | `(options?: OpenDialogOptions) => Promise<string \| null>` | `fileManager.selectFolder` | `ipcMain.handle` | `ipc.ts:617` |
| `File_CreateTempFile` | `(fileName: string) => Promise<string>` | `fileManager.createTempFile` | `ipcMain.handle` | `ipc.ts:618` |
| `File_Mkdir` | `(dirPath: string) => Promise<void>` | `fileManager.mkdir` | `ipcMain.handle` | `ipc.ts:619` |
| `File_Write` | `(filePath: string, data: Uint8Array \| string) => Promise<void>` | `fileManager.writeFile` | `ipcMain.handle` | `ipc.ts:620` |
| `File_WriteWithId` | `(id: string, content: string) => Promise<void>` | `fileManager.writeFileWithId` | `ipcMain.handle` | `ipc.ts:621` |
| `File_SaveImage` | `(name: string, data: string) => Promise<boolean>` | `fileManager.saveImage` | `ipcMain.handle` | `ipc.ts:622` |
| `File_Base64Image` | `(fileId: string) => Promise<{ mime: string, base64: string, data: string }>` | `fileManager.base64Image` | `ipcMain.handle` | `ipc.ts:623` |
| `File_SaveBase64Image` | `(data: string) => Promise<void>` | `fileManager.saveBase64Image` | `ipcMain.handle` | `ipc.ts:624` |
| `File_SavePastedImage` | `(imageData: Uint8Array, extension?: string) => Promise<void>` | `fileManager.savePastedImage` | `ipcMain.handle` | `ipc.ts:625` |
| `File_Download` | `(url: string, isUseContentType?: boolean) => Promise<void>` | `fileManager.downloadFile` | `ipcMain.handle` | `ipc.ts:628` |
| `File_Copy` | `(fileId: string, destPath: string) => Promise<void>` | `fileManager.copyFile` | `ipcMain.handle` | `ipc.ts:629` |
| `File_BinaryImage` | `(fileId: string) => Promise<any>` | `fileManager.binaryImage` | `ipcMain.handle` | `ipc.ts:630` |
| `File_Base64File` | `(fileId: string) => Promise<any>` | `fileManager.base64File` | `ipcMain.handle` | `ipc.ts:626` |
| `File_GetPdfInfo` | `(fileId: string) => Promise<number>` | `fileManager.pdfPageCount` | `ipcMain.handle` | `ipc.ts:627` |
| `File_OpenWithRelativePath` | `(file: FileMetadata) => Promise<void>` | `fileManager.openFileWithRelativePath` | `ipcMain.handle` | `ipc.ts:631` |
| `File_IsTextFile` | `(filePath: string) => Promise<boolean>` | `fileManager.isTextFile` | `ipcMain.handle` | `ipc.ts:632` |
| `File_IsDirectory` | `(filePath: string) => Promise<boolean>` | `fileManager.isDirectory` | `ipcMain.handle` | `ipc.ts:633` |
| `File_ListDirectory` | `(dirPath: string, options?: DirectoryListOptions) => Promise<any>` | `fileManager.listDirectory` | `ipcMain.handle` | `ipc.ts:634` |
| `File_GetDirectoryStructure` | `(dirPath: string) => Promise<any>` | `fileManager.getDirectoryStructure` | `ipcMain.handle` | `ipc.ts:635` |
| `File_CheckFileName` | `(dirPath: string, fileName: string, isFile: boolean) => Promise<boolean>` | `fileManager.fileNameGuard` | `ipcMain.handle` | `ipc.ts:636` |
| `File_ValidateNotesDirectory` | `(dirPath: string) => Promise<boolean>` | `fileManager.validateNotesDirectory` | `ipcMain.handle` | `ipc.ts:637` |
| `File_StartWatcher` | `(dirPath: string, config?: any) => Promise<void>` | `fileManager.startFileWatcher` | `ipcMain.handle` | `ipc.ts:638` |
| `File_StopWatcher` | `() => Promise<void>` | `fileManager.stopFileWatcher` | `ipcMain.handle` | `ipc.ts:639` |
| `File_PauseWatcher` | `() => Promise<void>` | `fileManager.pauseFileWatcher` | `ipcMain.handle` | `ipc.ts:640` |
| `File_ResumeWatcher` | `() => Promise<void>` | `fileManager.resumeFileWatcher` | `ipcMain.handle` | `ipc.ts:641` |
| `File_BatchUploadMarkdown` | `(filePaths: string[], targetPath: string) => Promise<void>` | `fileManager.batchUploadMarkdownFiles` | `ipcMain.handle` | `ipc.ts:642` |
| `File_ShowInFolder` | `(path: string) => Promise<void>` | `fileManager.showInFolder` | `ipcMain.handle` | `ipc.ts:643` |
| `Pdf_ExtractText` | `(data: Uint8Array \| ArrayBuffer \| string) => Promise<string>` | `extractPdfText(data)` | `ipcMain.handle` | `ipc.ts:646` |
| `Fs_Read` | `(pathOrUrl: string, encoding?: BufferEncoding) => Promise<any>` | `FileService.readFile` | `ipcMain.handle` | `ipc.ts:670` |
| `Fs_ReadText` | `(pathOrUrl: string) => Promise<string>` | `FileService.readTextFileWithAutoEncoding` | `ipcMain.handle` | `ipc.ts:671` |
| `File_ShowInFolder` | `(path: string) => Promise<void>` | `fileManager.showInFolder` | `ipcMain.handle` | `ipc.ts:643` |

### 24. File Service (`file-service:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `FileService_Upload` | `(provider: Provider, file: FileMetadata) => Promise<FileUploadResponse>` | `provider, file` | `ipcMain.handle` | `ipc.ts:649` |
| `FileService_List` | `(provider: Provider) => Promise<FileListResponse>` | `provider` | `ipcMain.handle` | `ipc.ts:654` |
| `FileService_Delete` | `(provider: Provider, fileId: string) => Promise<void>` | `provider, fileId` | `ipcMain.handle` | `ipc.ts:659` |
| `FileService_Retrieve` | `(provider: Provider, fileId: string) => Promise<FileUploadResponse>` | `provider, fileId` | `ipcMain.handle` | `ipc.ts:664` |

### 25. Backup (`backup:*`)

| 通道 | Renderer API 签名 | Handler 委托 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `Backup_Backup` | `(fileName: string, destinationPath: string, skipBackupFile: boolean) => Promise<void>` | `backupManager.backup` | `ipcMain.handle` | `ipc.ts:579` |
| `Backup_Restore` | `(path: string) => Promise<void>` | `backupManager.restore` | `ipcMain.handle` | `ipc.ts:580` |
| `Backup_BackupToWebdav` | `(webdavConfig: WebDavConfig) => Promise<void>` | `backupManager.backupToWebdav` | `ipcMain.handle` | `ipc.ts:581` |
| `Backup_RestoreFromWebdav` | `(webdavConfig: WebDavConfig) => Promise<void>` | `backupManager.restoreFromWebdav` | `ipcMain.handle` | `ipc.ts:582` |
| `Backup_ListWebdavFiles` | `(webdavConfig: WebDavConfig) => Promise<any>` | `backupManager.listWebdavFiles` | `ipcMain.handle` | `ipc.ts:583` |
| `Backup_CheckConnection` | `(webdavConfig: WebDavConfig) => Promise<boolean>` | `backupManager.checkConnection` | `ipcMain.handle` | `ipc.ts:584` |
| `Backup_CreateDirectory` | `(webdavConfig: WebDavConfig, path: string, options?: CreateDirectoryOptions) => Promise<void>` | `backupManager.createDirectory` | `ipcMain.handle` | `ipc.ts:585` |
| `Backup_DeleteWebdavFile` | `(fileName: string, webdavConfig: WebDavConfig) => Promise<void>` | `backupManager.deleteWebdavFile` | `ipcMain.handle` | `ipc.ts:586` |
| `Backup_BackupToLocalDir` | `(fileName: string, localConfig: { localBackupDir?, skipBackupFile? }) => Promise<void>` | `backupManager.backupToLocalDir` | `ipcMain.handle` | `ipc.ts:587` |
| `Backup_RestoreFromLocalBackup` | `(fileName: string, localBackupDir?: string) => Promise<void>` | `backupManager.restoreFromLocalBackup` | `ipcMain.handle` | `ipc.ts:588` |
| `Backup_ListLocalBackupFiles` | `(localBackupDir?: string) => Promise<string[]>` | `backupManager.listLocalBackupFiles` | `ipcMain.handle` | `ipc.ts:589` |
| `Backup_DeleteLocalBackupFile` | `(fileName: string, localBackupDir?: string) => Promise<void>` | `backupManager.deleteLocalBackupFile` | `ipcMain.handle` | `ipc.ts:590` |
| `Backup_BackupToS3` | `(s3Config: S3Config) => Promise<void>` | `backupManager.backupToS3` | `ipcMain.handle` | `ipc.ts:591` |
| `Backup_RestoreFromS3` | `(s3Config: S3Config) => Promise<void>` | `backupManager.restoreFromS3` | `ipcMain.handle` | `ipc.ts:592` |
| `Backup_ListS3Files` | `(s3Config: S3Config) => Promise<any>` | `backupManager.listS3Files` | `ipcMain.handle` | `ipc.ts:593` |
| `Backup_DeleteS3File` | `(fileName: string, s3Config: S3Config) => Promise<void>` | `backupManager.deleteS3File` | `ipcMain.handle` | `ipc.ts:594` |
| `Backup_CheckS3Connection` | `(s3Config: S3Config) => Promise<boolean>` | `backupManager.checkS3Connection` | `ipcMain.handle` | `ipc.ts:595` |
| `Backup_CreateLanTransferBackup` | `(data: string, destinationPath?: string) => Promise<string>` | `backupManager.createLanTransferBackup` | `ipcMain.handle` | `ipc.ts:596` |
| `Backup_DeleteLanTransferBackup` | `(filePath: string) => Promise<boolean>` | `backupManager.deleteLanTransferBackup` | `ipcMain.handle` | `ipc.ts:597` |

### 26. System (`system:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `System_GetDeviceType` | `() => Promise<string>` | 无 | `ipcMain.handle` | `ipc.ts:510` |
| `System_GetHostname` | `() => Promise<string>` | 无 | `ipcMain.handle` | `ipc.ts:511` |
| `System_GetCpuName` | `() => Promise<string>` | 无 | `ipcMain.handle` | `ipc.ts:512` |
| `System_CheckGitBash` | `() => Promise<boolean>` | 无 | `ipcMain.handle` | `ipc.ts:513` |
| `System_GetGitBashPath` | `() => Promise<string \| null>` | 无 | `ipcMain.handle` | `ipc.ts:534` |
| `System_GetGitBashPathInfo` | `() => Promise<GitBashPathInfo>` | 无 | `ipcMain.handle` | `ipc.ts:544` |
| `System_SetGitBashPath` | `(newPath: string \| null) => Promise<boolean>` | `newPath: string \| null` | `ipcMain.handle` | `ipc.ts:548` |
| `System_ToggleDevTools` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:573` |

> **GitBashPathInfo**: `{ path: string \| null, source: 'manual' \| 'auto' \| null }`

### 27. Events（主进程 → 渲染进程单向推送）

| 通道 | 推送方 | 推送数据类型 | 触发时机 |
|---|---|---|---|
| `ThemeUpdated` | `ThemeService.ts:33` | `ThemeMode` (暗/亮) | 系统主题变化 |
| `UpdateError` | `AppUpdater.ts:81` | `Error` | 更新出错 |
| `UpdateAvailable` | `AppUpdater.ts:87` | `UpdateInfo` | 发现新版本 |
| `UpdateNotAvailable` | `AppUpdater.ts:92` | 无 | 无新版本 |
| `DownloadProgress` | `AppUpdater.ts:97` | `ProgressInfo` | 下载进度 |
| `UpdateDownloaded` | `AppUpdater.ts:103` | `UpdateInfo` | 更新已下载 |
| `BackupProgress` | — 未在 main 中找到引用 — | — | — |
| `RestoreProgress` | — 未在 main 中找到引用 — | — | — |
| `DirectoryProcessingPercent` | `KnowledgeService.ts:365` | `{ baseId, percent, status, message }` | 知识库目录处理进度 |
| `FullscreenStatusChanged` | `WindowService.ts:203,207` | `boolean` | 全屏状态变化 |
| `HideMiniWindow` | `WindowService.ts:598` | 无 | 隐藏迷你窗口 |
| `ShowMiniWindow` | `WindowService.ts:602` | 无 | 显示迷你窗口 |
| `ReduxStoreReady` | `ReduxService.ts:50` (`ipcMain.handle`) | 无 | Redux store 已就绪 |
| `DownloadUpdate` | — 未在 main 中找到引用 — | — | — |

### 28. Store Sync (`store-sync:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `StoreSync_Subscribe` | `() => Promise<void>` | event.sender → windowId | `ipcMain.handle` | `StoreSyncService.ts:92` |
| `StoreSync_Unsubscribe` | `() => Promise<void>` | event.sender → windowId | `ipcMain.handle` | `StoreSyncService.ts:99` |
| `StoreSync_OnUpdate` | `(action: any) => Promise<void>` | `action: StoreSyncAction` | `ipcMain.handle` | `StoreSyncService.ts:106` |
| `StoreSync_BroadcastSync` | — 仅推送 — | — | **主→渲染** `webContents.send` | `StoreSyncService.ts:139` |

### 29. Selection Assistant (`selection:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `Selection_TextSelected` | — 仅推送 — | — | **主→渲染** | `SelectionService.ts:991` |
| `Selection_ToolbarHide` | `() => Promise<void>` | 无 | `ipcMain.handle` | `SelectionService.ts:1553` |
| `Selection_ToolbarVisibilityChange` | — 仅推送 — | `boolean` | **主→渲染** | `SelectionService.ts:499,503` |
| `Selection_ToolbarDetermineSize` | `(width: number, height: number) => Promise<void>` | `width, height: number` | `ipcMain.handle` | `SelectionService.ts:1561` |
| `Selection_WriteToClipboard` | `(text: string) => Promise<boolean>` | `text: string` | `ipcMain.handle` | `SelectionService.ts:1557` |
| `Selection_SetEnabled` | `(enabled: boolean) => Promise<void>` | `enabled: boolean` | `ipcMain.handle` | `SelectionService.ts:1565` |
| `Selection_SetTriggerMode` | `(triggerMode: string) => Promise<void>` | `triggerMode: string` | `ipcMain.handle` | `SelectionService.ts:1569` |
| `Selection_SetFilterMode` | `(filterMode: string) => Promise<void>` | `filterMode: string` | `ipcMain.handle` | `SelectionService.ts:1581` |
| `Selection_SetFilterList` | `(filterList: string[]) => Promise<void>` | `filterList: string[]` | `ipcMain.handle` | `SelectionService.ts:1585` |
| `Selection_SetFollowToolbar` | `(isFollowToolbar: boolean) => Promise<void>` | `isFollowToolbar: boolean` | `ipcMain.handle` | `SelectionService.ts:1573` |
| `Selection_SetRemeberWinSize` | `(isRemeberWinSize: boolean) => Promise<void>` | `isRemeberWinSize: boolean` | `ipcMain.handle` | `SelectionService.ts:1577` |
| `Selection_ProcessAction` | `(actionItem: ActionItem, isFullScreen?: boolean) => Promise<void>` | `actionItem, isFullScreen?: boolean` | `ipcMain.handle` | `SelectionService.ts:1590` |
| `Selection_ActionWindowClose` | `() => Promise<void>` | event.sender | `ipcMain.handle` | `SelectionService.ts:1594` |
| `Selection_ActionWindowMinimize` | `() => Promise<void>` | event.sender | `ipcMain.handle` | `SelectionService.ts:1601` |
| `Selection_ActionWindowPin` | `(isPinned: boolean) => Promise<void>` | `isPinned: boolean` | `ipcMain.handle` | `SelectionService.ts:1608` |
| `Selection_GetLinuxEnvInfo` | `() => Promise<LinuxEnvInfo>` | 无 | `ipcMain.handle` | `SelectionService.ts:1616` (仅 Linux) |
| `Selection_UpdateActionData` | — 仅推送 — | — | **主→渲染** | `SelectionService.ts:1331` |

### 30. Memory (`memory:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `Memory_Add` | `(messages: string \| AssistantMessage[], options?: AddMemoryOptions) => Promise<any>` | `messages, config` | `ipcMain.handle` | `ipc.ts:700` |
| `Memory_Search` | `(query: string, options: MemorySearchOptions) => Promise<MemorySearchResult>` | `query, config` | `ipcMain.handle` | `ipc.ts:701` |
| `Memory_List` | `(options?: MemoryListOptions) => Promise<any>` | `config` | `ipcMain.handle` | `ipc.ts:702` |
| `Memory_Delete` | `(id: string) => Promise<void>` | `id` | `ipcMain.handle` | `ipc.ts:703` |
| `Memory_Update` | `(id: string, memory: string, metadata?: Record<string, any>) => Promise<void>` | `id, memory, metadata` | `ipcMain.handle` | `ipc.ts:704` |
| `Memory_Get` | `(id: string) => Promise<MemoryItem \| null>` | `memoryId` | `ipcMain.handle` | `ipc.ts:705` |
| `Memory_SetConfig` | `(config: MemoryConfig) => Promise<void>` | `config` | `ipcMain.handle` | `ipc.ts:706` |
| `Memory_DeleteUser` | `(userId: string) => Promise<void>` | `userId` | `ipcMain.handle` | `ipc.ts:707` |
| `Memory_DeleteAllMemoriesForUser` | `(userId: string) => Promise<void>` | `userId` | `ipcMain.handle` | `ipc.ts:708` |
| `Memory_GetUsersList` | `() => Promise<string[]>` | 无 | `ipcMain.handle` | `ipc.ts:711` |
| `Memory_MigrateMemoryDb` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:712` |

> **MemoryConfig**: `{ embeddingDimensions?, embeddingModel?, llmModel?, embeddingApiClient?, customFactExtractionPrompt?, customUpdateMemoryPrompt?, isAutoDimensions? }`
> **AddMemoryOptions**: `{ userId?, agentId?, runId?, metadata?, filters?, infer? }`
> **MemorySearchOptions**: `{ userId?, agentId?, runId?, limit?, filters? }`
> **MemoryListOptions**: `{ userId?, agentId?, runId?, limit?, offset? }`

### 31. Trace (`trace:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `TRACE_SAVE_DATA` | `(topicId: string) => Promise<void>` | `topicId: string` | `ipcMain.handle` | `ipc.ts:940` |
| `TRACE_GET_DATA` | `(topicId: string, traceId: string, modelName?: string) => Promise<Span[]>` | `topicId, traceId, modelName?` | `ipcMain.handle` | `ipc.ts:941` |
| `TRACE_SAVE_ENTITY` | `(entity: SpanEntity) => Promise<void>` | `entity: SpanEntity` | `ipcMain.handle` | `ipc.ts:944` |
| `TRACE_GET_ENTITY` | `(spanId: string) => Promise<SpanEntity>` | `spanId: string` | `ipcMain.handle` | `ipc.ts:945` |
| `TRACE_BIND_TOPIC` | `(topicId: string, traceId: string) => Promise<void>` | `topicId, traceId` | `ipcMain.handle` | `ipc.ts:946` |
| `TRACE_CLEAN_TOPIC` | `(topicId: string, traceId?: string) => Promise<void>` | `topicId, traceId?` | `ipcMain.handle` | `ipc.ts:947` |
| `TRACE_TOKEN_USAGE` | `(spanId: string, usage: TokenUsage) => Promise<void>` | `spanId, usage` | `ipcMain.handle` | `ipc.ts:948` |
| `TRACE_CLEAN_HISTORY` | `(topicId: string, traceId: string, modelName?: string) => Promise<void>` | `topicId, traceId, modelName?` | `ipcMain.handle` | `ipc.ts:949` |
| `TRACE_OPEN_WINDOW` | `(topicId: string, traceId: string, autoOpen?: boolean, modelName?: string) => Promise<void>` | `topicId, traceId, autoOpen?, modelName?` | `ipcMain.handle` | `ipc.ts:952` |
| `TRACE_SET_TITLE` | `(title: string) => Promise<void>` | `title: string` | `ipcMain.handle` | `ipc.ts:957` |
| `TRACE_ADD_END_MESSAGE` | `(spanId: string, modelName: string, context: string) => Promise<void>` | `spanId, modelName, message` | `ipcMain.handle` | `ipc.ts:958` |
| `TRACE_CLEAN_LOCAL_DATA` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:961` |
| `TRACE_ADD_STREAM_MESSAGE` | `(spanId: string, modelName: string, context: string, message: any) => Promise<void>` | `spanId, modelName, context, msg` | `ipcMain.handle` | `ipc.ts:963` |

> **SpanEntity**: `{ id, name, parentId, traceId, status, kind, attributes, isEnd, events, startTime, endTime, links, topicId?, usage?, modelName? }`
> **TokenUsage**: `{ prompt_tokens, completion_tokens, total_tokens, prompt_tokens_details? }`

### 32. API Server (`api-server:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `ApiServer_Start` | `() => Promise<StartApiServerStatusResult>` | 无 | `ipcMain.handle` | `ApiServerService.ts:61` |
| `ApiServer_Stop` | `() => Promise<StopApiServerStatusResult>` | 无 | `ipcMain.handle` | `ApiServerService.ts:70` |
| `ApiServer_Restart` | `() => Promise<RestartApiServerStatusResult>` | 无 | `ipcMain.handle` | `ApiServerService.ts:79` |
| `ApiServer_GetStatus` | `() => Promise<GetApiServerStatusResult>` | 无 | `ipcMain.handle` | `ApiServerService.ts:88` |
| `ApiServer_Ready` | — 监听事件 — `onReady(cb)` | — **仅推送** 无参数 | **主→渲染** | `apiServer/server.ts:46` |
| `ApiServer_GetConfig` | — 未在 preload 中暴露 — | 无 | `ipcMain.handle` | `ApiServerService.ts:103` |

> **GetApiServerStatusResult**: `{ running: boolean, config: ApiServerConfig \| null }`

### 33. Anthropic OAuth (`anthropic:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `Anthropic_StartOAuthFlow` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:986` |
| `Anthropic_CompleteOAuthWithCode` | `(code: string) => Promise<void>` | `code: string` | `ipcMain.handle` | `ipc.ts:987` |
| `Anthropic_CancelOAuthFlow` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:990` |
| `Anthropic_GetAccessToken` | `() => Promise<string>` | 无 | `ipcMain.handle` | `ipc.ts:991` |
| `Anthropic_HasCredentials` | `() => Promise<boolean>` | 无 | `ipcMain.handle` | `ipc.ts:992` |
| `Anthropic_ClearCredentials` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:993` |

### 34. External Apps

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `ExternalApps_DetectInstalled` | `() => Promise<ExternalAppInfo[]>` | 无 | `ipcMain.handle` | `ipc.ts:996` |

> **ExternalAppInfo**: `{ id: ExternalAppId, name: string, protocol: string, tags: ExternalAppTag[], path: string }`

### 35. Code Tools (`code-tools:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `CodeTools_Run` | `(cliTool: string, model: string, directory: string, env: Record<string, string>, options?: { autoUpdateToLatest?: boolean, terminal?: string }) => Promise<CodeToolsRunResult>` | 透传 | `ipcMain.handle` | `ipc.ts:999` |
| `CodeTools_GetAvailableTerminals` | `() => Promise<TerminalConfig[]>` | 无 | `ipcMain.handle` | `ipc.ts:1000` |
| `CodeTools_SetCustomTerminalPath` | `(terminalId: string, path: string) => Promise<void>` | `terminalId, path` | `ipcMain.handle` | `ipc.ts:1001` |
| `CodeTools_GetCustomTerminalPath` | `(terminalId: string) => Promise<string \| undefined>` | `terminalId` | `ipcMain.handle` | `ipc.ts:1004` |
| `CodeTools_RemoveCustomTerminalPath` | `(terminalId: string) => Promise<void>` | `terminalId` | `ipcMain.handle` | `ipc.ts:1007` |

> **CodeToolsRunResult**: `{ success: boolean, message: string, command: string }`
> **TerminalConfig**: `{ id: string, name: string, bundleId?: string, customPath?: string }`

### 36. OCR (`ocr:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `OCR_ocr` | `(file: SupportedOcrFile, provider: OcrProvider) => Promise<OcrResult>` | `file, provider` | `ipcMain.handle` | `ipc.ts:1012` |
| `OCR_ListProviders` | `() => Promise<string[]>` | 无 | `ipcMain.handle` | `ipc.ts:1015` |

### 37. OVMS (`ovms:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `Ovms_IsSupported` | `() => Promise<boolean>` | 无 | `ipcMain.handle` | `ipc.ts:1018` |
| `Ovms_AddModel` | `(modelName, modelId, modelSource, task: string) => Promise<void>` | `modelName, modelId, modelSource, task` | `ipcMain.handle` | `ipc.ts:1023` |
| `Ovms_StopAddModel` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:1027` |
| `Ovms_GetModels` | `() => Promise<any>` | 无 | `ipcMain.handle` | `ipc.ts:1028` |
| `Ovms_IsRunning` | `() => Promise<boolean>` | 无 | `ipcMain.handle` | `ipc.ts:1029` |
| `Ovms_GetStatus` | `() => Promise<any>` | 无 | `ipcMain.handle` | `ipc.ts:1030` |
| `Ovms_RunOVMS` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:1031` |
| `Ovms_StopOVMS` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:1032` |

### 38. CherryAI (`cherryai:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `Cherryai_GetSignature` | `(params: { method, path, query, body }) => Promise<string>` | `params` | `ipcMain.handle` | `ipc.ts:1050` |

### 39. Global Skills (`skill:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `Skill_List` | `(agentId?: string) => Promise<SkillResult<InstalledSkill[]>>` | `agentId?: string` | `ipcMain.handle` | `ipc.ts:1053` |
| `Skill_Install` | `(options: SkillInstallOptions) => Promise<SkillResult<InstalledSkill>>` | `options` | `ipcMain.handle` | `ipc.ts:1063` |
| `Skill_Uninstall` | `(skillId: string) => Promise<SkillResult<void>>` | `skillId: string` | `ipcMain.handle` | `ipc.ts:1073` |
| `Skill_Toggle` | `(options: SkillToggleOptions) => Promise<SkillResult<InstalledSkill \| null>>` | `options` | `ipcMain.handle` | `ipc.ts:1083` |
| `Skill_InstallFromZip` | `(options: SkillInstallFromZipOptions) => Promise<SkillResult<InstalledSkill>>` | `options` | `ipcMain.handle` | `ipc.ts:1103` |
| `Skill_InstallFromDirectory` | `(options: SkillInstallFromDirectoryOptions) => Promise<SkillResult<InstalledSkill>>` | `options` | `ipcMain.handle` | `ipc.ts:1113` |
| `Skill_ReadFile` | `(skillId: string, filename: string) => Promise<SkillResult<string \| null>>` | `skillId, filename` | `ipcMain.handle` | `ipc.ts:1123` |
| `Skill_ListFiles` | `(skillId: string) => Promise<SkillResult<SkillFileNode[]>>` | `skillId` | `ipcMain.handle` | `ipc.ts:1133` |
| `Skill_ListLocal` | `(workdir: string) => Promise<SkillResult<LocalSkill[]>>` | `workdir: string` | `ipcMain.handle` | `ipc.ts:1143` |

> **SkillResult\<T\>**: `{ success: true, data: T } \| { success: false, error: any }`

### 40. Local Transfer (`local-transfer:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `LocalTransfer_ListServices` | `() => Promise<LocalTransferState>` | 无 → `localTransferState` | `ipcMain.handle` | `ipc.ts:1156` |
| `LocalTransfer_StartScan` | `() => Promise<LocalTransferState>` | 无 | `ipcMain.handle` | `ipc.ts:1157` |
| `LocalTransfer_StopScan` | `() => Promise<LocalTransferState>` | 无 | `ipcMain.handle` | `ipc.ts:1158` |
| `LocalTransfer_ServicesUpdated` | — 监听事件 — `onServicesUpdated(cb)` | — **仅推送** `LocalTransferState` | **主→渲染** | `LocalTransferService.ts:203` |
| `LocalTransfer_Connect` | `(payload: LocalTransferConnectPayload) => Promise<LanHandshakeAckMessage>` | `payload` | `ipcMain.handle` | `ipc.ts:1159` |
| `LocalTransfer_Disconnect` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:1162` |
| `LocalTransfer_ClientEvent` | — 监听事件 — `onClientEvent(cb)` | — **仅推送** `LanClientEvent` | **主→渲染** | `LanTransferClientService.ts:514` |
| `LocalTransfer_SendFile` | `(filePath: string) => Promise<LanFileCompleteMessage>` | `{ filePath: string }` | `ipcMain.handle` | `ipc.ts:1163` |
| `LocalTransfer_CancelTransfer` | `() => Promise<void>` | 无 | `ipcMain.handle` | `ipc.ts:1166` |

### 41. OpenClaw (`openclaw:*`)

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `OpenClaw_CheckInstalled` | `() => Promise<{ installed: boolean, path: string \| null, needsMigration: boolean }>` | 透传 | `ipcMain.handle` | `ipc.ts:1173` |
| `OpenClaw_Install` | `() => Promise<OperationResult>` | 透传 | `ipcMain.handle` | `ipc.ts:1174` |
| `OpenClaw_Uninstall` | `() => Promise<OperationResult>` | 透传 | `ipcMain.handle` | `ipc.ts:1175` |
| `OpenClaw_InstallProgress` | — 仅推送 — | `{ message, type }` | **主→渲染** | `OpenClawService.ts:185` |
| `OpenClaw_StartGateway` | `(port?: number) => Promise<OperationResult>` | 透传 | `ipcMain.handle` | `ipc.ts:1176` |
| `OpenClaw_StopGateway` | `() => Promise<OperationResult>` | 透传 | `ipcMain.handle` | `ipc.ts:1177` |
| `OpenClaw_GetStatus` | `() => Promise<{ status: OpenClawGatewayStatus, port: number }>` | 透传 | `ipcMain.handle` | `ipc.ts:1178` |
| `OpenClaw_CheckHealth` | `() => Promise<OpenClawHealthInfo>` | 透传 | `ipcMain.handle` | `ipc.ts:1179` |
| `OpenClaw_GetDashboardUrl` | `() => Promise<string>` | 透传 | `ipcMain.handle` | `ipc.ts:1180` |
| `OpenClaw_SyncConfig` | `(provider: Provider, primaryModel: Model) => Promise<OperationResult>` | 透传 | `ipcMain.handle` | `ipc.ts:1181` |
| `OpenClaw_GetChannels` | `() => Promise<OpenClawChannelInfo[]>` | 透传 | `ipcMain.handle` | `ipc.ts:1182` |
| `OpenClaw_CheckUpdate` | `() => Promise<{ hasUpdate: boolean, currentVersion, latestVersion, message? }>` | 透传 | `ipcMain.handle` | `ipc.ts:1183` |
| `OpenClaw_PerformUpdate` | `() => Promise<OperationResult>` | 透传 | `ipcMain.handle` | `ipc.ts:1184` |

> **OperationResult**: `{ success: true } \| { success: false, message: string }`

### 42. 工具 / 杂项

| 通道 | Renderer API 签名 | Handler 入参 | 注册方式 | 注册位置 |
|---|---|---|---|---|
| `Zip_Compress` | `(text: string) => Promise<string>` | `text: string` | `ipcMain.handle` | `ipc.ts:506` |
| `Zip_Decompress` | `(text: Buffer) => Promise<string>` | `text: Buffer` | `ipcMain.handle` | `ipc.ts:507` |
| `Export_Word` | `(markdown: string, fileName: string) => Promise<void>` | 透传 | `ipcMain.handle` | `ipc.ts:674` |
| `Shortcuts_Update` | `(shortcuts: Shortcut[]) => Promise<void>` | `shortcuts: Shortcut[]` | `ipcMain.handle` | `ipc.ts:682` |
| `SearchWindow_Open` | `(uid: string, show?: boolean) => Promise<void>` | `uid, show?` | `ipcMain.handle` | `ipc.ts:895` |
| `SearchWindow_Close` | `(uid: string) => Promise<void>` | `uid` | `ipcMain.handle` | `ipc.ts:898` |
| `SearchWindow_OpenUrl` | `(uid: string, url: string) => Promise<any>` | `uid, url` | `ipcMain.handle` | `ipc.ts:901` |
| `Analytics_TrackTokenUsage` | `(data: TokenUsageData) => Promise<void>` | `data: TokenUsageData` | `ipcMain.handle` | `ipc.ts:1199` |

> **Shortcut**: `{ key: string, shortcut: string[], editable: boolean, enabled: boolean, system: boolean }`

### 43. 已定义但未在代码库中使用的通道

| 通道 | 说明 |
|---|---|
| `Gemini_UploadFile` | 枚举已定义，但代码库中无引用 |
| `Gemini_Base64File` | 同上 |
| `Gemini_RetrieveFile` | 同上 |
| `Gemini_ListFiles` | 同上 |
| `Gemini_DeleteFile` | 同上 |
| `Minapp` | 枚举已定义，但代码库中无引用（`minapp` 仅作为侧边栏类型使用） |
| `Provider_AddKey` | 枚举已定义，但代码库中无引用 |

---

## 注册模式总结

### 模式 A：集中注册（`ipc.ts`）

大多数 IPC handler 集中在 `src/main/ipc.ts` 的 `registerIpc()` 函数中注册。按功能分为：

- **内联 Lambda Handler**: `ipcMain.handle(IpcChannel.XXX, (_, param) => { ... })` — 逻辑直接写在 handler 中
- **委托给 Service**: `ipcMain.handle(IpcChannel.XXX, service.method.bind(service))` — 通过 `.bind()` 委托
- **委托给函数**: `ipcMain.handle(IpcChannel.XXX, someFunction)` — 直接引用纯函数（如 `getDeviceType`）

### 模式 B：Service 内部注册

以下 Service 通过 `registerIpcHandler()` / `registerIpcHandlers()` 方法在自身内部注册 IPC handler：

| Service | 注册方法 | 注册通道数 | 调用时机 |
|---|---|---|---|
| `StoreSyncService` | `registerIpcHandler()` | 3 | `ipc.ts:927` |
| `SelectionService` | `registerIpcHandler()` | 13+ | `ipc.ts:930` (static) |
| `ApiServerService` | `registerIpcHandlers()` | 5 | `ipc.ts:983` |
| `ReduxService` | constructor | 1 | 实例化时 |
| `LoggerService` | `registerIpcHandler()` | 1 | 内部调用 |
| `sessionStreamIpc` | `registerSessionStreamIpc()` | 3 | 调用方导入执行 |
| `tool-permissions.ts` | `ensureIpcHandlersRegistered()` | 1 | 懒加载 |
| `PythonService` | `setupIpcHandlers()` | 1 (`ipcMain.on`) | constructor |

### 模式 C：主进程主动推送（`webContents.send`）

约 30+ 个通道仅用于主进程 → 渲染进程的单向事件推送，无对应的 `ipcMain.handle` 注册。渲染进程通过 `ipcRenderer.on(channel, listener)` 监听，在 `src/preload/index.ts` 中以 `onXxx(callback)` 方式暴露给前端组件。

---

## 备注

1. **未使用的枚举值**: `Gemini_UploadFile`, `Gemini_Base64File`, `Gemini_RetrieveFile`, `Gemini_ListFiles`, `Gemini_DeleteFile`, `Minapp`, `Provider_AddKey` 虽然定义在 `IpcChannel` 枚举中，但整个代码库中没有任何引用。
2. **非标准通道名**: `PythonService.ts` 中使用了 `ipcMain.on('python-execution-response', ...)`，这是一个原始字符串而非 `IpcChannel` 枚举值。
3. **`BackupProgress` 和 `RestoreProgress`**: 枚举定义了这两个事件通道，但 `src/main` 中未找到推送它们的代码。
4. **类型来源说明**: Renderer API 签名字段基于 `src/preload/index.ts` 中 `window.api` 对象的定义（`contextBridge.exposeInMainWorld('api', api)`），所有 TypeScript 类型均可在 `src/renderer/src/types/` 和 `packages/shared/` 中找到定义。

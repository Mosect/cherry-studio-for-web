# 🍒 Cherry Studio Server Mode

将 Cherry Studio 以独立的 HTTP 服务方式运行，无需 Electron 桌面环境。

## 架构说明

```
src/server/          # Electron API shims（模拟 Electron API 为 Node.js 兼容实现）
src/web/             # Web 端 shims（渲染进程兼容层）
server-electron.vite.config.ts   # 服务端构建配置
server-electron-builder.yml      # 打包配置
```

### 工作原理

通过替换 Electron 特有 API 为 Node.js/Web 兼容实现，使 Cherry Studio 的核心逻辑可以在纯 Node.js 环境中以 HTTP 服务方式运行：

- **`electron-shim.ts`**：模拟 `app`、`ipcMain`、`BrowserWindow` 等 Electron 主进程 API
- **WebSocket IPC**：用 WebSocket 替代 Electron IPC 实现前后端通信
- **Express + WebSocket**：提供 HTTP API 和实时推送能力

## 已知限制

### ❌ 不可用
- **文件选择对话框**：依赖 Electron 原生对话框 (`dialog.showOpenDialog`、`dialog.showSaveDialog`)，当前 shim 仅返回空结果
- **系统托盘** (`Tray`)
- **全局快捷键** (`globalShortcut`)
- **系统通知** (`Notification`) — shim 仅打印日志，不真正弹出通知
- **剪贴板读写** (`clipboard`) — shim 仅打印日志
- **自动更新** (`electron-updater`)
- **屏幕信息获取** (`screen`)
- **原生菜单** (`Menu`、`setApplicationMenu`)

### ⚠️ 部分可用
- **主题切换**：`nativeTheme.shouldUseDarkColors` 初始为 `false`，可通过 API 切换，但无法跟随系统主题
- **代理设置**：shim 返回空成功，实际代理需通过环境变量配置
- **会话管理** (`session`)：基础方法有桩实现，高级功能不可用

### ✅ 可用
- LLM 对话（多模型、多供应商）
- AI 助手管理
- MCP 服务器
- 知识库（RAG）
- WebDAV 备份
- 多窗口路由
- 主题切换（需手动设置）
- 大部分设置页面

## 快速开始

```bash
# 构建服务端
pnpm build:server

# 启动服务（默认端口 3000）
pnpm start:server

# 指定端口
SERVER_PORT=8080 pnpm start:server
```

## 构建输出

构建产物位于 `out/main/` 目录，入口文件为 `index.js`。

## 环境变量

| 变量 | 说明 | 默认值 |
|---|---|---|
| `SERVER_PORT` | HTTP 服务端口 | `3000` |
| `WEB_DIR` | 前端静态文件目录 | `../web` |
| `APP_DATA_DIR` | 应用数据目录 | `./AppData` |
| `APP_RESOURCES_DIR` | 资源文件目录 | `./resources` |

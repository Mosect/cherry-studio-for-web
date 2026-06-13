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

## 开发说明

> ⚠️ **当前不支持开发模式**。由于项目通过 shim 方式模拟 Electron API，开发环境无法保证所有 shim 和别名解析正确工作。请始终通过构建打包来验证和使用。

## 构建

```bash
# 基础构建（仅编译，不打包）
pnpm server:build

# 打包为可分发应用（platform: mac / linux / win, arch: arm64 / x64）
pnpm server:build:mac:arm64    # macOS ARM64
pnpm server:build:mac:x64      # macOS x64
pnpm server:build:linux:arm64  # Linux ARM64
pnpm server:build:linux:x64    # Linux x64
pnpm server:build:win:arm64    # Windows ARM64
pnpm server:build:win:x64      # Windows x64
```

## 构建输出

构建产物位于 `out/main/` 目录，入口文件为 `index.js`。
完整打包产物由 electron-builder 输出到 `dist/` 目录。

## 环境变量

| 变量 | 说明 | 默认值 |
|---|---|---|
| `SERVER_PORT` | HTTP 服务端口 | `3000` |
| `WEB_DIR` | 前端静态文件目录 | `../web` |
| `APP_DATA_DIR` | 应用数据目录 | `./AppData` |
| `APP_RESOURCES_DIR` | 资源文件目录 | `./resources` |

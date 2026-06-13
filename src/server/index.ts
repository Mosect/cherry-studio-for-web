import { loggerService } from '@logger'
import cors from 'cors'
import express from 'express'
import fs from 'fs'
import path from 'path'

import { registerRoutes } from './api.js'
import { setupIpcWs } from './electron-shim.js'
import { app, PORT, server, webDir, wss } from './server-env'

const logger = loggerService.withContext('server')

async function main() {
  // Wire up IPC WebSocket handler immediately so frontend doesn't timeout
  // waiting for app.whenReady() → bootstrap → registerIpc chain to complete.
  setupIpcWs(wss)

  // ---- API routes ----
  app.use(
    express.json({
      limit: '50mb'
    })
  )
  registerRoutes(app)

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: Date.now() })
  })

  function sendFile(res: express.Response, relativePath: string) {
    const filePath = path.join(webDir, relativePath)
    if (fs.existsSync(filePath)) {
      res.sendFile(filePath)
    } else {
      res.status(404).json({ error: 'Not Found' })
    }
  }

  // ---- Page routes ----
  app.get('/', (_req, res) => {
    sendFile(res, 'index.html')
  })

  // ---- WebSocket paths — only /socket/ipc handled internally, others 404 ----
  app.get('/socket/{*subpath}', (_req, res) => {
    res.status(404).json({ error: 'Not Found' })
  })

  // ---- Static assets (GET /assets/* → webDir/assets/) ----
  app.get('/assets/{*subpath}', (req, res) => {
    sendFile(res, req.path)
  })

  app.use(
    cors({
      origin: ['https://api.cherry-ai.com/'],
      credentials: true,
      allowedHeaders: ['http-referer']
    })
  )

  // 加载apiServer
  await import('../main/apiServer')

  // ---- Everything else → 404 ----
  app.all('/{*subpath}', (_req, res) => {
    res.status(404).json({ error: 'Not Found' })
  })

  server.listen(PORT, () => {
    logger.info(`Server running at http://localhost:${PORT}`)
    logger.info(`  webDir = ${webDir}`)
    logger.info(`  / → windows/main/index.html`)
    logger.info(`  /settings → windows/main/index.html`)
    logger.info(`  /settings/provider → windows/main/index.html`)
    logger.info(`  /assets/* → webDir/assets/`)
    logger.info(`  /api/* → API endpoints`)
    logger.info(`  /socket/ipc → WebSocket IPC`)
  })

  await import('../main/index.js')
}

main().catch((err) => {
  logger.error('Initialize failed', err)
})

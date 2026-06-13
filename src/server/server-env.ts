import express from 'express'
import { createServer } from 'http'
import path from 'path'
import { WebSocketServer } from 'ws'

export const PORT = parseInt(process.env.SERVER_PORT || '3000', 10)
export const webDir = path.resolve(process.env.WEB_DIR || '../web')

export const app = express()
export const server = createServer(app)

// ---- Unified WebSocket ----
export const wss = new WebSocketServer({ server })

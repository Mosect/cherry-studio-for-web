import { extname } from 'node:path'

import { loggerService } from '@logger'
import { fileStorage } from '@main/services/FileStorage'
import { extractPdfText } from '@shared/utils/pdf'
import type { Express } from 'express'

const logger = loggerService.withContext('api')

const NIL = null as any

export function registerRoutes(app: Express): void {
  logger.info('registerRoutes')

  // L456: fileManager.isTextFile
  app.get('/api/file/istext', async (req, res) => {
    try {
      res.json({ result: await fileStorage.isTextFile(NIL, req.query.path as string) })
    } catch (e: any) {
      res.status(500).json({ error: e.message })
    }
  })
  // ---- file/serverApi extras (NOT in ipc.ts — keep own impl) ----
  app.get('/api/file/supported', (req, res) => {
    const filePath = req.query.path as string
    const exts = ((req.query.exts as string) || '').split(',').filter(Boolean)
    const ext = extname(filePath).toLowerCase()
    res.json({ result: exts.length === 0 || exts.includes(ext) })
  })
  app.post('/api/file/filter', (req, res) => {
    const { files, exts } = req.body as { files: { path: string }[]; exts: string[] }
    const set = new Set(exts.map((e: string) => e.toLowerCase()))
    res.json({ files: files.filter((f) => set.has(extname(f.path).toLowerCase())) })
  })

  // ============================================================
  //  pdf — L466: extractPdfText()
  // ============================================================
  app.post('/api/pdf/extract', async (req, res) => {
    try {
      const { path: filePath, data } = req.body as { path?: string; data?: Uint8Array | ArrayBuffer | string }
      res.json({ text: await extractPdfText(data ?? filePath) })
    } catch (e: any) {
      res.status(500).json({ error: e.message })
    }
  })
}

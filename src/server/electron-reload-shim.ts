// Shim for electron-reload — no-op for the web server runtime
import { loggerService } from '@logger'

const logger = loggerService.withContext('electron-reload-shim')

export default function electronReload() {
  logger.info('electronReload (no-op)')
}

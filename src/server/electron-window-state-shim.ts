// Shim for electron-window-state — no-op for the web server runtime
import { loggerService } from '@logger'

const logger = loggerService.withContext('electron-window-state-shim')

export default function windowStateKeeper() {
  logger.info('windowStateKeeper (no-op)')
  return {
    x: undefined as number | undefined,
    y: undefined as number | undefined,
    width: 1024,
    height: 768,
    isMaximized: false,
    manage: () => {
      logger.info('windowState.manage')
    },
    unmanage: () => {
      logger.info('windowState.unmanage')
    }
  }
}

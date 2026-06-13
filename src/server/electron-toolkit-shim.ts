// Shim for @electron-toolkit/* — replaces Electron toolkit APIs with no-ops for the web server runtime
import { loggerService } from '@logger'

const logger = loggerService.withContext('electron-toolkit-shim')

export const optimizer: Record<string, any> = {
  watchWindowShortcuts: () => {
    logger.info('optimizer.watchWindowShortcuts')
  },
  registerFramelessWindowIpc: () => {
    logger.info('optimizer.registerFramelessWindowIpc')
  }
}

export const electronApp: Record<string, any> = {
  setAppUserModelId: (...args: any[]) => {
    logger.info('electronApp.setAppUserModelId: ' + args.join(', '))
  }
}

export const is: Record<string, any> = {
  mac: false,
  windows: false,
  linux: false,
  electron: false
}

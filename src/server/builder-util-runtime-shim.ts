// Shim for builder-util-runtime — replaces electron-updater runtime for the web server
import { loggerService } from '@logger'

import { app } from './electron-shim.js'

const logger = loggerService.withContext('builder-util-runtime-shim')

export class AppUpdater {
  constructor() {
    logger.info('AppUpdater created')
  }
  checkForUpdates() {
    logger.info('AppUpdater.checkForUpdates')
    return Promise.resolve(null)
  }
  downloadUpdate() {
    logger.info('AppUpdater.downloadUpdate')
    return Promise.resolve(null)
  }
  quitAndInstall() {
    logger.info('AppUpdater.quitAndInstall')
  }
}

export class CancellationToken {
  cancel() {
    logger.info('CancellationToken.cancel')
  }
  get cancelled() {
    return false
  }
}

function noop(..._args: any[]) {}

export const autoUpdater = {
  logger: logger as any,
  forceDevUpdateConfig: !app.isPackaged,
  autoDownload: false,
  autoInstallOnAppQuit: false,
  requestHeaders: {} as Record<string, string>,
  channel: '',
  allowDowngrade: false,
  disableDifferentialDownload: true,
  currentVersion: '',

  on: noop,
  removeListener: noop,
  removeAllListeners: noop,
  setFeedURL: noop,
  checkForUpdates: () => Promise.resolve(null),
  downloadUpdate: () => Promise.resolve(null),
  quitAndInstall: noop
}

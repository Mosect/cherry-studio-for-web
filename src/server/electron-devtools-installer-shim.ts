// Shim for electron-devtools-installer — no-op for the web server runtime
import { loggerService } from '@logger'

const logger = loggerService.withContext('electron-devtools-installer-shim')

export default function installExtension() {
  logger.info('installExtension (no-op)')
  return Promise.resolve('')
}

export const REACT_DEVELOPER_TOOLS = ''
export const REDUX_DEVTOOLS = ''
export const REACT_PERF = ''
export const MOBX_DEVTOOLS = ''
export const APOLLO_DEVELOPER_TOOLS = ''
export const VUEJS_DEVTOOLS = ''
export const VUEJS3_DEVTOOLS = ''
export const ANGULAR_DEVTOOLS = ''
export const CYCLEJS_DEVTOOL = ''
export const SVELTE_DEVTOOLS = ''
export const JQUERY_DEBUGGER = ''
export const BACKBONE_DEBUGGER = ''
export const EMBER_INSPECTOR = ''

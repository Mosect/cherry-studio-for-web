import { ipcRenderer, process as electronProcess, webFrame, webUtils } from './electron-shim'

export const electronAPI = {
  ipcRenderer,
  webUtils,
  webFrame,
  process: electronProcess
}

export type ElectronAPI = typeof electronAPI

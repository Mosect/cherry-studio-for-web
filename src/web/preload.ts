import './electron-shim'
import './electron-toolkit-shim'
import '../preload/index'

import { serverApi } from './serverApi'

;(window as any).serverApi = serverApi

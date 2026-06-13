import './app'

import { loggerService } from '@logger'

const logger = loggerService.withContext('ApiServer')

export class ApiServer {
  async start(): Promise<void> {
    logger.info('start')
  }

  async stop(): Promise<void> {
    logger.info('stop')
  }

  async restart(): Promise<void> {
    logger.info('restart')
  }

  isRunning(): boolean {
    return true
  }
}

export const apiServer = new ApiServer()

// Shim for electron-store — replaces with a simple JSON file store for the web server runtime

import { loggerService } from '@logger'
import { app } from 'electron'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs'
import { join, resolve } from 'path'

const logger = loggerService.withContext('electron-store-shim')

const dataDir = resolve(app.getAppPath(), '.data')
if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true })
  logger.info('data directory created: ' + dataDir)
}

export default class Store<T extends Record<string, any> = Record<string, any>> {
  private _path: string
  private data: T

  constructor(options?: { name?: string; defaults?: T }) {
    const name = options?.name || 'config'
    this._path = join(dataDir, `${name}.json`)
    const defaults = options?.defaults || ({} as T)

    if (existsSync(this._path)) {
      try {
        this.data = { ...defaults, ...JSON.parse(readFileSync(this._path, 'utf-8')) }
      } catch {
        this.data = { ...defaults }
      }
    } else {
      this.data = { ...defaults }
      this.save()
    }
    logger.info(`Store created: ${name}`)
  }

  get<K extends keyof T>(key: K): T[K]
  get<K extends keyof T>(key: K, defaultValue: T[K]): T[K]
  get<K extends keyof T>(key: K, defaultValue?: T[K]): T[K] | undefined {
    return this.data[key] ?? defaultValue
  }

  set<K extends keyof T>(key: K, value: T[K]): void
  set(key: string, value: any): void {
    ;(this.data as any)[key] = value
    this.save()
  }

  has(key: string): boolean {
    return key in this.data
  }

  delete(key: string): void {
    delete (this.data as any)[key]
    this.save()
  }

  clear(): void {
    this.data = {} as T
    this.save()
  }

  get store(): T {
    return { ...this.data }
  }

  set store(value: T) {
    this.data = value
    this.save()
  }

  get size(): number {
    return Object.keys(this.data).length
  }

  get path(): string {
    return this._path
  }

  private save(): void {
    writeFileSync(this._path, JSON.stringify(this.data, null, 2))
  }
}

import { Arch } from 'electron-builder'
import fs from 'fs'
import { createRequire } from 'module'
import path from 'path'
import { fileURLToPath } from 'url'
const require = createRequire(import.meta.url)
const beforePack = require('./after-pack.js').default
const { copyServerOut } = require('./copy-server-out.js')

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const platformMap = {
  mac: 'darwin',
  windows: 'win32',
  linux: 'linux'
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) {
    console.warn(`[server-after-pack] Source directory not found, skipping: ${src}`)
    return
  }
  fs.mkdirSync(dest, { recursive: true })
  fs.cpSync(src, dest, { recursive: true, dereference: true })
  console.log(`[server-after-pack] Copied ${src} → ${dest}`)
}

function findAsarUnpackedDir(appOutDir) {
  // macOS: app.asar.unpacked is inside .app bundle (e.g. Cherry Studio.app/Contents/Resources/)
  const appBundle = fs.readdirSync(appOutDir).find((f) => f.endsWith('.app'))
  if (appBundle) {
    const p = path.join(appOutDir, appBundle, 'Contents', 'Resources', 'app.asar.unpacked')
    if (fs.existsSync(p)) return p
  }

  // Windows/Linux: app.asar.unpacked is directly under appOutDir/resources/
  const candidates = [path.join(appOutDir, 'resources', 'app.asar.unpacked'), path.join(appOutDir, 'app.asar.unpacked')]
  for (const p of candidates) {
    if (fs.existsSync(p)) return p
  }
  return null
}

const _default = async function (context) {
  await beforePack(context)

  const arch = context.arch === Arch.arm64 ? 'arm64' : 'x64'
  const platformName = context.packager.platform.name
  const platform = platformMap[platformName] || platformName

  const projectRoot = path.resolve(__dirname, '..')
  const outDir = path.join(projectRoot, 'dist', `server-${platform}-${arch}`)
  const serverDir = path.join(outDir, 'server')

  // 1. Copy asarUnpackedDir/* → outDir/server
  const asarUnpackedDir = findAsarUnpackedDir(context.appOutDir)
  if (asarUnpackedDir) {
    copyDir(asarUnpackedDir, serverDir)
  } else {
    console.warn('[server-after-pack] app.asar.unpacked not found under appOutDir, skipping')
  }

  // 2. Copy all build outputs (main, renderer, web, preload) via shared function
  copyServerOut(platform, arch)
}

export { _default as default }

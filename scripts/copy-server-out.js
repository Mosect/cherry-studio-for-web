/**
 * 快速复制脚本：仅复制 electron-vite 构建产物 (out/*) 到 server 分发目录。
 * 在首次完整构建 (pnpm run server:build:mac:arm64) 之后使用，跳过 electron-builder 的耗时步骤。
 *
 * Usage: node scripts/copy-server-out.js <platform> <arch>
 *   platform: darwin | win32 | linux
 *   arch:     arm64 | x64
 *   Example:  node scripts/copy-server-out.js darwin arm64
 */

const fs = require('fs')
const path = require('path')

function injectPreloadScript(webDir) {
  const preloadSrc = './assets/preload/index.js'
  const entries = fs.readdirSync(webDir, { withFileTypes: true })
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue
    const htmlPath = path.join(webDir, entry.name)
    let html = fs.readFileSync(htmlPath, 'utf-8')
    const scriptTag = `<script src="${preloadSrc}"></script>`
    if (html.includes(scriptTag)) {
      console.log(`[copy-server-out] Preload already injected, skipping: ${entry.name}`)
      continue
    }
    html = html.replace(/(<body[^>]*>)/, `$1\n    ${scriptTag}`)
    fs.writeFileSync(htmlPath, html, 'utf-8')
    console.log(`[copy-server-out] Injected preload into: ${entry.name}`)
  }
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) {
    console.warn(`[copy-server-out] Source not found, skipping: ${src}`)
    return
  }
  fs.mkdirSync(dest, { recursive: true })
  fs.cpSync(src, dest, { recursive: true, dereference: true })
  console.log(`[copy-server-out] Copied ${src} → ${dest}`)
}

/**
 * 将所有构建产物 (out/*) 复制到对应平台的分发目录。
 * @param {string} platform - darwin | win32 | linux
 * @param {string} arch - arm64 | x64
 */
function copyServerOut(platform, arch) {
  const projectRoot = path.resolve(__dirname, '..')
  const outDir = path.join(projectRoot, 'dist', `server-${platform}-${arch}`)

  const serverDir = path.join(outDir, 'server')
  const webDir = path.join(outDir, 'web')
  const webPreloadDir = path.join(webDir, 'assets', 'preload')

  const outMainDir = path.join(projectRoot, 'out', 'main')
  const outRendererDir = path.join(projectRoot, 'out', 'renderer')
  const outWebDir = path.join(projectRoot, 'out', 'web')
  const outPreloadDir = path.join(projectRoot, 'out', 'preload')

  copyDir(outMainDir, serverDir)
  copyDir(outRendererDir, webDir)
  copyDir(outWebDir, webDir) // out/web/index.html 合并到 web 目录
  copyDir(outPreloadDir, webPreloadDir)

  // Inject preload script into all HTML files (placed at beginning of <body>)
  injectPreloadScript(webDir)

  console.log(`[copy-server-out] Done: ${outDir}`)
}

module.exports = { copyServerOut }

// CLI entry point
if (require.main === module) {
  const [, , platform, arch] = process.argv
  if (!platform || !arch) {
    console.error('Usage: node scripts/copy-server-out.js <platform> <arch>')
    console.error('  Example: node scripts/copy-server-out.js darwin arm64')
    process.exit(1)
  }
  copyServerOut(platform, arch)
}

import react from '@vitejs/plugin-react-swc'
import { CodeInspectorPlugin } from 'code-inspector-plugin'
import { defineConfig } from 'electron-vite'
import { resolve } from 'path'
import { visualizer } from 'rollup-plugin-visualizer'

// assert not supported by biome
// import pkg from './package.json' assert { type: 'json' }
import pkg from './package.json'
import { buildProxyBootstrapPlugin } from './scripts/buildProxyBootstrapPlugin'

const visualizerPlugin = (type: 'renderer' | 'main') => {
  return process.env[`VISUALIZER_${type.toUpperCase()}`] ? [visualizer({ open: true })] : []
}

const isDev = process.env.NODE_ENV === 'development'
const isProd = process.env.NODE_ENV === 'production'

const outDir = resolve(__dirname, 'out')

export default defineConfig({
  main: {
    define: {
      __APP_VERSION__: JSON.stringify(`v${pkg.version}`)
    },
    plugins: [
      ...visualizerPlugin('main'),
      buildProxyBootstrapPlugin({
        dependencies: Object.keys(pkg.dependencies),
        isProd,
        rootDir: __dirname
      })
    ],
    resolve: {
      alias: {
        // Electron & toolkit shims
        electron: resolve(__dirname, 'src/server/electron-shim.ts'),
        '@electron-toolkit/utils': resolve(__dirname, 'src/server/electron-toolkit-shim.ts'),
        'electron-store': resolve(__dirname, 'src/server/electron-store-shim.ts'),
        'electron-updater': resolve(__dirname, 'src/server/builder-util-runtime-shim.ts'),
        'builder-util-runtime': resolve(__dirname, 'src/server/builder-util-runtime-shim.ts'),
        'electron-devtools-installer': resolve(__dirname, 'src/server/electron-devtools-installer-shim.ts'),
        'electron-window-state': resolve(__dirname, 'src/server/electron-window-state-shim.ts'),
        'electron-reload': resolve(__dirname, 'src/server/electron-reload-shim.ts'),

        '@main': resolve('src/main'),
        '@types': resolve('src/renderer/src/types'),
        '@shared': resolve('packages/shared'),
        '@logger': resolve('src/main/services/LoggerService'),
        '@mcp-trace/trace-core': resolve('packages/mcp-trace/trace-core'),
        '@mcp-trace/trace-node': resolve('packages/mcp-trace/trace-node')
      }
    },
    build: {
      outDir: resolve(outDir, 'main'),
      commonjsOptions: {
        transformMixedEsModules: true,
        esmExternals: true
      },
      rollupOptions: {
        external: ['bufferutil', 'utf-8-validate', ...Object.keys(pkg.dependencies)],
        output: {
          manualChunks: undefined, // 彻底禁用代码分割 - 返回 null 强制单文件打包
          inlineDynamicImports: true, // 内联所有动态导入，这是关键配置
          format: 'cjs'
        },
        onwarn(warning, warn) {
          if (warning.code === 'COMMONJS_VARIABLE_IN_ESM') return
          warn(warning)
        },
        input: {
          index: 'src/server/index.ts'
        }
      },
      sourcemap: isDev
    },
    esbuild: isProd ? { legalComments: 'none' } : {},
    optimizeDeps: {
      noDiscovery: isDev
    }
  },
  preload: {
    plugins: [
      react({
        tsDecorators: true
      })
    ],
    resolve: {
      alias: {
        electron: resolve(__dirname, 'src/web/electron-shim.ts'),
        '@electron-toolkit/preload': resolve(__dirname, 'src/web/electron-toolkit-shim.ts'),

        '@shared': resolve('packages/shared'),
        '@mcp-trace/trace-core': resolve('packages/mcp-trace/trace-core')
      }
    },
    build: {
      outDir: resolve(outDir, 'preload'),
      sourcemap: isDev,
      rollupOptions: {
        input: {
          index: resolve(__dirname, 'src/web/preload.ts')
        },
        output: {
          format: 'cjs'
        }
      }
    }
  },
  renderer: {
    plugins: [
      (async () => (await import('@tailwindcss/vite')).default())(),
      react({
        tsDecorators: true
      }),
      ...(isDev ? [CodeInspectorPlugin({ bundler: 'vite' })] : []), // 只在开发环境下启用 CodeInspectorPlugin
      ...visualizerPlugin('renderer')
    ],
    resolve: {
      alias: {
        electron: resolve(__dirname, 'src/web/electron-shim.ts'),
        '@electron-toolkit/preload': resolve(__dirname, 'src/web/electron-toolkit-shim.ts'),

        '@renderer': resolve('src/renderer/src'),
        '@shared': resolve('packages/shared'),
        '@types': resolve('src/renderer/src/types'),
        '@logger': resolve('src/web/logger-shim.ts'),
        '@mcp-trace/trace-core': resolve('packages/mcp-trace/trace-core'),
        '@mcp-trace/trace-web': resolve('packages/mcp-trace/trace-web'),
        '@cherrystudio/ai-core/provider': resolve('packages/aiCore/src/core/providers'),
        '@cherrystudio/ai-core/built-in/plugins': resolve('packages/aiCore/src/core/plugins/built-in'),
        '@cherrystudio/ai-core': resolve('packages/aiCore/src'),
        '@cherrystudio/extension-table-plus': resolve('packages/extension-table-plus/src'),
        '@cherrystudio/ai-sdk-provider': resolve('packages/ai-sdk-provider/src')
      }
    },
    optimizeDeps: {
      exclude: ['pyodide'],
      esbuildOptions: {
        target: 'esnext' // for dev
      }
    },
    worker: {
      format: 'es'
    },
    build: {
      outDir: resolve(outDir, 'renderer'),
      target: 'esnext', // for build
      rollupOptions: {
        input: {
          index: 'index.html'
        },
        onwarn(warning, warn) {
          if (warning.code === 'COMMONJS_VARIABLE_IN_ESM') return
          warn(warning)
        },
        external: ['electron', '@electron-toolkit/preload']
      }
    },
    esbuild: isProd ? { legalComments: 'none' } : {}
  }
})

import { fileURLToPath } from 'node:url'
import type { Connect, Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

const appRouterFallback = (): Plugin => {
  const rewrite: Connect.NextHandleFunction = (req, _res, next) => {
    const url = req.url ?? ''
    const path = url.split('?')[0]
    const isPage = req.method === 'GET' && (req.headers.accept ?? '').includes('text/html')
    const isAppRoute = path === '/app' || path.startsWith('/app/')

    if (isPage && isAppRoute && !path.split('/').at(-1)?.includes('.')) {
      req.url = '/app/index.html' + url.slice(path.length)
    }

    next()
  }

  return {
    name: 'financify:app-route-fallback',
    configureServer: (server) => void server.middlewares.use(rewrite),
    configurePreviewServer: (server) => void server.middlewares.use(rewrite),
  }
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    appRouterFallback(),
    VitePWA({
      manifest: false,
      injectRegister: false,
      registerType: 'prompt',
      scope: '/app/',
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest,woff2}'],
        globIgnores: ['index.html', 'assets/home-*.js'],
        navigateFallback: '/app/index.html',
        navigateFallbackAllowlist: [/^\/app\//],
      },
    }),
  ],
  build: {
    rollupOptions: {
      input: {
        home: fileURLToPath(new URL('./index.html', import.meta.url)),
        app: fileURLToPath(new URL('./app/index.html', import.meta.url)),
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})

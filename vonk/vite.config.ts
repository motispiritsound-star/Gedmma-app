import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import type { Connect, PluginOption } from 'vite'
import { behandel } from './server/api.ts'

/**
 * De API loopt mee in de Vite-server, zodat `npm run dev` één opdracht is en
 * er geen tweede terminal, geen proxy en geen `&&` nodig is. Zie
 * docs/FASE-2-PLAN.md §5 en de PowerShell-regels in ../darija-kids/CLAUDE.md.
 */
function vonkApi(): PluginOption {
  const middleware: Connect.NextHandleFunction = (req, res, next) => {
    void behandel(req, res).then((behandeld) => {
      if (!behandeld) next()
    })
  }
  return {
    name: 'vonk-api',
    configureServer(server) {
      server.middlewares.use(middleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware)
    },
  }
}

/** Geen derde partijen in de pagina, en dat ook zo tegen de browser zeggen. */
function veiligheidsheaders(): PluginOption {
  const headers: Connect.NextHandleFunction = (_req, res, next) => {
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "img-src 'self' data:",
        "media-src 'self'",
        "style-src 'self' 'unsafe-inline'",
        "script-src 'self' 'unsafe-inline'",
        "connect-src 'self' ws: wss:",
        "frame-ancestors 'none'",
        "frame-src 'none'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ].join('; '),
    )
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader('X-Frame-Options', 'DENY')
    next()
  }
  return {
    name: 'vonk-headers',
    configureServer(server) {
      server.middlewares.use(headers)
    },
    configurePreviewServer(server) {
      server.middlewares.use(headers)
    },
  }
}

export default defineConfig({
  plugins: [veiligheidsheaders(), vonkApi(), react(), tailwind()],
  server: { port: 4320 },
  preview: { port: 4320 },
  build: { outDir: 'dist', sourcemap: false },
})

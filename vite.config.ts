import { createReadStream, existsSync } from 'node:fs'
import path from 'node:path'
import { Readable } from 'node:stream'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Development only: runs the CMS backend (api/cms.ts) inside the Vite dev server, serves
 * images uploaded locally from .cms/uploads, and opens the admin at /admin, as Vercel does.
 */
function cmsDev(): Plugin {
  return {
    name: 'cms-dev',
    apply: 'serve',
    config(_, { mode }) {
      // Make ADMIN_PASSWORD etc. from .env available to the backend, as Vercel does.
      for (const [k, v] of Object.entries(loadEnv(mode, process.cwd(), ''))) process.env[k] ??= v
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url ?? '/'

        if (url === '/admin' || url === '/admin/') {
          req.url = '/admin.html'
          return next()
        }

        if (url.startsWith('/cms-uploads/')) {
          const file = path.join(process.cwd(), '.cms', 'uploads', path.basename(decodeURIComponent(url.split('?')[0])))
          if (!existsSync(file)) return next()
          const ext = path.extname(file).slice(1)
          res.setHeader('content-type', ext === 'jpg' ? 'image/jpeg' : `image/${ext}`)
          return void createReadStream(file).pipe(res)
        }

        if (!url.startsWith('/api/cms')) return next()
        try {
          const { handler } = (await server.ssrLoadModule('/api/cms.ts')) as { handler: (r: Request) => Promise<Response> }
          const hasBody = req.method !== 'GET' && req.method !== 'HEAD'
          const request = new Request(`http://${req.headers.host}${url}`, {
            method: req.method,
            headers: req.headers as Record<string, string>,
            body: hasBody ? (Readable.toWeb(req) as ReadableStream) : undefined,
            // @ts-expect-error Node needs this for a streamed body
            duplex: 'half',
          })
          const response = await handler(request)
          res.statusCode = response.status
          response.headers.forEach((value, key) => {
            if (key !== 'set-cookie') res.setHeader(key, value)
          })
          const cookies = response.headers.getSetCookie()
          if (cookies.length) res.setHeader('set-cookie', cookies)
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch (err) {
          next(err)
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), cmsDev()],
  build: {
    // React, GSAP and Motion together land just over Vite's default 500 kB warning (~180 kB gzipped).
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      input: {
        main: path.resolve(import.meta.dirname, 'index.html'),
        admin: path.resolve(import.meta.dirname, 'admin.html'),
      },
    },
  },
})

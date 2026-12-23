import { cpSync, createReadStream, existsSync, statSync, writeFileSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

const TYPES: Record<string, string> = { '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml' }

/**
 * demo-media/ holds photographs the business has not approved yet. The demo serves them;
 * `vite build --mode client` leaves them out entirely. It also writes the crawl files for each mode.
 */
function demoAndSeo(client: boolean, siteUrl: string): Plugin {
  const source = resolve('demo-media')
  let outDir = 'dist'
  return {
    name: 'sugarbox-demo-and-seo',
    configResolved(c) { outDir = c.build.outDir },
    configureServer(server) {
      server.middlewares.use('/demo-media', (req, res, next) => {
        const file = join(source, decodeURIComponent((req.url ?? '').split('?')[0]))
        if (client || !file.startsWith(source) || !existsSync(file) || !statSync(file).isFile()) return next()
        res.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream')
        createReadStream(file).pipe(res)
      })
    },
    transformIndexHtml: () => (client ? [] : [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow, noarchive' }, injectTo: 'head' }]),
    closeBundle() {
      if (!client) cpSync(source, join(outDir, 'demo-media'), { recursive: true })
      const urls = ['/', '/menu', '/gifting'].map((p) => `  <url><loc>${siteUrl}${p}</loc></url>`).join('\n')
      if (client) writeFileSync(join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
      writeFileSync(join(outDir, 'robots.txt'), client ? `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n')
      writeFileSync(join(outDir, '_headers'), `/build/*\n  Cache-Control: public, max-age=31536000, immutable\n/assets/*\n  Cache-Control: public, max-age=86400\n${client ? '' : '/*\n  X-Robots-Tag: noindex, nofollow\n'}`)
      // Cloudflare Pages reads _redirects; Vercel reads vercel.json
      writeFileSync(join(outDir, '_redirects'), '/* /index.html 200\n')
    },
  }
}

export default defineConfig(({ mode }) => {
  const client = mode === 'client'
  const siteUrl = (loadEnv(mode, process.cwd()).VITE_SITE_URL ?? 'https://example.com').replace(/\/$/, '')
  if (client && siteUrl === 'https://example.com') throw new Error('Set VITE_SITE_URL in .env.client before a production build.')
  return {
    plugins: [react(), tailwindcss(), demoAndSeo(client, siteUrl)],
    resolve: { alias: { '@': resolve('src') } },
    server: { port: 5183, strictPort: true },
    preview: { port: 4183, strictPort: true },
    build: { assetsDir: 'build', chunkSizeWarningLimit: 900 },
  }
})

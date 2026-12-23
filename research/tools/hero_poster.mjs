// Photographs the hero's own 3D cookie at rest, so the first picture and the live model are the same thing.
// npm run dev, then: node research/tools/hero_poster.mjs && node scripts/generate-product-pictures.mjs own:
import { chromium } from 'playwright'; import sharp from 'sharp'
/** the lens looks slightly down, so the cookie sits this much below the middle of its stage; the same number is `drop` in src/data/hero.ts */
const DROP = 0.08
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 2560, height: 1440 }, deviceScaleFactor: 1.5 })
await p.goto('http://localhost:5183/'); await p.waitForSelector('.hero[data-live="true"]', { timeout: 12000 }); await p.waitForTimeout(2500)
await p.addStyleTag({ content: 'html, body, .hero { background: transparent !important } body *:not(:has(.hero-canvas), .hero-canvas, .hero-canvas *) { opacity: 0 !important }' }); await p.waitForTimeout(600)
const r = await p.locator('.hero-product').first().boundingBox(), clip = { x: Math.round(r.x), y: Math.round(r.y + r.height * DROP), width: Math.round(r.width), height: Math.round(r.height) }
const shot = await p.screenshot({ clip, omitBackground: true }); await b.close()
// keep the cookie, drop any ingredient that floats into the picture: everything not joined to the middle goes
const { data, info: z } = await sharp(shot).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), keep = new Uint8Array(z.width * z.height), todo = [Math.floor(z.height / 2) * z.width + Math.floor(z.width / 2)]
while (todo.length) { const i = todo.pop(); if (keep[i] || !data[i * 4 + 3]) continue; keep[i] = 1; const x = i % z.width; if (x) todo.push(i - 1); if (x < z.width - 1) todo.push(i + 1); if (i >= z.width) todo.push(i - z.width); if (i + z.width < keep.length) todo.push(i + z.width) }
for (let i = 0; i < keep.length; i++) if (!keep[i]) data[i * 4 + 3] = 0
const png = await sharp(data, { raw: z }).png().toBuffer()
await sharp(png).toFile('research/renders/hero-cookie.png'); await sharp(png).trim({ background: '#0000', threshold: 12 }).toFile('research/renders/lava-cookie.png')
const { info } = await sharp(png).trim({ background: '#0000', threshold: 12 }).toBuffer({ resolveWithObject: true }); console.log(clip, 'cookie', info.width, info.height, 'edges clear', -info.trimOffsetLeft, -info.trimOffsetTop)

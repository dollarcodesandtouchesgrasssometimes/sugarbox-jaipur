// research/ -> web images. Business photographs go to demo-media/, our own renders to public/assets/.
// Also writes src/data/pictures.json with the true sizes. Run: node scripts/generate-product-pictures.mjs
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp'
const db = {}
async function make(key, input, base, widths, { crop, soften } = {}) {
  let img = sharp(input).rotate(); if (crop) img = img.extract(crop)
  if (key.startsWith('own:') && !/hero|tile/.test(key)) img = img.trim({ background: '#0000', threshold: 12 })
  if (key.startsWith('own:ing-')) img = sharp(await img.png().toBuffer()).resize(320) // every ingredient has the same file width
  let buf = await img.png().toBuffer()
  if (soften) buf = await sharp(buf).composite([{ input: await sharp(buf).extract(soften).blur(11).toBuffer(), left: soften.left, top: soften.top }]).png().toBuffer() // a bystander's face
  const { width, height } = await sharp(buf).metadata()
  const ws = [...new Set(widths.map((w) => Math.min(w, width)))]
  const dir = base.startsWith('/demo-media') ? '.' + base : './public' + base
  fs.mkdirSync(path.dirname(dir), { recursive: true })
  await Promise.all(ws.flatMap((w) => { const r = sharp(buf).resize(w); return [r.clone().webp({ quality: 80, alphaQuality: 90 }).toFile(`${dir}-${w}.webp`), r.clone().avif({ quality: 56 }).toFile(`${dir}-${w}.avif`)] }))
  db[key] = { src: base, widths: ws, width, height }
}
/**
 * tile: every dessert on the same stage, so a plain grid lines up. Each keeps its own proportions, is scaled until its visible
 * area (not its file, not its box) matches the others, stands on one ground line and is centred on its visible weight.
 */
const STAGE = { w: 1000, h: 860, ground: 800, maxW: 890, maxH: 735, area: 432000 }
/** last corrections by eye; 1 = the calculated size */
const OPTICAL = { 'kunafa-brownie': 1.02 }
async function tile(key, input, base) {
  const cut = await sharp(input).trim({ background: '#0000', threshold: 12 }).png().toBuffer(), { data, info } = await sharp(cut).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  let n = 0, sx = 0; for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 40) { n++; sx += (i / 4) % info.width }
  const k = Math.min(Math.sqrt(STAGE.area / n) * (OPTICAL[key.slice(5)] ?? 1), STAGE.maxW / info.width, STAGE.maxH / info.height), w = Math.round(info.width * k), h = Math.round(info.height * k)
  // how wide it stands, for its shadow: the visible span a little above the ground
  let l = info.width, r = 0; for (let y = Math.floor(info.height * 0.9); y < info.height * 0.97; y++) for (let x = 0; x < info.width; x++) if (data[(y * info.width + x) * 4 + 3] > 40) { l = Math.min(l, x); r = Math.max(r, x) }
  const weight = (sx / n) * k, left = Math.round(Math.min(STAGE.w - w, Math.max(0, STAGE.w / 2 - (weight + w / 2) / 2)))
  const buf = await sharp({ create: { width: STAGE.w, height: STAGE.h, channels: 4, background: '#0000' } }).composite([{ input: await sharp(cut).resize(w, h).toBuffer(), left, top: STAGE.ground - h }]).png().toBuffer()
  await make(key, buf, base, [360, 720, STAGE.w])
  Object.assign(db[key], { foot: [Math.round((left + ((l + r) / 2) * k) / STAGE.w * 1000) / 10, Math.round(((r - l) * k) / STAGE.w * 1000) / 10] })
}
const O = 'research/originals/', only = process.argv[2]
const jobs = []
for (const f of fs.readdirSync('research/cutouts')) { const s = f.slice(0, -4); jobs.push([`cut:${s}`, `research/cutouts/${f}`, `/demo-media/products/${s}`, [360, 720, 1400]]) }
for (const f of fs.readdirSync('research/cutouts')) { const s = f.slice(0, -4); jobs.push([`tile:${s}`, `research/cutouts/${f}`, `/demo-media/tiles/${s}`]) }
jobs.push(['own:tile-lava-cookie', 'research/renders/lava-cookie.png', '/assets/products/tile-lava-cookie'])
const Z = { 'biscoff-baked-cheesecake': 1, 'nutella-cookie-lava-bomb': 2, 'death-by-truffle-pot': 3, 'kinder-triple-chocolate-brownie': 5, 'nutella-baked-cheesecake': 7, 'nutella-bombolini': 8, 'kunafa-brownie': 9, 'kitkat-brownie-tub': 10, 'oreo-crunch-brownie-tub': 11, 'nutella-cookie-tin': 12, 'strawberry-triple-chocolate-brownie': 13, 'nutella-strawberry-cheesecake': 14, 'nutella-strawberry-brownie': 15, 'cafe-frappe': 16, 'chameleon-beverage': 17, 'chocolate-shake': 18 }
for (const [s, n] of Object.entries(Z)) jobs.push([`scene:${s}`, `${O}zomato/z${String(n).padStart(2, '0')}.jpg`, `/demo-media/scenes/${s}`, [720, 1400]])
jobs.push(['scene:nutella-rocher-brownie-tub', O + 'google/g06.jpg', '/demo-media/scenes/nutella-rocher-brownie-tub', [720, 1028]], ['scene:iced-latte', O + 'swiggy/iced-latte.jpg', '/demo-media/scenes/iced-latte', [720, 1028]],
  ['scene:biscoff-tiramisu-cheesecake-tub', O + 'zomato/z04.jpg', '/demo-media/scenes/biscoff-tiramisu-cheesecake-tub', [720, 1200], { crop: { left: 590, top: 90, width: 1160, height: 1100 } }])
const P = [['front-night', 'g03', { left: 0, top: 0, width: 1560, height: 1900 }, { left: 690, top: 1368, width: 74, height: 78 }], ['front-dark', 'g01'], ['mirror-wall', 'g07', { left: 0, top: 0, width: 1800, height: 2400 }]]
for (const [k, f, crop, soften] of P) jobs.push([`photo:${k}`, `${O}google/${f}.jpg`, `/demo-media/cafe/${k}`, [720, 1400], { crop, soften }])
if (fs.existsSync('research/renders')) for (const f of fs.readdirSync('research/renders')) { const s = f.slice(0, -4); jobs.push([`own:${s}`, `research/renders/${f}`, s.startsWith('ing-') ? `/assets/ingredients/${s.slice(4)}` : `/assets/products/${s}`, s.startsWith('ing-') ? [320] : [480, 960, 1400]]) }
const file = 'src/data/pictures.json'; if (fs.existsSync(file)) Object.assign(db, JSON.parse(fs.readFileSync(file)))
for (const j of jobs) if (!only || j[0].startsWith(only)) await (/tile[:-]/.test(j[0]) ? tile(j[0], j[1], j[2]) : make(...j))
fs.writeFileSync(file, JSON.stringify(db, null, 1)); console.log(Object.keys(db).length, 'pictures')

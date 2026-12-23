// research/ -> web images. Business photographs go to demo-media/, our own renders to public/assets/.
// Also writes src/data/pictures.json with the true sizes. Run: node scripts/generate-product-pictures.mjs
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp'
const db = {}
async function make(key, input, base, widths, { crop, soften } = {}) {
  let img = sharp(input).rotate(); if (crop) img = img.extract(crop)
  if (key.startsWith('own:')) img = img.trim({ background: '#0000', threshold: 12 })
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
const O = 'research/originals/', only = process.argv[2]
const jobs = []
for (const f of fs.readdirSync('research/cutouts')) { const s = f.slice(0, -4); jobs.push([`cut:${s}`, `research/cutouts/${f}`, `/demo-media/products/${s}`, [360, 720, 1400]]) }
const Z = { 'biscoff-baked-cheesecake': 1, 'nutella-cookie-lava-bomb': 2, 'death-by-truffle-pot': 3, 'kinder-triple-chocolate-brownie': 5, 'nutella-baked-cheesecake': 7, 'nutella-bombolini': 8, 'kunafa-brownie': 9, 'kitkat-brownie-tub': 10, 'oreo-crunch-brownie-tub': 11, 'nutella-cookie-tin': 12, 'strawberry-triple-chocolate-brownie': 13, 'nutella-strawberry-cheesecake': 14, 'nutella-strawberry-brownie': 15, 'cafe-frappe': 16, 'chameleon-beverage': 17, 'chocolate-shake': 18 }
for (const [s, n] of Object.entries(Z)) jobs.push([`scene:${s}`, `${O}zomato/z${String(n).padStart(2, '0')}.jpg`, `/demo-media/scenes/${s}`, [720, 1400]])
jobs.push(['scene:nutella-rocher-brownie-tub', O + 'google/g06.jpg', '/demo-media/scenes/nutella-rocher-brownie-tub', [720, 1028]], ['scene:iced-latte', O + 'swiggy/iced-latte.jpg', '/demo-media/scenes/iced-latte', [720, 1028]],
  ['scene:biscoff-tiramisu-cheesecake-tub', O + 'zomato/z04.jpg', '/demo-media/scenes/biscoff-tiramisu-cheesecake-tub', [720, 1200], { crop: { left: 590, top: 90, width: 1160, height: 1100 } }])
const P = [['front-night', 'g03', { left: 0, top: 0, width: 1560, height: 1900 }, { left: 690, top: 1368, width: 74, height: 78 }], ['front-dark', 'g01'], ['mirror-wall', 'g07', { left: 0, top: 0, width: 1800, height: 2400 }], ['red-table', 'g04', { left: 420, top: 600, width: 1380, height: 1800 }], ['tub-menu', 'g02']]
for (const [k, f, crop, soften] of P) jobs.push([`photo:${k}`, `${O}google/${f}.jpg`, `/demo-media/cafe/${k}`, [720, 1400], { crop, soften }])
const I = [['swirl-tub', 'Dg2DUS8xAZz', { left: 0, top: 170, width: 360, height: 470 }], ['strawberry-tub', 'DglHLohTvXW', { left: 0, top: 235, width: 361, height: 405 }], ['tin', 'DhFhwIzxHWx', { left: 0, top: 190, width: 360, height: 430 }], ['cookie-tray', 'DghmRN2vj5H', { left: 20, top: 90, width: 320, height: 270 }], ['molten-scoop', 'DfJk67KPG8-', { left: 0, top: 150, width: 361, height: 490 }], ['swirl-top', 'Dg2C0-2x54n', { left: 0, top: 160, width: 360, height: 400 }], ['gold-lid', 'Dg7jR0GxRI9', { left: 20, top: 190, width: 330, height: 420 }], ['strawberry-slice', 'Dghb_vPvTjH', { left: 0, top: 380, width: 361, height: 260 }]]
for (const [k, f, crop] of I) jobs.push([`feed:${k}`, `${O}instagram/${f}.jpg`, `/demo-media/feed/${k}`, [360], { crop }])
if (fs.existsSync('research/renders')) for (const f of fs.readdirSync('research/renders')) { const s = f.slice(0, -4); jobs.push([`own:${s}`, `research/renders/${f}`, s.startsWith('ing-') ? `/assets/ingredients/${s.slice(4)}` : `/assets/products/${s}`, s.startsWith('ing-') ? [320] : [480, 960, 1400]]) }
const file = 'src/data/pictures.json'; if (fs.existsSync(file)) Object.assign(db, JSON.parse(fs.readFileSync(file)))
for (const j of jobs) if (!only || j[0].startsWith(only)) await make(...j)
fs.writeFileSync(file, JSON.stringify(db, null, 1)); console.log(Object.keys(db).length, 'pictures')

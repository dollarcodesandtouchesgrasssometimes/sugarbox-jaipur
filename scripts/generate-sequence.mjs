// Cookie opening frames (PNG) -> webp. Run: node scripts/generate-sequence.mjs <folder of f00.png …>
import fs from 'node:fs'; import sharp from 'sharp'
const from = process.argv[2], to = 'public/assets/sequence'; fs.mkdirSync(to, { recursive: true })
await Promise.all(fs.readdirSync(from).filter((f) => /^f\d+\.png$/.test(f)).map((f) => sharp(`${from}/${f}`).webp({ quality: 78, alphaQuality: 85 }).toFile(`${to}/${f.slice(1, 3)}.webp`)))

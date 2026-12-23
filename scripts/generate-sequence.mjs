// Cookie opening frames (PNG) -> webp, full size and a smaller set for phones. Run: node scripts/generate-sequence.mjs <folder of f00.png …>
import fs from 'node:fs'; import sharp from 'sharp'
const from = process.argv[2], to = 'public/assets/sequence'; fs.mkdirSync(`${to}/small`, { recursive: true })
for (const f of fs.readdirSync(from).filter((f) => /^f\d+\.png$/.test(f))) {
  const name = `${f.slice(1, 3)}.webp`
  await Promise.all([sharp(`${from}/${f}`).webp({ quality: 78, alphaQuality: 85 }).toFile(`${to}/${name}`), sharp(`${from}/${f}`).resize(800).webp({ quality: 74, alphaQuality: 80 }).toFile(`${to}/small/${name}`)])
}

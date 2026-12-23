// Baked colour maps came out in linear light. Encode them as sRGB, then compress. args: raw glb folder
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import sharp from 'sharp'
const from = process.argv[2], only = process.argv.slice(3), lut = Array.from({ length: 256 }, (_, i) => { const v = i / 255; return Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)) })
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS); fs.mkdirSync(`${from}/fixed`, { recursive: true })
for (const f of fs.readdirSync(from).filter((f) => f.endsWith('.glb') && (!only.length || only.includes(f.slice(0, -4))))) {
  const d = await io.read(`${from}/${f}`)
  const lit = `${from}/${f.slice(0, -4)}_lit.png`
  if (fs.existsSync(lit)) for (const m of d.getRoot().listMaterials()) { m.setBaseColorTexture(null).setBaseColorFactor([0, 0, 0, 1]).setEmissiveFactor([1, 1, 1]).setEmissiveTexture(d.createTexture('lit').setImage(await sharp(lit).removeAlpha().median(3).png().toBuffer()).setMimeType('image/png')) }
  for (const m of d.getRoot().listMaterials()) { const t = m.getBaseColorTexture(); if (!t) continue; const { data, info } = await sharp(Buffer.from(t.getImage())).removeAlpha().raw().toBuffer({ resolveWithObject: true }); for (let i = 0; i < data.length; i++) data[i] = lut[data[i]]; t.setImage(await sharp(data, { raw: info }).png().toBuffer()).setMimeType('image/png') }
  await io.write(`${from}/fixed/${f}`, d); const c = f === 'cookie.glb'
  execFileSync(process.execPath, ['node_modules/@gltf-transform/cli/bin/cli.js', 'optimize', `${from}/fixed/${f}`, `public/assets/models/${f}`, '--compress', 'meshopt', '--texture-compress', 'webp', '--texture-size', c ? '1536' : '512', '--simplify', 'true', '--simplify-ratio', c ? '0.6' : '0.35', '--simplify-error', '0.002'], { stdio: 'ignore' })
}

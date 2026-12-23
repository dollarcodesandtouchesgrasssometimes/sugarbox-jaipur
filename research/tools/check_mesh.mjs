// Is a model one closed skin without tunnels? node research/tools/check_mesh.mjs public/assets/models/cookie.glb
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder } from 'meshoptimizer'
await MeshoptDecoder.ready
const d = await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder }).read(process.argv[2])
const ids = new Map(), edges = new Map(); let faces = 0
for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
  const a = p.getAttribute('POSITION'), ix = p.getIndices(), v = [], id = Array.from({ length: a.getCount() }, (_, i) => { const k = a.getElement(i, v).map((x) => Math.round(x * 1e5)).join(); if (!ids.has(k)) ids.set(k, ids.size); return ids.get(k) })
  for (let i = 0; i < ix.getCount(); i += 3) { const t = [0, 1, 2].map((k) => id[ix.getScalar(i + k)]); if (new Set(t).size < 3) continue; faces++; for (let k = 0; k < 3; k++) { const e = [t[k], t[(k + 1) % 3]].sort((x, y) => x - y).join(); edges.set(e, (edges.get(e) ?? 0) + 1) } }
}
const open = [...edges.values()].filter((n) => n === 1).length, crowded = [...edges.values()].filter((n) => n > 2).length, euler = ids.size - edges.size + faces
console.log({ vertices: ids.size, edges: edges.size, triangles: faces, openEdges: open, edgesSharedByMoreThanTwo: crowded, tunnels: (2 - euler) / 2 })
if (open || crowded || euler !== 2) process.exitCode = 1

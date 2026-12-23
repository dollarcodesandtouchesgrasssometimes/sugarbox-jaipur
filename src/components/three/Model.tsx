import { Clone, useGLTF } from '@react-three/drei'
import type { ThreeElements } from '@react-three/fiber'
import { useMemo } from 'react'
import { Box3, Vector3, type Mesh, type MeshStandardMaterial } from 'three'

export const modelUrl = (name: string) => `/assets/models/${name}.glb`

/** Brightness (or red, green, blue) correction per baked model */
const gains: Record<string, number | [number, number, number]> = { hazelnut: [1.35, 0.85, 0.5], choc0: 0.55, choc1: 0.55, shaving: 0.7, strawberry: 2, strawberry_half: 1.9, cookie: 1.15, cookie2_fragA: 1, cookie2_fragB: 1 }

/** One of our baked GLBs, centred, with its longest side scaled to `size`. */
export function Model({ name, size, shadows, gain = gains[name] ?? 1.35, ...props }: { name: string; size: number; shadows?: boolean; gain?: number | [number, number, number] } & Omit<ThreeElements['group'], 'name'>) {
  const { scene } = useGLTF(modelUrl(name), false, true)
  const { unit, offset } = useMemo(() => {
    const box = new Box3().setFromObject(scene), s = box.getSize(new Vector3())
    // baked colour is a little dark next to the offline render, so lift it here
    scene.traverse((o) => { const m = (o as Mesh).material as MeshStandardMaterial | undefined; if (!m?.color) return; if (m.emissiveMap) { m.toneMapped = false; m.envMapIntensity = 0.85; m.emissiveIntensity = Array.isArray(gain) ? 1 : gain } else { m.color.setRGB(...(Array.isArray(gain) ? gain : [gain, gain, gain] as const)); m.envMapIntensity = 0.8 } })
    return { unit: 1 / Math.max(s.x, s.y, s.z), offset: box.getCenter(new Vector3()).negate() }
  }, [scene, gain])
  return <group {...props}><group scale={unit * size}><Clone object={scene} position={offset} castShadow={shadows} receiveShadow={shadows} /></group></group>
}

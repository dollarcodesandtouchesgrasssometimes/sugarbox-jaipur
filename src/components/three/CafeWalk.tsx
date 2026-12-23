import { useGLTF, useTexture } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { X } from 'lucide-react'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { CatmullRomCurve3, EquirectangularReflectionMapping, MathUtils, MeshBasicMaterial, SRGBColorSpace, Vector3, type Mesh, type Texture } from 'three'
import { cafeModel, type WalkView } from '@/data/cafe'
import { gsap } from '@/hooks/useGsap'
import { deviceClass, isLowPower, prefersReducedMotion } from '@/utils/env'
import { sceneRatio, SteadyFrames, step } from './Quality'
import { SafeCanvas } from './SafeCanvas'

type Look = { yaw: number; pitch: number }

export default function CafeWalk({ views, onExit }: { views: WalkView[]; onExit: () => void }) {
  const [stop, setStop] = useState(0)
  const [ready, setReady] = useState(false), [failed, setFailed] = useState(false)
  const look = useRef<Look>({ yaw: 0, pitch: 0 })
  const drag = useRef<{ x: number; y: number } | null>(null), wake = useRef(() => {})
  const arrived = useCallback(() => setReady(true), [])
  // walk in as soon as the room is ready
  useEffect(() => { if (!ready || prefersReducedMotion()) return; const t = setTimeout(() => setStop((s) => (s === 0 ? 1 : s)), 1100); return () => clearTimeout(t) }, [ready])
  return (
    <div className="walk" onPointerDown={(e) => { if ((e.target as Element).closest('button')) return; drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId) }}
      onPointerMove={(e) => { const d = drag.current; if (!d) return; look.current.yaw = MathUtils.clamp(look.current.yaw + (e.clientX - d.x) * 0.0035, -1.5, 1.5); look.current.pitch = MathUtils.clamp(look.current.pitch + (e.clientY - d.y) * 0.0028, -0.6, 0.6); drag.current = { x: e.clientX, y: e.clientY }; wake.current() }}
      onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }}
      onKeyDown={(e) => { if (e.key === 'ArrowLeft') look.current.yaw = Math.min(1.5, look.current.yaw + 0.18); if (e.key === 'ArrowRight') look.current.yaw = Math.max(-1.5, look.current.yaw - 0.18); wake.current() }}>
      <SafeCanvas onFail={() => setFailed(true)}>
        <Canvas flat frameloop="demand" dpr={sceneRatio()} camera={{ position: views[0].from, fov: 62, near: 0.05, far: 60 }} aria-hidden>
          <color attach="background" args={['#0b0610']} />
          <Suspense fallback={null}><Room onReady={arrived} /></Suspense>
          <SteadyFrames />
          <Walker views={views} stop={stop} look={look} wake={wake} />
        </Canvas>
      </SafeCanvas>
      {!ready && <p className="walk-wait">{failed ? 'The 3D room could not load on this device. The photos show the real café.' : 'Opening the door'}</p>}
      <button type="button" className="btn btn-cream walk-exit" onClick={onExit}><X size={18} aria-hidden /> Leave</button>
      <div className="walk-foot">
        <p>Drag to look around. A 3D interpretation from public photos, not a scan.</p>
        <div role="group" aria-label="Walk to">{views.map((v, i) => <button key={v.name} type="button" aria-pressed={i === stop} onClick={() => setStop(i)}>{v.name}</button>)}</div>
      </div>
    </div>
  )
}

/** Walks through every stop between here and there, so the camera never passes through a wall. */
function Walker({ views, stop, look, wake }: { views: WalkView[]; stop: number; look: RefObject<Look>; wake: RefObject<() => void> }) {
  const at = useRef({ i: 0 }), smooth = useRef<Look>({ yaw: 0, pitch: 0 })
  const { camera, size, invalidate } = useThree()
  useEffect(() => { wake.current = () => invalidate(); invalidate() }, [wake, invalidate, size])
  const path = useMemo(() => [new CatmullRomCurve3(views.map((v) => new Vector3(...v.from)), false, 'centripetal'), new CatmullRomCurve3(views.map((v) => new Vector3(...v.at)), false, 'centripetal')], [views])
  useEffect(() => {
    const gap = Math.abs(stop - at.current.i)
    const t = gsap.to(at.current, { i: stop, duration: prefersReducedMotion() ? 0 : Math.min(3.6, 1 + gap * 0.9), ease: 'sine.inOut', onUpdate: () => invalidate() })
    look.current.yaw = 0; look.current.pitch = 0
    return () => { t.kill() }
  }, [stop, look, invalidate])
  useEffect(() => { if ('fov' in camera) { camera.fov = size.width < size.height ? 78 : 62; camera.updateProjectionMatrix() } }, [camera, size])
  const [p, q] = useMemo(() => [new Vector3(), new Vector3()], [])
  useFrame((_, dt) => {
    const u = at.current.i / (views.length - 1), k = 1 - Math.exp(-step(dt) * 8), s = smooth.current
    if (Math.abs(look.current.yaw - s.yaw) + Math.abs(look.current.pitch - s.pitch) > 0.0005) invalidate()
    path[0].getPoint(u, p); path[1].getPoint(u, q)
    s.yaw += (look.current.yaw - s.yaw) * k; s.pitch += (look.current.pitch - s.pitch) * k
    camera.position.copy(p); camera.lookAt(q); camera.rotateOnWorldAxis(camera.up, s.yaw); camera.rotateX(s.pitch)
  })
  return null
}

/** Phones and modest computers get the same pictures at half the width: a quarter of the memory. */
const texture = (file: string) => { const d = deviceClass(); return d.phone || isLowPower() ? file.replace('.webp', '-half.webp') : file }

function Room({ onReady }: { onReady: () => void }) {
  const { scene } = useGLTF(cafeModel.glb, false, true)
  const maps = useTexture([texture(cafeModel.shell), texture(cafeModel.furniture), cafeModel.reflection]) as Texture[]
  const room = useMemo(() => {
    const [shell, furniture, reflection] = maps
    for (const t of [shell, furniture]) { t.flipY = false; t.colorSpace = SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true }
    reflection.mapping = EquirectangularReflectionMapping; reflection.colorSpace = SRGBColorSpace; reflection.needsUpdate = true
    const material: Record<string, MeshBasicMaterial> = {
      shell: new MeshBasicMaterial({ map: shell }), furniture: new MeshBasicMaterial({ map: furniture }),
      mirrors: new MeshBasicMaterial({ envMap: reflection, color: '#d8d0cc' }), glass: new MeshBasicMaterial({ color: '#ffe9d8', transparent: true, opacity: 0.05, depthWrite: false }),
    }
    const copy = scene.clone()
    copy.traverse((o) => { if ((o as Mesh).isMesh) { const key = Object.keys(material).find((k) => o.name.startsWith(k) || o.parent?.name.startsWith(k)); if (key) (o as Mesh).material = material[key] } })
    return { copy, material }
  }, [scene, maps])
  useEffect(() => { onReady() }, [onReady])
  useEffect(() => () => Object.values(room.material).forEach((m) => m.dispose()), [room])
  return <primitive object={room.copy} />
}

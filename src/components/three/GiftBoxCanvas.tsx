import { RoundedBox } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CanvasTexture, DoubleSide, MathUtils, NeutralToneMapping, PlaneGeometry, SRGBColorSpace, type Group, type Mesh, type MeshStandardMaterial, type PerspectiveCamera, type SpotLight, type Texture } from 'three'
import { brand } from '@/config/brand'
import { gsap } from '@/hooks/useGsap'
import { isCovered, isLowPower } from '@/utils/env'
import { quiet } from '@/utils/quiet'
import { Model } from './Model'
import { compileInBackground, sceneRatio, SteadyFrames, step } from './Quality'
import { Studio } from './Studio'

const W = 3.1, D = 2.35, H = 1.02, T = 0.07, RED = '#7a0c15', CREAM = '#f7e6cf'
/** The lens opens a little with the lid, so the closed box can sit larger in the frame. */
const FOV = [31, 36]
/** Lamp position in the box's own space, so it matches the resting angle of -0.38 */
const LAMP: [number, number, number] = [-1.58, 7, 5.48]

/** Concept packaging in the café's colours: a rigid box with a hinged lid, holding our own dessert models. */
export default function GiftBoxCanvas({ open, running, onReady }: { open: boolean; running: boolean; onReady: () => void }) {
  // nothing is drawn until the shaders are compiled; it then warms up off screen, before the visitor arrives
  const [compiled, setCompiled] = useState(false), [warmed, setWarmed] = useState(false)
  const done = useCallback(() => { setWarmed(true); onReady() }, [onReady])
  return (
    <Canvas shadows={isLowPower() ? false : 'percentage'} frameloop={compiled && (running || !warmed) ? 'demand' : 'never'} dpr={sceneRatio()} camera={{ position: [0, 4.3, 7.8], fov: FOV[0] }} onCreated={({ camera }) => camera.lookAt(0, 0.62, -0.1)} gl={{ alpha: true, antialias: true, toneMapping: NeutralToneMapping }} aria-hidden>
      <Studio intensity={0.72} />
      <SteadyFrames />
      <Suspense fallback={null}><Box open={open} onCompiled={setCompiled} onReady={done} /></Suspense>
    </Canvas>
  )
}

function Box({ open, onCompiled, onReady }: { open: boolean; onCompiled: (done: boolean) => void; onReady: () => void }) {
  const whole = useRef<Group>(null), lid = useRef<Group>(null), inside = useRef<Group>(null)
  const state = useRef({ t: 0 }), warm = useRef(0), light = useRef<SpotLight>(null)
  const { gl, scene, camera, invalidate } = useThree()
  const label = usePrint(1280, 512, '#fff0da', true), inner = usePrint(1280, 512, '#8f1420', false)
  const tissue = useMemo(() => {
    const g = new PlaneGeometry(W - T * 2, D - T * 2, 46, 36), p = g.attributes.position
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.09 * Math.sin(x * 5.1 + y * 2.3) * Math.sin(y * 4.3 - x * 1.7) + 0.06 * Math.abs(Math.sin(x * 9.7 - y * 7.9)) + 0.2 * Math.max(Math.abs(x) / (W / 2), Math.abs(y) / (D / 2)) ** 5) }
    g.computeVertexNormals(); return g
  }, [])
  const ground = useMemo(softShadow, [])
  // the lamp turns with the box, so its shadows only change when the lid moves
  useEffect(() => { gl.shadowMap.autoUpdate = false; if (light.current && whole.current) light.current.target = whole.current; invalidate() }, [gl, invalidate])
  // one job per quiet moment: shaders, then each picture to the graphics card, then the first drawing. Opening the box skips the waiting.
  const hurry = useRef(open); useEffect(() => { if (open) hurry.current = true }, [open])
  useEffect(() => {
    let live = true
    const pause = () => (hurry.current ? Promise.resolve() : quiet(250))
    const prepare = async () => {
      await compileInBackground(gl, scene, camera)
      const maps = new Set<Texture>()
      scene.traverse((o) => { const m = (o as Mesh).material as MeshStandardMaterial | undefined; for (const t of [m?.map, m?.normalMap, m?.roughnessMap]) if (t?.image) maps.add(t) })
      for (const t of maps) { await pause(); if (!live) return; gl.initTexture(t) }
      await pause(); if (live) onCompiled(true)
    }
    void prepare()
    return () => { live = false }
  }, [gl, scene, camera, onCompiled])
  useEffect(() => {
    // the pointer matters only when it is near enough to turn the box
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse' && !isCovered()) invalidate() }
    window.addEventListener('pointermove', move, { passive: true }); return () => window.removeEventListener('pointermove', move)
  }, [invalidate])
  useEffect(() => { const t = gsap.to(state.current, { t: open ? 1 : 0, duration: open ? 1.25 : 0.9, ease: open ? 'power3.inOut' : 'power2.inOut', onUpdate: () => { gl.shadowMap.needsUpdate = true; invalidate() } }); return () => { t.kill() } }, [open, gl, invalidate])
  useFrame(({ pointer }, dt) => {
    const t = state.current.t, k = 1 - Math.exp(-step(dt) * 5)
    // three hidden frames with everything visible load the contents onto the graphics card before the first opening
    if (warm.current < 4) { if (++warm.current === 4) onReady(); gl.shadowMap.needsUpdate = true; invalidate() }
    if (lid.current) lid.current.rotation.x = -t * 1.92
    if (inside.current) { inside.current.position.y = -0.12 + 0.36 * MathUtils.smoothstep(t, 0.35, 1); inside.current.visible = t > 0.02 || warm.current < 4 }
    const lens = camera as PerspectiveCamera, fov = MathUtils.lerp(FOV[0], FOV[1], t); if (lens.fov !== fov) { lens.fov = fov; lens.updateProjectionMatrix() }
    const w = whole.current; if (!w) return
    const ry = -0.38 + pointer.x * 0.22, rx = pointer.y * -0.05
    if (Math.abs(ry - w.rotation.y) + Math.abs(rx - w.rotation.x) > 0.001) invalidate()
    w.rotation.y = MathUtils.lerp(w.rotation.y, ry, k); w.rotation.x = MathUtils.lerp(w.rotation.x, rx, k); w.position.y = -0.55 * t
  })
  const card = <meshStandardMaterial color={RED} roughness={0.52} envMapIntensity={0.7} />
  const lining = <meshStandardMaterial color={CREAM} roughness={0.85} />
  return (
    <group ref={whole} rotation={[0, -0.38, 0]}>
      <spotLight ref={light} position={LAMP} angle={0.5} penumbra={1} intensity={90} color="#fff0dd" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.03} />
      <mesh position={[0, -0.012, 0.05]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[W * 1.55, D * 1.75]} /><meshBasicMaterial map={ground} transparent depthWrite={false} toneMapped={false} /></mesh>
      {/* base: floor and four walls */}
      <RoundedBox args={[W, T, D]} radius={0.025} position={[0, T / 2, 0]} receiveShadow castShadow>{card}</RoundedBox>
      {[-1, 1].map((s) => <group key={s}>
        <RoundedBox args={[W, H, T]} radius={0.025} position={[0, H / 2, (s * (D - T)) / 2]} castShadow receiveShadow>{card}</RoundedBox>
        <RoundedBox args={[T, H, D]} radius={0.025} position={[(s * (W - T)) / 2, H / 2, 0]} castShadow receiveShadow>{card}</RoundedBox>
        <mesh position={[0, H / 2, s * (D / 2 - T - 0.004)]} rotation={[0, s > 0 ? Math.PI : 0, 0]} receiveShadow><planeGeometry args={[W - T * 2, H - 0.05]} />{lining}</mesh>
        <mesh position={[s * (W / 2 - T - 0.004), H / 2, 0]} rotation={[0, (-s * Math.PI) / 2, 0]} receiveShadow><planeGeometry args={[D - T * 2, H - 0.05]} />{lining}</mesh>
      </group>)}
      {/* lid: hinged along the top back edge, with its own lip */}
      <group ref={lid} position={[0, H, -D / 2 - 0.02]}>
        <RoundedBox args={[W + 0.1, T, D + 0.1]} radius={0.03} position={[0, 0.045, D / 2 + 0.02]} castShadow receiveShadow>{card}</RoundedBox>
        <RoundedBox args={[W + 0.1, 0.34, T * 0.8]} radius={0.02} position={[0, -0.12, D + 0.045]} castShadow>{card}</RoundedBox>
        {[-1, 1].map((s) => <RoundedBox key={s} args={[T * 0.8, 0.34, D + 0.08]} radius={0.02} position={[s * (W / 2 + 0.03), -0.12, D / 2 + 0.02]} castShadow>{card}</RoundedBox>)}
        <mesh position={[0, 0.006, D / 2 + 0.02]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[W - 0.02, D - 0.02]} />{lining}</mesh>
        <mesh position={[0, 0.002, D / 2 + 0.02]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[2.4, 0.96]} /><meshStandardMaterial map={inner} transparent roughness={0.9} /></mesh>
        <mesh position={[0, 0.0825, D / 2 + 0.02]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.3, 0.92]} /><meshStandardMaterial map={label} transparent roughness={0.35} polygonOffset polygonOffsetFactor={-2} /></mesh>
      </group>
      <group ref={inside}>
        <mesh geometry={tissue} position={[0, 0.42, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><meshStandardMaterial color="#fff4e3" roughness={0.95} side={DoubleSide} /></mesh>
        <Model name="cookie" size={1.62} position={[-0.55, 0.86, 0.08]} rotation={[0.16, 0.6, 0.05]} shadows />
        <Model name="biscuit" size={0.86} position={[0.72, 0.8, -0.55]} rotation={[0.75, 0.5, 0.1]} shadows />
        <Model name="biscuit" size={0.86} position={[1.02, 0.83, -0.38]} rotation={[0.8, 0.25, -0.1]} shadows />
        <Model name="strawberry" size={0.56} position={[0.66, 0.78, 0.35]} rotation={[0.9, 0.3, 2]} shadows />
        <Model name="strawberry_half" size={0.56} position={[1.12, 0.76, 0.52]} rotation={[-0.5, 0.4, -0.5]} shadows />
        <Model name="hazelnut" size={0.27} position={[0.36, 0.72, 0.78]} rotation={[1, 0, 0.6]} shadows />
        <Model name="hazelnut" size={0.27} position={[0.82, 0.7, 0.85]} rotation={[0.3, 1, 0.2]} shadows />
        <Model name="choc0" size={0.42} position={[0.3, 0.76, -0.8]} rotation={[0.3, 0.7, 0.2]} shadows />
        <Model name="shaving" size={0.4} position={[1.2, 0.78, 0.05]} rotation={[0.2, 0.9, 0.3]} shadows />
      </group>
    </group>
  )
}

/** The soft shadow under the box, drawn once instead of being recalculated for every frame. */
function softShadow() {
  const c = document.createElement('canvas'); c.width = c.height = 256
  const g = c.getContext('2d')!, p = g.createImageData(256, 256)
  const edge = (d: number) => { const t = MathUtils.clamp((1 - d) / 0.42, 0, 1); return t * t * (3 - 2 * t) }
  for (let i = 0; i < 65536; i++) { const x = Math.abs((i % 256) / 127.5 - 1), y = Math.abs((i >> 8) / 127.5 - 1); p.data.set([42, 4, 8, 150 * edge((x ** 4 + y ** 4) ** 0.25)], i * 4) }
  g.putImageData(p, 0, 0)
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t
}

/** Ink on card: the logo (or the name when no logo file is set) for the lid, the tagline for its lining. */
function usePrint(w: number, h: number, ink: string, logo: boolean) {
  const invalidate = useThree((s) => s.invalidate)
  const texture = useMemo(() => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t }, [w, h])
  useEffect(() => {
    const c = texture.image as HTMLCanvasElement, g = c.getContext('2d')!
    const lines = logo ? [brand.name] : brand.tagline.split(/(?<=,) /), font = `italic 500 ${logo ? 190 : 150}px Larken, Georgia, serif`
    const text = () => { g.clearRect(0, 0, w, h); g.fillStyle = ink; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * 165, w - 80)); texture.needsUpdate = true; invalidate() }
    if (!logo || !brand.logoUrl) { void document.fonts.load(font).then(text); return }
    const im = new Image()
    im.onload = () => { g.clearRect(0, 0, w, h); const ih = (w - 40) * (560 / 1420); g.drawImage(im, 20, (h - ih) / 2, w - 40, ih); g.globalCompositeOperation = 'source-in'; g.fillStyle = ink; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; texture.needsUpdate = true; invalidate() }
    im.onerror = text; im.src = brand.logoUrl
  }, [texture, w, h, ink, logo, invalidate])
  return texture
}

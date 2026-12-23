import { ContactShadows, RoundedBox } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import { CanvasTexture, DoubleSide, MathUtils, NeutralToneMapping, PlaneGeometry, SRGBColorSpace, type Group } from 'three'
import { brand } from '@/config/brand'
import { gsap } from '@/hooks/useGsap'
import { isLowPower } from '@/utils/env'
import { Model } from './Model'
import { Studio } from './Studio'

const W = 3.1, D = 2.35, H = 1.02, T = 0.07, RED = '#6d0a12', CREAM = '#f7e6cf'

/** Concept packaging in the café's colours: a rigid box with a hinged lid, holding our own dessert models. */
export default function GiftBoxCanvas({ open, running, onReady }: { open: boolean; running: boolean; onReady: () => void }) {
  return (
    <Canvas shadows={isLowPower() ? false : 'soft'} frameloop={running ? 'always' : 'never'} dpr={[1, isLowPower() ? 1.25 : 1.75]} camera={{ position: [0, 4.3, 7.8], fov: 36 }} onCreated={({ camera }) => camera.lookAt(0, 0.62, -0.1)} gl={{ alpha: true, antialias: true, toneMapping: NeutralToneMapping }} aria-hidden>
      <Studio intensity={0.72} />
      <spotLight position={[-3.5, 7, 4.5]} angle={0.5} penumbra={1} intensity={90} color="#fff0dd" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.03} />
      <Suspense fallback={null}><Box open={open} onReady={onReady} /></Suspense>
      <ContactShadows position={[0, -0.01, 0]} opacity={0.55} scale={9} blur={2.4} far={2.4} resolution={512} color="#3a0508" />
    </Canvas>
  )
}

function Box({ open, onReady }: { open: boolean; onReady: () => void }) {
  const whole = useRef<Group>(null), lid = useRef<Group>(null), inside = useRef<Group>(null)
  const state = useRef({ t: 0 })
  const label = usePrint(1280, 512, '#fff0da', true), inner = usePrint(1280, 512, '#8f1420', false)
  const tissue = useMemo(() => {
    const g = new PlaneGeometry(W - T * 2, D - T * 2, 46, 36), p = g.attributes.position
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.09 * Math.sin(x * 5.1 + y * 2.3) * Math.sin(y * 4.3 - x * 1.7) + 0.06 * Math.abs(Math.sin(x * 9.7 - y * 7.9)) + 0.2 * Math.max(Math.abs(x) / (W / 2), Math.abs(y) / (D / 2)) ** 5) }
    g.computeVertexNormals(); return g
  }, [])
  useEffect(() => { onReady() }, [onReady])
  useEffect(() => { const t = gsap.to(state.current, { t: open ? 1 : 0, duration: open ? 1.25 : 0.9, ease: open ? 'power3.inOut' : 'power2.inOut' }); return () => { t.kill() } }, [open])
  useFrame(({ pointer }, dt) => {
    const t = state.current.t, k = 1 - Math.exp(-dt * 5)
    if (lid.current) lid.current.rotation.x = -t * 1.92
    if (inside.current) { inside.current.position.y = -0.12 + 0.36 * MathUtils.smoothstep(t, 0.35, 1); inside.current.visible = t > 0.02 }
    if (whole.current) { whole.current.rotation.y = MathUtils.lerp(whole.current.rotation.y, -0.38 + pointer.x * 0.22, k); whole.current.rotation.x = MathUtils.lerp(whole.current.rotation.x, pointer.y * -0.05, k); whole.current.position.y = -0.55 * t }
  })
  const card = <meshStandardMaterial color={RED} roughness={0.52} envMapIntensity={0.7} />
  const lining = <meshStandardMaterial color={CREAM} roughness={0.85} />
  return (
    <group ref={whole} rotation={[0, -0.38, 0]}>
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

/** Ink on card: the logo (or the name when no logo file is set) for the lid, the tagline for its lining. */
function usePrint(w: number, h: number, ink: string, logo: boolean) {
  const texture = useMemo(() => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t }, [w, h])
  useEffect(() => {
    const c = texture.image as HTMLCanvasElement, g = c.getContext('2d')!
    const lines = logo ? [brand.name] : brand.tagline.split(/(?<=,) /), font = `italic 500 ${logo ? 190 : 150}px "Bodoni Moda Variable", serif`
    const text = () => { g.clearRect(0, 0, w, h); g.fillStyle = ink; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * 165, w - 80)); texture.needsUpdate = true }
    if (!logo || !brand.logoUrl) { void document.fonts.load(font).then(text); return }
    const im = new Image()
    im.onload = () => { g.clearRect(0, 0, w, h); const ih = (w - 40) * (560 / 1420); g.drawImage(im, 20, (h - ih) / 2, w - 40, ih); g.globalCompositeOperation = 'source-in'; g.fillStyle = ink; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; texture.needsUpdate = true }
    im.onerror = text; im.src = brand.logoUrl
  }, [texture, w, h, ink, logo])
  return texture
}

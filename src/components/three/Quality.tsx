import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import type { Camera, Scene, WebGLRenderer } from 'three'
import { deviceClass } from '@/utils/env'
import { nextRatio, startRatio } from '@/utils/quality'

export const sceneRatio = () => startRatio(window.devicePixelRatio, deviceClass())
/** Scenes draw only when asked, so the first step after a rest would otherwise be a huge one. */
export const step = (dt: number) => Math.min(dt, 1 / 30)

/** Compiles a scene's shaders without holding up the page. Reading their logs would block, so that stays a development aid. */
export function compileInBackground(gl: WebGLRenderer, scene: Scene, camera: Camera) {
  gl.debug.checkShaderErrors = import.meta.env.DEV
  return gl.compileAsync(scene, camera).catch(() => scene)
}

/** Watches runs of consecutive frames. Forty slow ones in a row lower the scene's resolution a notch. */
export function SteadyFrames() {
  const setDpr = useThree((s) => s.setDpr), run = useRef({ n: 0, ms: 0 })
  useFrame(({ viewport }, dt) => {
    const r = run.current
    if (dt > 0.12) { r.n = r.ms = 0; return } // a rest, not a slow frame
    r.n++; r.ms += dt * 1000
    if (r.n < 40) return
    const next = nextRatio(viewport.dpr, r.ms / r.n); r.n = r.ms = 0
    if (next !== viewport.dpr) setDpr(next)
  })
  return null
}

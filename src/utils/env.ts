export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

let webgl: boolean | undefined
export function hasWebGL(): boolean {
  if (webgl === undefined) {
    try {
      const gl = document.createElement('canvas').getContext('webgl2')
      webgl = !!gl
      gl?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch { webgl = false }
  }
  return webgl
}
export const deviceClass = () => ({ cores: navigator.hardwareConcurrency ?? 8, memory: (navigator as { deviceMemory?: number }).deviceMemory ?? 8, phone: window.matchMedia('(pointer: coarse)').matches })
/** Phones with little memory or few cores skip shadows and get smaller textures. */
export const isLowPower = () => { const d = deviceClass(); return d.cores <= 4 || d.memory <= 3 }
/** Something opaque is covering the page, so scenes underneath can rest. */
export const isCovered = () => !!document.querySelector('dialog[open]')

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
/** Phones with little memory or few cores get fewer pixels and no shadows. */
export const isLowPower = () => (navigator.hardwareConcurrency ?? 8) <= 4 || ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 3

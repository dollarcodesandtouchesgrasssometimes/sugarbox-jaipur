import { gsap, ScrollTrigger } from '@/hooks/useGsap'
import { prefersReducedMotion } from '@/utils/env'

/**
 * Eases the mouse wheel. Runs on GSAP's clock, so there is one animation loop. Touch, the keyboard, the scrollbar and links stay
 * with the browser, and wheel movement inside a dialog is left alone.
 */
export async function smoothWheel() {
  if (prefersReducedMotion() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return
  const { default: Lenis } = await import('lenis')
  const lenis = new Lenis({ autoRaf: false, lerp: 0.16, prevent: (node) => node.tagName === 'DIALOG' })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis.raf(time * 1000)); gsap.ticker.lagSmoothing(0)
}

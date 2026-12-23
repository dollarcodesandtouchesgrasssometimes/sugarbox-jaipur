import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, type RefObject } from 'react'

gsap.registerPlugin(ScrollTrigger)

/** Runs `setup` only when motion is welcome, scoped to `ref`, and reverts everything on unmount or when the setting changes. */
export function useGsap(ref: RefObject<HTMLElement | null>, setup: () => void, deps: unknown[] = []) {
  useLayoutEffect(() => {
    const mm = gsap.matchMedia(ref)
    mm.add('(prefers-reduced-motion: no-preference)', setup)
    return () => mm.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- callers list what setup reads
  }, deps)
}
export { gsap, ScrollTrigger }

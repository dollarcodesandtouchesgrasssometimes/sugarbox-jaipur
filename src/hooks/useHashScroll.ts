import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { prefersReducedMotion } from '@/utils/env'

/** Links such as /#visit work from any page and on a fresh load. */
export function useHashScroll() {
  const { hash, key } = useLocation()
  useEffect(() => {
    if (!hash) return
    const id = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: key === 'default' || prefersReducedMotion() ? 'auto' : 'smooth' }))
    return () => cancelAnimationFrame(id)
  }, [hash, key])
}

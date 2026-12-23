import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import { features } from '@/config/features'
import { useNear } from '@/hooks/useNear'
import { hasWebGL, prefersReducedMotion } from '@/utils/env'
import { SafeCanvas } from './SafeCanvas'

const GiftBoxCanvas = lazy(() => import('./GiftBoxCanvas'))

/** Still pictures first; the 3D box replaces them when it is close to the screen. */
export function GiftBox({ open, className = '' }: { open: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const { near, visible } = useNear(ref)
  const [live, setLive] = useState(false)
  const [allowed] = useState(() => features.enable3D && hasWebGL() && !prefersReducedMotion())
  const ready = useCallback(() => setTimeout(() => setLive(true), 120), [])
  return (
    <div ref={ref} className={`giftbox ${className}`} data-live={live} role="img" aria-label={open ? 'An open burgundy gift box with a cookie, biscuits and strawberries inside' : 'A closed burgundy Sugar Box gift box'}>
      {['closed', 'open'].map((k) => <img key={k} src={`/assets/products/gift-box-${k}.webp`} width={1200} height={1000} loading="lazy" alt="" data-on={(k === 'open') === open} />)}
      {allowed && near && <SafeCanvas onFail={() => setLive(false)}><Suspense fallback={null}><div className="giftbox-canvas"><GiftBoxCanvas open={open} running={visible} onReady={ready} /></div></Suspense></SafeCanvas>}
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { AddButton } from '@/components/product/AddButton'
import { motion } from '@/config/animation'
import { productBySlug } from '@/data/products'
import { gsap, useGsap } from '@/hooks/useGsap'
import { useNear } from '@/hooks/useNear'
import { play } from '@/services/sound'
import { prefersReducedMotion } from '@/utils/env'
import { playFrames } from '@/utils/frames'

const N = motion.sequenceFrames
const file = (small: boolean) => (i: number) => `/assets/sequence/${small ? 'small/' : ''}${String(i).padStart(2, '0')}.webp`

/** The cookie is a separate-parts 3D model, rendered frame by frame. Scrolling plays the frames. */
export function InsideCookie() {
  const ref = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null)
  const player = useRef<ReturnType<typeof playFrames>>(null), frame = useRef(0)
  const [small] = useState(() => window.innerWidth < 768)
  const { near } = useNear(ref, '120% 0px')
  const product = productBySlug.get('nutella-cookie-lava-bomb')!

  useEffect(() => {
    if (!near) return
    const p = playFrames(canvas.current!, { url: file(small), count: N, still: prefersReducedMotion() ? N - 1 : undefined })
    p.show(prefersReducedMotion() ? N - 1 : frame.current); player.current = p
    return () => { p.stop(); player.current = null }
  }, [near, small])

  useGsap(ref, () => {
    let snapped = false
    const at = { f: 0 }
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: ref.current, start: 'top 35%', end: 'bottom bottom', scrub: 0.4, onUpdate: (s) => { if (s.progress > 0.3 && !snapped) { snapped = true; play('crunch') } if (s.progress < 0.1) snapped = false } } })
      .to(at, { f: N - 1, duration: 0.86, onUpdate: () => { frame.current = Math.round(at.f); player.current?.show(frame.current) } }, 0)
      .fromTo('[data-after]', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.16 }, 0.72)
  })
  return (
    <section ref={ref} className="inside" data-nav-bg="#260609" data-nav-ink="#fff5e6">
      <div className="inside-stage">
        <h2 className="inside-title"><span data-left>It’s what’s inside</span> <span data-right>that counts.</span></h2>
        <canvas ref={canvas} width={small ? 800 : 1000} height={small ? 576 : 720} role="img" aria-label="A chocolate chip cookie breaks open to show its molten chocolate centre" />
        <div className="inside-after" data-after data-product>
          <p>Break it while it’s warm.</p>
          <AddButton product={product} className="btn-cream" label="Add a Lava Bomb" picture={() => null} />
        </div>
      </div>
    </section>
  )
}

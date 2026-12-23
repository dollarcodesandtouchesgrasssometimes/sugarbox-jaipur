import { useEffect, useRef } from 'react'
import { AddButton } from '@/components/product/AddButton'
import { motion } from '@/config/animation'
import { productBySlug } from '@/data/products'
import { gsap, useGsap } from '@/hooks/useGsap'
import { useNear } from '@/hooks/useNear'
import { play } from '@/services/sound'
import { prefersReducedMotion } from '@/utils/env'

const N = motion.sequenceFrames, W = 1000, H = 720
const url = (i: number) => `/assets/sequence/${String(i).padStart(2, '0')}.webp`

/** The cookie is a separate-parts 3D model, rendered frame by frame. Scrolling plays the frames. */
export function InsideCookie() {
  const ref = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null)
  const frames = useRef<(HTMLImageElement | undefined)[]>([]), wanted = useRef(0)
  const { near } = useNear(ref, '120% 0px')
  const product = productBySlug.get('nutella-cookie-lava-bomb')!

  const draw = (i: number) => {
    wanted.current = i
    const c = canvas.current?.getContext('2d'); if (!c) return
    // the nearest frame that has arrived
    for (let d = 0; d < N; d++) { const f = frames.current[i - d] ?? frames.current[i + d]; if (f) { c.clearRect(0, 0, W, H); c.drawImage(f, 0, 0, W, H); return } }
  }
  useEffect(() => {
    if (!near) return
    let live = true
    const still = prefersReducedMotion()
    const load = (i: number) => new Promise<void>((done) => { const im = new Image(); im.onload = () => { if (live) { frames.current[i] = im; draw(still ? N - 1 : wanted.current) } done() }; im.onerror = () => done(); im.src = url(i) })
    // coarse pass first, so a fast scroll already has something to show
    const order = still ? [N - 1] : [...new Set([0, N - 1, ...Array.from({ length: N }, (_, i) => i).filter((i) => i % 4 === 0), ...Array.from({ length: N }, (_, i) => i)])]
    void (async () => { for (let k = 0; k < order.length && live; k += 6) await Promise.all(order.slice(k, k + 6).map(load)) })()
    return () => { live = false }
  }, [near])

  useGsap(ref, () => {
    let snapped = false
    const at = { f: 0 }
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: ref.current, start: 'top 35%', end: 'bottom bottom', scrub: 0.4, onUpdate: (s) => { if (s.progress > 0.3 && !snapped) { snapped = true; play('crunch') } if (s.progress < 0.1) snapped = false } } })
      .to(at, { f: N - 1, duration: 0.86, onUpdate: () => draw(Math.round(at.f)) }, 0)
      .fromTo('[data-left]', { xPercent: 0 }, { xPercent: () => (innerWidth < 768 ? 0 : -9), duration: 0.6, ease: 'power1.inOut' }, 0.24)
      .fromTo('[data-right]', { xPercent: 0 }, { xPercent: () => (innerWidth < 768 ? 0 : 9), duration: 0.6, ease: 'power1.inOut' }, 0.24)
      .fromTo('[data-after]', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.16 }, 0.72)
  })
  return (
    <section ref={ref} className="inside" data-nav-bg="#260609" data-nav-ink="#fff5e6">
      <div className="inside-stage">
        <h2 className="inside-title"><span data-left>It’s what’s inside</span> <span data-right>that counts.</span></h2>
        <canvas ref={canvas} width={W} height={H} role="img" aria-label="A chocolate chip cookie breaks open to show its molten chocolate centre" />
        <div className="inside-after" data-after data-product>
          <p>Break it while it’s warm.</p>
          <AddButton product={product} className="btn-cream" label="Add a Lava Bomb" picture={() => null} />
        </div>
      </div>
    </section>
  )
}

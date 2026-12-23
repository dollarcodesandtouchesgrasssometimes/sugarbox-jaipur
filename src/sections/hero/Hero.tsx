import { ArrowLeft, ArrowRight } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Link } from 'react-router'
import { AddButton } from '@/components/product/AddButton'
import { SafeCanvas } from '@/components/three/SafeCanvas'
import { Pic } from '@/components/ui/Pic'
import { motion } from '@/config/animation'
import { features } from '@/config/features'
import { heroSlides, type HeroSlide } from '@/data/hero'
import { own } from '@/data/pictures'
import { productBySlug } from '@/data/products'
import { gsap } from '@/hooks/useGsap'
import { useNear } from '@/hooks/useNear'
import { play } from '@/services/sound'
import { hasWebGL, prefersReducedMotion } from '@/utils/env'
import type { StageMotion } from './HeroCanvas'

const HeroCanvas = lazy(() => import('./HeroCanvas'))
const slides = heroSlides.map((s) => ({ ...s, product: productBySlug.get(s.slug)! }))
const COOKIE = 'nutella-cookie-lava-bomb'
const poster = own('lava-cookie', 'Thick chocolate chip cookie with pools of melted chocolate')
const pictureFor = (s: (typeof slides)[number]) => (s.slug === COOKIE ? poster : s.product.image)
const wrap = (i: number) => (i + slides.length) % slides.length

const parts = ['back', 'word', 'product', 'sprites', 'info'] as const

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const [index, setIndex] = useState(0)
  const [live, setLive] = useState(false)
  const [want3D, setWant3D] = useState(false)
  const { visible } = useNear(root)
  const at = useRef(0)
  /** slides that are on screen in any state: resting, arriving or leaving */
  const present = useRef(new Set([0]))
  const timeline = useRef<gsap.core.Timeline>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  // plain numbers that GSAP writes and the 3D scene reads when it draws
  const stage = useRef<StageMotion>({ wake: () => {}, presence: slides.map((_, i) => (i ? 0 : 1)), product: slides.map((_, i) => ({ x: 0, spin: 0, scale: 1, on: i ? 0 : 1 })) })

  // the poster is complete on its own; 3D arrives once the page is idle
  useEffect(() => {
    const start = () => {
      root.current?.querySelectorAll<HTMLImageElement>('.hero-product img').forEach((im) => { im.decode().catch(() => {}) }) // ready before the first switch
      if (features.enable3D && !prefersReducedMotion() && hasWebGL()) setWant3D(true)
    }
    if ('requestIdleCallback' in window) { const id = requestIdleCallback(start, { timeout: 1800 }); return () => cancelIdleCallback(id) }
    const id = setTimeout(start, 800); return () => clearTimeout(id)
  }, [])
  useEffect(() => () => { timeline.current?.kill() }, [])

  /**
   * Every switch starts from wherever things are at that moment. Slides on their way out keep going, a slide that is
   * called back turns round, and only a slide that is fully off stage is placed at its entrance.
   */
  const go = useCallback((target: number, direction?: number) => {
    const next = wrap(target), prev = at.current
    if (next === prev || !root.current) return
    const dir = direction ?? (next > prev ? 1 : -1), D = motion.product, S = stage.current, q = gsap.utils.selector(root)
    const [back, word, product, sprites, info] = parts.map((k) => q(`[data-${k}]`))
    at.current = next; setIndex(next); play('swap')
    timeline.current?.kill()
    if (prefersReducedMotion()) {
      slides.forEach((_, i) => { gsap.set(back[i], { opacity: i === next ? 1 : 0 }); gsap.set([word[i], product[i], sprites[i], info[i]], { autoAlpha: i === next ? 1 : 0 }) })
      present.current = new Set([next])
      return
    }
    root.current.dataset.moving = 'true'
    const tl = gsap.timeline({ onUpdate: () => S.wake(), onComplete: () => { delete root.current?.dataset.moving } }); timeline.current = tl
    // the layers add up to one whatever the moment, so the light never dips
    slides.forEach((_, i) => { tl.to(back[i], { opacity: i === next ? 1 : 0, duration: D * 0.8, ease: 'sine.inOut' }, 0) })
    present.current.forEach((i) => {
      if (i === next) return
      const leave = { duration: D * 0.5, ease: 'power2.in' }
      tl.to(product[i], { xPercent: -36 * dir, rotation: -10 * dir, scale: 0.86, autoAlpha: 0, ...leave }, 0)
        .to(S.product[i], { x: -0.36 * dir, spin: -0.9 * dir, scale: 0.86, on: 0, ...leave }, 0)
        .to(S.presence, { [i]: 0, ...leave }, 0)
        .to(sprites[i], { autoAlpha: 0, scale: 1.1, ...leave }, 0)
        .to(info[i], { autoAlpha: 0, duration: D * 0.2, ease: 'none' }, 0)
        .to(word[i], { yPercent: -110, duration: D * 0.48, ease: 'power3.in' }, 0)
        .set(word[i], { autoAlpha: 0, onComplete: () => { present.current.delete(i) } }, D * 0.5)
    })
    const lines = info[next].children
    if (!present.current.has(next)) {
      gsap.set(product[next], { xPercent: 40 * dir, rotation: 11 * dir, scale: 0.86, autoAlpha: 0 }); Object.assign(S.product[next], { x: 0.4 * dir, spin: 1 * dir, scale: 0.86, on: 0 })
      gsap.set(sprites[next], { autoAlpha: 0, scale: 1.1 }); gsap.set(word[next], { yPercent: 110, autoAlpha: 1 }); gsap.set(lines, { y: 18, opacity: 0 })
    }
    present.current.add(next)
    const arrive = { duration: D * 0.7, ease: 'power3.out' }, from = D * 0.3
    tl.to(word[next], { yPercent: 0, autoAlpha: 1, duration: D * 0.76, ease: 'expo.out' }, D * 0.24)
      .to(product[next], { xPercent: 0, rotation: 0, scale: 1, ...arrive }, from)
      .to(product[next], { autoAlpha: 1, duration: D * 0.28, ease: 'none' }, from)
      .to(S.product[next], { x: 0, spin: 0, scale: 1, ...arrive }, from)
      .to(S.product[next], { on: 1, duration: D * 0.28, ease: 'none' }, from)
      .to(S.presence, { [next]: 1, ...arrive }, from)
      .to(sprites[next], { autoAlpha: 1, scale: 1, ...arrive }, from)
      .set(info[next], { autoAlpha: 1 }, D * 0.36)
      .to(lines, { y: 0, opacity: 1, duration: D * 0.52, stagger: 0.03, ease: 'power3.out' }, D * 0.36)
  }, [])

  const down = (e: PointerEvent) => { swipe.current = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY } }
  const up = (e: PointerEvent) => {
    const s = swipe.current; swipe.current = null
    if (!s) return
    const dx = e.clientX - s.x, dy = e.clientY - s.y
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) go(at.current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1)
  }
  const current = slides[index]
  const hidden = (i: number): CSSProperties => (i ? { visibility: 'hidden', opacity: 0 } : {})
  return (
    <section ref={root} className="hero" data-live={live} data-nav-bg={current.background} data-nav-ink={current.ink} style={{ color: current.ink }}
      aria-roledescription="carousel" aria-label="Featured desserts" onPointerDown={down} onPointerUp={up} onPointerCancel={() => { swipe.current = null }}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(at.current + 1, 1); if (e.key === 'ArrowLeft') go(at.current - 1, -1) }}>
      <div className="hero-backs" aria-hidden>{slides.map((s, i) => <div key={s.slug} data-back style={{ opacity: i ? 0 : 1, '--bg': s.background, '--glow': s.glow } as CSSProperties} />)}</div>
      <div className="hero-word display" aria-hidden>{slides.map((s, i) => <span key={s.slug} data-word style={{ '--w': s.wordSize, '--m': s.wordSizeMobile, color: s.wordColour, ...hidden(i) } as CSSProperties}>{s.word}</span>)}</div>
      <div className="hero-stage" data-stage>
        {slides.map((s, i) => { const picture = pictureFor(s); return (
          <div key={s.slug} className="hero-product" data-product data-model={s.slug === COOKIE || undefined} style={{ '--s': s.scale, '--lift': s.lift, ...hidden(i) } as CSSProperties}>
            <div className="body" style={{ top: s.drop && `${s.drop}%` }}><div className="ground" />{picture && <Pic picture={picture} sizes="(max-width: 767px) 82vw, 42vw" eager={i === 0} className={`relative ${s.slug === COOKIE && live ? 'opacity-0 transition-opacity delay-150 duration-300' : ''}`} />}</div>
          </div>
        ) })}
      </div>
      {slides.map((s, i) => <Sprites key={s.slug} slide={s} style={hidden(i)} eager={i === 0} />)}
      {want3D && <SafeCanvas><Suspense fallback={null}><HeroCanvas stage={stage.current} active={index} running={visible} onReady={() => setLive(true)} /></Suspense></SafeCanvas>}

      <div className="hero-info">
        {slides.map((s, i) => { const H = i === 0 ? 'h1' : 'h2'; return (
          <div key={s.slug} data-info inert={i !== index} style={{ color: s.ink, ...hidden(i) }}>
            <p className="label eggless">100% eggless</p>
            <H>{s.product.name}</H>
            <p className="hero-copy">{s.copy}</p>
            <div className="hero-actions">
              <AddButton product={s.product} picture={() => root.current?.querySelectorAll('.hero-product')[i]?.querySelector('img')} className={s.tone === 'dark' ? 'btn-cream' : ''} />
              <Link className="link" to="/menu">See the menu</Link>
            </div>
          </div>
        ) })}
      </div>

      <div className="hero-controls">
        <div className="hero-picker" role="group" aria-label="Choose a dessert" style={{ '--n': slides.length, '--i': index } as CSSProperties}>
          <span className="marker" aria-hidden />
          {slides.map((s, i) => { const picture = pictureFor(s); return <button key={s.slug} type="button" aria-pressed={i === index} aria-label={s.product.name} onClick={() => go(i)}>{picture ? <Pic picture={picture} sizes="80px" alt="" eager /> : <span>{s.word}</span>}</button> })}
        </div>
        <div className="hero-steps">
          <button type="button" className="icon-btn" onClick={() => go(at.current - 1, -1)} aria-label="Previous dessert"><ArrowLeft size={18} strokeWidth={1.6} aria-hidden /></button>
          <span className="label" aria-hidden>{index + 1} / {slides.length}</span>
          <button type="button" className="icon-btn" onClick={() => go(at.current + 1, 1)} aria-label="Next dessert"><ArrowRight size={18} strokeWidth={1.6} aria-hidden /></button>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{current.product.name}, {index + 1} of {slides.length}</p>
    </section>
  )
}

/** Flat renders of the same ingredients: first paint, reduced motion and no-WebGL all use these. */
function Sprites({ slide, style, eager }: { slide: HeroSlide; style: CSSProperties; eager: boolean }) {
  return (
    <div className="hero-sprites" data-sprites style={style} aria-hidden>
      {slide.ingredients.map((g, k) => {
        const m = g.mobile, at = (x: number, y: number, size: number) => ({ left: `${x}%`, top: `${y}%`, width: `calc(${size} * var(--unit))` })
        const src = `/assets/ingredients/${g.model}-320.webp`, load = eager ? 'eager' : 'lazy'
        return <span key={k} className="contents">
          <img className="max-md:hidden [--unit:1vmin]" style={at(g.x, g.y, g.size)} src={src} alt="" loading={load} draggable={false} />
          {m && <img className="md:hidden [--unit:1.35vw]" style={at(m.x, m.y, m.size)} src={src} alt="" loading={load} draggable={false} />}
        </span>
      })}
    </div>
  )
}

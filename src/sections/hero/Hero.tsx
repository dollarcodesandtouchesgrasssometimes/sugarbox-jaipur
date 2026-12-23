import { ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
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

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const [index, setIndex] = useState(0)
  const [live, setLive] = useState(false)
  const [want3D, setWant3D] = useState(false)
  const { visible } = useNear(root)
  const at = useRef(0)
  const timeline = useRef<gsap.core.Timeline>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  // plain numbers that GSAP writes and the 3D scene reads each frame
  const stage = useRef<StageMotion>({ presence: slides.map((_, i) => (i ? 0 : 1)), product: slides.map((_, i) => ({ x: 0, spin: 0, scale: i ? 0.8 : 1, on: i ? 0 : 1 })) })

  // the poster is complete on its own; 3D arrives once the page is idle
  useEffect(() => {
    if (!features.enable3D || prefersReducedMotion() || !hasWebGL()) return
    const start = () => setWant3D(true)
    if ('requestIdleCallback' in window) { const id = requestIdleCallback(start, { timeout: 1800 }); return () => cancelIdleCallback(id) }
    const id = setTimeout(start, 800); return () => clearTimeout(id)
  }, [])

  useLayoutEffect(() => {
    const q = gsap.utils.selector(root)
    q('[data-slide]').forEach((el) => gsap.set(el, { autoAlpha: Number(el.dataset.slide) === 0 ? 1 : 0 }))
    return () => { timeline.current?.kill() }
  }, [])

  const go = useCallback((target: number, direction?: number) => {
    const next = wrap(target), prev = at.current
    if (next === prev || !root.current) return
    const dir = direction ?? (next > prev ? 1 : -1)
    timeline.current?.progress(1) // finish whatever was playing, so quick taps never overlap
    at.current = next
    setIndex(next); play('swap')
    const q = gsap.utils.selector(root), S = stage.current
    const el = (kind: string, i: number) => q(`[data-${kind}][data-slide="${i}"]`)
    const tl = gsap.timeline(); timeline.current = tl
    if (prefersReducedMotion()) {
      tl.set(root.current, { backgroundColor: slides[next].background, color: slides[next].ink })
      q('[data-slide]').forEach((e) => tl.set(e, { autoAlpha: Number(e.dataset.slide) === next ? 1 : 0 }))
      S.presence.forEach((_, i) => { S.presence[i] = i === next ? 1 : 0 })
      return
    }
    const D = motion.product
    // 1 the product turns away  2 ingredients scatter
    tl.to(el('product', prev), { xPercent: -46 * dir, rotation: -15 * dir, scale: 0.78, duration: D * 0.46, ease: 'power2.in' }, 0)
      .to(el('product', prev), { autoAlpha: 0, duration: D * 0.2, ease: 'none' }, D * 0.27)
      .to(S.product[prev], { x: -0.46 * dir, spin: -1.1 * dir, scale: 0.78, duration: D * 0.46, ease: 'power2.in' }, 0)
      .to(S.product[prev], { on: 0, duration: 0.01 }, D * 0.46)
      .to(S.presence, { [prev]: 0, duration: D * 0.5, ease: 'power2.in' }, 0)
      .to(el('sprites', prev), { autoAlpha: 0, scale: 1.18, duration: D * 0.45, ease: 'power2.in' }, 0)
      .to(el('info', prev), { autoAlpha: 0, duration: D * 0.2 }, 0)
    // 3 light and colour  4 the word rolls over behind a mask
      .to(root.current, { backgroundColor: slides[next].background, color: slides[next].ink, duration: D * 0.7, ease: 'sine.inOut' }, D * 0.12)
      .to(el('glow', prev), { autoAlpha: 0, duration: D * 0.7, ease: 'sine.inOut' }, D * 0.12)
      .to(el('glow', next), { autoAlpha: 1, duration: D * 0.7, ease: 'sine.inOut' }, D * 0.12)
      .to(el('word', prev), { yPercent: -104, duration: D * 0.44, ease: 'power3.in' }, D * 0.06)
      .set(el('word', prev), { autoAlpha: 0 }, D * 0.5)
      .set(el('word', next), { autoAlpha: 1 }, D * 0.36)
      .fromTo(el('word', next), { yPercent: 104 }, { yPercent: 0, duration: D * 0.62, ease: 'expo.out' }, D * 0.36)
    // 5 the next product comes in with weight  6 its ingredients settle
      .fromTo(el('product', next), { xPercent: 52 * dir, rotation: 17 * dir, scale: 0.8 }, { xPercent: 0, rotation: 0, scale: 1, duration: D * 0.68, ease: 'power3.out' }, D * 0.38)
      .fromTo(el('product', next), { autoAlpha: 0 }, { autoAlpha: 1, duration: D * 0.16, ease: 'none' }, D * 0.38)
      .set(S.product[next], { x: 0.52 * dir, spin: 1.3 * dir, scale: 0.8, on: 1 }, D * 0.38)
      .to(S.product[next], { x: 0, spin: 0, scale: 1, duration: D * 0.68, ease: 'power3.out' }, D * 0.38)
      .to(S.presence, { [next]: 1, duration: D * 0.68, ease: 'power3.out' }, D * 0.42)
      .fromTo(el('sprites', next), { autoAlpha: 0, scale: 1.18 }, { autoAlpha: 1, scale: 1, duration: D * 0.65, ease: 'power3.out' }, D * 0.42)
    // 7 the words land last
      .set(el('info', next), { autoAlpha: 1 }, D * 0.5)
      .fromTo(q(`[data-info][data-slide="${next}"] .mask > *`), { yPercent: 115 }, { yPercent: 0, duration: D * 0.55, stagger: 0.05, ease: 'expo.out' }, D * 0.5)
  }, [])

  const down = (e: PointerEvent) => { swipe.current = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY } }
  const up = (e: PointerEvent) => {
    const s = swipe.current; swipe.current = null
    if (!s) return
    const dx = e.clientX - s.x, dy = e.clientY - s.y
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) go(at.current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1)
  }
  const first = slides[0], current = slides[index]
  return (
    <section ref={root} className="hero" data-live={live} data-nav-bg={current.background} data-nav-ink={current.ink} style={{ backgroundColor: first.background, color: first.ink }}
      aria-roledescription="carousel" aria-label="Featured desserts" onPointerDown={down} onPointerUp={up} onPointerCancel={() => { swipe.current = null }}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(at.current + 1, 1); if (e.key === 'ArrowLeft') go(at.current - 1, -1) }}>
      {slides.map((s, i) => <div key={s.slug} className="hero-glow" data-glow data-slide={i} style={{ opacity: i ? 0 : 1, background: `radial-gradient(58vmax 46vmax at 50% 46%, ${s.glow}, transparent 72%)` }} />)}
      <div className="hero-grain" />
      <div className="hero-word" aria-hidden>{slides.map((s, i) => <span key={s.slug} data-word data-slide={i} style={{ '--w': s.wordSize, '--m': s.word.includes(' ') ? 40 : s.wordSize, '--msvh': s.word.includes(' ') ? 12.5 : 24, color: s.wordColour, visibility: i ? 'hidden' : undefined } as CSSProperties}>{s.word}</span>)}</div>
      <div className="hero-stage" data-stage>
        {slides.map((s, i) => { const picture = pictureFor(s); return (
          <div key={s.slug} className="hero-product" data-product data-slide={i} data-model={s.slug === COOKIE || undefined} style={{ '--s': s.scale, visibility: i ? 'hidden' : undefined } as CSSProperties}>
            <div className="body" style={{ top: s.drop && `${s.drop}%` }}><div className="ground" />{picture && <Pic picture={picture} sizes="(max-width: 767px) 92vw, 52vw" eager={i === 0} className={`relative ${s.slug === COOKIE && live ? 'opacity-0 transition-opacity delay-150 duration-300' : ''}`} />}</div>
          </div>
        ) })}
      </div>
      {slides.map((s, i) => <Sprites key={s.slug} slide={s} i={i} />)}
      {want3D && <SafeCanvas><Suspense fallback={null}><HeroCanvas stage={stage.current} active={index} running={visible} onReady={() => setLive(true)} /></Suspense></SafeCanvas>}

      <div className="hero-info">
        {slides.map((s, i) => { const H = i === 0 ? 'h1' : 'h2'; return (
          <div key={s.slug} data-info data-slide={i} inert={i !== index} style={{ visibility: i ? 'hidden' : undefined }}>
            <p className="eggless mask mb-3 text-lead font-medium"><span>100% eggless</span></p>
            <H className="mask"><span>{s.product.name}</span></H>
            <p className="mask mt-3 text-lead leading-snug md:mt-5"><span>{s.copy}</span></p>
            <div className="mask mt-5 md:mt-7"><div className="!flex flex-wrap items-center gap-x-5 gap-y-1 p-1 -ml-1">
              <AddButton product={s.product} picture={() => root.current?.querySelector(`.hero-product[data-slide="${i}"] img`)} className={s.tone === 'dark' ? 'btn-cream' : ''} />
              <Link className="link" to="/menu">See the menu</Link>
            </div></div>
          </div>
        ) })}
      </div>

      <div className="hero-picker" role="group" aria-label="Choose a dessert" style={{ '--n': slides.length } as CSSProperties}>
        <span className="marker max-md:hidden" style={{ transform: `translateY(${index * 100}%)` }} aria-hidden /><span className="marker md:hidden" style={{ transform: `translateX(${index * 100}%)` }} aria-hidden />
        {slides.map((s, i) => { const picture = pictureFor(s); return <button key={s.slug} type="button" aria-pressed={i === index} aria-label={s.product.name} onClick={() => go(i)}>{picture ? <Pic picture={picture} sizes="110px" alt="" eager /> : <span className="font-poster text-2xl">{s.word}</span>}</button> })}
      </div>

      <div className="hero-foot">
        <div className="flex items-center gap-1 -ml-3">
          <button type="button" className="icon-btn" onClick={() => go(at.current - 1, -1)} aria-label="Previous dessert"><ArrowLeft size={20} aria-hidden /></button>
          <span className="hero-index" aria-hidden>{index + 1} / {slides.length}</span>
          <button type="button" className="icon-btn" onClick={() => go(at.current + 1, 1)} aria-label="Next dessert"><ArrowRight size={20} aria-hidden /></button>
        </div>
        <a className="scroll-cue" href="#favourites">Meet the favourites <ArrowDown size={17} aria-hidden /></a>
      </div>
      <p className="sr-only" aria-live="polite">{current.product.name}, {index + 1} of {slides.length}</p>
    </section>
  )
}

/** Flat renders of the same ingredients: first paint, reduced motion and no-WebGL all use these. */
function Sprites({ slide, i }: { slide: HeroSlide; i: number }) {
  return (
    <div className="hero-sprites" data-sprites data-slide={i} style={{ visibility: i ? 'hidden' : undefined }} aria-hidden>
      {slide.ingredients.map((g, k) => {
        const m = g.mobile
        const at = (x: number, y: number, size: number) => ({ left: `${x}%`, top: `${y}%`, width: `calc(${size} * var(--unit))` })
        return <span key={k} className="contents">
          <img className="max-md:hidden [--unit:1vmin]" style={at(g.x, g.y, g.size)} src={`/assets/ingredients/${g.model}-320.webp`} alt="" loading={i ? 'lazy' : 'eager'} draggable={false} />
          {m !== false && <img className="md:hidden [--unit:1.35vw]" style={at(m?.x ?? g.x, m?.y ?? g.y, m?.size ?? g.size)} src={`/assets/ingredients/${g.model}-320.webp`} alt="" loading={i ? 'lazy' : 'eager'} draggable={false} />}
        </span>
      })}
    </div>
  )
}

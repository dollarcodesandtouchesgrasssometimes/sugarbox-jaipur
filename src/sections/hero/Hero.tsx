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
import { whenQuiet } from '@/utils/quiet'
import type { StageMotion } from './HeroCanvas'

const HeroCanvas = lazy(() => import('./HeroCanvas'))
const slides = heroSlides.map((s) => ({ ...s, product: productBySlug.get(s.slug)! }))
const COOKIE = 'nutella-cookie-lava-bomb'
/** cut to the stage itself, so it lies exactly under the 3D model at every size: research/tools/hero_poster.mjs */
const poster = own('hero-cookie', 'Thick chocolate chip cookie with pools of melted chocolate')
const thumb = own('lava-cookie', '')
const pictureFor = (s: (typeof slides)[number]) => (s.slug === COOKIE ? poster : s.product.image)
const wrap = (i: number) => (i + slides.length) % slides.length

/** share of a switch after which the old dessert is off the stage */
const CLEAR = 0.49
/** a touch shorter than this is a swipe, not a turn, in ms */
const FLICK = 220
const parts = ['back', 'word', 'product', 'sprites', 'info'] as const

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const [index, setIndex] = useState(0)
  const [live, setLive] = useState(false)
  const [want3D, setWant3D] = useState(false)
  const { visible } = useNear(root)
  /** at: the slide on stage, or on its way in. goal: the visitor's latest choice. */
  const at = useRef(0), goal = useRef(0), way = useRef(1), leaving = useRef(false)
  const timeline = useRef<gsap.core.Timeline>(null)
  const swipe = useRef<{ x: number; y: number; t: number; cookie: boolean; turned: boolean } | null>(null)
  // plain numbers that GSAP writes and the 3D scene reads when it draws
  const stage = useRef<StageMotion>({ wake: () => {}, presence: slides.map((_, i) => (i ? 0 : 1)), cookie: { x: 0, turn: 0, scale: 1, on: slides[0].slug === COOKIE }, held: false, touch: false, drag: 0 })

  // the poster is complete on its own; 3D arrives once the page is idle
  useEffect(() => whenQuiet(() => {
    root.current?.querySelectorAll<HTMLImageElement>('.hero-product img').forEach((im) => { im.decode().catch(() => {}) }) // ready before the first switch
    if (features.enable3D && !prefersReducedMotion() && hasWebGL()) setWant3D(true)
  }, 250), [])
  useEffect(() => () => { timeline.current?.kill() }, [])

  /**
   * One switch: `from` travels out one side while `to` comes in from the other, so there is always a dessert in view.
   * Only these two ever move. A tap during a switch waits, at most a fraction of a second, until the old dessert has left the stage;
   * the switch hurries to get there, and only the latest choice is played.
   */
  const run = useCallback(function play_(to: number, dir: number) {
    const el = root.current!, from = at.current, D = motion.product, S = stage.current, q = gsap.utils.selector(root)
    const [back, word, product, sprites, info] = parts.map((k) => q<HTMLElement>(`[data-${k}]`))
    timeline.current?.kill(); at.current = to; play('swap'); S.held = S.touch = false
    if (prefersReducedMotion()) {
      slides.forEach((_, i) => { const on = i === to; gsap.set([back[i], word[i], sprites[i], info[i]], { autoAlpha: on ? 1 : 0 }); product[i].toggleAttribute('data-on', on) })
      return
    }
    // far enough for the dessert to clear the edge of the screen, in % of its own width
    const w = product[to].offsetWidth, off = ((el.offsetWidth / w + 1.12) / 2) * 100, outgoing = slides[from].slug === COOKIE, incoming = slides[to].slug === COOKIE
    const leave = { duration: D * 0.46, ease: 'power2.in' }, arrive = { duration: D * 0.64, ease: 'back.out(0.55)' }, enter = D * 0.3
    leaving.current = true
    const tl = gsap.timeline({ onUpdate: () => S.wake() }); timeline.current = tl
    // out
    tl.to(info[from], { opacity: 0, x: -18 * dir, duration: D * 0.18, ease: 'power2.in' }, 0)
      .to(product[from], { xPercent: -off * dir, rotation: -9 * dir, rotationY: 16 * dir, scale: 0.84, ...leave }, 0)
      .to(S.presence, { [from]: 0, duration: D * 0.32, ease: 'power2.in' }, D * 0.07)
      .to(sprites[from], { opacity: 0, scale: 1.18, duration: D * 0.32, ease: 'power2.in' }, D * 0.07)
      .to(word[from], { yPercent: -112 * dir, duration: D * 0.26, ease: 'power3.in' }, D * 0.14)
    // the new light rises over the old one, which stays put underneath
    gsap.set(back[from], { zIndex: 0 }); gsap.set(back[to], { zIndex: 1, autoAlpha: 0 })
    tl.to(back[to], { autoAlpha: 1, duration: D * 0.36, ease: 'sine.inOut' }, D * 0.12)
    // in
    product[to].toggleAttribute('data-on', true)
    gsap.set(product[to], { xPercent: off * dir, rotation: 11 * dir, rotationY: -16 * dir, scale: 0.84 }); gsap.set(word[to], { yPercent: 112 * dir, autoAlpha: 1 })
    gsap.set(sprites[to], { opacity: 0, scale: 1.18, visibility: 'visible' }); gsap.set(info[to], { visibility: 'hidden', opacity: 1, x: 0 })
    tl.to(word[to], { yPercent: 0, duration: D * 0.5, ease: 'expo.out' }, D * 0.3)
      .to(product[to], { xPercent: 0, rotation: 0, rotationY: 0, scale: 1, ...arrive }, enter)
      .to(S.presence, { [to]: 1, duration: D * 0.46, ease: 'back.out(1.1)' }, D * 0.5)
      .to(sprites[to], { opacity: 1, scale: 1, duration: D * 0.46, ease: 'power3.out' }, D * 0.5)
      .set(info[to], { visibility: 'visible' }, D * 0.52)
      .fromTo(info[to].children, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: D * 0.36, stagger: D * 0.04, ease: 'power3.out' }, D * 0.52)
    if (outgoing) tl.to(S.cookie, { x: (-off * dir) / 100, turn: -2.4 * dir, scale: 0.84, ...leave }, 0)
    if (incoming) { Object.assign(S.cookie, { x: (off * dir) / 100, turn: 2.4 * dir, scale: 0.84, on: true }); tl.to(S.cookie, { x: 0, turn: 0, scale: 1, ...arrive }, enter) }
    // the old dessert has gone: clear it away, and answer a newer choice if there is one
    tl.addLabel('clear', D * CLEAR).call(() => {
      leaving.current = false
      gsap.set([back[from], word[from], sprites[from], info[from]], { autoAlpha: 0 }); gsap.set(product[from], { clearProps: 'transform' }); product[from].toggleAttribute('data-on', false)
      if (outgoing) S.cookie.on = false
      if (goal.current !== at.current) play_(goal.current, way.current)
    }, [], D * CLEAR)
  }, [])
  const go = useCallback((target: number, direction?: number) => {
    const next = wrap(target); if (next === goal.current || !root.current) return
    way.current = direction ?? (next > goal.current ? 1 : -1); goal.current = next; setIndex(next)
    if (leaving.current) timeline.current?.timeScale(2.2)
    else if (next !== at.current) run(next, way.current)
  }, [run])

  const cookieHere = () => slides[at.current].slug === COOKIE && goal.current === at.current && live
  const hold = (e: PointerEvent, on: boolean) => { const S = stage.current; if (e.pointerType !== 'mouse' || S.held === (on && cookieHere())) return; S.held = on && cookieHere(); S.wake() }
  const down = (e: PointerEvent) => { swipe.current = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY, t: e.timeStamp, cookie: e.target instanceof Element && !!e.target.closest('.hero-grab') && cookieHere(), turned: false } }
  // a finger that rests on the cookie and drags turns it; a quick flick still changes the dessert
  const move = (e: PointerEvent) => {
    const s = swipe.current, S = stage.current; if (!s?.cookie) return
    if (!s.turned && (e.timeStamp - s.t < FLICK || Math.abs(e.clientX - s.x) < 6)) return
    if (s.turned) { S.drag += (e.clientX - s.x) * 0.011; S.wake() } else { s.turned = true; S.touch = true }
    s.x = e.clientX
  }
  const up = (e: PointerEvent) => {
    const s = swipe.current; swipe.current = null; if (!s) return
    if (s.turned) { stage.current.touch = false; stage.current.wake(); return }
    const dx = e.clientX - s.x, dy = e.clientY - s.y
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) go(goal.current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1)
  }
  const current = slides[index]
  const hidden = (i: number): CSSProperties => (i ? { visibility: 'hidden', opacity: 0 } : {})
  return (
    <section ref={root} className="hero" data-live={live} data-nav-bg={current.background} data-nav-ink={current.ink} style={{ color: current.ink }}
      aria-roledescription="carousel" aria-label="Featured desserts" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { swipe.current = null; stage.current.touch = false; stage.current.wake() }}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(goal.current + 1, 1); if (e.key === 'ArrowLeft') go(goal.current - 1, -1) }}>
      <div className="hero-backs" aria-hidden>{slides.map((s, i) => <div key={s.slug} data-back style={{ '--bg': s.background, '--glow': s.glow, ...hidden(i) } as CSSProperties} />)}</div>
      <div className="hero-word display" aria-hidden>{slides.map((s, i) => <span key={s.slug} data-word style={{ '--w': s.wordSize, '--m': s.wordSizeMobile, color: s.wordColour, ...hidden(i) } as CSSProperties}>{s.word}</span>)}</div>
      <div className="hero-stage" data-stage>
        {slides.map((s, i) => { const picture = pictureFor(s); return (
          <div key={s.slug} className="hero-product" data-product data-on={i ? undefined : ''} data-model={s.slug === COOKIE || undefined} aria-hidden={i !== index} style={{ '--s': s.scale, '--lift': s.lift } as CSSProperties}>
            <div className="body" style={{ top: s.drop && `${s.drop}%` }}><div className="ground" />{picture && <Pic picture={picture} sizes="(max-width: 767px) 82vw, 42vw" eager={i === 0} className={`relative ${s.slug === COOKIE && live ? 'opacity-0 transition-opacity delay-150 duration-300' : ''}`} />}</div>
            {s.slug === COOKIE && live && <div className="hero-grab" style={{ top: `${50 + (s.drop ?? 0) / 2}%` }} onPointerEnter={(e) => hold(e, true)} onPointerMove={(e) => hold(e, true)} onPointerLeave={(e) => hold(e, false)} />}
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
          {slides.map((s, i) => { const picture = s.slug === COOKIE ? thumb : s.product.image; return <button key={s.slug} type="button" aria-pressed={i === index} aria-label={s.product.name} onClick={() => go(i)}>{picture ? <Pic picture={picture} sizes="80px" alt="" eager /> : <span>{s.word}</span>}</button> })}
        </div>
        <div className="hero-steps">
          <button type="button" className="icon-btn" onClick={() => go(goal.current - 1, -1)} aria-label="Previous dessert"><ArrowLeft size={18} strokeWidth={1.6} aria-hidden /></button>
          <span className="label" aria-hidden>{index + 1} / {slides.length}</span>
          <button type="button" className="icon-btn" onClick={() => go(goal.current + 1, 1)} aria-label="Next dessert"><ArrowRight size={18} strokeWidth={1.6} aria-hidden /></button>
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

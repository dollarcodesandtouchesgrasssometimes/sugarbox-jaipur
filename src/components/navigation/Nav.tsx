import { Menu, ShoppingBag, Volume2, VolumeX, X } from 'lucide-react'
import { useEffect, useState, type CSSProperties } from 'react'
import { Link, useLocation } from 'react-router'
import { Modal } from '@/components/ui/Modal'
import { brand } from '@/config/brand'
import { business } from '@/config/business'
import { features } from '@/config/features'
import { countItems, useCart } from '@/services/cart'
import { toggleSound, useSound } from '@/services/sound'
import { setUi, useUi } from '@/services/ui'

const links = [['Home', '/'], ['Menu', '/menu'], ['Our Story', '/#our-story'], ...(features.enableGifting ? [['Gifting', '/gifting']] : []), ['Visit Us', '/#visit']]

export function Logo() {
  return brand.logoUrl ? <span className="logo" style={{ '--logo': `url(${brand.logoUrl})` } as CSSProperties} role="img" aria-label={brand.name} /> : <span className="wordmark">{brand.name}</span>
}

/** Takes its colours from whichever [data-nav-bg] section crosses the bar. The browser reports crossings, so scrolling measures nothing. */
function useNavColours(count: number) {
  const { pathname } = useLocation()
  const [scroll, setScroll] = useState({ hidden: false, top: true })
  useEffect(() => {
    let last = window.scrollY, frame = 0, line: IntersectionObserver | undefined, under: HTMLElement | undefined
    const paint = () => { if (under?.dataset.navBg) setUi({ navBg: under.dataset.navBg, navInk: under.dataset.navInk! }) }
    const observe = () => {
      line?.disconnect()
      // a one pixel strip, 48px from the top
      line = new IntersectionObserver((entries) => { const e = entries.find((x) => x.isIntersecting); if (e) { under = e.target as HTMLElement; paint() } }, { rootMargin: `-48px 0px ${49 - innerHeight}px` })
      document.querySelectorAll('[data-nav-bg]').forEach((s) => line!.observe(s))
    }
    const read = () => { frame = 0; const y = window.scrollY; if (Math.abs(y - last) > 6 || y < 80) { const hidden = y > last && y > 160, top = y < 40; last = y; setScroll((p) => (p.hidden === hidden && p.top === top ? p : { hidden, top })) } }
    const on = () => { frame ||= requestAnimationFrame(read) }
    observe(); read()
    const colour = new MutationObserver(paint), page = new MutationObserver((m) => { if (m.some((x) => [...x.addedNodes].some((n) => n instanceof Element && (n.matches('[data-nav-bg]') || n.querySelector('[data-nav-bg]'))))) observe() }), main = document.getElementById('main')!
    colour.observe(main, { subtree: true, attributes: true, attributeFilter: ['data-nav-bg'] })
    page.observe(main, { childList: true, subtree: true }) // a lazy route or a new menu category has arrived
    window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', observe)
    return () => { line?.disconnect(); colour.disconnect(); page.disconnect(); cancelAnimationFrame(frame); window.removeEventListener('scroll', on); window.removeEventListener('resize', observe) }
  }, [pathname])
  // adding something brings the bag back into view, so there is somewhere for it to land
  const [seen, setSeen] = useState(count)
  if (seen !== count) { setSeen(count); setScroll((p) => ({ ...p, hidden: false })) }
  return scroll
}

export function Nav() {
  const { navBg, navInk, navOpen } = useUi()
  const { pathname, hash } = useLocation()
  const count = countItems(useCart())
  const { hidden, top } = useNavColours(count)
  const sound = useSound()
  const current = (to: string) => (pathname + hash === to ? 'page' : undefined)
  const closeNav = () => setUi({ navOpen: false })
  const Sound = sound ? Volume2 : VolumeX
  return (
    <>
      <header className="nav wrap" data-hidden={hidden} data-solid={!top} style={{ '--nav-bg': navBg, '--nav-ink': navInk } as CSSProperties}>
        <Link to="/" aria-label={`${brand.name}, home`} className="justify-self-start"><Logo /></Link>
        <nav className="nav-links" aria-label="Main">{links.map(([t, to]) => <Link key={to} to={to} aria-current={current(to)}>{t}</Link>)}</nav>
        <div className="flex items-center gap-1 justify-self-end sm:gap-2">
          {features.enableSound && <button type="button" className="icon-btn nav-wide" onClick={toggleSound} aria-pressed={sound} aria-label="Sound"><Sound size={18} strokeWidth={1.6} aria-hidden /></button>}
          <button type="button" className="icon-btn relative" data-bag onClick={() => setUi({ cartOpen: true })} aria-label={`Your Sugar Box, ${count} ${count === 1 ? 'item' : 'items'}`}>
            <ShoppingBag size={19} strokeWidth={1.6} aria-hidden />{count > 0 && <span className="bag-count" aria-hidden>{count}</span>}
          </button>
          <Link to="/menu" className="btn nav-wide ml-2">Order Now</Link>
          <button type="button" className="icon-btn nav-burger -mr-2" onClick={() => setUi({ navOpen: true })} aria-label="Open menu" aria-expanded={navOpen}><Menu size={22} strokeWidth={1.6} aria-hidden /></button>
        </div>
      </header>
      <Modal open={navOpen} onClose={closeNav} label="Menu" className="modal-drawer !w-full">
        <div className="mnav flex h-full flex-col overflow-y-auto px-[var(--gutter)] pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between"><Logo /><button type="button" className="icon-btn -mr-2" onClick={closeNav} aria-label="Close menu"><X size={26} aria-hidden /></button></div>
          <nav className="my-auto py-6" aria-label="Main, mobile">{links.map(([t, to]) => <Link key={to} to={to} className="big" onClick={closeNav} aria-current={current(to)}>{t}</Link>)}</nav>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <a className="link" href={business.phone.href}>{business.phone.display}</a>
            {features.enableSound && <button type="button" className="link gap-2 no-underline" onClick={toggleSound} aria-pressed={sound}><Sound size={18} aria-hidden /> Sound {sound ? 'on' : 'off'}</button>}
          </div>
        </div>
      </Modal>
    </>
  )
}

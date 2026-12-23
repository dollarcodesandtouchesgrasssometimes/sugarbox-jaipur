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

/** Takes its colours from whichever [data-nav-bg] section sits under it. */
function useNavColours(count: number) {
  const { pathname } = useLocation()
  const [scroll, setScroll] = useState({ hidden: false, top: true })
  useEffect(() => {
    let last = window.scrollY, frame = 0
    const read = () => {
      frame = 0
      const y = window.scrollY
      for (const s of document.querySelectorAll<HTMLElement>('[data-nav-bg]')) {
        const r = s.getBoundingClientRect()
        if (r.top <= 48 && r.bottom > 48) { setUi({ navBg: s.dataset.navBg, navInk: s.dataset.navInk }); break }
      }
      if (Math.abs(y - last) > 6 || y < 80) { const down = y > last && y > 160; last = y; setScroll((p) => (p.hidden === down && p.top === y < 40 ? p : { hidden: down, top: y < 40 })) }
    }
    const on = () => { frame ||= requestAnimationFrame(read) }
    read()
    const watch = new MutationObserver(on)
    watch.observe(document.getElementById('main')!, { subtree: true, attributes: true, attributeFilter: ['data-nav-bg'], childList: true })
    window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on)
    return () => { watch.disconnect(); cancelAnimationFrame(frame); window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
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
          {features.enableSound && <button type="button" className="icon-btn nav-wide" onClick={toggleSound} aria-pressed={sound} aria-label="Sound"><Sound size={20} aria-hidden /></button>}
          <button type="button" className="icon-btn relative" data-bag onClick={() => setUi({ cartOpen: true })} aria-label={`Your Sugar Box, ${count} ${count === 1 ? 'item' : 'items'}`}>
            <ShoppingBag size={21} aria-hidden />{count > 0 && <span className="bag-count" aria-hidden>{count}</span>}
          </button>
          <Link to="/menu" className="btn nav-wide ml-2">Order Now</Link>
          <button type="button" className="icon-btn nav-burger -mr-2" onClick={() => setUi({ navOpen: true })} aria-label="Open menu" aria-expanded={navOpen}><Menu size={24} aria-hidden /></button>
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

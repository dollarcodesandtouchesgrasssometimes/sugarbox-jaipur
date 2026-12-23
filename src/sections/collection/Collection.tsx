import { useRef } from 'react'
import { Link } from 'react-router'
import { AddButton } from '@/components/product/AddButton'
import { Tile } from '@/components/product/Tile'
import { productBySlug } from '@/data/products'
import { gsap, ScrollTrigger, useGsap } from '@/hooks/useGsap'
import { useProductParam } from '@/hooks/useProductParam'
import { priceLabel, priceOf } from '@/utils/price'

const picks = ['nutella-cookie-lava-bomb', 'kinder-triple-chocolate-brownie', 'biscoff-baked-cheesecake', 'kunafa-brownie', 'nutella-bombolini', 'nutella-rocher-brownie-tub'].flatMap((s) => productBySlug.get(s) ?? [])

export function Collection() {
  const ref = useRef<HTMLElement>(null)
  const { open } = useProductParam()
  // each row arrives once, then stays put while the page scrolls
  useGsap(ref, () => {
    gsap.set('.pick', { autoAlpha: 0, y: 26 })
    ScrollTrigger.batch('.pick', { start: 'top 88%', once: true, onEnter: (row) => gsap.to(row, { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.07, ease: 'power3.out', clearProps: 'transform' }) })
  })
  return (
    <section ref={ref} id="favourites" className="collection wrap" data-nav-bg="#fff5e6" data-nav-ink="#51080d">
      <div className="collection-head">
        <h2>Meet the favourites.</h2>
        <Link to="/menu" className="link">View full menu</Link>
      </div>
      <ul className="picks">
        {picks.map((p) => (
          <li key={p.slug} className="pick" data-product>
            <button type="button" className="tile-button" onClick={() => open(p.slug)} aria-label={`More about ${p.name}`}><Tile product={p} sizes="(max-width: 767px) 44vw, (max-width: 1023px) 42vw, 27vw" /></button>
            <h3>{p.name}</h3>
            <p>{p.description}</p>
            <div className="pick-buy"><span className="price">{priceLabel(priceOf(p))}</span><AddButton product={p} /></div>
          </li>
        ))}
      </ul>
    </section>
  )
}

import { useRef, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { AddButton } from '@/components/product/AddButton'
import { Pic } from '@/components/ui/Pic'
import { productBySlug } from '@/data/products'
import { gsap, useGsap } from '@/hooks/useGsap'
import { useProductParam } from '@/hooks/useProductParam'
import { priceLabel, priceOf } from '@/utils/price'

/** place = grid area class, drift = how far the picture travels while scrolling (px) */
const picks = [
  { slug: 'nutella-cookie-lava-bomb', place: 'a', drift: 28, sizes: '(max-width: 767px) 92vw, 50vw' },
  { slug: 'kinder-triple-chocolate-brownie', place: 'b', drift: 0, sizes: '(max-width: 767px) 78vw, 36vw' },
  { slug: 'biscoff-baked-cheesecake', place: 'c', drift: 24, sizes: '(max-width: 767px) 80vw, 42vw' },
  { slug: 'kunafa-brownie', place: 'd', drift: 0, sizes: '(max-width: 767px) 60vw, 26vw' },
  { slug: 'nutella-bombolini', place: 'e', drift: 24, sizes: '(max-width: 767px) 78vw, 42vw' },
  { slug: 'nutella-rocher-brownie-tub', place: 'f', drift: 28, sizes: '(max-width: 767px) 80vw, 42vw' },
].flatMap((p) => { const product = productBySlug.get(p.slug); return product ? [{ ...p, product }] : [] })

export function Collection() {
  const ref = useRef<HTMLElement>(null)
  const { open } = useProductParam()
  useGsap(ref, () => {
    if (innerWidth < 768) return
    gsap.utils.toArray<HTMLElement>('[data-drift]').forEach((el) => gsap.fromTo(el, { y: Number(el.dataset.drift) }, { y: -Number(el.dataset.drift), ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 } }))
  })
  return (
    <section ref={ref} id="favourites" className="collection" data-nav-bg="#fff5e6" data-nav-ink="#51080d">
      <div className="wrap grid-frame collection-grid">
        <h2>Meet the favourites.</h2>
        {picks.map(({ product: p, place, drift, sizes }) => (
          <article key={p.slug} className={`pick pick-${place}`} data-product style={{ '--tint': p.backgroundColour } as CSSProperties}>
            <button type="button" className="pick-picture" onClick={() => open(p.slug)} aria-label={`More about ${p.name}`}>
              <span data-drift={drift || undefined}>{p.image ? <Pic picture={p.image} sizes={sizes} alt="" /> : <span className="pick-word">{p.name}</span>}</span>
            </button>
            <div className="pick-text">
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <div className="pick-buy"><AddButton product={p} /><span className="price">{priceLabel(priceOf(p))}</span></div>
            </div>
          </article>
        ))}
        <Link to="/menu" className="link collection-more">See the whole menu</Link>
      </div>
    </section>
  )
}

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
  { slug: 'nutella-cookie-lava-bomb', place: 'a', drift: 90, sizes: '(max-width: 767px) 92vw, 56vw' },
  { slug: 'kinder-triple-chocolate-brownie', place: 'b', drift: -50, sizes: '(max-width: 767px) 80vw, 32vw' },
  { slug: 'biscoff-baked-cheesecake', place: 'c', drift: 60, sizes: '(max-width: 767px) 88vw, 40vw' },
  { slug: 'kunafa-brownie', place: 'd', drift: -70, sizes: '(max-width: 767px) 60vw, 26vw' },
  { slug: 'nutella-bombolini', place: 'e', drift: 70, sizes: '(max-width: 767px) 74vw, 36vw' },
  { slug: 'nutella-rocher-brownie-tub', place: 'f', drift: -40, sizes: '(max-width: 767px) 74vw, 34vw' },
].flatMap((p) => { const product = productBySlug.get(p.slug); return product ? [{ ...p, product }] : [] })

export function Collection() {
  const ref = useRef<HTMLElement>(null)
  const { open } = useProductParam()
  useGsap(ref, () => {
    gsap.utils.toArray<HTMLElement>('[data-drift]').forEach((el) => gsap.fromTo(el, { y: Number(el.dataset.drift) * (innerWidth < 768 ? 0.2 : 0.5) }, { y: -Number(el.dataset.drift) * (innerWidth < 768 ? 0.2 : 0.5), ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 } }))
  })
  return (
    <section ref={ref} id="favourites" className="collection" data-nav-bg="#fff5e6" data-nav-ink="#51080d">
      <div className="wrap collection-grid">
        <h2 className="collection-title">Meet the favourites.</h2>
        {picks.map(({ product: p, place, drift, sizes }) => (
          <article key={p.slug} className={`pick pick-${place}`} data-product style={{ '--tint': p.backgroundColour } as CSSProperties}>
            <button type="button" className="pick-picture" onClick={() => open(p.slug)} aria-label={`More about ${p.name}`}>
              <span data-drift={drift}>{p.image ? <Pic picture={p.image} sizes={sizes} alt="" /> : <span className="pick-word">{p.name}</span>}</span>
            </button>
            <div className="pick-text">
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2"><AddButton product={p} /><span className="text-lead tabular-nums">{priceLabel(priceOf(p))}</span></div>
            </div>
          </article>
        ))}
        <Link to="/menu" className="link collection-more text-lead">See the whole menu</Link>
      </div>
    </section>
  )
}

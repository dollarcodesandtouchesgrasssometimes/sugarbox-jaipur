import { useState } from 'react'
import { Link } from 'react-router'
import { Pic } from '@/components/ui/Pic'
import { categories } from '@/data/categories'
import { productBySlug, products } from '@/data/products'

export function Craving() {
  const [active, setActive] = useState(0)
  const c = categories[active]
  return (
    <section className="craving" data-nav-bg={c.background} data-nav-ink={c.ink} style={{ backgroundColor: c.background, color: c.ink }}>
      <div className="wrap grid-frame">
        <h2 className="display">What’s your craving?</h2>
        <ul>
          {categories.map((k, i) => { const picture = productBySlug.get(k.heroSlug)?.image; return (
            <li key={k.id}>
              <Link to={`/menu?category=${k.id}`} data-active={i === active} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setActive(i) }} onFocus={() => setActive(i)}>
                <span className="craving-word">{k.name}</span>
                {picture && <span className="craving-thumb" aria-hidden><Pic picture={picture} sizes="110px" alt="" /></span>}
              </Link>
            </li>
          ) })}
        </ul>
        <div className="craving-stage" aria-hidden>
          {categories.map((k, i) => { const picture = productBySlug.get(k.heroSlug)?.image; return picture && <div key={k.id} data-active={i === active}><Pic picture={picture} sizes="38vw" alt="" /></div> })}
          <p>{c.line} {products.filter((p) => p.category === c.id).length} to choose from.</p>
        </div>
      </div>
    </section>
  )
}

import { Search, X } from 'lucide-react'
import { useRef, useState, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router'
import { AddButton } from '@/components/product/AddButton'
import { Pic } from '@/components/ui/Pic'
import { Stepper } from '@/components/ui/Stepper'
import { categories } from '@/data/categories'
import { products } from '@/data/products'
import { useProductParam } from '@/hooks/useProductParam'
import { cart, useCart } from '@/services/cart'
import type { Product } from '@/types'
import { prefersReducedMotion } from '@/utils/env'
import { priceLabel, priceOf } from '@/utils/price'
import { findProducts } from '@/utils/search'

export default function Menu() {
  const [params, setParams] = useSearchParams()
  const list = useRef<HTMLDivElement>(null), field = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const category = categories.find((c) => c.id === params.get('category'))
  const pick = (id?: string) => {
    setQuery('')
    setParams((p) => { if (id) p.set('category', id); else p.delete('category'); return p }, { preventScrollReset: true })
    requestAnimationFrame(() => list.current?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' }))
  }
  const found = query.trim() ? findProducts(products, query, (id) => categories.find((c) => c.id === id)?.name ?? '') : null
  const indicative = products.some((p) => priceOf(p)?.indicative)
  return (
    <div className="menu">
      <header className="menu-head" data-nav-bg="#780b12" data-nav-ink="#fff5e6">
        <h1>The menu</h1>
        <div className="menu-intro">
          <p className="text-lead">Every item is 100% eggless.{indicative && ' Prices are indicative, taken from delivery apps. The café confirms the final amount.'}</p>
          <div className="menu-search" role="search">
            <Search size={20} aria-hidden />
            <input ref={field} type="search" className="field" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search for a craving" aria-label="Search the menu" />
            {query && <button type="button" className="icon-btn" onClick={() => { setQuery(''); field.current?.focus() }} aria-label="Clear search"><X size={18} aria-hidden /></button>}
          </div>
        </div>
      </header>
      <div ref={list} className="scroll-mt-0">
        {found ? (
          <section className="menu-results" data-nav-bg="#fff5e6" data-nav-ink="#51080d" aria-label="Search results">
            <p aria-live="polite" className="wrap text-lead">{found.length === 0 ? '' : `${found.length} ${found.length === 1 ? 'match' : 'matches'} for “${query.trim()}”`}</p>
            {found.length ? <ul className="wrap menu-grid">{found.map((p) => <Item key={p.slug} product={p} />)}</ul> : (
              <div className="wrap menu-empty"><h2 className="text-display">Nothing called “{query.trim()}”.</h2><p className="mt-4 text-lead">Try Nutella, Biscoff or strawberry, or look through everything.</p><button type="button" className="btn mt-7" onClick={() => setQuery('')}>Show the whole menu</button></div>
            )}
          </section>
        ) : (category ? [category] : categories).map((c) => {
          const items = products.filter((p) => p.category === c.id).sort((a, b) => Number(b.featured) - Number(a.featured) || a.displayOrder - b.displayOrder)
          return (
            <section key={c.id} className="menu-stage" data-nav-bg={c.background} data-nav-ink={c.ink} data-dark={c.ink === '#fff5e6'} style={{ background: c.background, color: c.ink } as CSSProperties} aria-labelledby={`cat-${c.id}`}>
              <h2 id={`cat-${c.id}`} className="menu-word">{c.word}</h2>
              <p className="wrap menu-line">{c.line}</p>
              <ul className="wrap menu-grid" data-count={items.length}>{items.map((p, i) => <Item key={p.slug} product={p} lead={items.length === 2 || (i === 0 && items.length !== 4)} dark={c.ink === '#fff5e6'} />)}</ul>
            </section>
          )
        })}
      </div>
      <nav className="menu-dock" aria-label="Menu categories">
        <div>
          <button type="button" aria-pressed={!category && !found} onClick={() => pick()}>All</button>
          {categories.map((c) => <button key={c.id} type="button" aria-pressed={!found && category?.id === c.id} onClick={() => pick(c.id)}>{c.name}</button>)}
          <button type="button" aria-label="Search" onClick={() => { field.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' }) }}><Search size={18} aria-hidden /></button>
        </div>
      </nav>
    </div>
  )
}

function Item({ product: p, lead, dark }: { product: Product; lead?: boolean; dark?: boolean }) {
  const { open } = useProductParam()
  const quantity = useCart().lines.find((l) => l.slug === p.slug)?.quantity ?? 0
  const action = useRef<HTMLDivElement>(null)
  const price = priceOf(p)
  return (
    <li className="item" data-product data-lead={lead}>
      <button type="button" className="item-picture" onClick={() => open(p.slug)} aria-label={`More about ${p.name}`}>
        {p.image ? <Pic picture={p.image} sizes={lead ? '(max-width: 767px) 92vw, 46vw' : '(max-width: 767px) 46vw, 24vw'} alt="" /> : <span className="item-word">{p.name}</span>}
      </button>
      <div className="item-text">
        <h3>{p.name}</h3>
        <p className="item-line">{p.description}</p>
        {(p.featured || p.seasonal) && <p className="item-flag">{p.featured ? 'A favourite' : 'While strawberries last'}</p>}
        <div className="item-buy" ref={action} onClick={() => requestAnimationFrame(() => { if (action.current && !action.current.contains(document.activeElement)) action.current.querySelector<HTMLElement>('button:last-of-type')?.focus({ preventScroll: true }) })}>
          <span className="tabular-nums">{priceLabel(price)}</span>
          {quantity > 0 ? <Stepper value={quantity} onChange={(n) => cart.setQuantity(p.slug, n)} label={p.name} /> : <AddButton product={p} label="Add" className={dark ? 'btn-cream' : ''} />}
        </div>
      </div>
    </li>
  )
}

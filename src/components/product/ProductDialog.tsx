import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Pic } from '@/components/ui/Pic'
import { Stepper } from '@/components/ui/Stepper'
import { features } from '@/config/features'
import { categories } from '@/data/categories'
import { productBySlug } from '@/data/products'
import { useProductParam } from '@/hooks/useProductParam'
import type { Product } from '@/types'
import { inkOn } from '@/utils/colour'
import { priceLabel, priceOf } from '@/utils/price'
import { AddButton } from './AddButton'

export function ProductDialog() {
  const { slug, close } = useProductParam()
  const product = slug ? productBySlug.get(slug) : undefined
  // keep the last product on screen while the dialog animates away
  const [shown, setShown] = useState<Product>()
  useEffect(() => { if (product) setShown(product) }, [product])
  const p = product ?? shown
  return <Modal open={!!product} onClose={close} label={p?.name ?? 'Product'} className="pd">{p && <Details key={p.slug} product={p} onClose={close} />}</Modal>
}

function Details({ product: p, onClose }: { product: Product; onClose: () => void }) {
  const [view, setView] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const stage = useRef<HTMLDivElement>(null)
  const price = priceOf(p)
  const picture = p.gallery[view]
  const isScene = view > 0
  return (
    <>
      <div ref={stage} className="pd-stage" style={{ background: p.backgroundColour, color: inkOn(p.backgroundColour) }}>
        {picture ? <Pic key={view} picture={picture} sizes="(max-width: 767px) 100vw, 36rem" className={isScene ? 'scene' : 'cut'} eager /> : <span className="font-poster text-7xl p-6 text-center leading-[0.85]">{p.name}</span>}
        {p.gallery.length > 1 && (
          <div className="absolute bottom-4 left-4 flex gap-1 rounded-full bg-cherry/70 p-1 text-sm font-medium text-vanilla">
            {['The dessert', 'The photo'].map((t, i) => <button key={t} type="button" aria-pressed={view === i} onClick={() => setView(i)} className={`min-h-9 rounded-full px-4 ${view === i ? 'bg-vanilla text-burgundy' : ''}`}>{t}</button>)}
          </div>
        )}
      </div>
      <div className="pd-body">
        <button type="button" className="icon-btn -mr-2 -mt-2 self-end max-md:absolute max-md:right-4 max-md:top-4 max-md:mr-0 max-md:mt-0 max-md:bg-cherry/70 max-md:text-vanilla" onClick={onClose} aria-label="Close"><X size={22} aria-hidden /></button>
        <h2 className="text-title mt-auto">{p.name}</h2>
        <p className="mt-4 text-lead leading-normal">{p.description}</p>
        <p className="mt-4 opacity-80">100% eggless. In {categories.find((c) => c.id === p.category)?.name.toLowerCase()}{p.seasonal ? ', while strawberries are in season' : ''}.</p>
        <p className="mt-6 font-editorial text-3xl">{priceLabel(price)}</p>
        {price?.indicative && <p className="mt-1 text-sm opacity-75">Indicative, from a delivery app. The café confirms the final price.</p>}
        <div className="mt-7 mb-auto flex flex-wrap items-center gap-3">
          {p.available && <Stepper value={quantity} min={1} onChange={setQuantity} label={p.name} />}
          <AddButton product={p} quantity={quantity} picture={() => stage.current} className="flex-1" />
        </div>
        {features.demoMode && p.gallery.some((g) => g.origin === 'listing') && <p className="mt-6 text-sm opacity-70">Photo from the café’s own delivery listing, shown for this demo.</p>}
      </div>
    </>
  )
}

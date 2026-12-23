import { X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { MessagePreview } from '@/components/ui/MessagePreview'
import { Modal } from '@/components/ui/Modal'
import { Pic } from '@/components/ui/Pic'
import { Stepper } from '@/components/ui/Stepper'
import { business } from '@/config/business'
import { features } from '@/config/features'
import { productBySlug } from '@/data/products'
import { cart, useCart } from '@/services/cart'
import { play } from '@/services/sound'
import { setUi, useUi } from '@/services/ui'
import { orderMessage, whatsAppUrl } from '@/services/whatsapp'
import { priceLabel, priceOf, rupees } from '@/utils/price'

export function CartDrawer() {
  const { cartOpen } = useUi()
  const state = useCart()
  const [preview, setPreview] = useState(false)
  const close = () => setUi({ cartOpen: false })
  const lines = state.lines.flatMap((l) => { const p = productBySlug.get(l.slug); return p ? [{ ...l, p, price: priceOf(p) }] : [] })
  const priced = lines.length > 0 && lines.every((l) => l.price)
  const subtotal = lines.reduce((n, l) => n + (l.price?.amount ?? 0) * l.quantity, 0)
  const indicative = lines.some((l) => l.price?.indicative)
  const text = orderMessage(state.lines, (s) => productBySlug.get(s)?.name ?? s, state.notes)
  return (
    <>
      <Modal open={cartOpen} onClose={close} label="Your Sugar Box" className="modal-drawer">
        <div className="cart">
          <header className="flex items-center justify-between px-6 pt-[max(1.25rem,env(safe-area-inset-top))] pb-4">
            <h2 className="text-title">Your Sugar Box</h2>
            <button type="button" className="icon-btn -mr-2" onClick={close} aria-label="Close your box"><X size={22} aria-hidden /></button>
          </header>
          {lines.length === 0 ? (
            <div className="grid content-center justify-items-start gap-5 px-6 pb-20">
              <p className="font-editorial text-title font-medium leading-tight">It’s empty in here.</p>
              <p>A box this size has room for a brownie, at the very least.</p>
              <Link className="btn" to="/menu" onClick={close}>Choose something sweet</Link>
            </div>
          ) : (
            <>
              <div className="cart-lines px-6">
                <ul>
                  {lines.map(({ p, quantity, price }) => (
                    <li key={p.slug} className="grid grid-cols-[5.5rem_1fr] gap-4 border-b border-chocolate/15 py-4">
                      <div className="grid place-items-center">{p.image && <Pic picture={p.image} sizes="88px" className="max-h-20 object-contain" alt="" />}</div>
                      <div>
                        <div className="flex justify-between gap-3"><h3 className="text-xl leading-snug">{p.name}</h3><span className="price">{price ? rupees(price.amount * quantity) : priceLabel(price)}</span></div>
                        <div className="mt-2 flex items-center justify-between">
                          <Stepper value={quantity} onChange={(n) => cart.setQuantity(p.slug, n)} label={p.name} />
                          <button type="button" className="link text-sm" onClick={() => cart.setQuantity(p.slug, 0)} aria-label={`Remove ${p.name}`}>Remove</button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <label className="my-5 block"><span className="label mb-2 block">Anything we should know?</span>
                  <textarea className="field" rows={2} maxLength={500} value={state.notes} onChange={(e) => cart.setNotes(e.target.value)} placeholder="A name for the box, less ice, a pickup time" /></label>
              </div>
              <footer className="border-t border-chocolate/15 px-6 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                {priced && <p className="ui flex items-baseline justify-between"><span>{indicative ? 'Indicative subtotal' : 'Subtotal'}</span><strong className="price text-2xl" data-testid="subtotal">{rupees(subtotal)}</strong></p>}
                {indicative && <p className="text-sm">Based on delivery-app prices. The café confirms the final amount.</p>}
                {features.allowWhatsAppOrders && (features.whatsAppPreview
                  ? <button type="button" className="btn mt-4 w-full" onClick={() => { play('box'); setPreview(true) }}>Continue on WhatsApp</button>
                  : <a className="btn mt-4 w-full" href={whatsAppUrl(business.whatsappNumber, text)} target="_blank" rel="noopener noreferrer">Continue on WhatsApp</a>)}
                <p className="mt-3 text-sm">Prefer delivery? Order on <a className="font-interface font-semibold underline underline-offset-4" href={business.links.swiggy} target="_blank" rel="noopener noreferrer">Swiggy</a> or <a className="font-interface font-semibold underline underline-offset-4" href={business.links.zomato} target="_blank" rel="noopener noreferrer">Zomato</a>. You’ll choose your items again there.</p>
                <button type="button" className="link mt-1 text-sm" onClick={close}>Keep exploring</button>
              </footer>
            </>
          )}
        </div>
      </Modal>
      <MessagePreview text={text} open={preview} onClose={() => setPreview(false)} />
    </>
  )
}

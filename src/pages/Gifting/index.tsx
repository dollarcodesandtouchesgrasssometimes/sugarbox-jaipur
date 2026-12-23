import { useRef, useState, type FormEvent } from 'react'
import { GiftBox } from '@/components/three/GiftBox'
import { MessagePreview } from '@/components/ui/MessagePreview'
import { Pic } from '@/components/ui/Pic'
import { productBySlug, products } from '@/data/products'
import { play } from '@/services/sound'
import { giftMessage } from '@/services/whatsapp'
import type { GiftEnquiry } from '@/types'

const occasions = ['Birthday', 'Anniversary', 'Thank you', 'Festival', 'Office treat', 'Just because']
const empty: GiftEnquiry = { occasion: '', desserts: [], boxes: '', budget: '', date: '', message: '', notes: '' }
const steps = ['Who’s it for?', 'What goes in?', 'How much, and when?', 'Say something sweet']
const nameOf = (slug: string) => productBySlug.get(slug)?.name ?? slug
const choices = products.filter((p) => p.available && p.category !== 'beverages')
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())
const readable = (d: string) => (d ? new Date(d + 'T12:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '')

/** Four short questions. Answers stay in this page and leave only if the visitor sends the WhatsApp message. */
export default function Gifting() {
  const [g, setG] = useState(empty)
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const set = (patch: Partial<GiftEnquiry>) => { setG((p) => ({ ...p, ...patch })); setError('') }
  const move = (n: number) => { setStep(n); setError(''); play('box'); requestAnimationFrame(() => title.current?.focus({ preventScroll: true })) }
  const next = (e: FormEvent) => {
    e.preventDefault()
    if (step === 0 && !g.occasion.trim()) return setError('Choose an occasion, or type your own.')
    if (step === 1 && !g.desserts.length) return setError('Pick at least one dessert to start with.')
    if (step === 2 && g.date && g.date < today()) return setError('That date has passed. Choose today or later.')
    if (step < 3) move(step + 1); else setPreview(true)
  }
  const toggle = (slug: string) => set({ desserts: g.desserts.includes(slug) ? g.desserts.filter((s) => s !== slug) : [...g.desserts, slug] })
  return (
    <section className="concierge" data-nav-bg="#d98f91" data-nav-ink="#260609">
      <div className="concierge-side">
        <h1>Make someone’s day a little sweeter.</h1>
        <div className="concierge-box">
          <GiftBox open={step > 0} />
          <div className="tag" aria-hidden>
            <span className="tag-hole" />
            <p className="tag-title">{g.occasion || 'For someone'}</p>
            <p>{g.message || 'Your message goes here'}</p>
          </div>
        </div>
        <p className="gift-note">Packaging concept by Emerald Media</p>
      </div>
      <form className="concierge-form" onSubmit={next} noValidate>
        <ol className="concierge-steps" aria-label="Progress">{steps.map((s, i) => <li key={s} data-done={i <= step} aria-current={i === step ? 'step' : undefined}><span className="sr-only">{s}</span></li>)}</ol>
        <h2 ref={title} tabIndex={-1} className="text-title outline-none">{steps[step]}</h2>
        <div className="concierge-fields" key={step}>
          {step === 0 && <>
            <div className="chips" role="group" aria-label="Occasion">{occasions.map((o) => <button key={o} type="button" aria-pressed={g.occasion === o} onClick={() => set({ occasion: g.occasion === o ? '' : o })}>{o}</button>)}</div>
            <label className="mt-6 block"><span className="label">Something else</span><input className="field" value={occasions.includes(g.occasion) ? '' : g.occasion} maxLength={60} onChange={(e) => set({ occasion: e.target.value })} placeholder="A housewarming" /></label>
          </>}
          {step === 1 && <ul className="treats">{choices.map((p) => <li key={p.slug}><button type="button" aria-pressed={g.desserts.includes(p.slug)} onClick={() => toggle(p.slug)}>{p.image && <Pic picture={p.image} sizes="130px" alt="" />}<span>{p.name}</span></button></li>)}</ul>}
          {step === 2 && <div className="grid gap-5">
            <label><span className="label">Roughly how many boxes?</span><input className="field" inputMode="numeric" value={g.boxes} maxLength={20} onChange={(e) => set({ boxes: e.target.value })} placeholder="12" /></label>
            <label><span className="label">Budget, if you have one</span><input className="field" value={g.budget} maxLength={40} onChange={(e) => set({ budget: e.target.value })} placeholder="Around ₹500 a box" /></label>
            <label><span className="label">When do you need it?</span><input className="field" type="date" min={today()} value={g.date} onChange={(e) => set({ date: e.target.value })} /></label>
          </div>}
          {step === 3 && <div className="grid gap-5">
            <label><span className="label">Message for the box</span><textarea className="field" rows={3} maxLength={160} value={g.message} onChange={(e) => set({ message: e.target.value })} placeholder="Happy birthday. Share if you must." /></label>
            <label><span className="label">Anything else the café should know?</span><textarea className="field" rows={2} maxLength={400} value={g.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="Pickup or delivery area, names, colours" /></label>
          </div>}
        </div>
        <p role="alert" className="min-h-7 font-semibold text-burgundy">{error}</p>
        <div className="flex items-center justify-between gap-4">
          {step > 0 ? <button type="button" className="link" onClick={() => move(step - 1)}>Back</button> : <span className="text-sm">Four short questions</span>}
          <button type="submit" className="btn">{step < 3 ? 'Next' : 'See my message'}</button>
        </div>
        <p className="mt-6 text-sm opacity-80">Your answers stay on this device until you choose to send them on WhatsApp. The café confirms availability and price.</p>
      </form>
      <MessagePreview text={giftMessage({ ...g, date: readable(g.date) }, nameOf)} open={preview} onClose={() => setPreview(false)} />
    </section>
  )
}

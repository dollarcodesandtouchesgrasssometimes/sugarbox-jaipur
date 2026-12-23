import { useState } from 'react'
import { Link } from 'react-router'
import { GiftBox } from '@/components/three/GiftBox'
import { brand } from '@/config/brand'
import { play } from '@/services/sound'

export function GiftTeaser() {
  const [open, setOpen] = useState(false)
  return (
    <section className="gift wrap grid-frame" data-nav-bg="#d98f91" data-nav-ink="#260609">
      <div className="gift-text">
        <h2>{brand.statement}</h2>
        <p>Tell us the occasion and what they love. The café will put a box together with you on WhatsApp.</p>
        <Link className="btn" to="/gifting">Build a Gift Box</Link>
      </div>
      <div className="gift-stage">
        <button type="button" className="gift-open" onClick={() => { setOpen(!open); play('box') }} aria-pressed={open} aria-label={open ? 'Close the gift box' : 'Open the gift box'}><GiftBox open={open} /><span className="btn btn-line" aria-hidden>{open ? 'Close the lid' : 'Lift the lid'}</span></button>
        <p className="gift-note">Packaging concept by Emerald Media</p>
      </div>
    </section>
  )
}

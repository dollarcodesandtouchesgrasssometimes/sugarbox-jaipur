import { useRef } from 'react'
import { business } from '@/config/business'
import { useNear } from '@/hooks/useNear'
import { clock, openState } from '@/utils/hours'

export function Visit() {
  const ref = useRef<HTMLElement>(null)
  const { near } = useNear(ref)
  const { address: a, coordinates: c, links, hours } = business
  const now = openState(hours)
  const ext = { target: '_blank', rel: 'noopener noreferrer', className: 'link' }
  return (
    <section ref={ref} id="visit" className="visit" data-nav-bg="#fffbf5" data-nav-ink="#51080d">
      <div className="visit-text">
        <h2 className="text-display">Come by.<br />Leave with a box.</h2>
        <address className="mt-8 max-w-[30ch] text-lead not-italic leading-snug">{a.street}, {a.area}, {a.city}, {a.region} {a.postcode}, India</address>
        <dl className="visit-hours">
          {hours.map((h) => <div key={h.label}><dt>{h.label}</dt><dd>{clock(h.open)} to {clock(h.close)}</dd></div>)}
        </dl>
        <p className="font-semibold">{now.open ? `Open now, until ${clock(now.until!)}` : now.opens ? `Closed now, opens at ${clock(now.opens)}` : 'Closed for today'}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a className="btn" href={business.google.mapsUrl} target="_blank" rel="noopener noreferrer">Get directions</a>
          <a className="btn btn-line" href={business.phone.href}>Call {business.phone.display}</a>
        </div>
        <div className="mt-6 flex flex-wrap gap-x-6"><a href={`https://wa.me/${business.whatsappNumber}`} {...ext}>WhatsApp</a><a href={links.instagram} {...ext}>Instagram</a><a href={links.swiggy} {...ext}>Swiggy</a><a href={links.zomato} {...ext}>Zomato</a></div>
      </div>
      <div className="visit-map">{near && <iframe title="Map showing The Sugar Box in Vidyadhar Nagar" src={`https://www.google.com/maps?q=${c.lat},${c.lng}&z=16&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}</div>
    </section>
  )
}

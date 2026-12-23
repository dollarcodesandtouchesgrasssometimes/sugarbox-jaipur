import { Link } from 'react-router'
import { brand } from '@/config/brand'
import { business } from '@/config/business'
import { features } from '@/config/features'

export function Footer() {
  const a = business.address
  const ext = { target: '_blank', rel: 'noopener noreferrer' }
  return (
    <footer className="footer" data-nav-bg="#780b12" data-nav-ink="#fff5e6">
      <div className="wrap grid gap-10 pt-[calc(var(--section)*0.7)] pb-16 max-md:grid-cols-2 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <p className="font-editorial text-title max-w-[9em] leading-[1.05] max-md:col-span-2">{brand.tagline}</p>
        <nav className="grid content-start justify-items-start" aria-label="Footer">
          <Link className="link no-underline" to="/menu">Menu</Link>{features.enableGifting && <Link className="link no-underline" to="/gifting">Gifting</Link>}<Link className="link no-underline" to="/#our-story">Our Story</Link><Link className="link no-underline" to="/#visit">Visit Us</Link>
        </nav>
        <div className="grid content-start justify-items-start">
          <a className="link no-underline" href={business.links.instagram} {...ext}>Instagram</a><a className="link no-underline" href={business.links.swiggy} {...ext}>Swiggy</a><a className="link no-underline" href={business.links.zomato} {...ext}>Zomato</a><a className="link no-underline" href={business.phone.href}>{business.phone.display}</a>
        </div>
        <address className="not-italic leading-relaxed max-md:col-span-2">{a.street}, {a.area}, {a.city} {a.postcode}</address>
      </div>
      <div className="wrap flex flex-wrap justify-between gap-x-8 gap-y-1 pb-6 text-sm">
        <span>© {new Date().getFullYear()} {brand.name}. FSSAI licence {business.fssai}.</span>
        <span>{features.demoMode ? 'Private design proposal by Emerald Media. Not yet approved by or affiliated with the café.' : 'Website by Emerald Media.'}</span>
      </div>
      <div className="footer-word" aria-hidden>THE SUGAR BOX</div>
    </footer>
  )
}

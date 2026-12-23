import { Link } from 'react-router'
import { brand } from '@/config/brand'
import { business } from '@/config/business'
import { features } from '@/config/features'

export function Footer() {
  const a = business.address
  const ext = { target: '_blank', rel: 'noopener noreferrer' }
  return (
    <footer className="footer" data-nav-bg="#5c080e" data-nav-ink="#fff5e6">
      <div className="wrap grid-frame footer-top">
        <p className="footer-line">{brand.tagline}</p>
        <nav aria-label="Footer">
          <Link className="link" to="/menu">Menu</Link>{features.enableGifting && <Link className="link" to="/gifting">Gifting</Link>}<Link className="link" to="/#our-story">Our Story</Link><Link className="link" to="/#visit">Visit Us</Link>
        </nav>
        <div className="footer-links">
          <a className="link" href={business.links.instagram} {...ext}>Instagram</a><a className="link" href={business.links.swiggy} {...ext}>Swiggy</a><a className="link" href={business.links.zomato} {...ext}>Zomato</a><a className="link" href={business.phone.href}>{business.phone.display}</a>
        </div>
        <address>{a.street}, {a.area}, {a.city} {a.postcode}</address>
      </div>
      <div className="wrap">
        <div className="footer-word" aria-hidden>{brand.name}</div>
        <div className="footer-end">
          <span>© {new Date().getFullYear()} {brand.name}. FSSAI licence {business.fssai}.</span>
          <span>{features.demoMode ? 'Private design proposal by Emerald Media. Not yet approved by or affiliated with the café.' : 'Website by Emerald Media.'}</span>
        </div>
      </div>
    </footer>
  )
}

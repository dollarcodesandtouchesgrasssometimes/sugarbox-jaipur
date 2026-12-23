import { business } from '@/config/business'
import { reviews } from '@/data/reviews'

export function Love() {
  const g = business.google, approved = reviews.filter((r) => r.approvedForReuse)
  return (
    <section className="love" data-nav-bg="#fff5e6" data-nav-ink="#51080d">
      <div className="wrap grid-frame">
        <p className="love-score">{g.rating}</p>
        <h2>Jaipur has opinions. They’re good ones.</h2>
        <div className="love-note">
          <p>Out of 5 on Google, from {g.reviews} reviews when we looked on {g.checkedOn}.</p>
          <a className="link" href={g.profileUrl} target="_blank" rel="noopener noreferrer">Read them on Google</a>
        </div>
      </div>
      {approved.length > 0 && <ul className="wrap mt-16 grid gap-10 md:grid-cols-3">{approved.map((r) => <li key={r.url}><blockquote className="font-editorial text-name font-medium">{r.text}</blockquote><a className="link" href={r.url} target="_blank" rel="noopener noreferrer">{r.author}</a></li>)}</ul>}
    </section>
  )
}

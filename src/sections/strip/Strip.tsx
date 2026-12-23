import { useRef } from 'react'
import { brand } from '@/config/brand'
import { business } from '@/config/business'
import { gsap, useGsap } from '@/hooks/useGsap'

export function Strip() {
  const ref = useRef<HTMLElement>(null)
  // the two halves of the sentence slide shut like a box as they arrive
  useGsap(ref, () => { gsap.from('[data-half]', { xPercent: (i) => (i ? 4 : -4), opacity: 0, duration: 0.75, ease: 'power3.out', scrollTrigger: { trigger: ref.current, start: 'top 60%' } }) })
  const [a, b] = brand.statement.split(' come in ')
  const ext = { target: '_blank', rel: 'noopener noreferrer' }
  return (
    <section ref={ref} className="strip" data-nav-bg="#3a0509" data-nav-ink="#fff5e6">
      <div className="wrap grid-frame">
        <h2 className="strip-line display"><span data-half>{a} come</span> <span data-half>in {b}</span></h2>
        <p className="strip-intro accent">{brand.introduction}</p>
        <ul className="strip-facts ui">
          <li>100% eggless</li>
          <li>Made in Jaipur</li>
          <li><a href={business.google.profileUrl} {...ext}>{business.google.rating} on Google</a></li>
          <li>On <a href={business.links.swiggy} {...ext}>Swiggy</a> and <a href={business.links.zomato} {...ext}>Zomato</a></li>
        </ul>
      </div>
    </section>
  )
}

import { useRef } from 'react'
import { brand } from '@/config/brand'
import { business } from '@/config/business'
import { gsap, useGsap } from '@/hooks/useGsap'

export function Strip() {
  const ref = useRef<HTMLElement>(null)
  // the two halves of the sentence slide shut like a box as they arrive
  useGsap(ref, () => { gsap.from('[data-half]', { xPercent: (i) => (i ? 6 : -6), ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'center 55%', scrub: 0.5 } }) })
  const [a, b] = brand.statement.split(' come in ')
  const ext = { target: '_blank', rel: 'noopener noreferrer', className: 'underline decoration-1 underline-offset-4' }
  return (
    <section ref={ref} className="strip" data-nav-bg="#51080d" data-nav-ink="#fff5e6">
      <div className="wrap">
        <h2 className="strip-line"><span data-half>{a} come</span> <span data-half>in {b}</span></h2>
        <p className="mt-8 max-w-[24ch] text-lead md:ml-auto md:mr-[8vw]">{brand.introduction}</p>
      </div>
      <ul className="strip-facts wrap">
        <li>100% eggless</li>
        <li>Made in Jaipur</li>
        <li><a href={business.google.profileUrl} {...ext}>{business.google.rating} on Google</a></li>
        <li>On <a href={business.links.swiggy} {...ext}>Swiggy</a> and <a href={business.links.zomato} {...ext}>Zomato</a></li>
      </ul>
    </section>
  )
}

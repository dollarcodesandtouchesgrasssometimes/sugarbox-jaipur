import { useRef } from 'react'
import { Pic } from '@/components/ui/Pic'
import { brand } from '@/config/brand'
import { listing, own } from '@/data/pictures'
import { gsap, useGsap } from '@/hooks/useGsap'

const lead = listing('photo:red-table', 'Sugar Box desserts on a table inside the café') ?? own('lava-cookie', 'Chocolate chip cookie with melted chocolate')
const small = listing('photo:tub-menu', 'A dessert tub held in front of the Sugar Box menu')

export function Story() {
  const ref = useRef<HTMLElement>(null)
  useGsap(ref, () => {
    gsap.fromTo('[data-lead] img', { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '[data-lead]', start: 'top bottom', end: 'bottom 40%', scrub: 0.5 } })
    gsap.fromTo('[data-small]', { y: 70 }, { y: -50, ease: 'none', scrollTrigger: { trigger: '[data-small]', start: 'top bottom', end: 'bottom top', scrub: 0.5 } })
  })
  return (
    <section ref={ref} id="our-story" className="story" data-nav-bg="#fffbf5" data-nav-ink="#51080d">
      <figure className="story-lead" data-lead data-plain={lead.origin === 'concept'}><Pic picture={lead} sizes="(max-width: 767px) 100vw, 50vw" /></figure>
      <h2 className="story-title">A little happiness in every box.</h2>
      <div className="story-text">
        <p>The Sugar Box is a 100% eggless bakehouse and café in the heart of Jaipur. From loaded brownies and creamy baked cheesecakes to Nutella-filled cookies and refreshing beverages, we’re here for every kind of sweet craving.</p>
        <p>Whether you’re treating yourself, surprising someone special or celebrating a little milestone, there’s always something delicious waiting for you.</p>
        <p className="story-sign">{brand.secondaryTagline}</p>
      </div>
      {small && <figure className="story-small" data-small><Pic picture={small} sizes="(max-width: 767px) 80vw, 32vw" /></figure>}
    </section>
  )
}

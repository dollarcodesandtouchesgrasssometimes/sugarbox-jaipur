import gsap from 'gsap'
import { prefersReducedMotion } from '@/utils/env'

/** Sends a copy of the product picture along an arc into the shopping bag. */
export function flyToBag(from: Element | null | undefined) {
  const img = from instanceof HTMLImageElement ? from : from?.querySelector('img')
  const bag = [...document.querySelectorAll('[data-bag]')].find((b) => b.getClientRects().length)
  if (!img || !bag || prefersReducedMotion()) return
  const a = img.getBoundingClientRect(), b = bag.getBoundingClientRect()
  if (!a.width) return
  const hiddenBy = Math.min(0, bag.closest('header')?.getBoundingClientRect().top ?? 0) // the bar may still be sliding back in
  const w = Math.min(a.width, 220), h = (w * a.height) / a.width
  const copy = img.cloneNode() as HTMLImageElement
  copy.removeAttribute('class'); copy.alt = ''; copy.className = 'fly'
  Object.assign(copy.style, { width: `${w}px`, height: `${h}px`, objectFit: 'contain', left: `${a.left + (a.width - w) / 2}px`, top: `${a.top + (a.height - h) / 2}px` })
  ;(img.closest('dialog') ?? document.body).append(copy)
  const c = copy.getBoundingClientRect()
  const dx = b.left + b.width / 2 - (c.left + w / 2), dy = b.top - hiddenBy + b.height / 2 - (c.top + h / 2)
  gsap.timeline({ onComplete: () => copy.remove() })
    .to(copy, { x: dx, duration: 0.72, ease: 'power1.in' }, 0)
    .to(copy, { y: dy, duration: 0.72, ease: 'power3.out' }, 0)
    .to(copy, { scale: 0.12, rotation: 14, duration: 0.72, ease: 'power2.in' }, 0)
    .to(copy, { autoAlpha: 0, duration: 0.12 }, 0.62)
    .fromTo(bag, { scale: 1 }, { scale: 1.18, duration: 0.14, yoyo: true, repeat: 1, ease: 'power2.out', clearProps: 'transform' }, 0.66)
}

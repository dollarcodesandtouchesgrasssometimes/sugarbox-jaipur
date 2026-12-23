import { useEffect, useRef, useState } from 'react'
import { flyToBag } from '@/components/motion/flyToBag'
import { cart } from '@/services/cart'
import { play } from '@/services/sound'
import type { Product } from '@/types'

interface Props { product: Product; quantity?: number; className?: string; picture?: () => Element | null | undefined; label?: string }

export function AddButton({ product, quantity = 1, className = '', picture, label = 'Add to box' }: Props) {
  const [added, setAdded] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  if (!product.available) return <span className="link no-underline opacity-70">Not available today</span>
  return (
    <button type="button" className={`btn ${className}`} aria-label={added ? undefined : `${label}: ${product.name}`} onClick={(e) => {
      cart.add(product.slug, quantity); play('add')
      flyToBag(picture ? picture() : e.currentTarget.closest('[data-product]'))
      setAdded(true); clearTimeout(timer.current); timer.current = window.setTimeout(() => setAdded(false), 1500)
    }}><span aria-live="polite">{added ? 'Added to box' : label}</span></button>
  )
}

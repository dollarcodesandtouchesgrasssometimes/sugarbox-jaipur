import type { CSSProperties } from 'react'
import { Pic } from '@/components/ui/Pic'
import type { Product } from '@/types'

/** One dessert on the shared stage. Its shadow is a soft ellipse where the dessert stands, so nothing is filtered while it moves. */
export function Tile({ product: p, sizes }: { product: Product; sizes: string }) {
  if (!p.tile) return <span className="tile"><span className="tile-word">{p.name}</span></span>
  const [x, w] = p.tile.foot ?? [50, 60]
  return <span className="tile" style={{ '--foot-x': `${x}%`, '--foot-w': `${w}%` } as CSSProperties}><Pic picture={p.tile} sizes={sizes} alt="" /></span>
}

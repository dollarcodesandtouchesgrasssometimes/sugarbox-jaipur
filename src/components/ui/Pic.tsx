import type { CSSProperties } from 'react'
import type { Picture } from '@/types'

interface Props { picture: Picture; sizes: string; className?: string; style?: CSSProperties; eager?: boolean; alt?: string; draggable?: boolean }

export function Pic({ picture: p, sizes, className, style, eager, alt }: Props) {
  const set = (ext: string) => p.widths.map((w) => `${p.src}-${w}.${ext} ${w}w`).join(', ')
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <img className={className} style={style} src={`${p.src}-${p.widths.at(-1)}.webp`} srcSet={set('webp')} sizes={sizes} width={p.width} height={p.height}
        alt={alt ?? p.alt} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} />
    </picture>
  )
}

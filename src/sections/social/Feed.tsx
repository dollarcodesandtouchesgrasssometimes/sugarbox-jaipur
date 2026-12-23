import { useState, type CSSProperties } from 'react'
import { Lightbox } from '@/components/gallery/Lightbox'
import { Pic } from '@/components/ui/Pic'
import { business } from '@/config/business'
import { gallery } from '@/data/gallery'

export function Feed() {
  const [index, setIndex] = useState<number | null>(null)
  if (!gallery.length) return null
  return (
    <section className="feed" data-nav-bg="#260609" data-nav-ink="#fff5e6">
      <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <h2 className="text-display">Fresh from<br />the feed.</h2>
        <a className="link text-lead" href={business.links.instagram} target="_blank" rel="noopener noreferrer">Follow @thesugarbox64</a>
      </div>
      <ul className="feed-row" tabIndex={0} aria-label="Photos from Instagram, scroll sideways">
        {gallery.map((g, i) => (
          <li key={g.id} style={{ '--r': g.picture.width / g.picture.height } as CSSProperties}>
            <button type="button" onClick={() => setIndex(i)} aria-label={`Open photo: ${g.caption}`}>
              {g.type === 'video' && g.videoUrl ? <video src={g.videoUrl} poster={`${g.picture.src}-${g.picture.widths[0]}.webp`} muted playsInline loop preload="none" onPointerEnter={(e) => void e.currentTarget.play()} onPointerLeave={(e) => e.currentTarget.pause()} /> : <Pic picture={g.picture} sizes="340px" />}
            </button>
          </li>
        ))}
      </ul>
      <Lightbox items={gallery} index={index} onIndex={setIndex} />
    </section>
  )
}

import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Pic } from '@/components/ui/Pic'
import type { GalleryItem } from '@/types'

export function Lightbox({ items, index, onIndex }: { items: GalleryItem[]; index: number | null; onIndex: (i: number | null) => void }) {
  const item = index === null ? undefined : items[index]
  const step = (d: number) => { if (index !== null) onIndex((index + d + items.length) % items.length) }
  return (
    <Modal open={!!item} onClose={() => onIndex(null)} label="Photo" className="modal-full">
      {item && (
        <div className="lightbox" onKeyDown={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }}>
          <button type="button" className="icon-btn absolute right-4 top-[max(1rem,env(safe-area-inset-top))]" onClick={() => onIndex(null)} aria-label="Close photo"><X size={24} aria-hidden /></button>
          <button type="button" className="icon-btn" onClick={() => step(-1)} aria-label="Previous photo"><ArrowLeft size={24} aria-hidden /></button>
          <figure key={item.id}>
            {item.type === 'video' && item.videoUrl ? <video src={item.videoUrl} controls autoPlay muted playsInline loop /> : <Pic picture={item.picture} sizes="(max-width: 767px) 80vw, 480px" eager />}
            <figcaption>{item.caption}. <a className="underline underline-offset-4" href={item.href} target="_blank" rel="noopener noreferrer">See it on Instagram</a></figcaption>
          </figure>
          <button type="button" className="icon-btn" onClick={() => step(1)} aria-label="Next photo"><ArrowRight size={24} aria-hidden /></button>
        </div>
      )}
    </Modal>
  )
}

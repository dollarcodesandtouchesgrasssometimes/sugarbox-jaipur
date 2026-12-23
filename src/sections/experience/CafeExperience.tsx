import { lazy, Suspense, useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Pic } from '@/components/ui/Pic'
import { features } from '@/config/features'
import { photoViews, walkViews } from '@/data/cafe'
import { hasWebGL } from '@/utils/env'

const CafeWalk = lazy(() => import('@/components/three/CafeWalk'))

/** Photographs of the real room, plus an optional 3D walkthrough that loads only when asked for. */
export function CafeExperience() {
  const [i, setI] = useState(0)
  const [walking, setWalking] = useState(false)
  const [canWalk] = useState(() => features.enable3D && features.enableCafeTour && hasWebGL())
  const view = photoViews[i]
  if (!view && !canWalk) return null
  return (
    <section className="cafe" data-nav-bg="#260609" data-nav-ink="#fff5e6">
      <div className="cafe-photos" onPointerMove={(e) => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--px', String((e.clientX - r.left) / r.width - 0.5)); e.currentTarget.style.setProperty('--py', String((e.clientY - r.top) / r.height - 0.5)) }}>
        {photoViews.length ? photoViews.map((v, k) => <div key={v.name} className="cafe-photo" data-on={k === i} aria-hidden={k !== i}><Pic picture={v.picture} sizes="(max-width: 767px) 100vw, 58vw" /></div>) : <div className="cafe-photo" data-on><img src="/assets/photography/cafe-walkthrough.webp" alt="Illustrated 3D view of the café interior" loading="lazy" width={1600} height={1200} /></div>}
      </div>
      <div className="cafe-text">
        <h2 className="text-display">Inside the Sugar Box</h2>
        {view && <><p key={view.name} className="cafe-line" aria-live="polite">{view.line}</p>
          <div className="cafe-views" role="group" aria-label="Views of the café">{photoViews.map((v, k) => <button key={v.name} type="button" aria-pressed={k === i} onClick={() => setI(k)}>{v.name}</button>)}</div></>}
        {canWalk && <div className="mt-9"><button type="button" className="btn btn-cream" onClick={() => setWalking(true)}>Walk through in 3D</button><p className="mt-3 max-w-[36ch] text-sm opacity-80">Our own model, built from public photos. Small details are interpreted.</p></div>}
      </div>
      <Modal open={walking} onClose={() => setWalking(false)} label="3D walkthrough of the café" className="modal-full">
        {walking && <Suspense fallback={<p className="walk-wait">Opening the door</p>}><CafeWalk views={walkViews} onExit={() => setWalking(false)} /></Suspense>}
      </Modal>
    </section>
  )
}

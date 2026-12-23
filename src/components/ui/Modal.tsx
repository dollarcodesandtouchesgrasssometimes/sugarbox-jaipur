import { useEffect, useRef, type ReactNode } from 'react'

interface Props { open: boolean; onClose: () => void; label: string; className?: string; children: ReactNode }

/** Native <dialog>: focus trapping, Escape and focus return come from the browser. */
export function Modal({ open, onClose, label, className = '', children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} className={`modal ${className}`} aria-label={label} onClose={(e) => { if (e.target === e.currentTarget && open) onClose() }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      {children}
    </dialog>
  )
}

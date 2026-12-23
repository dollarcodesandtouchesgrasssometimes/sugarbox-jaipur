import { X } from 'lucide-react'
import { useState } from 'react'
import { business } from '@/config/business'
import { features } from '@/config/features'
import { whatsAppUrl } from '@/services/whatsapp'
import { Modal } from './Modal'

/** Shows the exact WhatsApp text. Opening WhatsApp is always the visitor's own tap, and sending is theirs too. */
export function MessagePreview({ text, open, onClose }: { text: string; open: boolean; onClose: () => void }) {
  const [copied, setCopied] = useState(false)
  return (
    <Modal open={open} onClose={onClose} label="WhatsApp message preview" className="wa">
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-3xl">Your message is ready</h2>
          <button type="button" className="icon-btn -mr-2 -mt-1" onClick={onClose} aria-label="Close preview"><X size={22} aria-hidden /></button>
        </div>
        <p className="mt-2 mb-5">To {business.phone.display}. Nothing is sent until you press send in WhatsApp.</p>
        <p className="wa-bubble" data-testid="wa-text">{text}</p>
        <div className="mt-6 grid gap-3">
          <a className="btn" href={whatsAppUrl(business.whatsappNumber, text)} target="_blank" rel="noopener noreferrer">Open WhatsApp</a>
          <button type="button" className="btn btn-line" onClick={() => navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800) }, () => setCopied(false))}><span aria-live="polite">{copied ? 'Message copied' : 'Copy message'}</span></button>
        </div>
        {features.demoMode && <p className="mt-4 text-sm opacity-75">Demo note: this is the café’s real number.</p>}
      </div>
    </Modal>
  )
}

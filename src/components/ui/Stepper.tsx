import { Minus, Plus } from 'lucide-react'

export function Stepper({ value, onChange, min = 0, label }: { value: number; onChange: (n: number) => void; min?: number; label: string }) {
  return (
    <div className="stepper" role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`One less ${label}`}><Minus size={16} aria-hidden /></button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= 50} aria-label={`One more ${label}`}><Plus size={16} aria-hidden /></button>
    </div>
  )
}

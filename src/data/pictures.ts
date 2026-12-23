import { features } from '@/config/features'
import type { Picture } from '@/types'
import sizes from './pictures.json'

const db = sizes as Record<string, Omit<Picture, 'alt' | 'origin'>>

/** Our own renders. Safe in every build. */
export function own(key: string, alt: string): Picture {
  return { ...db[`own:${key}`], alt, origin: 'concept' }
}
/** The business's photographs. Absent from the production build until approved and moved to public/assets. */
export function listing(key: string, alt: string): Picture | null {
  return features.demoMode && db[key] ? { ...db[key], alt, origin: 'listing' } : null
}

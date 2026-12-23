import { useSyncExternalStore } from 'react'
import type { CartLine } from '../types/index.ts'

export const CART_KEY = 'sugarbox:cart:v1'
const MAX = 50
export interface CartState { lines: CartLine[]; notes: string }
const empty: CartState = { lines: [], notes: '' }

/** Stored data can be stale, edited or broken: keep only what is valid. */
export function parseCart(raw: string | null, known: (slug: string) => boolean): CartState {
  try {
    const d: unknown = JSON.parse(raw ?? 'null')
    if (!d || typeof d !== 'object') return empty
    const { lines, notes } = d as { lines?: unknown; notes?: unknown }
    const seen = new Set<string>()
    const ok = (Array.isArray(lines) ? lines : []).flatMap((l): CartLine[] => {
      if (!l || typeof l !== 'object') return []
      const { slug, quantity } = l as Record<string, unknown>
      if (typeof slug !== 'string' || seen.has(slug) || !known(slug) || typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1) return []
      seen.add(slug)
      return [{ slug, quantity: Math.min(quantity, MAX) }]
    })
    return { lines: ok, notes: typeof notes === 'string' ? notes.slice(0, 500) : '' }
  } catch { return empty }
}

export function withQuantity(s: CartState, slug: string, quantity: number): CartState {
  const q = Math.max(0, Math.min(MAX, Math.trunc(quantity)))
  if (q === 0) return { ...s, lines: s.lines.filter((l) => l.slug !== slug) }
  return s.lines.some((l) => l.slug === slug)
    ? { ...s, lines: s.lines.map((l) => (l.slug === slug ? { slug, quantity: q } : l)) }
    : { ...s, lines: [...s.lines, { slug, quantity: q }] }
}

let state = empty
const listeners = new Set<() => void>()
function set(next: CartState, persist = true) {
  state = next
  if (persist) try { localStorage.setItem(CART_KEY, JSON.stringify(state)) } catch { /* private browsing: the cart still works for this visit */ }
  listeners.forEach((l) => l())
}

export const cart = {
  /** Call once at start-up. Also keeps two open tabs in step. */
  init(known: (slug: string) => boolean) {
    const read = () => { try { return localStorage.getItem(CART_KEY) } catch { return null } }
    set(parseCart(read(), known), false)
    window.addEventListener('storage', (e) => { if (e.key === CART_KEY) set(parseCart(e.newValue, known), false) })
  },
  add: (slug: string, n = 1) => set(withQuantity(state, slug, (state.lines.find((l) => l.slug === slug)?.quantity ?? 0) + n)),
  setQuantity: (slug: string, n: number) => set(withQuantity(state, slug, n)),
  setNotes: (notes: string) => set({ ...state, notes: notes.slice(0, 500) }),
  clear: () => set(empty),
}
export const useCart = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => state)
export const countItems = (s: CartState) => s.lines.reduce((n, l) => n + l.quantity, 0)

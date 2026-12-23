import { useSyncExternalStore } from 'react'

/** Which overlay is open, and the colours the navigation should take from the section beneath it. */
interface UiState { cartOpen: boolean; navOpen: boolean; navBg: string; navInk: string }
let state: UiState = { cartOpen: false, navOpen: false, navBg: '#780b12', navInk: '#fff5e6' }
const listeners = new Set<() => void>()
export function setUi(patch: Partial<UiState>) {
  if (Object.entries(patch).every(([k, v]) => state[k as keyof UiState] === v)) return
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}
export const useUi = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => state)

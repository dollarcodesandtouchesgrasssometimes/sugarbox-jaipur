export interface Flags { demoMode: boolean; showReferencePrices: boolean; showApprovedPrices: boolean }
export interface Price { amount: number; indicative: boolean }

/** Approved price first. A delivery-platform price can only ever appear in the demo. */
export function choosePrice(p: { referencePrice: number; approvedPrice: number | null }, f: Flags): Price | null {
  if (f.showApprovedPrices && p.approvedPrice !== null) return { amount: p.approvedPrice, indicative: false }
  if (f.demoMode && f.showReferencePrices) return { amount: p.referencePrice, indicative: true }
  return null
}

/** The pixel ratio a 3D scene starts with. Text and pictures are never affected, only canvases. */
export function startRatio(screenRatio: number, device: { cores: number; memory: number; phone: boolean }): number {
  const cap = device.cores <= 4 || device.memory <= 3 ? 1 : device.phone || device.cores <= 8 ? 1.25 : 1.5
  return Math.max(1, Math.min(screenRatio, cap))
}
/** Steps down one notch when frames stay slow, never up again, so quality cannot flicker. */
export function nextRatio(ratio: number, averageMs: number): number {
  return averageMs > 22 ? Math.max(0.8, Math.round((ratio - 0.25) * 100) / 100) : ratio
}

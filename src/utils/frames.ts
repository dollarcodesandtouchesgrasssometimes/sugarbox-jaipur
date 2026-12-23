/** The loaded frame closest to the one wanted, or -1. */
export function nearest(loaded: Iterable<number>, wanted: number): number {
  let best = -1
  for (const i of loaded) if (best < 0 || Math.abs(i - wanted) < Math.abs(best - wanted)) best = i
  return best
}

interface Options { url: (i: number) => string; count: number; /** frames kept decoded on each side of the current one */ around?: number; still?: number }

/**
 * Plays a picture sequence on a canvas. Files stay compressed in memory; only the frames near the current one are
 * decoded, off the main thread and three at a time, plus every tenth as a stand-in for fast jumps. A frame is painted once.
 */
export function playFrames(canvas: HTMLCanvasElement, { url, count, around = 7, still }: Options) {
  const g = canvas.getContext('2d')!, files = new Map<number, Blob>(), ready = new Map<number, ImageBitmap>(), busy = new Set<number>()
  let wanted = still ?? 0, drawn = -1, raf = 0, live = true, later = 0
  const anchor = (i: number) => i % 10 === 0 || i === count - 1
  const paint = () => {
    raf = 0
    const i = nearest(ready.keys(), wanted)
    if (i < 0 || i === drawn) return
    g.clearRect(0, 0, canvas.width, canvas.height); g.drawImage(ready.get(i)!, 0, 0, canvas.width, canvas.height); drawn = i
  }
  const ask = () => { raf ||= requestAnimationFrame(paint) }
  const decode = () => {
    for (const [i, b] of ready) if (!anchor(i) && Math.abs(i - wanted) > around + 3) { b.close(); ready.delete(i) }
    const next = [...files.keys()].filter((i) => !ready.has(i) && !busy.has(i) && (anchor(i) || Math.abs(i - wanted) <= around)).sort((a, b) => Math.abs(a - wanted) - Math.abs(b - wanted))
    for (const i of next.slice(0, 3 - busy.size)) {
      busy.add(i)
      createImageBitmap(files.get(i)!).then((b) => { if (live) { ready.set(i, b); ask() } else b.close() }, () => { files.delete(i) }).finally(() => { busy.delete(i); if (live) decode() })
    }
  }
  const all = Array.from({ length: count }, (_, i) => i)
  // a coarse pass first, so a fast scroll already has something to show
  const queue = still !== undefined ? [still] : [...all.filter(anchor), ...all.filter((i) => !anchor(i) && i % 3 === 0), ...all.filter((i) => !anchor(i) && i % 3)]
  const load = async () => { while (live && queue.length) { const i = queue.shift()!; try { const r = await fetch(url(i)); if (r.ok) { files.set(i, await r.blob()); if (live) decode() } } catch { /* a neighbour stands in */ } } }
  for (let k = 0; k < 6; k++) void load()
  return {
    show(i: number) {
      if (i === wanted) return
      const jump = Math.abs(i - wanted) > 4; wanted = i; ask()
      clearTimeout(later); if (jump) later = window.setTimeout(decode, 80); else decode() // racing past: the stand-ins are enough
    },
    stop() { live = false; clearTimeout(later); cancelAnimationFrame(raf); ready.forEach((b) => b.close()); ready.clear(); files.clear() },
  }
}

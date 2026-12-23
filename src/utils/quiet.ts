let last = -1e9
if (typeof window !== 'undefined') window.addEventListener('scroll', () => { last = performance.now() }, { passive: true, capture: true })

/** Runs heavy preparation only once the page has stood still for `rest` ms and the browser is idle. Returns a cancel function. */
export function whenQuiet(run: () => void, rest = 400): () => void {
  let timer = 0, idle = 0
  const check = () => {
    const left = last + rest - performance.now()
    if (left > 0) { timer = window.setTimeout(check, left + 10); return }
    if (!('requestIdleCallback' in window)) { run(); return }
    idle = requestIdleCallback(() => { if (last + rest > performance.now()) check(); else run() }, { timeout: 1500 })
  }
  timer = window.setTimeout(check, 0)
  return () => { clearTimeout(timer); if (idle) cancelIdleCallback(idle) }
}
/** The same, as a promise. */
export const quiet = (rest?: number) => new Promise<void>((done) => { whenQuiet(done, rest) })

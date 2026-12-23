// Real frame delivery while scrolling and switching, from a Chrome trace. node scripts/frame-trace.mjs <url> <width>x<height> [slowdown] [scroll|fast|switch|rapid|spin …]
import { chromium } from 'playwright'
const [url, size, slow = '1', ...only] = process.argv.slice(2), [w, h] = size.split('x').map(Number)
const b = await chromium.launch({ channel: 'chrome', headless: !process.env.SHOW, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', ...(process.env.SHOW ? [`--window-size=${w},${h + 90}`, '--window-position=0,0'] : [])] })
const at = (a, q) => a.length ? a[Math.min(a.length - 1, Math.floor(a.length * q))] : 0, r1 = (x) => Math.round(x * 10) / 10
const wheel = async (cdp, total, notch, gap) => { for (let y = 0; y < Math.abs(total); y += notch) { void cdp.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: w * 0.42, y: h * 0.12, deltaX: 0, deltaY: Math.sign(total) * notch }); await new Promise((r) => setTimeout(r, gap)) } }
const scenes = {
  scroll: async (p, cdp, len) => { await wheel(cdp, len, 100, 38); await p.waitForTimeout(500); await wheel(cdp, -len, 100, 38); await p.waitForTimeout(400) },
  down: async (p, cdp, len) => { await wheel(cdp, len, 100, 24); await p.waitForTimeout(400) },
  fast: async (p, cdp, len) => { await wheel(cdp, len, 400, 34); await p.waitForTimeout(400); await wheel(cdp, -len, 400, 34); await p.waitForTimeout(400) },
  switch: async (p) => { for (let i = 0; i < 5; i++) { await p.evaluate(() => document.querySelector('[aria-label="Next dessert"]').click()); await p.waitForTimeout(1150) } },
  rapid: async (p) => { for (let i = 0; i < 22; i++) { await p.evaluate((k) => document.querySelector(`[aria-label="${k % 7 === 6 ? 'Previous' : 'Next'} dessert"]`).click(), i); await p.waitForTimeout(170) } await p.waitForTimeout(700) },
  spin: async (p) => { const r = await p.locator('.hero-stage').boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 4 }); await p.waitForTimeout(4000); await p.mouse.move(20, h - 20); await p.waitForTimeout(1200) },
}
for (const [name, run] of Object.entries(scenes)) {
  if (only.length ? !only.includes(name) : name === 'down') continue
  const p = await b.newPage({ viewport: { width: w, height: h } }), cdp = await p.context().newCDPSession(p)
  await p.goto(url); await p.waitForSelector('.hero[data-live="true"]', { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1800)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: +slow })
  if (process.env.CSS) await p.addStyleTag({ content: process.env.CSS }) // switch something off to see what it costs
  const len = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight)
  await p.evaluate(() => { window.__f = []; window.__y = []; let l = performance.now(); const t = (n) => { window.__f.push(n - l); window.__y.push(scrollY); if (window.__y.length % 3 === 0) console.timeStamp('y' + Math.round(scrollY)); l = n; requestAnimationFrame(t) }; requestAnimationFrame(t) })
  const ev = []; cdp.on('Tracing.dataCollected', (d) => { for (const e of d.value) ev.push(e) })
  await cdp.send('Tracing.start', { transferMode: 'ReportEvents', bufferUsageReportingInterval: 0, traceConfig: { recordMode: 'recordAsMuchAsPossible', includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'cc', 'benchmark', 'gpu', 'viz', 'toplevel', 'blink.user_timing'] } })
  await run(p, cdp, len)
  const f = (await p.evaluate(() => window.__f)).slice(2).sort((x, y) => x - y)
  const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done
  const states = {}; let last = 0; const gaps = []
  for (const e of ev) if (e.name === 'PipelineReporter') { const s = (e.args?.frame_reporter ?? e.args?.chrome_frame_reporter)?.state; if (s) states[s.replace('STATE_', '')] = (states[s.replace('STATE_', '')] ?? 0) + 1 }
  const shown = (states.PRESENTED_ALL ?? 0) + (states.PRESENTED_PARTIAL ?? 0), sum = (n) => { const a = ev.filter((e) => e.ph === 'X' && e.name === n).map((e) => e.dur / 1000); return `${n} ${Math.round(a.reduce((x, y) => x + y, 0))}ms/max ${Math.round(Math.max(0, ...a))}` }
  const long = ev.filter((e) => e.ph === 'X' && e.name === 'RunTask' && e.dur > 50000 && e.args !== undefined).map((e) => Math.round(e.dur / 1000)).sort((x, y) => y - x).slice(0, 6)
  const every = at(f, 0.5)
  console.log(`${name.padEnd(7)} ${size} ×${slow}  median ${r1(every)} p95 ${r1(at(f, 0.95))} p99 ${r1(at(f, 0.99))} max ${r1(f.at(-1))} | missed ${r1(100 * f.reduce((n, d) => n + Math.max(0, Math.round(d / every) - 1), 0) / f.length)}% | compositor shown ${shown} dropped ${states.DROPPED ?? 0} | tasks>50: ${long.join(',') || 'none'}`)
  console.log('        ' + ['UpdateLayoutTree', 'Layout', 'PrePaint', 'Paint', 'Layerize', 'RasterTask', 'ImageDecodeTask', 'Decode Image', 'GPUTask', 'FunctionCall'].map(sum).join('  '))
  if (process.env.WHY) { // what each long task was made of, and where on the page
    const t0 = ev.reduce((m, e) => (e.ts && e.ts < m ? e.ts : m), Infinity)
    for (const L of ev.filter((e) => e.ph === 'X' && e.name === 'RunTask' && e.dur > 30000)) { const kids = ev.filter((e) => e.ph === 'X' && e.pid === L.pid && e.tid === L.tid && e.ts >= L.ts && e.ts + e.dur <= L.ts + L.dur && e.dur > 8000 && e !== L), near = ev.filter((e) => e.name === 'TimeStamp' && e.ts <= L.ts).reduce((m, e) => (!m || e.ts > m.ts ? e : m), null)?.args?.data?.message; process.stdout.write(`        at ${near} of ${len}: `); console.log(`        ${Math.round((L.ts - t0) / 1000)}ms: ${Math.round(L.dur / 1000)}ms  ` + kids.slice(0, 7).map((k) => `${k.name}${k.args?.data?.functionName ? ':' + k.args.data.functionName : ''} ${Math.round(k.dur / 1000)}`).join(' > ')) }
  }
  await p.close()
}
await b.close()

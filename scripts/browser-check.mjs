// Clicks through the real site. Start a server first, then: node scripts/browser-check.mjs [http://localhost:5183]
// Nothing is sent: WhatsApp links are read, never opened.
import assert from 'node:assert/strict'; import { chromium } from 'playwright'
const base = process.argv[2] ?? 'http://localhost:5183'
const browser = await chromium.launch({ args: ['--use-angle=default', '--ignore-gpu-blocklist'] }).catch(() => chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist'] }))
const results = []
async function check(name, options, run) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, ...options }), page = await context.newPage(), errors = []
  page.setDefaultTimeout(12000)
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/google|gstatic|maps/i.test(m.text() + m.location().url)) errors.push(m.text()) })
  page.on('response', (r) => { if (r.url().startsWith(base) && (r.status() >= 400 || (/\.(webp|avif|glb|svg|jpg)$/.test(new URL(r.url()).pathname) && r.headers()['content-type']?.includes('html')))) errors.push(`missing ${r.url()}`) })
  try { await run(page, context); assert.deepEqual(errors, [], 'console or network errors'); results.push([name, 'pass']) } catch (e) { results.push([name, 'FAIL ' + String(e.message).slice(0, 500)]) }
  await context.close()
}
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }
const name = (p) => p.locator('.hero [aria-live=polite].sr-only').textContent()
const bag = (p) => p.locator('[data-bag]').getAttribute('aria-label')
const jobs = [
  ['navigation, routes and deep links', {}, async (p) => {
    await p.goto(base + '/'); const nav = p.getByRole('navigation', { name: 'Main', exact: true })
    await nav.getByRole('link', { name: 'Menu' }).click(); await p.waitForURL('**/menu'); await p.getByRole('heading', { name: 'The menu' }).waitFor()
    await nav.getByRole('link', { name: 'Gifting' }).click(); await p.waitForURL('**/gifting'); await p.getByRole('heading', { level: 1 }).waitFor()
    for (const [t, id] of [['The Café', 'cafe'], ['Visit Us', 'visit']]) { await p.evaluate(() => scrollTo(0, 0)); await nav.getByRole('link', { name: t }).click(); await p.waitForFunction((id) => Math.abs(document.getElementById(id)?.getBoundingClientRect().top ?? 999) < 160, id) }
    await p.goBack(); await p.goBack(); await p.waitForURL('**/gifting')
    await p.goto(base + '/menu?category=cookies&item=nutella-cookie-tin'); await p.getByRole('dialog', { name: 'Nutella Cookie Tin' }).waitFor(); await p.keyboard.press('Escape'); await p.waitForFunction(() => !location.search.includes('item=')); await p.locator('.menu-stage').first().waitFor(); assert.equal(await p.locator('.menu-stage').count(), 1)
    await p.goto(base + '/nothing-here'); await p.waitForURL(base + '/')
  }],
  ['hero: buttons, arrows, keys and rapid taps', {}, async (p) => {
    await p.goto(base + '/'); await p.locator('.hero-picker button').nth(2).click(); assert.match(await name(p), /Kinder/)
    await p.keyboard.press('ArrowRight'); assert.match(await name(p), /Strawberry/); await p.keyboard.press('ArrowRight'); assert.match(await name(p), /Lava/)
    await p.getByRole('button', { name: 'Previous dessert' }).click(); assert.match(await name(p), /Strawberry/)
    for (let i = 0; i < 25; i++) await p.locator('.hero-picker button').nth(i % 4).click({ delay: 0 })
    assert.match(await name(p), /Lava/); await p.waitForTimeout(1500)
    // what is really in view, per layer
    const shown = () => p.evaluate(() => ['product', 'word', 'info', 'back'].map((k) => [...document.querySelectorAll(`.hero [data-${k}]`)].flatMap((e, i) => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return c.visibility !== 'hidden' && Number(c.opacity) > 0.01 && r.left < innerWidth && r.right > 0 ? [i] : [] }).join())); assert.deepEqual(await shown(), Array(4).fill('0'))
    // interrupt over and over: always a dessert in view, never more than two, and nothing may jump
    const worst = await p.evaluate(async () => {
      const q = (s) => [...document.querySelectorAll(s)], next = document.querySelector('[aria-label="Next dessert"]'), back = document.querySelector('[aria-label="Previous dessert"]')
      const read = () => q('.hero [data-product]').map((e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, on: r.right > 0 && r.left < innerWidth } })
      let last = read(), t = performance.now(), jump = 0, most = 0, empty = 0
      for (let f = 0; f < 200; f++) {
        const now = await new Promise(requestAnimationFrame), was = last, slow = Math.max(1, (now - t) / 17); t = now; last = read()
        last.forEach((a, i) => { if (a.on && was[i].on) jump = Math.max(jump, Math.abs(a.x - was[i].x) / innerWidth / slow) }); const n = last.filter((a) => a.on).length; most = Math.max(most, n); if (!n) empty += now - t || 1
        if (f % 11 === 0) (f % 33 ? next : back).click()
      }
      return { jump, most, empty }
    }); assert.ok(worst.jump < 0.16 && worst.most <= 2 && worst.empty <= 4, JSON.stringify(worst)); await p.waitForTimeout(1700)
    const end = await shown(), at = await p.locator('.hero-picker button').evaluateAll((l) => l.findIndex((e) => e.getAttribute('aria-current') === 'true' || e.getAttribute('aria-pressed') === 'true' || e.getAttribute('aria-selected') === 'true')); assert.deepEqual(end, Array(4).fill(String(at)), 'the last choice wins everywhere')
    const y = await p.evaluate(() => scrollY); await p.mouse.move(600, 400); await p.mouse.wheel(0, 500); await p.waitForFunction((y) => scrollY > y + 300, y)
  }],
  ['hero: the cookie spins under the pointer and settles', {}, async (p) => {
    await p.goto(base + '/'); await p.waitForSelector('.hero[data-live=true]'); await p.waitForTimeout(1500)
    const angle = () => p.evaluate(() => Number(document.querySelector('.hero [data-angle]')?.dataset.angle ?? 0)), r = await p.locator('.hero-grab').boundingBox(), turn = Math.PI * 2
    await p.mouse.move(60, 300); await p.waitForTimeout(400); assert.equal(await angle(), 0, 'still while the pointer is elsewhere in the hero')
    await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.waitForTimeout(500); const a = await angle(), t = Date.now(); assert.ok(a > 0.1); await p.waitForTimeout(3500); const b = await angle(), speed = (b - a) / ((Date.now() - t) / 1000); assert.ok(speed > turn / 6.6 && speed < turn / 4.6, `a turn every ${(turn / speed).toFixed(1)}s`)
    await p.mouse.move(60, 300); const left = await angle(), path = []; for (let i = 0; i < 30; i++) { path.push(await angle()); await p.waitForTimeout(100) }
    const stop = path.at(-1), off = Math.abs(stop - turn * Math.round(stop / turn)); assert.ok(off < 0.01, `rests ${off} away`); assert.ok(Math.abs(stop - left) < turn * 0.75 || stop === 0, 'does not unwind'); await p.waitForTimeout(300); assert.equal(await angle(), stop)
  }],
  ['favourites: rows line up and nothing shifts', { viewport: { width: 1440, height: 900 } }, async (p) => {
    await p.goto(base + '/'); await p.locator('.collection').scrollIntoViewIfNeeded(); await p.waitForTimeout(1500)
    const rows = await p.evaluate(() => { const c = [...document.querySelectorAll('.pick')].map((e) => [e.querySelector('.tile'), e.querySelector('h3'), e.querySelector('p'), e.querySelector('.btn')].map((x) => Math.round(x.getBoundingClientRect().top + scrollY))); return [c.slice(0, 3), c.slice(3)] })
    assert.equal(rows.flat().length, 6); for (const row of rows) for (let k = 0; k < 4; k++) assert.ok(Math.max(...row.map((c) => c[k])) - Math.min(...row.map((c) => c[k])) <= 1, JSON.stringify(row))
  }],
  ['removed sections stay removed', {}, async (p) => {
    await p.goto(base + '/'); for (const s of ['.strip', '.story', '.feed', '#our-story']) assert.equal(await p.locator(s).count(), 0, s)
    for (const t of ['A little happiness in every box', 'Fresh from the feed', 'Our Story', 'Treat yourself']) assert.equal(await p.getByText(t).count(), 0, t)
    const dead = await p.evaluate(() => [...document.querySelectorAll('a[href*="#"]')].map((a) => a.getAttribute('href').split('#')[1]).filter((id) => id && !document.getElementById(id))); assert.deepEqual(dead, [])
    assert.ok(await p.locator('footer a[href*="instagram.com"], #visit a[href*="instagram.com"]').count() >= 2)
  }],
  ['scrolling never freezes', { viewport: { width: 1440, height: 900 } }, async (p) => {
    await p.goto(base + '/'); await p.waitForTimeout(2500); await p.mouse.move(720, 450)
    await p.evaluate(() => { window.long = []; new PerformanceObserver((l) => window.long.push(...l.getEntries().map((e) => Math.round(e.duration)))).observe({ type: 'longtask' }) })
    for (let i = 0; i < 90; i++) { await p.mouse.wheel(0, 110); await p.waitForTimeout(40) }
    const long = await p.evaluate(() => window.long); assert.ok(Math.max(0, ...long) < 120, `tasks over 50 ms: ${long}`)
  }],
  ['hero: swipe on a phone', phone, async (p, c) => {
    await p.goto(base + '/'); await p.waitForTimeout(600); const t = await c.newCDPSession(p)
    const swipe = async (a, b) => { await t.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: a[0], y: a[1] }] }); for (let i = 1; i <= 6; i++) await t.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: a[0] + ((b[0] - a[0]) * i) / 6, y: a[1] + ((b[1] - a[1]) * i) / 6 }] }); await t.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) }
    await swipe([300, 330], [90, 340]); await p.waitForTimeout(300); assert.match(await name(p), /Biscoff/)
    await swipe([200, 500], [205, 200]); await p.waitForTimeout(500); assert.match(await name(p), /Biscoff/); assert.ok(await p.evaluate(() => scrollY) > 100, 'vertical swipe scrolls')
    // a slow drag on the cookie turns it and leaves the dessert alone
    await p.evaluate(() => scrollTo(0, 0)); await p.locator('.hero-picker button').first().tap(); await p.waitForSelector('.hero[data-live=true]'); await p.waitForTimeout(1500); const r = await p.locator('.hero-grab').boundingBox(), y = r.y + r.height / 2
    await t.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 120, y }] }); await p.waitForTimeout(260); for (let i = 1; i <= 8; i++) { await t.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 120 + i * 14, y }] }); await p.waitForTimeout(30) }
    assert.ok(Math.abs(await p.evaluate(() => Number(document.querySelector('.hero [data-angle]').dataset.angle))) > 0.4, 'drag turns the cookie'); await t.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); assert.match(await name(p), /Lava/)
  }],
  ['menu: search, filters, empty state', {}, async (p) => {
    await p.goto(base + '/menu'); await p.locator('.item').first().waitFor(); assert.equal(await p.locator('.item').count(), 19)
    const s = p.getByRole('searchbox', { name: 'Search the menu' }); await s.fill('biscoff'); assert.equal(await p.locator('.item').count(), 2); await s.fill('pizza'); await p.getByText('Nothing called “pizza”.').waitFor(); await p.getByRole('button', { name: 'Show the whole menu' }).click(); assert.equal(await p.locator('.item').count(), 19)
    await p.locator('.menu-dock').getByRole('button', { name: 'Cheesecakes' }).click(); await p.waitForURL('**category=cheesecakes'); assert.equal(await p.locator('.item').count(), 4); await p.locator('.menu-dock').getByRole('button', { name: 'All', exact: true }).click(); await p.locator('.menu-stage').nth(4).waitFor(); assert.equal(await p.locator('.item').count(), 19)
  }],
  ['cart: add, change, remove, persist, WhatsApp text', {}, async (p, c) => {
    await p.goto(base + '/menu?item=kinder-triple-chocolate-brownie'); const d = p.getByRole('dialog', { name: 'Kinder Triple Chocolate Brownie' })
    await d.getByRole('button', { name: /One more/ }).click(); await d.getByRole('button', { name: /Add to box/ }).click(); await p.keyboard.press('Escape'); assert.match(await bag(p), /2 items/)
    await p.locator('.item', { hasText: 'Iced Latte' }).getByRole('button', { name: /^Add:/ }).click(); assert.match(await bag(p), /3 items/)
    await p.reload(); assert.match(await bag(p), /3 items/); await p.waitForTimeout(500); await p.mouse.wheel(0, -200); await p.locator('[data-bag]').click(); const cart = p.getByRole('dialog', { name: 'Your Sugar Box' }); assert.match(await cart.getByTestId('subtotal').textContent(), /773/)
    await cart.getByRole('button', { name: 'One more Iced Latte' }).click(); assert.match(await cart.getByTestId('subtotal').textContent(), /948/); await cart.getByRole('button', { name: 'One less Iced Latte' }).click()
    await cart.getByRole('textbox').fill('Less ice'); assert.match(await cart.getByRole('link', { name: 'Swiggy' }).getAttribute('href'), /swiggy\.com\/city\/jaipur\/thesugarbox/); assert.match(await cart.getByRole('link', { name: 'Zomato' }).getAttribute('href'), /zomato\.com\/jaipur\/the-sugar-box/)
    await cart.getByRole('button', { name: 'Continue on WhatsApp' }).click(); const w = p.getByRole('dialog', { name: 'WhatsApp message preview' }), text = await w.getByTestId('wa-text').textContent()
    assert.equal(text, 'Hi The Sugar Box!\n\nI would like to order:\n\n2 × Kinder Triple Chocolate Brownie\n1 × Iced Latte\n\nNote: Less ice\n\nPlease confirm availability, final pricing and delivery options.')
    const u = new URL(await w.getByRole('link', { name: 'Open WhatsApp' }).getAttribute('href')); assert.equal(u.origin + u.pathname, 'https://wa.me/918302423275'); assert.equal(u.searchParams.get('text'), text); assert.equal(c.pages().length, 1)
    await p.keyboard.press('Escape'); await cart.getByRole('button', { name: /^Remove Kinder/ }).click(); await cart.getByRole('button', { name: /^Remove Iced/ }).click(); await cart.getByText('It’s empty in here.').waitFor()
    await p.evaluate(() => localStorage.setItem('sugarbox:cart:v1', '{broken')); await p.reload(); assert.match(await bag(p), /0 items/)
  }],
  ['gifting: four steps to a message', {}, async (p) => {
    await p.goto(base + '/gifting'); const next = p.getByRole('button', { name: 'Next' }); await next.click(); await p.getByRole('alert').getByText('Choose an occasion').waitFor()
    await p.getByRole('button', { name: 'Birthday' }).click(); await next.click(); await next.click(); await p.getByRole('alert').getByText('Pick at least one').waitFor(); await p.getByRole('button', { name: 'Nutella Bombolini' }).click(); await next.click()
    await p.getByLabel('Roughly how many boxes?').fill('12'); await p.getByLabel('When do you need it?').fill('2020-01-01'); await next.click(); await p.getByRole('alert').getByText('That date has passed').waitFor(); await p.getByLabel('When do you need it?').fill('2030-02-14'); await next.click()
    await p.getByLabel('Message for the box').fill('Eat this first'); await p.getByRole('button', { name: 'See my message' }).click()
    const text = await p.locator('dialog[open]').getByTestId('wa-text').textContent(); for (const t of ['Occasion: Birthday', 'Desserts: Nutella Bombolini', 'Boxes: 12', 'Needed by: 14 February 2030', 'Message for the box: Eat this first']) assert.ok(text.includes(t), t)
  }],
  ['phone: menu, cart and dialogs', phone, async (p) => {
    await p.goto(base + '/'); await p.getByRole('button', { name: 'Open menu' }).tap(); const m = p.getByRole('dialog', { name: 'Menu' }); await m.getByRole('link', { name: 'Gifting' }).tap(); await p.waitForURL('**/gifting'); assert.equal(await p.locator('dialog[open]').count(), 0)
    await p.goto(base + '/menu'); await p.locator('.item').first().getByRole('button', { name: /^Add:/ }).tap(); await p.locator('[data-bag]').tap(); await p.waitForTimeout(900); const box = await p.locator(".cart").boundingBox(); assert.ok(Math.abs(box.x) < 1 && box.width < 391 && box.height < 845, JSON.stringify(box)); await p.getByRole('button', { name: 'Continue on WhatsApp' }).waitFor()
  }],
  ['links, map and sound', {}, async (p) => {
    await p.goto(base + '/'); const s = p.getByRole('button', { name: 'Sound' }); assert.equal(await s.getAttribute('aria-pressed'), 'false'); await s.click(); assert.equal(await s.getAttribute('aria-pressed'), 'true'); await p.reload(); assert.equal(await s.getAttribute('aria-pressed'), 'true'); await s.click()
    await p.locator('#visit').scrollIntoViewIfNeeded(); await p.locator('.visit-map iframe').waitFor({ state: 'attached' }); assert.equal(await p.getByRole('link', { name: 'Get directions' }).getAttribute('href'), 'https://maps.app.goo.gl/1LZjWbSVANsrFTwb6')
    for (const a of await p.locator('a[target=_blank]').all()) assert.match(await a.getAttribute('rel'), /noopener/)
  }],
  ['reduced motion', { reducedMotion: 'reduce' }, async (p) => {
    await p.goto(base + '/'); await p.locator('.hero-picker button').nth(1).click(); await p.waitForTimeout(100); assert.equal(await p.locator('.hero-word > span').nth(1).evaluate((e) => getComputedStyle(e).visibility + getComputedStyle(e).opacity), 'visible1'); assert.equal(await p.locator('.hero canvas').count(), 0)
    await p.locator('.inside').scrollIntoViewIfNeeded(); await p.waitForFunction(() => { const c = document.querySelector('.inside canvas'); return c.getContext('2d').getImageData(500, 360, 1, 1).data[3] > 0 })
  }],
  ['no WebGL', {}, async (p) => {
    await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a) } })
    await p.goto(base + '/'); await p.waitForTimeout(2500); assert.equal(await p.evaluate(() => [...document.fonts].filter((f) => f.status === 'error').length), 0); assert.equal(await p.locator('.hero').getAttribute('data-live'), 'false'); assert.ok(await p.locator('.hero-product').first().locator('img').isVisible()); assert.equal(await p.getByRole('button', { name: 'Walk through in 3D' }).count(), 0)
    await p.goto(base + '/gifting'); await p.locator('.giftbox img[data-on=true]').waitFor()
  }],
  ...[[360, 800], [390, 844], [430, 932], [768, 1024], [1024, 768], [1366, 768], [1440, 900], [1920, 1080], [2560, 1440]].map(([w, h]) => [`${w} x ${h}: no sideways overflow, hero fits`, { viewport: { width: w, height: h }, isMobile: w < 800, hasTouch: w < 800 }, async (p) => {
    for (const r of ['/', '/menu', '/gifting']) { await p.goto(base + r); await p.waitForTimeout(500); const wide = await p.evaluate(() => { const d = document.documentElement; return d.scrollWidth - d.clientWidth }); assert.ok(wide <= 0, `${r} is ${wide}px too wide`)
      if (r === '/') { const o = await p.evaluate(() => { const R = (s) => document.querySelector(s).getBoundingClientRect(), all = [...document.querySelectorAll('.hero-info > div')].map((e) => e.getBoundingClientRect()), a = R('.hero-info .btn'), k = R('.hero-picker'), n = R('.nav'), words = [...document.querySelectorAll('.hero-word > span')].map((e) => e.getBoundingClientRect()); return { button: a.bottom <= innerHeight, top: all.every((t) => t.top >= n.bottom), clear: all.every((t) => t.bottom <= k.top + 1 || t.right < k.left), words: words.every((w) => w.left >= 0 && w.right <= innerWidth) } }); assert.deepEqual(o, { button: true, top: true, clear: true, words: true }) } }
  }]),
]
// three at a time keeps the graphics card responsive
const only = process.argv[3], queue = jobs.filter((j) => !only || j[0].includes(only)); await Promise.all(Array.from({ length: 3 }, async () => { while (queue.length) await check(...queue.shift()) }))
for (const [n, r] of results) console.log(r === 'pass' ? '✓' : '✗', n, r === 'pass' ? '' : '\n   ' + r)
console.log(`${results.filter((r) => r[1] === 'pass').length} of ${results.length} passed`); await browser.close(); process.exitCode = results.every((r) => r[1] === 'pass') ? 0 : 1

import assert from 'node:assert/strict'
import test from 'node:test'
import { nearest } from '../src/utils/frames.ts'
import { spinStep, TURN_SECONDS } from '../src/utils/spin.ts'
import { nextRatio, startRatio } from '../src/utils/quality.ts'
import { parseCart, withQuantity } from '../src/services/cart.ts'
import { clock, openState } from '../src/utils/hours.ts'
import { choosePrice } from '../src/utils/choosePrice.ts'
import { findProducts } from '../src/utils/search.ts'
import { giftMessage, orderMessage, whatsAppUrl } from '../src/services/whatsapp.ts'

const known = (s: string) => ['a', 'b'].includes(s)
test('broken or stale carts recover', () => {
  for (const raw of [null, '', '{', '[]', '7', '{"lines":5}']) assert.deepEqual(parseCart(raw, known), { lines: [], notes: '' })
  const raw = JSON.stringify({ lines: [{ slug: 'a', quantity: 2 }, { slug: 'a', quantity: 9 }, { slug: 'gone', quantity: 1 }, { slug: 'b', quantity: -1 }, { slug: 'b', quantity: 1.5 }, null], notes: 3 })
  assert.deepEqual(parseCart(raw, known), { lines: [{ slug: 'a', quantity: 2 }], notes: '' })
})
test('quantities add, clamp and remove', () => {
  let s = withQuantity({ lines: [], notes: '' }, 'a', 2)
  s = withQuantity(s, 'b', 500)
  assert.deepEqual(s.lines, [{ slug: 'a', quantity: 2 }, { slug: 'b', quantity: 50 }])
  assert.deepEqual(withQuantity(s, 'a', 0).lines, [{ slug: 'b', quantity: 50 }])
})
test('WhatsApp text matches the agreed format and survives encoding', () => {
  const text = orderMessage([{ slug: 'a', quantity: 2 }, { slug: 'b', quantity: 1 }], (s) => (s === 'a' ? 'Kinder Triple Chocolate Brownie' : 'Café Frappe & more'), ' Less ice? ')
  assert.equal(text, 'Hi The Sugar Box!\n\nI would like to order:\n\n2 × Kinder Triple Chocolate Brownie\n1 × Café Frappe & more\n\nNote: Less ice?\n\nPlease confirm availability, final pricing and delivery options.')
  assert.equal(new URL(whatsAppUrl('918302423275', text)).searchParams.get('text'), text)
})
test('gift enquiries leave out blank answers', () => {
  const text = giftMessage({ occasion: 'Birthday', desserts: ['a'], boxes: '', budget: '', date: '2027-01-02', message: ' ', notes: '' }, () => 'Brownie')
  assert.match(text, /Occasion: Birthday\nDesserts: Brownie\nNeeded by: 2027-01-02\n\n/)
  assert.doesNotMatch(text, /Boxes|Budget|Notes/)
})
test('search needs every word and puts name matches first', () => {
  const list = [{ name: 'Café Frappe', category: 'beverages', description: 'Coffee and ice' }, { name: 'Nutella Bombolini', category: 'desserts', description: 'Filled' }, { name: 'Lava Bomb', category: 'cookies', description: 'Filled with Nutella' }] as const
  const find = (q: string) => findProducts([...list], q, (id) => id).map((p) => p.name)
  assert.deepEqual(find('cafe'), ['Café Frappe']); assert.deepEqual(find('NUTELLA filled'), ['Nutella Bombolini', 'Lava Bomb']); assert.deepEqual(find('nutella'), ['Nutella Bombolini', 'Lava Bomb']); assert.deepEqual(find('pizza'), [])
})
test('opening hours follow Jaipur time', () => {
  const at = (iso: string) => openState(business, new Date(iso)), business = [{ days: [1, 2, 3, 4, 5], open: '13:00', close: '23:00' }, { days: [6, 0], open: '12:30', close: '23:00' }]
  assert.deepEqual(at('2026-12-23T07:29:00Z'), { open: false, opens: '13:00' }) // Wed 12:59
  assert.deepEqual(at('2026-12-23T07:30:00Z'), { open: true, until: '23:00' })
  assert.deepEqual(at('2026-12-26T07:00:00Z'), { open: true, until: '23:00' }) // Sat 12:30
  assert.deepEqual(at('2026-12-23T17:30:00Z'), { open: false, opens: undefined })
  assert.equal(clock('12:30'), '12:30 pm'); assert.equal(clock('23:00'), '11 pm')
})
test('delivery prices never reach production', () => {
  const p = { referencePrice: 299, approvedPrice: null }, f = { showReferencePrices: true, showApprovedPrices: true }
  assert.equal(choosePrice(p, { ...f, demoMode: false }), null); assert.deepEqual(choosePrice(p, { ...f, demoMode: true }), { amount: 299, indicative: true }); assert.deepEqual(choosePrice({ ...p, approvedPrice: 280 }, { ...f, demoMode: false }), { amount: 280, indicative: false })
})

test('3D scenes start sensibly for the device and only ever step down', () => {
  assert.equal(startRatio(2, { cores: 16, memory: 8, phone: false }), 1.5); assert.equal(startRatio(3, { cores: 8, memory: 8, phone: true }), 1.25); assert.equal(startRatio(2, { cores: 4, memory: 8, phone: false }), 1); assert.equal(startRatio(1, { cores: 16, memory: 8, phone: false }), 1)
  assert.equal(nextRatio(1.5, 9), 1.5); assert.equal(nextRatio(1.5, 30), 1.25); assert.equal(nextRatio(0.8, 60), 0.8)
})
test('the cookie sequence shows the closest frame that has arrived', () => {
  assert.equal(nearest([], 5), -1); assert.equal(nearest([0, 10, 20], 13), 10); assert.equal(nearest([0, 10, 20], 16), 20)
})

test('the cookie spins at the same speed on any screen and settles without unwinding', () => {
  const turn = Math.PI * 2
  for (const hz of [30, 60, 144]) {
    const s = { angle: -0.5, speed: 0, target: null }
    for (let i = 0; i < hz * TURN_SECONDS * 2; i++) spinStep(s, true, -0.5, 1 / hz)
    const left = s.angle; assert.ok(Math.abs(left + 0.5 - turn * 2) < 0.2, `${hz}: ${left}`)
    let n = 0; while (spinStep(s, false, -0.5, 1 / hz) && n++ < hz * 5); assert.ok(n < hz * 4 && s.angle === -0.5 && s.speed === 0)
  }
  // let go just past half a turn: it carries on to the next full turn, never back
  const s = { angle: 3.2, speed: 1.1, target: null }, seen = [3.2]; for (let i = 0; i < 400; i++) { if (!spinStep(s, false, -0.5, 1 / 60)) break; seen.push(s.angle) }
  assert.ok(Math.max(...seen) > 5.7 && Math.min(...seen.slice(0, -1)) >= 3.2)
})

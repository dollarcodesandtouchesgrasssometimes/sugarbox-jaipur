import type { CartLine, GiftEnquiry } from '../types/index.ts'

export function orderMessage(lines: CartLine[], nameOf: (slug: string) => string, notes: string): string {
  const items = lines.map((l) => `${l.quantity} × ${nameOf(l.slug)}`).join('\n')
  const note = notes.trim() ? `\n\nNote: ${notes.trim()}` : ''
  return `Hi The Sugar Box!\n\nI would like to order:\n\n${items}${note}\n\nPlease confirm availability, final pricing and delivery options.`
}

export function giftMessage(g: GiftEnquiry, nameOf: (slug: string) => string): string {
  const rows: [string, string][] = [['Occasion', g.occasion], ['Desserts', g.desserts.map(nameOf).join(', ')], ['Boxes', g.boxes], ['Budget', g.budget], ['Needed by', g.date], ['Message for the box', g.message], ['Notes', g.notes]]
  const body = rows.filter(([, v]) => v.trim()).map(([k, v]) => `${k}: ${v.trim()}`).join('\n')
  return `Hi The Sugar Box!\n\nI would like to plan a gift.\n\n${body}\n\nPlease let me know what is possible, with pricing and delivery options.`
}

export const whatsAppUrl = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`

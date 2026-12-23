import type { Product } from '../types/index.ts'

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

/** Every word typed must appear somewhere in the name, category or description. Name matches come first. */
export function findProducts<T extends Pick<Product, 'name' | 'description' | 'category'>>(list: T[], query: string, categoryName: (id: Product['category']) => string): T[] {
  const words = plain(query).split(/\s+/).filter(Boolean)
  return list.filter((p) => { const t = plain(`${p.name} ${categoryName(p.category)} ${p.description}`); return words.every((w) => t.includes(w)) })
    .sort((a, b) => Number(words.every((w) => plain(b.name).includes(w))) - Number(words.every((w) => plain(a.name).includes(w))))
}

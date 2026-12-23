import { features } from '@/config/features'
import type { Product } from '@/types'
import { choosePrice, type Price } from './choosePrice'

export const priceOf = (p: Pick<Product, 'referencePrice' | 'approvedPrice'>): Price | null => choosePrice(p, features)
export const rupees = (n: number) => '₹' + n.toLocaleString('en-IN')
export const priceLabel = (p: Price | null) => (p ? rupees(p.amount) : 'Ask for price')

export type CategoryId = 'brownies' | 'cheesecakes' | 'cookies' | 'desserts' | 'beverages'

export interface Picture {
  /** Path without size or extension, e.g. /demo-media/products/kunafa-brownie */
  src: string
  widths: number[]
  width: number
  height: number
  alt: string
  /** 'concept' = our own render, 'listing' = the business's photo, awaiting written approval */
  origin: 'concept' | 'listing'
}

export interface Product {
  id: string
  slug: string
  name: string
  category: CategoryId
  description: string
  /** Seen on a delivery platform. Shown only in the private demo. */
  referencePrice: number
  /** The owner's confirmed direct-order price. Production shows only this. */
  approvedPrice: number | null
  image: Picture | null
  gallery: Picture[]
  modelUrl: string | null
  featured: boolean
  available: boolean
  seasonal: boolean
  displayOrder: number
  accentColour: string
  backgroundColour: string
}

export interface Category { id: CategoryId; name: string; line: string; heroSlug: string; background: string; ink: string; word: string }

export interface GalleryItem { id: string; type: 'image' | 'video'; picture: Picture; videoUrl?: string; href: string; caption: string }

export interface Review { author: string; text: string; url: string; approvedForReuse: boolean }

export interface CartLine { slug: string; quantity: number }

export interface GiftEnquiry { occasion: string; desserts: string[]; boxes: string; budget: string; date: string; message: string; notes: string }

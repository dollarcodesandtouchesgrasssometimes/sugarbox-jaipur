import type { Product } from '@/types'
import { listing, own } from './pictures'

/**
  Menu source of truth. To change an item, edit it here and nowhere else.
  referencePrice: read from Zomato on 23 December 2026 (Iced Latte from Swiggy); demo only.
  approvedPrice: fill in once the owner confirms a direct-order price.
*/
type Entry = Omit<Product, 'id' | 'displayOrder' | 'image' | 'tile' | 'gallery'> & { alt: string; ownImage?: string }

const entries: Entry[] = [
  { slug: 'kinder-triple-chocolate-brownie', name: 'Kinder Triple Chocolate Brownie', category: 'brownies', referencePrice: 299, approvedPrice: null,
    description: 'A fudgy brownie bowl under Kinder, chocolate chips and a drizzle of white chocolate.',
    alt: 'Brownie bowl topped with chocolate crumble, chips and a crisp chocolate ball', modelUrl: null, featured: true, available: true, seasonal: false, accentColour: '#c58b52', backgroundColour: '#301914' },
  { slug: 'nutella-rocher-brownie-tub', name: 'Nutella Rocher Brownie Tub', category: 'brownies', referencePrice: 349, approvedPrice: null,
    description: 'Soft brownie sunk in Nutella, with whole Ferrero Rocher pressed on top.',
    alt: 'Brownie tub covered in glossy hazelnut chocolate with Rocher and biscuit eggs', modelUrl: null, featured: true, available: true, seasonal: false, accentColour: '#c58b52', backgroundColour: '#4a1f12' },
  { slug: 'kunafa-brownie', name: 'Kunafa Brownie', category: 'brownies', referencePrice: 299, approvedPrice: null,
    description: 'Brownie, a crunchy kunafa layer with pistachio, then milk and dark chocolate.',
    alt: 'Chocolate dessert in a dark glass, rimmed with golden kunafa strands', modelUrl: null, featured: true, available: true, seasonal: false, accentColour: '#d98a2b', backgroundColour: '#51080d' },
  { slug: 'kitkat-brownie-tub', name: 'KitKat Brownie Tub', category: 'brownies', referencePrice: 299, approvedPrice: null,
    description: 'Dark chocolate brownie crowded with KitKat pieces. Mind the snap.',
    alt: 'Brownie tub topped with a KitKat finger and chopped wafer pieces', modelUrl: null, featured: false, available: true, seasonal: false, accentColour: '#b3202c', backgroundColour: '#3a1a12' },
  { slug: 'oreo-crunch-brownie-tub', name: 'Oreo Crunch Brownie Tub', category: 'brownies', referencePrice: 279, approvedPrice: null,
    description: 'White and dark chocolate over brownie, finished with plenty of Oreo.',
    alt: 'Brownie tub with crushed Oreo and white chocolate swirls', modelUrl: null, featured: false, available: true, seasonal: false, accentColour: '#e9dccb', backgroundColour: '#26191a' },
  { slug: 'strawberry-triple-chocolate-brownie', name: 'Strawberry Triple Chocolate Brownie', category: 'brownies', referencePrice: 375, approvedPrice: null,
    description: 'Dark, milk and white chocolate on brownie, with sliced strawberries all the way across.',
    alt: 'Brownie tub covered with sliced strawberries and chocolate drizzle', modelUrl: null, featured: false, available: true, seasonal: true, accentColour: '#d98f91', backgroundColour: '#6b0f1a' },
  { slug: 'nutella-strawberry-brownie', name: 'Nutella Strawberry Brownie', category: 'brownies', referencePrice: 425, approvedPrice: null,
    description: 'Fudgy brownie, a thick layer of Nutella and fresh strawberries on top.',
    alt: 'Brownie tub with strawberries, hazelnut chocolate and white drizzle', modelUrl: null, featured: false, available: true, seasonal: true, accentColour: '#d98f91', backgroundColour: '#7a1424' },
  { slug: 'biscoff-baked-cheesecake', name: 'Biscoff Baked Cheesecake', category: 'cheesecakes', referencePrice: 249, approvedPrice: null,
    description: 'A baked slice with caramelised Biscoff running down the sides and a biscuit on top.',
    alt: 'Slice of baked cheesecake with caramel biscuit topping on a black plate', modelUrl: null, featured: true, available: true, seasonal: false, accentColour: '#b5662a', backgroundColour: '#e3bd8d' },
  { slug: 'nutella-baked-cheesecake', name: 'Nutella Baked Cheesecake', category: 'cheesecakes', referencePrice: 239, approvedPrice: null,
    description: 'Baked cheesecake on a biscuit base, piped edge to edge with Nutella.',
    alt: 'Slice of cheesecake with piped hazelnut chocolate on a black plate', modelUrl: null, featured: false, available: true, seasonal: false, accentColour: '#c58b52', backgroundColour: '#4a1f12' },
  { slug: 'biscoff-tiramisu-cheesecake-tub', name: 'Biscoff Tiramisu Cheesecake Tub', category: 'cheesecakes', referencePrice: 299, approvedPrice: null,
    description: 'Coffee-soaked layers and soft cream under a deep crumble of Biscoff.',
    alt: 'Layered tiramisu tub covered with biscuit crumb', modelUrl: null, featured: false, available: true, seasonal: false, accentColour: '#b5662a', backgroundColour: '#d9ae7c' },
  { slug: 'nutella-strawberry-cheesecake', name: 'Nutella Strawberry Cheesecake', category: 'cheesecakes', referencePrice: 299, approvedPrice: null,
    description: 'Creamy cheesecake, Nutella, and as many strawberries as the slice can hold.',
    alt: 'Cheesecake slice piled with chopped strawberries in a blue gingham tray', modelUrl: null, featured: false, available: true, seasonal: true, accentColour: '#7db6d6', backgroundColour: '#d98f91' },
  { slug: 'nutella-cookie-lava-bomb', name: 'Nutella Cookie Lava Bomb', category: 'cookies', referencePrice: 349, approvedPrice: null,
    description: 'A giant warm cookie filled with Nutella, with chocolate sauce and vanilla ice cream.',
    alt: 'Large chocolate chip cookie on a black plate with melted chocolate', modelUrl: '/assets/models/cookie.glb', featured: true, available: true, seasonal: false, accentColour: '#c58b52', backgroundColour: '#780b12', ownImage: 'lava-cookie' },
  { slug: 'nutella-cookie-tin', name: 'Nutella Cookie Tin', category: 'cookies', referencePrice: 299, approvedPrice: null,
    description: 'Soft cookie baked in a gold tin, with Nutella tucked right through it.',
    alt: 'Gold tin filled with soft cookie and melted chocolate', modelUrl: null, featured: false, available: true, seasonal: false, accentColour: '#c79a45', backgroundColour: '#51080d' },
  { slug: 'death-by-truffle-pot', name: 'Death By Truffle Pot', category: 'desserts', referencePrice: 179, approvedPrice: null,
    description: 'Brownie and chocolate truffle, layered in a pot. The name is a fair warning.',
    alt: 'Clear pot of layered brownie and truffle', modelUrl: null, featured: false, available: true, seasonal: false, accentColour: '#7f9a4a', backgroundColour: '#260609' },
  { slug: 'nutella-bombolini', name: 'Nutella Bombolini', category: 'desserts', referencePrice: 299, approvedPrice: null,
    description: 'Fluffy filled doughnuts, sugar-dusted, with Nutella that will not stay inside.',
    alt: 'Sugar-dusted bombolini with hazelnut chocolate spilling out', modelUrl: null, featured: true, available: true, seasonal: false, accentColour: '#c98238', backgroundColour: '#d98f91' },
  { slug: 'cafe-frappe', name: 'Café Frappe', category: 'beverages', referencePrice: 169, approvedPrice: null,
    description: 'Coffee, milk and ice, blended until smooth.',
    alt: 'Iced coffee frappe in a Sugar Box cup', modelUrl: null, featured: false, available: true, seasonal: false, accentColour: '#b98a5c', backgroundColour: '#d9b48a' },
  { slug: 'chameleon-beverage', name: 'Chameleon Beverage', category: 'beverages', referencePrice: 199, approvedPrice: null,
    description: 'The one that changes colour. Order it for the look, finish it for the taste.',
    alt: 'Violet and white layered iced drink in a Sugar Box cup', modelUrl: null, featured: false, available: true, seasonal: false, accentColour: '#6b3fa8', backgroundColour: '#c9aed6' },
  { slug: 'chocolate-shake', name: 'Chocolate Shake', category: 'beverages', referencePrice: 199, approvedPrice: null,
    description: 'Thick, cold and properly chocolatey.',
    alt: 'Chocolate shake in a Sugar Box cup', modelUrl: null, featured: false, available: true, seasonal: false, accentColour: '#8a5138', backgroundColour: '#c99a84' },
  { slug: 'iced-latte', name: 'Iced Latte', category: 'beverages', referencePrice: 175, approvedPrice: null,
    description: 'Espresso over cold milk and ice.',
    alt: 'Iced latte in a Sugar Box cup', modelUrl: null, featured: false, available: true, seasonal: false, accentColour: '#a8703f', backgroundColour: '#dcc3a1' },
]

export const products: Product[] = entries.map(({ alt, ownImage, ...p }, i) => {
  const cutout = listing(`cut:${p.slug}`, alt)
  const scene = listing(`scene:${p.slug}`, alt)
  const image = cutout ?? (ownImage ? own(ownImage, alt) : null)
  return { ...p, id: p.slug, displayOrder: i, image, tile: listing(`tile:${p.slug}`, alt) ?? (ownImage ? own(`tile-${ownImage}`, alt) : null), gallery: [image, scene].filter((x) => x !== null) }
})

export const productBySlug = new Map(products.map((p) => [p.slug, p]))

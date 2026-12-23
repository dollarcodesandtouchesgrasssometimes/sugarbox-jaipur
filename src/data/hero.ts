/** Hero order, copy, palettes and ingredient placement. x and y are % of the hero; size is % of the screen's shorter side. At most three ingredients, two on phones. */
export type IngredientModel = 'choc0' | 'choc1' | 'hazelnut' | 'biscuit' | 'biscuit_half' | 'wafer' | 'strawberry' | 'strawberry_half' | 'shaving' | 'cookie2_fragA'
export interface Ingredient { model: IngredientModel; x: number; y: number; size: number; rot: [number, number, number]; mobile?: { x: number; y: number; size: number } }
export interface HeroSlide { slug: string; enabled: boolean; /** wordSize is in vw on desktop, wordSizeMobile in vw on phones */ word: string; wordSize: number; wordSizeMobile: number; copy: string; background: string; glow: string; wordColour: string; ink: string; tone: 'dark' | 'light'; scale: number; /** raises the dessert into the word, % of the stage height */ lift: number; /** nudges only the still picture down, to sit where the 3D model does, % */ drop?: number; ingredients: Ingredient[] }

const all: HeroSlide[] = [
  {
    slug: 'nutella-cookie-lava-bomb', enabled: true, word: 'Cookie Lava', wordSize: 12.6, wordSizeMobile: 14.8, scale: 1, lift: 11, drop: 8, copy: 'A warm cookie, a molten centre and a little bit of chaos.',
    background: '#4a070d', glow: '#8d1721', wordColour: '#fff5e6', ink: '#fff5e6', tone: 'dark',
    ingredients: [
      { model: 'hazelnut', x: 28, y: 43, size: 6.5, rot: [0.5, 0.2, 0.6], mobile: { x: 90, y: 27, size: 7 } },
      { model: 'choc0', x: 70.5, y: 40, size: 9.5, rot: [0.4, 0.8, 0.2], mobile: { x: 9, y: 50, size: 9 } },
      { model: 'cookie2_fragA', x: 68, y: 84, size: 10, rot: [0.7, 0.4, 0.3] },
    ],
  },
  {
    slug: 'biscoff-baked-cheesecake', enabled: true, word: 'Biscoff', wordSize: 15.2, wordSizeMobile: 22, scale: 0.98, lift: 5, copy: 'Creamy cheesecake meets that unmistakable biscuit crunch.',
    background: '#cfa472', glow: '#efd7b1', wordColour: '#fffbf5', ink: '#301914', tone: 'light',
    ingredients: [
      { model: 'biscuit', x: 29.5, y: 46, size: 13, rot: [0.7, 0.5, 0.5], mobile: { x: 90, y: 26, size: 13 } },
      { model: 'biscuit_half', x: 71, y: 41, size: 12, rot: [0.5, -0.5, -0.4], mobile: { x: 9, y: 50, size: 11 } },
      { model: 'biscuit_half', x: 67, y: 85, size: 9, rot: [1, 0.3, 2.3] },
    ],
  },
  {
    slug: 'kinder-triple-chocolate-brownie', enabled: true, word: 'Triple Choc', wordSize: 13, wordSizeMobile: 15.2, scale: 0.95, lift: 0, copy: 'Three times the chocolate. Exactly as it should be.',
    background: '#24120e', glow: '#5c3225', wordColour: '#e6bd92', ink: '#fff5e6', tone: 'dark',
    ingredients: [
      { model: 'wafer', x: 29.5, y: 46, size: 13, rot: [0.6, 0.6, 0.4], mobile: { x: 90, y: 26, size: 12 } },
      { model: 'choc0', x: 70.5, y: 41, size: 10, rot: [0.6, 0.2, 0.9], mobile: { x: 9, y: 50, size: 9 } },
      { model: 'choc1', x: 67, y: 85, size: 8, rot: [0.3, 0.9, 0.1] },
    ],
  },
  {
    slug: 'nutella-strawberry-brownie', enabled: true, word: 'Strawberry', wordSize: 12.9, wordSizeMobile: 15.1, scale: 0.84, lift: 0, copy: 'Fresh berry notes and rich chocolate in every bite.',
    background: '#520d19', glow: '#8c2636', wordColour: '#ffe3dc', ink: '#fff5e6', tone: 'dark',
    ingredients: [
      { model: 'strawberry', x: 30, y: 46, size: 12, rot: [0.5, 0.2, 2.6], mobile: { x: 90, y: 27, size: 11 } },
      { model: 'strawberry_half', x: 70, y: 41, size: 12, rot: [0.25, 0.35, -0.4], mobile: { x: 9, y: 50, size: 11 } },
      { model: 'shaving', x: 67.5, y: 85, size: 7, rot: [0.7, 0.4, 0.4] },
    ],
  },
]
/** Set `enabled: false` to rest a seasonal product. */
export const heroSlides = all.filter((s) => s.enabled)

/** Hero order, copy, palettes and ingredient placement. x and y are % of the hero; size is % of the screen's shorter side. */
export type IngredientModel = 'choc0' | 'choc1' | 'hazelnut' | 'biscuit' | 'biscuit_half' | 'wafer' | 'strawberry' | 'strawberry_half' | 'shaving' | 'cookie2_fragA' | 'cookie2_fragB'
export interface Ingredient { model: IngredientModel; x: number; y: number; size: number; rot: [number, number, number]; mobile?: { x: number; y: number; size?: number } | false }
export interface HeroSlide { slug: string; enabled: boolean; word: string; wordSize: number; copy: string; background: string; glow: string; wordColour: string; ink: string; tone: 'dark' | 'light'; scale: number; /** nudges the still picture down, % of the stage height */ drop?: number; ingredients: Ingredient[] }

const all: HeroSlide[] = [
  {
    slug: 'nutella-cookie-lava-bomb', enabled: true, word: 'COOKIE LAVA', wordSize: 23.8, scale: 1, drop: 9.5, copy: 'A warm cookie, a molten centre and a little bit of chaos.',
    background: '#780b12', glow: '#b31d26', wordColour: '#fff5e6', ink: '#fff5e6', tone: 'dark',
    ingredients: [
      { model: 'cookie2_fragA', x: 27, y: 27, size: 19, rot: [0.7, 0.4, 0.3], mobile: { x: 14, y: 21 } },
      { model: 'hazelnut', x: 36, y: 15, size: 8, rot: [0.5, 0.2, 0.6], mobile: { x: 93, y: 14 } },
      { model: 'choc0', x: 72, y: 20, size: 15, rot: [0.4, 0.8, 0.2], mobile: { x: 87, y: 24 } },
      { model: 'cookie2_fragB', x: 76, y: 73, size: 21, rot: [0.6, -0.5, -0.3], mobile: { x: 88, y: 55, size: 17 } },
      { model: 'hazelnut', x: 67, y: 86, size: 11, rot: [1.2, 0.4, 0], mobile: false },
      { model: 'choc1', x: 33, y: 84, size: 12, rot: [0.2, 1.1, 0.5], mobile: { x: 9, y: 55, size: 11 } },
    ],
  },
  {
    slug: 'biscoff-baked-cheesecake', enabled: true, word: 'BISCOFF', wordSize: 34, scale: 1, copy: 'Creamy cheesecake meets that unmistakable biscuit crunch.',
    background: '#e2ba88', glow: '#f7e0bd', wordColour: '#fffbf5', ink: '#301914', tone: 'light',
    ingredients: [
      { model: 'biscuit', x: 27, y: 22, size: 24, rot: [0.7, 0.5, 0.5], mobile: { x: 9, y: 25, size: 20 } },
      { model: 'biscuit_half', x: 74, y: 19, size: 22, rot: [0.5, -0.5, -0.4], mobile: { x: 92, y: 24, size: 18 } },
      { model: 'biscuit_half', x: 32, y: 84, size: 17, rot: [1, 0.3, 2.3], mobile: { x: 10, y: 55, size: 15 } },
      { model: 'biscuit', x: 76, y: 78, size: 20, rot: [1.1, -0.3, -0.7], mobile: { x: 90, y: 56, size: 17 } },
      { model: 'biscuit_half', x: 62, y: 12, size: 9, rot: [0.2, 1, 1], mobile: false },
    ],
  },
  {
    slug: 'kinder-triple-chocolate-brownie', enabled: true, word: 'TRIPLE CHOC', wordSize: 23.8, scale: 0.98, copy: 'Three times the chocolate. Exactly as it should be.',
    background: '#301914', glow: '#6a3a28', wordColour: '#dba066', ink: '#fff5e6', tone: 'dark',
    ingredients: [
      { model: 'wafer', x: 26, y: 23, size: 22, rot: [0.6, 0.6, 0.4], mobile: { x: 10, y: 25, size: 18 } },
      { model: 'choc0', x: 74, y: 18, size: 16, rot: [0.6, 0.2, 0.9], mobile: { x: 87, y: 23 } },
      { model: 'shaving', x: 37, y: 12, size: 9, rot: [0.6, 0, 1], mobile: { x: 91, y: 11 } },
      { model: 'choc1', x: 31, y: 84, size: 15, rot: [0.3, 0.9, 0.1], mobile: { x: 9, y: 55, size: 12 } },
      { model: 'wafer', x: 77, y: 76, size: 20, rot: [0.9, -0.6, -0.6], mobile: { x: 90, y: 56, size: 16 } },
      { model: 'choc0', x: 66, y: 88, size: 9, rot: [1.4, 0.2, 2], mobile: false },
    ],
  },
  {
    slug: 'nutella-strawberry-brownie', enabled: true, word: 'STRAWBERRY', wordSize: 24, scale: 0.86, copy: 'Fresh berry notes and rich chocolate in every bite.',
    background: '#8c1a2b', glow: '#cf5560', wordColour: '#ffd5cf', ink: '#fff5e6', tone: 'dark',
    ingredients: [
      { model: 'strawberry', x: 26, y: 24, size: 20, rot: [0.5, 0.2, 2.6], mobile: { x: 11, y: 25 } },
      { model: 'strawberry_half', x: 74, y: 20, size: 19, rot: [0.25, 0.35, -0.4], mobile: { x: 90, y: 24 } },
      { model: 'shaving', x: 63, y: 11, size: 9, rot: [0.7, 0.4, 0.4], mobile: false },
      { model: 'strawberry_half', x: 31, y: 83, size: 16, rot: [0.2, -0.4, 0.7], mobile: { x: 9, y: 55, size: 14 } },
      { model: 'strawberry', x: 77, y: 76, size: 21, rot: [0.6, -0.4, -2.4], mobile: { x: 90, y: 56, size: 17 } },
      { model: 'choc1', x: 67, y: 88, size: 9, rot: [0.4, 1, 0.8], mobile: false },
    ],
  },
]
/** Set `enabled: false` to rest a seasonal product. */
export const heroSlides = all.filter((s) => s.enabled)

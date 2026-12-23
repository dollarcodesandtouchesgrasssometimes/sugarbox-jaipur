import type { GalleryItem } from '@/types'
import { listing } from './pictures'

const post = (key: string, code: string, alt: string, caption: string): GalleryItem | null => {
  const picture = listing(`feed:${key}`, alt)
  return picture && { id: code, type: 'image', picture, href: `https://www.instagram.com/thesugarbox64/reel/${code}/`, caption }
}

/** For a reel, set type to 'video' and videoUrl to a compressed local file. It previews muted. */
export const gallery = [
  post('molten-scoop', 'DfJk67KPG8-', 'Ice cream scooped onto biscuit crumbs in a pink gingham tray', 'First, the ice cream'),
  post('strawberry-tub', 'DglHLohTvXW', 'Tub of brownie covered with strawberries and chocolate', 'Strawberry season'),
  post('swirl-tub', 'Dg2DUS8xAZz', 'Sugar Box tub with a marbled chocolate top', 'A tub with a good swirl'),
  post('cookie-tray', 'DghmRN2vj5H', 'Dark chocolate cookie lowered onto strawberries and cream', 'Then, the cookie'),
  post('tin', 'DhFhwIzxHWx', 'Gold tin of strawberry and hazelnut brownie', 'The gold tin'),
  post('swirl-top', 'Dg2C0-2x54n', 'Marbled chocolate brownie tub seen from above', 'From above'),
  post('gold-lid', 'Dg7jR0GxRI9', 'Hands opening a gold dessert tin', 'Lid off'),
  post('strawberry-slice', 'Dghb_vPvTjH', 'Slice piled with strawberries in a blue gingham tray', 'Hardly any room for the slice'),
].filter((x) => x !== null)

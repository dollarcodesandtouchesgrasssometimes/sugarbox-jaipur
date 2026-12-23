import type { Picture } from '@/types'
import { listing } from './pictures'

export type Vec = [number, number, number]
export interface PhotoView { name: string; picture: Picture; line: string }
export interface WalkView { name: string; from: Vec; at: Vec }

const view = (name: string, key: string, alt: string, line: string): PhotoView[] => { const picture = listing(`photo:${key}`, alt); return picture ? [{ name, picture, line }] : [] }

/** Real photographs of the café, from its public Google profile. */
export const photoViews: PhotoView[] = [
  ...view('The entrance', 'front-night', 'The Sugar Box shopfront lit up at night', 'Look for the lit sign on Central Spine.'),
  ...view('The mirror wall', 'mirror-wall', 'Tables beside a wall of mirrors inside the café', 'Mirrors, warm lamps and somewhere to sit.'),
  ...view('The shopfront', 'front-dark', 'The café front after dark with string lights', 'String lights come on after dark.'),
]

/** Camera stops for the 3D walkthrough, in metres. y is up and -z runs from the door towards the counter. */
export const walkViews: WalkView[] = [
  { name: 'Outside', from: [0, 1.6, 4.6], at: [0, 1.95, 0] },
  { name: 'The door', from: [0.1, 1.55, -0.8], at: [-0.1, 1.35, -6] },
  { name: 'The mirrors', from: [-1.15, 1.5, -1.6], at: [1.6, 1.35, -3.3] },
  { name: 'The counter', from: [0, 1.5, -3.6], at: [0, 1.25, -6.4] },
  { name: 'Looking back', from: [-0.2, 1.75, -5.3], at: [0.2, 1.35, 0] },
]
/** Point these at a scan or a panorama of the real room to replace the reconstruction. */
export const cafeModel = { glb: '/assets/models/cafe.glb', shell: '/assets/models/cafe-shell.webp', furniture: '/assets/models/cafe-furniture.webp', reflection: '/assets/models/cafe-reflection.webp', panorama: null as string | null }

# Reusing this for another client

Copy the folder without `node_modules`, `dist`, `demo-media` and `research`, then work down this list. Section components should rarely need editing for facts or prices.

| Step | File | Change |
|---|---|---|
| 1 | `src/config/brand.ts` | Name, taglines, statement, logo path. `logoUrl: null` gives a typed wordmark |
| 2 | `src/config/business.ts` | Address, map position, phone, WhatsApp, hours, rating, links |
| 3 | `src/styles/tokens.css` | Colours, type scale, spacing and typeface roles. Font files are listed in `FONTS` in `vite.config.ts` |
| 4 | `src/data/products.ts`, `src/data/categories.ts` | Menu. Category ids are typed in `src/types` |
| 5 | `src/data/hero.ts` | Four hero products: word, copy, colours, loose ingredients and their positions |
| 6 | `src/config/seo.ts` | Titles and descriptions |
| 7 | `src/config/features.ts` | Switch off what the client does not need |
| 8 | `src/data/{gallery,reviews,cafe}.ts` | Photographs, approved reviews, café views |
| 9 | `src/config/animation.ts` | Timings and easing |
| 10 | `index.html`, `public/favicon.svg`, `public/assets/og.jpg` | First-paint picture and title, icon, share picture |

## Written for The Sugar Box

These need new work for each client, not just new data:

- **`src/sections/storytelling/InsideCookie.tsx`** plays 71 frames (`sequenceFrames` in `src/config/animation.ts`) from `public/assets/sequence`. Render a new sequence, or remove the section from `src/pages/Home/index.tsx`.
- **`src/components/three/CafeWalk.tsx`** shows a model of this café. Never reuse it for another business. Set `enableCafeTour: false` until there is a new one.
- **`src/components/three/GiftBoxCanvas.tsx`** takes its logo and tagline from `brand.ts`. The box colour is in the component.
- **Section headings and copy** are in the section files, because they are written for this brand.

## Pictures

1. Put originals in `research/originals/`, cutouts in `research/cutouts/` and our own renders in `research/renders/`.
2. Edit the lists at the top of `scripts/generate-product-pictures.mjs` and run it. It writes WebP and AVIF sizes and `src/data/pictures.json`.
3. Pictures the client has not approved go to `demo-media/`, which the production build leaves out.

## 3D models

Put a GLB in `public/assets/models/` and add its name to `IngredientModel` in `src/data/hero.ts`. Compress it first:

```powershell
npx gltf-transform optimize in.glb out.glb --compress meshopt --texture-compress webp --texture-size 1024
```

Keep loose ingredients under 300 KB and a main product under 2 MB. The Blender scripts that made this set are in `research/blender/`.

## Before showing it to anyone

Run `npm test`, `npm run lint`, `npm run build` and `node scripts/browser-check.mjs`. The browser check names Sugar Box products, so update it with the new menu.

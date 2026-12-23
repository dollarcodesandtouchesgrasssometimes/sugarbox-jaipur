# The Sugar Box, private demo by Emerald Media

An unsolicited website proposal for The Sugar Box, Jaipur. It is not approved by the business, is hidden from search engines and has not been published anywhere.

## 1. Open it

```powershell
npm run build
```

```powershell
npm run preview
```

Then open **http://localhost:4183**. While editing, use `npm run dev` and http://localhost:5183 instead. On a new computer, install Node 22 or newer and run `npm install` first.

## 2. Where things are

| Folder | Contents |
|---|---|
| `src/config`, `src/data` | Business facts, menu, prices, hero, switches |
| `src/sections`, `src/pages`, `src/components` | The site itself |
| `public/assets` | Our own 3D models, renders and pictures |
| `demo-media` | The business's photographs. **Not approved, demo only** |
| `research` | Originals, cutouts and the scripts that made the 3D |

Guides: [pitch](PITCH-GUIDE.md), [client checklist](CLIENT-CHECKLIST.md), [assets needed](ASSETS-NEEDED.md), [asset sources](ASSET-SOURCES.md), [asset inventory](ASSET-INVENTORY.md), [image prompts](IMAGE-PROMPTS.md), [rebranding](REBRANDING-GUIDE.md).

## 3. What works

- **Home:** four-dessert hero (thumbnails, arrows, keyboard, swipe), brand strip, favourites, a cookie that opens as you scroll, craving browser, story, café photographs with an optional 3D walk, gift box that opens, Google rating, feed gallery, visit section with map, footer.
- **Menu:** 19 items, filters, search, details, quantities, empty state. Filters and items have their own links.
- **Your Sugar Box:** saved on the device, notes, indicative subtotal, WhatsApp preview, Swiggy and Zomato links.
- **Gifting:** four short steps that end in a WhatsApp message.
- **Everywhere:** optional sound (off at first), reduced-motion version, version without 3D, keyboard use, phone layouts.

Built with Vite, React, TypeScript, Tailwind CSS 4, React Router, GSAP with ScrollTrigger, Three.js, React Three Fiber, Drei and Lucide.

## 4. What is really 3D

| Part | Type |
|---|---|
| Hero cookie and all loose ingredients | Real-time 3D, modelled and baked for this project |
| Gift box and its contents | Real-time 3D, concept packaging |
| Café walkthrough | Real-time 3D, **our interpretation of public photos** |
| Opening cookie | 36 rendered frames of our own 3D cookie, played by scrolling |
| Other three hero desserts, all menu items | Photographs from the café's listings, cut out |
| Entrance, room, story and feed | Photographs from Google and Instagram |

Guessed in the café model: all measurements, the back wall and door, chair count, ceiling details, what is on the counter shelves, picture-frame artwork, and anything outside the photographs. Confirmed by photos: the sign and pretzel mark, red chairs and tables, irregular mirrors with lights behind them, arches on the left wall, globe lamps, the counter at the back.

## 5. Change products and prices

Edit `src/data/products.ts`. One entry per item: name, description, prices, `available`, `featured`, `seasonal`.

- `referencePrice` came from Zomato and shows only in the demo.
- `approvedPrice` is the owner's own price. It wins wherever it is filled in.
- Hero products, words, colours and ingredients are in `src/data/hero.ts`. If you change the first one, also change the first-paint block in `index.html`.

## 6. Change branding and facts

- Name, taglines, logo: `src/config/brand.ts`
- Address, hours, phone, links, rating: `src/config/business.ts`
- Colours and typefaces: `src/styles/tokens.css`

## 7. Turn features on or off

`src/config/features.ts`:

| Switch | Effect when `false` |
|---|---|
| `enable3D` | Still pictures replace the hero 3D and gift box |
| `enableCafeTour` | Removes the 3D café button |
| `enableSound` | Removes the sound button |
| `enableGifting` | Removes the gifting page and its links |
| `allowWhatsAppOrders` | Leaves Swiggy and Zomato only |
| `whatsAppPreview` | Opens WhatsApp without the preview step |

## 8. Go live

1. Finish [CLIENT-CHECKLIST.md](CLIENT-CHECKLIST.md) and get written approval.
2. Fill in `approvedPrice` for each item. Items without one say "Ask for price".
3. Add the approved logo and pictures to `public/assets/`, and point `brand.ts`, `products.ts`, `cafe.ts` and `gallery.ts` at them.
4. Create `.env.client` with `VITE_SITE_URL=https://the-real-domain`.
5. Run `npm run build:production`. It drops `demo-media`, demo prices and the no-index tag, and adds a sitemap. Without step 3, missing pictures become product names in large type.

**Cloudflare Pages or Vercel:** build command `npm run build:production`, output folder `dist`, and set `VITE_SITE_URL` in the host's settings. Page addresses such as `/menu` are already handled for both.

**Do not upload the demo build to a public address.** It contains photographs the business has not approved.

## 9. Test results, 23 December 2026

- **Builds:** the demo build and the production build both finish without errors. The production build contained none of the business's photographs, showed no delivery prices and had no missing files. TypeScript and lint are clean.
- **Logic tests:** 7 of 7 pass (`npm test`).
- **Browser tests:** 18 of 18 pass on the built demo (`node scripts/browser-check.mjs http://localhost:4183`). They cover navigation, hero switching and rapid taps, swipe, keyboard, search, filters, bag, saved bag, message text, gifting, links, map, sound, gallery, reduced motion, no 3D, and console errors.
- **Screen sizes:** 360 × 800, 390 × 844, 430 × 932, 768 × 1024, 1024 × 768, 1366 × 768, 1440 × 900 and 1920 × 1080. No sideways overflow on any page, and the order button is on the first screen at every size.
- **Speed on this computer:** main picture visible after about 0.7 s on a simulated slow phone and 1.1 s on desktop. Layout movement was 0.001 on phone and 0.07 on desktop (under 0.1 is good).
- **Not tested:** real phones, Safari, Firefox and screen readers. All tests ran in Chrome on this computer, with phone sizes simulated. No WhatsApp message was sent.

## 10. Not verified

- Weekend opening time, address spelling, direct prices, seasonal items, delivery terms and gifting terms. See the client checklist.
- Whether the listing photographs show the real products. Some look retouched or AI-assisted.
- The rating (4.8 from 187 reviews) is a snapshot from 23 December 2026. Update it in `business.ts`.

## 11. Known limits

- Three of the four hero desserts are cut-out photographs, not 3D models. `modelUrl` is ready in the product data, but the hero currently draws only the cookie as a model.
- Instagram pictures are only 360 px wide, so they look soft when enlarged. No videos were collected.
- No image generator was available. Prompts are in IMAGE-PROMPTS.md.
- No reviews are quoted, because none have permission yet.
- The Visit section loads a Google map, which contacts Google when a visitor scrolls near it.
- Reference prices and picture file names remain as unused text inside the production code. The photographs themselves are not included, and the prices are never displayed.
- The 3D library is large (about 270 KB compressed). It loads after the first picture and is skipped when 3D is off.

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

This is version 3. Versions 1 and 2 are saved in the project's own git history as the tags `v1` and `v2`. To look at one, run `git switch --detach v2` (or `v1`), then `npm install` and `npm run build`. To come back, run `git switch main` and `npm install`.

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

- **Home:** four-dessert hero (thumbnails, arrows, keyboard, swipe) with a cookie that turns to follow the cursor or a slow finger drag, favourites, a cookie that opens as you scroll, menu categories, café photographs with an optional 3D walk, gift box that opens, Google rating, visit section with map, footer.
- **Menu:** 19 items, filters, search, details, quantities, empty state. Filters and items have their own links.
- **Your Sugar Box:** saved on the device, notes, indicative subtotal, WhatsApp preview, Swiggy and Zomato links.
- **Gifting:** four short steps that end in a WhatsApp message.
- **Everywhere:** optional sound (off at first), reduced-motion version, version without 3D, keyboard use, phone layouts.

Built with Vite, React, TypeScript, Tailwind CSS 4, React Router, GSAP with ScrollTrigger, Three.js, React Three Fiber, Drei, Lenis and Lucide.

## 4. What is really 3D

| Part | Type |
|---|---|
| Hero cookie and all loose ingredients | Real-time 3D, modelled and baked for this project |
| Gift box and its contents | Real-time 3D, concept packaging |
| Café walkthrough | Real-time 3D, **our interpretation of public photos** |
| Opening cookie | 71 rendered frames of our own 3D cookie, played by scrolling |
| Other three hero desserts, all menu items | Photographs from the café's listings, cut out |
| Entrance, mirror wall and shopfront | Photographs from the Google profile |

Guessed in the café model: all measurements, the back wall and door, chair count, ceiling details, what is on the counter shelves, picture-frame artwork, and anything outside the photographs. Confirmed by photos: the sign and pretzel mark, red chairs and tables, irregular mirrors with lights behind them, arches on the left wall, globe lamps, the counter at the back.

## 5. Change products and prices

Edit `src/data/products.ts`. One entry per item: name, description, prices, `available`, `featured`, `seasonal`.

- `referencePrice` came from Zomato and shows only in the demo.
- `approvedPrice` is the owner's own price. It wins wherever it is filled in.
- Every product picture stands on the same stage: same visible size, same ground line, centred by eye. After adding a cutout, run `node scripts/generate-product-pictures.mjs tile:`. Small corrections per product are in `OPTICAL` in that script.
- Hero products, words, colours and ingredients are in `src/data/hero.ts`. If you change the first one, also change the first-paint block in `index.html`.

## 6. Change branding and facts

- Name, taglines, logo: `src/config/brand.ts`
- Address, hours, phone, links, rating: `src/config/business.ts`
- Colours, type scale and spacing: `src/styles/tokens.css`
- Typefaces: roles in `tokens.css`, files in the `FONTS` list in `vite.config.ts`

| Role | Typeface | Status |
|---|---|---|
| Hero words, statements, categories | New Spirit SemiBold, Bold | Demo only until a web licence is confirmed |
| Headings, product names | Larken Medium, Medium Italic | Demo only until a web licence is confirmed |
| Buttons, prices, labels, forms | Hanken Grotesk 500 to 700 | Open licence |
| Reading text | Satoshi Regular | Fontshare licence. Medium was not supplied |
| Short accents | Gelica | **Not supplied.** Larken Medium Italic stands in. Put Gelica first in `--font-accent` when it arrives |

The production build leaves out the two unconfirmed typefaces and uses Georgia instead, with a warning. Once licensed, move the file from `demo-media/fonts` to `public/assets/fonts`. The supplied Hanken Grotesk, Larken and Satoshi files have no ₹ sign, so the visitor's system font draws it.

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
| `smoothScroll` | Uses the browser's own mouse-wheel scrolling |

## 8. Go live

1. Finish [CLIENT-CHECKLIST.md](CLIENT-CHECKLIST.md) and get written approval.
2. Fill in `approvedPrice` for each item. Items without one say "Ask for price".
3. Add the approved logo and pictures to `public/assets/`, and point `brand.ts`, `products.ts` and `cafe.ts` at them.
4. Create `.env.client` with `VITE_SITE_URL=https://the-real-domain`.
5. Run `npm run build:production`. It drops `demo-media`, demo prices and the no-index tag, and adds a sitemap. Without step 3, missing pictures become product names in large type.

**Cloudflare Pages or Vercel:** build command `npm run build:production`, output folder `dist`, and set `VITE_SITE_URL` in the host's settings. Page addresses such as `/menu` are already handled for both.

**Do not upload the demo build to a public address.** It contains photographs the business has not approved.

## 9. Test results, version 3, 23 December 2026

- **Builds:** the demo and production builds both finish without errors. TypeScript and lint are clean.
- **Logic tests:** 9 of 9 pass (`npm test`).
- **Browser tests:** 23 of 23 pass on the built demo (`node scripts/browser-check.mjs http://localhost:4183`). New in version 3: the cookie following the cursor, finger drag, rapid switching, product alignment, the café link, scroll freezes, and the three removed sections.
- **Cookie model:** `node research/tools/check_mesh.mjs` finds no open edges and no tunnels. The version 2 model fails it with one tunnel.
- **Screen sizes:** 360 × 800, 390 × 844, 430 × 932, 768 × 1024, 1024 × 768, 1366 × 768, 1440 × 900, 1920 × 1080 and 2560 × 1440.
- **Not tested:** real phones, Safari, Firefox and screen readers. No WhatsApp message was sent.

Screenshots and a recording are in `previews/v3`.

### Performance, version 2 to version 3

Production builds in Chrome on this computer (RTX 3050 laptop, 100 Hz, so a perfect frame is 10 ms). Measured from Chrome traces with `node scripts/frame-trace.mjs <address> <width>x<height> [slowdown] [scene]`. Both versions have a median frame of 10 ms at full speed.

| Scene | Size | 95% of frames within | 99% within | Longest frame | Tasks over 50 ms |
|---|---|---|---|---|---|
| Scrolling | 1440 × 900 | 10.1 to 10.2 ms | 20 to 10.6 ms | 140 to 30 ms | 6 or more to 0 |
| Scrolling | 1920 × 1080 | 10.2 to 10.2 ms | 19.9 to 10.5 ms | 210 to 40 ms | 4 to 0 |
| Scrolling | 2560 × 1440 | 10.1 to 10.2 ms | 10.8 to 10.5 ms | 220 to 30 ms | 4 to 0 |
| Fast scrolling | 1920 × 1080 | 10.1 to 10.1 ms | 20 to 10.3 ms | 120 to 10 ms | 2 to 0 |
| Switching desserts | 2560 × 1440 | 10.2 to 10.2 ms | 10.5 to 10.6 ms | 30 to 20 ms | 0 to 0 |
| Rapid switching | 2560 × 1440 | 10.1 to 10.3 ms | 10.2 to 10.7 ms | 10.5 to 20 ms | 0 to 0 |

With the processor held to a sixth of its speed, at 1440 × 900:

| Scene | Median frame | 95% within | 99% within | Longest frame |
|---|---|---|---|---|
| Scrolling down | 20 to 10 ms | 80 to 40 ms | 110 to 50 ms | 570 to 70 ms |
| Switching desserts | 10 to 10 ms | 30 to 20 ms | 40 to 40 ms | 70 to 60 ms |
| Rapid switching | 20 to 10 ms | 50 to 40 ms | 80 to 70 ms | 90 to 90 ms |

**What caused the lag**

1. The gift box started its 3D while the page was moving (up to 190 ms). It now waits until scrolling pauses, and sends its pictures to the graphics card one at a time.
2. The first soft shadow or thin rounded outline of its kind made Chrome build a graphics program mid-scroll (about 160 ms and 90 ms). The shadow is now a small picture and the outline a plain border.
3. Product cards drifted at their own speeds and trailed the wheel. They now stay put.

**Smooth or native scrolling:** both were measured on the same build. Smooth scrolling (Lenis) kept 99% of frames within 10.3 ms, native within 20 ms, so smooth stays. Touch, keyboard and links use the browser's own scrolling.

**What did not improve:** rapid switching was already even at full speed. When you first stop scrolling, preparing the gift box still takes one step of about 85 ms, while nothing on the page is moving. Graphics memory is similar (about 610 MB with the hero, gift box and café all open, 650 MB before) and does not grow over repeated visits.

## 10. Not verified

- Weekend opening time, address spelling, direct prices, seasonal items, delivery terms and gifting terms. See the client checklist.
- Whether the listing photographs show the real products. Some look retouched or AI-assisted.
- The rating (4.8 from 187 reviews) is a snapshot from 23 December 2026. Update it in `business.ts`.

## 11. Known limits

- Three of the four hero desserts are cut-out photographs, not 3D models. `modelUrl` is ready in the product data, but the hero currently draws only the cookie as a model.
- No image generator was available. Prompts are in IMAGE-PROMPTS.md.
- No reviews are quoted, because none have permission yet.
- The Visit section loads a Google map, which contacts Google when a visitor scrolls near it.
- Reference prices and picture file names remain as unused text inside the production code. The photographs themselves are not included, and the prices are never displayed.
- The 3D library is large (about 270 KB compressed). It loads after the first picture and is skipped when 3D is off.

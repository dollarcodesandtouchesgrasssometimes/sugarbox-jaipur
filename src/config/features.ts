/** `npm run build` is the private demo. `npm run build:production` (mode "client") is the approved site. */
const client = import.meta.env.MODE === 'client'

export const features = {
  demoMode: !client,
  /** Delivery-platform prices. Ignored outside demo mode. */
  showReferencePrices: true,
  /** The owner's own prices, once `approvedPrice` is filled in src/data/products.ts */
  showApprovedPrices: true,
  allowWhatsAppOrders: true,
  /** Show the finished message before WhatsApp opens, so checkout can be demonstrated without contacting anyone. */
  whatsAppPreview: true,
  enableGifting: true,
  enable3D: true,
  enableSound: true,
  enableCafeTour: true,
  /** Eased mouse-wheel scrolling (Lenis) on computers. `false` gives the browser's own. */
  smoothScroll: import.meta.env.VITE_NATIVE_SCROLL !== '1',
}

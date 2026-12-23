import { brand } from './brand'
import { business } from './business'

export const siteUrl = (import.meta.env.VITE_SITE_URL ?? 'https://example.com').replace(/\/$/, '')
export const seo = {
  '/': { title: 'The Sugar Box, eggless bakehouse and café in Jaipur', description: 'Loaded brownies, baked cheesecakes and Nutella-filled cookies, all 100% eggless. A dessert café in Vidyadhar Nagar, Jaipur.' },
  '/menu': { title: 'Menu: eggless brownies, cheesecakes and cookies | The Sugar Box Jaipur', description: 'The full Sugar Box menu: eggless brownies in Jaipur, baked cheesecakes, stuffed cookies, bombolini and cold drinks.' },
  '/gifting': { title: 'Dessert gift boxes in Jaipur | The Sugar Box', description: 'Plan a box of eggless desserts for a birthday, a thank you or an office order, and send the details on WhatsApp.' },
} as const
export type SeoPath = keyof typeof seo

export const localBusiness = {
  '@context': 'https://schema.org', '@type': 'Bakery', name: brand.name, url: siteUrl, telephone: business.phone.href.slice(4), servesCuisine: ['Desserts', 'Beverages'],
  address: { '@type': 'PostalAddress', streetAddress: business.address.street + ', ' + business.address.area, addressLocality: business.address.city, addressRegion: business.address.region, postalCode: business.address.postcode, addressCountry: business.address.country },
  geo: { '@type': 'GeoCoordinates', latitude: business.coordinates.lat, longitude: business.coordinates.lng },
  openingHoursSpecification: business.hours.map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: h.days.map((d) => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d]), opens: h.open, closes: h.close })),
  sameAs: [business.links.instagram, business.links.zomato, business.links.swiggy], hasMap: business.google.mapsUrl, menu: siteUrl + '/menu',
}

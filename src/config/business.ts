export const business = {
  address: { street: 'G-9, Ashirwad Complex, Sector 2, Central Spine', area: 'Vidyadhar Nagar', city: 'Jaipur', region: 'Rajasthan', postcode: '302039', country: 'IN' },
  coordinates: { lat: 26.9578942, lng: 75.7785403 },
  phone: { display: '+91 83024 23275', href: 'tel:+918302423275' },
  whatsappNumber: '918302423275',
  /**
   * From Google. Instagram and Zomato say 1 pm to 11 pm every day, so the 12:30 weekend opening needs the owner's confirmation.
   * `days` uses JavaScript numbering: 0 is Sunday.
   */
  hours: [
    { label: 'Monday to Friday', days: [1, 2, 3, 4, 5], open: '13:00', close: '23:00' },
    { label: 'Saturday and Sunday', days: [6, 0], open: '12:30', close: '23:00' },
  ],
  google: { rating: 4.8, reviews: 187, checkedOn: '23 December 2026', profileUrl: 'https://share.google/mG704uBULGiqzyrpN', mapsUrl: 'https://maps.app.goo.gl/1LZjWbSVANsrFTwb6' },
  links: {
    instagram: 'https://www.instagram.com/thesugarbox64/',
    zomato: 'https://www.zomato.com/jaipur/the-sugar-box-vidhyadhar-nagar/order',
    swiggy: 'https://www.swiggy.com/city/jaipur/thesugarbox-vidhyadhar-nagar-rest1458841',
  },
  fssai: '22226067005188',
}

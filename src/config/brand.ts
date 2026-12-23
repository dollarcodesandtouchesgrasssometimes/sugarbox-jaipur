import { features } from './features'

export const brand = {
  name: 'The Sugar Box',
  displayName: 'TheSugarBox – BakeHouse, Café',
  tagline: 'Sweet Moments, Delivered',
  secondaryTagline: 'Treat Yourself',
  specialty: '100% Eggless Delights',
  statement: 'Good things come in sugar boxes.',
  introduction: 'Jaipur’s 100% eggless bakehouse and café.',
  /** Traced from public material for the demo. Replace with the owner's vector file, or null for the type wordmark. */
  logoUrl: features.demoMode ? '/demo-media/branding/logo.svg' : null as string | null,
}
/** Colours and typefaces live in src/styles/tokens.css. */

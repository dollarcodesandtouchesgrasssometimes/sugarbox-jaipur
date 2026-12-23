import { Suspense, useEffect } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { CartDrawer } from '@/components/cart/CartDrawer'
import { Nav } from '@/components/navigation/Nav'
import { ProductDialog } from '@/components/product/ProductDialog'
import { localBusiness, seo, siteUrl, type SeoPath } from '@/config/seo'
import { Footer } from './Footer'

export function Layout() {
  const { pathname } = useLocation()
  const meta = seo[pathname as SeoPath] ?? seo['/']
  useEffect(() => { document.title = meta.title }, [meta])
  return (
    <>
      <meta name="description" content={meta.description} />
      <link rel="canonical" href={siteUrl + pathname} />
      <meta property="og:type" content="website" /><meta property="og:title" content={meta.title} /><meta property="og:description" content={meta.description} /><meta property="og:url" content={siteUrl + pathname} /><meta property="og:image" content={siteUrl + '/assets/og.jpg'} /><meta name="twitter:card" content="summary_large_image" />
      <script type="application/ld+json">{JSON.stringify(localBusiness)}</script>
      <a className="skip btn btn-cream" href="#main">Skip to content</a>
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Suspense fallback={<div className="min-h-screen bg-vanilla" />}><Outlet /></Suspense>
      </main>
      <Footer />
      <ProductDialog />
      <CartDrawer />
      <ScrollRestoration getKey={(l) => l.pathname} />
    </>
  )
}

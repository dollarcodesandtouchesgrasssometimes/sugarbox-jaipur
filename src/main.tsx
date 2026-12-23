import '@fontsource-variable/bodoni-moda/index.css'
import '@fontsource/bebas-neue/latin-400.css'
import '@fontsource-variable/dm-sans/index.css'
import './styles/index.css'
import { lazy, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { Layout } from '@/components/layout/Layout'
import { features } from '@/config/features'
import { productBySlug } from '@/data/products'
import Home from '@/pages/Home'
import { cart } from '@/services/cart'

const Menu = lazy(() => import('@/pages/Menu'))
const Gifting = lazy(() => import('@/pages/Gifting'))

cart.init((slug) => productBySlug.has(slug))
const router = createBrowserRouter([{ element: <Layout />, children: [
  { path: '/', element: <Home /> },
  { path: '/menu', element: <Menu /> },
  ...(features.enableGifting ? [{ path: '/gifting', element: <Gifting /> }] : []),
  { path: '*', element: <Navigate to="/" replace /> },
] }])

createRoot(document.getElementById('root')!).render(<StrictMode><RouterProvider router={router} /></StrictMode>)

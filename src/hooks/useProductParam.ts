import { useCallback } from 'react'
import { useSearchParams } from 'react-router'

/** The open product lives in the address (?item=slug), so it can be shared and the back button closes it. */
export function useProductParam() {
  const [params, setParams] = useSearchParams()
  const open = useCallback((slug: string) => setParams((p) => { p.set('item', slug); return p }, { preventScrollReset: true }), [setParams])
  const close = useCallback(() => setParams((p) => { p.delete('item'); return p }, { preventScrollReset: true, replace: true }), [setParams])
  return { slug: params.get('item'), open, close }
}

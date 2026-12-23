import { useEffect, useState, type RefObject } from 'react'

/** near: has the element ever come close? visible: is it on screen now? */
export function useNear(ref: RefObject<HTMLElement | null>, margin = '60% 0px') {
  const [near, setNear] = useState(false)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const a = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); a.disconnect() } }, { rootMargin: margin })
    const b = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    a.observe(el); b.observe(el)
    return () => { a.disconnect(); b.disconnect() }
  }, [ref, margin])
  return { near, visible }
}

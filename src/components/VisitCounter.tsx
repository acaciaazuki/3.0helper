import { useEffect, useState } from 'react'

const COUNTED_KEY = 'ltc-visit-counted'

/** 網站下方的瀏覽人次：同一個瀏覽視窗只算一次；拿不到數字就不顯示 */
export function VisitCounter() {
  const [visits, setVisits] = useState<number | null>(null)

  useEffect(() => {
    let alive = true
    const counted = sessionStorage.getItem(COUNTED_KEY) === '1'
    fetch('/api/visits', { method: counted ? 'GET' : 'POST' })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { visits?: number }) => {
        if (!alive || typeof d.visits !== 'number') return
        if (!counted) sessionStorage.setItem(COUNTED_KEY, '1')
        setVisits(d.visits)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  if (visits === null || visits <= 0) return null
  return <p className="visit-counter">已經有 {visits.toLocaleString('zh-TW')} 人次瀏覽過這個網站</p>
}

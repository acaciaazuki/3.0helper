// 只快取本站自己的檔案；外部網站（政府網站、地圖）一律不碰
const CACHE = 'ltc-helper-v3'

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return
  // 瀏覽人次等即時資料：永遠上網拿，不快取
  if (url.pathname.startsWith('/api/')) return

  // 網頁本身：先上網拿最新的，拿不到才用快取
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          // 直接打開圖片（例如 seven-steps.png）也算「開網頁」，不能把它存成首頁
          if (res.ok && (res.headers.get('content-type') || '').includes('text/html')) {
            const copy = res.clone()
            caches.open(CACHE).then((c) => c.put('/', copy))
          }
          return res
        })
        .catch(() => caches.match('/')),
    )
    return
  }

  // 有版本編號的程式檔案：先用快取，沒有才下載
  event.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          // 網站剛更新時，檔案可能還沒到位，伺服器會先回一頁 HTML；存起來的話版面會一直是亂的
          const isPage = (res.headers.get('content-type') || '').includes('text/html')
          if (res.ok && !isPage) {
            const copy = res.clone()
            caches.open(CACHE).then((c) => c.put(req, copy))
          }
          return res
        }),
    ),
  )
})

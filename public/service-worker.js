// 舊的 VuePress 部落格在訪客瀏覽器裡裝過離線快取（Workbox）。
// 網址不能改：瀏覽器會來這裡檢查更新，拿到這份後清掉舊快取、移除自己，再重新載入新網站。
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.map((key) => caches.delete(key)))
      await self.registration.unregister()
      const pages = await self.clients.matchAll({ type: 'window' })
      await Promise.all(pages.map((page) => page.navigate(page.url).catch(() => {})))
    })(),
  )
})

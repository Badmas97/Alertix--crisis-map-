const CACHE_NAME = "alertrix-v1"
const urlsToCache = ["/", "/app/globals.css"]

self.addEventListener("install", (event) => {
  console.log("[v0] Service Worker installing...")
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[v0] Cache opened")
      return cache.addAll(urlsToCache).catch(() => {
        console.log("[v0] Some assets could not be cached")
      })
    }),
  )
})

self.addEventListener("activate", (event) => {
  console.log("[v0] Service Worker activated")
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log("[v0] Deleting old cache:", cacheName)
            return caches.delete(cacheName)
          }
        }),
      )
    }),
  )
})

self.addEventListener("fetch", (event) => {
  // Only handle GET requests
  if (event.request.method !== "GET") {
    return
  }

  event.respondWith(
    caches.match(event.request).then((response) => {
      if (response) {
        console.log("[v0] Serving from cache:", event.request.url)
        return response
      }
      return fetch(event.request)
        .then((response) => {
          if (!response || response.status !== 200 || response.type === "error") {
            return response
          }
          const responseToCache = response.clone()
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache)
          })
          return response
        })
        .catch(() => {
          console.log("[v0] Fetch failed, offline mode")
          return caches.match(event.request)
        })
    }),
  )
})

self.addEventListener("push", (event) => {
  console.log("[v0] Push notification received")
  if (event.data) {
    const data = event.data.json()
    event.waitUntil(
      self.registration.showNotification(data.title, {
        body: data.body,
        icon: "🚨",
        badge: "🚨",
        tag: data.tag || "alert",
      }),
    )
  }
})

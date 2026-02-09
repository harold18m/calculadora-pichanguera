const CACHE_NAME = "pichanguera-v1";
const STATIC_ASSETS = ["/", "/manifest.json"];

// Instala el service worker y cachea assets estáticos
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// Limpia caches viejos al activar
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Network first, fallback to cache
// Las API calls siempre van a la red (no se cachean)
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // No cachear API calls ni requests POST
  if (url.pathname.startsWith("/api") || event.request.method !== "GET") {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Cachea la respuesta para uso offline
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() => {
        // Sin red: sirve desde cache
        return caches.match(event.request);
      })
  );
});

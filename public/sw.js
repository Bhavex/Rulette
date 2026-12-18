const VERSION = "rulette-v8";
const SHELL = ["/", "/deck", "/settings", "/crew", "/history", "/party", "/manifest.webmanifest", "/icon.svg", "/sample-table.svg", "/icons/icon-192.png", "/icons/icon-512.png", "/sounds/shuffle.mp3", "/sounds/flick1.mp3", "/sounds/flick2.mp3", "/sounds/flick3.mp3", "/sounds/place.mp3", "/sounds/fan.mp3", "/sounds/chip-up.mp3", "/sounds/chip-down.mp3", "/sounds/coin.mp3", "/sounds/knock.mp3", "/sounds/pop.mp3", "/sounds/hit.mp3", "/sounds/sting.mp3", "/sounds/fanfare.mp3"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => Promise.all(SHELL.map((url) => cache.add(url).catch(() => null))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

async function cacheFirst(request) {
  const hit = await caches.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) (await caches.open(VERSION)).put(request, response.clone());
  return response;
}

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response.ok) (await caches.open(VERSION)).put(request, response.clone());
    return response;
  } catch (error) {
    const hit = await caches.match(request);
    if (hit) return hit;
    if (request.mode === "navigate") {
      const path = new URL(request.url).pathname;
      const fallback = (await caches.match(path)) || (await caches.match(path.startsWith("/deck") ? "/deck" : "/"));
      if (fallback) return fallback;
    }
    throw error;
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") || url.pathname.startsWith("/sounds/") || /\.(woff2?|svg|png)$/.test(url.pathname)) {
    event.respondWith(cacheFirst(request));
    return;
  }
  event.respondWith(networkFirst(request));
});

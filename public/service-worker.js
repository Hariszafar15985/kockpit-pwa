/* eslint-disable no-restricted-globals */

// A simple service worker for caching static assets
const CACHE_NAME = "kockpit-pwa-cache-v1";
const URLS_TO_CACHE = ["/", "/index.html"];

// Install SW
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(URLS_TO_CACHE);
        })
    );
});

// Fetch offline
self.addEventListener("fetch", (event) => {
    event.respondWith(
        caches.match(event.request).then((response) => {
            return response || fetch(event.request);
        })
    );
});

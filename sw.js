// Minimal service worker: just enough to make the app installable.
// Network requests pass straight through — no offline caching, since this
// app needs a live connection to Supabase anyway.

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  event.respondWith(fetch(event.request));
});

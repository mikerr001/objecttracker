self.addEventListener("install", (event) => {
  console.log("Service Worker installing...");
});

self.addEventListener("fetch", (event) => {
  // This allows the app to be installable by intercepting requests
  event.respondWith(fetch(event.request));
});

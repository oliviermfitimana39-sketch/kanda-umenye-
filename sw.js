
const CACHE_NAME = "kanda-umenye-v1";

const FILES = [
  "./",
  "./index.html",
  "./manifest.json"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll(FILES)
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME)
        .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request).then(response => {
      if (response.ok && new URL(event.request.url).origin === self.location.origin) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache =>
          cache.put(event.request, copy)
        );
      }
      return response;
    }).catch(() => caches.match(event.request))
  );
});

// Receive push notifications
self.addEventListener("push", event => {
  let data = {};

  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {
      title: "KANDA UMENYE",
      body: event.data ? event.data.text() : "New article published!"
    };
  }

  event.waitUntil(
    self.registration.showNotification(
      data.title || "KANDA UMENYE NEWS",
      {
        body: data.body || "Read our latest news.",
        icon: "./icon-192.png",
        badge: "./icon-192.png",
        data: {
          url: data.url || "./index.html"
        }
      }
    )
  );
});

self.addEventListener("notificationclick", event => {
  event.notification.close();

  const url = new URL(
    event.notification.data.url,
    self.location.origin
  ).href;

  event.waitUntil(
    clients.openWindow(url)
  );
});

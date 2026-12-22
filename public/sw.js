// Asde Takip uses live Supabase data. Never cache API responses or stale app HTML.
const CACHE_PREFIX = "asde-takip-";
const OFFLINE_HTML = `<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#1677ff">
  <title>Asde Takip - Bağlantı yok</title>
  <style>
    body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;box-sizing:border-box;background:#f5f7fa;color:#172033;font:16px system-ui,sans-serif}
    main{max-width:360px;text-align:center}
    h1{font-size:24px}
    p{line-height:1.5;color:#536174}
    a{display:inline-block;padding:12px 24px;border-radius:12px;background:#1677ff;color:white;font-weight:600;text-decoration:none}
  </style>
</head>
<body>
  <main>
    <h1>Bağlantı kurulamadı</h1>
    <p>İnternet bağlantınızı kontrol edip Asde Takip'i tekrar açın.</p>
    <a href="/">Tekrar dene</a>
  </main>
</body>
</html>`;

self.addEventListener("install", (event) => {
  // Replace broken older workers without waiting for all app windows to close.
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    // Remove only old Asde worker caches, never browser storage or user records.
    try {
      const keys = await caches.keys();
      await Promise.allSettled(
        keys.filter((key) => key.startsWith(CACHE_PREFIX)).map((key) => caches.delete(key))
      );
    } catch {
      // Cache storage may be unavailable; navigation must still work.
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (
    request.method !== "GET" ||
    request.mode !== "navigate" ||
    new URL(request.url).origin !== self.location.origin ||
    new URL(request.url).pathname.startsWith("/api/")
  ) return;

  // Network-first navigation, with a valid HTML Response even when offline.
  // Scripts, styles, API calls and cross-origin requests use the browser directly.
  event.respondWith((async () => {
    try {
      return await fetch(request);
    } catch {
      return new Response(OFFLINE_HTML, {
        status: 503,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store"
        }
      });
    }
  })());
});

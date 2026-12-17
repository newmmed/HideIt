// HideIt migration service worker
// ─────────────────────────────────────────────────────────────────────────
// v3.0.0 turned the app into a single self-contained HTML file and removed
// the PWA. But devices that installed an earlier version still have a service
// worker registered at this URL (/sw.js), and browsers re-fetch this file to
// keep it up to date. This minimal worker REPLACES the old caching worker on
// the next online launch of any such install. It:
//
//   • caches nothing and deletes the old caches, so it can never serve a stale
//     copy of the app;
//   • online, passes navigations through to the network, so the installed app
//     always loads the current single-file HideIt;
//   • offline, serves a short page explaining that HideIt runs as a saved file.
//
// The app itself (site/index.html) registers NO service worker, so no NEW
// visitor ever gets one. This exists only to retire the installs that already
// exist, and can be deleted once they have aged out.

const MIGRATION_HTML =
  '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width, initial-scale=1">' +
  '<title>HideIt is now a single file</title></head>' +
  '<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;' +
  'background:#000;color:#f4f4f5;font:16px/1.6 system-ui,-apple-system,sans-serif;padding:2rem;text-align:center">' +
  '<div style="max-width:28rem">' +
  '<h1 style="font-size:1.5rem;margin:0 0 .75rem">HideIt is now a single file</h1>' +
  '<p style="color:#a1a1aa;margin:0 0 1.25rem">HideIt runs as a single HTML file. Reconnect and save a copy of the page, then open it in your browser for offline use.</p>' +
  '</div></body></html>';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // Drop every cache the old worker created — nothing here is cached.
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  // Only intercept page navigations. The single-file app has no subresources,
  // so everything else just goes to the network untouched.
  if (req.mode !== 'navigate') return;
  event.respondWith(
    fetch(req).catch(
      () =>
        new Response(MIGRATION_HTML, {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        })
    )
  );
});

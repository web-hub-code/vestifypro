/* One-shot migration worker: replace any old cached Vestify app worker. */
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    if ('caches' in self) {
      const keys = await caches.keys();
      await Promise.all(keys
        .filter((key) => /vestify|vestifypro|vp[-_]/i.test(key))
        .map((key) => caches.delete(key)));
    }
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clients) {
      try {
        client.postMessage({ type: 'VP_CACHE_RESET_COMPLETE' });
        await client.navigate(client.url);
      } catch (_) {}
    }
  })());
});

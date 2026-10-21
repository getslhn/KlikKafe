/*
 * Service worker KlikKafe.
 *
 * Strategi:
 * - Navigasi (halaman): network-first, lalu fallback ke cache, lalu
 *   halaman offline.
 * - Aset statis (/_next/static dan /icons): cache-first.
 * - Sisanya: network tanpa cache.
 */

const CACHE_NAME = 'klikkafe-v1';
const OFFLINE_URL = '/offline';
const PRECACHE_URLS = [OFFLINE_URL, '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

/**
 * Menyimpan salinan respons ke cache.
 *
 * @param {Request} request - permintaan asal.
 * @param {Response} response - respons yang akan disimpan.
 * @returns {Promise<void>} selesai saat penyimpanan selesai.
 */
const cacheResponse = async (request, response) => {
  if (!response || response.status !== 200 || response.type === 'opaque') return;

  const cache = await caches.open(CACHE_NAME);

  await cache.put(request, response.clone());
};

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          cacheResponse(request, response);

          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);

          if (cached) return cached;

          const offline = await caches.match(OFFLINE_URL);

          if (offline) return offline;

          return new Response('Halaman tidak tersedia saat offline.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          });
        }),
    );

    return;
  }

  if (url.pathname.startsWith('/_next/static') || url.pathname.startsWith('/icons')) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;

        return fetch(request).then((response) => {
          cacheResponse(request, response);

          return response;
        });
      }),
    );
  }
});

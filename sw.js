
const CACHE_NAME = 'greginvest-v1';
const ASSETS = [
  'index.html',
  'manifest.json',
  'https://cdn.tailwindcss.com',
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Cache aberto');
      return cache.addAll(ASSETS).catch(err => {
        console.warn('Alguns assets falharam ao carregar no cache, mas o SW continuará:', err);
      });
    })
  );
});

self.addEventListener('fetch', (event) => {
  // Apenas intercepta requisições HTTP/HTTPS para evitar erro de Same-Origin com extensões ou protocolos locais
  if (event.request.url.startsWith('http')) {
    event.respondWith(
      caches.match(event.request).then((response) => {
        return response || fetch(event.request);
      })
    );
  }
});

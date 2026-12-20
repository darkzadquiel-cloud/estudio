const CACHE_NAME = 'repaso-paula-offline-v6';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './sw.js',
  // --- Historia y Geografía (Esenciales) ---
  './img/historia/mesoamerica.webp',
  './img/historia/chichen-itza.webp',
  './img/historia/chinampas.webp',
  './img/historia/tenochtitlan.webp',
  './img/historia/tala-roza.webp',
  './img/historia/maiz.webp',
  './img/historia/cacao.webp',
  './img/historia/codices.webp',
  './img/historia/juego-pelota.webp',
  './img/historia/calendario-maya.webp',
  './img/historia/mapa-america.webp',
  './img/historia/mapa-chile.webp',
  './img/historia/cordillera-andes.webp',
  './img/historia/desierto-atacama.webp',
  './img/historia/selva-amazonas.webp',
  './img/historia/pampa.webp',
  './img/historia/zona-polar.webp',
  './img/historia/rosa-vientos.webp',
  './img/historia/globo-ecuador.webp',
  './img/historia/mapa-politico.webp',
  './img/historia/mapa-fisico.webp',
  './img/historia/recursos-renovables.webp',
  './img/historia/recursos-no-renovables.webp',
  './img/historia/mineria-cobre.webp',
  './img/historia/energia-solar-eolica.webp',
  './img/historia/tres-r.webp',
  './img/historia/silvicultura.webp',
  './img/historia/agricultura.webp',
  './img/historia/ganaderia.webp',
  './img/historia/palacio-moneda.webp',
  './img/historia/congreso-valparaiso.webp',
  './img/historia/voto-secreto.webp',
  './img/historia/constitucion.webp',
  './img/historia/derechos-nino.webp',
  './img/historia/educacion.webp',
  // --- Inglés (Esenciales) ---
  './img/ingles/octopus.webp',
  './img/ingles/elephant.webp',
  './img/ingles/giraffe.webp',
  './img/ingles/penguin.webp',
  './img/ingles/whale.webp',
  './img/ingles/zebra.webp',
  './img/ingles/lion.webp',
  './img/ingles/cow.webp',
  './img/ingles/frog.webp',
  './img/ingles/bedroom.webp',
  './img/ingles/kitchen.webp',
  './img/ingles/bathroom.webp',
  './img/ingles/living-room.webp',
  './img/ingles/garden.webp',
  './img/ingles/coat-scarf.webp',
  './img/ingles/sunglasses.webp',
  './img/ingles/strawberry.webp',
  './img/ingles/carrot.webp',
  './img/ingles/apple.webp',
  './img/ingles/banana.webp',
  './img/ingles/bread.webp',
  './img/ingles/milk.webp',
  './img/ingles/doctor.webp',
  './img/ingles/firefighter.webp',
  './img/ingles/teacher.webp',
  './img/ingles/sunny.webp',
  './img/ingles/rainy.webp',
  './img/ingles/winter-cold.webp',
  './img/ingles/summer.webp',
  './img/ingles/backpack.webp',
  './img/ingles/scissors.webp',
  './img/ingles/ruler.webp',
  './img/ingles/preposition-on.webp',
  './img/ingles/preposition-in.webp',
  './img/ingles/preposition-under.webp',
  './img/ingles/preposition-next-to.webp'
];

// Al instalar, guarda la app y luego intenta precachear las imágenes disponibles
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      // Aseguramos siempre los archivos base
      await cache.addAll(['./', './index.html', './sw.js']);
      // Las imágenes se cachean una a una para no fallar si alguna aún no existe en img/
      await Promise.allSettled(
        ASSETS_TO_CACHE.slice(3).map((url) =>
          fetch(url).then((res) => {
            if (res && res.ok) return cache.put(url, res);
          }).catch(() => {})
        )
      );
    })
  );
  self.skipWaiting();
});

// Al activar, limpia versiones antiguas de caché
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Estrategia: siempre intenta caché primero (para abrir sin internet)
// y si hay conexión actualiza en segundo plano
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  // Para navegación (abrir la app desde el ícono)
  if (event.request.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html').then((cached) => {
        if (cached) {
          // Actualiza en segundo plano si hay internet
          fetch(event.request)
            .then((response) => {
              if (response && response.status === 200) {
                caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', response.clone()));
              }
            })
            .catch(() => {});
          return cached;
        }
        return fetch(event.request).catch(() => caches.match('./index.html'));
      })
    );
    return;
  }

  // Para cualquier otro recurso
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return (
        cached ||
        fetch(event.request)
          .then((response) => {
            if (!response || response.status !== 200) return response;
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
            return response;
          })
          .catch(() => cached)
      );
    })
  );
});
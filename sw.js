// Copie pentru mers fără internet. Întâi rețeaua (ca să vină versiunea nouă), apoi copia.
const C = 'petale-2';
const FIS = ["./", "index.html", "icon-180.png", "manifest.webmanifest", "stil.css", "stiluri.css", "viu.css", "v4.css", "v5.css", "teme.css", "lib/three.min.js", "js/mesaj.js", "js/alimente.js", "js/date.js", "js/desene.js", "js/viu.js", "js/peisaj.js", "js/obiecte.js", "js/borcanp.js", "js/scena.js", "js/azi.js", "js/calendar.js", "js/pagini.js", "js/bucatarie.js", "js/gradina.js", "js/biblioteca.js", "js/bani.js", "js/casa.js", "js/corp.js", "js/sisteme.js", "js/comori.js", "js/noi.js", "js/sinc.js", "js/app.js", "icon-512.png"];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FIS.map(f => new Request(f, { cache: 'no-cache' }))))); });
// pe aceeași adresă stă și altă aplicație: ștergem doar copiile noastre
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('petale-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const cheie = u.origin + u.pathname;
  e.respondWith(fetch(cheie, { cache: 'no-cache' }).then(x => { if (x.ok) { const y = x.clone(); e.waitUntil(caches.open(C).then(c => c.put(cheie, y))); } return x; })
    .catch(() => caches.open(C).then(c => c.match(cheie)).then(m => m || Response.error())));
});

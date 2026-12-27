// Service Worker: hebt Python und das Spiel im Browser auf.
//   vendor/  ändert sich nie → immer zuerst aus dem Zwischenspeicher (spart bei jedem Start rund 14 MB)
//   alles andere → immer zuerst frisch aus dem Netz, damit Änderungen sofort ankommen; ohne Internet die letzte Fassung
// Wird Pyodide ausgetauscht: VENDOR hochzählen.
const VENDOR = 'firewall-vendor-1', SPIEL = 'firewall-spiel-1';
const PYTHON = ['pyodide.js', 'pyodide.asm.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'].map(d => new URL('vendor/pyodide/' + d, self.registration.scope).href);
const istVendor = (url) => url.startsWith(self.registration.scope + 'vendor/');

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  // nur eigene alte Speicher löschen, auf derselben Adresse können auch andere Projekte liegen
  for (const k of await caches.keys()) if (k.startsWith('firewall-') && ![VENDOR, SPIEL].includes(k)) await caches.delete(k);
  await self.clients.claim();
})()));

const ohneFrage = (url) => url.split(/[?#]/)[0];
async function ablegen(url, antwort) {
  if (!antwort.ok || antwort.type !== 'basic') return;
  try { await (await caches.open(istVendor(url) ? VENDOR : SPIEL)).put(ohneFrage(url), antwort); } catch (e) { /* Speicher voll: dann eben ohne */ }
}

self.addEventListener('fetch', (e) => {
  const url = e.request.url;
  if (e.request.method !== 'GET' || !url.startsWith(self.registration.scope)) return;
  if (istVendor(url)) {
    e.respondWith(caches.match(ohneFrage(url), { cacheName: VENDOR }).then(r => r || fetch(e.request)));
    return;
  }
  e.respondWith((async () => {
    try {
      const r = await fetch(ohneFrage(url), { cache: 'no-cache' });
      if (r.ok) e.waitUntil(ablegen(url, r.clone()));
      return r;
    } catch (fehler) {
      return (await caches.match(ohneFrage(url), { cacheName: SPIEL })) || Response.error();
    }
  })());
});

// Die Seite meldet nach dem ersten vollständigen Start, was sie gebraucht hat.
self.addEventListener('message', (e) => {
  if (!e.data || !Array.isArray(e.data.merken)) return;
  e.waitUntil((async () => {
    const alle = [...new Set([...PYTHON, ...e.data.merken.map(u => ohneFrage(new URL(u, self.registration.scope).href))])];
    for (const url of alle) {
      if (!url.startsWith(self.registration.scope)) continue;
      if (await caches.match(url, { cacheName: istVendor(url) ? VENDOR : SPIEL })) continue;
      try { await ablegen(url, await fetch(url)); } catch (fehler) { /* beim nächsten Start */ }
    }
  })());
});

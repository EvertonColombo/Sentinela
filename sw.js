// Guarda a página e as bibliotecas para o painel abrir sem internet.
// As previsões não passam por aqui: quem as guarda (com a hora da busca) é o index.html, para nunca parecerem novas.
const SHELL = "sentinela-pagina-v1";
const LIBS = ["cdn.jsdelivr.net", "cdnjs.cloudflare.com", "fonts.googleapis.com", "fonts.gstatic.com"];
self.addEventListener("install", e => { self.skipWaiting();
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(["./", "manifest.webmanifest", "icons/icon-192.png", "icons/favicon-32.png"]))); });
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("sentinela-pagina-") && k !== SHELL) await caches.delete(k);
  await self.clients.claim(); })()));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url); if (r.method !== "GET") return;
  if (r.mode === "navigate" && u.origin === location.origin) return e.respondWith(page(e));
  if (u.pathname.includes("/dados/")) return;   // alertas: nunca da cópia guardada
  if (u.origin === location.origin || LIBS.includes(u.hostname)) e.respondWith(lib(r));
});
// página: sempre a versão nova quando há internet; depois de 5 segundos sem resposta, a guardada
async function page(e){
  const c = await caches.open(SHELL), old = await c.match("./");
  const net = fetch(e.request).then(async r => { if (r.ok) await c.put("./", r.clone()); return r; });
  e.waitUntil(net.catch(() => {}));
  if (!old) return net;
  return Promise.race([net.catch(() => old), new Promise(ok => setTimeout(() => ok(old), 5000))]);
}
// bibliotecas: os endereços têm versão fixa, então a cópia guardada serve
async function lib(r){
  const c = await caches.open(SHELL), old = await c.match(r);
  if (old){ if (new URL(r.url).origin === location.origin) fetch(r).then(n => n.ok && c.put(r, n)).catch(() => {}); return old; }   // arquivos do próprio site (rios.js, ícones): usa a cópia e já busca a nova para a próxima vez
  const n = await fetch(r); if (n.ok || n.type === "opaque") c.put(r, n.clone()); return n;
}

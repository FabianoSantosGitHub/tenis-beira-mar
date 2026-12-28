// Guarda o jogo no aparelho para abrir sem internet. A versao muda a cada pacote novo.
const V='tenis-91b247bf7a',F=["./", "index.html", "arena.js?v=e3763682", "manifest.webmanifest", "lib/lilita.woff2", "lib/nunito600.woff2", "lib/nunito800.woff2", "lib/peerjs.min.js", "lib/three.min.js", "icones/icone-180.png", "icones/icone-192.png", "icones/icone-512.png"];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('tenis-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  // a pagina vem da rede quando ha internet, para receber atualizacoes; o resto vem do aparelho
  if(e.request.mode==='navigate')e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(k=>k.put('./',c)))}return r}).catch(()=>caches.match('./')));
  else e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});

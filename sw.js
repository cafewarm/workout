const VERSION='v3';
const CACHE='workout-'+VERSION, FONTS='workout-fonts';
const FILES=['./','index.html','manifest.webmanifest','icon.svg','icon-180.png','icon-512.png'];
const FONT_CSS='https://fonts.googleapis.com/css2?family=VT323&family=Space+Mono:wght@400;700&display=swap';
// pre-cache the fonts too, so the very first visit is already fully offline-capable
async function cacheFonts(){try{const c=await caches.open(FONTS);if(await c.match(FONT_CSS))return;const r=await fetch(FONT_CSS);const css=await r.clone().text();await c.put(FONT_CSS,r);
  const urls=[...css.matchAll(/url\((https:[^)]+)\)/g)].map(m=>m[1]);await Promise.all(urls.map(u=>fetch(u,{mode:'cors'}).then(x=>c.put(u,x)).catch(()=>{})))}catch(e){}}
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(cacheFonts).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('workout-')&&k!==CACHE&&k!==FONTS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(u.host.includes('fonts.g')){e.respondWith(caches.open(FONTS).then(c=>c.match(e.request,{ignoreVary:true}).then(r=>r||fetch(e.request).then(n=>{c.put(e.request,n.clone());return n}))));return}
  if(u.origin!==location.origin)return;
  // network first for the page so updates arrive, cache as offline fallback
  e.respondWith(fetch(e.request).then(n=>{const cp=n.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return n}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});

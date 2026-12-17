// Bump VERSION on every change → open apps show "NEW VERSION · RELOAD".
const VERSION='v14';
const CACHE='workout-'+VERSION, FONTS='workout-fonts';
const FILES=['./','index.html','manifest.webmanifest','icon.svg','icon-180.png','icon-512.png'];
const FONT_CSS='https://fonts.googleapis.com/css2?family=VT323&family=Space+Mono:wght@400;700&display=swap';
async function cacheFonts(){try{const c=await caches.open(FONTS);if(await c.match(FONT_CSS))return;const r=await fetch(FONT_CSS);const css=await r.clone().text();await c.put(FONT_CSS,r);
  const urls=[...css.matchAll(/url\((https:[^)]+)\)/g)].map(m=>m[1]);await Promise.all(urls.map(u=>fetch(u,{mode:'cors'}).then(x=>c.put(u,x)).catch(()=>{})))}catch(e){}}
// no skipWaiting here: the new version waits until the user taps "reload"
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))).then(cacheFonts))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('workout-')&&k!==CACHE&&k!==FONTS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(r.mode==='navigate'){e.respondWith(caches.match('./',{cacheName:CACHE}).then(h=>h||fetch(r)));return}
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){e.respondWith(caches.open(FONTS).then(c=>c.match(r,{ignoreVary:true}).then(h=>h||fetch(r).then(n=>{if(n.ok||n.type==='opaque')c.put(r,n.clone());return n}))));return}
  if(u.origin===location.origin)e.respondWith(caches.match(r,{ignoreSearch:true,cacheName:CACHE}).then(h=>h||fetch(r)));
});

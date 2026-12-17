const key='mapper-academy-v1-'+self.registration.scope
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','app.js','style.css','core.js','student-512.png','student-192.png','manifest.webmanifest',...Array.from({length:18},(_,i)=>'audio/'+i+'.mp3')])))
self.onactivate=e=>e.waitUntil(clients.claim())
self.onfetch=e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/api/')||u.search)return
 e.respondWith(fetch(e.request).catch(()=>caches.open(key).then(c=>c.match(e.request))))}

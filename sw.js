const files=["account.js", "app.js", "challenges.js", "check.js", "clips/1.mp3", "clips/10.mp3", "clips/11.mp3", "clips/12.mp3", "clips/13.mp3", "clips/14.mp3", "clips/15.mp3", "clips/2.mp3", "clips/3.mp3", "clips/4.mp3", "clips/5.mp3", "clips/6.mp3", "clips/7.mp3", "clips/8.mp3", "clips/9.mp3", "coach.js", "content.js", "course.js", "daily.js", "data.js", "evidence.js", "flight.svg", "index.html", "manifest.webmanifest", "mapper.css", "mapper.js", "placement.js", "solo.js", "student-180.png", "student-192.png", "student-512.png", "studio.js"];
const version="2397b0a945cb";
const prefix='mapper:'+self.registration.scope+':',key=prefix+version
self.addEventListener('install',ev=>ev.waitUntil(caches.open(key).then(c=>c.addAll(files))))
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==key)await caches.delete(k)
 await clients.claim()
})()))
self.addEventListener('fetch',ev=>{
 const req=ev.request,url=new URL(req.url),scope=self.registration.scope
 if(req.method!=='GET'||!url.href.startsWith(scope))return
 const path=url.href.split('?')[0].slice(scope.length)||'index.html'
 if(!files.includes(path))return
 ev.respondWith((async()=>{
 const r=await (await caches.open(key)).match(path)
 if(!r)return fetch(req)
 const m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range')||'')
 if(!m)return r
 const buf=await r.arrayBuffer(),n=buf.byteLength,a=+m[1],b=m[2]?Math.min(+m[2],n-1):n-1
 if(a>b)return new Response(null,{status:416})
 return new Response(buf.slice(a,b+1),{status:206,headers:{'Content-Type':r.headers.get('content-type'),'Content-Range':'bytes '+a+'-'+b+'/'+n,'Content-Length':b-a+1,'Accept-Ranges':'bytes'}})
 })())
})

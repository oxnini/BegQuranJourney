// Offline cache for the Nooraniyah Companion.
// The page is fetched network-first so updates arrive; audio, icons and fonts are cache-first.
// Bump VERSION whenever the audio files change.
const VERSION='nq-18';
const CORE=['./','./nooraniyah-companion.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./fonts/BookNaskh-Regular.woff2','./fonts/BookNaskh-Bold.woff2'];
const AUDIO=["./audio/l10r00.mp3", "./audio/l10r01.mp3", "./audio/l10r02.mp3", "./audio/l10r03.mp3", "./audio/l10r04.mp3", "./audio/l10r05.mp3", "./audio/l10r06.mp3", "./audio/l10r07.mp3", "./audio/l11r00.mp3", "./audio/l11r01.mp3", "./audio/l11r02.mp3", "./audio/l11r03.mp3", "./audio/l11r04.mp3", "./audio/l11r05.mp3", "./audio/l11r06.mp3", "./audio/l11r07.mp3", "./audio/l11r08.mp3", "./audio/l11r09.mp3", "./audio/l11r10.mp3", "./audio/l11r11.mp3", "./audio/l11r12.mp3", "./audio/l11r13.mp3", "./audio/l11r14.mp3", "./audio/l11r15.mp3", "./audio/l11r16.mp3", "./audio/l11r17.mp3", "./audio/l11r18.mp3", "./audio/l11r19.mp3", "./audio/l11r20.mp3", "./audio/l11r21.mp3", "./audio/l11r22.mp3", "./audio/l11r23.mp3", "./audio/l11r24.mp3", "./audio/l11r25.mp3", "./audio/l11r26.mp3", "./audio/l11r27.mp3", "./audio/l11r28.mp3", "./audio/l11r29.mp3", "./audio/l11r30.mp3", "./audio/l11r31.mp3", "./audio/l11r32.mp3", "./audio/l11r33.mp3", "./audio/l11r34.mp3", "./audio/l12r00.mp3", "./audio/l12r01.mp3", "./audio/l12r02.mp3", "./audio/l12r03.mp3", "./audio/l12r04.mp3", "./audio/l12r05.mp3", "./audio/l12r06.mp3", "./audio/l12r07.mp3", "./audio/l12r08.mp3", "./audio/l12r09.mp3", "./audio/l13r00.mp3", "./audio/l13r01.mp3", "./audio/l13r02.mp3", "./audio/l13r03.mp3", "./audio/l13r04.mp3", "./audio/l13r05.mp3", "./audio/l13r06.mp3", "./audio/l13r07.mp3", "./audio/l13r08.mp3", "./audio/l13r09.mp3", "./audio/l13r10.mp3", "./audio/l13r11.mp3", "./audio/l13r12.mp3", "./audio/l14r00.mp3", "./audio/l14r01.mp3", "./audio/l14r02.mp3", "./audio/l14r03.mp3", "./audio/l14r04.mp3", "./audio/l14r05.mp3", "./audio/l14r06.mp3", "./audio/l15r00.mp3", "./audio/l15r01.mp3", "./audio/l15r02.mp3", "./audio/l15r03.mp3", "./audio/l16r00.mp3", "./audio/l16r01.mp3", "./audio/l16r02.mp3", "./audio/l16r03.mp3", "./audio/l17r00.mp3", "./audio/l17r01.mp3", "./audio/l17r02.mp3", "./audio/l17r03.mp3", "./audio/l17r04.mp3", "./audio/l17r05.mp3", "./audio/l17r06.mp3", "./audio/l17r07.mp3", "./audio/l17r08.mp3", "./audio/l17r09.mp3", "./audio/l17r10.mp3", "./audio/l17r11.mp3", "./audio/l17r12.mp3", "./audio/l17r13.mp3", "./audio/l17r14.mp3", "./audio/l17r15.mp3", "./audio/l1r00.mp3", "./audio/l1r01.mp3", "./audio/l1r02.mp3", "./audio/l1r03.mp3", "./audio/l1r04.mp3", "./audio/l1r05.mp3", "./audio/l2r00.mp3", "./audio/l2r01.mp3", "./audio/l2r02.mp3", "./audio/l2r03.mp3", "./audio/l2r04.mp3", "./audio/l2r05.mp3", "./audio/l2r06.mp3", "./audio/l2r07.mp3", "./audio/l2r08.mp3", "./audio/l2r09.mp3", "./audio/l2r10.mp3", "./audio/l2r11.mp3", "./audio/l2r12.mp3", "./audio/l2r13.mp3", "./audio/l2r14.mp3", "./audio/l2r15.mp3", "./audio/l2r16.mp3", "./audio/l2r17.mp3", "./audio/l2r18.mp3", "./audio/l2r19.mp3", "./audio/l2r20.mp3", "./audio/l2r21.mp3", "./audio/l3r00.mp3", "./audio/l3r01.mp3", "./audio/l3r02.mp3", "./audio/l3r03.mp3", "./audio/l4r00.mp3", "./audio/l4r01.mp3", "./audio/l4r02.mp3", "./audio/l4r03.mp3", "./audio/l4r04.mp3", "./audio/l4r05.mp3", "./audio/l4r06.mp3", "./audio/l4r07.mp3", "./audio/l4r08.mp3", "./audio/l4r09.mp3", "./audio/l4r10.mp3", "./audio/l5r00.mp3", "./audio/l5r01.mp3", "./audio/l5r02.mp3", "./audio/l5r03.mp3", "./audio/l5r04.mp3", "./audio/l5r05.mp3", "./audio/l5r06.mp3", "./audio/l5r07.mp3", "./audio/l5r08.mp3", "./audio/l5r09.mp3", "./audio/l5r10.mp3", "./audio/l6r00.mp3", "./audio/l6r01.mp3", "./audio/l6r02.mp3", "./audio/l6r03.mp3", "./audio/l6r04.mp3", "./audio/l6r05.mp3", "./audio/l6r06.mp3", "./audio/l6r07.mp3", "./audio/l6r08.mp3", "./audio/l7r00.mp3", "./audio/l7r01.mp3", "./audio/l7r02.mp3", "./audio/l7r03.mp3", "./audio/l7r04.mp3", "./audio/l8r00.mp3", "./audio/l8r01.mp3", "./audio/l8r02.mp3", "./audio/l8r03.mp3", "./audio/l8r04.mp3", "./audio/l8r05.mp3", "./audio/l8r06.mp3", "./audio/l8r07.mp3", "./audio/l8r08.mp3", "./audio/l8r09.mp3", "./audio/l8r10.mp3", "./audio/l8r11.mp3", "./audio/l8r12.mp3", "./audio/l8r13.mp3", "./audio/l8r14.mp3", "./audio/l8r15.mp3", "./audio/l8r16.mp3", "./audio/l8r17.mp3", "./audio/l8r18.mp3", "./audio/l8r19.mp3", "./audio/l9r00.mp3", "./audio/l9r01.mp3", "./audio/l9r02.mp3", "./audio/l9r03.mp3", "./audio/l9r04.mp3", "./audio/l9r05.mp3", "./audio/l9r06.mp3", "./audio/l9r07.mp3", "./audio/l9r08.mp3", "./audio/l9r09.mp3", "./audio/l9r10.mp3", "./audio/l9r11.mp3", "./audio/l9r12.mp3", "./audio/l9r13.mp3", "./audio/l9r14.mp3", "./audio/l9r15.mp3", "./audio/l9r16.mp3", "./audio/l9r17.mp3", "./audio/rasm01.mp3", "./audio/rasm02.mp3", "./audio/rasm03.mp3", "./audio/rasm04.mp3", "./audio/rasm05.mp3", "./audio/rasm06.mp3", "./audio/rasm07.mp3", "./audio/rasm08.mp3", "./audio/rasm09.mp3", "./audio/rasm10.mp3", "./audio/rasm11.mp3", "./audio/rasm12.mp3", "./audio/rasm13.mp3", "./audio/rasm14.mp3", "./audio/rasm15.mp3", "./audio/rasm16.mp3", "./audio/rule01.mp3", "./audio/rule02.mp3", "./audio/rule03.mp3", "./audio/rule04.mp3", "./audio/rule05.mp3", "./audio/rule06.mp3", "./audio/rule07.mp3", "./audio/rule08.mp3", "./audio/rule09.mp3", "./audio/rule10.mp3", "./audio/rule11.mp3", "./audio/rule12.mp3", "./audio/rule13.mp3", "./audio/rule14.mp3", "./audio/rule15.mp3", "./audio/rule16.mp3", "./audio/rule17.mp3", "./audio/rule18.mp3", "./audio/rule19.mp3"];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    for(const k of await caches.keys()) if(k!==VERSION) await caches.delete(k);
    await self.clients.claim();
    // Save every lesson's audio so the whole book works offline.
    const c=await caches.open(VERSION);
    for(const f of AUDIO){ if(!(await c.match(f))){ try{ await c.add(f); }catch(err){} } }
  })());
});

self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const url=new URL(req.url);
  const isPage=req.mode==='navigate'||url.pathname.endsWith('.html');
  if(isPage){
    e.respondWith(fetch(req).then(r=>{ const copy=r.clone(); caches.open(VERSION).then(c=>c.put(req,copy)); return r; })
      .catch(()=>caches.match(req).then(r=>r||caches.match('./nooraniyah-companion.html'))));
    return;
  }
  const isFont=/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if(url.origin===location.origin||isFont){
    e.respondWith(caches.match(req).then(hit=>{
      const net=fetch(req).then(r=>{ if(r.ok||r.type==='opaque'){ const copy=r.clone(); caches.open(VERSION).then(c=>c.put(req,copy)); } return r; });
      return hit||net;
    }));
  }
});

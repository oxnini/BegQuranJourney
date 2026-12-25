// Offline copy of the site.
// Page files (SHELL) open from the saved copy at once, so the app starts instantly with or without a signal. In the background they are
// compared with the live site; when any has changed, the whole set is saved together and the open page is told ('updated').
// So nothing needs bumping when a page file changes.
// Audio is saved once and kept. AUDIO lists the lesson and rules clips with a fingerprint each, so only a clip that changed is
// downloaded again. Verse audio (audio/q/) is saved when a surah is added to your list or played. After changing any mp3,
// run tools/build_sw.py, which rewrites the block below (tools/check.sh fails if that was forgotten).
/*AUDIO*/
const AUDIO={"l10r00":"2095f7b","l10r01":"43be575","l10r02":"44dabce","l10r03":"65d4f9c","l10r04":"3bfa543","l10r05":"01b63e7","l10r06":"dfb2b64","l10r07":"c459da0","l11r00":"dd9b615","l11r01":"fc54e5d","l11r02":"89f8eac","l11r03":"7358f41","l11r04":"51e1679","l11r05":"2a3c8ea","l11r06":"321313e","l11r07":"b5c5647","l11r08":"9798714","l11r09":"d970d2d","l11r10":"e89645e","l11r11":"e16fbf2","l11r12":"9ec5836","l11r13":"3a00981","l11r14":"3d1f195","l11r15":"c8fe59f","l11r16":"fe17ac7","l11r17":"5ee0efa","l11r18":"af48a29","l11r19":"647a3a7","l11r20":"7026335","l11r21":"e67f33d","l11r22":"5469b72","l11r23":"182228d","l11r24":"90c40fd","l11r25":"b1cfe09","l11r26":"5fd65fd","l11r27":"b1e71c5","l11r28":"3fcf623","l11r29":"16cf35a","l11r30":"8690933","l11r31":"01cc791","l11r32":"925d95a","l11r33":"ebf7df2","l11r34":"81622b8","l12r00":"956e1ac","l12r01":"53e9a85","l12r02":"34be303","l12r03":"bd19352","l12r04":"5345dc1","l12r05":"8d30cc1","l12r06":"2c4caac","l12r07":"c5a52ca","l12r08":"6bc860c","l12r09":"2ecb094","l13r00":"afda093","l13r01":"4cca6f8","l13r02":"4ecc78b","l13r03":"db374b0","l13r04":"75bbc68","l13r05":"6730fd7","l13r06":"b3e786a","l13r07":"514eddc","l13r08":"1507cdf","l13r09":"a2c05b9","l13r10":"f357042","l13r11":"8165f03","l13r12":"ac29118","l14r00":"b1902c7","l14r01":"b09d759","l14r02":"3d98160","l14r03":"b031e1d","l14r04":"db22197","l14r05":"f204dce","l14r06":"7d008a0","l15r00":"3803299","l15r01":"a61d0ff","l15r02":"ca1d584","l15r03":"482abc4","l16r00":"64b2ad0","l16r01":"e527e96","l16r02":"6785160","l16r03":"a8d4145","l17r00":"81b8c54","l17r01":"f62bdbc","l17r02":"a26e451","l17r03":"7ff1c40","l17r04":"52f73fe","l17r05":"fdcae90","l17r06":"b267f6e","l17r07":"2adf304","l17r08":"c8f8be8","l17r09":"55ac073","l17r10":"1139cd8","l17r11":"a207057","l17r12":"090f109","l17r13":"75086bb","l17r14":"c9662b5","l17r15":"8f99c0c","l1r00":"29080e2","l1r01":"be603cb","l1r02":"bea7abf","l1r03":"720a4be","l1r04":"b27616f","l1r05":"eb31484","l2r00":"b65aec5","l2r01":"1699e0c","l2r02":"de7bb11","l2r03":"b58f71a","l2r04":"ca9f0a6","l2r05":"3254e8f","l2r06":"90af8fe","l2r07":"6650bf3","l2r08":"7bd72ec","l2r09":"2d68710","l2r10":"68a11ee","l2r11":"8f2fcd8","l2r12":"deaf9c1","l2r13":"2edf543","l2r14":"2c1a8c5","l2r15":"3fe8d62","l2r16":"94c0839","l2r17":"b1ef6c2","l2r18":"ae1b6ae","l2r19":"943f560","l2r20":"adb8e2f","l2r21":"266dbe8","l3r00":"796f5fd","l3r01":"0022012","l3r02":"79338ce","l3r03":"16e6f03","l4r00":"94a4d50","l4r01":"75ce8b3","l4r02":"fc2986c","l4r03":"8ea3196","l4r04":"d5151e6","l4r05":"d34f06a","l4r06":"7b584d9","l4r07":"e5b90ea","l4r08":"f6e18e2","l4r09":"f17419c","l4r10":"f1c8249","l5r00":"ebc391b","l5r01":"bc12c8f","l5r02":"abe681d","l5r03":"b503438","l5r04":"2aeb368","l5r05":"33b1388","l5r06":"6b13f3b","l5r07":"e1b3fbb","l5r08":"7308781","l5r09":"6e1d1a7","l5r10":"ec7c6b9","l6r00":"2e6bd7f","l6r01":"12f1e02","l6r02":"a80d768","l6r03":"d68eb1d","l6r04":"63adae0","l6r05":"7f795d5","l6r06":"174766f","l6r07":"72d99f1","l6r08":"f3148cc","l7r00":"5672d5d","l7r01":"bccf716","l7r02":"abd1e8c","l7r03":"52a9766","l7r04":"9870099","l8r00":"697a4d8","l8r01":"2bec71d","l8r02":"cd3235d","l8r03":"82c9a37","l8r04":"a0b45ba","l8r05":"78e18c0","l8r06":"125a32e","l8r07":"e305d63","l8r08":"22ddb36","l8r09":"f18ddcb","l8r10":"edad0ef","l8r11":"537dd99","l8r12":"dcd1af0","l8r13":"732b3ea","l8r14":"d4e352f","l8r15":"977dfaa","l8r16":"8cbd962","l8r17":"60fb9d9","l8r18":"c49da96","l8r19":"f7a9ad7","l9r00":"b8baf94","l9r01":"4181b4d","l9r02":"692612b","l9r03":"d78c189","l9r04":"fc6775f","l9r05":"1162b10","l9r06":"b9bd4db","l9r07":"c969dd4","l9r08":"e0ddcca","l9r09":"30a6718","l9r10":"3ec0897","l9r11":"c3be6dd","l9r12":"dda3afd","l9r13":"06fec30","l9r14":"7709d7e","l9r15":"6195159","l9r16":"6c28574","l9r17":"52219bf","rasm01":"9f81c37","rasm02":"0ce6260","rasm03":"874c730","rasm04":"963d41d","rasm05":"d290cd8","rasm06":"a0abba1","rasm07":"2c05c92","rasm08":"20049f0","rasm09":"fdfb03c","rasm10":"3b0092b","rasm11":"7098746","rasm12":"d479be7","rasm13":"36557aa","rasm14":"525a443","rasm15":"6e635d0","rasm16":"b0747e6","rule01":"0da8fcc","rule02":"80de861","rule03":"810ff21","rule04":"e4cd119","rule05":"22e912b","rule06":"e0ed805","rule07":"834dbfa","rule08":"acf5cdb","rule09":"5955caa","rule10":"29bbf8a","rule11":"68682ac","rule12":"7de65e4","rule13":"a93165a","rule14":"b94aec0","rule15":"58cb47e","rule16":"a03d33d","rule17":"e846dc9","rule18":"bd9ed6c","rule19":"77f0cc9"}, VERSES='f4fea52';
/*END*/
const PAGES='nq-pages', SOUND='nq-audio', KEEP=[PAGES,SOUND];
const SHELL=['./nooraniyah-companion.html','./surahs.css','./surahs.js','./surah-data.js','./manifest.webmanifest'];
const FIXED=['./icon-180.png','./icon-192.png','./icon-512.png',...['BookNaskh-Regular','BookNaskh-Bold',
  ...['Alegreya','Alegreya-Italic','AlegreyaSC-Medium','AlegreyaSC-Bold','AlegreyaSans-Regular','AlegreyaSans-Italic','AlegreyaSans-Medium','AlegreyaSans-Bold'].flatMap(f=>[f,f+'-ext'])].map(f=>`./fonts/${f}.woff2`)];
const abs=u=>new URL(u,self.registration.scope).href;

let refreshing=null;
/* Fetch every page file, compare with the saved copy, and swap them all in one go. If any one fails, nothing changes. */
function refresh(){
  return refreshing||(refreshing=(async()=>{
    const c=await caches.open(PAGES);
    const got=await Promise.all(SHELL.map(async u=>{ const r=await fetch(u,{cache:'no-cache'}); if(!r.ok) throw new Error(u+' '+r.status); return [u,r]; }));
    let first=false, changed=false;
    for(const [u,r] of got){
      const old=await c.match(abs(u));
      if(!old){ first=true; continue; }
      if(!changed&&(await old.text())!==(await r.clone().text())) changed=true;
    }
    if(first||changed) await Promise.all(got.map(([u,r])=>c.put(abs(u),r)));
    if(changed) for(const w of await self.clients.matchAll({type:'window'})) w.postMessage('updated');
  })().catch(()=>{}).finally(()=>{refreshing=null}));
}

self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(PAGES);
  await c.addAll(SHELL.map(u=>new Request(u,{cache:'no-cache'})));
  for(const u of FIXED) if(!(await c.match(abs(u)))) await c.add(u);
  await self.skipWaiting();
})()));

const INDEX=()=>abs('./audio/index.json');
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    const s=await caches.open(SOUND);
    let had=await s.match(INDEX()).then(r=>r?r.json():null);
    // moving from the older one-cache-per-version setup: take its clips along instead of downloading 30 MB again (nq-18 holds today's clips)
    for(const k of await caches.keys()){
      if(KEEP.includes(k)) continue;
      if(k==='nq-18'&&!had){ const o=await caches.open(k); had={};
        for(const f in AUDIO){ const u=abs(`./audio/${f}.mp3`), r=await o.match(u); if(r){ await s.put(u,r); had[f]=AUDIO[f]; } } }
      await caches.delete(k);
    }
    had=had||{};
    if(had._q&&had._q!==VERSES) for(const r of await s.keys()) if(r.url.includes('/audio/q/')) await s.delete(r);
    had._q=VERSES;
    for(const f in had) if(f!=='_q'&&had[f]!==AUDIO[f]){ await s.delete(abs(`./audio/${f}.mp3`)); delete had[f]; }
    await s.put(INDEX(),new Response(JSON.stringify(had)));
    await self.clients.claim();
  })());
});
// Save every lesson's audio, a few at a time, so the whole book works offline. The page asks for this a little after each opening,
// so a download that iOS cuts short simply carries on next time.
let filling=null;
const fill=()=>filling||(filling=(async()=>{
  const s=await caches.open(SOUND), had=await s.match(INDEX()).then(r=>r?r.json():{});
  const save=()=>s.put(INDEX(),new Response(JSON.stringify(had)));
  const todo=Object.keys(AUDIO).filter(f=>had[f]!==AUDIO[f]); let n=0;
  const run=async()=>{ for(let f;(f=todo.shift());){ const u=abs(`./audio/${f}.mp3`);
    try{ const r=await fetch(u,{cache:'no-cache'}); if(r.status===200){ await s.put(u,r); had[f]=AUDIO[f]; if(++n%10===0) await save(); } }catch(e){ if(!navigator.onLine) return; } } };
  await Promise.all([run(),run(),run()]); if(n) await save();
})().catch(()=>{}).finally(()=>{filling=null}));

self.addEventListener('message',e=>{ if(e.data==='refresh') e.waitUntil(refresh()); if(e.data==='fill') e.waitUntil(fill()); });

self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const url=new URL(req.url); if(url.origin!==location.origin) return;
  if(/[?&]check\b/.test(url.search)) return;                     // the page's own checks always read the live files
  const page=req.mode==='navigate', key=url.origin+url.pathname;
  if(page||SHELL.some(u=>abs(u)===key)||FIXED.some(u=>abs(u)===key)){
    e.respondWith((async()=>{
      const c=await caches.open(PAGES);
      const hit=await c.match(page&&/\/(index\.html)?$/.test(key)?abs(SHELL[0]):key);
      if(page) e.waitUntil(refresh());
      return hit||fetch(req);
    })());
    return;
  }
  if(url.pathname.endsWith('.mp3')){
    e.respondWith((async()=>{
      const s=await caches.open(SOUND), hit=await s.match(key); if(hit) return hit;
      const r=await fetch(req); if(r.status===200) e.waitUntil(s.put(key,r.clone())); return r;
    })());
  }
});

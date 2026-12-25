/* Checks for the Surahs tab. The page loads this only with ?check (see tools/check.sh). They run on a separate saved key, so a real log is never touched. */
(function(){
'use strict';
const {NQ,NQS,SURAHS:Q}=window, T=NQ.checks; if(!NQS){ T.push(['surahs-loaded',()=>'surahs.js did not start']); return; }
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b)||`got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`;
const all=(...r)=>r.find(x=>x!==true)||true;
const open=h=>{ if(NQ.tab()!=='surahs') $('.tabs [data-tab="surahs"]').click(); history.replaceState(null,'','#'+h); NQS.route(h); };   // (tapping Surahs while on it goes back to the list)
const reset=()=>{ NQS.S=NQS.seed(); };
// play without sound: every clip "ends" at once, and the order is written down
async function order(h,mode,turn,steps,from){
  const real=[NQ.decodeRow,NQ.cut,NQ.wavFrom,NQ.playUrl], got=[]; reset(); open(h); NQS.P.mode=mode; NQS.P.turn=turn;
  NQ.decodeRow=async()=>({sampleRate:100}); NQ.cut=(b,s,e)=>new Float32Array(Math.max(1,Math.round((e-s)*100))); NQ.wavFrom=(x)=>'clip:'+x.length;
  await new Promise(done=>{ const t=setTimeout(done,1500);
    NQ.playUrl=(u,end)=>{ got.push(NQS.SP.v+(NQS.SP.u?'.'+NQS.SP.u:'')); if(got.length>=steps){ clearTimeout(t); setTimeout(done,20); } else setTimeout(end,0); return Promise.resolve(); };
    if(from) from(); else NQS.start(); setTimeout(()=>{ if(!NQS.SP.on){ clearTimeout(t); done(); } },700); });
  NQ.stopAudio(); [NQ.decodeRow,NQ.cut,NQ.wavFrom,NQ.playUrl]=real; NQS.P.mode='surah'; NQS.P.turn=0; return got.join(' ');
}
T.push(
  ['surahs-seeded',()=>{ reset(); const s=NQS.S.s, of=st=>Object.keys(s).filter(n=>s[n].st===st).map(Number); return all(eq(of('known'),[108,109,112,113,114]),eq(of('learn'),[110,111]),eq(NQS.due(),[114,113,112,109,108])); }],
  ['surah-data-sound',()=>{ const bad=[]; let n=0; for(const s in Q) Q[s].v.forEach((v,i)=>{ n++; let t=0; for(const w of v.w){ if(!w[0]||!w[1]||!(w[2]>=t-.35)||!(w[3]>w[2])||w[3]>v.d+.05) bad.push(`${s}:${i+1} ${w[0]}`); t=w[3]; } if(!v.t) bad.push(`${s}:${i+1} no translation`); }); return bad.length?bad.slice(0,5).join('; '):eq(n,571); }],
  ['surah-transliteration',()=>all(...[
    [110,1,'i-dhaa jaaaa-ʾa naṣ-rul-laa-hi wal-fatḥ'],[111,1,'tab-bat ya-daaaa ʾa-bii la-ha-biw wa-tabb'],[112,1,'qul hu-wal-laa-hu ʾa-ḥad'],[113,1,'qul ʾa-ʿuu-dhu bi-rab-bil-fa-laq'],
    [103,3,'il-lal-la-dhii-na ʾaa-ma-nuu wa-ʿa-mi-luṣ-ṣaa-li-ḥaa-ti wa-ta-waa-ṣaw bil-ḥaq-qi wa-ta-waa-ṣaw biṣ-ṣabr'],[98,7,'in-nal-la-dhii-na ʾaa-ma-nuu wa-ʿa-mi-luṣ-ṣaa-li-ḥaa-ti ʾu-laaaa-ʾi-ka hum khay-rul-ba-riy-yah']
    ].map(([s,v,want])=>eq(NQS.sayVerse(Q[s].v[v-1].w.map(w=>w[0])),want)))],
  ['no-blank-transliteration',()=>{ const bad=[]; for(const s in Q) Q[s].v.forEach((v,i)=>{ const t=NQS.sayVerse(v.w.map(w=>w[0])); if(!t||/[^\x20-\x7eāīūḥṣḍṭẓʾʿġḏṯ’]/i.test(t)||/undefined|\?/.test(t)) bad.push(`${s}:${i+1} ${t}`); }); return !bad.length||bad.slice(0,4).join('; '); }],
  ['review-dates',()=>{ const d='2026-12-25', f=(step,due,res)=>{ const r=NQS.schedule({step,due},res,d); return [r.step,r.due]; };
    return all(eq(f(0,d,2),[1,'2026-12-26']),eq(f(1,d,2),[2,'2026-12-28']),eq(f(4,d,2),[4,'2027-01-24']),eq(f(2,'2026-12-30',2),[2,'2026-12-30']),eq(f(2,d,1),[1,'2026-12-27']),eq(f(3,d,0),[0,'2026-12-26']),eq(NQS.gap('2026-10-24','2026-10-26'),2)); }],
  ['backup-is-cleaned',()=>{ const x='<img src=x onerror=alert(1)>', c=NQS.clean({s:{110:{st:'learn',known:[2,2,9,x],at:99,note:x,due:x},5:{st:'known'},111:{st:x}},log:[{t:1,s:110,k:'r',r:7},{t:x,s:110,k:'r'},{t:2,s:x,k:'v'},{t:3,s:110,k:'v',a:x}]});
    return all(eq(Object.keys(c.s),['110']),eq(c.s[110].known,[2]),eq(c.s[110].at,1),eq(c.s[110].due,null),eq(c.log,[{t:1,s:110,k:'r',r:1},{t:3,s:110,k:'v',a:1}]),eq(NQS.clean('x'),null)); }],
  ['note-is-text',()=>{ reset(); NQS.S.s[110].note='</textarea><img src=x id=oops>'; open('surah-110'); const ok=!$('#oops')&&$('#qnote').value.includes('<img'); reset(); return ok||'a note was read as HTML'; }],
  ['restore-merges',()=>{ reset(); const S=NQS.S; S.s[110].up=50; S.s[110].known=[1]; S.log=[{t:5,s:114,k:'r',r:2}];
    const o=JSON.parse(JSON.stringify(S)); o.s[110].up=40; o.s[110].known=[]; o.s[111].up=60; o.s[111].known=[1,2]; o.s[107]=NQS.fresh('learn'); o.log=[{t:5,s:114,k:'r',r:2},{t:4,s:113,k:'l'}];
    const ok=NQS.restore('Backup: '+JSON.stringify(o)+' .'), N=NQS.S; const r=all(ok,eq(N.s[110].known,[1]),eq(N.s[111].known,[1,2]),!!N.s[107],eq(N.log.map(e=>e.t),[4,5]),eq(NQS.restore('nonsense'),false)); reset(); return r; }],
  ['old-notes-survive-merge',()=>{ reset(); const o=JSON.parse(JSON.stringify(NQS.S)); o.s[110].note='from before'; delete o.s[110].nu; o.s[110].up=90; const c=NQS.clean(o); NQS.merge(c); const a=NQS.S.s[110].note;
    NQS.S=NQS.clean(o); NQS.merge(NQS.clean(NQS.seed())); const b=NQS.S.s[110].note; reset(); return eq([a,b],['from before','from before']); }],
  ['removed-stays-removed',()=>{ reset(); const far=NQS.clean(JSON.parse(JSON.stringify(NQS.S))); far.s[111].up=5; open('surah-111'); $('[data-rm]').click(); NQS.merge(far); const a=!NQS.S.s[111]; NQS.back(); NQS.merge(far); const b=!!NQS.S.s[111]; reset(); return all(eq(a,true),eq(b,true)); }],
  ['undo-stays-undone',()=>{ reset(); open('surah-114-test'); $('#sbar [data-res="2"]').click(); const far=NQS.clean(JSON.parse(JSON.stringify(NQS.S))); far.log.push({t:7,s:113,k:'l'}); NQS.merge(far); $('#sbar [data-do="undo"]').click(); NQS.merge(far); const r=eq([NQS.S.log.map(e=>e.t),NQS.S.s[114].due],[[7],NQS.day()]); reset(); return r; }],
  ['next-surah',()=>{ reset(); const r=[]; for(const h of ['surah-114','surah-114-test','surah-108','surah-111','surah-110']){ open(h); r.push($('#sbar .qnext')&&$('#sbar .qnext').getAttribute('href')); } [114,113,112,109,108].forEach(n=>{NQS.S.s[n].due=NQS.plus(NQS.day(),3)}); NQS.S.s[109].due=NQS.day();
    open('surah-114'); r.push($('#sbar .qnext').getAttribute('href')); open('surah-109-test'); $('#sbar [data-res="2"]').click(); r.push($('#sbar .go').getAttribute('href'),$('#sbar .qbtns a:last-child').getAttribute('href'),/everything for today/.test($('#sbar p').textContent)); reset();
    return eq(r,['#surah-113','#surah-113-test','#surah-114','#surah-110','#surah-111','#surah-109','#surahs','#surah-108-test',true]); }],
  ['log-stays-short',()=>{ reset(); open('surahs'); const h0=$('#surahhome').offsetHeight, L=[], K=['r','l','v']; for(let i=0;i<6000;i++) L.push({t:Date.now()-(6000-i)*7e6,s:[114,113,112,110,111][i%5],k:K[i%3],r:2,a:1}); const S=NQS.S; S.log=L; NQS.S=NQS.clean(S); const t0=performance.now(); open('surahs'); const ms=performance.now()-t0, h1=$('#surahhome').offsetHeight;
    $('[data-month="-1"]').click(); const m=!!$('.qday li'), d=$$('.qwk button').length; reset(); return all(h1-h0<260||`home grew by ${h1-h0}px`,ms<400||`drawing took ${Math.round(ms)} ms`,m||'no entries for last month',d>20||d+' days to tap'); }],
  ['reader-opens-at-verse',()=>{ open('surah-110-2'); const on=$$('.qv.on'); const r=all(eq(on.map(x=>x.id),['qv-2']),eq($$('.qv').length,3),!$('#sbar').hidden,eq(NQ.surahs.hash(),'surah-110')); return r; }],
  ['one-bar-at-a-time',()=>{ open('surah-110'); const a=!$('#sbar').hidden; $('.tabs [data-tab="book"]').click(); const b=$('#sbar').hidden; $('.tabs [data-tab="surahs"]').click(); return all(a,b,!$('#sbar').hidden); }],
  ['memory-covers-words',()=>{ open('surah-112-test'); const hid=()=>$$('#qv-1 .qw.h').length, tr=()=>$('#qv-1 .qt').hidden; const a=[hid(),tr()]; $('#sbar [data-do="word"]').click(); const b=[hid(),tr()]; $('#sbar [data-do="verse"]').click(); const c=[hid(),tr()]; return eq([a,b,c],[[4,true],[3,true],[0,false]]); }],
  ['recital-logged',()=>{ reset(); open('surah-114-test'); $('#sbar [data-res="2"]').click(); const r=NQS.S.s[114], L=NQS.S.log; const a=all(eq(r.due,NQS.plus(NQS.day(),1)),eq(r.step,1),eq(L.length,1),eq(L[0].r,2),eq($('#sbar .go').getAttribute('href'),'#surah-113-test'));
    $('#sbar [data-do="undo"]').click(); const b=all(eq(NQS.S.log.length,0),eq(NQS.S.s[114].due,NQS.day()),!!$('#sbar [data-res]')); reset(); return all(a,b); }],
  ['verse-ticks',()=>{ reset(); open('surah-110'); const k=()=>$('#qv-2 .qknow'); k().click(); const a=all(eq(NQS.S.s[110].known,[2]),eq(NQS.S.log.length,1)); k().click(); const b=all(eq(NQS.S.s[110].known,[]),eq(NQS.S.log.length,0)); [1,2,3].forEach(v=>$(`#qv-${v} .qknow`).click());
    const go=$('.qstand .go'); if(!go) return 'no Mark as memorised'; go.click(); const c=all(eq(NQS.S.s[110].st,'known'),eq(NQS.S.s[110].due,NQS.plus(NQS.day(),1))); reset(); return all(a,b,c); }],
  ['plays-in-order',async()=>{ const at=(h,v)=>()=>{ $(`#sbar [data-step="1"]`).click(); if(v===3) $(`#sbar [data-step="1"]`).click(); NQS.start(); };
    return all(eq(await order('surah-110','surah',0,9),'0 1 2 3'),eq(await order('surah-1','surah',0,9),'1 2 3 4 5 6 7'),eq(await order('surah-110','one',0,9),'1'),eq(await order('surah-110','loop',0,3),'1 1 1'),
      eq(await order('surah-110','x3',0,20),'1 1 1 2 2 2 3 3 3'),eq(await order('surah-110','upto',0,5,at('',2)),'1 2 1 2 1'),eq(await order('surah-110','all',0,6),'0 1 2 3 1 2'),eq(await order('surah-110','surah',0,9,()=>$('#qv-2 .qp').click()),'2')); }],
  ['my-turn-splits-long-verses',async()=>{ let s=0,v=0; for(const n in Q) Q[n].v.forEach((x,i)=>{ if(!s&&x.b&&i+1<Q[n].v.length){ s=n; v=i+1; } }); if(!s) return 'no verse has breath points';
    const n=Q[s].v[v-1].b.length+1, got=await order(`surah-${s}-${v}`,'one',1,20); return eq(got,Array.from({length:n},(_,i)=>v+(i?'.'+i:'')).join(' ')); }],
  ['every-verse-has-audio',async()=>{ if(location.protocol==='file:') return true; const L=[]; for(const s in Q) Q[s].v.forEach((_,i)=>L.push(`audio/q/${s.padStart(3,'0')}${String(i+1).padStart(3,'0')}.mp3`)); const bad=[];
    await Promise.all(Array.from({length:12},async()=>{ for(let f;(f=L.pop());){ const r=await fetch(f,{method:'HEAD'}); if(!r.ok||+r.headers.get('content-length')<3000) bad.push(f); } })); return !bad.length||bad.slice(0,5).join(' '); }],
  ['surahs-files-in-sw',async()=>{ if(location.protocol==='file:') return true; const sw=await (await fetch('sw.js',{cache:'no-store'})).text(); const miss=['surahs.css','surahs.js','surah-data.js'].filter(f=>!sw.includes(f)); return !miss.length||'not saved offline: '+miss; }]
);
})();

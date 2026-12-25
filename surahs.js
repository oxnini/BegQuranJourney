/* The Surahs tab: the surahs you are learning and the ones you know, a verse-by-verse reader, reciting from memory, and the log.
   Data: surah-data.js (built by tools/build_surahs.py). It borrows the spelling engine and the shared <audio> from the main page (window.NQ).
   Your list and log are saved on this device (localStorage nq-hifz). "Phone and Mac together" can also keep them the same on two devices,
   through a secret gist in your own GitHub account; "Back up" copies them out and in by hand. */
(function(){
'use strict';
const NQ=window.NQ, Q=window.SURAHS;
if(!NQ||!Q) return;
const {esc,arNum,ICON,analyse,stopForm,breakdownHTML}=NQ;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const view=$('#surahsview'), bar=$('#sbar'), snav=$('#snav');
const ALL=Object.keys(Q).map(Number), title=n=>`${n} ${Q[n].n}`, count=n=>Q[n].v.length;
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;

/* ---------- how a verse is said ----------
   The site's own spelling engine reads the whole verse, joined up, and stops at its end (the last vowel drops, ة becomes h).
   Compared with quran.com's transliteration for all 571 verses (Dec 2026). They differ where words join or stop, and quran.com leaves
   some long vowels short in writing (لَهُۥ, ٱلصَّلَوٰةَ). */
const STOPS=/ ?[\u06d6-\u06db]/g;
function plain(t){
  return t.replace(/\u06e0/g,'\u06df').replace(/\u06dc/g,'').replace(STOPS,'')
    .replace(/\u08f0/g,'\u064b').replace(/\u08f1/g,'\u064c').replace(/\u08f2/g,'\u064d')   // staggered tanween: the same sounds
    .replace(/\u0640(?!\u0654)/g,'')
    .replace(/(لل\u0651\u064e|لل\u064e\u0651)(?=ه[\u064b-\u0650\u06e1]?(?:$|\s|م\u0651\u064e|م\u064e\u0651))/g,'$1\u0670');   // Allah is said with a long “aa” the print doesn't write
}
// the small meem of a tanween (أَحَدُۢ) is for reading on into ب; on its own or stopping, it is an ordinary tanween
const TAN={'\u064e':'\u064b','\u064f':'\u064c','\u0650':'\u064d'};
const solo=t=>plain(t).replace(/([\u064e\u064f\u0650])[\u06e2\u06ed](?=ا?$)/,(m,v)=>TAN[v]);
function sayWord(w,last){ const s=analyse(solo(w)).together; if(!last) return s; const e=sayVerse([w]); return e===s?s:`${s}, stopping here: ${e}`; }
function sayVerse(ws){
  const p=ws.map(plain), end=stopForm(solo(ws[ws.length-1])); p[p.length-1]=end;
  const out=analyse(p.join(' ')).together.split(' '); let w=out.pop();
  // the long vowel before the stop may be held for 2, 4 or 6 counts; written short here, so the line stays readable (a ~ keeps its 4)
  const four=/\u0653[^\u0621-\u064a]*[\u0621-\u064a][^\u0621-\u064a]*$/.test(end);
  w=w.replace(/([aiu])\1{2,}(?=[^aiu\- ]*$)/,(m,v)=>v.repeat(four?4:2));
  return [...out,w].join(' ');
}
const sayHTML=t=>esc(t).replace(/-/g,'<i>-</i>');

/* ---------- your list and log ---------- */
const TESTING=/[?&]check\b/.test(location.search), KEY=TESTING?'nq-hifz-check':'nq-hifz';   // the page's self-test never touches your real log
const pad2=n=>String(n).padStart(2,'0');
const day=(d=new Date())=>`${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
const at=s=>{ const [y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d); };
const plus=(s,n)=>{ const d=at(s); d.setDate(d.getDate()+n); return day(d); };
const gap=(a,b)=>Math.round((at(b)-at(a))/864e5);           // days from a to b (rounded: a clock change makes a 23-hour day)
const WD=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], MO=['January','February','March','April','May','June','July','August','September','October','November','December'];
const RES=['needs work','a few slips','smooth'];
/* When a surah comes round again. Smooth: 1, 3, 7, 14, then every 30 days. A few slips: 2 days, and one step back.
   Needs work: tomorrow, from the start. A smooth recital before it is due is logged but doesn't push it further off. */
const STEPS=[1,3,7,14,30];
function schedule(r,res,today){
  if(res===2){ if(r.due&&r.due>today) return {step:r.step,due:r.due}; return {step:Math.min(r.step+1,STEPS.length-1),due:plus(today,STEPS[r.step])}; }
  if(res===1) return {step:Math.max(0,r.step-1),due:plus(today,2)};
  return {step:0,due:plus(today,1)};
}
const fresh=st=>({st,known:[],at:1,step:0,due:st==='known'?day():null,note:'',nu:0,up:Date.now()});
function seed(){ const s={}; [114,113,112,109,108].forEach(n=>{s[n]=fresh('known')}); [111,110].forEach(n=>{s[n]=fresh('learn')}); Object.values(s).forEach(r=>{r.up=0}); return {v:1,s,log:[],x:{},dev:{}}; }
// anything read back in (this device, or a pasted backup) is rebuilt field by field, so nothing odd gets in
const MAXLOG=12000, DEVICES=['iPhone','iPad','Mac','Android','Computer'];   // 12,000 entries is years of practice, and about half of what a gist can hold
const isDay=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x);
function clean(o){
  if(!o||typeof o!=='object'||!o.s||typeof o.s!=='object') return null;
  const out={v:1,s:{},log:[],x:{},dev:{}};
  for(const n of ALL){ const r=o.s[n]; if(!r||(r.st!=='learn'&&r.st!=='known')) continue; const N=count(n), int=(x,a,b,d)=>Number.isInteger(x)&&x>=a&&x<=b?x:d;
    out.s[n]={st:r.st,known:[...new Set(Array.isArray(r.known)?r.known:[])].filter(v=>Number.isInteger(v)&&v>=1&&v<=N).sort((a,b)=>a-b),at:int(r.at,1,N,1),step:int(r.step,0,STEPS.length-1,0),
      due:r.st==='known'?(isDay(r.due)?r.due:day()):null,note:typeof r.note==='string'?r.note.slice(0,4000):'',nu:Number.isFinite(r.nu)?r.nu:r.note?(r.up||1):0,up:Number.isFinite(r.up)?r.up:0}; }
  for(const e of Array.isArray(o.log)?o.log:[]) if(e&&Number.isFinite(e.t)&&Q[e.s]&&'rvml'.includes(e.k)&&String(e.k).length===1)
    out.log.push({t:e.t,s:+e.s,k:e.k,...(e.k==='r'?{r:[0,1,2].includes(e.r)?e.r:1}:{}),...(e.k==='v'?{a:Math.max(1,Math.min(count(e.s),e.a|0))}:{})});
  // x: what was taken away and when (s110 = a surah, "time,surah,kind" = a log entry), so another device's copy can't bring it back
  if(o.x&&typeof o.x==='object') for(const k of Object.keys(o.x).sort()) if(/^(s\d{1,3}|\d{1,16},\d{1,3},[rvml])$/.test(k)&&Number.isFinite(o.x[k])) out.x[k]=o.x[k];
  if(o.dev&&typeof o.dev==='object') for(const k of Object.keys(o.dev).sort().slice(0,12)){ const d=o.dev[k]; if(/^[a-z0-9]{6}$/.test(k)&&d&&DEVICES.includes(d.n)&&isDay(d.t)) out.dev[k]={n:d.n,t:d.t}; }
  out.log=out.log.sort((a,b)=>a.t-b.t||a.s-b.s||(a.k<b.k?-1:1)).slice(-MAXLOG);
  return out;
}
const idOf=e=>[e.t,e.s,e.k].join();
// is b the newer copy? With the same time on both, pick one by its content, so two devices always settle on the same one
const core=r=>JSON.stringify([r.st,r.known,r.step,r.due]), newer=(a,b)=>b.up!==a.up?b.up>a.up:core(b)>core(a), newerNote=(a,b)=>b.nu!==a.nu?b.nu>a.nu:b.note>a.note;
/* Put another copy (a backup, or the one your devices share) together with this one. For each surah the newer copy wins, and the newer note;
   the logs are added together; anything taken away on either side stays away. */
function merge(o){
  for(const k in o.x) S.x[k]=Math.max(S.x[k]||0,o.x[k]);
  for(const n in o.s){ const a=S.s[n], b=o.s[n]; if(!a){ S.s[n]={...b}; continue; }
    const note=newerNote(a,b)?b:a; if(newer(a,b)) S.s[n]={...b,at:a.at}; S.s[n].note=note.note; S.s[n].nu=note.nu; }
  for(const n in S.s) if((S.x['s'+n]||0)>S.s[n].up) delete S.s[n];
  const have=new Set(S.log.map(idOf)); S.log=S.log.concat(o.log.filter(e=>!have.has(idOf(e)))).filter(e=>!S.x[idOf(e)]);
  Object.assign(S.dev,o.dev); S=clean(S);
}
let S=null;
function load(){ let o=null, raw=null; try{ raw=localStorage.getItem(KEY); o=clean(JSON.parse(raw)); if(raw&&!o) localStorage.setItem(KEY+'-unread',raw); }catch(e){ try{ if(raw) localStorage.setItem(KEY+'-unread',raw); }catch(x){} } S=o||seed(); }   // anything unreadable is kept aside, not overwritten
let asked=false;
function save(quiet){                                          // quiet: nothing the other device needs to know
  try{ localStorage.setItem(KEY,JSON.stringify(S)); }
  catch(e){ say('Your progress couldn’t be saved on this device. Copy a backup from the Surahs page.'); return; }
  if(!asked){ asked=true; try{ navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{}); }catch(e){} }
  if(!quiet) syncSoon();
}
const touch=n=>{ S.s[n].up=Date.now(); };
const mine=st=>ALL.filter(n=>S.s[n]&&S.s[n].st===st).sort((a,b)=>b-a);
const due=()=>{ const t=day(); return mine('known').filter(n=>S.s[n].due<=t).sort((a,b)=>S.s[a].due<S.s[b].due?-1:S.s[a].due>S.s[b].due?1:b-a); };
const lastR=n=>{ for(let i=S.log.length-1;i>=0;i--) if(S.log[i].s===n&&S.log[i].k==='r') return S.log[i]; return null; };
function logIt(n,k,x={}){ S.log.push({t:Date.now(),s:n,k,...x}); if(S.log.length>MAXLOG) S.log.shift(); }
function heard(n){ const t=day(); for(let i=S.log.length-1;i>=0&&day(new Date(S.log[i].t))===t;i--) if(S.log[i].s===n&&S.log[i].k==='l') return; logIt(n,'l'); save(); }
// the surah to go on to: one that is due if there is one, else the next on the same list (memorised, or learning), round and round
function nextOf(n){
  const D=due().filter(x=>x!==n), me=S.s[n]; if(!me) return D[0]||null;
  const list=mine(me.st), i=list.indexOf(n), ring=[...list.slice(i+1),...list.slice(0,i)];
  return (me.st==='known'?ring.find(x=>D.includes(x)):ring[0])||D[0]||ring[0]||null;
}
const nextUnknown=n=>{ const k=S.s[n].known; for(let v=1;v<=count(n);v++) if(!k.includes(v)) return v; return 1; };
function ago(d){ const g=gap(d,day()); return g<=0?'today':g===1?'yesterday':g<14?`${g} days ago`:`${Math.floor(g/7)} weeks ago`; }
function when(d){ const g=gap(day(),d); return g<=0?'today':g===1?'tomorrow':g<7?`on ${WD[at(d).getDay()]}`:`in ${g} days`; }

/* small settings */
const P={tr:1,en:1,mode:'surah',turn:0,size:2};
try{ Object.assign(P,JSON.parse(localStorage.getItem('nq-sq'))||{}); }catch(e){}
const saveP=()=>{ try{ localStorage.setItem('nq-sq',JSON.stringify(P)); }catch(e){} };
const MODES=[['surah','Play to the end'],['one','This verse once'],['loop','Loop this verse'],['x3','Each verse ×3'],['upto','Loop 1 to here'],['all','Loop the surah']];
if(!MODES.some(m=>m[0]===P.mode)) P.mode='surah';
P.size=Math.max(0,Math.min(5,P.size|0));

/* one line at the bottom of the screen, with an optional button; goes by itself */
let sayT=0;
function say(msg,label,fn){
  const el=$('#notice'); clearTimeout(sayT); el.textContent=msg+' ';
  if(label){ const b=document.createElement('button'); b.type='button'; b.textContent=label; b.onclick=()=>{ el.hidden=true; fn(); }; el.append(b); }
  el.hidden=false; sayT=setTimeout(()=>{el.hidden=true},label?8000:4500);
}

/* ---------- the list ---------- */
let cur=0, mode='read', homeY=0;                              // cur: the surah open in the reader (0 = the list)
const oval=n=>`<span class="qo" aria-hidden="true">${n}</span>`;
const nameHTML=n=>`<span class="qname"><b>${esc(Q[n].n)}</b><small>${esc(Q[n].en)} · <span class="nw">${plural(count(n),'verse')}</span></small></span>`;
const arName=n=>`<span class="qar ar" lang="ar">${esc(Q[n].ar)}</span>`;
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
/* The log is a month at a time: tap a day to see it, one line per surah. So it stays the same length however much is in it. */
let calM=null, calD=null;                                      // the month on show (its first day) and the day picked; null = today
const dayName=d=>{ const g=gap(d,day()), x=at(d); return g===0?'Today':g===1?'Yesterday':`${WD[x.getDay()]} ${x.getDate()} ${MO[x.getMonth()]}${d.slice(0,4)===day().slice(0,4)?'':' '+d.slice(0,4)}`; };
function dayHTML(d){
  const by=new Map(); S.log.forEach(e=>{ if(day(new Date(e.t))===d){ if(!by.has(e.s)) by.set(e.s,[]); by.get(e.s).push(e); } });
  if(!by.size) return `<p class="qnone">${d===day()?'Nothing yet today. Recite a surah, tick a verse or press play, and it shows up here.':'Nothing logged this day.'}</p>`;
  return `<ul class="qlog">${[...by].map(([n,L])=>{ const r=L.filter(e=>e.k==='r').map(e=>RES[e.r]), v=[...new Set(L.filter(e=>e.k==='v').map(e=>e.a))].sort((a,b)=>a-b);
    const what=[r.length?`recited: ${r.length>3?`${r.length} times, last ${r[r.length-1]}`:r.join(', then ')}`:'',v.length?`learned verse${v.length>1?'s':''} ${v.join(', ')}`:'',L.some(e=>e.k==='m')?'marked as memorised':'',L.some(e=>e.k==='l')?'listened':''].filter(Boolean).join(' · ');
    return `<li><b>${esc(Q[n].n)}</b><span>${what}</span></li>`; }).join('')}</ul>`;
}
function calHTML(){
  const t=day(), first=calM||t.slice(0,8)+'01', x=at(first), start=plus(first,-((x.getDay()+6)%7)), did={}, lis={}, sel=calD||t;
  S.log.forEach(e=>{ const d=day(new Date(e.t)); if(e.k==='l') lis[d]=1; else did[d]=1; });
  let n=0; for(let i=0;i<7;i++) if(did[plus(t,-i)]||lis[plus(t,-i)]) n++;
  const m=first.slice(0,7), days=new Date(x.getFullYear(),x.getMonth()+1,0).getDate(), cells=[], older=S.log.length&&day(new Date(S.log[0].t)).slice(0,7)<m;
  for(let d=start;d<=plus(first,days-1);d=plus(d,1)){ const c=(did[d]?'did':lis[d]?'lis':'')+(d===t?' now':'')+(d===sel?' sel':'');
    cells.push(d<first?'<span></span>':d>t?`<span class="off">${at(d).getDate()}</span>`:did[d]||lis[d]||d===t?`<button type="button" class="${c}" data-day="${d}" aria-pressed="${d===sel}" aria-label="${dayName(d)}, ${did[d]?'recited or learned':lis[d]?'listened':'nothing yet'}">${at(d).getDate()}</button>`:`<span>${at(d).getDate()}</span>`); }
  while(cells.length%7) cells.push('<span></span>');
  return `<div class="qmon"><button type="button" data-month="-1" aria-label="Earlier month"${older?'':' disabled'}>‹</button><b aria-live="polite">${MO[x.getMonth()]} ${x.getFullYear()}</b><button type="button" data-month="1" aria-label="Later month"${m<t.slice(0,7)?'':' disabled'}>›</button></div>
    <div class="qwk">${['M','T','W','T','F','S','S'].map(x=>`<i aria-hidden="true">${x}</i>`).join('')}${cells.join('')}</div>
    <div class="qday"><h4>${dayName(sel)}</h4>${dayHTML(sel)}</div>
    <p class="qkey"><span class="k did"></span> recited or learned <span class="k lis"></span> listened<br>You practised on <b>${n}</b> of the last 7 days. Tap a coloured day to see it.</p>`;
}
const drawCal=()=>{ const c=$('.qcal',view); if(c) c.innerHTML=calHTML(); };
function homeHTML(){
  const d=due(), L=mine('learn'), K=mine('known'), now=new Date(), rest=ALL.filter(n=>!S.s[n]).sort((a,b)=>a===1?-1:b===1?1:b-a);
  const soon=K.filter(n=>!d.includes(n)).sort((a,b)=>S.s[a].due<S.s[b].due?-1:1)[0];
  const today=d.length?`<p class="qbig">${plural(d.length,'surah')} to recite today</p><p class="qlist">${d.map(n=>`<span>${esc(Q[n].n)}</span>`).join(' · ')}</p>
      <a class="playall qgo" href="#surah-${d[0]}-test"><span class="ic">${PLAY}</span>Start with ${esc(Q[d[0]].n)}</a>`
    :K.length?`<p class="qbig">Nothing left to recite today</p><p class="qlist">${soon?`Next: ${esc(Q[soon].n)}, ${when(S.s[soon].due)}.`:''} ${L.length?'A good moment for the ones you’re learning.':''}</p>`
    :`<p class="qbig">No memorised surahs yet</p><p class="qlist">When you know one, mark it as memorised and it comes round here for review.</p>`;
  return `<section class="block qhome" id="surahhome">
    <h2 class="qsr">Surahs</h2>
    <div class="qtoday"><div class="eyebrow">${WD[now.getDay()]} ${now.getDate()} ${MO[now.getMonth()]}</div>${today}</div>

    <h3 class="qhd">Learning now</h3>
    ${L.length?`<div class="qcards">${L.map(n=>{ const r=S.s[n], v=nextUnknown(n), done=r.known.length===count(n);
      return `<article class="qcard"><a class="qtop" href="#surah-${n}">${oval(n)}${nameHTML(n)}${arName(n)}</a>
        <div class="qticks" role="img" aria-label="${r.known.length} of ${count(n)} verses known">${Q[n].v.map((_,i)=>`<span class="${r.known.includes(i+1)?'on':''}">${i+1}</span>`).join('')}</div>
        <a class="qcta" href="#surah-${n}-${done?'test':v}">${done?'You know every verse: recite it':r.known.length?`Carry on at verse ${v}`:'Start at verse 1'}</a></article>`; }).join('')}</div>`
      :'<p class="qnone">Pick the next one from “Add a surah” below.</p>'}

    <h3 class="qhd">Memorised</h3>
    ${K.length?`<ul class="qrows">${K.map(n=>{ const r=S.s[n], l=lastR(n), is=r.due<=day();
      return `<li><a class="qrow" href="#surah-${n}">${oval(n)}<span class="qname"><b>${esc(Q[n].n)}</b><small>${l?`${ago(day(new Date(l.t)))}, ${RES[l.r]}`:'not logged yet'}</small></span>${arName(n)}</a>
        <a class="qdue${is?' is':''}" href="#surah-${n}-test" aria-label="Recite ${esc(Q[n].n)} from memory${is?', due today':', next '+when(r.due)}">${is?'<small>today</small>Recite':`<small>next</small>${when(r.due).replace(/^on /,'')}`}</a></li>`; }).join('')}</ul>`
      :'<p class="qnone">None yet.</p>'}

    <h3 class="qhd">Practice log</h3>
    <div class="qcal">${calHTML()}</div>
    <details class="fold lfold qf" id="qadd"><summary>Add a surah <small>al-Fātiḥah and Juz ʿAmma (78–114)</small></summary>
      <ul class="qrows">${rest.map(n=>`<li><a class="qrow" href="#surah-${n}">${oval(n)}${nameHTML(n)}${arName(n)}</a><button type="button" class="qdue" data-add="${n}">Learn</button></li>`).join('')}</ul></details>
    <details class="fold lfold qf" id="qsync"><summary>Phone and Mac together <small>${link?'on':'off'}</small></summary><div class="qsy">${syncHTML()}</div></details>
    <details class="fold lfold qf" id="qback"><summary>Back up by hand</summary>
      <p>Your list, log and notes are saved on this device. On the phone, open this from its home-screen icon: a page left in a Safari tab can have its saved data cleared after a week without a visit. To keep a copy, or carry it over without linking your devices, copy a backup here and paste it on the other one. Restoring adds to what is there; it doesn’t wipe it.</p>
      <div class="qbtns"><button type="button" data-do="copy">Copy backup</button><button type="button" data-do="file">Save as a file</button></div>
      <label class="qlab" for="qpaste">Restore: paste a backup</label><textarea id="qpaste" rows="3" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="{&quot;v&quot;:1,…"></textarea>
      <div class="qbtns"><button type="button" data-do="restore">Restore</button></div>
      <p class="qnone" id="qoff"></p></details>
    <p class="qsrc">${SRC}</p>
  </section>`;
}
const SRC='Recitation: Sheikh Mahmoud Khalil al-Ḥuṣary, teaching recitation (al-Muʿallim). Meaning: Saheeh International. Arabic: Ḥafṣ, as in Madani-print Qurans, matched against three sources (quran.com, the King Fahd Complex text and Tanzil). The transliteration is made by this site and shows the verse as it is read: words joined, and stopped at the end.';
function drawHome(){ view.innerHTML=homeHTML(); offline(); }

/* ---------- the reader ---------- */
let V=1, open={}, state='play', undo=null;                     // V: the verse you are on; open: words uncovered per verse (from memory)
const wordsOf=v=>Q[cur].v[v-1].w;
const cover=v=>open[v]||0;
function verseHTML(v){
  const d=Q[cur].v[v-1], r=S.s[cur], test=mode==='test', k=cover(v), n=d.w.length;
  return `<li class="qv${v===V?' on':''}" id="qv-${v}" data-v="${v}"${v===V?' aria-current="true"':''}>
    <div class="qh"><span class="qn">${v}</span>${test?(k>=n?'':`<span class="qhint">${k?`${n-k} more`:'tap to uncover'}</span>`)
      :`${r&&r.st==='learn'?`<button type="button" class="qknow" data-know="${v}" aria-pressed="${r.known.includes(v)}"><span class="bx" aria-hidden="true"></span>I know this verse</button>`:''}
      <button type="button" class="hear-btn qp" data-play="${v}" aria-label="Play verse ${v}">${ICON}</button>`}</div>
    <p class="qa ar" lang="ar">${d.w.map((w,i)=>`<span class="qw${test&&i>=k?' h':''}" data-i="${i}"${test&&i>=k?' aria-hidden="true"':''}>${esc(w[0])}</span>`).join(' ')} <span class="qe" aria-hidden="true">۝${arNum(v)}</span></p>
    <p class="qt"${test&&k<n?' hidden':''}>${sayHTML(sayVerse(d.w.map(w=>w[0])))}</p>
    <p class="qm">${esc(d.t)}</p></li>`;
}
function histHTML(n){ const L=S.log.filter(e=>e.s===n&&e.k==='r').slice(-6).reverse(); if(L.length<2) return '';
  return `<p class="qhist">Last ${L.length} recitals: ${L.map(e=>{ const x=new Date(e.t); return `<span class="nw">${x.getDate()} ${MO[x.getMonth()].slice(0,3)} ${RES[e.r]}</span>`; }).join(' · ')}</p>`; }
function standHTML(){
  const n=cur, r=S.s[n]; let top;
  if(!r) top=`<p>This one isn’t on your list yet.</p><div class="qbtns"><button type="button" class="go" data-add="${n}">Learn this surah</button><button type="button" data-knew="${n}">I already know it</button></div>`;
  else if(r.st==='learn'){ const k=r.known.length, N=count(n);
    top=`<p>${k===N?`You know all ${N} verses.`:`You know <b>${k}</b> of ${N} verses.`} ${k===N?'When you can recite it start to finish, mark it as memorised and it will come round for review.':'Tick each verse as you learn it.'}</p>
      <div class="qbtns"><button type="button"${k===N?' class="go"':''} data-done="${n}">Mark as memorised</button></div>`; }
  else { const l=lastR(n); top=`<p>Memorised. ${l?`Last recited ${ago(day(new Date(l.t)))}: ${RES[l.r]}.`:'Not recited here yet.'} Next review: ${when(r.due)}.</p>${histHTML(n)}
      <div class="qbtns"><button type="button" data-learn="${n}">Move back to learning</button></div>`; }
  const i=ALL.indexOf(n), pv=ALL[i-1], nx=ALL[i+1];
  return `<div class="qstand"><h3 class="qhd">Where you are with it</h3>${top}
    ${r?`<label class="qlab" for="qnote">My notes <small>what my teacher corrected, what I mix up</small></label><textarea id="qnote" rows="3">${esc(r.note)}</textarea>`:''}
    <div class="qpn">${pv?`<a href="#surah-${pv}">‹ ${esc(title(pv))}</a>`:'<span></span>'}${nx?`<a href="#surah-${nx}">${esc(title(nx))} ›</a>`:''}</div>
    ${r?`<p class="qrm"><button type="button" data-rm="${n}">Remove from my surahs</button></p>`:''}</div>`;
}
const BASM=()=>Q[1].v[0].w.map(w=>w[0]).join(' ');
function drawReader(){
  const d=Q[cur], test=mode==='test';
  view.innerHTML=`<section class="block qread${test?' test':''}" style="--qs:${[1.6,1.9,2.2,2.6,3,3.5][P.size]}rem">
    <div class="book"><div class="sheet">
      <div class="qban"><span class="lno" aria-hidden="true">${arNum(cur)}</span><span class="ttl" lang="ar">سُورَةُ ${esc(d.ar)}</span></div>
      <h2 class="qen"><b>${esc(d.n)}</b> <span>${esc(d.en)} · ${plural(count(cur),'verse')} · ${d.at}</span></h2>
      ${test?`<p class="qhow">Recite out loud. Uncover a word if you’re stuck, or a whole verse to check yourself. <button type="button" data-do="cover">Cover it all again</button></p>`
        :`<div class="qset" role="group" aria-label="Show"><button type="button" data-size="-1" aria-label="Smaller Arabic">A−</button><button type="button" data-size="1" aria-label="Larger Arabic">A+</button><button type="button" data-show="tr" aria-pressed="${!!P.tr}">Transliteration</button><button type="button" data-show="en" aria-pressed="${!!P.en}">Translation</button></div>`}
      ${cur===1?'':`<p class="qbas ar" lang="ar" id="qv-0">${esc(BASM())}</p>`}
      <ol class="qvs">${d.v.map((_,i)=>verseHTML(i+1)).join('')}</ol>
    </div></div>
    ${test?'':standHTML()}
    ${test?'':`<p class="qsrc">Tap a word for its meaning and to hear it. ${SRC}</p>`}
  </section>`;
  layers(); drawNav(); drawBar();
}
function layers(){ const s=$('.qread'); if(!s) return; s.classList.toggle('notr',!P.tr&&mode!=='test'); s.classList.toggle('noen',!P.en); }
function drawNav(){
  snav.hidden=!cur; if(!cur) return;
  snav.innerHTML=`<a class="qbackto" href="#surahs"><span aria-hidden="true">‹</span> All surahs</a><div class="seg" role="group" aria-label="How to practise"><button type="button" data-mode="read" aria-pressed="${mode==='read'}">Read</button><button type="button" data-mode="test" aria-pressed="${mode==='test'}">From memory</button></div>`;
}
/* the bar at the bottom: the player when reading, uncover and log when reciting from memory */
function drawBar(){
  bar.hidden=!cur||NQ.tab()!=='surahs'; bar.classList.toggle('t',mode==='test');
  if(!cur) return;
  if(mode==='read') bar.innerHTML=`<div class="pl">
    <div class="pl-info"><span class="pl-meta" aria-live="polite"></span>${nextOf(cur)?`<a class="qnext" href="#surah-${nextOf(cur)}">Next: ${esc(Q[nextOf(cur)].n)} ›</a>`:''}</div>
    <div class="pl-ctl"><button type="button" data-step="-1" aria-label="Previous verse"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h2v14H6zM20 5v14L9 12z" fill="currentColor"/></svg></button>
      <button type="button" class="pp" aria-label="Play"><svg class="sp" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg><svg class="pz" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg></button>
      <button type="button" data-step="1" aria-label="Next verse"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 5h2v14h-2zM4 5v14l11-7z" fill="currentColor"/></svg></button></div>
    <div class="pl-opts"><label class="qmode"><span class="qsr">What to play</span><select>${MODES.map(([k,t])=>`<option value="${k}"${k===P.mode?' selected':''}>${t}</option>`).join('')}</select></label>
      <button type="button" class="pl-rep qturn${P.turn?' on':''}" aria-pressed="${!!P.turn}" title="A pause after each verse, long enough to say it back">My turn</button>
      <div class="pl-rate" role="group" aria-label="Speed"><button type="button" data-rate="-.1" aria-label="Slower">−</button><output aria-live="polite"></output><button type="button" data-rate=".1" aria-label="Faster">+</button></div></div></div>`;
  else if(state==='done'){ const r=S.s[cur], l=lastR(cur), nx=nextOf(cur), more=due().some(n=>n!==cur), learnt=r&&r.st==='learn'&&l&&l.r===2;
    const msg=!l?'':r&&r.st==='known'?`Logged: ${RES[l.r]}. ${esc(Q[cur].n)} comes round again ${when(r.due)}.${more?'':' That’s everything for today.'}`:`Logged: ${RES[l.r]}.`;
    const go=nx?`<a class="${more&&!learnt?'go':''}" href="#surah-${nx}-test">Next: ${esc(Q[nx].n)}</a>`:'', home=`<a class="${more||learnt?'':'go'}" href="#surahs">All surahs</a>`;
    bar.innerHTML=`<div class="pl qdone"><p role="status">${msg} <button type="button" class="qlink" data-do="undo">Undo</button></p>
      <div class="qbtns">${learnt?`<button type="button" class="go" data-done="${cur}">Mark as memorised</button>${go||home}`:more?go+home:home+go}</div></div>`; }
  else bar.innerHTML=`<div class="pl qtest"><div class="qbtns three"><button type="button" data-do="word">Next word</button><button type="button" data-do="verse">Whole verse</button><button type="button" data-do="hear" aria-label="Hear this verse">${ICON} Hear it</button></div>
    ${S.s[cur]?`<div class="qres" role="group" aria-label="How did it go?"><span class="qrh"><b>How did it go?</b>${nextOf(cur)?`<a class="qnext" href="#surah-${nextOf(cur)}-test">Skip to ${esc(Q[nextOf(cur)].n)} ›</a>`:''}</span><button type="button" data-res="2">Smooth</button><button type="button" data-res="1">A few slips</button><button type="button" data-res="0">Needs work</button></div>`:''}</div>`;
  ui(); fit();
}
const fit=()=>{ document.documentElement.style.setProperty('--sbh',(bar.hidden?0:bar.offsetHeight)+'px'); NQ.navH(); };
function meta(t){ const m=$('.pl-meta',bar); if(m&&m.dataset.t!==t){ m.dataset.t=t; m.innerHTML=t; } }
function ui(){
  const pp=$('.pp',bar); if(pp){ pp.classList.toggle('on',SP.on); pp.setAttribute('aria-label',SP.on?'Pause':'Play'); }
  const o=$('.pl-rate output',bar); if(o) o.textContent=NQ.rate().toFixed(1)+'×';
  meta(SP.on&&SP.v===0?'<b>Bismillah</b>':`<b>Verse ${V}</b> of ${cur?count(cur):0}`);
  $$('.qp',view).forEach(b=>b.classList.toggle('playing',SP.on&&+b.dataset.play===SP.v));
  const h=$('[data-do="hear"]',bar); if(h) h.classList.toggle('on',SP.on);
}
function setV(v,scroll=true){
  v=Math.max(1,Math.min(count(cur),v)); const was=$('.qv.on',view); V=v;
  const el=$('#qv-'+v,view); if(!el) return;
  if(was!==el){ if(was){ was.classList.remove('on'); was.removeAttribute('aria-current'); } el.classList.add('on'); el.setAttribute('aria-current','true'); }
  if(S.s[cur]&&S.s[cur].at!==v){ S.s[cur].at=v; save(true); }
  if(scroll) bring(el); ui();
}
// keep the verse between the sticky top and the bar; a verse taller than that gets its top in view
function bring(el){
  const r=el.getBoundingClientRect(), top=$('nav.lessons').getBoundingClientRect().bottom+10, bot=(bar.hidden?innerHeight:bar.getBoundingClientRect().top)-10;
  const d=r.top<top||r.height>bot-top?r.top-top:r.bottom>bot?r.bottom-bot:0;
  if(Math.abs(d)>2) scrollBy({top:d,behavior:NQ.smooth()});
}

/* ---------- playing verses ----------
   Each verse is cut from its own file at the chosen speed and played through the page's one <audio>, like everything else here.
   "My turn" adds the pause to the clip itself as silence, so it keeps going with the phone locked. */
const SP={on:false,v:1,u:0,c:1,to:1,single:false,a:0,b:0,r:1,tok:0};
const file=(n,v)=>`audio/q/${String(n).padStart(3,'0')}${String(v).padStart(3,'0')}.mp3`;
const fileV=v=>v===0?file(1,1):file(cur,v);
const lenV=v=>v===0?Q[1].v[0].d:Q[cur].v[v-1].d;
// with "My turn", a long verse is split where he breathes
function units(v){ const L=lenV(v), b=P.turn&&v?Q[cur].v[v-1].b||[]:[]; const e=[0,...b,L]; return e.slice(1).map((x,i)=>[e[i],x]); }
const urls=new Map();
function unitUrl(f,a,b,rate,turn){
  const key=[f,a,b,rate,turn].join('|');
  if(!urls.has(key)){
    urls.set(key,NQ.decodeRow(f).then(buf=>{ const sr=buf.sampleRate; let x=NQ.cut(buf,a,b);
      if(turn){ const y=new Float32Array(x.length+Math.round(((b-a)*1.1+.4*rate)*sr)); y.set(x); x=y; }
      return NQ.wavFrom(x,sr,rate); }).catch(e=>{ urls.delete(key); throw e; }));
    if(urls.size>14){ const k=urls.keys().next().value; urls.get(k).then(u=>{ if(NQ.AEL.src!==u) URL.revokeObjectURL(u); },()=>{}); urls.delete(k); }
  }
  return urls.get(key);
}
NQ.stopHooks.push(()=>{ SP.tok++; if(!SP.on) return; SP.on=false; light(-1); ui(); });
// a phone call, or headphones pulled out, pauses the sound without asking: show it as stopped
NQ.AEL.addEventListener('pause',()=>{ const tok=SP.tok; if(SP.on) setTimeout(()=>{ if(SP.on&&tok===SP.tok&&NQ.AEL.paused&&!NQ.AEL.ended) NQ.stopAudio(); },500); });
const N=()=>count(cur);
function after(){                                              // what follows the piece just played: [verse, piece], or null at the end
  if(SP.u+1<units(SP.v).length) return [SP.v,SP.u+1];
  if(SP.single) return null;                                  // one verse, or the basmala, on its own
  if(SP.v===0) return [1,0];
  const v=SP.v, nx=v<N()?[v+1,0]:null;
  switch(P.mode){
    case 'one': return null;
    case 'loop': return [v,0];
    case 'x3': if(SP.c<3){ SP.c++; return [v,0]; } SP.c=1; return nx;
    case 'upto': return v<SP.to?[v+1,0]:[1,0];
    case 'all': return nx||[1,0];
    default: return nx;
  }
}
async function play(v,u=0){
  NQ.stopAudio(); const tok=++SP.tok, rate=NQ.rate(), turn=!!P.turn&&v>0;
  SP.v=v; SP.u=u; SP.on=true; [SP.a,SP.b]=units(v)[u]; SP.r=rate;
  if(v) setV(v); else { ui(); bring($('#qv-0',view)); }
  session();
  try{
    const url=await unitUrl(fileV(v),SP.a,SP.b,rate,turn);
    if(tok!==SP.tok) return;
    const p=NQ.playUrl(url,()=>{ if(tok!==SP.tok) return; if(v) heard(cur); const nx=after(); light(-1);
      if(nx) play(...nx); else { SP.on=false; SP.single=false; ui(); } });
    requestAnimationFrame(function follow(){ if(tok!==SP.tok||!SP.on) return; where(); requestAnimationFrame(follow); });
    await p;
    const k=units(v), nx=SP.single?null:u+1<k.length?[v,k[u+1]]:v<N()?[v+1,units(v+1)[0]]:null;   // have the next piece cut and ready, so there's no gap (and none for a locked phone to stall in)
    if(nx) unitUrl(fileV(nx[0]),...nx[1],rate,!!P.turn&&nx[0]>0).catch(()=>{});
  }catch(e){
    if(tok!==SP.tok||(e&&e.name==='AbortError')) return;
    SP.on=false; light(-1); ui();
    say(e&&e.name==='NotAllowedError'?'Tap play once more to start.':navigator.onLine===false?'This verse isn’t saved for offline yet. It will play when you’re back online.':'Couldn’t load the recording. Tap play to try again.');
  }
}
function where(){                                              // light the word being read
  const t=SP.a+NQ.AEL.currentTime*SP.r;
  if(P.turn&&SP.v&&t>SP.b){ light(-1); meta('<b>Your turn</b>: say it back'); return; }
  if(!SP.v) return; const w=wordsOf(SP.v); let i=-1; for(let k=0;k<w.length;k++) if(t>=w[k][2]&&t<w[k][3]+.05) i=k;
  light(i);
}
let lit=null;
function light(i){
  const el=i<0?null:$(`#qv-${SP.v} .qw[data-i="${i}"]`,view);
  if(el===lit) return; if(lit) lit.classList.remove('say'); lit=el; if(el) el.classList.add('say');
}
function start(){                                              // the big play button
  SP.single=false; SP.c=1;
  if(P.mode==='upto'){ SP.to=V; play(1); return; }
  play(V===1&&cur!==1&&(P.mode==='surah'||P.mode==='all')?0:V);
}
function step(by){ const on=SP.on&&!SP.single, v=Math.max(1,Math.min(N(),(SP.on&&SP.v===0?0:V)+by)); SP.c=1; SP.to=v; if(on) play(v); else { NQ.stopAudio(); setV(v); } closeWord(); }
function session(){
  if(!('mediaSession' in navigator)) return;
  try{ const m=navigator.mediaSession;
    m.metadata=new MediaMetadata({title:SP.v?`${Q[cur].n} · verse ${SP.v}`:`${Q[cur].n} · Bismillah`,artist:'Sheikh Mahmoud Khalil al-Husary',album:'Nooraniyah Companion',artwork:[{src:'icon-512.png',sizes:'512x512',type:'image/png'}]});
    m.setActionHandler('play',()=>play(SP.v,SP.u)); m.setActionHandler('pause',()=>NQ.stopAudio());
    m.setActionHandler('previoustrack',()=>step(-1)); m.setActionHandler('nexttrack',()=>step(1));
  }catch(e){}
}

/* ---------- a tapped word: its meaning, how it is said, its sound, and the spelling the lessons use ---------- */
let card=null;
function closeWord(){ if(card){ card.remove(); card=null; } $$('.qw.sel',view).forEach(x=>x.classList.remove('sel')); }
function openWord(el){
  const v=+el.closest('.qv').dataset.v, i=+el.dataset.i, w=wordsOf(v)[i], same=el.classList.contains('sel');
  NQ.stopAudio(); closeWord(); if(same) return;
  setV(v,false); el.classList.add('sel');
  card=document.createElement('div'); card.className='expand qword';
  const txt=solo(w[0]);
  card.innerHTML=`<button type="button" class="x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button><div class="qwt"><button type="button" class="hear-btn" data-word="${v}:${i}" aria-label="Hear this word">${ICON}</button>
    <span class="ar" lang="ar">${esc(w[0])}</span><span class="qwm"><b>${esc(w[1])}</b><small>${sayHTML(sayWord(w[0],i===wordsOf(v).length-1))}</small></span></div>
    <details class="fold lxl"><summary>Letter by letter</summary><div class="qsp"></div></details>`;
  $('details',card).addEventListener('toggle',e=>{ const s=$('.qsp',card); if(e.target.open&&!s.innerHTML){ s.innerHTML=breakdownHTML(txt); NQ.fixLayers(s); bring(card); } },true);
  el.closest('.qa').after(card); bring(card); hearWord($('.hear-btn',card));
}
async function hearWord(b){
  const [v,i]=b.dataset.word.split(':').map(Number), w=wordsOf(v)[i]; NQ.stopAudio(); const tok=SP.tok;
  try{ const u=await NQ.clipUrl(file(cur,v),w[2],w[3]); if(tok!==SP.tok) return; b.classList.add('playing'); await NQ.playUrl(u,()=>b.classList.remove('playing')); }
  catch(e){ b.classList.remove('playing'); }
}
NQ.stopHooks.push(()=>{ if(card) $('.hear-btn',card).classList.remove('playing'); });

/* ---------- from memory ---------- */
function redrawVerse(v){ const el=$('#qv-'+v,view); if(!el) return; const t=document.createElement('ol'); t.innerHTML=verseHTML(v); el.replaceWith(t.firstElementChild); }
function uncover(v,all){                                       // the next word (or all) of this verse; once it is all showing, on to the next
  const n=wordsOf(v).length; if(cover(v)>=n){ if(v<N()) uncover(v+1,all); return; }
  open[v]=all?n:cover(v)+1; setV(v,false); redrawVerse(v); bring($('#qv-'+v,view));
}
function result(r){
  act(()=>{ const q=S.s[cur]; logIt(cur,'r',{r}); if(q.st==='known') Object.assign(q,schedule(q,r,day())); touch(cur); });
  NQ.stopAudio(); state='done'; drawBar();
}

/* ---------- changing your list ---------- */
function add(n,st){ S.s[n]=fresh(st); if(st==='known') logIt(n,'m'); save(); offline(); }
function memorised(n){ act(()=>{ const r=S.s[n]; r.st='known'; r.known=Q[n].v.map((_,i)=>i+1); r.step=0; r.due=plus(day(),1); touch(n); logIt(n,'m'); });
  say(`${Q[n].n} is memorised. First review tomorrow.`,'Undo',back); }
// do something that can be undone. Undo takes back only what this did, so notes typed or progress fetched since are kept
function act(fn){
  const a=JSON.parse(JSON.stringify(S)), had=new Set(a.log.map(idOf)); fn(); undo={s:{},log:S.log.filter(e=>!had.has(idOf(e))).map(idOf)};
  for(const n of ALL) if(JSON.stringify(a.s[n])!==JSON.stringify(S.s[n])) undo.s[n]=a.s[n]||null;
  save();
}
function back(){
  if(!undo) return; const t=Date.now(), u=undo; undo=null;
  for(const n in u.s){ const old=u.s[n], c=S.s[n]; if(old){ S.s[n]={...old,up:Math.max(t,(c?c.up:0)+1),...(c?{note:c.note,nu:c.nu}:{})}; delete S.x['s'+n]; } else { delete S.s[n]; S.x['s'+n]=t; } }
  u.log.forEach(k=>{S.x[k]=t}); S.log=S.log.filter(e=>!S.x[idOf(e)]);
  save(); state='play'; draw();
}
function restore(txt){
  let o=null; try{ o=clean(JSON.parse(txt.slice(txt.indexOf('{'),txt.lastIndexOf('}')+1))); }catch(e){}
  if(!o||!Object.keys(o.s).length&&!o.log.length) return false;
  o.x={}; o.dev={}; for(const n in o.s) if(!S.s[n]) o.s[n].up=Date.now();                     // pasting a backup brings back a surah you had removed
  act(()=>merge(o)); return true;
}

/* ---------- the same log on two devices ----------
   One file in a secret gist in the person's own GitHub account, reached with a key that can only write gists. Each device reads it, puts it together
   with its own copy (merge), and writes the result back if that changed anything. It runs when the page opens or comes back to the front, and just after
   a change. If two devices write at the same moment, the entry one of them lost is still on that device and goes up the next time. The key stays in this
   browser (nq-sync) and only ever goes to api.github.com; it is not part of a backup. */
const LKEY='nq-sync', GFILE='surah-log.json';
const KEYURL='https://github.com/settings/personal-access-tokens/new?name=Surah+log&description=Keeps+my+surah+log+the+same+on+my+phone+and+Mac&expires_in=none&gists=write';
let link=null, syncing=false, again=false, syncT=0;             // link: {t: key, g: gist id, d: this device's id, at: last time it matched, err}
const device=()=>{ const u=navigator.userAgent; return /iPhone/.test(u)?'iPhone':/iPad/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)?'iPad':/Android/.test(u)?'Android':/Macintosh/.test(u)?'Mac':'Computer'; };
function loadLink(){ link=null; if(TESTING) return; try{ const l=JSON.parse(localStorage.getItem(LKEY)); if(l&&typeof l.t==='string'&&typeof l.d==='string') link=l; }catch(e){} }
function keepLink(){ if(TESTING) return; try{ link?localStorage.setItem(LKEY,JSON.stringify(link)):localStorage.removeItem(LKEY); }catch(e){} }
async function gh(path,method='GET',body){
  const r=await fetch('https://api.github.com/'+path,{method,cache:'no-store',headers:{Authorization:'Bearer '+link.t,Accept:'application/vnd.github+json'},body:body&&JSON.stringify(body)});
  if(!r.ok) throw Object.assign(new Error('GitHub '+r.status),{status:r.status}); return r.json();
}
// what goes up: everything but your place in each surah, which each device keeps for itself
const shared=o=>{ const c=clean(o); for(const n in c.s) delete c.s[n].at; return JSON.stringify(c); };
const syncSoon=()=>{ if(!link) return; clearTimeout(syncT); syncT=setTimeout(sync,1200); };
async function sync(){
  clearTimeout(syncT); syncT=0; if(!link||navigator.onLine===false) return; if(syncing){ again=true; return; }
  syncing=true; again=false; const me=link;
  try{
    if(!me.g){ const old=(await gh('gists?per_page=100')).find(g=>g.files&&g.files[GFILE]);
      if(old) me.g=old.id; else me.g=(await gh('gists','POST',{description:'Surah log (Nooraniyah Companion)',public:false,files:{[GFILE]:{content:shared(S)}}})).id;
      if(link!==me) return; keepLink(); }
    const f=(await gh('gists/'+me.g)).files[GFILE]; if(link!==me) return;
    let far=null; if(f){ if(f.truncated) throw new Error('too big'); try{ far=clean(JSON.parse(f.content)); }catch(e){} if(!far) throw new Error('unreadable'); }   // never write over something it can't read
    const was=shared(S); if(far) merge(far); S.dev[me.d]={n:device(),t:day()};
    if(shared(S)!==was){ save(true); refreshView(was); }
    if(!far||shared(S)!==shared(far)) await gh('gists/'+me.g,'PATCH',{files:{[GFILE]:{content:shared(S)}}});
    me.at=Date.now(); me.err='';
  }catch(e){ me.err=e.status===401||e.status===403?'key':e.status===404?'gone':e.status||e.name==='TypeError'?'net':'file'; }
  finally{ syncing=false; if(link===me){ keepLink(); drawSync(); } if(again) syncSoon(); }
}
// show what came in from the other device, without disturbing anything being played, recited or typed
function refreshView(was){
  if(!cur){ if(!(document.activeElement&&/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName))){ const op=$$('details[open]',view).map(d=>d.id); drawHome(); op.forEach(id=>{ const d=id&&document.getElementById(id); if(d) d.open=true; }); } return; }
  const old=JSON.parse(was); if(mode!=='read'||SP.on||card||(document.activeElement&&document.activeElement.id==='qnote')) return;
  const a={...old.s[cur]}, b={...S.s[cur]}; delete b.at; if(JSON.stringify(a)!==JSON.stringify(b)){ const y=scrollY; draw(); scrollTo(0,y); }
}
function syncHTML(){
  if(!link) return `<p>Keeps your list, log and notes the same on both. They are kept in a secret note (a “gist”) in your own GitHub account. It isn’t listed anywhere, but anyone who had its exact address could read it, so keep private things out of your notes.</p>
      <ol class="qol"><li><b>Do this once, on your Mac.</b> Open GitHub’s page for making a key. It is already filled in, and the key can only write notes like this one. Press <b>Generate token</b>, confirm, and copy the key.
        <span class="qbtns"><a href="${KEYURL.replace(/&/g,'&amp;')}" target="_blank" rel="noopener noreferrer">Open GitHub</a></span></li>
      <li><b>Paste it here</b> and press Link.</li><li><b>On your phone</b>, paste the code this page gives you next. Use that code there, not the GitHub key.</li></ol>
      <label class="qlab" for="qkey">GitHub key, or the code from your other device</label><input id="qkey" type="password" autocomplete="off" autocapitalize="off" spellcheck="false">
      <div class="qbtns"><button type="button" data-sync="link">Link</button></div>`;
  const others=Object.entries(S.dev).filter(([k])=>k!==link.d).map(([,d])=>`${d.n} (last here ${ago(d.t)})`);
  const at=link.at?new Date(link.at):null, stamp=at?`${day(at)===day()?'':dayName(day(at))+' '}${at.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}`:'';
  const msg={key:'GitHub didn’t accept the key. It may have been deleted or have run out. Stop on this device, then link again with a new key.',gone:'The shared note is gone from your GitHub account. Everything is still on this device. Stop here, then link again to make a new one.',
    net:'Couldn’t reach GitHub just now. It will try again by itself.',file:'The shared note can’t be read, so nothing was changed in it. Your log on this device is fine.'}[link.err];
  return `<p role="status">${msg?`<b>${msg}</b>`:link.at?`This ${device()} is linked and up to date${stamp?` (${stamp})`:''}.`:'Linking…'} ${others.length?`Also linked: ${others.join(', ')}.`:link.at&&!msg?'No other device yet: copy the code below and paste it in this same place on your phone.':''}</p>
      <div class="qbtns">${link.g?'<button type="button" data-sync="code">Copy code for my other device</button>':''}<button type="button" data-sync="now">Check now</button><button type="button" data-sync="stop">Stop on this device</button></div>
      <p class="qnone">The code works like a password for your notes on GitHub. Only paste it on your own devices.</p>`;
}
function drawSync(){ const el=$('.qsy',view); if(!el||(document.activeElement&&document.activeElement.id==='qkey')) return; el.innerHTML=syncHTML(); $('#qsync summary small',view).textContent=link?'on':'off'; }
async function syncTap(what){
  if(what==='link'){ const m=/(github_pat_[A-Za-z0-9_]{20,}|gh[a-z]_[A-Za-z0-9]{20,})(?:\.([0-9a-f]{16,40}))?/.exec($('#qkey',view).value);
    if(!m){ say('That doesn’t look like a GitHub key or a code from your other device.'); return; }
    link={t:m[1],g:m[2]||'',d:Math.random().toString(36).slice(2,8).padEnd(6,'0'),at:0,err:''}; document.activeElement&&document.activeElement.blur(); keepLink(); drawSync(); await sync();
    if(link&&link.at) say('Linked. Your log is now shared.'); }
  else if(what==='code'){ try{ await navigator.clipboard.writeText(link.t+'.'+link.g); say('Code copied. Paste it in this same place on your other device.'); }catch(e){ say('Couldn’t copy it. Try once more.'); } }
  else if(what==='now'){ await sync(); if(link&&!link.err) say('Up to date.'); }
  else if(what==='stop'){ if(link) { delete S.dev[link.d]; } link=null; keepLink(); save(true); drawSync(); say('Stopped on this device. Your log stays here.'); }
}
let lookT=0; const look=()=>{ if(document.visibilityState==='visible'&&link&&Date.now()-lookT>8000){ lookT=Date.now(); sync(); } };
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') look(); else if(syncT) sync(); });   // leaving straight after a change: send it now
addEventListener('focus',look); addEventListener('online',look); setInterval(look,60000);

/* ---------- keep your surahs' audio on the device ---------- */
let saving=false;
async function offline(){
  const el=()=>$('#qoff'); if(!('caches' in window)||!/^https?:$/.test(location.protocol)||!navigator.serviceWorker||!navigator.serviceWorker.controller) return;
  const want=[file(1,1)]; for(const n in S.s) for(let v=1;v<=count(n);v++) want.push(file(n,v));
  try{ const c=await caches.open('nq-audio'), miss=[]; for(const f of want) if(!(await c.match(new URL(f,location.href).href))) miss.push(f);
    const tell=k=>{ if(el()) el().textContent=k?`Saving audio for offline: ${k} of ${want.length} verses to go.`:'The audio for all your surahs is saved on this device, so they work offline.'; };
    tell(miss.length); if(saving||!miss.length||!navigator.onLine) return; saving=true; let left=miss.length;
    const run=async()=>{ for(let f;(f=miss.shift());){ try{ const u=new URL(f,location.href).href, r=await fetch(u); if(r.status===200){ await c.put(u,r); left--; tell(left); } }catch(e){} } };
    await Promise.all([run(),run()]);
  }catch(e){} finally{ saving=false; }
}

/* ---------- routes ---------- */
function draw(){ closeWord(); if(cur) drawReader(); else { drawHome(); drawNav(); bar.hidden=true; fit(); } }
function route(h){
  const m=/^surah-(\d+)(?:-(test|\d+))?$/.exec(h), n=m&&Q[m[1]]?+m[1]:0;
  if(!cur&&n) homeY=scrollY;
  NQ.stopAudio();
  if(!n){ const was=cur; cur=0; mode='read'; draw(); scrollTo(0,was||homeY?homeY:0); document.title='Nooraniyah Companion'; return; }
  const to=m[2]&&m[2]!=='test'?Math.min(count(n),Math.max(1,+m[2])):0;
  if(n!==cur||(m[2]==='test')!==(mode==='test')){ open={}; state='play'; if(undo){ undo=null; $('#notice').hidden=true; } }
  cur=n; mode=m[2]==='test'?'test':'read'; V=mode==='test'?1:to||(S.s[n]&&S.s[n].at)||1; if(V>count(n)) V=1; SP.v=V;
  draw(); document.title=`${Q[n].n} · Nooraniyah Companion`; scrollTo(0,0); if(V>1) bring($('#qv-'+V,view));
  [V,V+1].filter(v=>v<=count(n)).forEach(v=>NQ.fetchRow(file(n,v)).catch(()=>{}));
}
function setMode(m){ if(m===mode) return; const h=`surah-${cur}${m==='test'?'-test':''}`; history.replaceState(null,'','#'+h); route(h); }
NQ.surahs={route,hash:()=>cur?`surah-${cur}${mode==='test'?'-test':''}`:'surahs',
  shown(on){ if(on){ drawNav(); bar.hidden=!cur; } else { bar.hidden=true; snav.hidden=true; } fit(); }};

/* ---------- taps ---------- */
view.addEventListener('click',e=>{
  const t=e.target, b=t.closest('button'), d=b?b.dataset:{};
  if(b){
    e.stopPropagation();                                      // the lessons' click handler shares this page
    if(b.matches('.expand .x')){ closeWord(); NQ.stopAudio(); }
    else if(d.word) hearWord(b);
    else if(d.play){ SP.single=true; SP.c=1; SP.to=+d.play; closeWord(); play(+d.play); }
    else if(d.know){ const v=+d.know, r=S.s[cur], i=r.known.indexOf(v); if(i<0){ r.known.push(v); r.known.sort((x,y)=>x-y); logIt(cur,'v',{a:v}); }
      else { r.known.splice(i,1); for(let j=S.log.length-1;j>=0;j--){ const x=S.log[j]; if(x.s===cur&&x.k==='v'&&x.a===v&&day(new Date(x.t))===day()){ S.x[idOf(x)]=Date.now(); S.log.splice(j,1); break; } } }   // ticked by mistake: today's entry goes too
      touch(cur); save(); b.setAttribute('aria-pressed',String(i<0)); $('.qstand',view).outerHTML=standHTML(); }
    else if(d.size){ P.size=Math.max(0,Math.min(5,P.size+ +d.size)); saveP(); $('.qread',view).style.setProperty('--qs',[1.6,1.9,2.2,2.6,3,3.5][P.size]+'rem'); }
    else if(d.show){ P[d.show]=P[d.show]?0:1; saveP(); b.setAttribute('aria-pressed',String(!!P[d.show])); layers(); }
    else if(d.add){ add(+d.add,'learn'); location.hash='surah-'+d.add; if(cur===+d.add) draw(); say(`${Q[d.add].n} added to Learning now.`); }
    else if(d.knew){ add(+d.knew,'known'); draw(); say(`${Q[d.knew].n} added to Memorised.`); }
    else if(d.done){ memorised(+d.done); draw(); }
    else if(d.learn){ const r=S.s[d.learn]; r.st='learn'; r.due=null; r.step=0; r.known=[]; touch(+d.learn); save(); draw(); }
    else if(d.rm){ const n=+d.rm; act(()=>{ delete S.s[n]; S.x['s'+n]=Date.now(); }); draw(); say(`${Q[n].n} removed. Its log entries stay.`,'Undo',back); }
    else if(d.day){ calD=d.day; drawCal(); $(`[data-day="${d.day}"]`,view).focus({preventScroll:true}); }
    else if(d.month){ const x=at(calM||day().slice(0,8)+'01'); x.setMonth(x.getMonth()+ +d.month); calM=day(x); const here=S.log.filter(e=>day(new Date(e.t)).slice(0,7)===calM.slice(0,7)); calD=calM.slice(0,7)===day().slice(0,7)?null:here.length?day(new Date(here[here.length-1].t)):calM; drawCal(); const f=$(`[data-month="${d.month}"]:not([disabled])`,view); if(f) f.focus({preventScroll:true}); }
    else if(d.sync) syncTap(d.sync);
    else if(d.do==='cover'){ open={}; state='play'; V=1; draw(); scrollTo(0,0); }
    else if(d.do==='copy') copy(JSON.stringify(S));
    else if(d.do==='file') saveFile();
    else if(d.do==='restore'){ const ok=restore($('#qpaste',view).value); if(ok){ draw(); say('Backup restored.','Undo',back); } else say('That doesn’t look like a backup. Copy all of it, from { to }.'); }
    return;
  }
  if(t.closest('a,summary,textarea,label,.qword')) return;
  if(t.closest('.qbas')){ SP.single=true; closeWord(); play(0); return; }
  const li=t.closest('.qv'); if(!li) return; const v=+li.dataset.v;
  if(mode==='test'){ if(state==='done') return; if(cover(v)<wordsOf(v).length) uncover(v); else setV(v,false); return; }
  const w=t.closest('.qw'); if(w){ openWord(w); return; }
  if(v!==V){ closeWord(); if(SP.on) NQ.stopAudio(); SP.to=v; setV(v); }
});
view.addEventListener('input',e=>{ if(e.target.id==='qnote'&&S.s[cur]){ S.s[cur].note=e.target.value; S.s[cur].nu=Date.now(); save(); } });
bar.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b) return; const d=b.dataset;
  if(b.classList.contains('pp')){ if(SP.on) NQ.stopAudio(); else { closeWord(); start(); } }
  else if(d.step) step(+d.step);
  else if(d.rate) NQ.setRate(NQ.rate()+ +d.rate);
  else if(b.classList.contains('qturn')){ P.turn=P.turn?0:1; saveP(); b.classList.toggle('on',!!P.turn); b.setAttribute('aria-pressed',String(!!P.turn)); if(SP.on) play(SP.v); }
  else if(d.do==='word') uncover(V); else if(d.do==='verse') uncover(V,true);
  else if(d.do==='hear'){ if(SP.on) NQ.stopAudio(); else { SP.single=true; play(V); } }
  else if(d.do==='undo') back();
  else if(d.res) result(+d.res);
  else if(d.done){ memorised(+d.done); location.hash='surahs'; }
});
bar.addEventListener('change',e=>{ if(e.target.matches('select')){ P.mode=e.target.value; saveP(); SP.c=1; SP.to=V; if(SP.on) SP.single=false; } });
snav.addEventListener('click',e=>{ const b=e.target.closest('[data-mode]'); if(b) setMode(b.dataset.mode); });
document.addEventListener('nq-rate',()=>{ if(SP.on) play(SP.v,SP.u); else ui(); });   // a new speed takes effect at once
async function copy(txt){
  try{ await navigator.clipboard.writeText(txt); say('Backup copied. Paste it into a note, or into Restore on your other device.'); }
  catch(e){ const a=$('#qpaste',view); a.value=txt; a.focus(); a.select(); say('Copy the text in the box below.'); }
}
async function saveFile(){
  const name=`surahs-backup-${day()}.json`, blob=new Blob([JSON.stringify(S)],{type:'application/json'});
  try{ const f=new File([blob],name,{type:'application/json'}); if(navigator.canShare&&navigator.canShare({files:[f]})&&matchMedia('(pointer:coarse)').matches){ await navigator.share({files:[f]}); return; } }catch(e){ if(e&&e.name==='AbortError') return; }
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
/* Keyboard: Space plays or pauses (from memory: uncovers the next word), ↓ or ← next verse, ↑ or → the one before, Esc closes the word. */
addEventListener('keydown',e=>{
  if(NQ.tab()!=='surahs'||!cur||e.metaKey||e.ctrlKey||e.altKey||e.target.closest('input,textarea,select')) return;
  if(e.key==='Escape'){ closeWord(); return; }
  if(e.key===' '){ if(e.target.closest('button,a,summary')) return; e.preventDefault(); if(mode==='test') uncover(V); else if(SP.on) NQ.stopAudio(); else start(); return; }
  const by={ArrowDown:1,ArrowLeft:1,ArrowUp:-1,ArrowRight:-1}[e.key]; if(by){ e.preventDefault(); if(mode==='test') setV(V+by); else step(by); }
});
// a new day, or progress made in another window: show it
let drawn=day();
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'&&drawn!==day()){ drawn=day(); calM=calD=null; if(!cur) drawHome(); } });
addEventListener('storage',e=>{ if(e.key===LKEY) loadLink(); if(e.key===KEY){ load(); if(!SP.on&&!(document.activeElement&&document.activeElement.id==='qnote')) draw(); } });
addEventListener('resize',fit);

load(); loadLink(); save(true); sync();
if(TESTING) window.NQS={schedule,clean,plus,gap,sayVerse,restore,due,units,after,play,start,result,seed,route,merge,sync,nextOf,back,get link(){return link},set link(x){link=x},get S(){return S},set S(x){S=x;save()},P,SP,day,fresh};
})();

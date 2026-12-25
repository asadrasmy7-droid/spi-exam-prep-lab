const D=window.SPI_DATA,Q=D.qs,TN=D.topics;
const DOMAINS=[{n:'Domain 1 · 23% of the exam',t:[0]},{n:'Domain 2 · 7% of the exam',t:[1]},{n:'Domain 3 · 26% of the exam',t:[2]},{n:'Domain 4 · 34% of the exam',t:[3]},{n:'Domain 5 · 10% of the exam',t:[4]}]; // SPI exam content outline
const domOf=i=>DOMAINS.find(d=>d.t.includes(i));
const MOCK_SIZE=110, MOCK_SEC=7200; // 110 questions, 2 hours = 7200 seconds
// Blueprint per 110-Q mock (105 bank + 5 interactive): 22/22/33/22/11 = 20/20/30/20/10 %
const MOCK_BANK=110; // questions per mock
// Domain weights follow how many questions each domain actually has, so scarce domains (e.g. Safety/QA) get fewer
// slots per mock and every domain runs out at about the same set number. This lets the fixed sets cover the whole bank.
const QMAX=Math.max(...Q.map(q=>q.n));
const totalQ=()=>Q.length+(window.IXQ?window.IXQ.count:0)+(window.FQ?window.FQ.count:0);
const fN=()=>window.FQ?window.FQ.count:0;
const ixN=()=>window.IXQ?window.IXQ.count:0;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shufWith(arr,rnd){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// ---- Mock layout (reset) ------------------------------------------------------------------------------
// Every mock has exactly 110 questions, split by the exam blueprint (Domain 1 23% / 2 7% / 3 26% / 4 34% / 5 10%),
// and no question is used in two mocks. The number of mocks is the most the smallest domain can support.
// Old attempts are archived once (spi-mocks-archive-v1); their wrong answers move to the wrong-answers collection.
try{if(!localStorage.getItem('spi-mockreset-v1')){
  const raw=localStorage.getItem('spi-mocks-v4');
  if(raw){
    const ms=JSON.parse(raw)||{},ex=new Set(Q.map(q=>q.n)),pg=JSON.parse(localStorage.getItem('spi-progress')||'{}');
    const rs=pg.res||{},wp=new Set(pg.wp||[]),mw=new Set(pg.mw||[]);
    Object.keys(ms).forEach(k=>{const m=ms[k];if(!m||!m.answers||!(m.submitted||m.mode==='tutor'))return;
      Object.keys(m.answers).forEach(n=>{if(m.answers[n]==='w'&&ex.has(+n)){rs[n]='w';wp.add(+n);mw.add(k+':'+n)}})});
    localStorage.setItem('spi-progress',JSON.stringify({res:rs,pick:pg.pick||{},wp:[...wp],mw:[...mw]}));
    localStorage.setItem('spi-mocks-archive-v1',raw);localStorage.removeItem('spi-mocks-v4');
  }
  localStorage.setItem('spi-mockreset-v1','1')}}catch(e){}
const SOLVED={},SOLVED_N=0,SOLVED_SET=new Set(),_QM={};Q.forEach(q=>{_QM[q.n]=q});
const _BLUE=[25,8,29,37,11]; // questions per mock in Domains 1-5 = 22.7 / 7.3 / 26.4 / 33.6 / 10 % of 110
const _DONE=new Set(),_LOCKN={},_SEEN=new Set();
try{const _ms=JSON.parse(localStorage.getItem('spi-mocks-v4')||'{}');Object.keys(_ms).forEach(k=>{const m=_ms[k];if(!m||!Array.isArray(m.qs))return;
  if(!(m.submitted||Object.keys(m.answers||{}).length))return;const ns=m.qs.filter(q=>q&&!q.ix&&q.n!=null).map(q=>q.n);ns.forEach(n=>_DONE.add(n));
  const mm=/^seq_(\d+)$/.exec(k);if(mm)_LOCKN[+mm[1]-1]=ns})}catch(e){}
try{const _ar=JSON.parse(localStorage.getItem('spi-mocks-archive-v1')||'{}');Object.keys(_ar).forEach(k=>{const m=_ar[k];if(!m||!Array.isArray(m.qs))return;
  if(!(m.submitted||Object.keys(m.answers||{}).length))return;m.qs.forEach(q=>{if(q&&!q.ix&&q.n!=null)_SEEN.add(q.n)})})}catch(e){}
// per domain: questions you have not seen first, then the ones you already solved before the reset
const _TP=TN.map((_,t)=>{const all=Q.filter(q=>q.t==t&&!q.dup&&!q.tf&&!q.qz&&!q.nm&&!q.m&&q.o&&q.o.length&&!_DONE.has(q.n));
  return shufWith(all.filter(q=>!_SEEN.has(q.n)),mulberry32(7100+t)).concat(shufWith(all.filter(q=>_SEEN.has(q.n)),mulberry32(7200+t)))});
const MOCK_DOM=_BLUE.map((need,t)=>({t:[t],need}));
const _FREE_N=Math.min(..._TP.map((a,t)=>Math.floor(a.length/_BLUE[t]))),_FREE=[];
{let i=0;while(_FREE.length<_FREE_N){if(!(i in _LOCKN))_FREE.push(i);i++}}
const MOCK_COUNT=Math.max(1,_FREE.length?_FREE[_FREE.length-1]+1:0,...Object.keys(_LOCKN).map(k=>+k+1));
function buildWeightedMock(idx,random){
  const rnd=random?Math.random:mulberry32(idx*7919+13);
  if(!random&&(idx in _LOCKN))return _LOCKN[idx].map(n=>_QM[n]).filter(Boolean);
  let out=[];
  if(random){
    MOCK_DOM.forEach(d=>{const p=Q.filter(q=>d.t.includes(q.t)&&!q.dup&&!q.tf&&!q.qz&&!q.nm&&!q.m&&q.o&&q.o.length);out.push(...shufWith(p,Math.random).slice(0,d.need))});
  }else{
    const j=_FREE.indexOf(idx);if(j<0)return [];
    _BLUE.forEach((need,t)=>{out.push(..._TP[t].slice(j*need,(j+1)*need))});
  }
  return shufWith(out,rnd);
}
let res={},pick={},cur=0,list=[],topic='all',onlyW=false,onlyT=false,retestSet=null,wrongPool=new Set(),mwSeen=new Set();
let studyView='chapters';try{studyView=localStorage.getItem('spi-studyview')==='lessons'?'lessons':'chapters'}catch(e){}
const LS=D.lessons||[];
// Mock state stored separately so it never alters topic practice progress
let mocks={}; // key: mockId ('m1'..'m19' or 'custom') -> { qs:[], answers:{}, picks:{}, flags:{}, secLeft:7200, paused:false, submitted:false, elapsed:0, curIdx:0, mode:'exam' }
let activeMockId=null, timerInterval=null, clockHidden=false, mockMcqOnly=false, mockMode='exam';

try{const s=JSON.parse(localStorage.getItem('spi-progress')||'{}');res=s.res||{};pick=s.pick||{};wrongPool=new Set(s.wp||[]);mwSeen=new Set(s.mw||[])}catch(e){}
try{if(!localStorage.getItem('spi-opt4')){const SH=[182,318,343,425,430,441,476,479,494,499,509,552,559,575,580,584,587,589,590,595,617,625,633,638,639,641,643,648,650,668,680,685,691,694,696,707,711,712,716,718,721,724,735,743,746,750,759,761,769,776,781,782,797,812,817,825,830,831,835,847,849,851,857,860,861,871,873,876,886,894,909,918,926,933,939,945,961,964,968,971,974,985,986,1002,1008,1016,1020,1024,1026,1031,1040,1052,1059,1063,1069,1071,1078,1079,1101,1104,1106,1114,1119,1131,1138,1140,1160,1164,1170,1178,1183,1185,1188,1189,1192,1195,1197,1203,1205,1209,1210,1211,1212,1226,1233,1234,1238,1244,1251,1258,1264,1265,1268,1272,1279,1282,1286,1291,1292,1300,1307,1309,1314,1319,1322,1328,1333];SH.forEach(n=>{delete pick[n]});Object.keys(pick).forEach(n=>{if(typeof pick[n]==='number'&&pick[n]>=4)delete pick[n]});localStorage.setItem('spi-progress',JSON.stringify({res,pick}));localStorage.setItem('spi-opt4','1')}}catch(e){}
try{if(!localStorage.getItem('spi-tf2-v1')){Q.forEach(q=>{if(q.tf&&typeof pick[q.n]==='number'&&pick[q.n]>=2){delete pick[q.n];delete res[q.n];wrongPool.delete(q.n)}});localStorage.setItem('spi-progress',JSON.stringify({res,pick,wp:[...wrongPool],mw:[...mwSeen]}));localStorage.setItem('spi-tf2-v1','1')}}catch(e){}
try{const ms=JSON.parse(localStorage.getItem('spi-mocks-v4')||'{}');if(ms&&typeof ms==='object')mocks=ms;}catch(e){}
try{if(!localStorage.getItem('spi-mockdedupe-v1')){Object.keys(mocks).forEach(k=>{const m=mocks[k];if(m&&!m.submitted&&!Object.keys(m.answers||{}).length)delete mocks[k]});localStorage.setItem('spi-mocks-v4',JSON.stringify(mocks));localStorage.setItem('spi-mockdedupe-v1','1')}}catch(e){}
try{if(!localStorage.getItem('spi-mocksolved-v15')){const _m=JSON.parse(localStorage.getItem('spi-mocks-v4')||'{}');Object.keys(_m).forEach(k=>{const m=_m[k];if(m&&!m.submitted&&!Object.keys(m.answers||{}).length)delete _m[k]});localStorage.setItem('spi-mocks-v4',JSON.stringify(_m));localStorage.setItem('spi-mocksolved-v15','1')}}catch(e){}
try{if(!localStorage.getItem('spi-mocktf-clean-v1')){const TFN=new Set(Q.filter(q=>q.tf).map(q=>q.n));const _has=(o,re)=>Array.isArray(o)&&o.some(x=>re.test(String(x).trim()));const isTF=q=>q&&!q.ix&&(TFN.has(q.n)||(_has(q.o,/^true\.?$/i)&&_has(q.o,/^false\.?$/i))||/^\s*true or false/i.test(q.q||''));
Object.keys(mocks).forEach(k=>{const m=mocks[k];if(!m||m.submitted||!Array.isArray(m.qs))return;const rm=m.qs.filter(isTF).map(q=>q.n);if(!rm.length)return;m.qs=m.qs.filter(q=>!isTF(q));rm.forEach(n=>{if(m.answers)delete m.answers[n];if(m.picks)delete m.picks[n];if(m.flags)delete m.flags[n]});if(typeof m.curIdx==='number')m.curIdx=Math.min(m.curIdx,Math.max(0,m.qs.length-1))});
localStorage.setItem('spi-mocks-v4',JSON.stringify(mocks));localStorage.setItem('spi-mocktf-clean-v1','1')}}catch(e){}
try{if(!localStorage.getItem('spi-mockclean-v2')){const RM=new Set(D.removed||[]);
Object.keys(mocks).forEach(k=>{const m=mocks[k];if(!m||m.submitted||!Array.isArray(m.qs))return;const bad=q=>q&&!q.ix&&(RM.has(q.n)||q.m);const rm=m.qs.filter(bad).map(q=>q.n);if(!rm.length)return;m.qs=m.qs.filter(q=>!bad(q));rm.forEach(n=>{if(m.answers)delete m.answers[n];if(m.picks)delete m.picks[n];if(m.flags)delete m.flags[n]});if(typeof m.curIdx==='number')m.curIdx=Math.min(m.curIdx,Math.max(0,m.qs.length-1))});
localStorage.setItem('spi-mocks-v4',JSON.stringify(mocks));localStorage.setItem('spi-mockclean-v2','1')}}catch(e){}
try{if(!localStorage.getItem('spi-mocktext-v1')){const QM={};Q.forEach(q=>{QM[q.n]=q});
Object.keys(mocks).forEach(k=>{const m=mocks[k];if(!m||!Array.isArray(m.qs))return;m.qs.forEach(sq=>{const c=sq&&!sq.ix&&QM[sq.n];if(c&&Array.isArray(sq.o)&&sq.o.length===c.o.length){sq.q=c.q;sq.o=c.o.slice();sq.e=c.e}})});
localStorage.setItem('spi-mocks-v4',JSON.stringify(mocks));localStorage.setItem('spi-mocktext-v1','1')}}catch(e){}
try{if(!localStorage.getItem('spi-mockclean-v8')){const RM=new Set(D.removed||[]);
Object.keys(mocks).forEach(k=>{const m=mocks[k];if(!m||m.submitted||!Array.isArray(m.qs))return;const bad=q=>q&&!q.ix&&(RM.has(q.n)||q.m);const rm=m.qs.filter(bad).map(q=>q.n);if(!rm.length)return;m.qs=m.qs.filter(q=>!bad(q));rm.forEach(n=>{if(m.answers)delete m.answers[n];if(m.picks)delete m.picks[n];if(m.flags)delete m.flags[n]});if(typeof m.curIdx==='number')m.curIdx=Math.min(m.curIdx,Math.max(0,m.qs.length-1))});
localStorage.setItem('spi-mocks-v4',JSON.stringify(mocks));localStorage.setItem('spi-mockclean-v8','1')}}catch(e){}
try{if(!localStorage.getItem('spi-mockfix-v5')){const QM={};Q.forEach(q=>{QM[q.n]=q});const PG=new Set(D.purge||[]);
Object.keys(mocks).forEach(k=>{const m=mocks[k];if(!m||!Array.isArray(m.qs))return;
  m.qs=m.qs.filter(q=>!(q&&!q.ix&&PG.has(q.n)));PG.forEach(n=>{if(m.answers)delete m.answers[n];if(m.picks)delete m.picks[n];if(m.flags)delete m.flags[n]});
  m.qs.forEach(sq=>{const c=sq&&!sq.ix&&QM[sq.n];if(c&&Array.isArray(sq.o)&&sq.o.length===c.o.length){sq.q=c.q;sq.o=c.o.slice();sq.a=c.a.slice();sq.ans=c.ans;sq.e=c.e}});
  Object.keys(m.picks||{}).forEach(n=>{const c=QM[n],i=m.picks[n];if(m.answers&&m.answers[n]&&c&&typeof i==='number'&&i>=0&&i<c.o.length)m.answers[n]=c.a.includes(i)?'c':'w'});
  if(typeof m.curIdx==='number')m.curIdx=Math.min(m.curIdx,Math.max(0,m.qs.length-1))});
localStorage.setItem('spi-mocks-v4',JSON.stringify(mocks));localStorage.setItem('spi-mockfix-v5','1')}}catch(e){}
try{let _c=false;Object.keys(mocks).forEach(k=>{if(spiRefreshMock(mocks[k]))_c=true});if(_c)localStorage.setItem('spi-mocks-v4',JSON.stringify(mocks))}catch(e){}
try{const IXT={focus:2,tgc:2,gain:2,base:3,prf:3,shd:0,rev:0,mir:0,spd:0},QN={};Q.forEach(x=>QN[x.n]=x.t);Object.values(mocks).forEach(m=>(m.qs||[]).forEach(q=>{if(q.ix){if(IXT[q.k]!==undefined)q.t=IXT[q.k]}else if(QN[q.n]!==undefined)q.t=QN[q.n]}))}catch(e){}

const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// wrongPool: questions answered wrong and not yet solved correctly; they stay in the review list until answered correctly
const syncPool=()=>{
  for(const n in res){if(res[n]==='w')wrongPool.add(+n);else if(res[n]==='c')wrongPool.delete(+n)}
  // a question answered wrong in a mock (submitted, or tutor mode) is added to the wrong-answers collection once,
  // even if it was answered correctly in practice before, and stays there until it is answered correctly in the review
  try{Object.keys(mocks||{}).forEach(k=>{const m=mocks[k];if(!m||!m.answers||!(m.submitted||m.mode==='tutor'))return;
    Object.keys(m.answers).forEach(n=>{const key=k+':'+n,q=_QM[n];if(m.answers[n]==='w'&&q&&!q.ix&&!mwSeen.has(key)){mwSeen.add(key);res[n]='w';wrongPool.add(+n)}})})}catch(e){}
};
const save=()=>{syncPool();try{localStorage.setItem('spi-progress',JSON.stringify({res,pick,wp:[...wrongPool],mw:[...mwSeen]}))}catch(e){}};
syncPool();
const saveMocks=()=>{try{localStorage.setItem('spi-mocks-v4',JSON.stringify(mocks))}catch(e){}};

const applyPrefs=()=>{
  try{
    const p=JSON.parse(localStorage.getItem('spi-prefs')||'{}');
    if(p.theme==='dark'||p.theme==='light')document.documentElement.setAttribute('data-theme',p.theme);
  }catch(e){}
};
const savePref=(k,v)=>{
  try{const p=JSON.parse(localStorage.getItem('spi-prefs')||'{}');p[k]=v;localStorage.setItem('spi-prefs',JSON.stringify(p))}catch(e){}
};
const syncTheme=()=>{
  const t=document.documentElement.getAttribute('data-theme');
  const dark=t==='dark'||(!t&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches);
  const b=document.getElementById('th');
  if(b){b.textContent=dark?'☀️ Light':'🌙 Dark';b.setAttribute('aria-pressed',String(dark));}
  const m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',dark?'#0A1520':'#D9F0FF');
};
$('th').onclick=()=>{
  const curTheme=document.documentElement.getAttribute('data-theme');
  const isDark=curTheme==='dark'||(!curTheme&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches);
  const next=isDark?'light':'dark';
  document.documentElement.setAttribute('data-theme',next);
  savePref('theme',next);
  syncTheme();
};
applyPrefs();syncTheme();

function fmtTime(sec){
  const s=Math.max(0,Math.floor(sec));
  const h=Math.floor(s/3600);
  const m=Math.floor((s%3600)/60);
  const r=s%60;
  return [h,m,r].map(v=>String(v).padStart(2,'0')).join(':');
}

function stopTimer(){
  if(timerInterval){clearInterval(timerInterval);timerInterval=null;}
}

function startTimer(){
  stopTimer();
  if(!activeMockId||!mocks[activeMockId])return;
  const st=mocks[activeMockId];
  if(st.submitted||st.paused)return;
  timerInterval=setInterval(()=>{
    if(!activeMockId||!mocks[activeMockId]){stopTimer();return;}
    const m=mocks[activeMockId];
    if(m.submitted||m.paused){stopTimer();return;}
    m.secLeft=Math.max(0,m.secLeft-1);
    m.elapsed=(m.elapsed||0)+1;
    updateTimerDisplay();
    if(m.secLeft%5===0)saveMocks();
    if(m.secLeft<=0){
      stopTimer();
      saveMocks();
      submitMock(true);
    }
  },1000);
}

function updateTimerDisplay(){
  if(!activeMockId||!mocks[activeMockId])return;
  const st=mocks[activeMockId];
  const el=$('tm-disp'), txt=$('tm-txt');
  if(!el||!txt)return;
  txt.textContent=fmtTime(st.secLeft);
  el.classList.remove('warn','crit');
  if(st.secLeft<=300)el.classList.add('crit');
  else if(st.secLeft<=1200)el.classList.add('warn');
}

// --- TOPIC PRACTICE LOGIC (ORIGINAL BEHAVIOR PRESERVED) ---
$('tp').innerHTML='<option value="all">All topics ('+Q.length+')</option>'+DOMAINS.map(d=>`<optgroup label="${esc(d.n)}">`+d.t.map(i=>`<option value="${i}">${i+1}. ${esc(TN[i])} (${Q.filter(q=>q.t==i).length})</option>`).join('')+`</optgroup>`).join('')+'<optgroup label="Collections"><option value="tf">True or False ('+Q.filter(q=>q.tf).length+')</option></optgroup><optgroup label="Lessons">'+LS.map((l,i)=>`<option value="p${i}">${i+1}. ${esc(l.n)} (${Q.filter(q=>q.p==i).length})</option>`).join('')+'</optgroup>';
function build(keep){
  list=Q.filter(q=>(topic==='all'||(topic==='tf'?!!q.tf:(topic==='qz'?!!q.qz:(String(topic)[0]==='p'?q.p==+String(topic).slice(1):q.t==topic))))&&(!onlyW||(retestSet?retestSet.has(q.n):res[q.n]==='w'))&&(!onlyT||!res[q.n]));
  if(!keep)cur=0; if(cur>=list.length)cur=Math.max(0,list.length-1); render();
}
window.spiOpenQuestion=function(qn){
  const q=Q.find(x=>x.n===qn);if(!q)return;
  onlyW=false;onlyT=false;retestSet=null;topic=String(q.t);
  $('tp').value=topic;$('fw').setAttribute('aria-pressed','false');$('ft').setAttribute('aria-pressed','false');
  ['hm','mk','lb','sq','fm'].forEach(id=>{const el=$(id);if(el)el.style.display='none'});
  $('qz').style.display='';
  list=Q.filter(x=>x.t==q.t);
  const idx=list.findIndex(x=>x.n===qn);
  cur=idx>=0?idx:0;
  render();
  window.scrollTo(0,0);
};
function stats(){
  const c=Object.values(res).filter(v=>v==='c').length,w=Object.values(res).filter(v=>v==='w').length;
  $('sc').innerHTML=`<span>Correct <b>${c}</b></span><span>Wrong <b>${w}</b></span><span>Left <b>${Q.length-c-w}</b></span>`+(c+w?`<span>Accuracy <b>${Math.round(100*c/(c+w))}%</b></span>`:'');
  $('pg').innerHTML=`<i style="width:${100*c/Q.length}%;background:var(--ok)"></i><i style="width:${100*w/Q.length}%;background:var(--bad)"></i>`;
}
function render(){
  stats(); const q=list[cur], el=$('cd');
  if(!q){el.innerHTML='<p class="q">No questions match these filters.</p><p class="meta">Turn off a filter to see more.</p>';return}
  const n=q.n,done=res[n],L='ABCDE';let h=`<div class="meta">${esc(TN[q.t])}</div><p class="q">${esc(q.q)}</p>${q.img?`<img class="q-img" src="${q.img}" alt="Figure for question ${n}">`:""}${q.m?'<p class="meta">This question refers to a figure that is not included.</p>':''}`;
  if(q.o.length){
    h+=q.o.map((o,i)=>{let c='';if(done){if(q.a.includes(i))c=' ok';else if(pick[n]===i)c=' bad'}
      return `<button class="opt${c}" data-i="${i}" ${done?'disabled':''}><span class="l">${L[i]}</span><span>${esc(o)}</span></button>`}).join('');
    if(done){const ok=done==='c';h+=`<div class="fb ${ok?'ok':'bad'}"><strong>${ok?'Correct':'Incorrect'}</strong>${ok?'':'Correct answer: '+q.a.map(i=>L[i]).join(' or ')+'. '}${esc(q.e)}</div>`}
  }else{
    if(pick[n]==='r'||done){h+=`<div class="fb neu"><strong>Answer: ${esc(q.ans)}</strong>${esc(q.e)}</div>`;
      if(!done)h+=`<div class="nav"><button class="btn p" data-g="c">I got it</button><button class="btn" data-g="w">I missed it</button></div>`;
      else h+=`<div class="meta" style="margin-top:8px">Marked as ${done==='c'?'got it':'missed'}.</div>`}
    else h+=`<p class="meta">No answer choices for this question. Think of the answer, then check it.</p><button class="btn p" data-r="1">Show answer</button>`;
  }
  h+=`<div class="nav"><button class="btn" id="pv" ${cur?'':'disabled'}>Back</button><span class="sp">${cur+1} / ${list.length}</span><button class="btn p" id="nx" ${cur<list.length-1?'':'disabled'}>Next</button></div>`;
  el.innerHTML=h;
}
$('cd').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const q=list[cur];
  if(b.dataset.i!==undefined&&!res[q.n]){const i=+b.dataset.i;pick[q.n]=i;res[q.n]=q.a.includes(i)?'c':'w';save();render()}
  else if(b.dataset.r){pick[q.n]='r';save();render()}
  else if(b.dataset.g){res[q.n]=b.dataset.g;save();render()}
  else if(b.id==='pv'&&cur>0){cur--;render();window.scrollTo(0,0)}
  else if(b.id==='nx'&&cur<list.length-1){cur++;render();window.scrollTo(0,0)}
});
$('tp').onchange=e=>{topic=e.target.value;build()};
const tog=(id,fn)=>$(id).onclick=()=>{const b=$(id),v=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',v);fn(v);build()};
tog('fw',v=>{onlyW=v;retestSet=null});tog('ft',v=>onlyT=v);
// --- RESET PROGRESS FOR ONE TOPIC / LESSON (other topics and mock exams are untouched) ---
const topicQs=t=>Q.filter(q=>t==='all'||(t==='tf'?!!q.tf:(t==='qz'?!!q.qz:(String(t)[0]==='p'?q.p==+String(t).slice(1):q.t==t))));
const topicName=t=>t==='all'?'All questions':t==='tf'?'True or False':t==='qz'?'Quizlet Study Set':(String(t)[0]==='p'?((LS[+String(t).slice(1)]||{}).n||'this lesson'):(TN[+t]||'this topic'));
function resetTopic(t){
  const qs=topicQs(t),n=qs.filter(q=>res[q.n]).length;
  if(!n){alert('Nothing to reset yet for "'+topicName(t)+'".');return false}
  const scope=t==='all'?'across the whole question bank':'in this '+(String(t)[0]==='p'?'lesson':'topic')+' only';
  if(!confirm('Reset your progress for "'+topicName(t)+'"?\n\nThis clears '+n+' answered question'+(n===1?'':'s')+' '+scope+'. Your other topics and mock exams are not affected.'))return false;
  qs.forEach(q=>{delete res[q.n];delete pick[q.n];wrongPool.delete(q.n)});
  save();return true;
}
$('rt').onclick=()=>{if(resetTopic(topic))build()};
$('rs').onclick=()=>{if(confirm('Clear all your answers, mock attempts, and scores?')){stopTimer();res={};pick={};wrongPool.clear();mocks={};activeMockId=null;save();saveMocks();$('qz').style.display==='none'?home():build()}};
document.addEventListener('keydown',e=>{
  const tag=(e.target&&e.target.tagName)||'';
  if(tag==='SELECT'||tag==='INPUT'||tag==='TEXTAREA')return;
  const sm=document.getElementById('search-modal'),lb=document.getElementById('lightbox');
  if((sm&&sm.classList.contains('open'))||(lb&&lb.classList.contains('open')))return;
  if($('mk').style.display!==''&&$('mk-run').style.display!=='none'){
    const st=mocks[activeMockId];
    if(!st)return;
    if(e.key==='ArrowRight'&&st.curIdx<st.qs.length-1){st.curIdx++;saveMocks();renderMockQ();}
    else if(e.key==='ArrowLeft'&&st.curIdx>0){st.curIdx--;saveMocks();renderMockQ();}
    else if(!st.submitted){
      const q=st.qs[st.curIdx];
      if(q&&q.o&&q.o.length){
        const i='abcde'.indexOf(e.key.toLowerCase());
        if(i>=0&&i<q.o.length)handleMockOption(i);
      }
    }
    return;
  }
  const q=list[cur];if(!q||$('qz').style.display==='none')return;
  if(e.key==='ArrowRight'&&cur<list.length-1){cur++;render()}else if(e.key==='ArrowLeft'&&cur>0){cur--;render()}
  else if(q.o.length&&!res[q.n]){const i='abcde'.indexOf(e.key.toLowerCase());if(i>=0&&i<q.o.length){pick[q.n]=i;res[q.n]=q.a.includes(i)?'c':'w';save();render()}}
});

// --- 120-QUESTION TIMED TWO-HOURLY MOCK EXAMS ---
function spiRefreshMock(m){
  if(!m||!Array.isArray(m.qs))return false;let ch=false;const PG=new Set(D.purge||[]);
  const rm=m.qs.filter(q=>q&&!q.ix&&(PG.has(q.n)||q.m)).map(q=>q.n);
  if(rm.length){ch=true;m.qs=m.qs.filter(q=>!(q&&!q.ix&&(PG.has(q.n)||q.m)));rm.forEach(n=>{if(m.answers)delete m.answers[n];if(m.picks)delete m.picks[n];if(m.flags)delete m.flags[n]});if(typeof m.curIdx==='number')m.curIdx=Math.min(m.curIdx,Math.max(0,m.qs.length-1))}
  m.qs.forEach(sq=>{const c=sq&&!sq.ix&&_QM[sq.n];if(c&&Array.isArray(sq.o)&&sq.o.length===c.o.length&&(sq.ans!==c.ans||sq.q!==c.q||sq.e!==c.e||sq.o.join('|')!==c.o.join('|'))){ch=true;sq.q=c.q;sq.o=c.o.slice();sq.a=c.a.slice();sq.ans=c.ans;sq.e=c.e}});
  Object.keys(m.picks||{}).forEach(n=>{const c=_QM[n],i=m.picks[n];if(m.answers&&m.answers[n]&&c&&typeof i==='number'&&i>=0&&i<c.o.length){const v=c.a.includes(i)?'c':'w';if(m.answers[n]!==v){m.answers[n]=v;ch=true}}});
  return ch;
}
function openMockLobby(){
  stopTimer();
  $('hm').style.display='none';
  $('qz').style.display='none';
  $('mk').style.display='';
  $('mk-setup').style.display='';
  $('mk-run').style.display='none';
  $('mk-sum').style.display='none';
  renderMockLobby();
  window.scrollTo(0,0);
}

function renderMockLobby(){
  let h=`<div class="card" style="margin-bottom:14px">
    <div class="meta">Timed Mock Exam Format · 110 Questions · 2:00:00 (120 Minutes)</div>
    <h2 style="margin:0 0 6px;font-size:21px">110-Question Two-Hour Timed Mocks</h2>
    <p class="sub" style="margin:0 0 12px">Every mock delivers exactly 110 questions, split by the exam blueprint (23% / 7% / 26% / 34% / 10% by domain). No question appears in more than one mock. Questions are split by chapter weight (23% / 7% / 26% / 34% / 10%, the SPI exam content outline, identical in every mock), with a dedicated 2-hour (02:00:00) countdown clock, question navigator, flagging, and instant score breakdown.</p>
    <div class="mock-opts">
      <button class="chip" id="m-opt-mode" aria-pressed="${mockMode==='tutor'}">${mockMode==='tutor'?'Mode: Tutor (instant feedback)':'Mode: Exam (feedback after submit)'}</button>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
      <button class="btn p" id="m-gen-rand">Generate Random 110-Q Mock (2h)</button>
      ${Object.keys(mocks).length?'<button class="btn" id="m-reset-all">Reset all mocks</button>':''}
    </div>
  </div>`;

  // Custom / Random mocks already created
  const customKeys=Object.keys(mocks).filter(k=>!k.startsWith('seq_'));
  if(customKeys.length){
    h+=`<div class="sec-lbl">Generated / Custom 110-Q Mocks</div><div class="mock-grid">`;
    customKeys.reverse().forEach(k=>{
      const st=mocks[k];
      const ansCount=Object.keys(st.answers||{}).length;
      const corrCount=Object.values(st.answers||{}).filter(v=>v==='c').length;
      let badge='<span class="badge prog">In progress</span>';
      if(st.submitted){
        const pct=Math.round(100*corrCount/st.qs.length);
        badge=`<span class="badge done">Scored: ${corrCount}/${st.qs.length} (${pct}%)</span>`;
      }
      h+=`<button class="mc" data-mid="${esc(k)}">
        <div class="mc-top"><h3>${esc(st.title||'Custom 110-Q Mock')}</h3>${badge}</div>
        <small>${st.qs.length} questions · Time left: ${fmtTime(st.secLeft)} · ${ansCount}/${st.qs.length} answered</small>
        <span class="rt-link" data-mreset="${esc(k)}">Delete this mock</span>
      </button>`;
    });
    h+=`</div>`;
  }

  h+=`<div class="sec-lbl">Mock Sets (${MOCK_COUNT} sets · 110 questions each · no question repeats)</div><div class="mock-grid">`;
  for(let i=0;i<MOCK_COUNT;i++){
    const id='seq_'+(i+1);
    const start=i*MOCK_SIZE, end=start+MOCK_SIZE;
    const st=mocks[id];
    const _mq=buildWeightedMock(i,false).filter(q=>!q.ix),_bc=[0,1,2,3,4].map(t=>_mq.filter(q=>q.t===t).length);
    let badge='<span class="badge">2h 00m · '+_mq.length+' Qs</span>';
    let sub='Chapters 1–5: '+_bc.join(' · ')+' Qs';
    if(st){
      const ansCount=Object.keys(st.answers||{}).length;
      const corrCount=Object.values(st.answers||{}).filter(v=>v==='c').length;
      if(st.submitted){
        const pct=Math.round(100*corrCount/st.qs.length);
        badge=`<span class="badge done">${corrCount}/${st.qs.length} (${pct}%)</span>`;
        sub=`Completed · Time left: ${fmtTime(st.secLeft)}`;
      }else{
        badge=`<span class="badge prog">${ansCount}/${st.qs.length} ans</span>`;
        sub=`In progress · Time left: ${fmtTime(st.secLeft)}`;
      }
    }
    h+=`<button class="mc" data-mid="${id}">
      <div class="mc-top"><h3>Mock ${i+1}</h3>${badge}</div>
      <small>${sub}</small>
      ${st?`<span class="rt-link" data-mreset="${id}">Reset this mock</span>`:''}
    </button>`;
  }
  h+=`</div>`;

  $('mk-setup').innerHTML=h;

  const ra=$('m-reset-all');
  if(ra)ra.onclick=()=>{const n=Object.keys(mocks).length;
    if(confirm('Reset ALL mock exam progress?\n\nThis clears all '+n+' started, in-progress and scored mock attempts, including generated random mocks. Your topic practice and physics lab progress are not affected.')){mocks={};saveMocks();renderMockLobby()}};
  $('mk-setup').querySelectorAll('[data-mreset]').forEach(sp=>sp.onclick=e=>{
    e.stopPropagation();e.preventDefault();
    const id=sp.dataset.mreset,m=mocks[id];if(!m)return;const custom=!id.startsWith('seq_');
    if(confirm((custom?'Delete':'Reset')+' "'+(m.title||id)+'"?\n\nThis clears all answers, flags and the timer for this mock'+(custom?' and removes it from the list.':'. It will restart fresh with 2:00:00 on the clock.')+' Other mocks are not affected.')){
      delete mocks[id];saveMocks();const y=window.scrollY;renderMockLobby();window.scrollTo(0,y)}});
  $('m-opt-mode').onclick=()=>{mockMode=mockMode==='exam'?'tutor':'exam';renderMockLobby();};
  $('m-gen-rand').onclick=()=>{
    const selected=buildWeightedMock(Math.floor(Math.random()*1000),true);
    const id='rand_'+Date.now();
    mocks[id]={
      id,
      title:'Random 110-Q Mock ('+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+')',
      qs:selected,
      answers:{},
      picks:{},
      flags:{},
      secLeft:MOCK_SEC,
      elapsed:0,
      paused:false,
      submitted:false,
      curIdx:0,
      mode:mockMode
    };
    saveMocks();
    startMockSession(id);
  };

  $('mk-setup').querySelectorAll('.mc').forEach(btn=>{
    btn.onclick=()=>{
      const id=btn.dataset.mid;
      if(mocks[id]){
        mocks[id].mode=mockMode;
        saveMocks();
        startMockSession(id);
      }else if(id.startsWith('seq_')){
        const idx=parseInt(id.split('_')[1],10)-1;
        let chosen=buildWeightedMock(idx,false);
        mocks[id]={
          id,
          title:'Mock '+(idx+1)+' ('+chosen.length+' Questions)',
          qs:chosen,
          answers:{},
          picks:{},
          flags:{},
          secLeft:MOCK_SEC,
          elapsed:0,
          paused:false,
          submitted:false,
          curIdx:0,
          mode:mockMode
        };
        saveMocks();
        startMockSession(id);
      }
    };
  });
}

function withIx(arr,i){
  const ix=window.IXQ?window.IXQ.pick(i):[];
  const out=arr.slice(),step=Math.max(1,Math.floor(arr.length/6));
  ix.forEach((q,k)=>out.splice(Math.min(out.length,(k+1)*step+k),0,q));
  return out;
}
function startMockSession(id){
  activeMockId=id;
  const st=mocks[id];
  if(spiRefreshMock(st))saveMocks();
  $('mk-setup').style.display='none';
  if(st.submitted){
    $('mk-run').style.display='none';
    renderMockSummary();
  }else{
    $('mk-sum').style.display='none';
    $('mk-run').style.display='';
    st.paused=false;
    $('tm-tog').setAttribute('aria-pressed','false');
    $('tm-tog').textContent='Pause';
    updateTimerDisplay();
    startTimer();
    renderMockQ();
  }
  window.scrollTo(0,0);
}

function renderMockStats(){
  const st=mocks[activeMockId];
  if(!st)return;
  const total=st.qs.length;
  const ansKeys=Object.keys(st.answers||{});
  const ansCount=ansKeys.length;
  const corrCount=ansKeys.filter(k=>st.answers[k]==='c').length;
  const wrongCount=ansKeys.filter(k=>st.answers[k]==='w').length;
  const leftCount=total-ansCount;
  const flaggedCount=Object.values(st.flags||{}).filter(Boolean).length;

  if(st.mode==='tutor'||st.submitted){
    $('mk-sc').innerHTML=`<span>Answered <b>${ansCount}/${total}</b></span><span>Correct <b>${corrCount}</b></span><span>Wrong <b>${wrongCount}</b></span><span>Flagged <b>${flaggedCount}</b></span>`;
    $('mk-pg').innerHTML=`<i style="width:${100*corrCount/total}%;background:var(--ok)"></i><i style="width:${100*wrongCount/total}%;background:var(--bad)"></i>`;
  }else{
    $('mk-sc').innerHTML=`<span>Answered <b>${ansCount}/${total}</b></span><span>Remaining <b>${leftCount}</b></span><span>Flagged <b>${flaggedCount}</b></span><span>Mode <b>Exam (2h)</b></span>`;
    $('mk-pg').innerHTML=`<i style="width:${100*ansCount/total}%;background:var(--acc)"></i>`;
  }
}

function renderMockQ(){
  const st=mocks[activeMockId];
  if(!st)return;
  renderMockStats();
  const q=st.qs[st.curIdx];
  const el=$('mk-cd');
  if(!q){el.innerHTML='<p class="q">No question available.</p>';return;}
  const n=q.n;
  const isFlag=!!(st.flags&&st.flags[n]);
  const done=st.answers&&st.answers[n];
  const L='ABCDE';
  const showFeedback=!!done&&(st.mode==='tutor'||st.submitted);

  let h=`<div class="q-flag-row">
    <div class="meta" style="margin:0">Mock Q ${st.curIdx+1} of ${st.qs.length} · ${esc(TN[q.t])}</div>
    <button class="chip sm" id="m-flg" aria-pressed="${isFlag}">${isFlag?'★ Flagged':'☆ Flag for review'}</button>
  </div>
  <p class="q">${esc(q.q)}</p>
  ${q.ix?'<div id="ix-host"></div>':''}
  ${q.img?`<img class="q-img" src="${q.img}" alt="Figure for question ${n}">`:''}
  ${q.m?'<p class="meta">This question refers to a figure that is not included.</p>':''}`;

  if(q.o&&q.o.length){
    h+=q.o.map((o,i)=>{
      let c='';
      const picked=(st.picks&&st.picks[n]===i);
      if(showFeedback){
        if(Array.isArray(q.a)&&q.a.includes(i))c=' ok';
        else if(picked)c=' bad';
      }else if(picked){
        c=' ok';
      }
      const dis=(showFeedback&&st.mode==='tutor'&&done)?'disabled':'';
      return `<button class="opt${c}" data-mi="${i}" ${dis}><span class="l">${L[i]}</span><span>${esc(o)}</span></button>`;
    }).join('');
    if(showFeedback){
      const ok=done==='c';
      const corrLetters=(Array.isArray(q.a)&&q.a.length)?q.a.map(idx=>L[idx]).join(' or '):esc(q.ans);
      h+=`<div class="fb ${ok?'ok':'bad'}"><strong>${ok?'Correct':'Incorrect'}</strong>${ok?'':'Correct answer: '+corrLetters+'. '}${esc(q.e)}</div>`;
    }else if(done){
      h+=`<p class="meta" style="margin-top:8px">Answer recorded (${L[st.picks[n]]}). Feedback appears upon submission or in Tutor mode.</p>`;
    }
  }else{
    if(showFeedback||st.picks[n]==='r'){
      h+=`<div class="fb neu"><strong>Answer: ${esc(q.ans)}</strong>${esc(q.e)}</div>`;
      if(!done){
        h+=`<div class="nav"><button class="btn p" data-mg="c">I got it</button><button class="btn" data-mg="w">I missed it</button></div>`;
      }
    }else{
      h+=`<p class="meta">Self-graded open question. Reveal answer to grade yourself.</p><button class="btn p" data-mr="1">Show answer &amp; self-grade</button>`;
    }
  }

  h+=`<div class="nav">
    <button class="btn" id="m-pv" ${st.curIdx?'':'disabled'}>Back</button>
    <span class="sp">${st.curIdx+1} / ${st.qs.length}</span>
    <button class="btn p" id="m-nx" ${st.curIdx<st.qs.length-1?'':'disabled'}>Next</button>
  </div>`;
  el.innerHTML=h;
  if(q.ix&&window.IXQ){const hh=el.querySelector('#ix-host');if(hh)window.IXQ.mount(hh,q);}
  renderMockPalette();
}

function handleMockOption(i){
  const st=mocks[activeMockId];
  if(!st||st.submitted)return;
  const q=st.qs[st.curIdx];
  if(!q||!Array.isArray(q.a))return;
  if(st.mode==='tutor'&&st.answers[q.n])return;
  st.picks[q.n]=i;
  st.answers[q.n]=q.a.includes(i)?'c':'w';
  saveMocks();
  renderMockQ();
}

function renderMockPalette(){
  const st=mocks[activeMockId];
  if(!st)return;
  let h=`<div class="palette-hdr">
    <span><strong>Question Navigator</strong> (click any number to jump)</span>
    <span>${st.mode==='tutor'||st.submitted?'Green = Correct · Red = Wrong':'Teal = Answered · Underline = Flagged'}</span>
  </div><div class="pal-grid">`;
  st.qs.forEach((q,idx)=>{
    const n=q.n;
    const ans=st.answers&&st.answers[n];
    const fl=st.flags&&st.flags[n];
    let cls='pal-b';
    if(idx===st.curIdx)cls+=' cur';
    if(ans){
      if(st.mode==='tutor'||st.submitted)cls+=(ans==='c'?' ok':' bad');
      else cls+=' ans';
    }
    if(fl)cls+=' fl';
    h+=`<button class="${cls}" data-jump="${idx}" title="Question ${idx+1}${fl?' [Flagged]':''}">${idx+1}</button>`;
  });
  h+=`</div>`;
  $('mk-pal').innerHTML=h;
}

$('mk-cd').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const st=mocks[activeMockId];if(!st)return;
  const q=st.qs[st.curIdx];
  if(b.id==='m-flg'&&q){
    st.flags=st.flags||{};
    st.flags[q.n]=!st.flags[q.n];
    saveMocks();renderMockQ();
  }else if(b.dataset.mi!==undefined){
    handleMockOption(+b.dataset.mi);
  }else if(b.dataset.mr){
    st.picks[q.n]='r';saveMocks();renderMockQ();
  }else if(b.dataset.mg){
    st.answers[q.n]=b.dataset.mg;saveMocks();renderMockQ();
  }else if(b.id==='m-pv'&&st.curIdx>0){
    st.curIdx--;saveMocks();renderMockQ();window.scrollTo(0,0);
  }else if(b.id==='m-nx'&&st.curIdx<st.qs.length-1){
    st.curIdx++;saveMocks();renderMockQ();window.scrollTo(0,0);
  }
});

$('mk-pal').addEventListener('click',e=>{
  const b=e.target.closest('button[data-jump]');if(!b)return;
  const st=mocks[activeMockId];if(!st)return;
  st.curIdx=+b.dataset.jump;
  saveMocks();
  renderMockQ();
  window.scrollTo(0,0);
});

$('tm-tog').onclick=()=>{
  const st=mocks[activeMockId];if(!st||st.submitted)return;
  st.paused=!st.paused;
  $('tm-tog').setAttribute('aria-pressed',String(st.paused));
  $('tm-tog').textContent=st.paused?'Resume':'Pause';
  if(st.paused)stopTimer();else startTimer();
  saveMocks();
};

$('tm-rst').onclick=()=>{
  const st=mocks[activeMockId];if(!st)return;
  if(confirm('Reset the 2-hour timer back to 02:00:00?')){
    st.secLeft=MOCK_SEC;st.paused=false;
    $('tm-tog').setAttribute('aria-pressed','false');$('tm-tog').textContent='Pause';
    updateTimerDisplay();startTimer();saveMocks();
  }
};

$('tm-hid').onclick=()=>{
  clockHidden=!clockHidden;
  $('tm-hid').setAttribute('aria-pressed',String(clockHidden));
  $('tm-hid').textContent=clockHidden?'Show clock':'Hide clock';
  $('tm-disp').style.visibility=clockHidden?'hidden':'visible';
};

$('mk-sub').onclick=()=>{
  const st=mocks[activeMockId];if(!st)return;
  const left=st.qs.length-Object.keys(st.answers||{}).length;
  const msg=left>0
    ?`You have ${left} unanswered question(s) out of ${st.qs.length}. Submit mock exam now?`
    :`Submit your ${st.qs.length}-question mock exam for grading?`;
  if(confirm(msg))submitMock(false);
};

function submitMock(autoTimeUp){
  const st=mocks[activeMockId];if(!st)return;
  stopTimer();
  st.submitted=true;
  st.autoTimeUp=!!autoTimeUp;
  saveMocks();
  $('mk-run').style.display='none';
  renderMockSummary();
  window.scrollTo(0,0);
}

let mockRevWrong=false;
function renderMockSummary(){
  const st=mocks[activeMockId];if(!st)return;
  if(spiRefreshMock(st))saveMocks();
  $('mk-sum').style.display='';
  const total=st.qs.length;
  const corr=Object.values(st.answers||{}).filter(v=>v==='c').length;
  const wrong=Object.values(st.answers||{}).filter(v=>v==='w').length;
  const skipped=total-corr-wrong;
  const pct=total?Math.round(100*corr/total):0;
  const timeUsed=fmtTime(MOCK_SEC-(st.secLeft||0));

  // Topic breakdown inside this mock
  const topicPerf=TN.map((tName,tIdx)=>{
    const tQs=st.qs.filter(q=>q.t===tIdx);
    if(!tQs.length)return null;
    const tCorr=tQs.filter(q=>st.answers[q.n]==='c').length;
    const tWrong=tQs.filter(q=>st.answers[q.n]==='w').length;
    return {tName,total:tQs.length,tCorr,tWrong};
  }).filter(Boolean);

  let h=`<div class="card">
    <div class="meta">${st.autoTimeUp?'Time expired (2:00:00) · Mock Submitted':'Mock Exam Completed'} · Time used: ${timeUsed}</div>
    <h2 style="margin:0 0 6px">${esc(st.title||'110-Question Mock')} — Results</h2>
    <div class="sum-stats">
      <div class="sum-box"><span>Score</span><b>${corr} / ${total} (${pct}%)</b></div>
      <div class="sum-box"><span>Correct</span><b style="color:var(--ok)">${corr}</b></div>
      <div class="sum-box"><span>Incorrect / Missed</span><b style="color:var(--bad)">${wrong}</b></div>
      <div class="sum-box"><span>Unanswered</span><b>${skipped}</b></div>
    </div>
    <div class="nav" style="margin-top:0;margin-bottom:18px">
      <button class="btn p" id="m-retake">Retake Mock (Fresh 2h)</button>
      <button class="btn" id="m-back-lobby">All 110-Q Mocks</button>
    </div>
    <h3 style="margin:0 0 10px;font-size:18.5px">Performance by Topic</h3>`;

  topicPerf.forEach(tp=>{
    const p=tp.total?Math.round(100*tp.tCorr/tp.total):0;
    h+=`<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px solid var(--line);font-size:16.5px">
      <span>${esc(tp.tName)}</span>
      <span><b>${tp.tCorr}/${tp.total}</b> (${p}%)</span>
    </div>`;
  });

  h+=`<h3 style="margin:18px 0 10px;font-size:18.5px">Question-by-Question Review</h3>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
      <button class="chip" id="m-rev-all" aria-pressed="${!mockRevWrong}">Show all (${total})</button>
      <button class="chip" id="m-rev-wrong" aria-pressed="${mockRevWrong}">Wrong only (${wrong})</button>
    </div>`;
  if(mockRevWrong&&!wrong)h+=`<p class="sub">No incorrect answers in this mock.</p>`;
  const L='ABCDE';
  st.qs.forEach((q,idx)=>{
    const stAns=st.answers[q.n];
    if(mockRevWrong&&stAns!=='w')return;
    const cls=stAns==='c'?'ok':'bad';
    const pickedIdx=st.picks[q.n];
    const yourAns=Array.isArray(q.o)&&q.o.length
      ?(typeof pickedIdx==='number'&&q.o[pickedIdx]?`${L[pickedIdx]}. ${q.o[pickedIdx]}`:'Unanswered')
      :(stAns==='c'?'Marked got it':stAns==='w'?'Marked missed':'Not graded');
    const corrStr=Array.isArray(q.a)&&q.a.length?q.a.map(i=>`${L[i]}. ${q.o[i]}`).join(' | '):q.ans;
    h+=`<div class="rev-item ${cls}">
      <div class="meta" style="margin-bottom:4px">Q${idx+1} · ${stAns==='c'?'Correct':stAns==='w'?'Incorrect':'Unanswered'}</div>
      <div style="font-weight:600;margin-bottom:6px">${esc(q.q)}</div>
      <div style="font-size:16px">Your answer: <b>${esc(yourAns)}</b> · Correct: <b>${esc(corrStr)}</b></div>
      <div style="font-size:16px;color:var(--mute);margin-top:4px">${esc(q.e)}</div>
    </div>`;
  });
  h+=`</div>`;
  $('mk-sum').innerHTML=h;

  $('m-retake').onclick=()=>{
    st.answers={};st.picks={};st.flags={};st.secLeft=MOCK_SEC;st.elapsed=0;st.paused=false;st.submitted=false;st.curIdx=0;st.autoTimeUp=false;
    saveMocks();startMockSession(activeMockId);
  };
  $('m-back-lobby').onclick=openMockLobby;
  const setRev=v=>{if(mockRevWrong===v)return;mockRevWrong=v;const y=window.scrollY;renderMockSummary();window.scrollTo(0,y)};
  $('m-rev-all').onclick=()=>setRev(false);
  $('m-rev-wrong').onclick=()=>setRev(true);
}

$('mk-bk').onclick=()=>{
  if($('mk-run').style.display!=='none'&&mocks[activeMockId]&&!mocks[activeMockId].submitted){
    stopTimer();
    mocks[activeMockId].paused=true;
    saveMocks();
    openMockLobby();
  }else if($('mk-sum').style.display!=='none'){
    openMockLobby();
  }else{
    home();
  }
};

// --- HOME SCREEN WITH 110-Q TIMED MOCKS CARD + TOPIC CARDS ---
function home(){
  stopTimer();
  activeMockId=null;
  $('qz').style.display='none';
  $('mk').style.display='none';
  $('hm').style.display='';
  const c=Object.values(res).filter(v=>v==='c').length,w=Object.values(res).filter(v=>v==='w').length;
  const completedMocks=Object.values(mocks).filter(m=>m.submitted).length;

  let h=`<p class="sub">Total in app: ${totalQ().toLocaleString()} questions (${Q.length.toLocaleString()} bank + ${ixN()} interactive + ${fN()} formula). ${c} correct · ${w} wrong · ${Q.length-c-w} bank left. Pick a 110-question 2-hour timed mock or a topic to start.</p>`;
  h+=`<div class="sec-lbl">Timed Mock Exams (110 Questions · 2 Hours)</div><div class="hm" style="margin-bottom:16px">
    <button class="tc" id="open-mocks-card" style="border-left:4px solid var(--sec);grid-column:1 / -1">
      <div>
        <h2><span class="nm">2H</span>110-Question Timed Two-Hour Mocks (${MOCK_COUNT} Weighted Sets + Random Generator)</h2>
        <small>110 questions per mock · 02:00:00 countdown timer · Question navigator &amp; flagging · ${completedMocks} completed · True or False questions are kept outside the mocks</small>
      </div>
    </button>
  </div>`;

  h+=`<div class="sec-lbl">Study by Topic</div><div class="hm">`;
  h+=`<div class="seg" style="grid-column:1 / -1"><button class="chip" data-view="chapters" aria-pressed="${studyView==='chapters'}">Chapters</button><button class="chip" data-view="lessons" aria-pressed="${studyView==='lessons'}">Lessons</button></div>`;
  if(studyView==='lessons'){LS.forEach((l,i)=>{const qs=Q.filter(q=>q.p==i),a=qs.filter(q=>res[q.n]==='c').length,b=qs.filter(q=>res[q.n]==='w').length,nw=qs.length-a-b;
  h+=`<button class="tc" data-t="p${i}"><h2><span class="nm">${i+1}</span>${esc(l.n)}</h2><small>${qs.length.toLocaleString()} questions · ${Math.round(100*a/Math.max(1,qs.length))}% mastery</small><small>${esc(l.d)}</small><small>${a} correct · ${b} wrong · ${nw} new</small><div class="prog"><i style="width:${100*a/Math.max(1,qs.length)}%;background:var(--ok)"></i><i style="width:${100*b/Math.max(1,qs.length)}%;background:var(--bad)"></i></div>${a+b?`<span class="rt-link" data-reset="p${i}">Reset progress</span>`:''}</button>`});}
  else TN.forEach((t,i)=>{const qs=Q.filter(q=>q.t==i),a=qs.filter(q=>res[q.n]==='c').length,b=qs.filter(q=>res[q.n]==='w').length;
  const dm=domOf(i);const dmLabel=dm?dm.n.replace(/^Domain \d+\s*·\s*/,''):'';
  h+=`<button class="tc" data-t="${i}" style="grid-column:1 / -1"><h2><span class="nm">${i+1}</span>${esc(t)}<span class="badge" style="margin-left:auto">${esc(dmLabel)}</span></h2><small>${qs.length.toLocaleString()} questions · ${a} correct, ${b} wrong · ${Math.round(100*a/Math.max(1,qs.length))}% mastery</small><div class="prog"><i style="width:${100*a/qs.length}%;background:var(--ok)"></i><i style="width:${100*b/qs.length}%;background:var(--bad)"></i></div>${a+b?`<span class="rt-link" data-reset="${i}">Reset progress</span>`:''}</button>`});
  h+=`<button class="tc" data-t="all"><h2>All questions</h2><small>${Q.length} bank questions in order</small></button>`;
  {const tq=Q.filter(q=>q.tf),ta=tq.filter(q=>res[q.n]==='c').length,tb=tq.filter(q=>res[q.n]==='w').length;
  if(tq.length)h+=`<button class="tc" data-t="tf" style="grid-column:1 / -1"><h2>True or False · ${tq.length}</h2><small>Kept outside the mocks · ${ta} correct, ${tb} wrong</small><div class="prog"><i style="width:${100*ta/tq.length}%;background:var(--ok)"></i><i style="width:${100*tb/tq.length}%;background:var(--bad)"></i></div></button>`;}
  syncPool();if(wrongPool.size)h+=`<button class="tc" data-t="wrong"><h2>Review wrong answers</h2><small>${wrongPool.size} questions · stay here until answered correctly</small></button>`;
  h+='</div>';
  $('hm').innerHTML=h;
  $('open-mocks-card').onclick=openMockLobby;

  window.scrollTo(0,0);
}

$('hm').onclick=e=>{
  if(e.target.closest('#open-mocks-card'))return;
  const rb=e.target.closest('[data-reset]');if(rb){e.stopPropagation();const y=window.scrollY;if(resetTopic(rb.dataset.reset)){window.home();window.scrollTo(0,y)}return}
  const vb=e.target.closest('[data-view]');if(vb){studyView=vb.dataset.view;try{localStorage.setItem('spi-studyview',studyView)}catch(err){}window.home();return}
  const b=e.target.closest('.tc');if(!b)return;
  const t=b.dataset.t;onlyW=t==='wrong';onlyT=false;
  if(t==='wrong'){syncPool();retestSet=new Set(wrongPool);retestSet.forEach(n=>{delete res[n];delete pick[n]});save();}else retestSet=null; // reset previously wrong answers to unanswered for retesting
  topic=t==='wrong'?'all':t;
  $('tp').value=topic;$('fw').setAttribute('aria-pressed',onlyW);$('ft').setAttribute('aria-pressed',false);
  $('hm').style.display='none';$('qz').style.display='';build();
};
$('bk').onclick=home;home();

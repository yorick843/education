{
const $=s=>document.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ---------- navigation ---------- */
const secs=$$('section.mod');
/* Номер в заголовке тот же, что в меню. У вводного раздела, теста и справочника его нет: это не модули */
const PLAIN=/^(Старт|Итог|Справочник)$/;secs.forEach((s,i)=>{const h=s.querySelector('h2');if(h&&!PLAIN.test(s.dataset.group))h.prepend(i+'. ')});
const QUIZ=JSON.parse($('#quiz-data').textContent),GLOSS=JSON.parse($('#gloss-data').textContent);
let done=new Set(store.get('gitcourse.done',[]));
const nav=$('#nav'); let lastG='', html='';
secs.forEach((s,i)=>{const g=s.dataset.group;if(g!==lastG){html+=`<h5>${esc(g)}</h5>`;lastG=g}
 html+=`<a href="#${s.id}" data-id="${s.id}"><span class="n">${i}</span>${esc(s.dataset.title)}</a>`});
nav.innerHTML=html;
const mins=s=>{const c=s.cloneNode(true);c.querySelectorAll('.mermaid,.quiz,script,style').forEach(x=>x.remove());return Math.max(3,Math.round(c.textContent.split(/\s+/).filter(Boolean).length/160))};
/* время изучения = оценка чтения × 4 (прочитать и понять); для тренажёра и теста — 20–30 мин × 4 */
const STUDY=s=>s.dataset.min?s.dataset.min.split('-').map(Number):[Math.ceil(mins(s)*4/5)*5];
const fmt=m=>m<60?m+' мин':Math.floor(m/60)+' ч'+(m%60?' '+m%60+' мин':'');
const fmtR=r=>r.length>1?(r[0]<60&&r[1]<60?r[0]+'–'+fmt(r[1]):fmt(r[0])+' – '+fmt(r[1])):fmt(r[0]);
{const groups=[];secs.slice(1).forEach(s=>{let g=groups.find(x=>x.n===s.dataset.group);if(!g)groups.push(g={n:s.dataset.group,items:[]});g.items.push(s)});
 $('#courseMap').innerHTML=groups.map(g=>{const lo=g.items.reduce((a,s)=>a+STUDY(s)[0],0),hi=g.items.reduce((a,s)=>a+(STUDY(s)[1]||STUDY(s)[0]),0);
  return`<div class="mg"><h4>${esc(g.n)}<span>${g.items.length} ${g.items.length===1?'модуль':g.items.length<5?'модуля':'модулей'} · ≈ ${fmtR(lo===hi?[lo]:[lo,hi])}</span></h4><div class="map">${g.items.map(s=>`<a href="#${s.id}"><b>${esc(s.dataset.title)}</b><span>${esc(s.dataset.desc||'')}</span><em>≈ ${fmtR(STUDY(s))}</em></a>`).join('')}</div></div>`}).join('');
 const all=secs.slice(1).reduce((a,s)=>[a[0]+STUDY(s)[0],a[1]+(STUDY(s)[1]||STUDY(s)[0])],[0,0]);$('#mapTotal').textContent=`Весь курс: ≈ ${fmtR(all)} — с учётом того, что прочитанное нужно понять, попробовать и закрепить квизом.`}
const learn=secs.slice(1);
learn.forEach((s,i)=>{const k=secs.indexOf(s),nx=secs[k+1],pv=secs[k-1];const row=document.createElement('div');row.className='done-row';
 row.innerHTML=`<button type="button" onclick="location.hash='${pv.id}'">← ${esc(pv.dataset.title)}</button><button class="mk" data-id="${s.id}"></button>`+(nx?`<button class="pri" onclick="location.hash='${nx.id}'">Дальше: ${esc(nx.dataset.title)} →</button>`:'');s.appendChild(row)});
function paintDone(){$$('nav.side a').forEach(a=>a.classList.toggle('done',done.has(a.dataset.id)));
 $$('.mk').forEach(b=>{const d=done.has(b.dataset.id);b.textContent=d?'✓ Модуль пройден':'Отметить модуль пройденным';b.style.borderColor=d?'var(--ok)':''});
 const n=learn.filter(s=>done.has(s.id)).length;$('#progTxt').textContent=`Пройдено ${n} из ${learn.length}`;$('#progBar').style.width=(n/learn.length*100)+'%'}
document.addEventListener('click',e=>{const b=e.target.closest('.mk');if(!b)return;const id=b.dataset.id;done.has(id)?done.delete(id):done.add(id);store.set('gitcourse.done',[...done]);paintDone()});
paintDone();

/* ---------- mermaid ---------- */
$$('.mermaid').forEach(el=>{const t=document.createElement('textarea');t.innerHTML=el.innerHTML.replace(/<br\s*\/?>/gi,'&lt;br/&gt;');el.dataset.src=t.value});
const isDark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches};
function mcfg(){const d=isDark();return{startOnLoad:false,securityLevel:'strict',theme:'base',fontFamily:'Golos Text, system-ui, sans-serif',
 themeVariables:{darkMode:d,background:d?'#120d0b':'#ffffff',primaryColor:d?'#2a1610':'#fff1ec',primaryTextColor:d?'#f3ece8':'#141110',primaryBorderColor:'#ff4a1c',
 lineColor:d?'#b8aca5':'#5d5753',textColor:d?'#f3ece8':'#141110',secondaryColor:d?'#1b1411':'#f6f3f1',tertiaryColor:d?'#1b1411':'#faf8f7',edgeLabelBackground:d?'#1b1411':'#ffffff',
 clusterBkg:d?'#1b1411':'#faf8f7',clusterBorder:d?'#3a2e29':'#e7e1dd',fontSize:'15px',
 git0:'#ff4a1c',git1:'#1f5fd1',git2:'#0f8a4f',git3:'#b5179e',git4:'#c77700',git5:'#00838f',git6:'#7a6f69',git7:'#d63a10',
 gitBranchLabel0:'#ffffff',gitBranchLabel1:'#ffffff',gitBranchLabel2:'#ffffff',gitBranchLabel3:'#ffffff',gitBranchLabel4:'#ffffff',gitBranchLabel5:'#ffffff',gitBranchLabel6:'#ffffff',gitBranchLabel7:'#ffffff',
 commitLabelColor:d?'#f3ece8':'#141110',commitLabelBackground:d?'#1b1411':'#f6f3f1',tagLabelBackground:d?'#f3ece8':'#141110',tagLabelColor:d?'#141110':'#ffffff',tagLabelBorder:'#ff4a1c',
 actorBkg:d?'#2a1610':'#fff1ec',actorBorder:'#ff4a1c',actorTextColor:d?'#f3ece8':'#141110',signalColor:d?'#f3ece8':'#141110',signalTextColor:d?'#f3ece8':'#141110',
 labelBoxBkgColor:d?'#2a1610':'#fff1ec',noteBkgColor:d?'#2a1610':'#fff1ec',sequenceNumberColor:'#ffffff'},
 flowchart:{curve:'basis',htmlLabels:true,useMaxWidth:true,padding:12},gitGraph:{mainBranchName:'main',rotateCommitLabel:false,showCommitLabel:true},sequence:{useMaxWidth:true,mirrorActors:false}}}
/* Схемы нарисованы заранее (data/diagrams.json), ключ — отпечаток исходника. Библиотека нужна только для схемы, которой там нет */
const DIAG=JSON.parse($('#diag-data')?.textContent||'{}'),h32=t=>{let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return(h>>>0).toString(16)},own=el=>DIAG[h32(el.dataset.src.trim())];
if(location.pathname.split('/').at(-2)===document.documentElement.dataset.course)$$('a[data-course]').forEach(a=>a.href=a.dataset.course==='.'?'../../index.html':`../${a.dataset.course}/index.html${a.dataset.mod?'#'+a.dataset.mod:''}`);
let mseq=0, mready=false;
if(window.mermaid){try{mermaid.initialize(mcfg());mready=true}catch(e){}}
async function renderM(sec){
 for(const el of $$('.mermaid:not([data-done])',sec)){
  if(own(el)){el.innerHTML=own(el).replaceAll('MMID','mm'+(++mseq));el.dataset.done=1;continue}
  if(!mready){el.textContent=el.dataset.src;el.dataset.done=1;el.style.cssText='color:var(--ink);text-align:left;white-space:pre';continue}
  const id='mm'+(++mseq);
  try{const r=await mermaid.render(id,el.dataset.src);el.innerHTML=r.svg}
  catch(err){el.textContent=el.dataset.src;el.style.cssText='color:var(--ink);text-align:left;white-space:pre';console.warn('mermaid',err);document.getElementById('d'+id)?.remove()}
  el.dataset.done=1}}
function rethemeM(){if(!mready)return;mermaid.initialize(mcfg());$$('.mermaid').filter(el=>!own(el)).forEach(el=>{delete el.dataset.done;el.innerHTML='';el.textContent=el.dataset.src});const a=$('section.mod.on');a&&renderM(a)}
new MutationObserver(rethemeM).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(!document.documentElement.dataset.theme)rethemeM()});

/* ---------- page zoom ---------- */
{const LV=[.8,.9,1,1.1,1.25,1.4,1.6];let i=LV.indexOf(store.get('gitcourse.zoom',1));if(i<0)i=2;
 function fit(){const ew=innerWidth/(window.ZOOM||1),h=document.documentElement;h.classList.toggle('ew900',ew<=900);h.classList.toggle('ew1000',ew<=1000)}
 addEventListener('resize',fit);
 function apply(){const z=LV[i];window.ZOOM=z;fit();for(const el of [$('.wrap'),$('body>footer')])if(el)el.style.zoom=z;
  $('#zRst').textContent=Math.round(z*100)+'%';$('#zOut').disabled=i===0;$('#zIn').disabled=i===LV.length-1;
  $('#zOut').style.opacity=i===0?.45:1;$('#zIn').style.opacity=i===LV.length-1?.45:1;
  window.closeTip?.();
  store.set('gitcourse.zoom',z);if($('#sim')?.classList.contains('on'))window.SIM?.render()}
 $('#zOut').onclick=()=>{if(i>0){i--;apply()}};$('#zIn').onclick=()=>{if(i<LV.length-1){i++;apply()}};$('#zRst').onclick=()=>{i=2;apply()};
 apply()}

/* ---------- router ---------- */
function show(){let id=location.hash.slice(1);if(!secs.some(s=>s.id===id))id='intro';
 secs.forEach(s=>s.classList.toggle('on',s.id===id));
 $$('nav.side a').forEach(a=>{const on=a.dataset.id===id;a.classList.toggle('on',on);if(on&&innerWidth<=900)a.scrollIntoView({inline:'center',block:'nearest'})});
 scrollTo(0,0);renderM(document.getElementById(id));if(id==='sim')SIM.render()}
addEventListener('hashchange',show);
addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;const t=e.target;if(t.closest&&t.closest('input,textarea,select,[contenteditable],.gbox'))return;
 if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;const cur=secs.findIndex(s=>s.classList.contains('on'));const nx=secs[cur+(e.key==='ArrowRight'?1:-1)];if(nx){location.hash=nx.id;e.preventDefault()}});

/* ---------- copy buttons ---------- */
$$('pre:not(.mermaid)').forEach(p=>{const b=document.createElement('button');b.className='cp';b.type='button';b.textContent='Копировать';
 b.onclick=async()=>{const c=p.cloneNode(true);c.querySelector('.cp')?.remove();try{await navigator.clipboard.writeText(c.textContent.trim());b.textContent='Скопировано'}catch(e){b.textContent='Не удалось'}setTimeout(()=>b.textContent='Копировать',1500)};p.appendChild(b)});

/* ---------- quizzes ---------- */
const TITLE=Object.fromEntries(secs.map(s=>[s.id,s.dataset.title]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* Ответы хранятся вместе с порядком вариантов: длинный тест редко проходят за один присест */
const qv=qs=>h32(JSON.stringify(qs));
function drawQuiz(box,fresh){const key=box.dataset.q,qs=QUIZ[key];if(!qs)return;const exam=key==='exam',old=store.get('gitcourse.q.'+key,null),keep=fresh!==1&&old?.v===qv(qs),ordAll=keep?old.o:qs.map(q=>shuffle(q.a.map((_,j)=>j)));box.ord=ordAll;if(!keep&&old)store.set('gitcourse.q.'+key,null);
 box.innerHTML=`<h3>${exam?'Вопросы':'Проверьте себя'}</h3><p style="color:var(--mut);font-size:14.5px;margin-top:-6px">${qs.length} вопросов · варианты перемешиваются при каждом запуске</p>`+qs.map((q,i)=>{const ord=ordAll[i];
  return`<div class="qq" data-i="${i}"><p>${i+1}. ${esc(q.q)}${exam&&q.m?` <span class="tag">${esc(TITLE[q.m]||'')}</span>`:''}</p>${ord.map(j=>`<button type="button" data-j="${j}">${esc(q.a[j])}</button>`).join('')}<div class="ex">${esc(q.e)}</div></div>`}).join('')+
  `<p class="qscore" aria-live="polite"></p><div class="qbreak"></div><button type="button" class="qreset">Пройти заново</button>`;if(keep)for(const[i,j]of old.a){const b=box.querySelector(`.qq[data-i="${i}"] [data-j="${j}"]`);if(b)pick(b)}}
document.addEventListener('click',e=>{const r=e.target.closest('.qreset');if(r){const box=r.closest('.quiz');drawQuiz(box,1);box.scrollIntoView({block:'start'});return}
 const b=e.target.closest('.qq button');if(!b||b.closest('.qq').classList.contains('ans'))return;pick(b);const x=b.closest('.quiz'),k='gitcourse.q.'+x.dataset.q,o=store.get(k,null)||{v:qv(QUIZ[x.dataset.q]),o:x.ord,a:[]};o.a.push([+b.closest('.qq').dataset.i,+b.dataset.j]);store.set(k,o)});
function pick(b){const box=b.closest('.quiz'),qs=QUIZ[box.dataset.q],qq=b.closest('.qq');if(qq.classList.contains('ans'))return;
 const q=qs[+qq.dataset.i],j=+b.dataset.j,ok=j===0;qq.classList.add('ans');b.classList.add(ok?'y':'n');qq.querySelector('button[data-j="0"]').classList.add('y');qq.dataset.ok=ok?1:0;
 const ans=$$('.qq.ans',box),good=ans.filter(x=>x.dataset.ok==='1').length,sc=box.querySelector('.qscore');
 if(ans.length<qs.length){sc.textContent=`Отвечено ${ans.length} из ${qs.length}, верно ${good}`;return}
 if(box.dataset.q!=='exam'){sc.textContent=`Итог: ${good} из ${qs.length}. `+(good===qs.length?'Отлично — можно отметить модуль пройденным.':good>=qs.length*0.7?'Хорошо. Перечитайте пояснения к ошибкам.':'Стоит перечитать модуль и пройти ещё раз.');return}
 const by={};ans.forEach(x=>{const m=qs[+x.dataset.i].m;by[m]=by[m]||[0,0];by[m][1]++;if(x.dataset.ok==='1')by[m][0]++});
 sc.textContent=`Итог: ${good} из ${qs.length}. `+(good>=31?'Уверенное владение.':good>=24?'Хорошая база — перечитайте темы с ошибками.':'Пройдите тренажёр и ключевые модули ещё раз.');
 const weak=Object.entries(by).filter(([m,[g,t]])=>g<t);
 box.querySelector('.qbreak').innerHTML=`<table class="stack"><tr><th>Тема</th><th>Верно</th></tr>${Object.entries(by).map(([m,[g,t]])=>`<tr><td><a href="#${m}">${esc(TITLE[m]||m)}</a></td><td>${g} из ${t}</td></tr>`).join('')}</table>`+(weak.length?`<p>Перечитать: ${weak.map(([m])=>`<a href="#${m}">${esc(TITLE[m]||m)}</a>`).join(', ')}.</p>`:'')}
$$('.quiz').forEach(x=>drawQuiz(x));

/* ---------- incidents filter ---------- */
$('#incFilt')?.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#incFilt button').forEach(x=>x.classList.toggle('on',x===b));
 $$('.inc').forEach(d=>d.style.display=(b.dataset.f==='all'||d.dataset.k===b.dataset.f)?'':'none')});

/* ---------- glossary ---------- */
const gb=$('#gloss tbody');const gkey=g=>g.t.replace(/^[^\p{L}]+/u,'').toLowerCase();const GSORT=GLOSS.slice().sort((a,b)=>gkey(a).localeCompare(gkey(b),'ru'));
function drawG(q=''){q=q.toLowerCase();gb.innerHTML=GSORT.filter(g=>(g.t+' '+g.j+' '+g.d).toLowerCase().includes(q)).map(g=>`<tr id="g-${GLOSS.indexOf(g)}"><td><b>${esc(g.t)}</b></td><td>${esc(g.j)}</td><td>${esc(g.d)}</td></tr>`).join('')}
drawG();$('#glq').addEventListener('input',e=>drawG(e.target.value));

/* ---------- term tooltips ---------- */
/* Рядом с объяснением подсказка лишняя: «Репозиторий (repository) — обычная папка…». Узнаём обычную запись определения:
   термин в начале предложения и тире, термин жирным и двоеточие, «это называется…», пояснение в скобках сразу за термином.
   Объяснено иначе — автор ставит вокруг термина <dfn>. Правило ошиблось — <span data-term>, и подсказка останется. До конца подраздела термин больше не подчёркивается. */
function told(node,x,len){const el=node.parentElement;if(el.closest('dfn'))return true;if(el.closest('[data-term]'))return false;const box=el.closest('p,li,td,dd,div,section'),r=document.createRange();
 r.selectNodeContents(box);r.setEnd(node,x);const pre=r.toString();r.selectNodeContents(box);r.setStart(node,x+len);const post=r.toString().replace(/\s+/g,' ');
 const b=el.closest('b,strong'),tail='^(?: ?\\([^)]{1,90}\\))?',first=/(^|[.!?:;»…])\s*$/.test(pre)||b&&b.textContent.trim().toLowerCase().startsWith(node.nodeValue.slice(x,x+len).toLowerCase());
 if(first&&new RegExp(tail+' ?[—–] [^\\d]').test(post)||first&&b&&new RegExp(tail+':').test(post)||/(называ[а-яё]*|зовут|зов[её]тся) [«"]?$/.test(pre))return true;
 const br=/^ ?\(([^)]+)\)/.exec(post);return!!br&&!/\d|^это /.test(br[1])&&(br[1].match(/[а-яё]{3,}/gi)||[]).length>1}
{const EXC='script,style,pre,code,h1,h2,h3,h4,h5,button,a,.mermaid,.quiz,svg,.zout,.term,.simw,.cfw,.avw,.cm,.lc,.chain,.tl,.bh,input,textarea,summary,th,.tag,.cap,.done-row,.fun small,.tm,#gloss,.hero,.map,.legend,.filt';
 const L='\\p{L}\\p{N}_';
 const RX=GLOSS.map((g,i)=>g.re?{i,r:new RegExp(`(?<![${L}/.-])(?:${g.re})(?![${L}])`,g.cs?'gu':'giu')}:null).filter(Boolean);
 secs.filter(s=>!['intro','cheat','exam'].includes(s.id)).forEach(sec=>{
  /* Термин подчёркнут один раз в каждом подразделе: модуль длинный, и до первого упоминания в нём бывает несколько экранов */
  const used=new Set(),H=$$('h3',sec);let hi=0;const w=document.createTreeWalker(sec,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeValue.trim()&&!n.parentElement.closest(EXC)?1:2});
  const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
  for(let node of nodes){while(H[hi]&&H[hi].compareDocumentPosition(node)&4){hi++;used.clear()}for(;;){let best=null;const txt=node.nodeValue;
    for(const t of RX){if(used.has(t.i))continue;t.r.lastIndex=0;const m=t.r.exec(txt);if(m&&(!best||m.index<best.ix||(m.index===best.ix&&m[0].length>best.len)))best={ix:m.index,len:m[0].length,i:t.i}}
    if(!best)break;used.add(best.i);if(told(node,best.ix,best.len)){node=node.splitText(best.ix+best.len);continue}const mid=node.splitText(best.ix),rest=mid.splitText(best.len);
    const sp=document.createElement('span');sp.className='tm';sp.tabIndex=0;sp.setAttribute('role','button');sp.setAttribute('aria-expanded','false');sp.dataset.g=best.i;
    sp.textContent=mid.nodeValue;sp.title='';mid.replaceWith(sp);node=rest}}});
 const tip=document.createElement('div');tip.id='tip';tip.setAttribute('role','dialog');tip.hidden=true;document.body.appendChild(tip);let cur=null;
 function close(){if(!cur)return;cur.setAttribute('aria-expanded','false');tip.hidden=true;cur=null}
 function open(el){if(cur===el){close();return}close();const g=GLOSS[+el.dataset.g];cur=el;el.setAttribute('aria-expanded','true');
  tip.innerHTML=`<div class="th"><b>${esc(g.t)}</b><button type="button" class="tx" aria-label="Закрыть">×</button></div>${g.j?`<div class="tj">Жаргон: ${esc(g.j)}</div>`:''}<p>${esc(g.d)}</p><a href="#cheat" class="tl2">Весь глоссарий →</a>`;
  tip.setAttribute('aria-label',g.t);tip.hidden=false;const z=window.ZOOM||1;tip.style.zoom=z;tip.style.left='0px';tip.style.top='0px';
  const r=el.getBoundingClientRect(),tr=tip.getBoundingClientRect(),W=tr.width,H=tr.height;
  let x=Math.min(Math.max(8,r.left),innerWidth-W-8),y=r.bottom+8;if(y+H>innerHeight-8&&r.top-H-8>8)y=r.top-H-8;
  tip.style.left=((x+scrollX)/z)+'px';tip.style.top=((y+scrollY)/z)+'px'}
 document.addEventListener('click',e=>{const t=e.target.closest('.tm');if(t){e.preventDefault();open(t);return}
  if(e.target.closest('#tip .tx')){const c=cur;close();c&&c.focus();return}if(e.target.closest('#tip .tl2')){close();return}if(!e.target.closest('#tip'))close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cur){const c=cur;close();c.focus();return}const t=e.target.closest&&e.target.closest('.tm');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();open(t)}});
 addEventListener('hashchange',close);addEventListener('resize',close);window.closeTip=close}

/* ---------- three zones widget ---------- */
const Z={files:[],commits:[],term:[]};
function zinit(){Z.files=[{n:'brd.md',w:1,i:1,r:1},{n:'api.yaml',w:1,i:1,r:1},{n:'README.md',w:1,i:1,r:1}];Z.commits=[{id:'a1f3c90',m:'Начальный коммит',f:[{n:'brd.md',v:1},{n:'api.yaml',v:1},{n:'README.md',v:1}]}];Z.term=[]}
const ZMSG=['Описать округление','Добавить поле rate','Поправить опечатки','Примеры расчёта','Уточнить лимиты'];
const PROMPT='<span class="pu">igor@PC</span> <span class="ps">MINGW64</span> <span class="pp">~/brd-calculator</span> <span class="pb">(main)</span>\n$ ';
function zstatusHtml(){const st=Z.files.filter(f=>f.i!==f.r),md=Z.files.filter(f=>f.w!==f.i);let s='On branch main\n';
 if(!st.length&&!md.length)return s+'nothing to commit, working tree clean';
 if(st.length)s+='Changes to be committed:\n<span class="hn">  (use "git restore --staged &lt;file&gt;..." to unstage)</span>\n'+st.map(f=>'<span class="gs">\tmodified:   '+esc(f.n)+'</span>').join('\n')+'\n';
 if(md.length)s+=(st.length?'\n':'')+'Changes not staged for commit:\n<span class="hn">  (use "git add &lt;file&gt;..." to update what will be committed)\n  (use "git restore &lt;file&gt;..." to discard changes in working directory)</span>\n'+md.map(f=>'<span class="ms">\tmodified:   '+esc(f.n)+'</span>').join('\n');return s}
function zlog(cmd,outHtml){if(cmd!==null)Z.term.push(PROMPT+'<span class="cm">'+esc(cmd)+'</span>'+(outHtml?'\n'+outHtml:''));else Z.term.push(outHtml);
 Z.term.push(PROMPT+'<span class="cm">git status</span>\n'+zstatusHtml());if(Z.term.length>12)Z.term.splice(0,Z.term.length-12)}
function zcard(c){const f=c.f.map(x=>typeof x==='string'?{n:x,v:'?'}:x);return`<div class="cc2"><div><span class="l">коммит</span><span class="h">${esc(c.id)}</span></div><div class="m"><span class="l">сообщение</span>${esc(c.m)}</div><div class="f"><span class="l" style="font-family:inherit">файлы</span>${f.map(x=>esc(x.n)+' · версия '+esc(x.v)).join(', ')}</div></div>`}
function zdraw(){
 $('#zfiles').innerHTML=Z.files.map((f,k)=>{const s=f.w!==f.i?(f.i!==f.r?'изменён снова после add':'изменён'):(f.i!==f.r?'в индексе':'без изменений');
  return`<div class="zf"><b>${esc(f.n)}</b><span class="st">${s} · версия ${f.w}</span><div class="bt"><button data-a="edit" data-k="${k}">изменить</button><button data-a="add" data-k="${k}" ${f.w===f.i?'disabled':''}>git add</button><button data-a="unstage" data-k="${k}" ${f.i===f.r?'disabled':''}>restore --staged</button><button data-a="restore" data-k="${k}" ${f.w===f.i?'disabled':''}>git restore</button></div></div>`}).join('');
 $('#zW').innerHTML=Z.files.filter(f=>f.w!==f.i).map(f=>`<div class="chip m">${esc(f.n)}<span>версия ${f.w}</span></div>`).join('')||'<small style="color:var(--mut)">чисто: все правки добавлены или их нет</small>';
 $('#zI').innerHTML=Z.files.filter(f=>f.i!==f.r).map(f=>`<div class="chip s">${esc(f.n)}<span>версия ${f.i}</span></div>`).join('')||'<small style="color:var(--mut)">пусто: в следующий коммит пока ничего не отобрано</small>';
 $('#zR').innerHTML=Z.commits.slice(-3).reverse().map(zcard).join('')+(Z.commits.length>3?`<small style="color:var(--mut)">и ещё ${Z.commits.length-3} ранее</small>`:'');
 const o=$('#zout');o.innerHTML=Z.term.join('\n\n');o.scrollTop=o.scrollHeight;
 $$('#zfiles button[disabled]').forEach(b=>b.style.opacity=.45);$('#zaddall').disabled=!Z.files.some(f=>f.w!==f.i);$('#zaddall').style.opacity=$('#zaddall').disabled?.45:1}
$('#zfiles').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const f=Z.files[+b.dataset.k];
 if(b.dataset.a==='edit'){f.w++;zlog(null,`<span class="nt">(вы изменили ${esc(f.n)} в редакторе — теперь это версия ${f.w})</span>`)}
 if(b.dataset.a==='add'){f.i=f.w;zlog('git add '+f.n,'')}
 if(b.dataset.a==='unstage'){f.i=f.r;zlog('git restore --staged '+f.n,'')}
 if(b.dataset.a==='restore'){f.w=f.i;zlog('git restore '+f.n,`<span class="nt">(несохранённые правки ${esc(f.n)} выброшены, файл вернулся к версии ${f.w})</span>`)}
 zdraw();hotSave()});
$('#zaddall').onclick=()=>{Z.files.forEach(f=>{f.i=f.w});zlog('git add --all','');zdraw();hotSave()};
$('#zcommit').onclick=()=>{const st=Z.files.filter(f=>f.i!==f.r);const mm=ZMSG[(Z.commits.length-1)%ZMSG.length];const cmd=`git commit -m "${mm}"`;
 if(!st.length){zlog(cmd,Z.files.some(f=>f.w!==f.i)?'no changes added to commit (use "git add" and/or "git commit -a")':'nothing to commit, working tree clean');zdraw();return}
 const id=((Math.imul(Z.commits.length+11,2654435761)>>>0).toString(16)+'0000000').slice(0,7);st.forEach(f=>f.r=f.i);Z.commits.push({id,m:mm,f:st.map(f=>({n:f.n,v:f.r}))});
 zlog(cmd,`[main ${id}] ${esc(mm)}\n ${st.length} file${st.length>1?'s':''} changed`);zdraw();hotSave()};
$('#zreset').onclick=()=>{zinit();zlog(null,'<span class="nt">(новый учебный репозиторий: три файла, один коммит)</span>');zdraw();hotSave()};

/* ---------- пошаговые схемы ---------- */
$$('.stepper').forEach(w=>{const st=$$('.st',w);let i=0;const n=document.createElement('div');n.className='sn';n.innerHTML='<button type="button">← Назад</button><button type="button" class="pri">Дальше →</button><span aria-live="polite"></span>';const h=w.querySelector('.how');h?h.before(n):w.append(n);const[a,b]=$$('button',n);const draw=()=>{st.forEach((s,k)=>s.classList.toggle('on',k===i));a.disabled=!i;b.disabled=i===st.length-1;a.style.opacity=i?1:.45;b.style.opacity=i===st.length-1?.45:1;n.querySelector('span').textContent=`шаг ${i+1} из ${st.length}`};a.onclick=()=>{i--;draw()};b.onclick=()=>{i++;draw()};draw()});

/* ---------- branch & HEAD stepper ---------- */
const BH=[
{c:'Начало',t:'Есть один коммит A. Ветка main указывает на него, HEAD — на main. В рабочей папке файлы из коммита A.',cm:[['A',0,0,[]]],br:{main:'A'},h:'main'},
{c:'git commit',t:'Появился коммит B. Ветка main сама переехала на B: на неё указывает HEAD, значит, двигается именно она.',cm:[['A',0,0,[]],['B',1,0,['A']]],br:{main:'B'},h:'main',nw:'B'},
{c:'git switch -c feature',t:'Создана ветка feature на том же коммите B, и HEAD перешёл на неё. Новых коммитов нет, файлы в папке не изменились.',cm:[['A',0,0,[]],['B',1,0,['A']]],br:{main:'B',feature:'B'},h:'feature'},
{c:'git commit',t:'Коммит C. Переехала только feature — на неё указывает HEAD. Ветка main осталась на B и о коммите C ничего не знает.',cm:[['A',0,0,[]],['B',1,0,['A']],['C',2,1,['B']]],br:{main:'B',feature:'C'},h:'feature',nw:'C'},
{c:'git switch main',t:'HEAD вернулся на main. Файлы в папке стали как в коммите B: правок из C здесь нет. Но коммит C никуда не делся — он в ветке feature.',cm:[['A',0,0,[]],['B',1,0,['A']],['C',2,1,['B']]],br:{main:'B',feature:'C'},h:'main'},
{c:'git commit',t:'Коммит D в main. Ветки разошлись: у main и feature общий предок B, дальше у каждой свои коммиты.',cm:[['A',0,0,[]],['B',1,0,['A']],['C',2,1,['B']],['D',3,0,['B']]],br:{main:'D',feature:'C'},h:'main',nw:'D'},
{c:'git merge feature',t:'Слияние: появился коммит M с двумя родителями — D и C. Ветка main переехала на M и теперь содержит обе линии работы. feature по-прежнему указывает на C, её можно удалить.',cm:[['A',0,0,[]],['B',1,0,['A']],['C',2,1,['B']],['D',3,0,['B']],['M',4,0,['D','C']]],br:{main:'M',feature:'C'},h:'main',nw:'M'}];
let bhI=0;
function bhDraw(){const s=BH[bhI],svg=$('#bhSvg');if(!svg)return;const X=k=>70+k*112,Y=l=>l?95:175;const pos={};s.cm.forEach(([id,k,l])=>pos[id]=[X(k),Y(l)]);
 let g='';s.cm.forEach(([id,k,l,ps])=>ps.forEach(p=>{const[a,b]=pos[p],[c,d]=pos[id];g+=b===d?`<path d="M${a} ${b}L${c} ${d}" style="stroke:var(--mut);stroke-width:3;fill:none"/>`:`<path d="M${a} ${b}C${a+50} ${b} ${c-50} ${d} ${c} ${d}" style="stroke:var(--mut);stroke-width:3;fill:none"/>`}));
 s.cm.forEach(([id])=>{const[x,y]=pos[id],nw=s.nw===id;g+=(nw?`<circle cx="${x}" cy="${y}" r="25" style="fill:none;stroke:var(--acc);stroke-width:3;stroke-dasharray:4 4"/>`:'')+`<circle cx="${x}" cy="${y}" r="18" style="fill:var(--acc)"/><text x="${x}" y="${y+6}" text-anchor="middle" style="font:700 17px 'Golos Text',sans-serif;fill:#fff">${id}</text>`});
 const byC={};Object.entries(s.br).forEach(([b,c])=>(byC[c]=byC[c]||[]).push(b));
 Object.entries(byC).forEach(([c,bs])=>{const[x,y]=pos[c],up=y<130;bs.sort((a,b)=>a==='main'?-1:1).forEach((b,i)=>{const isH=s.h===b,w=b.length*9+24,yy=up?y-58-i*30:y+34+i*30;
   g+=`<rect x="${x-w/2}" y="${yy}" width="${w}" height="24" rx="12" style="fill:${b==='main'?'var(--acc2)':'var(--blue)'}"/><text x="${x}" y="${yy+17}" text-anchor="middle" style="font:600 14px 'Golos Text',sans-serif;fill:#fff">${b}</text>`;
   if(isH){const hx=x+w/2+8;g+=`<rect x="${hx}" y="${yy}" width="62" height="24" rx="12" style="fill:var(--ink)"/><text x="${hx+31}" y="${yy+17}" text-anchor="middle" style="font:700 13px 'Golos Text',sans-serif;fill:var(--bg)">← HEAD</text>`}})});
 svg.innerHTML=g;$('#bhCmd').textContent=(bhI?'$ ':'')+s.c;$('#bhTxt').textContent=s.t;$('#bhN').textContent=`шаг ${bhI+1} из ${BH.length}`;$('#bhPrev').disabled=!bhI;$('#bhNext').disabled=bhI===BH.length-1;
 $('#bhPrev').style.opacity=bhI?1:.45;$('#bhNext').style.opacity=bhI===BH.length-1?.45:1}
$('#bhPrev').onclick=()=>{if(bhI>0){bhI--;bhDraw()}};$('#bhNext').onclick=()=>{if(bhI<BH.length-1){bhI++;bhDraw()}};
bhDraw();

/* ---------- simulator ---------- */
const PAL=['#ff4a1c','#1f5fd1','#0f8a4f','#b5179e','#c77700','#00838f','#7a6f69'];
const COLMSG=['Обновить глоссарий','Раздел про лимиты','Поправить опечатки','Пример для ИИС','Уточнить статусы'];
const MISS=[
{t:'Сделайте два коммита в main.',h:'git commit -m "первый"<br>git commit -m "второй"',ok:S=>chainLen(S.br.main)>=3},
{t:'Создайте ветку feature и переключитесь на неё.',h:'git switch -c feature',ok:S=>S.head.b==='feature'},
{t:'Сделайте коммит в feature.',h:'git commit -m "правка в feature"',ok:S=>S.br.feature&&!isAnc(S.br.feature,S.br.main)},
{t:'Вернитесь в main и влейте feature.',h:'git switch main<br>git merge feature',ok:S=>S.ev.merged&&S.head.b==='main'&&S.br.feature&&isAnc(S.br.feature,S.br.main)},
{t:'Отправьте main на сервер.',h:'git push',ok:S=>S.ev.pushedMain},
{t:'Нажмите «Коллега пушит в main», сделайте коммит, попробуйте git push — получите отказ. Почините и отправьте.',h:'git commit -m "моя правка"<br>git push  # rejected<br>git pull<br>git push',ok:S=>S.ev.colleague&&S.ev.rejected&&S.ev.pulled&&S.rem.main===S.br.main},
{t:'Rebase: создайте ветку exp с коммитом, затем сделайте коммит в main и перенесите exp поверх main.',h:'git switch -c exp<br>git commit -m "эксперимент"<br>git switch main<br>git commit -m "новое в main"<br>git switch exp<br>git rebase main<br>(включите «показывать недостижимые», чтобы увидеть старые копии)',ok:S=>S.ev.rebased&&S.br.exp&&isAnc(S.br.main,S.br.exp)},
{t:'Cherry-pick: скопируйте коммит из exp в main.',h:'git log  # в ветке exp, узнать хеш<br>git switch main<br>git cherry-pick &lt;хеш&gt;',ok:S=>S.ev.cherry},
{t:'Отмените последний коммит main через reset --hard, затем верните его через reflog.',h:'git switch main<br>git reset --hard HEAD~1<br>git reflog<br>git reset --hard &lt;хеш из reflog&gt;',ok:S=>S.ev.recovered},
{t:'Безопасная отмена: отмените какой-нибудь коммит через revert.',h:'git log<br>git revert &lt;хеш&gt;',ok:S=>S.ev.revert},
{t:'Поставьте тег v1.0 на main и отправьте его на сервер.',h:'git switch main<br>git tag -a v1.0 -m "Релиз"<br>git push origin v1.0',ok:S=>!!S.rtag['v1.0']}];
let S,seq,missDone=new Set(),outLines=[];
function hid(n){return((Math.imul(n*7+3,2654435761)>>>0).toString(16)+'0000000').slice(0,7)}
function mk(p,m,lane,known=true){const id=hid(++seq);S.c[id]={id,p,m,lane,t:S.order.length,known};S.order.push(id);return id}
function sinit(){seq=0;S={c:{},order:[],br:{},head:{b:'main'},prev:null,rem:{},trk:{},tag:{},rtag:{},up:{main:true},lanes:{main:0},next:1,reflog:[],ev:{},col:0};
 const c=mk([],'Начальный коммит',0);S.br.main=c;S.rem.main=c;S.trk['origin/main']=c;S.reflog.unshift({id:c,m:'commit (initial): Начальный коммит'});missDone=new Set();outLines=[]}
const headId=()=>S.head.b?S.br[S.head.b]:S.head.d;
function laneFor(){const k=S.head.b||'__det';if(S.lanes[k]==null)S.lanes[k]=S.next++;return S.lanes[k]}
function anc(id){const set=new Set(),st=[id];while(st.length){const x=st.pop();if(!x||set.has(x))continue;set.add(x);st.push(...S.c[x].p)}return set}
function isAnc(a,b){return!!a&&!!b&&anc(b).has(a)}
function chainLen(id){let n=0;while(id){n++;id=S.c[id].p[0]}return n}
function setTip(id,why){if(S.head.b)S.br[S.head.b]=id;else S.head.d=id;S.reflog.unshift({id,m:why})}
function short(id){return id}
function resolve(ref){
 if(!ref)return null;let m=ref.match(/^HEAD@\{(\d+)\}$/);if(m){const r=S.reflog[+m[1]];return r?r.id:null}
 m=ref.match(/^(.+?)((?:[~^]\d*)+)$/);
 if(m){let id=resolve(m[1]);if(!id)return null;for(const op of m[2].match(/[~^]\d*/g)){const n=op.length>1?+op.slice(1):1;
   if(op[0]==='~'){for(let i=0;i<n;i++){id=S.c[id].p[0];if(!id)return null}}else{id=S.c[id].p[n-1];if(!id)return null}}return id}
 if(ref==='HEAD')return headId();if(S.br[ref])return S.br[ref];if(S.tag[ref])return S.tag[ref];if(S.trk[ref])return S.trk[ref];
 if(/^[0-9a-f]{4,}$/.test(ref)){const hits=S.order.filter(id=>S.c[id].known&&id.startsWith(ref));if(hits.length===1)return hits[0]}
 return null}
function reach(){const set=new Set(),roots=[...Object.values(S.br),...Object.values(S.tag),...Object.values(S.trk),headId()];roots.forEach(r=>r&&anc(r).forEach(x=>set.add(x)));return set}
function out(t,cls=''){outLines.push([t,cls]);if(outLines.length>300)outLines.splice(0,outLines.length-300)}
function refsAt(id){const r=[];for(const[b,v]of Object.entries(S.br))if(v===id)r.push(b);return r}
function decor(id){const r=[];if(!S.head.b&&S.head.d===id)r.push('HEAD');for(const[b,v]of Object.entries(S.br))if(v===id)r.push(S.head.b===b?'HEAD -> '+b:b);
 for(const[b,v]of Object.entries(S.trk))if(v===id)r.push(b);for(const[t,v]of Object.entries(S.tag))if(v===id)r.push('tag: '+t);return r.length?' ('+r.join(', ')+')':''}
function needBranch(){if(!S.head.b){out('fatal: You are not currently on a branch.','err');return false}return true}
function markKnown(id){anc(id).forEach(x=>S.c[x].known=true)}
function doFetch(quiet){let any=false;for(const[b,v]of Object.entries(S.rem)){const k='origin/'+b,old=S.trk[k];if(old!==v){markKnown(v);if(!quiet)out(`   ${old?old+'..'+v:'* [new branch]'}  ${b} -> ${k}`,'dim');S.trk[k]=v;any=true}}
 for(const k of Object.keys(S.trk)){if(!S.rem[k.slice(7)]){delete S.trk[k];if(!quiet)out(` - [deleted]  (none) -> ${k}`,'dim')}}
 if(!quiet&&!any)out('(сервер без изменений)','dim');return any}
function mergeInto(target,label,noff){const cur=headId();
 if(isAnc(target,cur)){out('Already up to date.');return}
 if(isAnc(cur,target)&&!noff){out(`Updating ${cur}..${target}\nFast-forward`,'okk');setTip(target,`merge ${label}: Fast-forward`);S.ev.merged=true;return}
 const id=mk([cur,target],`Merge branch '${label}'`,laneFor());setTip(id,`merge ${label}: Merge made by the 'ort' strategy.`);out(`Merge made by the 'ort' strategy. → ${id}`,'okk');S.ev.merged=true}
function rebaseOnto(onto,label){const cur=headId();
 if(isAnc(onto,cur)){out('Current branch '+S.head.b+' is up to date.');return}
 if(isAnc(cur,onto)){setTip(onto,`rebase (finish): fast-forward to ${label}`);out(`Successfully rebased and updated refs/heads/${S.head.b}.`,'okk');return}
 const keep=anc(onto);const pick=[...anc(cur)].filter(x=>!keep.has(x)&&S.c[x].p.length<2).sort((a,b)=>S.c[a].t-S.c[b].t);
 let base=onto;const lane=laneFor();const map=[];for(const x of pick){base=mk([base],S.c[x].m,lane);map.push(x+' → '+base)}
 setTip(base,`rebase (finish): refs/heads/${S.head.b} onto ${onto}`);out(map.map(s=>'  пересоздан '+s).join('\n'),'dim');out(`Successfully rebased and updated refs/heads/${S.head.b}.`,'okk');S.ev.rebased=true}
function tok(s){const r=[];s.replace(/"([^"]*)"|'([^']*)'|(\S+)/g,(_,a,b,c)=>r.push(a??b??c));return r}
const HELP=`Поддерживаются:
  git commit [-m "..."] [--amend]     git status     git log
  git branch [имя [откуда]] [-d|-D имя]
  git switch [-c] имя | git switch -    git checkout [-b] имя|хеш
  git merge имя [--no-ff]             git rebase имя
  git cherry-pick хеш                 git revert хеш
  git reset [--soft|--mixed|--hard] ссылка
  git reflog     git tag [-a] имя [-m "..."] [ссылка] | git tag -d имя
  git fetch      git pull [--rebase]
  git push [-u] [origin] [ветка|тег] [--force|--force-with-lease|--tags]
  git show [ссылка]   git log --all (все ветки, новые сверху)
  pull здесь по умолчанию сливает (как при pull.rebase=false)
  clear — очистить экран
Ссылки: имя ветки, тег, origin/main, хеш (от 4 символов), HEAD, HEAD~2, main^, HEAD@{3}`;
function run(line){line=line.trim();if(!line)return;out('$ '+line,'cmd');
 if(line==='clear'){outLines=[];return}
 if(line==='help'||line==='git help'){out(HELP,'dim');return}
 const a=tok(line);if(a[0]!=='git'){out(`Команда «${a[0]}» здесь не поддерживается. Начните с git, или наберите help.`,'err');return}
 const cmd=a[1],args=a.slice(2),flags=args.filter(x=>x.startsWith('-')),pos=[];
 for(let i=0;i<args.length;i++){const x=args[i];if(x==='-m'||x==='-am'){i++;continue}if(!x.startsWith('-'))pos.push(x)}
 const mval=()=>{let i=args.indexOf('-m');if(i<0)i=args.indexOf('-am');return i>=0?args[i+1]:null};
 const has=f=>flags.includes(f);
 switch(cmd){
 case 'commit':{
  if(has('--amend')){const c=headId(),o=S.c[c];const id=mk(o.p.slice(),mval()||o.m,laneFor());setTip(id,'commit (amend): '+(mval()||o.m));out(`[${S.head.b||'detached HEAD'} ${id}] ${S.c[id].m}\n(старый коммит ${c} заменён новым)`,'okk');S.ev.amend=true;break}
  const m=mval()||'Правка '+(S.order.length);const id=mk([headId()],m,laneFor());setTip(id,'commit: '+m);out(`[${S.head.b||'detached HEAD'} ${id}] ${m}`,'okk');break}
 case 'status':{
  if(S.head.b){out('On branch '+S.head.b);const u='origin/'+S.head.b;if(S.up[S.head.b]&&S.trk[u]){const L=anc(S.br[S.head.b]),R=anc(S.trk[u]);const ah=[...L].filter(x=>!R.has(x)).length,bh=[...R].filter(x=>!L.has(x)).length;
   if(!ah&&!bh)out(`Your branch is up to date with '${u}'.`);else if(ah&&!bh)out(`Your branch is ahead of '${u}' by ${ah} commit(s).\n  (use "git push" to publish your local commits)`);else if(!ah&&bh)out(`Your branch is behind '${u}' by ${bh} commit(s), and can be fast-forwarded.\n  (use "git pull" to update your local branch)`);else out(`Your branch and '${u}' have diverged,\nand have ${ah} and ${bh} different commits each, respectively.\n  (use "git pull" if you want to integrate the remote branch with yours)`)}
   else out('(у ветки нет upstream — первый push делайте с -u)','dim')}
  else out('HEAD detached at '+S.head.d);
  out('nothing to commit, working tree clean\n(в тренажёре нет файлов — коммит фиксирует абстрактную правку)','dim');break}
 case 'log':{if(has('--all')){const R=reach();const ids=S.order.filter(x=>R.has(x)).sort((a,b)=>S.c[b].t-S.c[a].t).slice(0,20);ids.forEach(x=>out(`${S.c[x].p.length>1?'M ':'* '}${x}${decor(x)} ${S.c[x].m}`,x===headId()?'okk':''));if(R.size>20)out('...','dim');break}
  let id=headId(),n=0;while(id&&n<15){out(`${id}${decor(id)} ${S.c[id].m}`,n?'':'okk');id=S.c[id].p[0];n++}if(id)out('...','dim');break}
 case 'reflog':{S.reflog.slice(0,15).forEach((r,i)=>out(`${r.id} HEAD@{${i}}: ${r.m}`));S.ev.usedReflog=true;break}
 case 'branch':{
  if(has('-d')||has('-D')){const n=pos[0];if(!S.br[n]){out(`error: branch '${n}' not found`,'err');break}if(S.head.b===n){out(`error: cannot delete branch '${n}' used by worktree`,'err');break}
   if(has('-d')&&!isAnc(S.br[n],headId())){out(`error: the branch '${n}' is not fully merged.\nhint: If you are sure you want to delete it, run 'git branch -D ${n}'`,'err');break}
   out(`Deleted branch ${n} (was ${S.br[n]}).`,'okk');delete S.br[n];delete S.up[n];break}
  if(!pos.length){Object.keys(S.br).forEach(b=>out((S.head.b===b?'* ':'  ')+b,S.head.b===b?'okk':''));if(has('-a'))Object.keys(S.trk).forEach(k=>out('  remotes/'+k,'dim'));break}
  const n=pos[0];if(S.br[n]){out(`fatal: a branch named '${n}' already exists`,'err');break}if(!/^[\w.\-\/]+$/.test(n)){out('fatal: недопустимое имя ветки','err');break}
  const st=pos[1]?resolve(pos[1]):headId();if(!st){out(`fatal: not a valid object name: '${pos[1]}'`,'err');break}S.br[n]=st;out(`(создана ветка ${n} на ${st}; вы остались на ${S.head.b||'detached HEAD'})`,'dim');break}
 case 'switch':case 'checkout':{
  const create=has('-c')||has('-b')||has('-C')||has('-B');
  if(create){const n=pos[0];if(!n){out('fatal: укажите имя ветки','err');break}if(S.br[n]){out(`fatal: a branch named '${n}' already exists`,'err');break}
   const st=pos[1]?resolve(pos[1]):headId();if(!st){out('fatal: invalid reference: '+pos[1],'err');break}S.br[n]=st;S.prev=S.head.b;S.head={b:n};S.reflog.unshift({id:st,m:`checkout: moving to ${n}`});out(`Switched to a new branch '${n}'`,'okk');break}
  let n=pos[0];if(n==='-'){n=S.prev;if(!n){out('fatal: нет предыдущей ветки','err');break}}
  if(!n){out('fatal: укажите ветку','err');break}
  if(S.br[n]){if(S.head.b===n){out(`Already on '${n}'`);break}S.prev=S.head.b;S.head={b:n};S.reflog.unshift({id:S.br[n],m:`checkout: moving to ${n}`});out(`Switched to branch '${n}'`,'okk');break}
  if(S.trk['origin/'+n]){S.br[n]=S.trk['origin/'+n];S.up[n]=true;S.prev=S.head.b;S.head={b:n};S.reflog.unshift({id:S.br[n],m:`checkout: moving to ${n}`});out(`branch '${n}' set up to track 'origin/${n}'.\nSwitched to a new branch '${n}'`,'okk');break}
  const id=resolve(n);if(!id){out(`error: pathspec '${n}' did not match any file(s) known to git`,'err');break}
  if(cmd==='switch'&&!has('--detach')){out(`fatal: a branch is expected, got '${n}'\nhint: If you want to detach HEAD at the commit, try again with the --detach option.`,'err');break}
  S.prev=S.head.b;S.head={d:id};S.reflog.unshift({id,m:`checkout: moving to ${n}`});out(`Note: switching to '${n}'.\nYou are in 'detached HEAD' state. Коммиты здесь легко потерять —\nсоздайте ветку: git switch -c <имя>\nHEAD is now at ${id} ${S.c[id].m}`,'err');break}
 case 'merge':{const n=pos[0];const t=resolve(n);if(!t){out(`merge: ${n} - not something we can merge`,'err');break}mergeInto(t,n,has('--no-ff'));break}
 case 'rebase':{if(!needBranch())break;const n=pos[0];const t=resolve(n);if(!t){out(`fatal: invalid upstream '${n}'`,'err');break}rebaseOnto(t,n);break}
 case 'cherry-pick':{const t=resolve(pos[0]);if(!t){out(`fatal: bad revision '${pos[0]}'`,'err');break}if(S.c[t].p.length>1){out(`error: commit ${t} is a merge but no -m option was given.`,'err');break}
  if(isAnc(t,headId())){out('The previous cherry-pick is now empty: этот коммит уже есть в текущей ветке.','err');break}
  const id=mk([headId()],S.c[t].m,laneFor());setTip(id,'cherry-pick: '+S.c[t].m);out(`[${S.head.b||'detached HEAD'} ${id}] ${S.c[t].m}  (копия ${t})`,'okk');S.ev.cherry=true;break}
 case 'revert':{const t=resolve(pos[0]);if(!t){out(`fatal: bad revision '${pos[0]}'`,'err');break}if(S.c[t].p.length>1&&!has('-m')&&!args.includes('-m')){out(`error: commit ${t} is a merge but no -m option was given.`,'err');break}
  if(S.c[t].p.length===0){out('error: начальный коммит в тренажёре не откатывается','err');break}
  const m=`Revert "${S.c[t].m}"`;const id=mk([headId()],m,laneFor());setTip(id,'revert: '+m);out(`[${S.head.b||'detached HEAD'} ${id}] ${m}`,'okk');S.ev.revert=true;break}
 case 'reset':{const mode=has('--hard')?'hard':has('--soft')?'soft':'mixed';const ref=pos[0]||'HEAD';const t=resolve(ref);if(!t){out(`fatal: ambiguous argument '${ref}': unknown revision`,'err');break}
  const from=headId();setTip(t,`reset: moving to ${ref}`);
  if(from!==t&&isAnc(t,from)){S.ev.resetFrom=from}
  if(S.ev.resetFrom&&t===S.ev.resetFrom&&from!==t&&S.ev.usedReflog)S.ev.recovered=true;
  out(mode==='hard'?`HEAD is now at ${t} ${S.c[t].m}`:mode==='soft'?`(указатель перенесён на ${t}; изменения выпавших коммитов остались в индексе)`:`Unstaged changes after reset\n(указатель перенесён на ${t}; изменения остались в рабочей папке)`,'okk');
  if(from!==t&&!isAnc(from,t))out(`(коммит ${from} больше не виден в ветке — но он есть в git reflog)`,'dim');break}
 case 'tag':{
  if(has('-d')){const n=pos[0];if(!S.tag[n]){out(`error: tag '${n}' not found.`,'err');break}out(`Deleted tag '${n}' (was ${S.tag[n]})`,'okk');delete S.tag[n];break}
  if(!pos.length){Object.keys(S.tag).forEach(t=>out(t));if(!Object.keys(S.tag).length)out('(тегов нет)','dim');break}
  const n=pos[0];if(S.tag[n]){out(`fatal: tag '${n}' already exists`,'err');break}const t=pos[1]?resolve(pos[1]):headId();if(!t){out('fatal: Failed to resolve '+pos[1],'err');break}S.tag[n]=t;out(`(тег ${n} поставлен на ${t})`,'okk');break}
 case 'fetch':{out('From origin','dim');doFetch(false);break}
 case 'pull':{if(!needBranch())break;const b=S.head.b;if(!S.rem[b]){out(`There is no tracking information for the current branch.\n(ветки ${b} нет на сервере — сначала git push -u origin ${b})`,'err');break}
  out('From origin','dim');doFetch(false);const t=S.trk['origin/'+b];has('--rebase')?rebaseOnto(t,'origin/'+b):mergeInto(t,'origin/'+b,false);S.ev.pulled=true;break}
 case 'push':{
  const force=has('--force')||has('-f'),lease=has('--force-with-lease'),setup=has('-u')||has('--set-upstream');let p=pos.slice();if(p[0]==='origin')p.shift();
  if(has('--tags')){const ks=Object.keys(S.tag);ks.forEach(k=>{if(S.rtag[k]!==S.tag[k]){S.rtag[k]=S.tag[k];out(` * [new tag]  ${k} -> ${k}`,'okk')}});if(!ks.length)out('Everything up-to-date');break}
  const name=p[0]||S.head.b;if(!name){out('fatal: You are not currently on a branch.','err');break}
  if(S.tag[name]&&!S.br[name]){if(S.rtag[name]===S.tag[name]){out('Everything up-to-date');break}S.rtag[name]=S.tag[name];out(`To origin\n * [new tag]  ${name} -> ${name}`,'okk');break}
  const loc=S.br[name];if(!loc){out(`error: src refspec ${name} does not match any`,'err');break}
  if(!p[0]&&!S.up[name]&&!setup){out(`fatal: The current branch ${name} has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream origin ${name}`,'err');break}
  const rm=S.rem[name],k='origin/'+name;
  const okPush=()=>{S.rem[name]=loc;S.trk[k]=loc;if(setup)S.up[name]=true;if(name==='main'&&chainLen(loc)>=3)S.ev.pushedMain=true};
  if(!rm){okPush();out(`To origin\n * [new branch]  ${name} -> ${name}`+(setup?`\nbranch '${name}' set up to track 'origin/${name}'.`:''),'okk');break}
  if(rm===loc){if(setup)S.up[name]=true;out('Everything up-to-date');break}
  if(isAnc(rm,loc)){okPush();out(`To origin\n   ${rm}..${loc}  ${name} -> ${name}`,'okk');break}
  if(lease&&S.trk[k]!==rm){out(`To origin\n ! [rejected]  ${name} -> ${name} (stale info)\nerror: на сервере есть коммиты, которых вы не видели. --force-with-lease защитил их.`,'err');S.ev.rejected=true;break}
  if(force||lease){const lost=[...anc(rm)].filter(x=>!anc(loc).has(x));okPush();out(`To origin\n + ${rm}...${loc}  ${name} -> ${name} (forced update)`,'okk');if(lost.length)out(`(с сервера пропало коммитов: ${lost.length}. Если они были чужими — это авария!)`,'err');break}
  out(`To origin\n ! [rejected]  ${name} -> ${name} (fetch first)\nerror: failed to push some refs to 'origin'\nhint: Updates were rejected because the remote contains work that you do not\nhint: have locally. Integrate the remote changes (e.g. 'git pull ...')\nhint: before pushing again.`,'err');S.ev.rejected=true;break}
 case 'add':case 'diff':case 'restore':case 'stash':case 'rm':case 'mv':case 'clean':out(`В тренажёре нет файлов, поэтому git ${cmd} здесь не нужен: каждый коммит — абстрактная правка. Потренироваться с файлами можно в виджете трёх зон (модуль «Как git думает») или в упражнении модуля «Последовательности базовых команд».`,'dim');break;
 case 'clone':case 'init':out('Репозиторий в тренажёре уже создан и связан с сервером origin. Начать заново — кнопка «Сбросить всё».','dim');break;
 case 'show':{const t=resolve(pos[0]||'HEAD');if(!t){out(`fatal: bad revision '${pos[0]}'`,'err');break}const c=S.c[t];out(`commit ${t}${decor(t)}\n${c.p.length>1?'Merge: '+c.p.join(' ')+'\n':''}\n    ${c.m}`);break}
 default:out(`git: '${cmd||''}' — эта команда в тренажёре не поддерживается. Наберите help.`,'err')}
}
function colleague(){const p=S.rem.main;if(S.lanes.__col==null)S.lanes.__col=S.next++;const m='Коллега: '+COLMSG[S.col%COLMSG.length];S.col++;const id=mk([p],m,S.lanes.__col,false);S.rem.main=id;S.ev.colleague=true;
 out(`(коллега запушил коммит ${id} «${m.slice(9)}» в main на сервере. У вас его не видно, пока не сделаете git fetch или git pull)`,'dim')}
function drawSvg(){const svg=$('#gsvg'),box=$('#gbox');const showOrph=$('#simOrph').checked;const R=reach();
 const list=S.order.filter(id=>S.c[id].known&&(showOrph||R.has(id)));
 const laneSet=[...new Set(list.map(id=>S.c[id].lane))].sort((a,b)=>a-b);const row=l=>laneSet.indexOf(l);
 const X=id=>44+list.indexOf(id)*62,Y=id=>104+row(S.c[id].lane)*110;
 const W=Math.max(box.clientWidth,X(list[list.length-1])+140),H=Math.max(300,104+laneSet.length*110);
 svg.setAttribute('width',W);svg.setAttribute('height',H);svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 const dark=isDark(),ink=dark?'#f3ece8':'#141110',mut=dark?'#b8aca5':'#5d5753',bg=dark?'#120d0b':'#ffffff';
 let e='',n='',l='';const hid0=headId();
 for(const id of list){const c=S.c[id];c.p.forEach((p,pi)=>{if(!list.includes(p))return;const x1=X(p),y1=Y(p),x2=X(id),y2=Y(id);const col=PAL[row(S.c[id].lane)%PAL.length];
   const d=y1===y2?`M${x1} ${y1}L${x2} ${y2}`:`M${x1} ${y1}C${x1+38} ${y1} ${x2-38} ${y2} ${x2} ${y2}`;
   e+=`<path d="${d}" fill="none" stroke="${R.has(id)?col:mut}" stroke-width="3.5" ${R.has(id)?'':'stroke-dasharray="5 5" opacity=".6"'} ${pi?'opacity=".75"':''}/>`})}
 for(const id of list){const c=S.c[id],x=X(id),y=Y(id),col=PAL[row(c.lane)%PAL.length],live=R.has(id);
  n+=`<g><title>${esc(id+' — '+c.m)}</title>`+(id===hid0?`<circle cx="${x}" cy="${y}" r="17" fill="none" stroke="${ink}" stroke-width="3"/>`:'')+
  `<circle cx="${x}" cy="${y}" r="11" fill="${live?col:bg}" stroke="${live?col:mut}" stroke-width="2.5" ${live?'':'stroke-dasharray="3 3"'}/>`+
  `<text x="${x}" y="${y+30}" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="11" fill="${mut}">${id.slice(0,5)}</text></g>`;
  const labs=[];if(!S.head.b&&S.head.d===id)labs.push(['HEAD','h']);
  for(const[b,v]of Object.entries(S.br))if(v===id)labs.push([S.head.b===b?'HEAD → '+b:b,S.head.b===b?'h':'b']);
  for(const[b,v]of Object.entries(S.trk))if(v===id)labs.push([b,'r']);for(const[t,v]of Object.entries(S.tag))if(v===id)labs.push(['tag: '+t,'t']);
  labs.forEach(([txt,k],i)=>{const w=txt.length*7.2+16,yy=y-24-(i+1)*21;const st=k==='h'?`fill="${ink}"`:k==='b'?`fill="${col}"`:k==='t'?`fill="#c77700"`:`fill="${bg}" stroke="${mut}" stroke-dasharray="3 2"`;
   const tc=k==='r'?mut:(k==='h'?bg:'#fff');l+=`<rect x="${x-w/2}" y="${yy}" width="${w}" height="18" rx="9" ${st}/><text x="${x}" y="${yy+13}" text-anchor="middle" font-family="Golos Text,sans-serif" font-size="12" font-weight="600" fill="${tc}">${esc(txt)}</text>`})}
 svg.innerHTML=e+n+l;box.scrollLeft=box.scrollWidth}
function render(){if(!S)return;drawSvg();
 const o=$('#simOut');o.innerHTML=outLines.map(([t,c])=>`<div class="${c}">${esc(t)}</div>`).join('');o.scrollTop=o.scrollHeight;
 MISS.forEach((m,i)=>{if(!missDone.has(i)){try{if(m.ok(S))missDone.add(i)}catch(e){}}});const cur=MISS.findIndex((m,i)=>!missDone.has(i));
 $('#simMis').innerHTML=MISS.map((m,i)=>`<li class="${missDone.has(i)?'ok':''} ${i===cur?'cur':''}"><div>${m.t}<details><summary>Подсказка</summary><code>${m.h}</code></details></div></li>`).join('')+(cur<0?'<li class="ok"><div><b>Все миссии пройдены!</b> Попробуйте сломать что-нибудь и починить: force push, detached HEAD, удаление невлитой ветки.</div></li>':'')}
window.SIM={render};
const CH=['git status','git log','git commit -m "правка"','git switch -c feature','git switch main','git merge feature','git fetch','git pull','git push','git reflog','help'];
$('#simChips').innerHTML=CH.map(c=>`<button type="button">${esc(c)}</button>`).join('');
$('#simChips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;run(b.textContent);render();hotSave()});
const hist=[];let hi=0;
$('#simForm').addEventListener('submit',e=>{e.preventDefault();const v=$('#simIn').value;if(v.trim()){hist.push(v);hi=hist.length}run(v);$('#simIn').value='';render();hotSave()});
$('#simIn').addEventListener('keydown',e=>{if(e.key==='ArrowUp'&&hi>0){hi--;e.target.value=hist[hi];e.preventDefault()}if(e.key==='ArrowDown'){hi=Math.min(hist.length,hi+1);e.target.value=hist[hi]||'';e.preventDefault()}});
$('#simColleague').onclick=()=>{colleague();render();hotSave()};
$('#simOrph').onchange=()=>render();
$('#simReset').onclick=()=>{sinit();out('Новый репозиторий: один коммит в main, он же на сервере. Наберите help, чтобы увидеть команды.','dim');render();hotSave()};
new ResizeObserver(()=>{if($('#sim').classList.contains('on'))drawSvg()}).observe($('#gbox'));

/* ---------- hot reload state ---------- */
function hotSave(){}
function boot(d){
 if(d&&d.sim){S=d.sim.S;seq=d.sim.seq;missDone=new Set(d.sim.done||[]);outLines=d.sim.out||[]}else{sinit();out('Новый репозиторий: один коммит в main, он же на сервере. Наберите help, чтобы увидеть команды.','dim')}
 if(d&&d.z){Z.files=d.z.files;Z.commits=d.z.commits;Z.term=d.z.term||[]}else zinit();if(!Z.term.length)zlog(null,'<span class="nt">(учебный репозиторий: три файла, один коммит)</span>');
 zdraw();show()}
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({sim:{S,seq,done:[...missDone],out:outLines.slice(-120)},z:{files:Z.files,commits:Z.commits,term:Z.term.slice(-12)}}));
hot?.ready?hot.ready(boot):boot(hot?.data??{});
}

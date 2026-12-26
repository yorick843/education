{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const KEY=document.documentElement.dataset.course;
const store={get(k,d){try{const v=localStorage.getItem(KEY+'.'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(KEY+'.'+k,JSON.stringify(v))}catch(e){}}};
const QUIZ=JSON.parse($('#quiz-data').textContent),GLOSS=JSON.parse($('#gloss-data').textContent);
const plural=(n,a,b,c)=>n%10===1&&n%100!==11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c;

/* ---------- модули, меню, карта ---------- */
const secs=$$('section.mod'),home=secs[0],learn=secs.slice(1),TITLE=Object.fromEntries(secs.map(s=>[s.id,s.dataset.title]));
/* Номер в заголовке тот же, что в меню. У вводного раздела, теста и справочника его нет: это не модули */
const PLAIN=/^(Старт|Итог|Справочник)$/;secs.forEach((s,i)=>{const h=s.querySelector('h2');if(h&&!PLAIN.test(s.dataset.group))h.prepend(i+'. ')});
let group='';$('#nav').innerHTML=secs.map((s,i)=>{const h=s.dataset.group!==group?`<h5>${esc(group=s.dataset.group)}</h5>`:'';return h+`<a href="#${s.id}" data-id="${s.id}"><span class="n">${i}</span>${esc(s.dataset.title)}</a>`}).join('');
/* Время: чтение 160 слов в минуту (спокойное чтение технического текста) × 4 — прочитать, понять, попробовать.
   Для тренажёра, теста и справочника время задаётся вручную в data-min: там объём текста ничего не говорит. */
const mins=s=>{if(s.dataset.min)return s.dataset.min.split('-').map(Number);const c=s.cloneNode(true);$$('.mermaid,.quiz,script,style',c).forEach(x=>x.remove());return[Math.max(5,Math.ceil(c.textContent.split(/\s+/).filter(Boolean).length/160*4/5)*5)]};
const T=new Map(learn.map(s=>[s,mins(s)]));
const fmt=m=>m<60?m+' мин':Math.floor(m/60)+' ч'+(m%60?' '+m%60+' мин':''),fmtR=(a,b)=>!b||a===b?fmt(a):b<60?a+'–'+fmt(b):fmt(a)+' – '+fmt(b);
const sum=l=>l.reduce((r,s)=>{const t=T.get(s);return[r[0]+t[0],r[1]+(t[1]||t[0])]},[0,0]);
if($('#courseMap')){const gs=[...new Set(learn.map(s=>s.dataset.group))];
 $('#courseMap').innerHTML=gs.map(g=>{const l=learn.filter(s=>s.dataset.group===g);return`<div class="mg"><h3>${esc(g)}<span>${l.length} ${plural(l.length,'модуль','модуля','модулей')} · ≈ ${fmtR(...sum(l))}</span></h3><div class="map">${l.map(s=>`<a href="#${s.id}"><b>${esc(s.dataset.title)}</b><span>${esc(s.dataset.desc||'')}</span><em>≈ ${fmtR(...T.get(s))}</em></a>`).join('')}</div></div>`}).join('');
 if($('#mapTotal'))$('#mapTotal').textContent=`Весь курс: ≈ ${fmtR(...sum(learn))} — с учётом того, что прочитанное нужно понять и попробовать.`}

/* ---------- прогресс и переходы ---------- */
const done=new Set(store.get('done',[]));
learn.forEach((s,i)=>{const p=secs[i],n=secs[i+2],r=document.createElement('div');r.className='done-row';r.innerHTML=`<button type="button" data-go="${p.id}">← ${esc(p.dataset.title)}</button><button type="button" class="mk" data-id="${s.id}"></button>`+(n?`<button type="button" class="pri" data-go="${n.id}">Дальше: ${esc(n.dataset.title)} →</button>`:'');s.append(r)});
const paint=()=>{$$('#nav a').forEach(a=>a.classList.toggle('done',done.has(a.dataset.id)));$$('.mk').forEach(b=>b.textContent=done.has(b.dataset.id)?'✓ Модуль пройден':'Отметить модуль пройденным');const n=learn.filter(s=>done.has(s.id)).length;$('#progTxt').textContent=`Пройдено ${n} из ${learn.length}`;$('#progBar').style.width=n/learn.length*100+'%'};
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){location.hash=g.dataset.go;return}const b=e.target.closest('.mk');if(b){const id=b.dataset.id;done.has(id)?done.delete(id):done.add(id);store.set('done',[...done]);paint()}});
paint();

/* ---------- таблицы на телефоне, копирование, фильтр, пошаговые схемы ---------- */
$$('table.stack').forEach(t=>{const h=[...t.rows[0].cells].map(c=>c.textContent);[...t.rows].slice(1).forEach(r=>[...r.cells].forEach((c,i)=>c.dataset.l=h[i]||''))});
$$('pre:not(.mermaid)').forEach(p=>{const b=document.createElement('button');b.type='button';b.className='cp';b.textContent='Копировать';b.onclick=async()=>{const c=p.cloneNode(true);$('.cp',c).remove();try{await navigator.clipboard.writeText(c.textContent.trim());b.textContent='Скопировано'}catch(e){b.textContent='Не удалось'}setTimeout(()=>b.textContent='Копировать',1500)};p.append(b)});
$$('.filt').forEach(f=>f.onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('button',f).forEach(x=>x.classList.toggle('on',x===b));$$('details[data-k]',f.closest('section')).forEach(d=>d.hidden=b.dataset.f!=='all'&&d.dataset.k!==b.dataset.f)});
$$('.stepper').forEach(w=>{const st=$$('.st',w);let i=0;const n=document.createElement('div');n.className='sn';n.innerHTML='<button type="button">← Назад</button><button type="button" class="pri">Дальше →</button><span aria-live="polite"></span>';w.append(n);const[a,b]=$$('button',n);const draw=()=>{st.forEach((s,k)=>s.classList.toggle('on',k===i));a.disabled=!i;b.disabled=i===st.length-1;$('span',n).textContent=`шаг ${i+1} из ${st.length}`};a.onclick=()=>{i--;draw()};b.onclick=()=>{i++;draw()};draw()});

/* ---------- ссылки на соседние курсы ---------- */
/* В HTML стоит полный адрес на сайте. Если рядом лежит вся папка с курсами, ссылка ведёт в неё и работает без сети. */
if(location.pathname.split('/').at(-2)===KEY)$$('a[data-course]').forEach(a=>a.href=a.dataset.course==='.'?'../../index.html':`../${a.dataset.course}/index.html${a.dataset.mod?'#'+a.dataset.mod:''}`);

/* ---------- схемы Mermaid ---------- */
/* Схемы нарисованы заранее: scripts/render-diagrams.py кладёт их в data/diagrams.json, ключ — отпечаток исходника.
   Библиотека Mermaid нужна только для схемы, которой там нет. */
const DIAG=JSON.parse($('#diag-data')?.textContent||'{}'),h32=t=>{let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return(h>>>0).toString(16)};
/* Исходник читается через innerHTML: textContent теряет <br/>, и слова на границе строк склеиваются. */
$$('.mermaid').forEach(el=>{const t=document.createElement('textarea');t.innerHTML=el.innerHTML.replace(/<br\s*\/?>/gi,'&lt;br/&gt;');el.dataset.src=t.value.trim()});
const dark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches};
const css=v=>{const p=document.createElement('i');p.style.color=`var(${v})`;document.body.append(p);const c=getComputedStyle(p).color;p.remove();const m=c.match(/[\d.]+/g).map(Number);return'#'+m.slice(0,3).map(x=>Math.round(x).toString(16).padStart(2,'0')).join('')};
let mOK=false,mSeq=0;
function mInit(){if(!window.mermaid)return;const c=Object.fromEntries(['bg','ink','mut','acc','onacc','soft','line','panel'].map(k=>[k,css('--'+k)]));
 mermaid.initialize({startOnLoad:false,securityLevel:'strict',theme:'base',fontFamily:getComputedStyle(document.body).fontFamily,flowchart:{curve:'basis',htmlLabels:true,padding:12},sequence:{mirrorActors:false},
 themeVariables:{darkMode:dark(),background:c.bg,primaryColor:c.soft,primaryTextColor:c.ink,primaryBorderColor:c.acc,lineColor:c.mut,textColor:c.ink,secondaryColor:c.panel,tertiaryColor:c.panel,edgeLabelBackground:c.bg,clusterBkg:c.panel,clusterBorder:c.line,actorBkg:c.soft,actorBorder:c.acc,actorTextColor:c.ink,signalColor:c.ink,signalTextColor:c.ink,noteBkgColor:c.soft,noteTextColor:c.ink,fontSize:'15px'}});mOK=true}
/* Единая легенда блок-схем: step — действие в инструменте, act — действие человека, q — развилка, fin — результат, bad — тупик. */
const defs=()=>`\n classDef step fill:${css('--acc')},color:${css('--onacc')},stroke:${css('--acc')}\n classDef act fill:${css('--panel')},color:${css('--ink')},stroke:${css('--mut')}\n classDef q fill:${css('--soft')},color:${css('--ink')},stroke:${css('--acc')}\n classDef fin fill:${css('--ok')},color:${css('--bg')},stroke:${css('--ok')}\n classDef bad fill:${css('--bad')},color:${css('--bg')},stroke:${css('--bad')}`;
/* Mermaid даёт наконечникам sequenceDiagram одинаковые id во всех схемах: стрелка берёт первый на странице, а он в скрытом модуле */
function ownIds(svg,id){for(const m of new Set([...svg.matchAll(/<marker[^>]*?\bid="([^"]+)"/g)].map(x=>x[1])))if(!m.startsWith(id))svg=svg.replaceAll(`id="${m}"`,`id="${id}-${m}"`).replaceAll(`url(#${m})`,`url(#${id}-${m})`).replaceAll(`#${id} #${m} `,`#${id} #${id}-${m} `);return svg}
async function drawM(sec){for(const el of $$('.mermaid:not([data-done])',sec)){el.dataset.done=1;const big=()=>{const v=$('svg',el);if(v&&v.viewBox.baseVal.width>620)v.classList.add('big')},own=DIAG[h32(el.dataset.src)];if(own){el.innerHTML=own.replaceAll('MMID','mm'+(++mSeq));big();continue}const raw=()=>{el.textContent=el.dataset.src;el.style.cssText='text-align:left;white-space:pre';el.dataset.fail=1};if(!mOK){raw();continue}
 const src=el.dataset.src+(/^(flowchart|graph)\b/.test(el.dataset.src)?defs():''),id='mm'+(++mSeq);try{el.innerHTML=ownIds((await mermaid.render(id,src)).svg,id);big()}catch(e){raw();console.warn('mermaid',e);document.getElementById('d'+id)?.remove()}}}
function retheme(){mInit();$$('.mermaid[data-done]').filter(el=>!DIAG[h32(el.dataset.src)]).forEach(el=>{delete el.dataset.done;el.textContent=''});const s=$('section.mod.on');s&&drawM(s)}
new MutationObserver(retheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme: dark)').addEventListener('change',retheme);
try{mInit()}catch(e){console.warn(e)}

/* ---------- квизы: верный ответ всегда a[0], показ — вперемешку ---------- */
const mix=n=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* Ответы хранятся вместе с порядком вариантов: тест на 24 вопроса редко проходят за один присест */
const qv=qs=>h32(JSON.stringify(qs));
function drawQuiz(box,fresh){const k=box.dataset.q,qs=QUIZ[k];if(!qs)return;const ex=k==='exam',old=store.get('q.'+k,null),keep=fresh!==1&&old?.v===qv(qs),ord=keep?old.o:qs.map(q=>mix(q.a.length));box.ord=ord;if(!keep&&old)store.set('q.'+k,null);box.innerHTML=`<h3>${ex?'Вопросы':'Проверьте себя'}</h3>`+qs.map((q,i)=>`<div class="qq" data-i="${i}"><p>${i+1}. ${esc(q.q)}</p>${ord[i].map(j=>`<button type="button" data-j="${j}">${esc(q.a[j])}</button>`).join('')}<div class="why">${esc(q.e)}</div></div>`).join('')+'<p class="qscore" aria-live="polite"></p><div class="qbreak"></div><button type="button" class="qreset">Пройти заново</button>';if(keep)for(const[i,j]of old.a){const b=$(`.qq[data-i="${i}"] [data-j="${j}"]`,box);if(b)pick(b)}}
document.addEventListener('click',e=>{const r=e.target.closest('.qreset');if(r){const x=r.closest('.quiz');drawQuiz(x,1);x.scrollIntoView();return}
 const b=e.target.closest('.qq button');if(!b||b.closest('.qq').classList.contains('ans'))return;pick(b);const x=b.closest('.quiz'),k=x.dataset.q,o=store.get('q.'+k,null)||{v:qv(QUIZ[k]),o:x.ord,a:[]};o.a.push([+b.closest('.qq').dataset.i,+b.dataset.j]);store.set('q.'+k,o)});
function pick(b){const box=b.closest('.quiz'),qs=QUIZ[box.dataset.q],qq=b.closest('.qq');if(qq.classList.contains('ans'))return;const ok=b.dataset.j==='0';qq.classList.add('ans');b.classList.add(ok?'y':'n');$('[data-j="0"]',qq).classList.add('y');qq.dataset.ok=+ok;
 const a=$$('.qq.ans',box),g=a.filter(x=>x.dataset.ok==='1').length,sc=$('.qscore',box);if(a.length<qs.length){sc.textContent=`Отвечено ${a.length} из ${qs.length}, верно ${g}`;return}
 const p=g/qs.length;sc.textContent=`Итог: ${g} из ${qs.length}. `+(p>=.9?'Уверенное владение.':p>=.7?'Хорошо. Перечитайте пояснения к ошибкам.':'Стоит вернуться к модулям и пройти ещё раз.');
 if(box.dataset.q==='exam'){const by={};a.forEach(x=>{const m=qs[+x.dataset.i].m;(by[m]=by[m]||[0,0])[1]++;if(x.dataset.ok==='1')by[m][0]++});$('.qbreak',box).innerHTML=`<table><tr><th>Тема</th><th>Верно</th></tr>${Object.entries(by).map(([m,[x,y]])=>`<tr><td><a href="#${m}">${esc(TITLE[m]||m)}</a>${x<y?' — перечитать':''}</td><td>${x} из ${y}</td></tr>`).join('')}</table>`}}
$$('.quiz').forEach(x=>drawQuiz(x));

/* ---------- глоссарий: одни и те же определения в таблице и в подсказках ---------- */
const gk=g=>g.t.replace(/^[^\p{L}]+/u,'').toLowerCase(),GS=[...GLOSS].sort((a,b)=>gk(a).localeCompare(gk(b),KEY&&document.documentElement.lang));
if($('#gloss')){const draw=(q='')=>$('#gloss').innerHTML='<table class="stack"><tr><th>Термин</th><th>Жаргон</th><th>Значение</th></tr>'+GS.filter(g=>(g.t+' '+(g.j||'')+' '+g.d).toLowerCase().includes(q.toLowerCase())).map(g=>`<tr><td data-l=""><b>${esc(g.t)}</b></td><td data-l="Жаргон">${esc(g.j||'—')}</td><td data-l="">${esc(g.d)}</td></tr>`).join('')+'</table>';draw();$('#glq')?.addEventListener('input',e=>draw(e.target.value))}
/* Подчёркивается первое упоминание термина в модуле: пунктир в каждой строке мешает читать. */
/* Рядом с объяснением подсказка лишняя: «Репозиторий (repository) — обычная папка…». Узнаём обычную запись определения:
   термин в начале предложения и тире, термин жирным и двоеточие, «это называется…», пояснение в скобках сразу за термином.
   Объяснено иначе — автор ставит вокруг термина <dfn>. Правило ошиблось — <span data-term>, и подсказка останется. До конца подраздела термин больше не подчёркивается. */
function told(node,x,len){const el=node.parentElement;if(el.closest('dfn'))return true;if(el.closest('[data-term]'))return false;const box=el.closest('p,li,td,dd,div,section'),r=document.createRange();
 r.selectNodeContents(box);r.setEnd(node,x);const pre=r.toString();r.selectNodeContents(box);r.setStart(node,x+len);const post=r.toString().replace(/\s+/g,' ');
 const b=el.closest('b,strong'),tail='^(?: ?\\([^)]{1,90}\\))?',first=/(^|[.!?:;»…])\s*$/.test(pre)||b&&b.textContent.trim().toLowerCase().startsWith(node.nodeValue.slice(x,x+len).toLowerCase());
 if(first&&new RegExp(tail+' ?[—–] [^\\d]').test(post)||first&&b&&new RegExp(tail+':').test(post)||/(называ[а-яё]*|зовут|зов[её]тся) [«"]?$/.test(pre))return true;
 const br=/^ ?\(([^)]+)\)/.exec(post);return!!br&&!/\d|^это /.test(br[1])&&(br[1].match(/[а-яё]{3,}/gi)||[]).length>1}
const SKIP='script,style,pre,code,h1,h2,h3,h4,h5,button,a,svg,summary,th,small,input,textarea,.mermaid,.quiz,.cap,.stepper,.widget,.done-row,.hero,.legend,.tm',RX=GLOSS.map((g,i)=>g.re?{i,r:new RegExp(`(?<![\\p{L}\\p{N}_/.-])(?:${g.re})(?![\\p{L}\\p{N}_])`,g.cs?'gu':'giu')}:null).filter(Boolean);
learn.filter(s=>!('noterms'in s.dataset)).forEach(sec=>{const used=new Set(),near=new Set(),H=$$('h3',sec);let hi=0;const w=document.createTreeWalker(sec,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeValue.trim()&&!n.parentElement.closest(SKIP)?1:2}),ns=[];while(w.nextNode())ns.push(w.currentNode);
 for(let n of ns){while(H[hi]&&H[hi].compareDocumentPosition(n)&4){hi++;near.clear()}for(;;){let b=null;for(const t of RX){if(used.has(t.i)||near.has(t.i))continue;t.r.lastIndex=0;const m=t.r.exec(n.nodeValue);if(m&&(!b||m.index<b.x||m.index===b.x&&m[0].length>b.l))b={x:m.index,l:m[0].length,i:t.i}}if(!b)break;if(told(n,b.x,b.l)){near.add(b.i);n=n.splitText(b.x+b.l);continue}used.add(b.i);const mid=n.splitText(b.x),rest=mid.splitText(b.l),sp=document.createElement('span');sp.className='tm';sp.tabIndex=0;sp.setAttribute('role','button');sp.setAttribute('aria-expanded','false');sp.dataset.g=b.i;sp.textContent=mid.nodeValue;mid.replaceWith(sp);n=rest}}});
const tip=document.createElement('div');tip.id='tip';tip.setAttribute('role','dialog');tip.hidden=true;document.body.append(tip);let cur=null,Z=1;
function closeTip(){if(cur){cur.setAttribute('aria-expanded','false');tip.hidden=true;cur=null}}
function openTip(el){if(cur===el)return closeTip();closeTip();const g=GLOSS[+el.dataset.g];cur=el;el.setAttribute('aria-expanded','true');tip.setAttribute('aria-label',g.t);tip.innerHTML=`<div class="th"><b>${esc(g.t)}</b><button type="button" class="tx" aria-label="Закрыть">×</button></div>${g.j?`<div class="tj">Жаргон: ${esc(g.j)}</div>`:''}<p>${esc(g.d)}</p>`;tip.hidden=false;tip.style.zoom=Z;tip.style.left=tip.style.top='0px';
 const r=el.getBoundingClientRect(),t=tip.getBoundingClientRect(),x=Math.max(8,Math.min(r.left,innerWidth-t.width-8));let y=r.bottom+8;if(y+t.height>innerHeight-8&&r.top-t.height-8>8)y=r.top-t.height-8;tip.style.left=(x+scrollX)/Z+'px';tip.style.top=(y+scrollY)/Z+'px'}
document.addEventListener('click',e=>{const t=e.target.closest('.tm');if(t)return openTip(t);if(e.target.closest('#tip .tx')){const c=cur;closeTip();c?.focus();return}if(!e.target.closest('#tip'))closeTip()});

/* ---------- масштаб всей страницы под шапкой ---------- */
const LV=[.8,.9,1,1.1,1.25,1.4,1.6];let zi=LV.indexOf(store.get('zoom',1));if(zi<0)zi=2;
const fit=()=>document.documentElement.classList.toggle('narrow',innerWidth/Z<=900);
function zoom(i){zi=i;Z=LV[i];[$('.wrap'),$('footer')].forEach(x=>x&&(x.style.zoom=Z));fit();closeTip();$('#zRst').textContent=Math.round(Z*100)+'%';$('#zOut').disabled=!i;$('#zIn').disabled=i===LV.length-1;store.set('zoom',Z)}
$('#zOut').onclick=()=>zoom(zi-1);$('#zIn').onclick=()=>zoom(zi+1);$('#zRst').onclick=()=>zoom(2);addEventListener('resize',()=>{fit();closeTip()});zoom(zi);

/* ---------- маршрутизация и клавиатура ---------- */
function show(){const s=secs.find(x=>x.id===location.hash.slice(1))||home;closeTip();secs.forEach(x=>x.classList.toggle('on',x===s));$$('#nav a').forEach(a=>{const on=a.dataset.id===s.id;a.classList.toggle('on',on);if(on&&document.documentElement.classList.contains('narrow'))$('#nav').scrollLeft=a.offsetLeft-40});scrollTo(0,0);drawM(s);s.dispatchEvent(new CustomEvent('course:show'))}
addEventListener('hashchange',show);
addEventListener('keydown',e=>{const t=e.target;if(e.key==='Escape'&&cur){const c=cur;closeTip();c.focus();return}if(t.classList?.contains('tm')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openTip(t);return}
 if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||t.closest?.('input,textarea,select,[contenteditable],.widget,.scroll'))return;const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,n=d&&secs[secs.findIndex(s=>s.classList.contains('on'))+d];if(n){location.hash=n.id;e.preventDefault()}});
show();
}

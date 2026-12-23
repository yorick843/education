/* Ход в тренажёрах переживает закрытие вкладки.
   Записываем действия человека внутри раздела с data-min и при следующем открытии повторяем их по порядку.
   Чтобы повтор дал тот же результат, случайность внутри раздела берётся из своего генератора с сохранённым зерном.
   Требование к тренажёру: одинаковые действия дают одинаковый экран — без таймеров и текущего времени.
   Не подходит — поставьте разделу data-nokeep и храните ход самостоятельно. */
{
const KEY='keep.'+document.documentElement.dataset.course+'.',MAX=1500,nat=Math.random;
const SKIP='a[href],.done-row,.cp,.tm,.quiz,.kept,[data-nokeep]',zone=e=>{const s=e?.closest?.('section.mod[data-min]');return s&&!('nokeep'in s.dataset)&&!/^(Старт|Итог|Справочник)$/.test(s.dataset.group)?s:null};
const get=k=>{try{return JSON.parse(localStorage.getItem(KEY+k))}catch(e){return null}},put=(k,v)=>{try{v?localStorage.setItem(KEY+k,JSON.stringify(v)):localStorage.removeItem(KEY+k)}catch(e){}};
const S={};let cur=null,play=false;
/* Версия — отпечаток кода тренажёра: после правки курса старая запись могла бы попасть не в те кнопки */
const print_=s=>{let h=2166136261;for(const c of[...s.querySelectorAll('script')].map(x=>x.textContent).join(''))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const st=id=>S[id]??=(()=>{const o=get(id),seed=o?.seed??Math.floor(nat()*2**32);return{seed,r:seed,log:o?.log||[],v:o?.v,ready:!o}})();
Math.random=()=>{const c=document.currentScript,s=c?zone(c):cur;if(!s)return nat();const o=st(s.id);let t=o.r=o.r+0x6D2B79F5|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/2**32};
const path=(e,s)=>{const p=[];for(;e!==s;e=e.parentElement)p.unshift([...e.parentElement.children].indexOf(e));return p.join('.')};
const find=(p,s)=>p===''?s:p.split('.').reduce((e,i)=>e?.children[i],s);
const save=s=>{const o=st(s.id);o.v??=print_(s);put(s.id,o.log.length?{seed:o.seed,v:o.v,log:o.log}:null)};
const rec=e=>{if(play)return;const t=e.target,s=zone(t);cur=s;if(!s||!(e.isTrusted||window.keepAll)||t.closest(SKIP))return;const o=st(s.id);if(!o.ready)return;
 const lab=t.closest('label'),box=/^(checkbox|radio)$/.test(t.type);
 if(e.type==='click'&&lab?.control&&lab.control!==t)return;                       /* за щелчком по подписи браузер сам пришлёт щелчок по полю */
 if(e.type!=='click'&&e.type!=='keydown'&&box)return;
 if(e.type==='click'&&/^(SELECT|OPTION|TEXTAREA)$/.test(t.tagName))return;
 if(e.type==='keydown'&&(e.key.length===1&&e.key!==' '||/^(Shift|Control|Alt|Meta|Tab|CapsLock)$/.test(e.key)))return;
 const x=[e.type[0]+(e.type==='change'?'h':''),path(t,s),t.tagName];if(/^(input|change)$/.test(e.type))x.push(t.value);if(e.type==='keydown')x.push(e.key);
 const l=o.log.at(-1);if(e.type==='input'&&l&&l[0]==='i'&&l[1]===x[1])o.log.pop();
 if(o.log.length<MAX){o.log.push(x);save(s)}};
for(const t of['click','input','change','keydown'])addEventListener(t,rec,true);
const off=(o,k)=>{const f=o[k];o[k]=()=>{};return()=>o[k]=f};
function replay(s){const o=st(s.id);if(o.ready)return;o.ready=true;if(!o.log.length)return;if(o.v!==print_(s)){o.log=[];put(s.id,null);return}
 const back=[off(Element.prototype,'scrollIntoView'),off(HTMLElement.prototype,'focus'),off(window,'scrollTo')];play=true;cur=s;let n=0;
 try{for(const[k,p,tag,v]of o.log){const t=find(p,s);if(!t||t.tagName!==tag)break;
  if(k==='c')t.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));
  else if(k==='k')t.dispatchEvent(new KeyboardEvent('keydown',{key:v,bubbles:true,cancelable:true}));
  else{t.value=v;t.dispatchEvent(new Event(k==='i'?'input':'change',{bubbles:true}))}n++}}
 finally{play=false;cur=null;back.forEach(f=>f());if(n<o.log.length){o.log.length=n;save(s)}}
 if(!n)return;const b=document.createElement('p');b.className='kept';b.innerHTML='<span>Продолжаем с того места, где вы остановились.</span> <button type="button">Начать с чистого листа</button>';b.style.cssText='flex-wrap:wrap;gap:8px 14px;align-items:center;background:var(--soft);border-radius:10px;padding:10px 14px;margin:0 0 16px';
 b.lastElementChild.onclick=()=>{put(s.id,null);location.reload()};
 /* порядковые номера детей входят в запись, поэтому плашка стоит перед разделом, а не внутри */
 s.before(b);const vis=()=>b.style.display=s.classList.contains('on')?'flex':'none';vis();new MutationObserver(vis).observe(s,{attributes:true,attributeFilter:['class']})}
const go=()=>{const s=document.querySelector('section.mod.on');cur=null;if(s&&zone(s))replay(s)};
addEventListener('hashchange',()=>setTimeout(go));document.readyState==='loading'?addEventListener('DOMContentLoaded',()=>setTimeout(go)):setTimeout(go);
}

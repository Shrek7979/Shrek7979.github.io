/* 새 옷(모든 앱 공통, 두 모드 모두): 주제마다 다른 밝은 종이판, 잉크색 글자, 스티커 같은 조각, 완성하면 언덕 위로 도형 친구들.
   앱 코드의 색(어두운 매트 기준)은 그대로 두고, 여기서 화면 색만 밝은 판에 맞게 바꾼다. */
(()=>{
const INK='#2a2150';
/* [판, 바탕, 진한 색] */
const W={sky:['#e4f3ff','#7cc6ff','#0b4f9e'],mint:['#ddf7ea','#6fdcae','#0b6b4a'],lemon:['#fff6d1','#ffd54a','#8a5a00'],peach:['#ffece1','#ffad85','#a33d10'],lilac:['#f0eaff','#b99cff','#4b2ca3'],pink:['#ffe8f1','#ff9dc4','#a81e5c']};
const T={'circle-area':'peach','pythagoras':'sky','pythagoras-2':'lilac','alg-area':'mint','geometry-1':'lemon','geometry-2':'pink','geometry-3':'sky',
'odd-sum':'lemon','tri-sum':'mint','square-sum':'pink','cube-sum':'sky','figurate-1':'lilac','figurate-2':'peach','number':'mint',
'trig':'lilac','trig-2':'peach','trig-3':'mint','limits':'lemon','calculus':'sky','geo-series':'pink','means':'mint','ineq-2':'lemon','linalg-comb':'lilac'};
const app=location.pathname.replace(/\/index\.html$/,'').replace(/\/$/,'').split('/').pop();
const [BD,MID,DEEP]=W[T[app]]||W.sky;
const lum=h=>{const v=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(c=>c<=.03928?c/12.92:((c+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const con=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
/* 같은 색감으로, 밝은 판 위에서 읽힐 만큼만 진하게 */
const deepen=(h,min)=>{let[r,g,b]=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;let H=0,L=(M+m)/2,S=d?d/(1-Math.abs(2*L-1)):0;
  if(d)H=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;S=Math.max(S,.8);
  const hex=l=>{const c=(1-Math.abs(2*l-1))*S,x=c*(1-Math.abs(H%2-1)),k=l-c/2;return'#'+[[c,x,0],[x,c,0],[0,c,x],[0,x,c],[x,0,c],[c,0,x]][Math.floor(H)%6].map(v=>Math.round((v+k)*255).toString(16).padStart(2,'0')).join('')};
  let o=h;for(let l=L;l>.1&&con(o,BD)<min;l-=.01)o=hex(l);return o};
const src=[...document.scripts].map(s=>s.src?'':s.textContent).join('')+document.body.innerHTML+[...document.querySelectorAll('style')].map(s=>s.textContent).join('');
const hexes=[...new Set((src.match(/#[0-9a-fA-F]{6}(?![0-9a-fA-F])/g)||[]))],alphas=new Set((src.match(/#ffffff[0-9a-fA-F]{2}/g)||[]).map(x=>x.slice(7)));
(src.match(/'[0-9a-f]{2}'/g)||[]).forEach(x=>alphas.add(x.slice(1,3)));
const B='svg.bd ',LN=':is(line,polyline,[fill="none"],[fill="transparent"],[fill^="#ffffff"]:not([fill="#ffffff"]),[fill="#fff"][fill-opacity])';
const AMB='#e07b00';/* 노란 선은 밝은 판에서 안 보이므로 귤색으로 */
/* 글자 style 의 색: 글자 크기를 바꾸면 브라우저가 #hex 를 rgb() 로 다시 쓰므로 둘 다 잡는다 */
const full=h=>h.length===4?'#'+[...h.slice(1)].map(x=>x+x).join(''):h;
const SF=h=>`[style*="fill:${h}"],[style*="fill: rgb(${[1,3,5].map(i=>parseInt(full(h).substr(i,2),16)).join(', ')})"]`;
let c='';
/* 검은 그림자 → 옅은 잉크 그림자 */
(src.match(/#000000[0-9a-f]{2}/g)||[]).concat(src.match(/rgba\(0,0,0,[^)]*\)/g)||[]).forEach(h=>{c+=`${B}[fill="${h}"]{fill:${INK};fill-opacity:.2}`});
/* 반투명 흰 선·면 → 반투명 잉크·흰 종이 */
alphas.forEach(a=>{const v=parseInt(a,16)/255;c+=`${B}[stroke="#ffffff${a}"]{stroke:${INK};stroke-opacity:${Math.min(1,v*1.15+.08).toFixed(2)}}${B}[fill="#ffffff${a}"]{fill:${v>.3?INK:'#fff'};fill-opacity:${v>.3?(v*.5).toFixed(2):Math.min(1,.45+v*3).toFixed(2)}}${B}:is(text,tspan)[fill="#ffffff${a}"],${B}circle[fill="#ffffff${a}"]:not([stroke]){fill:${INK}!important;fill-opacity:${Math.max(.3,v).toFixed(2)}!important}.ph [style*="color:#ffffff${a}"]{opacity:${Math.max(.45,v).toFixed(2)}}`});
c+=`${B}:is(${LN},g)[stroke="#fff"],${B}:is(${LN},g)[stroke="#ffffff"]{stroke:${INK}}`;
/* 어두운 구멍·구분선 → 흰 종이 */
['#141e36','#0b1226','#0b1020','#070b16','#1d2c4e','#000','#000000'].forEach(h=>{c+=`${B}:not(text,tspan)[fill="${h}"]{fill:#fff}${B}[stroke="${h}"]{stroke:#fff}`});
/* 체스판 칸·짙은 칩, 점, HTML 수식의 흰 글자 */
['#2a3a62','#2a3a66'].forEach(h=>c+=`${B}[fill="${h}"]{fill:${MID};fill-opacity:.85}`);['#33476f','#3c5590'].forEach(h=>c+=`${B}[fill="${h}"]{fill:${MID};fill-opacity:.4}`);
c+=`${B}[fill="#26365e"]{fill:#fff}${B}circle[fill="#fff"]:not([stroke]){fill:${INK}}.ph [style*="color:#fff"]{color:${INK}!important}`;
/* 옅은 색 선·글자 → 같은 색감으로 진하게 */
hexes.concat('#ffc21a').forEach(h=>{const l=h.toLowerCase(),w=lum(l)>.8&&con(l,'#ffffff')<1.25,dk=lum(l)<.03;
  const y=/^#(ffd84d|ffc21a|ffe680|ffcf3a)$/.test(l);
  if(!w&&!dk)c+=`${B}:is(${LN},g)[stroke="${h}"]{stroke:${y?AMB:deepen(l,2.7)}}`;
  const t=w||dk||y?INK:deepen(l,4.2);
  c+=`${B}:is(text,tspan):is([fill="${h}"],${SF(h)}){fill:${t}!important}.ph [style*="color:${h}"]{color:${t}!important}`});
c+=`${B}:is(${LN},g)[stroke="var(--yel)"]{stroke:${AMB}}${B}:is(text,tspan):is(${SF('#fff')},[fill="#fff"],[style*="fill:#ffffff"],[style*="fill: rgba(255, 255, 255"]):not(.onc){fill:${INK}!important}`;
const url=s=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" ${s}</svg>`)}")`;
/* 도형 친구들 */
const eye=(x,y,r=6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x+.8}" cy="${y-1.4}" r="${r*.55}" fill="${INK}"/>`;
const smile=(x,y,w=6)=>`<path d="M${x-w} ${y}Q${x} ${y+w*1.3} ${x+w} ${y}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
const PAL=[`viewBox="0 0 80 80"><path d="M40 8L74 72H6Z" fill="#f4533c" stroke="#f4533c" stroke-width="8" stroke-linejoin="round"/>${eye(31,48)}${eye(49,48)}${smile(40,58)}`,
`viewBox="0 0 80 80"><rect x="8" y="12" width="62" height="62" rx="7" fill="#2f6df0"/>${eye(29,38)}${eye(49,38)}${smile(39,50)}`,
`viewBox="0 0 80 80"><circle cx="40" cy="42" r="34" fill="#ffc21a"/>${eye(31,38)}${eye(50,38)}${smile(40.5,49,7)}`,
`viewBox="0 0 80 80"><path d="M40 8L72 26V60L40 76L8 60V26Z" fill="#1fb573" stroke="#1fb573" stroke-width="6" stroke-linejoin="round"/>${eye(31,40)}${eye(49,40)}${smile(40,51)}`];
const HAND=`<g class="hnd"><path d="M-6.5 1V34L-13 27.5C-16.5 24-22 28-19 32.500L-7 50C-4 54.500 0 57 5.500 57H15C24 57 30 51 30 42V27C30 21 22 20.500 21 25.500C20.500 20 12.500 19.500 12 24.500C11.500 19.500 5.500 19 5.500 23V1C5.500-6.500-6.500-6.500-6.500 1Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M12.200 25v8M21 26v7" stroke="${INK}" stroke-width="2.500" stroke-linecap="round"/></g>`;
window._pwwLook={INK,BD,MID,DEEP,HAND};
const g=document.createElement('style');g.textContent=`
:root{color-scheme:light!important;--mat:${BD}!important;--mat2:${BD}!important;--ink:${INK}!important;--out:${MID}!important}
body{background:${MID}!important;color:${INK}!important}
.ph{background:${BD}!important}
@media(min-aspect-ratio:10/16){.ph{box-shadow:0 18px 50px ${DEEP}40!important;border-radius:28px 28px 0 0}}
.pww-deco{position:fixed;inset:44px 0 0;pointer-events:none;display:none;background:${url(`viewBox="0 0 300 700"><path d="M-60 700V420L180 700Z" fill="${DEEP}" fill-opacity=".16"/><circle cx="40" cy="150" r="96" fill="#fff" fill-opacity=".38"/><rect x="118" y="300" width="96" height="96" rx="8" transform="rotate(18 166 348)" fill="#fff" fill-opacity=".26"/>`)} left bottom/auto 100% no-repeat,${url(`viewBox="0 0 300 700"><circle cx="270" cy="640" r="170" fill="${DEEP}" fill-opacity=".16"/><path d="M190 60L300 120L196 196Z" fill="#fff" fill-opacity=".38"/><path d="M200 330l46 27v53l-46 27-46-27v-53Z" fill="#fff" fill-opacity=".26"/>`)} right bottom/auto 100% no-repeat}
@media(min-aspect-ratio:11/10){.pww-deco{display:block}}
.feed{position:relative}
${c}
svg.bd path,svg.bd polygon,svg.bd polyline,svg.bd rect{stroke-linejoin:round}
svg.bd text{text-rendering:geometricPrecision}
.lab,.ll,.al,.lb,.vl{fill:${INK};stroke:${BD}!important}
.lb.y{fill:${INK}}
.fx{fill:${INK};stroke:${BD}!important}
.fq,.fl{color:${INK}!important;text-shadow:none!important}
.tl,.big{fill:#fff;fill-opacity:1!important;paint-order:stroke;stroke:${INK}!important;stroke-width:3.5px;stroke-linejoin:round}
${B}text.onb{stroke:${BD}!important;stroke-width:4px}
${B}text.onb:not([style*="fill:"]){fill:${INK}!important}
${B}text.ony{fill:${INK}!important;stroke:none!important}
${B}text.onc.onc{fill:#fff!important;stroke:none!important}
.dk{fill:${INK}}
.pc.drag{will-change:transform}
.fx,.pop{will-change:transform,opacity}
.hint .hnd{animation:pwwHp 2.4s ease-in-out infinite}
@keyframes pwwHp{0%,24%{transform:translateY(7px)}32%,74%{transform:none}84%,100%{transform:translateY(7px)}}
.ix{top:20px!important;left:18px!important;right:78px;gap:5px!important}
.ix i{flex:0 1 26px;width:auto!important;height:9px!important;border-radius:5px!important;background:${DEEP}26!important;transition:background .3s}
.ix i.on{background:${DEEP}!important}
.rs,.rb{background:#fff!important;border:0!important;color:${INK}!important;box-shadow:0 4px 0 ${MID},0 8px 18px ${DEEP}30;transition:transform .15s,box-shadow .15s}
.rs{font-size:0!important}
.rs::before{content:"";width:26px;height:26px;background:${url(`viewBox="0 0 26 26" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8.500A10 10 0 1 1 3.500 15"/><path d="M4 2.500V9h6.500"/>`)} center/contain no-repeat}
.rs:hover,.rb:hover:not(:disabled){transform:translateY(-1px)}
.rs:active,.rb:active:not(:disabled){transform:translateY(4px);box-shadow:0 0 0 ${MID},0 3px 8px ${DEEP}30}
button:focus-visible,a:focus-visible{outline:3px solid ${DEEP}!important;outline-offset:2px}
.cnt{font-size:34px!important;color:${INK}!important}
.nx{background:${INK}!important;color:#fff!important;border:0!important;box-shadow:0 10px 24px ${DEEP}66!important}
.pww-end{position:absolute;left:0;right:0;bottom:0;height:112px;pointer-events:none;overflow:hidden}
.pww-end::before{content:"";position:absolute;inset:auto 0 0;height:74px;background:${url(`viewBox="0 0 400 74" preserveAspectRatio="none"><path d="M0 74V46Q200-34 400 46V74Z" fill="${MID}"/>`)} center/100% 100% no-repeat;transform:translateY(100%);transition:transform .7s cubic-bezier(.16,1,.3,1)}
.pww-end i{position:absolute;bottom:30px;width:58px;height:58px;background:center/contain no-repeat;transform:translateY(120px);transition:transform .75s .35s cubic-bezier(.2,1.25,.4,1)}
.pww-end i:nth-child(1){left:calc(50% - 128px)}.pww-end i:nth-child(2){right:calc(50% - 128px);transition-delay:.5s}
.ph:has(.rb) .pww-end i{display:none}
.pww-end.on::before,.pww-end.on i{transform:none}
@media(prefers-reduced-motion:reduce){.hint .hnd{animation:none}.pww-end::before,.pww-end i{transition:none}}
`;
document.head.append(g);
/* ↺: 다시 풀 때까지 언덕을 내린다 */
document.addEventListener('click',e=>{const r=e.target.closest&&e.target.closest('.rs');if(r)setTimeout(()=>{const h=r.closest('.ph')?.querySelector('.pww-end');if(h)h.classList.remove('on')})});
const dc=document.createElement('div');dc.className='pww-deco';document.body.prepend(dc);
/* 글자 떨림 방지: 전환 중인 조각만 레이어로 올려 비트맵째 움직이고 끝나면 해제 */
document.addEventListener('transitionstart',e=>{const t=e.target;if(t.classList&&t.classList.contains('pc'))t.style.willChange='transform'});
document.addEventListener('transitionend',e=>{const t=e.target;if(t.classList&&t.classList.contains('pc'))t.style.willChange=''});
/* 조각 색: 그라데이션을 단색으로(id 그대로 두어 앱 코드는 손대지 않음) */
const FLAT={gR:'#f4533c',gB:'#2f6df0',gY:'#ffc21a',gO:'#ff8a1f',gG:'#1fb573',gV:'#8a5ce0'};
document.querySelectorAll('linearGradient,radialGradient').forEach(gr=>{
  let c=FLAT[gr.id];const st=[...gr.querySelectorAll('stop')];if(!st.length)return;
  if(!c)c=st[st.length-1].getAttribute('stop-color');st.forEach(s=>s.setAttribute('stop-color',c))});
/* 바탕: 옅은 점 종이 */
const p=document.querySelector('svg.defs #grid');
if(p&&p.getAttribute('width')==='28')p.innerHTML=`<circle cx="14" cy="14" r="1.6" fill="${DEEP}" fill-opacity=".16"/>`;
/* 흰 글자(.tl .big)가 놓인 곳: 판·노랑 위면 잉크, 진한 조각 위면 흰색 */
const rgb=s=>{const m=s.match(/[\d.]+/g);return m&&m.length>=3?m.map(Number):null};
const under=(t,shapes)=>{const r=t.getBoundingClientRect();if(!r.width)return'';const x=r.left+r.width/2,y=r.top+r.height/2;let on='onb';
  for(const s of shapes){if(!(s.el.compareDocumentPosition(t)&4))break;const m=s.el.getScreenCTM();if(!m)continue;const q=new DOMPoint(x,y).matrixTransform(m.inverse());
    try{if(s.el.isPointInFill(q))on=s.on}catch(e){}}return on};
const shapesOf=sv=>[...sv.querySelectorAll('path,rect,circle,polygon,ellipse')].filter(e=>!e.closest('.hint,defs')).map(el=>{const cs=getComputedStyle(el);if(cs.fill==='none')return null;
  const u=cs.fill.match(/#(g[RBYOGV])\b/),a=+cs.fillOpacity*+(el.getAttribute('opacity')??1);if(u)return a<.55?null:{el,on:u[1]==='gY'?'ony':'onc'};
  const v=rgb(cs.fill);if(!v||(v[3]??1)*a<.55)return null;const h='#'+v.slice(0,3).map(k=>Math.round(k).toString(16).padStart(2,'0')).join('');return{el,on:lum(h)>.93?'onb':con(h,'#ffffff')<2.1?'ony':'onc'}}).filter(Boolean);
const tone=(ts,sh)=>ts.map(t=>[t,under(t,sh)]).forEach(([t,k])=>{if(k&&!t.classList.contains(k)){t.classList.remove('onb','ony','onc');t.classList.add(k)}});
/* 글자 키우기: 그림 위 글자를 1.25배(공식 1.17배)로 키우되, 다른 글자와 겹치거나 화면 밖으로 나가면 조금만(1.12배) 또는 원래대로 */
const done=new WeakSet();
const grow=()=>{const svgs=new Set();document.querySelectorAll('svg.bd text').forEach(t=>{if(!done.has(t))svgs.add(t.ownerSVGElement)});
  svgs.forEach(sv=>{if(!sv||!sv.clientWidth)return;const R=sv.getBoundingClientRect();
    const all=[...sv.querySelectorAll('text')].filter(t=>!t.closest('.hint'));const nw=all.filter(t=>!done.has(t));
    if(!nw.length){all.forEach(t=>done.add(t));return}
    const wt=nw.filter(t=>t.matches('.tl,.big,.al,.lb'));if(wt.length){const sh=shapesOf(sv);tone(wt,sh);/* 조각이 자리로 미끄러져 들어온 뒤 한 번 더 */setTimeout(()=>{const l=wt.filter(t=>t.isConnected);if(l.length)tone(l,shapesOf(sv))},480)}
    const base=new Map(nw.map(t=>[t,parseFloat(getComputedStyle(t).fontSize)])),own=new Map(nw.map(t=>[t,[t.style.getPropertyValue('font-size'),t.style.getPropertyPriority('font-size')]]));
    const undo=t=>{const [v,p]=own.get(t);if(v)t.style.setProperty('font-size',v,p);else t.style.removeProperty('font-size')};
    const hit=(t)=>{const r=t.getBoundingClientRect();if(r.width===0)return false;
      if(r.left<R.left+2||r.right>R.right-2)return true;
      for(const u of all){if(u===t||u.contains(t)||t.contains(u))continue;const q=u.getBoundingClientRect();if(!q.width)continue;
        const ox=Math.min(r.right,q.right)-Math.max(r.left,q.left),oy=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);
        if(ox>2&&oy>Math.min(r.height,q.height)*.22)return true}return false};
    const before=new Set(nw.filter(hit));
    for(const k of [1.25,1.12]){
      const todo=nw.filter(t=>!done.has(t)&&!before.has(t));
      todo.forEach(t=>t.style.setProperty('font-size',(base.get(t)*(t.classList.contains('fx')?k-.08:k)).toFixed(1)+'px','important'));
      todo.forEach(t=>{if(hit(t))undo(t);else done.add(t)})}
    all.forEach(t=>done.add(t))})};
/* 손가락 힌트: 동그라미 대신 손 모양 */
const hands=()=>document.querySelectorAll('.hint:not([data-h])').forEach(h=>{h.dataset.h=1;h.innerHTML=HAND});
let ft=0;const sched=()=>{if(!ft)ft=requestAnimationFrame(()=>{ft=0;hands();grow()})};
new MutationObserver(sched).observe(document.body,{childList:true,subtree:true});
document.fonts&&document.fonts.ready.then(sched);
/* 완성(▼ 단추가 켜질 때): 아래에서 언덕이 솟고 도형 친구 둘이 올라온다. ↺ 로 되돌리면 내려간다 */
new MutationObserver(ms=>{for(const m of ms){const b=m.target;if(!b.classList||!b.classList.contains('nx'))continue;
  const ph=b.closest('.ph');if(!ph)continue;const on=b.classList.contains('on');let e=ph.querySelector('.pww-end');
  if(on&&!e){e=document.createElement('div');e.className='pww-end';e.innerHTML='<i></i><i></i>';const n=[...document.querySelectorAll('.ph')].indexOf(ph);
    e.firstChild.style.backgroundImage=url(PAL[n%4]);e.lastChild.style.backgroundImage=url(PAL[(n+1+n%3)%4]);ph.prepend(e);void e.offsetWidth}
  if(e)e.classList.toggle('on',on)}}).observe(document.body,{attributes:true,attributeFilter:['class'],subtree:true});
})();
/* 모든 앱 공통: 맨 위 제목 띠(누르면 첫 화면) + 흐르는 증명(관람 모드).
   흐르는 증명: 주소에 ?play 가 있으면 손가락이 저절로 조작을 재생하고, 공식·색종이를 보여 준 뒤 다음 장, 다음 주제로 넘어간다.
   장마다 재생 대본: 그 장의 svg.bd 에 svg._auto = async A=>{...} (앱 코드 안에서 정의). 없으면 svg._pz(퍼즐 엔진)를 자동으로 푼다. */
(()=>{
const Q=new URLSearchParams(location.search),PLAY=Q.has('play');
const TH=44,L=window._pwwLook;
const I=d=>`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`;
const IC={play:I('<path d="M7 4.5v15l12-7.5z"/>'),pause:I('<path d="M7 5v14M17 5v14" stroke-width="5"/>'),next:I('<path d="M5 5v14l10-7z"/><path d="M19 5v14" stroke-width="3"/>'),hand:'<svg viewBox="-24 -9 58 70" width="20" height="22" aria-hidden="true">'+L.HAND+'</svg>'};
const st=document.createElement('style');st.textContent=`
.feed{height:calc(100% - ${TH}px)!important;margin-top:${TH}px}
.pwt{position:fixed;z-index:70;top:0;left:0;right:0;height:${TH}px;background:${L.MID};display:flex;justify-content:center}
.pwt>div{width:min(100%,56.25vh);min-width:min(100%,320px);display:flex;align-items:center;gap:6px;padding:0 6px 0 12px}
.pwt a{flex:1;min-width:0;color:${L.INK};text-decoration:none;font:400 23px/1 Jua,system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:10px 0}
.pwt a:hover{text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:5px}
.pwt button{flex:none;width:34px;height:34px;border-radius:50%;border:0;background:#fff;color:${L.INK};font:700 14px/1 system-ui,sans-serif;display:grid;place-items:center;cursor:pointer;padding:0}
.pwt button:hover,.pwt button:focus-visible{background:${L.INK};color:#fff}
.pwt button.go{width:auto;padding:0 13px 0 9px;border-radius:17px;font:400 16px/1 Jua,system-ui,sans-serif;grid-auto-flow:column;gap:4px}
@media(max-width:340px){.pwt a{font-size:20px}.pwt button.go{padding:0 9px;font-size:15px}}`;
document.head.append(st);
const feed=document.getElementById('feed'),reels=[...document.querySelectorAll('.reel')];
const cur=()=>Math.round(feed.scrollTop/feed.clientHeight);
const top_=document.createElement('nav');top_.className='pwt';
top_.innerHTML='<div><a href="../index.html" aria-label="첫 화면으로">Proof without Word</a></div>';
const tw=top_.firstChild;document.body.prepend(top_);
if(!PLAY){const b=document.createElement('button');b.className='go';b.innerHTML=IC.play+'흐르는 증명';b.title='흐르는 증명: 저절로 재생';b.setAttribute('aria-label','흐르는 증명으로 보기');
  b.onclick=()=>{location.href=location.pathname+'?play#'+(cur()+1)};tw.append(b);return}
const ORDER=['circle-area','pythagoras','odd-sum','tri-sum','square-sum','cube-sum','figurate-1','figurate-2','geo-series','means','alg-area','trig','geometry-1','geometry-2','geometry-3','pythagoras-2','trig-2','trig-3','limits','calculus','ineq-2','linalg-comb','number'];
const app=location.pathname.replace(/\/index\.html$/,'').replace(/\/$/,'').split('/').pop();
const HOLD=+(Q.get('hold')||3400),SPEED=+(Q.get('speed')||1);
document.documentElement.classList.add('pwa');
/* 합성 포인터는 실제로 눌린 포인터가 아니므로 캡처 API 가 예외를 내지 않게 감싼다(캡처 대상은 기억) */
let capEl=null;const EP=Element.prototype,sc=EP.setPointerCapture,rc=EP.releasePointerCapture,hc=EP.hasPointerCapture;
EP.setPointerCapture=function(id){if(id===77){capEl=this;return}try{return sc.call(this,id)}catch(e){}};
EP.releasePointerCapture=function(id){if(id===77){if(capEl===this)capEl=null;return}try{return rc.call(this,id)}catch(e){}};
EP.hasPointerCapture=function(id){if(id===77)return capEl===this;try{return hc.call(this,id)}catch(e){return false}};

const css=document.createElement('style');css.textContent=`
html.pwa .hint,html.pwa .nx,html.pwa .rs{display:none!important}
.pwa-veil{position:fixed;inset:0;z-index:50;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pwa-f{position:fixed;left:0;top:0;z-index:60;pointer-events:none;width:0;height:0;opacity:0;transition:opacity .25s}
.pwa-f svg{position:absolute;left:-24px;top:-9px;overflow:visible;filter:drop-shadow(0 5px 6px ${L.DEEP}55);transform-origin:24px 9px;transform:translateY(7px);transition:transform .15s}
.pwa-f.dn svg{transform:scale(.9)}
.pwa-pg{position:fixed;z-index:70;left:0;bottom:0;height:6px;width:0;background:${L.INK}}
.pwa-ps{position:fixed;z-index:65;left:50%;top:50%;width:96px;height:96px;margin:-48px;border-radius:50%;background:${L.INK};display:none;place-items:center;color:#fff;pointer-events:none}
.pwa.paused .pwa-ps{display:grid}
`;
document.head.append(css);
const veil=document.createElement('div');veil.className='pwa-veil';
const fg=document.createElement('div');fg.className='pwa-f';fg.innerHTML=`<svg viewBox="-24 -9 58 70" width="58" height="70">${L.HAND}</svg>`;
const pg=document.createElement('div');pg.className='pwa-pg';
const ps=document.createElement('div');ps.className='pwa-ps';ps.innerHTML=IC.pause.replace(/"18"/g,'"44"');
const bar=tw;
bar.insertAdjacentHTML('beforeend','<button data-k="p" aria-label="멈춤" title="멈춤">'+IC.pause+'</button><button data-k="n" aria-label="건너뛰기" title="다음 장">'+IC.next+'</button><button data-k="x" aria-label="손끝 증명으로" title="손끝 증명: 직접 하기">'+IC.hand+'</button>');
document.body.append(veil,fg,pg,ps);

let paused=false,skip=false,gen=0;
const setP=v=>{paused=v;document.documentElement.classList.toggle('paused',v);bar.querySelector('[data-k=p]').innerHTML=v?IC.play:IC.pause};
veil.addEventListener('click',()=>setP(!paused));
bar.addEventListener('click',e=>{const k=e.target.closest('button')?.dataset.k;if(!k)return;e.preventDefault();e.stopPropagation();
  if(k==='p')setP(!paused);
  else if(k==='n'){skip=true;setP(false)}
  else if(k==='x'){const n=cur()+1;location.href=location.pathname+'#'+n}});
document.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();setP(!paused)}},true);

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
class Skip extends Error{}
/* 멈춤이면 기다리고, 건너뛰기면 대본을 끊는다 */
const gate=async g=>{while(paused&&!skip)await sleep(80);if(skip||g!==gen)throw new Skip()};
const ease=t=>t<.5?2*t*t:1-((-2*t+2)**2)/2;

function A_for(i,g){
  const reel=reels[i],ph=reel.querySelector('.ph')||reel,svg=reel.querySelector('svg.bd')||reel.querySelector('svg');
  let px=null,py=null,down=null;
  const R=()=>svg.getBoundingClientRect();
  const hit=(x,y)=>{veil.style.pointerEvents='none';const t=document.elementFromPoint(x,y);veil.style.pointerEvents='';return t||svg};
  const send=(type,x,y,t)=>{const tgt=t||(capEl&&capEl.isConnected?capEl:hit(x,y));
    tgt.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,screenX:x,screenY:y,pointerId:77,pointerType:'mouse',isPrimary:true,button:type==='pointermove'?-1:0,buttons:type==='pointerup'?0:1,pressure:type==='pointerup'?0:.5,view:window}));return tgt};
  const show=(x,y)=>{fg.style.transform=`translate(${x}px,${y}px)`;fg.style.opacity=1;px=x;py=y};
  /* 화면 좌표로 바꾸기: 기본은 svg 안 좌표(px) */
  const P=(p,abs)=>{if(Array.isArray(p))p={x:p[0],y:p[1]};if(abs)return p;const r=R();return{x:r.left+p.x,y:r.top+p.y}};
  const glide=async(to,ms)=>{const from={x:px??to.x,y:py??to.y-40};const t0=performance.now();ms/=SPEED;
    for(;;){await gate(g);const t=Math.min(1,(performance.now()-t0)/ms),e=ease(t),x=from.x+(to.x-from.x)*e,y=from.y+(to.y-from.y)*e;show(x,y);
      if(down)send('pointermove',x,y);if(t>=1)break;await new Promise(requestAnimationFrame)}};
  const A={
    svg,ph,reel,i:i+1,
    sleep:async ms=>{const t0=performance.now();while(performance.now()-t0<ms/SPEED){await gate(g);await sleep(40)}},
    /* 손가락만 옮기기 */
    move:async(p,ms=500,abs)=>glide(P(p,abs),ms),
    /* 누르고 경로를 따라 끌기: pts = [시작, 중간…, 끝] (svg 안 px 좌표 [x,y] 또는 {x,y}) */
    drag:async(pts,ms=1100,o={})=>{pts=pts.map(p=>P(p,o.abs));const a=pts[0];
      if(px===null||Math.hypot(a.x-px,a.y-py)>2)await glide(a,o.reach??420);await gate(g);
      capEl=null;down=send('pointerdown',a.x,a.y);fg.classList.add('dn');await A.sleep(o.press??140);
      let L=0;for(let k=1;k<pts.length;k++)L+=Math.hypot(pts[k].x-pts[k-1].x,pts[k].y-pts[k-1].y);
      for(let k=1;k<pts.length;k++){const l=Math.hypot(pts[k].x-pts[k-1].x,pts[k].y-pts[k-1].y);await glide(pts[k],Math.max(60,ms*l/(L||1)))}
      await A.sleep(o.rest??110);const b=pts[pts.length-1];send('pointerup',b.x,b.y);capEl=null;down=null;fg.classList.remove('dn');await A.sleep(o.after??380)},
    /* 짧게 눌렀다 떼기(+click) */
    tap:async(p,o={})=>{const a=P(p,o.abs);await glide(a,o.reach??420);await gate(g);capEl=null;const t=send('pointerdown',a.x,a.y);fg.classList.add('dn');await A.sleep(120);
      send('pointerup',a.x,a.y);capEl=null;fg.classList.remove('dn');t.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:a.x,clientY:a.y,view:window}));await A.sleep(o.after??380)},
    /* 단추·요소 누르기: 선택자(그 장 안) 또는 요소 */
    press:async(q,o={})=>{const e=typeof q==='string'?ph.querySelector(q):q;if(!e)throw new Error('no '+q);const r=e.getBoundingClientRect();
      const a={x:r.left+r.width/2,y:r.top+r.height/2};await glide(a,o.reach??420);await gate(g);fg.classList.add('dn');await A.sleep(130);fg.classList.remove('dn');
      if(e.click)e.click();else e.dispatchEvent(new MouseEvent('click',{bubbles:true}));await A.sleep(o.after??420)},
    /* 요소의 화면 중심(svg 안 좌표) */
    at:q=>{const e=typeof q==='string'?ph.querySelector(q):q;const r=e.getBoundingClientRect(),s=R();return{x:r.left+r.width/2-s.left,y:r.top+r.height/2-s.top}},
    solved:()=>!!ph.querySelector('.nx.on'),
    until:async(fn,ms=8000)=>{const t0=performance.now();while(!fn()){if(performance.now()-t0>ms)return false;await A.sleep(60)}return true},
    /* 퍼즐 엔진 자동 풀이 */
    puzzle:async(o={})=>{const z=svg._pz;if(!z)throw new Error('no _pz');
      const mean=P=>[P.reduce((s,v)=>s+v[0],0)/P.length,P.reduce((s,v)=>s+v[1],0)/P.length];
      const tr=(p,x,y,rot,sy=1)=>{const m=mean(p.pts),r=rot*Math.PI/180,v=m[1]*sy;return{x:x+m[0]*Math.cos(r)-v*Math.sin(r),y:y+m[0]*Math.sin(r)+v*Math.cos(r)}};
      const order=o.order||z.slots.map((_,k)=>k);
      for(const si of order){const t=z.slots[si];if(t.p>=0)continue;
        const pi=t.ok.find(k=>z.pcs[k].slot<0);if(pi===undefined)continue;const p=z.pcs[pi];
        const g0=z.cenU(p,p.x,p.y,p.rot),c0=tr(p,p.x,p.y,p.rot,p.sy??1),c1=tr(p,t.x,t.y,t.rot,p.sy??1);
        const a=z.V(g0.x,g0.y),A0=z.V(c0.x,c0.y),B0=z.V(c1.x,c1.y),b={x:a.x+B0.x-A0.x,y:a.y+B0.y-A0.y};
        await A.drag([a,{x:(a.x+b.x)/2,y:(a.y+b.y)/2-Math.min(40,Math.hypot(b.x-a.x,b.y-a.y)*.15)},b],o.ms||900);
        await A.sleep(o.gap??260);if(A.solved())break}}
  };
  return A}

async function play(i){
  const g=++gen;skip=false;
  const reel=reels[i],svg=reel.querySelector('svg.bd')||reel.querySelector('svg'),ph=reel.querySelector('.ph')||reel;
  /* 깨끗한 상태로 다시 시작 */
  const rs=ph.querySelector('.rs');if(rs)rs.click();
  await sleep(450);
  const A=A_for(i,g),s=reel.querySelector('svg.bd')||svg;
  try{
    if(typeof s._auto==='function')await s._auto(A);else if(s._pz)await A.puzzle();else console.warn('[pwa] no script for',app,i+1);
    await A.until(A.solved,6000);
  }catch(e){if(!(e instanceof Skip))console.warn('[pwa] script error',app,i+1,e)}
  fg.style.opacity=0;
  if(g!==gen)return;
  const ok=A.solved()&&!skip;window.__pwa_log=(window.__pwa_log||[]);window.__pwa_log.push({i:i+1,ok});
  if(!A.solved()&&window._pw)window._pw.win(i+1);/* 재생 실패 시에도 흐름은 이어 간다 */
  /* 공식 감상 시간 */
  skip=false;const t0=performance.now();let held=0;
  while(held<HOLD/SPEED){if(skip)break;await sleep(50);if(!paused)held+=50;pg.style.width=(100*held/(HOLD/SPEED))+'%'}
  pg.style.width=0;if(g!==gen)return;
  if(i+1<reels.length){window._pw.go(i+1);await waitSettle(i+1);play(i+1)}
  else{const k=ORDER.indexOf(app);location.href=k>=0&&k+1<ORDER.length?`../${ORDER[k+1]}/index.html?play`:'../index.html?mode=play'}
}
const waitSettle=async k=>{const t0=performance.now();while(performance.now()-t0<2500){if(Math.abs(feed.scrollTop-k*feed.clientHeight)<3)break;await sleep(60)}await sleep(250)};
window._pwa={play:i=>play(i),get gen(){return gen},A:i=>A_for(i,gen)};
addEventListener('load',async()=>{await sleep(600);const k=cur();await waitSettle(k);play(k)});
})();

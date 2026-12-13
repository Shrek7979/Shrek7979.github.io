/* 그래픽·가독성 다듬기(모든 앱 공통, 두 모드 모두): 그라데이션 없이 단색 면 + 또렷한 테두리·그림자, 글자 키움, 커팅 매트 격자, 완성 테두리 연출 */
(()=>{
const NS='http://www.w3.org/2000/svg';
const g=document.createElement('style');g.textContent=`
body{background:#05070c!important}
.ph{background:var(--mat,#141e36)!important}
.ph::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:5;border:0 solid #ffc21a;transition:border-width .25s}
.ph.pww-win::after{border-width:6px;animation:pwwRing 1.4s ease-out both}
@keyframes pwwRing{0%,55%{border-color:#ffc21a}100%{border-color:#ffc21a00}}
svg.bd path,svg.bd polygon,svg.bd polyline,svg.bd rect{stroke-linejoin:round}
svg.bd text{text-rendering:geometricPrecision}
.pc.drag{will-change:transform}
.fx,.pop{will-change:transform,opacity}
.hint circle:first-child{transform-box:fill-box;transform-origin:center;animation:pwwHp 2.4s ease-in-out infinite}
@keyframes pwwHp{0%,30%{transform:scale(1)}36%{transform:scale(.8)}46%{transform:scale(1)}}
.ix i{width:26px!important;height:7px!important;transition:background .3s}
.rs,.rb{background:#0b1020!important;border:2.5px solid #ffffff80!important;transition:transform .15s,border-color .2s}
.rs:hover,.rb:hover:not(:disabled){border-color:#ffc21a!important}
.rs:active,.rb:active:not(:disabled){transform:scale(.92)}
.cnt{font-size:34px!important}
.pwt a{font-size:23px}
@media(prefers-reduced-motion:reduce){.ph.pww-win::after{animation:none;border-width:0}.hint circle:first-child{animation:none}}
`;
document.head.append(g);
/* 글자 떨림 방지: 전환 중인 조각만 레이어로 올려 비트맵째 움직이고 끝나면 해제 */
document.addEventListener('transitionstart',e=>{const t=e.target;if(t.classList&&t.classList.contains('pc'))t.style.willChange='transform'});
document.addEventListener('transitionend',e=>{const t=e.target;if(t.classList&&t.classList.contains('pc'))t.style.willChange=''});
/* 조각 색: 그라데이션을 같은 색 단색으로(id 그대로 두어 앱 코드는 손대지 않음) */
const FLAT={gR:'#e8503a',gB:'#2f6fdb',gY:'#ffc21a',gO:'#f07f2a',gG:'#2fb565',gV:'#8a5ce0'};
document.querySelectorAll('linearGradient,radialGradient').forEach(gr=>{
  let c=FLAT[gr.id];const st=[...gr.querySelectorAll('stop')];if(!st.length)return;
  if(!c)c=st[st.length-1].getAttribute('stop-color');st.forEach(s=>s.setAttribute('stop-color',c))});
/* 격자: 작은 칸 + 5칸마다 굵은 선 + 교차 십자(커팅 매트) */
const p=document.querySelector('svg.defs #grid');
if(p&&p.getAttribute('width')==='28'){
  p.setAttribute('width','140');p.setAttribute('height','140');
  let m='';for(let k=28;k<140;k+=28)m+=`M${k} 0V140M0 ${k}H140`;
  p.innerHTML=`<path d="${m}" fill="none" stroke="#ffffff10" stroke-width="1"/><path d="M140 0H0V140" fill="none" stroke="#ffffff22" stroke-width="1"/><path d="M-5 0H5M0 -5V5M135 0H145M140 -5V5M-5 140H5M0 135V145M135 140H145M140 135V145" stroke="#ffffff40" stroke-width="1.2"/>`;
}
/* 글자 키우기: 그림 위 글자를 1.25배(공식 1.17배)로 키우되, 다른 글자와 겹치거나 화면 밖으로 나가면 조금만(1.12배) 또는 원래대로 */
const TXT='text.lab,text.sm,text.tl,text.lb,text.fx,text.lab tspan';
const done=new WeakSet();
const grow=()=>{const svgs=new Set();document.querySelectorAll('svg.bd text').forEach(t=>{if(!done.has(t))svgs.add(t.ownerSVGElement)});
  svgs.forEach(sv=>{if(!sv||!sv.clientWidth)return;const R=sv.getBoundingClientRect();
    const all=[...sv.querySelectorAll('text')].filter(t=>!t.closest('.hint'));const nw=all.filter(t=>!done.has(t));
    if(!nw.length){all.forEach(t=>done.add(t));return}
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
let ft=0;const sched=()=>{if(!ft)ft=requestAnimationFrame(()=>{ft=0;grow()})};
new MutationObserver(sched).observe(document.body,{childList:true,subtree:true});
document.fonts&&document.fonts.ready.then(sched);
/* 완성(▼ 단추가 켜질 때): 매트 테두리가 해바라기색으로 한 번 빛남 */
const seen=new WeakSet();
new MutationObserver(ms=>{for(const m of ms){const b=m.target;
  if(b.classList&&b.classList.contains('nx')&&b.classList.contains('on')&&!seen.has(b)){seen.add(b);
    const ph=b.closest('.ph');if(!ph)continue;ph.classList.remove('pww-win');void ph.offsetWidth;ph.classList.add('pww-win');setTimeout(()=>ph.classList.remove('pww-win'),1500);
    new MutationObserver((_,o)=>{if(!b.classList.contains('on')){seen.delete(b);o.disconnect()}}).observe(b,{attributes:true,attributeFilter:['class']})}}})
.observe(document.body,{attributes:true,attributeFilter:['class'],subtree:true});
})();
/* 모든 앱 공통: 맨 위 제목 띠(누르면 첫 화면) + 흐르는 증명(관람 모드).
   흐르는 증명: 주소에 ?play 가 있으면 손가락이 저절로 조작을 재생하고, 공식·색종이를 보여 준 뒤 다음 장, 다음 주제로 넘어간다.
   장마다 재생 대본: 그 장의 svg.bd 에 svg._auto = async A=>{...} (앱 코드 안에서 정의). 없으면 svg._pz(퍼즐 엔진)를 자동으로 푼다. */
(()=>{
const Q=new URLSearchParams(location.search),PLAY=Q.has('play');
const TH=44;
const st=document.createElement('style');st.textContent=`
.feed{height:calc(100% - ${TH}px)!important;margin-top:${TH}px}
.pwt{position:fixed;z-index:70;top:0;left:0;right:0;height:${TH}px;background:#05070c;border-bottom:1px solid #ffffff14;display:flex;justify-content:center}
.pwt>div{width:min(100%,56.25vh);min-width:min(100%,320px);display:flex;align-items:center;gap:6px;padding:0 6px 0 12px}
.pwt a{flex:1;min-width:0;color:#ffc21a;text-decoration:none;font:400 22px/1 Jua,system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:10px 0}
.pwt a:hover{color:#ffd84d}
.pwt button{flex:none;width:34px;height:34px;border-radius:50%;border:1.5px solid #ffffff30;background:#ffffff10;color:#f2f4f9;font:700 14px/1 system-ui,sans-serif;display:grid;place-items:center;cursor:pointer;padding:0}
.pwt button:hover,.pwt button:focus-visible{background:#ffc21a;color:#141e36;outline:none}
.pwt button.go{width:auto;padding:0 12px;border-radius:17px;font:400 16px/1 Jua,system-ui,sans-serif;color:#ffc21a;border-color:#ffc21a88}
.pwt button.go:hover{color:#141e36}
@media(max-width:340px){.pwt a{font-size:20px}.pwt button.go{padding:0 9px;font-size:15px}}`;
document.head.append(st);
const feed=document.getElementById('feed'),reels=[...document.querySelectorAll('.reel')];
const cur=()=>Math.round(feed.scrollTop/feed.clientHeight);
const top_=document.createElement('nav');top_.className='pwt';
top_.innerHTML='<div><a href="../index.html" aria-label="첫 화면으로">Proof without Word</a></div>';
const tw=top_.firstChild;document.body.prepend(top_);
if(!PLAY){const b=document.createElement('button');b.className='go';b.textContent='▶ 흐르는 증명';b.title='흐르는 증명: 저절로 재생';b.setAttribute('aria-label','흐르는 증명으로 보기');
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
.pwa-f i{position:absolute;left:-23px;top:-23px;width:46px;height:46px;border-radius:50%;background:#ffffff3a;border:2.5px solid #fff;box-shadow:0 4px 14px #0007;transition:transform .15s}
.pwa-f b{position:absolute;left:-7px;top:-7px;width:14px;height:14px;border-radius:50%;background:#fff}
.pwa-f.dn i{transform:scale(.78);background:#ffc21a66}
.pwa-pg{position:fixed;z-index:70;left:0;bottom:0;height:5px;width:0;background:#ffc21a;box-shadow:0 0 10px #ffc21a}
.pwa-ps{position:fixed;z-index:65;left:50%;top:50%;width:96px;height:96px;margin:-48px;border-radius:50%;background:#0b1020cc;border:3px solid #fff;display:none;place-items:center;font:700 38px/1 system-ui;color:#fff;pointer-events:none}
.pwa.paused .pwa-ps{display:grid}
`;
document.head.append(css);
const veil=document.createElement('div');veil.className='pwa-veil';
const fg=document.createElement('div');fg.className='pwa-f';fg.innerHTML='<i></i><b></b>';
const pg=document.createElement('div');pg.className='pwa-pg';
const ps=document.createElement('div');ps.className='pwa-ps';ps.textContent='❚❚';
const bar=tw;
bar.insertAdjacentHTML('beforeend','<button data-k="p" aria-label="멈춤" title="멈춤">❚❚</button><button data-k="n" aria-label="건너뛰기" title="다음 장">⏭</button><button data-k="x" aria-label="손끝 증명으로" title="손끝 증명: 직접 하기">✋</button>');
document.body.append(veil,fg,pg,ps);

let paused=false,skip=false,gen=0;
const setP=v=>{paused=v;document.documentElement.classList.toggle('paused',v);bar.querySelector('[data-k=p]').textContent=v?'▶':'❚❚'};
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

// dots under each swipe strip (phones only, hidden by CSS elsewhere)
document.querySelectorAll('.swipe').forEach(s=>{
  const f=[...s.querySelectorAll('figure')];if(f.length<2)return;
  const d=document.createElement('div');d.className='dots';d.setAttribute('aria-hidden','true');d.innerHTML='<i></i>'.repeat(f.length);s.after(d);
  const mark=()=>{const end=s.scrollLeft+s.clientWidth>=s.scrollWidth-4,x=s.getBoundingClientRect().left;let n=0,m=1e9;
    f.forEach((e,i)=>{const q=Math.abs(e.getBoundingClientRect().left-x-20);if(q<m){m=q;n=i}});if(end&&s.scrollWidth>s.clientWidth+4)n=f.length-1;
    [...d.children].forEach((e,i)=>e.classList.toggle('on',i===n))};
  s.addEventListener('scroll',mark,{passive:true});mark();
});
// ---- tap a picture: full screen, pinch or double-tap to zoom, swipe between the pictures of that group
const ic=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const lb=document.createElement('dialog');lb.className='lb';lb.setAttribute('aria-label','圖片放大檢視');
lb.innerHTML=`<div class="stage"><img alt=""></div><span class="count" aria-live="polite"></span><p class="cap"></p><button class="prev" aria-label="上一張">${ic('M15 5l-7 7 7 7')}</button><button class="nxt" aria-label="下一張">${ic('M9 5l7 7-7 7')}</button><button class="x" aria-label="關閉">${ic('M5 5l14 14M19 5L5 19')}</button>`;
document.body.append(lb);
const $=q=>lb.querySelector(q),pic=$('.stage img'),stage=$('.stage');
let set=[],at=0,k=1,x=0,y=0;
const paint=()=>{pic.style.transform=`translate(${x}px,${y}px) scale(${k})`;lb.classList.toggle('big',k>1.02)};
const glide=on=>pic.style.transition=on&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'transform .2s':'none';
const max=()=>{const f=Math.min(pic.clientWidth/pic.naturalWidth,pic.clientHeight/pic.naturalHeight);return Math.max(3,1.2/f)};
const clamp=()=>{k=Math.min(max(),Math.max(1,k));const f=Math.min(pic.clientWidth/pic.naturalWidth,pic.clientHeight/pic.naturalHeight)*k,
  mx=Math.max(0,(pic.naturalWidth*f-innerWidth)/2),my=Math.max(0,(pic.naturalHeight*f-pic.clientHeight)/2);x=Math.min(mx,Math.max(-mx,x));y=Math.min(my,Math.max(-my,y))};
const zoomAt=(n,cx,cy)=>{const r=stage.getBoundingClientRect(),q=pic.offsetTop+pic.offsetHeight/2,px=cx-r.width/2,py=cy-q;n=Math.min(max(),Math.max(1,n));x=px-(px-x)*n/k;y=py-(py-y)*n/k;k=n};
const show=i=>{at=(i+set.length)%set.length;const im=set[at];k=1;x=y=0;glide(false);pic.src=im.dataset.full||im.src;pic.alt=im.alt;paint();
  const c=im.closest('figure').querySelector('figcaption');$('.cap').textContent=c?c.textContent:'';
  $('.count').textContent=set.length>1?`${at+1} / ${set.length}`:'';$('.prev').hidden=$('.nxt').hidden=set.length<2};
let opener;
const open=b=>{opener=b;const g=b.closest('.set'),im=b.querySelector('img');set=g?[...g.querySelectorAll('.zoom img')].filter(i=>i.offsetParent):[im];
  history.pushState({lb:1},'');lb.showModal();document.documentElement.style.overflow='hidden';show(set.indexOf(im));$('.x').focus({preventScroll:true})};
const close=()=>history.state&&history.state.lb?history.back():lb.close();        // so the phone's Back button closes the picture too
addEventListener('popstate',()=>lb.open&&lb.close());
lb.addEventListener('cancel',e=>{e.preventDefault();close()});
lb.addEventListener('close',()=>{document.documentElement.style.overflow='';
  const s=set[at]&&set[at].closest('.swipe');if(s&&s.scrollWidth>s.clientWidth+4)s.scrollTo({left:s.scrollLeft+set[at].closest('figure').getBoundingClientRect().left-s.getBoundingClientRect().left-parseFloat(getComputedStyle(s).paddingLeft),behavior:'instant'});
  opener&&opener.focus({preventScroll:true})});
$('.x').onclick=close;$('.prev').onclick=()=>show(at-1);$('.nxt').onclick=()=>show(at+1);
lb.addEventListener('keydown',e=>{if(set.length<2)return;if(e.key==='ArrowLeft')show(at-1);if(e.key==='ArrowRight')show(at+1)});
const P=new Map();let s0,tap=0,tx=0,ty=0;
const mid=()=>{const [a,b]=[...P.values()];return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:{x:a.x,y:a.y,d:0}};
const start=()=>{if(P.size)s0={...mid(),k,ox:x,oy:y,n:P.size}};
stage.addEventListener('pointerdown',e=>{stage.setPointerCapture(e.pointerId);if(!P.size)stage.moved=stage.multi=false;P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size>1)stage.multi=true;glide(false);start()});
stage.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});const m=mid();
  if(Math.hypot(m.x-s0.x,m.y-s0.y)>8)stage.moved=true;
  if(P.size>1){k=s0.k;x=s0.ox;y=s0.oy;zoomAt(s0.k*m.d/s0.d,s0.x,s0.y);x+=m.x-s0.x;y+=m.y-s0.y}
  else{x=s0.ox+m.x-s0.x;y=s0.oy+m.y-s0.y;if(k>1)clamp();else if(Math.abs(x)>Math.abs(y))y=0;else x=0}
  paint()});
const end=e=>{if(!P.delete(e.pointerId))return;if(P.size)return start();glide(true);
  if(k<=1.02&&!stage.multi&&stage.moved){if(Math.abs(x)>60&&set.length>1)return show(at+(x<0?1:-1));if(y>90)return close()}
  if(!stage.moved&&!stage.multi){const t=e.timeStamp;if(t-tap<320&&Math.hypot(e.clientX-tx,e.clientY-ty)<40){k>1.02?(k=1,x=y=0):zoomAt(Math.min(max(),2.5),e.clientX,e.clientY);tap=0}else{tap=t;tx=e.clientX;ty=e.clientY}}
  clamp();paint()};
stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
stage.addEventListener('wheel',e=>{e.preventDefault();glide(false);zoomAt(k*(e.deltaY<0?1.2:1/1.2),e.clientX,e.clientY);clamp();paint()},{passive:false});
document.querySelectorAll('article figure img').forEach(i=>{const b=document.createElement('button');b.type='button';b.className='zoom';b.setAttribute('aria-label','放大：'+i.alt);const h=i.closest('picture')||i;h.replaceWith(b);b.append(h);b.insertAdjacentHTML('beforeend',ic('M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7'));b.onclick=()=>open(b)});
// ---- bottom bar on a work page: hides while reading down, returns when scrolling up
const bar=document.querySelector('.bar');
if(bar){let last=scrollY,run=0;const sync=()=>{const d=scrollY-last;run=Math.sign(d)===Math.sign(run)?run+d:d;
  if(scrollY<160||run<-12)bar.classList.add('show');else if(run>24)bar.classList.remove('show');last=scrollY};
  addEventListener('scroll',sync,{passive:true});sync()}
requestAnimationFrame(()=>document.documentElement.classList.add('ready'));
// ---- booth plan: swap the picture for the draggable 3D model on tap
document.querySelectorAll('.open3d').forEach(b=>b.addEventListener('click',()=>{
  const f=b.closest('figure'),i=document.createElement('iframe');
  i.src=b.dataset.src;i.title='Steward AI 展桌 3D 模型，可拖曳旋轉';i.className='m3d-frame';i.loading='lazy';
  (f.querySelector('.zoom')||f.querySelector('img')).replaceWith(i);b.remove();i.focus()}));

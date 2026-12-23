/* Micro-interactions. Loads after app.js */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt)e.textContent=txt;return e};

/* 1 toggle squash: animate only after a real change, not on load */
document.addEventListener('change',e=>{if(e.target.matches('.chk input'))e.target.classList.add('go')});

/* 2 hold to confirm */
function hold(label,done){
  const b=el('button','hold',label);b.type='button';
  let p=0,dir=0,last=0,raf=0,fired=false;
  const step=t=>{const dt=t-last;last=t;
    p=Math.max(0,Math.min(1,p+(dir>0?dt/1200:-dt/450)));
    b.style.setProperty('--p',p);
    if(p>=1&&!fired){fired=true;done();b.textContent='Cleared';dir=-1;setTimeout(()=>b.textContent=label,900)}
    raf=(dir>0&&p<1)||(dir<0&&p>0)?requestAnimationFrame(step):0};
  const go=d=>{if(d>0){if(dir>0)return;fired=false}dir=d;last=performance.now();if(!raf)raf=requestAnimationFrame(step)};
  b.onpointerdown=e=>{if(e.button===0)go(1)};
  ['pointerup','pointerleave','pointercancel','blur'].forEach(n=>b.addEventListener(n,()=>go(-1)));
  b.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)go(1)}};
  b.onkeyup=()=>go(-1);
  b.oncontextmenu=e=>e.preventDefault();
  b.title='Press and hold';return b}
const warm=$('#warm');
if(warm)warm.append(hold('Hold to reset warm-up',()=>{
  for(let i=0;i<$$('#wl input').length;i++){const c=$$('#wl input')[i];if(c.checked){c.checked=false;c.dispatchEvent(new Event('change',{bubbles:true}))}}}));
const x=$('#x');
if(x)x.before(hold('Hold to clear chat',()=>window.mbClearChat&&window.mbClearChat()));

/* 3 magnetic buttons: button leans, label leans further */
if(!calm&&matchMedia('(pointer:fine)').matches)$$('.hero .btn,#met,#play,#mask,#mnext,#cbp,#pgo').forEach(b=>{
  b.classList.add('mag');let dx=0,dy=0;
  const label=()=>{let l=b.querySelector(':scope>span.ml');if(!l){l=el('span','ml');l.append(...b.childNodes);b.append(l)}return l};
  addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();if(!r.width||b.disabled)return;
    const X=e.clientX-(r.left-dx+r.width/2),Y=e.clientY-(r.top-dy+r.height/2),near=Math.abs(X)<r.width/2+14&&Math.abs(Y)<r.height/2+14;
    dx=near?X*.08:0;dy=near?Y*.12:0;
    b.style.translate=`${dx}px ${dy}px`;label().style.translate=`${dx*.5}px ${dy*.5}px`},{passive:true})});

/* 4 pill glide: leading edge first, trailing edge catches up */
function glide(box,sel,isOn){
  if(!box)return;box.classList.add('gbox');if(getComputedStyle(box).position==='static')box.style.position='relative';const pill=el('i','glide');let prev=null;
  const move=()=>{if(!pill.isConnected)box.prepend(pill);const a=[...box.querySelectorAll(sel)].find(isOn);
    if(!a||!a.offsetWidth){pill.style.opacity=0;prev=null;return}
    const n={left:a.offsetLeft,top:a.offsetTop,right:box.clientWidth-a.offsetLeft-a.offsetWidth,bottom:box.clientHeight-a.offsetTop-a.offsetHeight};
    const fast='.22s cubic-bezier(.3,.8,.3,1)',slow='.42s .16s cubic-bezier(.3,.8,.3,1)';
    pill.style.transition=!prev||calm?'none':Object.keys(n).map(k=>`${k} ${n[k]<prev[k]?fast:slow}`).join(',');
    for(const k in n)pill.style[k]=n[k]+'px';
    pill.style.opacity=1;prev=n};
  new MutationObserver(move).observe(box,{subtree:true,childList:true,attributes:true,attributeFilter:['class','aria-pressed']});
  new ResizeObserver(()=>{prev=null;move()}).observe(box);move()}
glide($('.tabs'),'a',a=>a.classList.contains('on'));
['#qsnd','#cbr','#cbq'].forEach(i=>glide($(i),'button',b=>b.getAttribute('aria-pressed')==='true'));
$$('.seg').forEach(s=>glide(s,'.btn',b=>b.getAttribute('aria-pressed')==='true'));

/* 5 skeleton handoff on first view */
if(!calm)['#shopgrid','#cards'].forEach(id=>{const g=$(id);if(!g)return;
  new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting||!g.children.length)return;o.disconnect();
    [...g.children].forEach(c=>{const k=el('span','sk');k.setAttribute('aria-hidden','true');c.classList.add('skhost');c.append(k);
      setTimeout(()=>{k.remove();c.classList.remove('skhost')},2700)})},{rootMargin:'0px 0px -60px'}).observe(g)});

/* 6 button becomes the bar, then turns back */
const play=$('#play');
if(play){
  play.addEventListener('click',()=>play.classList.add('bar-on'));
  document.addEventListener('mb:seq',e=>{if(play.classList.contains('bar-on')){play.style.setProperty('--d',e.detail+'ms');play.classList.add('run')}});
  new MutationObserver(()=>{if(!play.disabled)play.classList.remove('bar-on','run')}).observe(play,{attributes:true,attributeFilter:['disabled']})}

/* 7 origin-aware: menus grow from whatever you clicked */
let from=null;
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(b&&!b.closest('#drawer,#ddl'))from=b.getBoundingClientRect()},true);
['#ddl','#drawer'].forEach(id=>{const m=$(id);if(!m)return;
  new MutationObserver(()=>{if(m.hidden||!from||calm)return;const r=m.getBoundingClientRect();
    m.style.transformOrigin=`${from.left+from.width/2-r.left}px ${from.top+from.height/2-r.top}px`;
    m.animate([{scale:.05,opacity:0},{scale:1,opacity:1}],{duration:450,easing:'cubic-bezier(.2,.9,.3,1.15)'})
  }).observe(m,{attributes:true,attributeFilter:['hidden']})});

/* 8 search expand */
const inp=$('#fqn');
if(inp){
  const wrap=el('div','xs'),btn=el('button');btn.type='button';btn.setAttribute('aria-label','Search for a note');
  btn.innerHTML='<svg width="22" height="22" aria-hidden="true"><use href="#g-search"/></svg>';
  inp.before(wrap);wrap.append(btn,inp);inp.tabIndex=-1;
  const set=o=>{wrap.classList.toggle('open',o);inp.tabIndex=o?0:-1;btn.setAttribute('aria-expanded',o)};
  btn.onclick=()=>{set(true);inp.focus({preventScroll:true});inp.select()};
  wrap.addEventListener('focusout',e=>{if(!wrap.contains(e.relatedTarget)&&!inp.value)set(false)});
  inp.addEventListener('keydown',e=>{if(e.key==='Escape'){inp.blur();if(!inp.value)set(false)}});
  $('#fsearch').addEventListener('click',()=>{if(inp.value)set(true)})}

/* 9 velocity tilt: drag Mel, he swings with your speed */
const mel=$('#mel');
if(mel){
  let s=null,ox=0,oy=0,target=0,raf=0,dragged=false;
  const swing=()=>{av=(av+(target-ang)*.12)*.84;ang+=av;target*=.85;
    mel.style.rotate=ang+'deg';
    raf=s||Math.abs(ang)>.1||Math.abs(av)>.1?requestAnimationFrame(swing):0;if(!raf)mel.style.rotate=''};
  mel.addEventListener('pointerdown',e=>{if(e.button)return;s={x:e.clientX,y:e.clientY,ox,oy,lx:e.clientX,t:e.timeStamp,r:mel.getBoundingClientRect()};dragged=false;mel.setPointerCapture(e.pointerId)});
  mel.addEventListener('pointermove',e=>{if(!s)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;
    if(!dragged&&Math.hypot(dx,dy)<6)return;dragged=true;
    const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
    ox=s.ox+cl(dx,8-s.r.left,innerWidth-8-s.r.right);oy=s.oy+cl(dy,8-s.r.top,innerHeight-8-s.r.bottom);
    mel.style.translate=`${ox}px ${oy}px`;
    if(!calm){target=cl((e.clientX-s.lx)/Math.max(8,e.timeStamp-s.t)*22,-40,40);if(!raf)raf=requestAnimationFrame(swing)}
    s.lx=e.clientX;s.t=e.timeStamp});
  const end=()=>{s=null};mel.addEventListener('pointerup',end);mel.addEventListener('pointercancel',end);
  mel.addEventListener('click',e=>{if(dragged){e.stopImmediatePropagation();e.preventDefault();dragged=false}},true);
  addEventListener('resize',()=>{ox=oy=0;mel.style.translate=''})}

/* 10 sliders: the knob glides after your cursor (smoothly, between values) and stretches with speed */
$$('input[type=range]').forEach(r=>{
  const w=el('span','sq'),k=el('i','knob');r.before(w);w.append(r,k);
  const pos=()=>(r.value-r.min)/(r.max-r.min||1);
  let at=pos(),tgt=at,st=0,sv=0,raf=0,down=false;
  const frame=()=>{const t=down&&raw!=null?raw:pos();tgt=t;
    const prev=at;at+=(tgt-at)*.16;if(Math.abs(tgt-at)<.0003)at=tgt;
    const v=(at-prev)*w.offsetWidth,s=Math.min(1.5,Math.abs(v)/6);
    sv=(sv+(s-st)*.2)*.7;st+=sv;
    w.style.setProperty('--p',at);
    if(!calm)k.style.scale=`${1+st} ${1-st*.3}`;
    raf=down||at!==tgt||Math.abs(sv)+Math.abs(st)>.005?requestAnimationFrame(frame):0;
    if(!raf)k.style.scale=''};
  let raw=null;
  const wake=()=>{if(!raf)raf=requestAnimationFrame(frame)};
  const fromPointer=e=>{const b=r.getBoundingClientRect();raw=Math.max(0,Math.min(1,(e.clientX-b.left-14)/(b.width-28||1)));wake()};
  r.addEventListener('input',wake);r.addEventListener('change',wake);
  r.addEventListener('pointerdown',e=>{down=true;fromPointer(e)});
  addEventListener('pointermove',e=>{if(down)fromPointer(e)});
  ['pointerup','pointercancel'].forEach(n=>addEventListener(n,()=>{if(down){down=false;raw=null;wake()}}));
  w.style.setProperty('--p',at);
  addEventListener('load',()=>{at=tgt=pos();w.style.setProperty('--p',at)})});
})();

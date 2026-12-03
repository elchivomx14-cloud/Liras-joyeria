/* ───────── Lira’s Joyería · página ───────── */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
let ST=JSON.parse($('#st0').textContent),CSRF='',CAN=false,dirt=false;
const DIM=JSON.parse($('#dims').textContent);
const LAB={cadenas:'Cadenas y dijes',zarcillos:'Zarcillos y argollas',anillos:'Anillos',pulseras:'Pulseras',billeteras:'Billeteras',relojes:'Relojes'};
const KEYS=['cadenas','zarcillos','anillos','pulseras','billeteras'];
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const link=t=>`https://wa.me/${ST.cfg.wa}?text=${encodeURIComponent(t)}`;
const thumb=s=>s.startsWith('img/')?'img/t/'+s.slice(4):s;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const FINE=matchMedia('(hover:hover) and (pointer:fine)').matches,COARSE=matchMedia('(pointer:coarse)').matches;
const root=document.documentElement,css=n=>getComputedStyle(root).getPropertyValue(n).trim();
const W3D=root.classList.contains('w3d');
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=t=>{t=clamp(t);return t*t*(3-2*t)};
root.classList.add('js');window._moved=false;

// datos publicados: se esperan un instante; si tardan, la página sale con los de fábrica y se actualiza después
const live=fetch('/api/data',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null);
const first=await Promise.race([live,new Promise(r=>setTimeout(()=>r(undefined),800))]);
if(first&&first.cats)ST=first;
await Promise.race([document.fonts?document.fonts.ready:0,new Promise(r=>setTimeout(r,1200))]);

// textos editables: cada uno lleva su número (data-t) y se guardan por ese número
const TXT=$$('[data-t]'),CP=$$('[data-c]');
const DEF={};TXT.forEach(e=>DEF[e.dataset.t]=e.innerHTML);
function syncCopies(){CP.forEach(e=>{const s=$(`[data-t="${e.dataset.c}"]`);if(s)e.innerHTML=s.innerHTML})}
function applyText(){TXT.forEach(e=>{const v=ST.t[e.dataset.t];if(v!=null)e.innerHTML=v});syncCopies()}
function applyCfg(){$$('[data-wa]').forEach(a=>a.href=link(a.dataset.wa));$$('[data-ig]').forEach(a=>a.href=ST.cfg.ig)}
function worldImgs(){$$('[data-wp]').forEach(im=>{const[k,j]=im.dataset.wp.split(':');if(k==='logo')return;const p=ST.cats[k]&&ST.cats[k][+j];if(p){const s=thumb(p.s);if(im.getAttribute('src')!==s)im.src=s}})}

// aparición con desenfoque al entrar en pantalla
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'}):null;
function reveal(el,d){el.classList.add('rv');el.style.setProperty('--d',d+'ms');if(!io||CAN)el.classList.add('in');else io.observe(el)}

// tarjetas
const all=[],cards=[];
function fx(c,p,j){
  const im=c.querySelector('img'),ph=c.querySelector('.ph');
  const ok=()=>{im.classList.add('ok');if(!DIM[p.s]&&im.naturalWidth)ph.style.aspectRatio=im.naturalWidth+'/'+im.naturalHeight};
  im.addEventListener('error',()=>{if(!im.dataset.f){im.dataset.f=1;im.src=p.s}else ph.classList.add('bad')});
  if(im.complete&&im.naturalWidth)ok();else im.addEventListener('load',ok);
  reveal(c,(j%4)*70);
}
function render(){
  all.length=0;cards.length=0;
  for(const k in ST.cats){
    const box=$('#l-'+k);if(!box)continue;box.innerHTML='';box.dataset.n=ST.cats[k].length;
    ST.cats[k].forEach((p,j)=>{
      const id=all.push(p)-1,c=document.createElement('article');c.className='card cd';
      c.innerHTML=cardHTML(p,id,{dim:DIM,esc,thumb,link,can:CAN,k,j});
      cards[id]=c;fx(c,p,j);box.appendChild(c);
    });
  }
}
function paint(){applyText();applyCfg();render();worldImgs()}

/* ───────── motor de resortes ───────── */
class Sp{constructor(x=0,k=170,c=22,e=.01){this.x=this.t=x;this.v=0;this.k=k;this.c=c;this.e=e}
  go(t){this.t=t}set(x){this.x=this.t=x;this.v=0}
  step(dt){let n=Math.max(1,Math.ceil(dt/.0083)),h=dt/n;for(;n--;){this.v+=(this.k*(this.t-this.x)-this.c*this.v)*h;this.x+=this.v*h}return this.x}
  get on(){return Math.abs(this.v)>this.e*4||Math.abs(this.t-this.x)>this.e}}
const proj=(v,r=.998)=>v/1000*r/(1-r),rb=(o,d=120,c=.55)=>o*d*c/(d+c*Math.abs(o));
const FR=[];let lastT=0;
function loop(t){const dt=Math.min(.05,(t-lastT)/1000||.016);lastT=t;for(let i=0;i<FR.length;i++)FR[i](dt,t);requestAnimationFrame(loop)}
requestAnimationFrame(t=>{lastT=t;loop(t)});
let VW=innerWidth,VH=innerHeight;
const maxY=()=>root.scrollHeight-innerHeight;

/* ───────── desplazamiento suave (rueda del ratón) ───────── */
const LERP=FINE&&!still;let sy=scrollY,ty=scrollY;
function goY(y,instant){y=clamp(y,0,maxY());if(LERP&&!instant)ty=y;else{scrollTo({top:y,behavior:instant||still?'instant':'smooth'});sy=ty=y}}
if(LERP){
  root.classList.add('lenis');
  addEventListener('wheel',e=>{
    if(e.ctrlKey||e.defaultPrevented||document.body.classList.contains('lock'))return;
    if(e.target.closest&&e.target.closest('.lb,.dlg,.mnav,.adm'))return;
    if(Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    e.preventDefault();ty=clamp(ty+e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?innerHeight:1),0,maxY());
  },{passive:false});
  addEventListener('scroll',()=>{if(ty===sy&&Math.abs(scrollY-sy)>3){sy=ty=scrollY}},{passive:true});
  // si la persona usa el teclado o arrastra la barra mientras el scroll aún se desliza, manda lo que ella hace
  addEventListener('keydown',e=>{if(ty!==sy&&['PageDown','PageUp','Home','End',' ','ArrowDown','ArrowUp'].includes(e.key))sy=ty=scrollY},true);
  addEventListener('pointerdown',e=>{if(e.target===root)sy=ty=scrollY},true);
  FR.push(dt=>{if(ty===sy)return;sy+=(ty-sy)*(1-Math.exp(-dt*5.1));if(Math.abs(ty-sy)<.4)sy=ty;scrollTo(0,sy)});
}
function scrollToEl(el){
  const pt=parseFloat(getComputedStyle(el).paddingTop)||0,off=parseFloat(getComputedStyle(root).scrollPaddingTop)||0;
  goY(el.getBoundingClientRect().top+scrollY+Math.max(0,pt-24)-off);
}
function goHash(h){
  const id=h.slice(1);if(!id)return false;
  const k=KEYS.indexOf(id);
  if(k>=0){pick(k,true);scrollToEl($('#coleccion'));return true}
  if(id==='inicio'){goY(0);return true}
  const el=document.getElementById(id);if(!el)return false;
  scrollToEl(el);return true;
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
  const h=a.getAttribute('href');if(h==='#'||h==='#admin')return;
  if(goHash(h))e.preventDefault();
});

/* ───────── el mundo 3D: la cámara avanza con el scroll ───────── */
const world=$('#inicio'),stage=$('#stage'),scene=$('#scene'),hero=$('#hero'),bgl=$('#bgl'),flr=$('#flr'),wprog=$('#wprog');
let OB=[],wTop=0,wH=1;
function measure(){VW=innerWidth;VH=innerHeight;wTop=world.getBoundingClientRect().top+scrollY;wH=Math.max(1,world.offsetHeight-stage.offsetHeight)}
if(W3D){
  const rnd=(a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(7);
  OB=$$('.o',scene).map(el=>({el,x:+el.dataset.x||0,y:+el.dataset.y||0,z:+el.dataset.z||0,ry:+el.dataset.ry||0,rz:+el.dataset.rz||0,sp:+el.dataset.spin||0,fo:el.dataset.fo!=='0',vis:false,op:-1,dot:false}));
  const fr=document.createDocumentFragment(),N=COARSE?34:70;
  for(let i=0;i<N;i++){const d=document.createElement('i'),s=2+rnd()*4;d.className='o dot'+(i%3?'':' e');d.style.width=d.style.height=s.toFixed(1)+'px';d.setAttribute('aria-hidden','true');fr.appendChild(d);
    OB.push({el:d,x:(rnd()-.5)*2.2,y:(rnd()-.5)*1.5,z:-4300+rnd()*4500,ry:0,rz:0,sp:0,fo:true,vis:false,op:-1,dot:true})}
  scene.appendChild(fr);
  measure();
  const P=new Sp(0,64,16,.0003),MX=new Sp(0,50,13,.002),MY=new Sp(0,50,13,.002);let lp=-1,lmx=9,lmy=9;P.set(clamp((scrollY-wTop)/wH));
  if(FINE)addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){MX.go((e.clientX/VW-.5)*2);MY.go((e.clientY/VH-.5)*2)}},{passive:true});
  FR.push(dt=>{
    P.go(clamp((scrollY-wTop)/wH));P.step(dt);MX.step(dt);MY.step(dt);
    const p=P.x,mx=MX.x,my=MY.x;
    if(Math.abs(p-lp)<1e-5&&Math.abs(mx-lmx)<2e-4&&Math.abs(my-lmy)<2e-4)return;
    lp=p;lmx=mx;lmy=my;
    const cam=p*3400,ho=1-clamp((p-.012)/.09);
    hero.style.opacity=ho.toFixed(3);hero.style.visibility=ho<.01?'hidden':'visible';
    hero.style.transform=ho<1?`translate3d(0,${(-p*32).toFixed(2)}vh,0) scale(${(1+p*3).toFixed(3)})`:'';
    hero.style.filter=ho<1?`blur(${((1-ho)*12).toFixed(1)}px)`:'';
    scene.style.transform=FINE?`rotateX(${(-my*2).toFixed(2)}deg) rotateY(${(mx*2.6).toFixed(2)}deg)`:'';
    bgl.style.setProperty('--p',p.toFixed(4));bgl.style.setProperty('--px',mx.toFixed(3));
    flr.style.setProperty('--fl',((cam*.45)%72).toFixed(1)+'px');wprog.style.setProperty('--p',p.toFixed(4));
    for(let i=0;i<OB.length;i++){
      const o=OB[i],zr=o.z+cam;let a=0;
      if(zr>-1000&&zr<700){a=sm((zr+1000)/550);if(o.fo)a*=1-sm((zr-150)/450);else if(zr>=700)a=0}
      if(a<.004){if(o.vis){o.el.style.visibility='hidden';o.el.style.opacity='0';o.vis=false;o.op=0}continue}
      if(!o.vis){o.el.style.visibility='visible';o.vis=true}
      let t=`translate3d(${(o.x*VW).toFixed(1)}px,${(o.y*VH).toFixed(1)}px,${zr.toFixed(1)}px) translate(-50%,-50%)`;
      if(o.rz)t+=` rotateZ(${o.rz}deg)`;
      if(o.ry)t+=` rotateY(${(o.ry*clamp((-zr+300)/1000,0,1.2)).toFixed(2)}deg)`;
      if(o.sp)t+=` rotateY(${(o.sp*p).toFixed(1)}deg)`;
      o.el.style.transform=t;
      if(Math.abs(a-o.op)>.004){o.el.style.opacity=a.toFixed(3);o.op=a}
    }
  });
}

/* ───────── tarjetas: inclinación con resortes y brillo que sigue al cursor ───────── */
const TL=new WeakMap(),act=new Set();
const tilt=c=>{let s=TL.get(c);if(!s){s={rx:new Sp(0,210,19,.01),ry:new Sp(0,210,19,.01),sc:new Sp(1,300,22,.0006),h:false,w:''};TL.set(c,s)}return s};
function wake(c){act.add(c);c.style.willChange='transform'}
if(!still){
  let hov=null;
  const off=c=>{const s=tilt(c);s.h=false;s.rx.go(0);s.ry.go(0);c.style.setProperty('--gl',0)};
  if(FINE)addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    const c=e.target.closest?e.target.closest('.cd'):null;
    if(c!==hov){if(hov)off(hov);hov=c}
    if(!c)return;
    const s=tilt(c),r=c.getBoundingClientRect(),m=r.width>520?3.2:7;
    s.h=true;wake(c);c.style.setProperty('--gl',1);
    s.ry.go(((e.clientX-r.left)/r.width-.5)*2*m);s.rx.go(-((e.clientY-r.top)/r.height-.5)*2*m);
    c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');
  },{passive:true});
  let pr=null;
  addEventListener('pointerdown',e=>{const c=e.target.closest?e.target.closest('.cd'):null;if(!c)return;pr=c;tilt(c).sc.go(.985);wake(c)},{passive:true});
  const rel=()=>{if(pr){tilt(pr).sc.go(1);pr=null}};
  addEventListener('pointerup',rel);addEventListener('pointercancel',rel);
  document.addEventListener('pointerleave',()=>{if(hov){off(hov);hov=null}});
  FR.push(dt=>{
    if(!act.size)return;
    for(const c of act){
      const s=tilt(c),rx=s.rx.step(dt),ry=s.ry.step(dt),sc=s.sc.step(dt);
      const idle=Math.abs(rx)<.01&&Math.abs(ry)<.01&&Math.abs(sc-1)<.0008;
      const t=idle?'':`perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      if(t!==s.w){c.style.transform=t;s.w=t}
      if(idle&&!s.h&&!s.rx.on&&!s.ry.on&&!s.sc.on){act.delete(c);c.style.willChange=''}
    }
  });
}

/* ───────── botones con imán ───────── */
const MG=$$('.mag').map(el=>({el,x:new Sp(0,190,16,.03),y:new Sp(0,190,16,.03),w:''}));
if(FINE&&!still){
  addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    for(const m of MG){
      const r=m.el.getBoundingClientRect();
      if(r.bottom<-100||r.top>innerHeight+100){m.x.go(0);m.y.go(0);continue}
      const dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),rad=Math.max(r.width,r.height)*.5+54;
      if(Math.hypot(dx,dy)<rad){m.x.go(dx*.3);m.y.go(dy*.38)}else{m.x.go(0);m.y.go(0)}
    }
  },{passive:true});
  FR.push(dt=>{
    for(const m of MG){
      if(!m.x.on&&!m.y.on&&m.w==='')continue;
      const x=m.x.step(dt),y=m.y.step(dt),t=Math.abs(x)<.05&&Math.abs(y)<.05&&!m.x.on&&!m.y.on?'':`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      if(t!==m.w){m.el.style.transform=t;m.w=t}
    }
  });
}

/* ───────── selector de categorías: la píldora se desliza y se puede arrastrar ───────── */
const seg=$('#seg'),pill=$('#pill'),tabs=$$('#seg button'),panels=KEYS.map(k=>$('#p-'+k));
let sel=0,drag=null;const PX=new Sp(0,270,27,.05),PW=new Sp(80,270,27,.05);
const geo=i=>({x:tabs[i].offsetLeft,w:tabs[i].offsetWidth});
const paintPill=()=>{pill.style.transform=`translate3d(${PX.x.toFixed(2)}px,0,0)`;pill.style.width=PW.x.toFixed(2)+'px'};
const setCur=i=>tabs.forEach((b,j)=>b.classList.toggle('cur',j===i));
function place(i,instant){const g=geo(i);PX.go(g.x);PW.go(g.w);if(instant){PX.set(g.x);PW.set(g.w);paintPill()}seg.style.touchAction=seg.scrollWidth>seg.clientWidth+1?'auto':'pan-y'}
function rerv(panel){
  const els=$$('.rv',panel);els.forEach((e,j)=>{e.classList.remove('in');e.style.setProperty('--d',Math.min(j,11)*55+'ms')});
  void panel.offsetWidth;els.forEach(e=>{if(!io||CAN)e.classList.add('in');else io.observe(e)});
}
function pick(i,instant){
  if(i<0||i>=KEYS.length)return;
  const changed=i!==sel;sel=i;
  tabs.forEach((b,j)=>{b.setAttribute('aria-selected',j===i);b.tabIndex=j===i?0:-1});
  setCur(i);place(i,instant);
  panels.forEach((p,j)=>p.classList.toggle('on',j===i));
  if(changed)rerv(panels[i]);
  const b=tabs[i];if(seg.scrollWidth>seg.clientWidth+1)seg.scrollTo({left:b.offsetLeft-(seg.clientWidth-b.offsetWidth)/2,behavior:instant||still?'auto':'smooth'});
}
tabs.forEach((b,i)=>b.addEventListener('click',()=>pick(i)));
seg.addEventListener('keydown',e=>{
  const n=e.key==='ArrowRight'?sel+1:e.key==='ArrowLeft'?sel-1:e.key==='Home'?0:e.key==='End'?KEYS.length-1:-1;
  if(n<0||n>=KEYS.length)return;e.preventDefault();pick(n);tabs[n].focus();
});
FR.push(dt=>{if(PX.on||PW.on){PX.step(dt);PW.step(dt);paintPill()}});
seg.addEventListener('pointerdown',e=>{
  if(e.button||(e.pointerType==='touch'&&seg.scrollWidth>seg.clientWidth+1))return;
  const r=pill.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right)return;
  drag={id:e.pointerId,sx:e.clientX,ox:PX.x,moved:false,h:[]};
});
seg.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.sx;
  if(!drag.moved){if(Math.abs(dx)<5)return;drag.moved=true;seg.setPointerCapture(e.pointerId)}
  const lo=geo(0).x,gl=geo(tabs.length-1),hi=gl.x+gl.w-PW.x;let x=drag.ox+dx;
  x=x<lo?lo-rb(lo-x):x>hi?hi+rb(x-hi):x;PX.set(x);
  drag.h.push([performance.now(),e.clientX]);if(drag.h.length>5)drag.h.shift();
  const c=x+PW.x/2;let best=0,bd=1e9;tabs.forEach((b,j)=>{const d=Math.abs(b.offsetLeft+b.offsetWidth/2-c);if(d<bd){bd=d;best=j}});
  setCur(best);PW.go(geo(best).w);paintPill();
});
function endDrag(e){
  if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.moved)return;
  const h=d.h;let v=0;if(h.length>1){const a=h[0],b=h[h.length-1];v=(b[1]-a[1])/Math.max(1,b[0]-a[0])*1000}
  const c=PX.x+PW.x/2+proj(v);let best=0,bd=1e9;tabs.forEach((b,j)=>{const dd=Math.abs(b.offsetLeft+b.offsetWidth/2-c);if(dd<bd){bd=dd;best=j}});
  PX.v=v;pick(best);
}
seg.addEventListener('pointerup',endDrag);seg.addEventListener('pointercancel',endDrag);
pick(0,true);

/* ───────── cabecera, menú móvil, sección activa ───────── */
const bg=$('#bg'),mn=$('#mn'),fl=$('#fl'),ftr=$('.ft');
const navl=$$('.nav nav a'),mnl=()=>$$('#mn a:not(.btn)');
mn.innerHTML=navl.map((a,i)=>`<a href="${a.getAttribute('href')}" style="--i:${i}">${a.textContent}</a>`).join('')+`<a class="btn" data-wa="Hola Lira’s Joyería, quiero información." href="#" target="_blank" rel="noopener" style="--i:${navl.length}">Escribir por WhatsApp</a>`;
const mset=o=>{mn.classList.toggle('open',o);mn.setAttribute('aria-hidden',!o);bg.classList.toggle('x',o);bg.setAttribute('aria-expanded',o);bg.setAttribute('aria-label',o?'Cerrar menú':'Abrir menú');document.body.classList.toggle('lock',o)};
bg.onclick=()=>mset(!mn.classList.contains('open'));
mn.addEventListener('click',e=>{if(e.target.closest('a'))mset(false)});
addEventListener('keydown',e=>{if(e.key=='Escape'&&mn.classList.contains('open'))mset(false)});
const setAct=(h,on)=>{navl.forEach(a=>{if(a.getAttribute('href')==h)a.classList.toggle('act',on)});mnl().forEach(a=>{if(a.getAttribute('href')==h)a.classList.toggle('act',on)})};
const spy=new IntersectionObserver(es=>es.forEach(e=>{const h='#'+e.target.id;if(e.isIntersecting){navl.concat(mnl()).forEach(a=>a.classList.toggle('act',a.getAttribute('href')==h))}else if(e.boundingClientRect.top>0)setAct(h,false)}),{rootMargin:'-45% 0px -50% 0px'});
$$('main>section.wrap[id]').forEach(s=>spy.observe(s));

// desplazamiento: botón de WhatsApp flotante, profundidad en la foto
const pic=$('#pic'),picImg=$('#pic img');let busy=false;
function onScroll(){
  const y=scrollY;
  fl.classList.toggle('show',y>innerHeight*.75&&(!ftr||ftr.getBoundingClientRect().top>innerHeight*.5));
  if(still||!picImg)return;
  const r=pic.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){const p=(innerHeight-r.top)/(innerHeight+r.height),ex=r.height*.05;picImg.style.translate='0 '+((p-.5)*2*ex).toFixed(1)+'px'}
}
addEventListener('scroll',()=>{if(busy)return;busy=true;requestAnimationFrame(()=>{busy=false;onScroll()})},{passive:true});
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{measure();place(sel,true);sy=ty=scrollY},120)});

// visor de fotos: la foto crece desde su miniatura y vuelve a ella al cerrar
const lb=$('#lb'),zw=$('#zw'),li=$('#lbi');let cur=0,opener=null,closing=false,hid=null;
const hideThumb=el=>{if(hid&&hid!==el)hid.style.visibility='';hid=el||null;if(el)el.style.visibility='hidden'};
function fit(r){const maxH=Math.min(innerHeight*(innerWidth<520?.6:.64),820),maxW=Math.min(innerWidth*.92,880);let h=maxH,w=h*r;if(w>maxW){w=maxW;h=w/r}zw.style.width=w+'px';zw.style.height=h+'px'}
function show(i){
  zreset();cur=(i+all.length)%all.length;const p=all[cur],d=DIM[p.s];
  fit(d?d[0]/d[1]:9/16);li.alt=p.n;li.src=thumb(p.s);
  const big=new Image();big.onload=()=>{if(all[cur]===p){li.src=p.s;if(!d)fit(big.naturalWidth/big.naturalHeight);zapply()}};big.src=p.s;
  [1,-1].forEach(k=>{const q=all[(cur+k+all.length)%all.length];if(q)new Image().src=q.s});
  $('#lbt').textContent=p.n+(p.p?' · '+p.p:'');
  $('#lbw').href=link('Hola Lira’s Joyería, me interesa: '+p.n+(p.p?' ('+p.p+')':''));
  hideThumb(cards[cur]&&cards[cur].querySelector('img'));
}
function flip(o,opening){
  if(still||!o||!o.isConnected)return Promise.resolve();
  const a=o.getBoundingClientRect(),z=zw.getBoundingClientRect();
  if(!a.width||a.bottom<0||a.top>innerHeight)return Promise.resolve();
  const s=a.width/z.width,dx=a.left+a.width/2-(z.left+z.width/2),dy=a.top+a.height/2-(z.top+z.height/2),from=`translate(${dx}px,${dy}px) scale(${s})`;
  const an=zw.animate(opening?[{transform:from},{transform:'none'}]:[{transform:'none'},{transform:from}],{duration:opening?560:380,easing:opening?(css('--spring')||'cubic-bezier(.34,1.4,.5,1)'):'cubic-bezier(.5,0,.2,1)',fill:'both'});
  return an.finished.catch(()=>{}).then(()=>an.cancel());
}
function openLB(b){
  if(!all.length)return;opener=b;closing=false;lb.classList.remove('out');
  const o=b.querySelector('img');show(+b.dataset.i);
  lb.classList.add('open');document.body.classList.add('lock');
  flip(o,true);$('.lbx',lb).focus({preventScroll:true});
}
async function closeLB(){
  if(!lb.classList.contains('open')||closing)return;closing=true;
  const o=cards[cur]&&cards[cur].querySelector('img');
  zreset();lb.classList.add('out');
  await flip(o,false);
  lb.classList.remove('open','out');if(!mn.classList.contains('open'))document.body.classList.remove('lock');
  hideThumb(null);closing=false;const t=cards[cur]&&cards[cur].querySelector('.ph');(t||opener)&&(t||opener).focus({preventScroll:true});
}
document.addEventListener('click',e=>{const b=e.target.closest('.ph');if(b&&!window._moved)openLB(b)});
$('.lbx',lb).onclick=closeLB;$('.lbn.p',lb).onclick=()=>show(cur-1);$('.lbn.n',lb).onclick=()=>show(cur+1);
lb.addEventListener('click',e=>{if(e.target===lb)closeLB()});
addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key=='Escape')closeLB();if(e.key=='+'||e.key=='=')zc(1.4);if(e.key=='-')zc(1/1.4);if(e.key=='0')zreset();if(e.key=='ArrowLeft')show(cur-1);if(e.key=='ArrowRight')show(cur+1)});
addEventListener('resize',()=>{if(lb.classList.contains('open')){const p=all[cur],d=DIM[p.s];fit(d?d[0]/d[1]:(li.naturalWidth?li.naturalWidth/li.naturalHeight:9/16));zapply()}});
let tx=0;lb.addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});
lb.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50&&Z.s==1&&Date.now()-lp>400)show(cur+(d<0?1:-1))});
// lupa
const Z={s:1,x:0,y:0},P=new Map();let d0=0,s0=1,mv=0,multi=false,lp=0;
function zapply(){const cw=zw.clientWidth,ch=zw.clientHeight,nw=li.naturalWidth||cw,nh=li.naturalHeight||ch,nr=Math.min(cw/nw,ch/nh),w=nw*nr,h=nh*nr,mx=Math.max(0,(w*Z.s-cw)/2),my=Math.max(0,(h*Z.s-ch)/2);Z.x=Math.min(mx,Math.max(-mx,Z.x));Z.y=Math.min(my,Math.max(-my,Z.y));li.style.transform=`translate(${Z.x}px,${Z.y}px) scale(${Z.s})`;zw.classList.toggle('zd',Z.s>1);$('#zr').textContent=Math.round(Z.s*100)+'%'}
function zat(s2,cx,cy){s2=Math.min(4,Math.max(1,s2));const r=zw.getBoundingClientRect(),px=cx-(r.left+r.width/2),py=cy-(r.top+r.height/2),k=s2/Z.s;Z.x=px-(px-Z.x)*k;Z.y=py-(py-Z.y)*k;Z.s=s2;if(s2==1){Z.x=0;Z.y=0}zapply()}
function zreset(){Z.s=1;Z.x=Z.y=0;zapply()}
function zc(f){const r=zw.getBoundingClientRect();zat(Z.s*f,r.left+r.width/2,r.top+r.height/2)}
$('#zi').onclick=()=>zc(1.5);$('#zo').onclick=()=>zc(1/1.5);$('#zr').onclick=zreset;
zw.addEventListener('wheel',e=>{e.preventDefault();zat(Z.s*(e.deltaY<0?1.2:1/1.2),e.clientX,e.clientY)},{passive:false});
zw.addEventListener('pointerdown',e=>{zw.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size==1)mv=0;if(P.size==2){multi=true;const[a,b]=[...P.values()];d0=Math.hypot(a.x-b.x,a.y-b.y)||1;s0=Z.s}});
zw.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;mv+=Math.abs(dx)+Math.abs(dy);if(P.size==2){lp=Date.now();const[a,b]=[...P.values()];zat(s0*Math.hypot(a.x-b.x,a.y-b.y)/d0,(a.x+b.x)/2,(a.y+b.y)/2)}else if(Z.s>1){Z.x+=dx;Z.y+=dy;zapply()}});
const pend=e=>{P.delete(e.pointerId);if(P.size==0){const tap=!multi&&mv<8&&e.type=='pointerup';multi=false;if(tap){Z.s>1?zreset():zat(2.5,e.clientX,e.clientY)}}};
zw.addEventListener('pointerup',pend);zw.addEventListener('pointercancel',pend);

// reloj con la hora de Caracas (UTC−4 todo el año)
const dh=$('#hh'),dm=$('#mh'),ds=$('#sh2'),dg=$('#dig'),dial=$('#dial');let dvis=true,lastMin=-1;
if('IntersectionObserver' in window)new IntersectionObserver(es=>dvis=es[0].isIntersecting).observe(dial);
function tick(){
  if(dvis){
    const d=new Date(Date.now()-4*3600e3),h=d.getUTCHours(),m=d.getUTCMinutes(),s=d.getUTCSeconds()+(still?0:d.getUTCMilliseconds()/1000),mm=m+s/60,hh=h%12+mm/60;
    dh.style.transform=`rotate(${hh*30}deg)`;dm.style.transform=`rotate(${mm*6}deg)`;ds.style.transform=`rotate(${s*6}deg)`;
    if(m!==lastMin){lastMin=m;dg.innerHTML=`${h%12||12}:${String(m).padStart(2,'0')}<small>${h<12?'a. m.':'p. m.'}</small>`}
  }
  still?setTimeout(tick,1000):requestAnimationFrame(tick);
}
tick();

// aparición de bloques fijos, cierre y entrada
$$('.rv').forEach(e=>{const i=[...e.parentNode.children].indexOf(e);reveal(e,(i%4)*90)});
if(io)io.observe($('#fwm'));else $('#fwm').classList.add('in');
$('#yr').textContent=new Date().getFullYear();

paint();place(sel,true);onScroll();
requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.add('ld')));
if(first===undefined)live.then(j=>{if(j&&j.cats&&!CAN){ST=j;paint()}});
if(KEYS.includes(location.hash.slice(1)))setTimeout(()=>goHash(location.hash),50);

// ===== PANEL DE ADMINISTRACIÓN (pantalla completa; solo edita quien entra con usuario y clave) =====
function shrink(f){return new Promise((ok,no)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const r=Math.min(1,1080/im.width,1920/im.height),c=document.createElement('canvas');c.width=Math.round(im.width*r);c.height=Math.round(im.height*r);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);(function tr(q){c.toBlob(b=>{if(!b)return no();if(b.size>1.3e6&&q>.5)tr(q-.12);else ok(b)},'image/jpeg',q)})(.82)};im.onerror=()=>no();im.src=u})}
async function up(b){const f=new FormData();f.append('f',b,'p.jpg');const r=await fetch('/api/upload',{method:'POST',headers:{'X-CSRF':CSRF},body:f}),j=await r.json();if(!r.ok)throw new Error(j.error||'error');return j.url}
function dlg(h){const d=document.createElement('div');d.className='dlg';d.innerHTML='<div class="dbox">'+h+'</div>';document.body.appendChild(d);return d}

const adm=$('#adm'),admBar=$('#admBar'),admSave=$('#admSave');
const GR=[
 ['Inicio',[[105,'Frase pequeña sobre el título'],[0,'Título · línea 1'],[1,'Título · línea 2'],[2,'Título · línea 2 (letra dorada)'],[3,'Texto de presentación']]],
 ['Cinta dorada',[[100,'Palabra 1'],[101,'Palabra 2'],[102,'Palabra 3'],[103,'Palabra 4'],[104,'Palabra 5']]],
 ['Recorrido 3D del inicio',[[110,'Cadenas · título'],[111,'Cadenas · frase'],[112,'Anillos · título'],[113,'Anillos · frase'],[114,'Relojes · título'],[115,'Relojes · frase']]],
 ['Colección',[[106,'Etiqueta pequeña'],[107,'Título · línea 1'],[108,'Título · línea 2'],[109,'Texto bajo el título'],[4,'Cadenas · título'],[5,'Cadenas · texto'],[6,'Zarcillos · título'],[7,'Zarcillos · texto'],[8,'Anillos · título'],[9,'Anillos · texto'],[10,'Pulseras · título'],[11,'Pulseras · texto'],[12,'Billeteras · título'],[13,'Billeteras · texto']]],
 ['Relojes',[[116,'Etiqueta pequeña'],[14,'Título'],[15,'Texto']]],
 ['Reparaciones',[[117,'Etiqueta pequeña'],[16,'Título'],[18,'Servicio 1 · título'],[19,'Servicio 1 · texto'],[20,'Servicio 2 · título'],[21,'Servicio 2 · texto'],[22,'Servicio 3 · título'],[23,'Servicio 3 · texto'],[24,'Servicio 4 · título'],[25,'Servicio 4 · texto'],[17,'Recuadro dorado · texto']]],
 ['Visítanos',[[118,'Etiqueta pequeña'],[26,'Título'],[27,'Texto'],[28,'Nombre del negocio'],[29,'Dirección y horario (una línea por renglón)']]]
];
const TABS=[['fotos','Fotos'],['textos','Textos'],['contacto','Contacto']];
let TAB='fotos',ACAT='cadenas',ANIM=true,lastF=null,inited=false;
const h2t=h=>{const d=document.createElement('div');d.innerHTML=String(h).replace(/<br\s*\/?>/gi,'\n');return d.textContent};
const t2h=t=>esc(t).replace(/\n/g,'<br>');
const curT=n=>ST.t[n]!=null?ST.t[n]:DEF[n];
const mk=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const ICO={up:'<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',dn:'<svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',tr:'<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',im:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5-5 4 4 3-3 4 4"/></svg>',pl:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>'};
function say(m,ok){const a=$('#admSt'),b=$('#a4');if(a){a.textContent=m;a.classList.toggle('ok',!!ok)}if(b)b.textContent=m}
function dirty(){dirt=true;admSave.disabled=false;const a=$('#a3');if(a)a.disabled=false;say('Hay cambios sin publicar')}
let rp=0;function repaint(now){clearTimeout(rp);const go=()=>{render();worldImgs()};now?go():rp=setTimeout(go,260)}
function touch(){dirty();repaint()}

function openAdm(){
  if(adm.classList.contains('open'))return;
  lastF=document.activeElement;adm.removeAttribute('inert');adm.setAttribute('aria-hidden','false');adm.scrollTop=0;
  document.body.classList.add('lock');
  requestAnimationFrame(()=>adm.classList.add('open'));
  CAN?showEd():showLogin();
}
function closeAdm(){
  adm.classList.remove('open');adm.setAttribute('inert','');adm.setAttribute('aria-hidden','true');
  admBar.classList.remove('open');admBar.setAttribute('aria-hidden','true');document.body.classList.remove('lock');
  if(location.hash==='#admin')history.replaceState(null,'',location.pathname+location.search);
  if(lastF&&lastF.focus)lastF.focus({preventScroll:true});
}
function showLogin(){$('#admLogin').hidden=false;$('#admEd').hidden=true;$('#admOut').hidden=true;admBar.classList.remove('open');$('#admMsg').textContent='';setTimeout(()=>{if(!CAN)$('#lu').focus({preventScroll:true})},400)}
function showEd(){$('#admLogin').hidden=true;$('#admEd').hidden=false;$('#admOut').hidden=false;admBar.classList.add('open');admBar.setAttribute('aria-hidden','false');ANIM=true;tabsR();bodyR()}
function tabsR(){const T=$('#admTabs');T.textContent='';TABS.forEach(([k,n])=>{const b=mk('button','',n);b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected',k===TAB);b.onclick=()=>{if(TAB===k)return;TAB=k;ANIM=true;tabsR();bodyR();adm.scrollTo({top:0,behavior:still?'instant':'smooth'})};T.append(b)})}
function bodyR(){const B=$('#admBody');B.textContent='';(TAB==='fotos'?fotosUI:TAB==='textos'?textosUI:contactoUI)(B);[...B.children].forEach((c,i)=>c.style.setProperty('--i',Math.min(i,8)));ANIM=false;$$('textarea',B).forEach(autoh)}
function autoh(t){t.style.height='auto';t.style.height=(t.scrollHeight+2)+'px'}

// —— pestaña Fotos ——
const fi=document.createElement('input');fi.type='file';fi.accept='image/*';fi.multiple=true;fi.hidden=true;document.body.appendChild(fi);let fc='cadenas';
fi.onchange=async()=>{const files=[...fi.files];if(!files.length)return;say('Procesando '+files.length+' foto(s)…');let n=0;for(const f of files){try{ST.cats[fc].push({s:await up(await shrink(f)),n:'Nueva pieza',p:''});n++}catch(e){say('Error: '+(e.message||'no se pudo subir'))}}
  if(n){repaint(true);dirty();say(n+' foto(s) agregadas. Ponles nombre y precio y pulsa “Publicar cambios”.');if(adm.classList.contains('open')){ACAT=fc;ANIM=false;bodyR();setTimeout(()=>adm.scrollTo({top:adm.scrollHeight,behavior:still?'instant':'smooth'}),60)}}else say('No se pudo leer la foto')};
function addTo(k){fc=k;fi.value='';fi.click()}
function fotosUI(B){
  const pills=mk('div','agp');
  Object.keys(LAB).forEach(k=>{const b=mk('button');b.type='button';b.setAttribute('aria-pressed',k===ACAT);b.append(LAB[k]);const s=mk('small',null,String(ST.cats[k].length));b.append(s);b.onclick=()=>{if(ACAT===k)return;ACAT=k;ANIM=true;bodyR()};pills.append(b)});
  B.append(pills);
  const L=ST.cats[ACAT];
  const top=mk('div','adm-top');top.append(mk('p','adm-p',L.length?L.length+' pieza(s) en '+LAB[ACAT]+'. Cambia el nombre, el precio o el orden; se ve al instante detrás del panel.':'Esta categoría todavía no tiene fotos.'));
  const add=mk('button','btn s');add.type='button';add.innerHTML=ICO.pl;add.append(' Agregar fotos');add.querySelector('svg').style.cssText='width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round';add.onclick=()=>addTo(ACAT);top.append(add);top.firstChild.style.margin='0';B.append(top);
  if(['cadenas','anillos','relojes'].includes(ACAT)){const n=mk('div','adm-note','La primera foto de Cadenas, de Anillos y de Relojes es la que vuela en el recorrido 3D del inicio. Si quieres cambiarla, muévela al primer lugar.');B.append(n)}
  L.forEach((p,j)=>B.append(prow(p,j,L)));
}
function prow(p,j,L){
  const r=mk('div','pr');r.style.setProperty('--i',Math.min(j,10));if(!ANIM)r.style.animation='none';
  const th=mk('div','th'),im=new Image();im.loading='lazy';im.decoding='async';im.alt='';im.src=thumb(p.s);im.onerror=()=>{if(!im.dataset.f){im.dataset.f=1;im.src=p.s}};th.append(im,mk('b','',String(j+1)));
  const col=mk('div'),fl=mk('div','fl'),nm=mk('input'),pr=mk('input');
  nm.value=p.n||'';nm.placeholder='Nombre de la pieza';nm.setAttribute('aria-label','Nombre de la pieza '+(j+1));nm.maxLength=120;nm.oninput=()=>{p.n=nm.value;touch()};
  pr.value=p.p||'';pr.placeholder='Precio (ej. $120)';pr.setAttribute('aria-label','Precio de la pieza '+(j+1));pr.maxLength=40;pr.oninput=()=>{p.p=pr.value;touch()};
  fl.append(nm,pr);
  const ac=mk('div','ac'),btn=(ic,lab,fn,cls)=>{const b=mk('button','ib'+(cls?' '+cls:''));b.type='button';b.innerHTML=ic;b.setAttribute('aria-label',lab);b.title=lab;b.onclick=fn;return b};
  const swap=d=>{const t=L[j+d];L[j+d]=L[j];L[j]=t;repaint(true);dirty();ANIM=false;bodyR()};
  const u=btn(ICO.up,'Subir',()=>swap(-1));u.disabled=j===0;const d=btn(ICO.dn,'Bajar',()=>swap(1));d.disabled=j===L.length-1;
  const lab=mk('label','ib');lab.innerHTML=ICO.im;lab.append(' Cambiar foto');const inp=mk('input');inp.type='file';inp.accept='image/*';lab.append(inp);
  inp.onchange=async()=>{const f=inp.files[0];if(!f)return;say('Subiendo foto…');try{p.s=await up(await shrink(f));im.src=thumb(p.s);im.dataset.f='';repaint(true);dirty();say('Foto cambiada. Falta publicar.')}catch(e){say('No se pudo subir la foto')}};
  const mv=mk('select');mv.setAttribute('aria-label','Mover a otra categoría');mv.append(new Option('Mover a…',''));Object.keys(LAB).filter(x=>x!==ACAT).forEach(x=>mv.append(new Option(LAB[x],x)));
  mv.onchange=()=>{if(!mv.value)return;L.splice(j,1);ST.cats[mv.value].push(p);repaint(true);dirty();say('Movida a '+LAB[mv.value]+' (al final de la lista).');ANIM=false;bodyR()};
  let sure=0;const dl=btn(ICO.tr,'Quitar pieza',()=>{if(!sure){sure=1;dl.classList.add('sure');dl.querySelector('svg').insertAdjacentHTML('afterend','<span style="margin-left:.4rem">¿Seguro?</span>');dl.style.padding='0 .9rem';setTimeout(()=>{if(dl.isConnected){sure=0;dl.classList.remove('sure');dl.innerHTML=ICO.tr;dl.style.padding=''}},3000);return}L.splice(j,1);repaint(true);dirty();ANIM=false;bodyR()},'dn');
  ac.append(u,d,lab,mv,dl);col.append(fl,ac);col.style.display='contents';fl.style.gridColumn='2';r.append(th,fl,ac);
  return r;
}

// —— pestaña Textos ——
function textosUI(B){
  B.append(mk('div','adm-note','Cambia cualquier texto de la página. Se ve al instante detrás del panel y no se publica hasta que pulses “Publicar cambios”. En “Dirección y horario”, cada renglón es una línea nueva.'));
  GR.forEach(([g,fs])=>{
    const w=mk('section','gp'),h=mk('h3',null,g);w.append(h);
    fs.forEach(([n,lab])=>{
      const f=mk('label','af tf'),sp=mk('span'),rs=mk('button','rs','Restablecer');rs.type='button';sp.append(lab,rs);
      const ta=mk('textarea');ta.value=h2t(curT(n));ta.rows=1;ta.maxLength=1500;ta.setAttribute('aria-label',g+' · '+lab);
      const upd=()=>f.classList.toggle('ch',h2t(curT(n))!==h2t(DEF[n]));upd();
      const put=v=>{$$(`[data-t="${n}"]`).forEach(e=>{if(e!==document.activeElement)e.innerHTML=v});syncCopies()};
      ta.oninput=()=>{ST.t[n]=t2h(ta.value);put(ST.t[n]);upd();autoh(ta);dirty()};
      rs.onclick=e=>{e.preventDefault();delete ST.t[n];ta.value=h2t(DEF[n]);put(DEF[n]);upd();autoh(ta);dirty()};
      f.append(sp,ta);w.append(f);
    });
    B.append(w);
  });
}

// —— pestaña Contacto ——
function contactoUI(B){
  const w=mk('section','gp');w.append(mk('h3',null,'Contacto'));
  const f1=mk('label','af'),s1=mk('span',null,'WhatsApp (con código de país, sin + ni espacios)'),i1=mk('input');i1.inputMode='numeric';i1.value=ST.cfg.wa;i1.placeholder='Ej: 584121234567';f1.append(s1,i1);
  const m1=mk('p','adm-st');m1.style.textAlign='left';const t1=mk('a','lnk','Probar enlace de WhatsApp');t1.target='_blank';t1.rel='noopener';t1.href=link('Hola, es una prueba.');
  i1.oninput=()=>{const v=i1.value.replace(/\D/g,'');if(v.length<8||v.length>15){m1.textContent='El número debe tener entre 8 y 15 dígitos.';return}m1.textContent='';ST.cfg.wa=v;applyCfg();t1.href=link('Hola, es una prueba.');dirty()};
  const f2=mk('label','af'),s2=mk('span',null,'Enlace de Instagram'),i2=mk('input');i2.value=ST.cfg.ig;i2.placeholder='https://www.instagram.com/liras_joyeria/';i2.autocapitalize='none';f2.append(s2,i2);
  const m2=mk('p','adm-st');m2.style.textAlign='left';const t2=mk('a','lnk','Probar enlace de Instagram');t2.target='_blank';t2.rel='noopener';t2.href=ST.cfg.ig;
  i2.oninput=()=>{const v=i2.value.trim();if(!/^https:\/\/[^\s"<>]+$/.test(v)){m2.textContent='Debe empezar con https://';return}m2.textContent='';ST.cfg.ig=v;applyCfg();t2.href=v;dirty()};
  w.append(f1,m1,t1,f2,m2,t2);B.append(w);
}

// —— barra de abajo: publicar, respaldo, descartar ——
async function publish(){
  const a=$('#a3');admSave.disabled=true;if(a)a.disabled=true;say('Publicando…');
  try{const r=await fetch('/api/save',{method:'POST',headers:{'X-CSRF':CSRF,'Content-Type':'application/json'},body:JSON.stringify(ST)}),j=await r.json();if(!r.ok)throw new Error(j.error||'error');dirt=false;say('Publicado ✓ Ya lo ven todos los visitantes',true)}
  catch(x){admSave.disabled=false;if(a)a.disabled=false;say('No se pudo publicar: '+x.message)}
}
admSave.onclick=publish;
$('#admCopy').onclick=async()=>{const t=JSON.stringify(ST);try{await navigator.clipboard.writeText(t)}catch(e){const a=mk('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(x){}a.remove()}say('Respaldo copiado ✓ Pégalo en un archivo para guardarlo',true)};
let rsT=0;$('#admReset').onclick=e=>{const b=e.currentTarget;if(!dirt){say('No hay cambios que descartar');return}if(b.dataset.s!=='1'){b.dataset.s='1';b.textContent='¿Seguro?';clearTimeout(rsT);rsT=setTimeout(()=>{b.dataset.s='';b.innerHTML='Descartar<span class="lg"> cambios</span>'},3200);return}dirt=false;location.reload()};
$('#admX').onclick=closeAdm;
adm.addEventListener('scroll',()=>adm.classList.toggle('sc',adm.scrollTop>6),{passive:true});
$('#admOut').onclick=async()=>{try{await fetch('/api/logout',{method:'POST',headers:{'X-CSRF':CSRF}})}catch(e){}dirt=false;location.reload()};
async function login(){const m=$('#admMsg'),b=$('#admIn');m.textContent='';b.disabled=true;
  let r=null,j=null;
  try{r=await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({u:$('#lu').value,p:$('#lp').value})})}
  catch(x){m.textContent='Sin conexión. Revisa tu internet e inténtalo de nuevo.';b.disabled=false;return}
  try{j=await r.json()}catch(x){}
  b.disabled=false;
  if(!j){m.textContent=/github\.io$/.test(location.hostname)?'En GitHub Pages el panel no puede funcionar. Entra desde el sitio de Cloudflare (pages.dev).':'Este sitio todavía no tiene instalado el servidor del panel (en el repositorio faltan las carpetas functions y src). Código '+r.status+'.';return}
  if(!r.ok){m.textContent=(j.error||'Error del servidor')+' (código '+r.status+')';return}
  CSRF=j.csrf;$('#lp').value='';initAdmin();showEd()}
$('#admIn').onclick=login;$('#lp').addEventListener('keydown',k=>{if(k.key==='Enter')login()});$('#lu').addEventListener('keydown',k=>{if(k.key==='Enter')$('#lp').focus()});
$('#staff').onclick=openAdm;$('#navAdm').onclick=openAdm;
addEventListener('keydown',e=>{if(e.key==='Escape'&&adm.classList.contains('open')&&!$('.dlg'))closeAdm()});

// —— modo administradora: barra de arriba, edición sobre la página y controles en las tarjetas ——
function initAdmin(){
  if(inited)return;inited=true;
  CAN=true;render();worldImgs();document.body.classList.add('isadm');
  const na=$('#navAdm');na.classList.add('on');na.title=na.ariaLabel='Abrir el panel';
  const bar=document.createElement('div');bar.className='adb';bar.innerHTML='<button id="a2" class="pri">☰ Panel</button><button id="a1">✎ Editar en la página</button><button id="a3" disabled>Publicar cambios</button><button id="a5">Salir</button><span id="a4">Modo administradora</span>';document.body.appendChild(bar);
  const sv=()=>root.style.setProperty('--adm',bar.offsetHeight+'px');sv();new ResizeObserver(sv).observe(bar);
  const a1=$('#a1',bar);
  $('#a2',bar).onclick=openAdm;$('#a3',bar).onclick=publish;
  a1.onclick=()=>{const on=!document.body.classList.contains('editing');document.body.classList.toggle('editing',on);TXT.forEach(e=>e.contentEditable=on);a1.textContent=on?'✓ Salir de edición':'✎ Editar en la página';say(on?'Toca cualquier texto de la página para editarlo':'Modo administradora')};
  TXT.forEach(e=>{e.addEventListener('input',()=>{ST.t[e.dataset.t]=e.innerHTML;syncCopies();dirty()});e.addEventListener('paste',v=>{v.preventDefault();document.execCommand('insertText',false,(v.clipboardData||window.clipboardData).getData('text'))})});
  // botones "agregar fotos" por categoría, dentro de la página
  for(const k in LAB){const row=$(`[data-addrow="${k}"]`),b=document.createElement('button');b.className='btn addp';b.textContent='+ Agregar fotos a '+LAB[k];b.onclick=()=>addTo(k);row&&row.appendChild(b)}
  // editar / mover piezas desde la tarjeta
  document.addEventListener('click',e=>{const b=e.target.closest('.ctl button');if(!b)return;const c=b.parentNode,k=c.dataset.k,j=+c.dataset.j,L=ST.cats[k];
    if(b.dataset.a=='l'&&j>0){[L[j-1],L[j]]=[L[j],L[j-1]];render();worldImgs();dirty()}
    if(b.dataset.a=='r'&&j<L.length-1){[L[j+1],L[j]]=[L[j],L[j+1]];render();worldImgs();dirty()}
    if(b.dataset.a=='e'){const p=L[j];let nf=null,sure=false;const d=dlg(`<h3>Editar pieza</h3><label>Nombre<input id="en" value="${esc(p.n)}"></label><label>Precio<input id="ep" value="${esc(p.p||'')}" placeholder="Ej: $120"></label><label>Categoría<select id="ec">${Object.keys(LAB).map(x=>`<option value="${x}"${x==k?' selected':''}>${LAB[x]}</option>`).join('')}</select></label><label>Cambiar foto<input id="ef" type="file" accept="image/*"></label><div class="dact"><button id="ed" class="dan">Eliminar</button><button id="ex">Cancelar</button><button id="eg" class="pri">Guardar</button></div>`);
      $('#ef',d).onchange=async v=>{if(v.target.files[0])try{nf=await shrink(v.target.files[0])}catch(x){}};
      $('#ex',d).onclick=()=>d.remove();
      $('#ed',d).onclick=v=>{if(!sure){sure=true;v.target.textContent='¿Seguro? Toca de nuevo';return}L.splice(j,1);render();worldImgs();dirty();d.remove()};
      $('#eg',d).onclick=async()=>{if(nf){try{p.s=await up(nf)}catch(x){say('No se pudo subir la foto');return}}p.n=$('#en',d).value.trim()||'Pieza';p.p=$('#ep',d).value.trim();const nk=$('#ec',d).value;if(nk!=k){L.splice(j,1);ST.cats[nk].push(p)}render();worldImgs();dirty();d.remove()}}});
  $('#a5',bar).onclick=$('#admOut').onclick;
  addEventListener('beforeunload',e=>{if(dirt){e.preventDefault();e.returnValue=''}});
}
(async()=>{try{const m=await(await fetch('/api/me',{cache:'no-store'})).json();if(m.admin){CSRF=m.csrf;initAdmin()}}catch(e){}chk()})();
function chk(){if(location.hash==='#admin')openAdm()}
addEventListener('hashchange',()=>{chk();if(KEYS.includes(location.hash.slice(1)))goHash(location.hash)});

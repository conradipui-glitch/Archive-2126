/* Архив 2126 / сцена из бумажных кулис. Работает и с file://.
   На экране — обрезанные по собственным контурам растры. У каждого своя
   глубина, скорость и точка подвеса. Никакого чтения пикселей, API или WebGL. */
(function director(){
'use strict';
const q=s=>document.querySelector(s), A=window.ARCHIVE_PLATES, sw=q('#motion'),
  plates=[...document.querySelectorAll('#cover-image img, #plate, .hero figure img, .scene figure img')],
  mobile=matchMedia('(pointer:coarse)'),pref=matchMedia('(prefers-reduced-motion: reduce)'),
  root=document.documentElement, dialog=q('#dialog'), stateKey='archive2126.director.motion',
  TAU=Math.PI*2, sin=Math.sin, cos=Math.cos, clamp=(n,m=-1,M=1)=>Math.max(m,Math.min(M,n));
if(!sw||!A||!window.Path2D||!window.IntersectionObserver||!window.ResizeObserver)return;
let saved=null;
try{saved=localStorage.getItem(stateKey)}catch{}
let on=!pref.matches && saved!=='stop', current=null, slot=0, frame=0, previous=0,
  xTo=0,yTo=0,x=0,y=0,scrollToY=0,scrollY=0,hasLeft=false;
const pointer={x:NaN,y:NaN};
function canvas(w,h){let c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c}
function ctx(c){return c.getContext('2d',{alpha:true})}
function div(s){let d=document.createElement('div');d.className=s;return d}
function px(x){return x.toFixed(3)+'px'}
function xy(a,b){return 'translate3d('+px(a)+','+px(b)+',0)'}
function at(e,s){Object.assign(e.style,s)}
function move(a,b){pointer.x=a;pointer.y=b;if(current) current.aim()}
function inside(el){
 const r=el.getBoundingClientRect();
 return r.height>1&&r.width>1&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth
}
function key(el){return el?.getAttribute('src')?.split('/').pop()?.split('.')[0]}
const ns='http://www.w3.org/2000/svg', ruler=document.createElementNS(ns,'svg'), measure=document.createElementNS(ns,'path');
ruler.setAttribute('aria-hidden','true');ruler.setAttribute('class','plane-ruler');ruler.append(measure);document.body.append(ruler);
function box(d){measure.setAttribute('d',d);return measure.getBBox()}
/* Открывающаяся кромка под вырезанным предметом получает продолжение соседней
   фактуры. Оно строится только в зоне маски; дальний план не содержит копии
   предмета под ближним. Диапазон растушёвки перекрывает максимальный сдвиг. */
function unmask(master,l,b,r,m){
  const c=ctx(master),step=Math.min(1.05,r), w=Math.ceil(b.w*step),h=Math.ceil(b.h*step);
  const t=canvas(w,h),p=ctx(t);
  c.save();
  c.scale(r,r);
  c.globalCompositeOperation='destination-out';c.fill(l,'evenodd');
  c.lineWidth=m.bend==='flag' ? 4.7 : m.bend==='sea' ? .55 : m.trace ? .85 :
   /Швея|Мальчик|лицо Веры|Вера на причале|Пассажирка|Смотрящий|Покупательница/.test(m.label)?7.4:
   /штора|Пальмовые|Набережная|Листья|Левая фигура|Правая фигура/.test(m.label)?4.85:2.05;
  c.lineJoin='round';c.stroke(l);c.restore();
  c.save();c.globalCompositeOperation='destination-over';
  const X=b.x*r,Y=b.y*r,W=b.w*r,H=b.h*r;
  for(let dist of [1,2.4,4.7,7.6]){
    p.clearRect(0,0,w,h);p.drawImage(master,X,Y,W,H,0,0,w,h);
    for(let n=0;n<4;n++){
      const a=n*Math.PI/2+.24;
      c.drawImage(t,X+cos(a)*dist*r,Y+sin(a)*dist*r,W,H)
    }
  }
  c.restore();t.width=t.height=1;
}
function makeLayer(master,m,r,W,H){
  const path=new Path2D(m.d),bb=box(m.d),pad=Math.max(16,(m.a||0)+9);
  let b={x:Math.floor(Math.max(0,bb.x-pad)),y:Math.floor(Math.max(0,bb.y-pad))};
  b.w=Math.ceil(Math.min(W,bb.x+bb.width+pad)-b.x);
  b.h=Math.ceil(Math.min(H,bb.y+bb.height+pad)-b.y);
  const src=canvas(b.w*r,b.h*r),g=ctx(src);
  g.setTransform(r,0,0,r,-b.x*r,-b.y*r);g.clip(path,'evenodd');
  g.drawImage(master,0,0,master.width/r,master.height/r);
  unmask(master,path,b,r,m);
  const view=m.bend?canvas(src.width,src.height):src;
  const par={...m,b,src,view,r,bb};
  if(m.trace){
    measure.setAttribute('d',m.trace);
    const total=measure.getTotalLength();
    par.track=Array.from({length:400},(_,i)=>{let {x,y}=measure.getPointAtLength(i*total/399);return [x,y]})
  }
  return par
}
function wave(L,t){
 const g=ctx(L.view),w=L.src.width,h=L.src.height,a=L.a*L.r;
 const angle=t*TAU/(L.tempo||5),v=L.bend==='flag'||L.bend==='paper';
 const init=v?L.bb.x-L.b.x:L.bb.y-L.b.y;
 const length=(v?L.bb.width:L.bb.height)*L.r;
 const step=L.bend==='sea'?Math.max(1,Math.round(1.55*L.r)):Math.max(2,Math.round(2.15*L.r));
 g.clearRect(0,0,w,h);
 const max=v?w:h;
 // Каждая полоса получает свою фазу; верхняя кромка ткани и древко неподвижны.
 for(let i=0;i<max;i+=step){
   let u=clamp((i-init*L.r)/length,0,1),len=Math.min(step,max-i),d=0;
   if(L.bend==='flag'){
     d=a*u*(sin(angle-u*6.2)+.32*sin(angle*1.65-u*12.7));
   }else if(L.bend==='paper'){
     d=a*(.78*sin(angle-u*4.8)+.22*cos(angle*1.7-u*9.2));
   }else if(L.bend==='cloth'){
     d=a*u*(sin(angle-u*3.1)+.26*sin(angle*1.45-u*7.9));
   }else{
     let k=i/L.r;
     d=a*(.51+.65*u)*(.61*sin(k*.65+angle*1.2)+.46*cos(k*.213-angle*1.73)+.21*sin(k*1.47+angle*.6));
   }
   if(v)g.drawImage(L.src,i,0,len,h,i,d,len,h);
   else g.drawImage(L.src,0,i,w,len,d,i,w,len)
 }
 if(L.bend==='sea'){
   g.save();g.globalCompositeOperation='source-atop';g.setTransform(L.r,0,0,L.r,-L.b.x*L.r,-L.b.y*L.r);
   for(let [x,y,dx,dy] of L.fx||[]){
     for(let k=0;k<29;k++){
       const dist=(k*.381966)%1,birth=t*.58+k*.781, light=Math.max(0,sin(birth*2.7))**3;
       if(light<.07)continue;
       const X=x+sin(k*450.17)*dx*.75+sin(k+.62*t)*2.5;
       const Y=y+(dy-1)*dist+sin(t+k*4.7)*.53;
       g.fillStyle='rgba(255,235,184,'+(.34*light)+')';
       g.fillRect(X,Y,(.8+dist*5)*(.5+light),.32+dist*.48)
     }
   }
   g.restore();
 }else{
   const strength=L.bend==='flag' ? .16 : L.bend==='cloth' ? .093:.071;
   const shift=(.15+.68*((angle/TAU+.04)%1)),power=sin(angle/2)**2;
   let grad=g.createLinearGradient(0,0,w,h*.26);
   grad.addColorStop(0,'rgba(255,215,145,0)');grad.addColorStop(shift,'rgba(255,240,178,'+(strength*power)+')');grad.addColorStop(1,'rgba(255,215,145,0)');
   g.save();g.globalCompositeOperation='source-atop';g.fillStyle=grad;g.fillRect(0,0,w,h);g.restore()
 }
}
function gradient(g,X,Y,w,h,A,color='255,202,122'){
 if(A<.002)return;
 g.save();g.translate(X,Y);g.scale(w,h);
 const grad=g.createRadialGradient(0,0,.001,0,0,1);grad.addColorStop(0,'rgba('+color+','+Math.min(.95,A)+')');
 grad.addColorStop(.44,'rgba('+color+','+A*.39+')');grad.addColorStop(1,'rgba('+color+',0)');
 g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
}
function glint(g,x,y,w,s){
 gradient(g,x,y,1.3*w,.86*w,s*.37);
 gradient(g,x,y,w*.9,w*.079,s*.95,'255,244,197');
 gradient(g,x,y,1.3,1.23,s,'255,250,228')
}
function air(s,t){
 let {effects:g,dec,planes,H}=s;
 g.clearRect(0,0,601,H+1);
 if(dec.beam){
   let [X,Y,tx,ty,spread]=dec.beam;let length=Math.hypot(tx-X,ty-Y);
   g.save();g.translate(X,Y);g.rotate(-Math.atan2(tx-X,ty-Y)+.008*sin(t*.4));
   const b=g.createLinearGradient(0,0,0,length);
   b.addColorStop(0,'#ffdea200');b.addColorStop(.22,'#ffdda0c9');b.addColorStop(1,'#ffd3a100');g.fillStyle=b;
   for(let j=0;j<7;j++){
     let a=(j-3)*spread/10+1.6*sin(j+t*.34),w=(j%3===0?8:1.55)*spread/112;
     g.globalAlpha=.041+.027*sin(.53*t+j*.3);
     g.beginPath();g.moveTo(a*.24,0);g.lineTo(a,length);g.lineTo(a+w*1.8,length);g.lineTo(a*.24+w*.44,0);g.closePath();g.fill()
   }
   g.restore()
 }
 if(dec.dust){
   let [lx,ly,rx,ry,n]=dec.dust;
   for(let k=0;k<n;k++){
     const progress=(k*.851+t/(28+k%13))%1;
     const X=lx+(rx-lx)*(k*.381966%1)+3.6*sin(.47*t+k*4.75);
     const Y=ry-(ry-ly)*progress;
     const r=.26+(k%7)*.086;
     const alpha=sin(Math.PI*progress)**2*(.35+.24*sin(.85*t+k));
     if(alpha<.025)continue;
     g.fillStyle='rgba(255,228,175,'+alpha+')';g.beginPath();g.arc(X,Y,r,0,TAU);g.fill();
     if(k%3===1)gradient(g,X,Y,3,3,alpha*.36)
   }
 }
 for(let [X,Y,w,h,a,k] of dec.mists||[]){
   gradient(g,X+sin(t/k)*w*.36,Y+2*cos(t*.27),w,h,a*(.77+.22*cos(t*.75)),'243,204,163')
 }
 for(let L of planes){
   if(!L.fx&&!L.track)continue;
   g.save();g.translate(L.tx,L.ty);
   for(let [X,Y,w,h,opacity] of L.fx?.gold||[]){
     let s=.5+.24*sin(t*.92+X)+.17*sin(t*1.8+Y)+.09*sin(t*2.7);
     gradient(g,X,Y,w,h,s*opacity)
   }
   for(let [x1,y1,x2,y2,period] of L.fx?.shine||[]){
     let k=((t/period+((x1*.0261)%1))%1)*2.25;
     if(k<=1)glint(g,x1+(x2-x1)*k,y1+(y2-y1)*k,8.2,.82*sin(k*Math.PI)**2)
   }
   if(L.track){
     const idx=Math.floor((t/13%1)*494);
     g.lineCap='round';
     for(let i=0;i<57;i++){
       let j=idx-i,a=L.track[j],b=L.track[j+1];if(!a||!b)continue;
       g.lineWidth=1.32;g.strokeStyle='rgba(255,172,78,'+(.83*(1-i/57))+')';g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()
     }
     if(L.track[idx])glint(g,...L.track[idx],6,.92);
   }
   g.restore()
 }
}
class Diorama {
 constructor(el){
   this.id=key(el);this.el=el;this.dec=A[this.id];this.t=0;
   const H=this.H=600*el.naturalHeight/el.naturalWidth;
   const R=innerWidth>=850?el.naturalWidth/600:Math.min(el.naturalWidth/600,Math.max(1.6,Math.min(2.15,(el.clientWidth*devicePixelRatio/600)*1.2)));
   const holder=this.holder=div('depth-frame');holder.dataset.plate=this.id;holder.setAttribute('aria-hidden','true');
   const world=this.world=div('depth-world');holder.append(world);
   const comp=canvas(600*R,H*R),g=ctx(comp);g.drawImage(el,0,0,comp.width,comp.height);
   const planes=this.planes=this.dec.layers.map(m=>makeLayer(comp,m,R,600,H));
   g.save();g.globalCompositeOperation='destination-over';g.drawImage(el,0,0,comp.width,comp.height);g.restore();
   planes.push({view:comp,b:{x:0,y:0,w:600,h:H},label:'Задник',z:-.27});
   for(const L of [...planes].reverse()){
     const c=L.view,b=L.b;c.className='depth-plane';c.dataset.part=L.label;c.dataset.z=L.z;
     if(L.bend)c.dataset.movement=L.bend;
     at(c,{left:b.x/6+'%',top:b.y/H*100+'%',width:b.w/6+'%',height:b.h/H*100+'%'});
     if(L.rotate) c.style.transformOrigin=((L.rotate[0]-b.x)/b.w*100)+'% '+((L.rotate[1]-b.y)/b.h*100)+'%';
     world.append(c)
   }
   const d=Math.min(R,1.7),fog=canvas(600*d,H*d);
   fog.className='depth-light';world.append(fog);
   this.effects=ctx(fog);this.effects.scale(d,d);
   el.after(holder);
   this.layout();this.draw(0)
 }
 layout(){
   let el=this.el,w=el.clientWidth,h=el.clientHeight;
   const style=getComputedStyle(el),zoom=style.objectFit==='contain'?Math.min:Math.max;
   const [pxx,pyy]=style.objectPosition.split(' ').map(v=>v?.includes('%')?parseFloat(v)/100:.5);
   const p=zoom(w/600,h/this.H);
   const left=(w-p*600)*pxx,top=(h-p*this.H)*(pyy??.5);
   const aw=Math.min(w,p*600),ah=Math.min(h,p*this.H);
   at(this.holder,{left:px(el.offsetLeft+Math.max(0,left)),top:px(el.offsetTop+Math.max(0,top)),width:px(aw),height:px(ah)});
   const over=1.04;
   this.scale=p*over;
   at(this.world,{width:px(p*600*over),height:px(p*this.H*over),left:px(Math.min(0,left)-(over-1)*300*p),top:px(Math.min(0,top)-(over-1)*this.H*.5*p)});
   this.aim()
 }
 aim(){
   const b=this.holder.getBoundingClientRect(),rx=(pointer.x-b.left)/b.width,ry=(pointer.y-b.top)/b.height;
   let px=0,py=0;
   if(rx>=0&&rx<=1&&ry>=0&&ry<=1){px=rx*2-1;py=ry*2-1}
   xTo=px;yTo=py;
   scrollToY=clamp((innerHeight-b.top*2-b.height)/Math.max(innerHeight,b.height));
   if(this.el.id==='plate'){
     const area=q('#page');
     if(area&&area.scrollHeight>area.clientHeight&&area.clientHeight>0)scrollToY+=clamp(area.scrollTop/Math.max(1,area.scrollHeight-area.clientHeight),0,1)*.86
   }
 }
 draw(dt){
   const t=this.t+=dt;
   const [dx,dy,period,phase]=this.dec.camera;
   const u=t*TAU/period+phase;
   const smooth=1-Math.exp(-dt*5.25);
   x+=(xTo-x)*smooth;y+=(yTo-y)*smooth;scrollY+=(scrollToY-scrollY)*smooth;
   const shiftX=-dx*(.8*sin(u)+.2*sin(2.07*u))-(mobile.matches?4.6:4.15)*x;
   const shiftY=dy*cos(u*1.41)-y*2.7+scrollY*1.52;
   for(const L of this.planes){
     L.tx=L.z*shiftX;
     L.ty=L.z*shiftY+(L.float?sin(t*TAU/L.float[1])*L.float[0]:0);
     if(L.bend)wave(L,t);
     let rotation=L.rotate?sin(t*TAU/L.rotate[3])*L.rotate[2]:L.float ? .18*sin(t*TAU/L.float[1]+1.1):0;
     L.view.style.transform=xy(this.scale*L.tx,this.scale*L.ty)+(rotation?' rotate('+rotation.toFixed(4)+'deg)':'')
   }
   air(this,t)
 }
 remove(){
   this.holder.remove();
   this.world.querySelectorAll('canvas').forEach(x=>{x.width=x.height=1});
   for(let p of this.planes)if(p.src){p.src.width=p.src.height=1}
   this.planes.length=0;
 }
}
function stop(){
 cancelAnimationFrame(frame);frame=0;previous=0;
}
function dispose(){stop();current?.remove();current=null}
function animate(now){
 if(current?.el?.id==='plate' && (q('#voice')?.paused||q('#stage')?.dataset.reel&&q('#stage')?.dataset.reel!==current.id)){stop();return}
 frame=0;if(!current||!on||document.hidden||hasLeft||dialog?.open)return;
 if(now-previous>=38||!previous){
    current.draw(previous?Math.min(.11,(now-previous)*.001):0);previous=now
 }
 frame=requestAnimationFrame(animate)
}
function update(){
 slot=0;
 if(!on){dispose();return}
 if(document.hidden||hasLeft||dialog?.open){stop();return}
 const el=plates.find(e=>e.complete&&e.naturalWidth&&A[key(e)]&&inside(e));
 if(!el){dispose();return}
 if(!current||current.el!==el||current.id!==key(el)){
   dispose();
   try{current=new Diorama(el)}
   catch(error){el.parentElement.querySelector('.depth-frame')?.remove();console.warn('Режим без движения:',error);return}
 }else current.layout();
 if(!frame)frame=requestAnimationFrame(animate)
}
function schedule(){if(!slot)slot=requestAnimationFrame(update)}
function refresh(){
  root.classList.toggle('still',!on);sw.hidden=false;
  sw.setAttribute('aria-pressed',String(on));
  sw.title=on?'Остановить движение иллюстраций (D)':'Включить движение иллюстраций (D)';
  sw.setAttribute('aria-label',sw.title);
  if(!on)dispose();else schedule()
}
function toggle(){on=!on;try{localStorage.setItem(stateKey,on?'play':'stop')}catch{}refresh()}
sw.addEventListener('click',toggle);
q('#voice')?.addEventListener('play',schedule);document.addEventListener('atlas:cut',schedule);
pref.addEventListener('change',()=>{if(pref.matches){on=false;refresh()}});
document.addEventListener('keydown',e=>{
 if(e.code==='KeyD'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&!e.defaultPrevented&&!dialog?.open&&!e.target.closest('input,textarea,select,[contenteditable=true]')){
   e.preventDefault();toggle()
 }
});
document.addEventListener('pointermove',ev=>{if(on&&current)move(ev.clientX,ev.clientY)},{passive:true});
document.addEventListener('pointerdown',ev=>{if(on&&current)move(ev.clientX,ev.clientY)},{passive:true});
for(let ev of ['pointercancel','pointerup','pointerleave'])document.addEventListener(ev,e=>{if(e.pointerType!=='mouse'||ev==='pointerleave')move(NaN,NaN)},{passive:true});
document.addEventListener('scroll',()=>current?.aim(),{capture:true,passive:true});
window.addEventListener('resize',schedule,{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else schedule()});
window.addEventListener('pagehide',()=>{hasLeft=true;dispose()});
window.addEventListener('pageshow',()=>{hasLeft=false;schedule()});
const ro=new ResizeObserver(schedule), io=new IntersectionObserver(schedule,{threshold:[0,.01,.5]});
for(const el of plates){
 ro.observe(el);io.observe(el);el.addEventListener('load',schedule);
 new MutationObserver(()=>{if(current?.el===el&&key(el)!==current.id)dispose();schedule()}).observe(el,{attributes:true,attributeFilter:['src']});
}
if(dialog)new MutationObserver(schedule).observe(dialog,{attributes:true,attributeFilter:['open']});
new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class']});
refresh()
})();
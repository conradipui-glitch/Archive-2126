/* Локальный монтаж «Подержите дверь»: звук задаёт точное время, чтение — место в тексте. */
(()=>{
'use strict';
const {catalog,shots,captions}=window.DOOR_REEL,media=window.DOOR_MEDIA,story=window.DOOR_STORY;
const target=document.getElementById('projector'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const surface=target.getContext?.('2d',{alpha:false}), still=document.getElementById('silentArt');
const q=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v)), f=v=>v-Math.floor(v), smooth=t=>(t=q(t),t*t*(3-2*t));
const pi=Math.PI,sin=Math.sin,cos=Math.cos,assets=new Map(),layers=new Map(),failed=new Set();
let last=null,repeat=null,key='',started=0,elapsed=0,epoch=0,clock=0,calm=false,hidden=true,desired=null,adapt=false,loadedKey='',invalidate=true;
let pointer={x:0,y:0,dx:0,dy:0};
const paths=k=>'plates/'+k+'.webp';
const findLast=(list,ok)=>{let i=list.length-1;while(i>0&&!ok(list[i]))i--;return i};
function layer(k,pic){
 const spec=catalog[k];
 if(!spec?.m||!window.LivingPaper||!pic)return null;
 if(layers.has(k))return layers.get(k);
 const buffer=document.createElement('canvas');
 try{
  const actor=LivingPaper.mount(buffer,pic,{
   width:1000,dx:spec.dx??9.5,dy:spec.dy??4.1,period:spec.period??18,maxPixels:1360,
   layers:spec.m.map(item=>({d:item[0],z:item[1],bend:item[2]||'still',amp:item[3]||0,period:item[4]||6.5}))
  });
  const result={actor,buffer};layers.set(k,result);
  if(layers.size>3){const [id,prev]=layers.entries().next().value;prev?.actor?.dispose();layers.delete(id)}
  return result
 }catch{layers.set(k,null);return null}
}
function picture(k,priority=false){
 if(failed.has(k))return null;
 let item=assets.get(k);
 if(!item){
  item=new Image();item.decoding='async';item.setAttribute('fetchpriority',priority?'high':'low');
  item.onload=()=>{if(desired&&(desired.id===k||desired.id+'-near'===k||desired.overlay===k||!loadedKey))redraw()};
  item.onerror=()=>{failed.add(k);if(desired&&(desired.id===k||desired.id+'-near'===k||!loadedKey))redraw()};
  assets.set(k,item);item.src=paths(k);
  if(assets.size>11){
   const omit=[desired?.id,desired?.overlay,loadedKey,desired?.id+'-near','fleets'];
   const evict=[...assets.keys()].find(n=>!omit.includes(n));if(evict)assets.delete(evict)
  }
 }
 return item.complete&&item.naturalWidth?item:null
}
function ready(s){
 const seq=shots[s.scene], state=media.voice[s.scene], live=s.timed&&state&&s.phase==='line';
 if(!seq)return null;
 const n=s.phase==='act'?seq.length-1:findLast(seq,item=>live&&item[3]!==null?item[3]<=s.time:item[0]<s.line||(item[0]===s.line&&item[1]<=s.char));
 const [line,char,id,at]=seq[n],meta=catalog[id],end=seq[n+1]?.[3]??state?.length;
 return {scene:s.scene,n,line,char,id,meta,at,end,live,overlay:meta?.front,tag:s.scene+':'+n+':'+id,cue:seq[n],seq}
}
function startShot(row){
 desired=row;key=row.tag;elapsed=0;epoch=0;loadedKey='';started=performance.now();
 picture(row.id,true);
 if(row.meta?.near)picture(row.id+'-near');
 if(row.overlay)picture(row.overlay);
 let upcoming=0;
 for(let i=row.n+1;i<row.seq.length&&upcoming<2;i++){
  const k=row.seq[i][2];if(k!==row.id){picture(k);upcoming++}
 }
 if(upcoming<2){
  const next=story[row.scene].next;
  if(shots[next])picture(shots[next][0][2]);
 }
 target.dataset.shot=row.id;
 target.dataset.cut=''+row.n;
 target.dataset.scene=row.scene;
 const desc=document.getElementById('shotDesc');if(desc)desc.textContent=row.meta.t;
 invalidate=true
}
function resize(){
 if(!surface)return;
 const box=target.getBoundingClientRect();
 const d=Math.min(devicePixelRatio||1,2,Math.sqrt(1760000/Math.max(1,box.width*box.height)));
 const w=Math.max(1,Math.round(box.width*d)),h=Math.max(1,Math.round(box.height*d));
 if(target.width!==w||target.height!==h){target.width=w;target.height=h;invalidate=true;adapt=true}
}
function glow(g,x,y,w,h,alpha,color='255,195,114'){
 if(alpha<.005)return;
 g.save();g.translate(x,y);g.scale(w,h);
 const l=g.createRadialGradient(0,0,0,0,0,1);
 l.addColorStop(0,'rgba('+color+','+alpha+')');l.addColorStop(1,'rgba('+color+',0)');
 g.fillStyle=l;g.fillRect(-1,-1,2,2);g.restore()
}
function glint(g,x,y,r,a,col){
 g.globalAlpha=q(a);g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,pi*2);g.fill();g.globalAlpha=1
}
function atmosphere(g,k,w,h,t,u){
 const a=catalog[k];if(!a||calm)return;
 const [px,py]=a.p,zone=a.zone||[q(px*.25),.08,.72,.68];
 const [x0,y0,dx,dy]=zone.map((n,i)=>n*(i%2?h:w));
 const wind=['water','apple','void','salt'].includes(a.fx);
 const count=wind?36:14, sea=a.fx==='water', fleck=a.fx==='apple', edge=sea?'#bbf4e3':fleck?'#fff1c8':'#ffdfaa';
 if(a.fx==='glass'||a.fx==='hush'||a.fx==='paper'){
  const sx=(a.beam?.[0]??px)*w,sy=(a.beam?.[1]??py)*h;
  glow(g,sx+w*.018*sin(t*.4),sy,w*.34,h*.38,.055+.017*sin(t*.51))
 }
 if(wind){
  const v=sea||a.fx==='void';
  glow(g,(px+.06*sin(.26*t))*w,py*h,w*.29,h*.31,.039+.027*sin(.58*t+.71),v?'150,234,242':'255,203,133')
 }
 for(let i=0;i<count;i++){
  const a=f(i*.618034+u*.094),b=f(i*.4721+.15);
  const pos=f(b+t*(sea?.033:fleck?.042:.014)+i*.016);
  const n=(sin(pos*pi)**2)*(.16+.27*(.5+.5*sin(i+t*.42)));
  const x=x0+dx*f(a+.019*sin(i*.27+t*.52)), y=y0+dy*(1-pos);
  const size=(.38+.77*f(i*.983))*w/720;
  if(i<14&&sea){
   g.fillStyle=edge;g.globalAlpha=n*.7;g.fillRect(x,y,size*6,size*.4);g.globalAlpha=1
  }else if(i<10&&fleck){
   g.save();g.translate(x,y);g.rotate(i+t*.45);g.fillStyle=edge;g.globalAlpha=n*.88;g.beginPath();g.ellipse(0,0,size*1.6,size*.6,0,0,pi*2);g.fill();g.restore()
  }else glint(g,x,y,size,n*1.15,edge)
 }
 if(a.ripple){
  const [x,y,r]=a.ripple;
  for(let i=0;i<3;i++){
   const p=f(t*.22+i/3);
   g.beginPath();g.ellipse(w*x,h*y,w*r*p,h*r*p*.57,-.1,0,pi*2);g.strokeStyle='rgba(190,230,220,'+(.35*sin(pi*p)**1.5)+')';g.lineWidth=.0011*w;g.stroke()
  }
 }
 if(a.glow){const [x,y,r]=a.glow;glow(g,x*w,y*h,r*w,r*h,.13*(1+.58*sin(.75*t)))}
}
function draw(pic,k,row,t,u){
 const g=surface,W=target.width,H=target.height,meta=catalog[k]||{p:[.5,.5],fx:'void'},p=meta.p;
 const ratio=W/H,imageRatio=pic.naturalWidth/pic.naturalHeight;
 const portrait=ratio<1.31,anchor=portrait?(meta.mobile||p):p;
 const drift=(meta.move??((row.n%2?.94:-.94))),phase=calm?.5:smooth(u);
 const nudge=calm?0:Math.min(.045,.037*(phase-.5)*drift+.005*pointer.x);
 const inset=calm?1:1.021+.042*(drift<0?1-phase:phase);
 const cover=Math.max(W/pic.naturalWidth,H/pic.naturalHeight),contain=Math.min(W/pic.naturalWidth,H/pic.naturalHeight);
 const fit=Math.min(cover,contain*(portrait?(meta.portraitFit??1.20):(meta.fit??1.16)));
 const w=pic.naturalWidth*fit*inset,h=pic.naturalHeight*fit*inset;
 const focalX=q(anchor[0],.07,.93),focalY=q(anchor[1],.09,.92);
 const left=(w<W?(W-w)*.5:q(W*.5-w*focalX+w*nudge,W-w,0));
 const top=(h<H?(H-h)*.49:q(H*.47-h*focalY+(calm?0:(phase-.5)*h*.016+h*pointer.y*.003),H-h,0));
 const isLast=last.phase==='act';
 g.save();g.fillStyle='#06101b';g.fillRect(0,0,W,H);
 const edge=meta.fx==='water'||meta.fx==='void'?'#102133':'#201c24';
 if(w<W||h<H){const wash=g.createLinearGradient(0,0,0,H);wash.addColorStop(0,'#08121c');wash.addColorStop(.52,edge);wash.addColorStop(1,'#060f19');g.fillStyle=wash;g.fillRect(0,0,W,H)}
 g.translate(left,top);g.beginPath();g.rect(0,0,w,h);g.clip();
 let source=pic;let layerCount=1;
 if(!calm&&meta.m){
  const rig=layer(k,pic);
  if(rig){rig.actor.render(t,{x:pointer.x,y:pointer.y});source=rig.buffer;layerCount+=meta.m.length}
 }
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
 g.drawImage(source,0,0,w,h);
 atmosphere(g,k,w,h,t,u);
 if(k===row.id&&(meta.near||meta.front)){
  const near=picture(meta.front||k+'-near');
  if(near){
   const [x=0,y=0,scale=1,opacity=1,depth=1]=meta.place||[];
   const deltaX=calm?0:w*(.018*sin(t*.31+.35)+.01*pointer.x-nudge*.45)*depth;
   const deltaY=calm?0:h*(.009*cos(t*.27)+.005*pointer.y)*depth;
   const width=w*scale,height=width*near.naturalHeight/near.naturalWidth;
   g.globalAlpha=opacity;g.drawImage(near,x*w+deltaX,y*h+deltaY,width,height);g.globalAlpha=1;layerCount++
  }
 }
 if(k===row.id&&!calm&&meta.glass){
  // When the camera crosses a window, one broad reflection travels only across that pane.
  const [x,y,pw,ph]=meta.glass;
  g.save();g.beginPath();g.rect(w*x,h*y,w*pw,h*ph);g.clip();
  const cx=w*(x+pw*(.12+.76*phase));const band=g.createLinearGradient(cx-w*.13,0,cx+w*.08,h*.08);
  band.addColorStop(0,'#fffada00');band.addColorStop(.52,'#fff9e50d');band.addColorStop(.62,'#fff6d51b');band.addColorStop(1,'#fffefa00');
  g.fillStyle=band;g.fillRect(0,0,w,h);g.restore()
 }
 g.restore();
 if(w<W||h<H){
  // Blend the crop edge itself, without stretching, mirroring or repeating the source.
  const x0=Math.max(0,left),x1=Math.min(W,w+left),y0=Math.max(0,top),y1=Math.min(H,h+top);
  if(w<W){
   let a=g.createLinearGradient(x0,0,x1,0);
   a.addColorStop(0,'#08101bea');a.addColorStop(.058,'#08101b00');a.addColorStop(.942,'#08101b00');a.addColorStop(1,'#08101bea');
   g.fillStyle=a;g.fillRect(x0,0,x1-x0,H)
  }
  if(h<H){
   let a=g.createLinearGradient(0,y0,0,y1);a.addColorStop(0,'#08111df4');a.addColorStop(.08,'#08111d00');a.addColorStop(.91,'#08111d00');a.addColorStop(1,'#07101bf8');
   g.fillStyle=a;g.fillRect(0,y0,W,y1-y0)
  }
 }
 if(target.dataset.rendered!==k){target.dataset.rendered=k}
 if(target.dataset.planes!==String(layerCount))target.dataset.planes=String(layerCount);
 if(target.dataset.motion!==(calm?'off':'on'))target.dataset.motion=calm?'off':'on';
 loadedKey=k
}
function selectArt(row){
 const wanted=picture(row.id,true);
 if(wanted)return [row.id,wanted];
 if(!failed.has(row.id)&&target.dataset.rendered&&target.dataset.scene===row.scene&&performance.now()-started<350&&!adapt)return [null,null];
 for(let i=row.n-1;i>=0;i--){
  const k=row.seq[i][2],cached=assets.get(k);
  if(cached?.naturalWidth)return [k,cached]
 }
 if(failed.has(row.id)&&row.n){const prev=row.seq[row.n-1][2],img=picture(prev);if(img)return [prev,img]}
 return ['fleets',picture('fleets')]
}
function render(s,force=false){
 if(!s||!shots[s.scene])return;
 hidden=false;last=s;
 const row=ready(s),now=performance.now();
 if(!row)return;
 const old=calm;calm=reduced.matches||s.motion===false;
 if(old!==calm){invalidate=true;pointer.x=pointer.y=0}
 if(key!==row.tag)startShot(row);
 if(force||invalidate)resize();
 if(!surface){target.hidden=true;still.hidden=false;const id=failed.has(row.id)?'fleets':row.id;if(still.dataset.shot!==id){still.dataset.shot=id;still.src=paths(id)}return}
 if(!invalidate&&!force){
  if(calm||s.phase==='act'||!s.playing||now-clock<1000/28)return
 }
 clock=now;
 if(row.live){elapsed=Math.max(0,s.time-row.at);epoch=0}
 else if(s.playing&&s.phase==='line'){
  if(epoch>0)elapsed+=Math.min(.10,(now-epoch)/1000);epoch=now
 }else epoch=0;
 const [id,pic]=selectArt(row);
 if(!pic){invalidate=true;return}
 // Scrubbing is deterministic; animated transitions are never replayed to catch up.
 const duration=row.live?Math.max(.5,row.end-row.at):9.2;
 const progress=calm?.5:row.live?q(elapsed/duration):.5-.5*cos(elapsed*pi/duration);
 if(!calm&&s.playing){pointer.x+=(pointer.dx-pointer.x)*.15;pointer.y+=(pointer.dy-pointer.y)*.15}
 draw(pic,id,row,elapsed,progress);
 invalidate=false;adapt=false
}
function redraw(){if(hidden||!last)return;invalidate=true;cancelAnimationFrame(repeat);repeat=requestAnimationFrame(()=>{if(!hidden&&last)render(last,true)})}
function hide(){
 hidden=true;desired=null;key='';epoch=0;last=null;loadedKey='';invalidate=true;target.removeAttribute('data-rendered');target.removeAttribute('data-shot');cancelAnimationFrame(repeat)
}
const inspect=()=>({shot:target.dataset.shot,rendered:target.dataset.rendered,planes:+target.dataset.planes||0,calm,loaded:assets.size,layers:layers.size,failures:failed.size});
window.addEventListener('resize',redraw);
if(window.ResizeObserver)new ResizeObserver(redraw).observe(target);
reduced.addEventListener?.('change',redraw);
window.addEventListener('pointermove',ev=>{
 if(ev.pointerType!=='mouse'||calm)return;
 pointer.dx=q(ev.clientX/innerWidth*2-1,-1,1);pointer.dy=q(ev.clientY/innerHeight*2-1,-1,1)
},{passive:true});
picture('01a',true);picture('01b');picture('fleets');
window.DoorLens={render,hide,reduced,inspect,redraw};
})();

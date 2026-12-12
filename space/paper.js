/* Living Atlas — paper-stage 1.0. No imports, timers, storage or network.
   Caller supplies a decoded, authorized image and the exact coordinates of the cutouts.
   This painter never decides what is a foreground object. See references/paper.md. */
(function(glob) {
'use strict';
const TAU=Math.PI*2;
const clip=(x,l,h)=>Math.max(l,Math.min(h,x));
const num=(n,d=0)=>Number.isFinite(n)?Number(n):d;
function surface(w,h){
 const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c
}
function get(c){const g=c.getContext('2d');if(!g)throw Error('Canvas 2D unavailable');return g}
function size(pic){
 const w=pic?.naturalWidth||pic?.videoWidth||pic?.width,h=pic?.naturalHeight||pic?.videoHeight||pic?.height;
 if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)throw Error('Load the illustration before mounting.');
 return [w,h]
}
function crop(d,W,H,pad){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
 svg.setAttribute('aria-hidden','true');svg.style.cssText='position:fixed;inset:0;visibility:hidden;width:0;height:0;pointer-events:none';
 path.setAttribute('d',d);svg.appendChild(path);document.body.appendChild(svg);
 let b;try{b=path.getBBox()}finally{svg.remove()}
 if(!b.width||!b.height||b.x>=W||b.y>=H||b.x+b.width<=0||b.y+b.height<=0)throw Error('A mask is empty or outside the image.');
 const x=Math.max(0,Math.floor(b.x-pad)),y=Math.max(0,Math.floor(b.y-pad));
 return {x,y,w:Math.min(W,Math.ceil(b.x+b.width+pad))-x,h:Math.min(H,Math.ceil(b.y+b.height+pad))-y,b}
}
// Pull neighbouring paint under the rim, never through an entire foreground shape.
function rim(cut,box,scale,radius){
 const x=Math.floor(box.x*scale),y=Math.floor(box.y*scale),w=Math.ceil(box.w*scale),h=Math.ceil(box.h*scale);
 const patch=surface(w,h),t=get(patch),p=get(cut);
 p.save();p.beginPath();p.rect(x,y,w,h);p.clip();p.globalCompositeOperation='destination-over';
 for(let delta=1;delta<radius*scale;delta*=1.83){
  t.clearRect(0,0,w,h);t.drawImage(cut,x,y,w,h,0,0,w,h);
  for(let n=0;n<8;n++){
   const a=n*TAU/8;p.drawImage(patch,x+delta*Math.cos(a),y+delta*Math.sin(a))
  }
 }
 p.restore();patch.width=patch.height=1;
}
function flex(L,t){
 const {raw,cloth,kind,rate,amp,box,scale}=L;
 if(!cloth)return raw;
 const g=get(cloth),w=raw.width,h=raw.height,vertical=kind==='flag'||kind==='paper';
 const max=vertical?w:h;
 const root=(vertical?box.b.x-box.x:box.b.y-box.y)*scale;
 const length=(vertical?box.b.width:box.b.height)*scale;
 const step=Math.max(1,Math.round(scale*(kind==='sea'?1.25:1.75)));
 const angle=TAU*t/rate;
 g.clearRect(0,0,w,h);
 for(let i=0;i<max;i+=step){
  const u=clip((i-root)/length,0,1),k=i/scale,span=Math.min(step,max-i);
  let d=0;
  if(kind==='sea')d=amp*scale*(.48+.52*u)*(.61*Math.sin(k*.46+angle)+.36*Math.cos(k*.24-angle*2));
  else d=amp*scale*u*(.79*Math.sin(angle-u*TAU)+.21*Math.sin(angle*2-u*TAU*1.7));
  if(vertical)g.drawImage(raw,i,0,span,h,i,d,span,h);
  else g.drawImage(raw,0,i,w,span,d,i,w,span)
 }
 return cloth;
}
function mount(canvas,pic,config={}){
 if(!document.body||!glob.Path2D||!canvas?.getContext)throw Error('A canvas, body and Path2D are required.');
 const [pw,ph]=size(pic),W=num(config.width,pw),H=W*ph/pw;
 if(W<=0||W>100000||H<1||H>100000)throw Error('Invalid source coordinate system.');
 const S=Math.min(1,clip(num(config.maxPixels,2048),64,4096)/Math.max(pw,ph)),r=pw*S/W;
 const ow=Math.ceil(W*r),oh=Math.ceil(H*r),cut=surface(ow,oh),g=get(cut);
 const dx=clip(num(config.dx,num(config.camera?.[0],W*.007)),0,W*.04),dy=clip(num(config.dy,num(config.camera?.[1],H*.006)),0,H*.04);
 const period=clip(num(config.period,num(config.camera?.[2],18)),2,300),layers=[];
 if(!Array.isArray(config.layers)||!config.layers.length||config.layers.length>24)throw Error('Provide 1 to 24 front-to-back masks.');
 g.drawImage(pic,0,0,ow,oh);
 let estimated=ow*oh*3;
 for(const spec of config.layers){
  if(typeof spec?.d!=='string'||!spec.d.trim())throw Error('Missing SVG path d.');
  const z=clip(num(spec.z,0),-1,2),amp=clip(num(spec.amp,num(spec.a,0)),0,W*.015);
  const radius=Math.max(dx,dy)*(Math.abs(z)+.5)+amp+2/r,box=crop(spec.d,W,H,radius+4/r);
  const kind=spec.bend||'still';
  if(!['still','flag','paper','cloth','sea'].includes(kind))throw Error('Unknown material.');
  estimated+=box.w*box.h*r*r*(kind==='still'?1:2);
  if(estimated>42000000)throw Error('Reduce maxPixels or the area of masks.');
  const raw=surface(box.w*r,box.h*r),q=get(raw),shape=new Path2D(spec.d);
  q.save();q.setTransform(r,0,0,r,-box.x*r,-box.y*r);q.clip(shape,'evenodd');q.drawImage(cut,0,0,W,H);q.restore();
  g.save();g.scale(r,r);g.globalCompositeOperation='destination-out';g.fill(shape,'evenodd');
  g.strokeStyle='#000';g.lineJoin='round';g.lineWidth=clip(num(spec.rim,1.15/r),0,5/r);
  if(g.lineWidth>0&&spec.rim!==0)g.stroke(shape);
  g.restore();
  rim(cut,box,r,radius);
  layers.push({box,z,amp,kind,rate:clip(num(spec.period,num(spec.tempo,6)),.5,120),raw,cloth:kind!=='still'?surface(raw.width,raw.height):null,scale:r});
 }
 if(config.clean){
   const [cw,ch]=size(config.clean);if(Math.abs(cw/ch-pw/ph)>.001)throw Error('Clean plate aspect ratio does not match.');
   g.clearRect(0,0,ow,oh);g.drawImage(config.clean,0,0,ow,oh)
 }else{g.save();g.globalCompositeOperation='destination-over';g.drawImage(pic,0,0,ow,oh);g.restore()}
 canvas.width=ow;canvas.height=oh;
 const out=get(canvas),U=1+2*Math.max(dx/W,dy/H)*.38+.011;
 let disposed=false;
 function render(sec,options={}){
  if(disposed)throw Error('Disposed stage.');
  const t=Math.max(0,num(sec)),a=t*TAU/period;
  const x=dx*(.8*Math.sin(a)+.2*clip(num(options.x),-1,1));
  const y=dy*(.7*Math.cos(a*2)+.3*clip(num(options.y),-1,1));
  out.clearRect(0,0,ow,oh);
  if(options.still){out.drawImage(pic,0,0,ow,oh);return}
  out.save();out.translate((1-U)*ow*.5,(1-U)*oh*.5);out.scale(r*U,r*U);
  out.drawImage(cut,-.27*x,-.27*y,W,H);
  for(let i=layers.length-1;i>=0;i--){
   const L=layers[i],b=L.box,v=flex(L,t);
   out.drawImage(v,b.x+x*L.z,b.y+y*L.z,v.width/r,v.height/r)
  }out.restore()
 }
 function dispose(){
  disposed=true;cut.width=cut.height=1;
  for(const x of layers){x.raw.width=x.raw.height=1;if(x.cloth)x.cloth.width=x.cloth.height=1}
  layers.length=0
 }
 render(0,{still:true});return Object.freeze({render,dispose,width:ow,height:oh})
}
glob.LivingPaper=Object.freeze({mount});
})(window);

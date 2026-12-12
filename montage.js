/* Видеоряд из 10 авторских листов. Каждый фрагмент хранит собственную
   оптическую ось. При перемотке лучи, круги на воде и блики повторимы. */
(function livingAtlas(){
'use strict';
const q=s=>document.querySelector(s), make=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls}),
  {art,shots,marks}=window.LIVING_ATLAS, sin=Math.sin,cos=Math.cos,PI=Math.PI,
  tau=PI*2, clamp=(n,m=0,M=1)=>Math.min(M,Math.max(m,n)),
  smooth=n=>(n=clamp(n),n*n*(3-2*n)), fract=n=>n-Math.floor(n);
const root=document.documentElement, stopped=()=>root.classList.contains('still');
const tiles=new Map(), failures=new Set();let repaint=()=>{};
function url(k){return art[k]?'./images/reel/'+k[0]+'.webp':'./images/'+k+'.png'}
function picture(k){
  if(!k)return;
  const path=url(k);
  let img=tiles.get(path);
  if(!img){
    img=new Image();img.decoding='async';img.onload=()=>repaint();img.onerror=()=>{failures.add(path);console.warn('Пропущен кадр',path);repaint()};img.src=path;
    tiles.set(path,img);
    if(tiles.size>7)tiles.delete(tiles.keys().next().value)
  }
  return img.complete&&img.naturalWidth?img:null
}
function line(g,xy,c,w,alpha){
  g.globalAlpha=clamp(alpha);g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(xy[0],xy[1]);
  for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);g.stroke();
}
function glow(g,x,y,w,h,alpha,c='255,220,149'){
  if(alpha<.001)return;
  g.save();g.translate(x,y);g.scale(w,h);
  let a=g.createRadialGradient(0,0,0,0,0,1);
  a.addColorStop(0,'rgba('+c+',.93)');a.addColorStop(.42,'rgba('+c+',.35)');a.addColorStop(1,'rgba('+c+',0)');
  g.globalAlpha=clamp(alpha);g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore()
}
const rivers={a2:[313,251,103,64],a4:[706,170,45,33],b1:[461,193,166,35],c1:[60,428,691,75],d2:[512,208,92,93],d3:[226,203,385,132],e1:[594,129,148,27],f1:[217,284,137,47],f3:[151,154,101,64],g1:[358,201,222,102],h2:[166,259,119,63],h3:[621,396,124,64],i3:[417,242,166,17],j2:[382,328,122,84]};
function sea(g,k,t){
  const [x,y,w,h]=rivers[k];
  const n=Math.min(65,Math.floor(w*h/210+12));
  for(let i=0;i<n;i++){
    const u=fract(.6180339*i+.1),v=fract(i*.395734+.024);
    const ox=x+w*u+sin(i+t*.75)*4,oy=y+v*h+sin(i*4.8+.9*t)*.91;
    const s=clamp(sin(i*1.6+t*(1.3+u)))**3;
    if(s<.015)continue;
    const len=(v*9+2)*s+.7;
    line(g,[ox-len,oy+.22,ox,oy-.2,ox+len*.6,oy+.5],k==='d2'?'#d9ecff':'#ffe6c0',.38+v*1.1,s*(k==='d3'?.22:.57));
    if(i%4===0)glow(g,ox,oy,5.2,2.1,s*.35)
  }
}
function humid(g,k,t){
  const x=k==='i3'?130:k==='b1'?279:550;
  glow(g,x+sin(t*.119)*234,95+cos(t*.16)*29,350,146,.115,'233,235,222');
  glow(g,x+cos(t*.138)*257,242+sin(t*.13)*30,250,51,.105,'247,228,197');
  if(k==='d3'){
     glow(g,327+sin(t*.19)*211,213+cos(t*.18)*61,205,118,.37,'16,46,53');
     glow(g,474+sin(t*.19)*211,193+cos(t*.18)*61,157,87,.26,'16,46,53')
  }
}
function dust(g,t,k){
  const x0=k==='h4'||k==='b3'||k==='b2'?154:k==='j1'?229:396;
  glow(g,x0+sin(t*.29)*18,176,238,261,.16+.05*sin(.62*t));
  const beam=g.createLinearGradient(0,0,0,480);
  beam.addColorStop(0,'#ffecb7');beam.addColorStop(1,'#ffdfa000');
  for(let j=0;j<4;j++){
    const x=x0+(j-2)*22+sin(j*3+t*.31)*9;
    g.globalAlpha=.026+.014*sin(t*.4+j);g.fillStyle=beam;g.beginPath();g.moveTo(x,0);g.lineTo(x+240,460);
    g.lineTo(x+256+j*30,460);g.lineTo(x+16,0);g.closePath();g.fill()
  }
  for(let i=0;i<48;i++){
    let u=fract(i*.715+t/(16+i%25)),h=fract(i*.37863);
    const a=sin(PI*u)**1.5*(.48+.38*sin(i*1.83+t*.93));
    if(a<.03)continue;
    let x=x0+245*(1-u)+(h-.5)*291+sin(i+t*.4)*10,y=490*(1-u)-15+sin(t*.7+i)*2;
    g.globalAlpha=a;g.fillStyle='#ffecc2';g.beginPath();g.arc(x,y,.4+h*.9,0,tau);g.fill();
    if(i%3===0)glow(g,x,y,4.2,4.2,a*.51)
  }
}
function ripple(g,k,t){
  let shift=k==='d1'?-3.3:2;
  for(let i=0;i<139;i++){
    const u=fract(i*.6184+t*(.64+.047*(i%6))),x=fract(i*.3478)*820-25+shift*u*10,y=u*579-31;
    if(k==='g2'&&x>172&&y>65)continue;
    const f=clamp(sin(PI*u)*.175+.06*sin(i));
    line(g,[x,y,x+shift,y+10+i%6],'#dce2e5',.44+.24*(i%3),f)
  }
  if(k==='g2')return;
  for(let i=0;i<14;i++){
    const v=fract(t/(1.9+i*.021)+i*.214);g.strokeStyle='#feeec7';g.lineWidth=.85;g.globalAlpha=.38*sin(PI*v)*(1-v);
    let x=fract(i*.617+.12)*515+(k==='d1'?110:158), y=416+fract(i*.49703+.23)*84;
    g.beginPath();g.ellipse(x,y,1+v*24,.6+v*4.5,0,0,tau);g.stroke();
    if(v>.2){g.beginPath();g.ellipse(x,y,v*16,v*2.7,0,0,tau);g.stroke()}
  }
}
function leaf(g,k,t){
  // Тени листьев за границей листа, не конфетти поверх персонажей.
  g.save();g.translate(k==='a3'?540:94,19);g.rotate(sin(t*.9)*.055);
  for(let j=0;j<12;j++){
    const x=111*sin(j*1.56)+6*cos(t*.81+j*5.7),y=j*13+3.1*sin(t*1.2+j);
    g.save();g.translate(x,y);g.rotate(sin(t*.78+j)*.139+j*.25);glow(g,0,0,94,32,.2,'19,44,32');g.restore()
  }
  g.restore();glow(g,591+sin(t*.64)*51,113,218,137,.115+.061*sin(t*1.32));
}
function texture(g,k,t){
  const fx=art[k]?.[1];if(!fx)return;
  g.save();g.lineCap='round';
  if(rivers[k])sea(g,k,t);
  if(fx==='dust'||fx==='thread'||fx==='beam')dust(g,t,k);
  if(fx==='cloud')humid(g,k,t);
  if(fx==='rain')ripple(g,k,t);
  if(['leaves','breeze','sails','door','jetty'].includes(fx))leaf(g,k,t);
  if(fx==='night'||k==='h2'||k==='h3'){
    let x=k==='d2'?127:k==='h2'?92:179,y=k==='d2'?76:k==='h2'?102:49;
    glow(g,x,y,85,96,.24+.07*sin(2.3*t)+.06*cos(t*4.18));
    glow(g,x,y,14,19,.3+.11*sin(t*2.4));
  }
  if(fx==='paper'||fx==='glass'||fx==='lens'){
    let u=fract(t/10+.14),v=sin(PI*u)**2;
    g.save();if(fx==='lens'){g.beginPath();g.arc(375,228,53,0,tau);g.clip()}
    g.translate(u*810,197);g.rotate(.26);
    glow(g,0,0,fx==='paper'?137:42,510,.28*v);
    glow(g,-32,0,7,310,.19*v);g.restore()
  }
  if(fx==='thread'){
    for(let i=0;i<9;i++){
      let x=439+(i*24+11*sin(t*.74)),a=.28*sin((i+1)*.86+t)**4;
      line(g,[x,184,x+6,308],'#ffe4a9',.85,a)
    }
  }
  if(fx==='steam'){
    for(let i=0;i<16;i++){
      let u=fract(t*.184+i*.381966);
      let X=i%2?313:462,Y=i%2?228:194;
      glow(g,X-5+18*sin(i*.68+t*1.37+u*3),Y-u*168,8+u*19,28+u*24,.128*sin(PI*u),'255,244,221')
    }
  }
  if(fx==='hourglass'){
    for(let j=0;j<18;j++){const v=fract(j*.381966+t*.98);g.globalAlpha=.68;g.fillStyle='#ffe3a1';g.fillRect(152+.7*sin(j),203+v*94,1.3,1.75)}
    glow(g,583+sin(t*.7)*12,129,51,9,.48+.17*sin(t*2.15))
  }
  g.restore()
}
// Сетка ткани: меняется только полотнище, внешний край кадра неподвижен.
// В исходном рисунке выделены полотно флага, край ткани и парус.
// Каждая полоса складывается из трёх отрезков с общей подвижной кромкой.
const cloths={
 c3:[167,36,293,211,91,157,4.2], j4:[235,0,490,221,47,146,5.4],
 e1:[519,229,756,466,273,382,3.8], a4:[610,0,761,125,24,80,2.1], b3:[367,321,677,508,364,458,1.8]
};
function cloth(r,img,key,sec,X,Y,px,py){
 const q=cloths[key];if(!q)return;
 const [x0,y0,x1,y1,a,b,wave]=q,step=(x1-x0)/32;
 const u=sec*(key==='j4'?1.68:1.26),mode=key==='b3'||key==='e1';
 r.save();
 for(let i=0;i<32;i++){
   const k=i/32,x=x0+i*step;
   const amp=wave*sin(PI*k)**.9*Math.min(1,1.85*k);
   const v=amp*(sin(4.72*k-u)+.36*cos(8.7*k-u*1.78)),v2=v*.83+.37*amp*sin(6.7*k-u+.47);
   const sh=mode?.61:1;
   let y=[y0,a,b,y1],p=[y0,a+v*sh,b+v2*sh,y1];
   for(let j=0;j<3;j++){
     r.drawImage(img,X+x*px,Y+y[j]*py,(step+.85)*px,(y[j+1]-y[j]+.5)*py,x,y0+(p[j]-y0),step+.85,p[j+1]-p[j]+.5)
   }
 }
 r.restore()
}

function render(c,img,key,sec,u,project,alpha=1,calm=false){
  if(!img||alpha<.001)return;
  const meta=art[key],r=c.getContext('2d'),W=c.width,H=c.height,half=meta?2:1,idx=meta?Number(key.charAt(1))-1:0,
    sx=img.naturalWidth/half,sy=img.naturalHeight/half,crop=meta?8:0,dx=idx%2*sx+crop,dy=Math.floor(idx/2)*sy+crop;
  const a=meta?.[2]??.5,b=meta?.[3]??.5,ratio=W/H,v=calm?.5:smooth(u);
  const tilt=key.charCodeAt(0)%2===0?v:1-v;
  // Портрет: сохранены края и воздух сверху для титров. В узком окне фокус следует за предметом.
  const fit=project?(ratio<.87?Math.min(W/768*1.1,H/512):Math.min(Math.max(W/768,H/512),Math.min(W/768,H/512)*1.122)):Math.max(W/768,H/512);
  const s=fit*(calm?1:1.021+.042*tilt),w=768*s,h=512*s,
    x=w<W?(W-w)*.5:(W-w)*clamp(a+(tilt-.5)*.084,.2,.8),y=h<H?(H-h)*(ratio<.87?.56:.5):(H-h)*clamp(b+(v-.5)*.058,.2,.8);
  r.save();r.imageSmoothingEnabled=true;r.imageSmoothingQuality='medium';
  if(w<W||h<H){
    // Цветовые поля, а не ещё одна копия резкой иллюстрации за рамкой.
    r.globalAlpha=alpha;r.fillStyle='#081512';r.fillRect(0,0,W,H);
    r.globalAlpha=.22*alpha;r.drawImage(img,dx+sx*.17,dy+sy*.14,sx*.61,sy*.56,0,0,W,H);
    const v=r.createLinearGradient(0,0,0,H);v.addColorStop(0,'#071311cc');v.addColorStop(.48,'#0b1c19a1');v.addColorStop(1,'#03100de3');r.fillStyle=v;r.globalAlpha=alpha;r.fillRect(0,0,W,H)
  }
  r.globalAlpha=alpha;r.translate(x,y);r.scale(s,s);r.beginPath();r.rect(0,0,768,512);r.clip();
  r.drawImage(img,dx,dy,sx-crop*2,sy-crop*2,0,0,768,512);
  if(!calm&&alpha>.93){cloth(r,img,key,sec,dx,dy,(sx-crop*2)/768,(sy-crop*2)/512);texture(r,key,sec)}
  r.restore()
}
function size(canvas){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return false;
  const d=Math.min(2,window.devicePixelRatio||1,Math.sqrt(2350000/(w*h)));
  const W=Math.round(w*d),H=Math.round(h*d);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  return true
}


const host=q('#stage');
if(host){
  const voice=q('#voice'),plate=q('#plate'),seek=q('#seek'),dlg=q('#dialog'),body=document.body,
    film=make('canvas','reel-canvas'),overlay=make('aside','atlas-print'),bar=make('div','cut-nav');
  film.setAttribute('role','img');film.setAttribute('aria-label','Иллюстрация к рассказу');
  overlay.hidden=true;overlay.setAttribute('aria-label','Схема к текущей фразе');
  bar.setAttribute('role','group');bar.setAttribute('aria-label','Планы внутри главы');
  bar.innerHTML='<button type="button" class="cut-prev" title="Предыдущий кадр" aria-label="Предыдущий кадр"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 4l-6 6 6 6"/></svg></button><span class="cut-count"></span><button type="button" class="cut-next" title="Следующий кадр" aria-label="Следующий кадр"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4l6 6-6 6"/></svg></button>';
  q('#expand').before(bar);host.append(film,overlay);
  const title=bar.querySelector('span'),prev=bar.firstElementChild,next=bar.lastElementChild;
  const plans={};
  for(const [id,p] of Object.entries(shots)){
    const c=CUES[id],at=n=>n===0?0:c.cues[n]?.[0]??c.seconds;
    plans[id]={
      view:p.map(([n,key],k)=>({n,key,start:at(n),end:at(p[k+1]?.[0]),desc:art[key]?.[0]||STORY[+key-1].alt})),
      marks:marks[id].map(([n,end,name,side,...j])=>({name,side,start:at(n),end:at(end),changes:[at(n),...j.map(at)]}))
    };
  }
  let raf=0,last=0,ink='',shown='',waiting=null,dirty=true,seekGuard=-1;
  function showMark(id,plan,t,quiet){
    let m=plan.marks.find(m=>t>=m.start-.001&&t<m.end-.001);
    if(!m){
      if(ink){ink='';overlay.hidden=true;overlay.innerHTML='';host.removeAttribute('data-ink');host.removeAttribute('data-side')}
      return
    }
    const step=Math.max(0,m.changes.findLastIndex(x=>x<=t+.001)),sig=[id,m.name,step].join('-');
    const t0=m.changes[step],progress=quiet||seekGuard>=t0-.001?1:smooth((t-t0+.04)/.76);
    if(ink!==sig){
      const o=window.archiveInk(m.name,step);
      if(!o)return;
      const refs=o.refs.map(n=>'<button type="button" class="ink-link" data-ref="'+n+'" title="'+SOURCES[n][2]+'" aria-label="Открыть источник '+n+'. '+SOURCES[n][2]+'">['+n+']</button>').join('');
      overlay.innerHTML='<div class="ink-head"><span>'+o.title+'</span><span class="ink-index">'+refs+'</span></div><svg class="ink-body" viewBox="0 0 320 92" role="img"></svg>';
      let svg=overlay.querySelector('svg');
      svg.innerHTML=o.body;svg.setAttribute('aria-label',o.title+'. '+Array.from(svg.querySelectorAll('text')).map(n=>n.textContent).join('. '));
      ink=sig;overlay.dataset.mark=m.name;overlay.dataset.step=step;overlay.hidden=false;host.dataset.ink=m.name;host.dataset.side=m.side;
    }
    const appear=quiet||seekGuard>=m.start-.001?1:smooth((t-m.start+.08)/.41);
    overlay.style.setProperty('--reveal',String((1-progress).toFixed(3)));
    overlay.style.opacity=String(appear.toFixed(3));
    overlay.style.transform=quiet?'none':'translateY('+((1-appear)*4).toFixed(2)+'px)';
    // Все точки существуют с первой секунды; при реплике меняется только принадлежность.
    if(m.name==='objects'||m.name==='seats'){
      const mix=(r,g,b)=>'rgb('+[193+(r-193)*progress,205+(g-205)*progress,196+(b-196)*progress].map(Math.round).join(',')+')';
      overlay.style.setProperty('--warm',mix(255,210,140));overlay.style.setProperty('--cool',mix(148,221,210));
    }
  }
  function showPicture(id,plan,j,t,quiet){
    let cut=plan.view[j],before=plan.view[j-1],after=plan.view[j+1],key=cut.key;
    const run=body.classList.contains('project'),stamp=id+'-'+j,raw=key===id,
      u=clamp((t-cut.start)/(cut.end-cut.start)),dur=Math.min(.57,(cut.end-cut.start)*.13),
      blend=quiet||!before||seekGuard>=cut.start-.001||t-cut.start>=dur?1:smooth(Math.max(.02,(t-cut.start)/dur));
    if(stamp!==shown){
      title.innerHTML='<span class="cut-label">Кадр </span>'+(j+1)+'<span aria-hidden="true"> / </span><span class="sr-cut"> из </span>'+plan.view.length;
      title.title=cut.desc;prev.disabled=j===0;next.disabled=j===plan.view.length-1;
      film.setAttribute('aria-label',cut.desc);host.dataset.reel=key;host.dataset.cut=String(j+1);shown=stamp;
      document.dispatchEvent(new Event('atlas:cut'));
    }
    const current=picture(key);
    if(after)picture(after.key);
    if(raw&&blend===1||!current){
      film.style.opacity='0';film.setAttribute('aria-hidden','true');plate.removeAttribute('aria-hidden');return
    }
    if(!size(film))return;
    const engine=film.getContext('2d');engine.clearRect(0,0,film.width,film.height);
    let earlier=before&&blend<1?picture(before.key):null;
    const under=earlier&&before.key===id;
    const oldOnly=raw&&earlier;
    if(earlier&&!under)render(film,earlier,before.key,t,1,run,1,quiet);
    if(!oldOnly)render(film,current,key,t,u,run,under||!earlier?1:blend,quiet);
    film.style.opacity=String(oldOnly?1-blend:under?blend:1);
    film.removeAttribute('aria-hidden');plate.setAttribute('aria-hidden','true');
  }
  function tick(now){
    raf=0;
    const id=plate.dataset.scene,plan=plans[id];
    if(body.classList.contains('cover')||document.hidden||!plan){shown='';return}
    const playing=!voice.paused&&!voice.ended&&!dlg.open,calm=stopped();
    if(dirty||!last||now-last>=40){
      last=now;dirty=false;
      const t=waiting?.id===id?waiting.t:(voice.currentTime||0),j=Math.max(0,plan.view.findLastIndex(c=>c.start<=t+.001));
      const quiet=calm||voice.seeking;
      showMark(id,plan,t,quiet);showPicture(id,plan,j,t,calm);
    }
    if(playing&&!raf&&!calm)raf=requestAnimationFrame(tick)
  }
  function wake(){dirty=true;if(!raf)raf=requestAnimationFrame(tick)}
  function move(dir){
    let id=plate.dataset.scene,plan=plans[id];if(!plan)return;
    const t=waiting?.id===id?waiting.t:(voice.currentTime||0);
    const j=Math.max(0,plan.view.findLastIndex(c=>c.start<=t+.001)),n=plan.view[j+dir];
    if(!n)return;
    if(voice.readyState===0){waiting={id,t:n.start};wake();return}
    seek.max=String(voice.duration||CUES[id].seconds);seek.value=String(n.start);
    seek.dispatchEvent(new Event('input',{bubbles:true}));
    voice.currentTime=n.start;seekGuard=n.start;wake()
  }
  prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
  voice.addEventListener('loadedmetadata',()=>{if(waiting&&waiting.id===plate.dataset.scene)voice.currentTime=waiting.t;waiting=null;wake()});
  voice.addEventListener('seeking',()=>{seekGuard=voice.currentTime||0;wake()});
  for(let n of ['start','play','playing','pause','timeupdate','seeked','ended','ratechange','durationchange','emptied'])voice.addEventListener(n,wake);
  const sceneUpdate=new MutationObserver(()=>{waiting=null;seekGuard=-1;shown='';ink='';overlay.hidden=true;host.removeAttribute('data-ink');host.removeAttribute('data-side');film.style.opacity='0';wake()});
  sceneUpdate.observe(plate,{attributes:true,attributeFilter:['data-scene']});
  const watch=new MutationObserver(wake);
  for(const x of [root,body,dlg])watch.observe(x,{attributes:true,attributeFilter:['class','open']});
  new ResizeObserver(wake).observe(host);
  document.addEventListener('visibilitychange',wake);window.addEventListener('pageshow',wake);window.addEventListener('resize',wake,{passive:true});seek.addEventListener('input',wake);
  repaint=wake;wake()
}else{
  // Художественный рассказ не имеет фонограммы: привязка к месту чтения.
  // Иллюстрация появляется вслед за соответствующим абзацем, без таймера перелистывания.
  const story=[
    [1,'Был апрель','g1','После ледохода','Иртыш · апрель 2126'],
    [2,'На «Ласточку» можно','g2','Без заявки','Один жетон вместо брони'],
    [3,'На правом берегу сошли','g3','Девять минут','До обратного рейса'],
    [4,'— Теперь нормально','g4','Один рубанок','Голос Юрия Павловича'],
    [5,'Последний вариант я нашла','h1','У Веры на стойке','Зачем жетону отверстие?'],
    [6,'— По четвергам мы возим','h2','У склада','Речной путь'],
    [6,'«Я знаю. Тебе место.','h3','Седьмое место','На динамике']
  ];
  let ticking=0,last=0;const still=stopped;
  const selected=new Set();
  const io=new IntersectionObserver(events=>{
    for(const entry of events){let el=entry.target;if(entry.isIntersecting)selected.add(el);else selected.delete(el)}
    refresh()
  },{rootMargin:'140px 0px'});
  function refresh(){if(!ticking)ticking=requestAnimationFrame(draw)}
  function draw(now){
    ticking=0;if(document.hidden)return;
    if(!last||now-last>45||still()){
      for(const canvas of selected){
        const k=canvas.dataset.paint,im=picture(k);if(!im||!size(canvas))continue;
        const t=still()?0:now/1000;render(canvas,im,k,t,.5+.42*sin(t*.17),false,1,still());
      }
      last=now
    }
    if(!still()&&selected.size)refresh()
  }
  repaint=()=>{last=0;refresh()};
  for(const [chapter,start,k,title,sub] of story){
    const p=[...document.querySelectorAll('#n0'+chapter+' .prose p')].find(x=>x.textContent.trim().startsWith(start));
    if(!p)continue;
    const f=make('figure','reel-fiction'),c=make('canvas','fiction-image'),caption=make('figcaption','fiction-tag');
    c.setAttribute('role','img');c.setAttribute('aria-label',art[k][0]);c.dataset.paint=k;
    caption.innerHTML='<span>'+title+'</span><span>'+sub+'</span>';
    f.append(c,caption);p.after(f);io.observe(c)
  }
  new MutationObserver(repaint).observe(root,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',repaint);window.addEventListener('resize',repaint,{passive:true});window.addEventListener('pageshow',repaint);
}
})();

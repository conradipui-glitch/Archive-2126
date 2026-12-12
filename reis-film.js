/* «Рейс без заявки» · контактные листы художника и кинокадры со своим временем. */
(function livingAtlas(){
'use strict';
const q=s=>document.querySelector(s), make=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls}),
  {art}=window.LIVING_ATLAS, sin=Math.sin,cos=Math.cos,PI=Math.PI,
  tau=PI*2, clamp=(n,m=0,M=1)=>Math.min(M,Math.max(m,n)),
  smooth=n=>(n=clamp(n),n*n*(3-2*n)), fract=n=>n-Math.floor(n);
const root=document.documentElement, stopped=()=>root.classList.contains('still');
const tiles=new Map(), failures=new Set();let repaint=()=>{},redraw=()=>{};
function url(k){return art[k]?'./images/reel/'+k[0]+'.webp':'./images/'+k+'.png'}
function picture(k){
  if(!k)return;
  const path=url(k);
  let img=tiles.get(path);
  if(!img){
    img=new Image();img.decoding='async';img.onload=()=>(repaint(),redraw());img.onerror=()=>{failures.add(path);console.warn('Пропущен кадр',path);(repaint(),redraw())};img.src=path;
    tiles.set(path,img);
    if(tiles.size>11)tiles.delete(tiles.keys().next().value)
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
  if(alpha>.3)riverLight(r,key,sec,calm);
  r.restore()
}
function size(canvas){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return false;
  const d=Math.min(2,window.devicePixelRatio||1,Math.sqrt(2350000/(w*h)));
  const W=Math.round(w*d),H=Math.round(h*d);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  return true
}



Object.assign(art,{"k1":["Лист с жалобой, перьевая ручка и огни пристани за мокрым стеклом.","reed",0.54,0.56],"k2":["Вера отогревает палец у кнопки терминала.","warm",0.63,0.5],"k3":["В сухом доке ждут батарей два катера на подпорках.","cloud",0.55,0.48],"k4":["После смены люди ждут у реки. Женщина прижимает к себе термос.","cloud",0.45,0.42],"l1":["На куртке у молнии загорается крошечный помощник.","zip",0.5,0.57],"l2":["Слушательница в зале. В глубине сцены играет скрипач.","concert",0.46,0.42],"l3":["Пассажир с моделью «Ласточки» на скамейке перед тремя катерами.","bench",0.46,0.44],"l4":["Ложечка взлетела над стаканом чая.","spoon",0.52,0.47],"m1":["Пальцы Юрия Павловича на двух кнопках, вшитых в рукав.","sleeve",0.53,0.5],"m2":["Тонкая отвёртка касается одного из двух крошечных латунных винтов.","screw",0.56,0.54],"m3":["Мастерская на пристани. Стол, лампа, пустые стулья и тиски.","room",0.5,0.5],"m4":["У двери продлёнки воспитательница застёгивает мальчику пальто.","cloud",0.49,0.46],"n1":["На запотевшем стекле Юрий Павлович пишет две буквы.","writing",0.5,0.45],"n2":["Вечером вместе с пассажирами по реке плывёт большой ящик овощей.","wake",0.45,0.5],"n3":["У склада речники грузят на катер ящики с продуктами.","box",0.47,0.53],"n4":["Коробка для жетонов стала чайной. Рядом громкоговоритель.","cup",0.5,0.52],"o1":["Счётчик у трапа и шаги пассажиров на мокрых досках пристани.","gate",0.45,0.51],"o2":["Оранжевые жилеты на борту. Последний совсем маленький.","vest",0.55,0.51],"o3":["Две девочки с футлярами едут на маленьком катере.","wake",0.51,0.48],"o4":["В тёплом салоне «Ласточки» пассажиры пьют чай.","salon",0.46,0.5],"p1":["Крошечная модель на воротнике помогает Юрию Павловичу говорить.","talk",0.52,0.51],"p2":["Девушка в зелёных наушниках поднимает глаза от кораблика.","window",0.45,0.5],"p3":["Зимний рейс из детства Веры. Выше по течению вода не замерзает.","winter",0.45,0.52],"p4":["Скамейка у тропы, которая ведёт вдоль реки к складу.","leaves",0.51,0.56]});
const storyboard=[[[0,"k1"],[2,"future-a"],[4,"k1"],[6,"future-a"],[8,"k2"],[13,"g1"],[16,"o3"],[17,"g1"],[19,"future-a"],[21,"g1"],[24,"o1"],[26,"k4"],[29,"k3"],[34,"k4"],[37,"k1"],[38,"o1"]],[[0,"o4"],[3,"o1"],[4,"o2"],[7,"g1"],[9,"k1"],[11,"l1"],[15,"g1"],[19,"l2"],[23,"l2"],[26,"g2"],[29,"g1"],[31,"h1"],[34,"g1"],[35,"future-a"],[37,"g1"],[39,"l3"]],[[0,"l3"],[3,"o3"],[5,"g1"],[7,"h3"],[11,"l4"],[12,"o4"],[15,"l3"],[16,"future-a"],[18,"g1"],[20,"o4"],[23,"future-b"],[25,"m2"],[29,"o4"],[31,"g3"],[32,"o1"],[35,"o4"],[37,"g3"],[38,"m2"]],[[0,"h3"],[2,"m3"],[5,"l3"],[8,"p1"],[11,"g4"],[12,"p1"],[14,"m1"],[16,"l3"],[19,"g4"],[21,"m2"],[22,"m3"],[25,"g4"],[27,"future-b"],[28,"p2"],[30,"o4"],[31,"p3"],[34,"p2"],[38,"m1"],[40,"h1"]],[[0,"h1"],[2,"k4"],[4,"k1"],[5,"m4"],[8,"m3"],[10,"g4"],[12,"p2"],[14,"future-c"],[16,"g2"],[19,"future-a"],[21,"p3"],[23,"h2"],[24,"g1"],[26,"k3"],[27,"k4"],[28,"future-c"],[30,"h1"]],[[0,"l3"],[3,"m1"],[5,"n1"],[8,"l3"],[9,"p2"],[11,"k4"],[12,"o1"],[14,"o4"],[15,"n3"],[17,"h2"],[19,"l3"],[20,"h2"],[22,"p4"],[24,"n3"],[26,"p4"],[29,"n2"],[31,"m3"],[35,"n4"],[37,"future-c"],[39,"n2"],[41,"h3"],[42,"m2"],[45,"n4"],[48,"h3"]]];
const timings=window.REIS_TRACKS;
const alt={
 'future-a':'Вера у парома. Весна на Иртыше.',
 'future-b':'В каюте Юрий Павлович и девушка рассматривают модель «Ласточки».',
 'future-c':'Пробитый жетон в руке у Веры. Вдали уходит катер.'
};
Object.assign(rivers,{k1:[468,142,250,57],k2:[128,152,138,82],k4:[681,214,78,78],
 l3:[503,205,252,31],n2:[564,91,178,183],n3:[405,408,78,98],n4:[336,156,247,44],
 o1:[490,343,213,122],o3:[0,218,191,99],p3:[407,194,88,102],p4:[241,220,236,48]});
function breath(g,x,y,t){
  for(let i=0;i<10;i++){
    const u=fract(t*.205+i*.2113),v=sin(PI*u);
    glow(g,x+14*sin(i*.81+t*1.03+u*2),y-u*122,5+u*15,18+u*17,.158*v,'255,243,216')
  }
}
function thread(g,key,t,x,y){
  const u=fract(t*.079+.31*key),height=68+key*10;
  g.globalAlpha=.27*sin(PI*u);g.strokeStyle='#c2d7cf';g.lineWidth=.85;
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+2*sin(key),y+height*u*.4,x+2,y+height*u);g.stroke();
  glow(g,x+2,y+height*u,1.92,3.8,.66*sin(PI*u),'255,236,174')
}
function glassLetters(g,t,calm){
  // Слово «МЫ» рождается внутри картинки. Две траектории, ничто не касается руки.
  let f=calm?(t>=6.55?1:0):smooth((t-4.47)/2.05);
  if(!f)return;
  g.save();g.translate(190,147);g.rotate(-.085);g.lineCap='round';g.lineJoin='round';
  let strokes=[
   [[31,140],[35,123],[42,65],[48,25],[57,54],[77,112],[110,56],[139,24],[137,84],[132,132]],
   [[180,23],[175,88],[174,128],[192,129],[215,125],[232,116],[241,101],[238,89],[225,81],[208,81],[179,89]],
   [[275,20],[270,76],[268,126]]];
  const d=strokes.map(p=>p.slice(1).map(([x,y],j)=>Math.hypot(x-p[j][0],y-p[j][1]))),l=d.flat().reduce((a,b)=>a+b,0);
  for(const [color,w,dy,opacity] of [['#fee4af',15,2,.48],['#31281e',14,0,.65],['#12232a',9,0,.43],['#b9ccd2',2,-4,.21]]){
    g.beginPath();let remaining=f*l;
    for(let i=0;i<strokes.length;i++){
      let p=strokes[i];if(remaining<=0)break;
      g.moveTo(p[0][0],p[0][1]+dy);
      for(let j=1;j<p.length&&remaining>0;j++){
        let step=d[i][j-1],s=clamp(remaining/step);remaining-=step;
        g.lineTo(p[j-1][0]*(1-s)+p[j][0]*s,p[j-1][1]*(1-s)+p[j][1]*s+dy);
      }
    }
    g.strokeStyle=color;g.lineWidth=w;g.globalAlpha=opacity;g.stroke()
  }
  g.restore()
}
let index=-1,cue=-1,clock=0;
function riverLight(g,k,t,calm){
  g.save();
  if(k==='p4'){
    // Эмалированная табличка речного склада.
    g.save();g.translate(648,116);g.rotate(-.037);g.fillStyle='#885039';g.fillRect(-39,-17,78,38);
    g.strokeStyle='#c08256';g.lineWidth=.9;
    for(let j=0;j<4;j++)g.strokeRect(-38,-17+j*9,75,8);
    g.fillStyle='#e3c596';g.fillRect(-35,-12,70,19);g.strokeStyle='#5e3827';g.strokeRect(-33,-10,66,15);
    g.textAlign='center';g.fillStyle='#623d2b';g.font='600 12px Georgia';g.fillText('СКЛАД',0,1);g.restore()
  }
  if(k==='n1')glassLetters(g,t,calm);
  if(k==='o1'&&index===0&&cue>=40){
    let u=clock-timings[0].cues[40][0];
    if(u>1.45){
      g.save();g.translate(276,254);g.transform(.99,-.11,.03,1,0,0);
      g.globalAlpha=calm?1:smooth((u-1.45)/.45);g.fillStyle='#f8c071';g.font='bold 34px monospace';g.textAlign='center';
      g.shadowColor='#db9858';g.shadowBlur=6;g.fillText('378',0,11);g.restore()
    }
  }
  if(calm){g.restore();return}
  switch(k){
    case 'k1':
      glow(g,390,110,102,100,.36+.056*sin(t*3));
      for(let i=0;i<7;i++)thread(g,i,t,476+i*37,9+(37*i)%44);
      break;
    case 'k2':glow(g,511,250,52,56,.37+.22*sin(t*1.1));break;
    case 'l1':glow(g,486,330,17,17,.47+.40*sin(t*2.7));break;
    case 'l2':glow(g,655,170,72,84,.2+.058*sin(t*.71));glow(g,212,51,196,98,.1+.03*sin(t*.84));break;
    case 'l4':glow(g,422+12*sin(t),114+10*cos(t),16,10,.37+.28*sin(2*t));breath(g,344,180,t);break;
    case 'm1':glow(g,432,307,28,21,.2+.24*sin(t*2.8));glow(g,524,327,27,24,.29+.2*cos(3.2*t));break;
    case 'm2':glow(g,506+5*cos(3*t),295,17,12,.46+.32*sin(2*t));glow(g,425,279+5*sin(t),9,15,.36+.21*cos(1.7*t));break;
    case 'm3':glow(g,353,58,139,112,.17+.03*sin(t*2.7));break;
    case 'n1':for(let i=0;i<11;i++)thread(g,i,t,120+i*39,24+47*sin(i*1.7)**2);break;
    case 'n2':glow(g,685,40,104,197,.21+.06*cos(.9*t));break;
    case 'n3':glow(g,250,45,77,68,.22+.04*sin(.91*t));break;
    case 'n4':breath(g,528,219,t);breath(g,660,212,t+3);break;
    case 'o1':glow(g,293+24*cos(.8*t),188,80,7,.1+.05*sin(2*t));break;
    case 'o2':glow(g,68,85,155,193,.147+.061*cos(.9*t));break;
    case 'o4':breath(g,341,391,t);breath(g,524,403,t+3);break;
    case 'p1':glow(g,459,255,37,43,.36+.26*sin(t*3.)*cos(t*3.1));break;
    case 'p2':glow(g,77,114,97,118,.2+.085*sin(t*.61));break;
    case 'p3':glow(g,555,79,128,99,.13+.04*cos(.75*t));break;
    case 'future-a':humid(g,k,t);break;
    case 'future-b':glow(g,193,90,183,178,.09+.052*sin(t*.9));break;
    case 'future-c':glow(g,521,130,148,101,.15+.04*cos(t*.62));break;
  }
  g.restore()
}
// Пропуски и перемотка не «пролистывают» прошлые планы. Привязка только ко времени речи.
function expose(c,i,ci,time,idx){
  index=i;cue=ci;clock=time;
  const set=storyboard[i],r=timings[i],still=stopped(),cut=set[idx],k=cut[1],a=r.cues[cut[0]][0],dt=Math.max(0,time-a);
  const end=idx+1<set.length?r.cues[set[idx+1][0]][0]:r.sec;
  const im=picture(k);if(idx+1<set.length)picture(set[idx+1][1]);if(!size(c))return;
  c.dataset.film=k;
  let previous=idx>0&&dt<.54&&!still?picture(set[idx-1][1]):null;
  if(!im){
    if(failures.has(url(k))){
      let g=c.getContext('2d');g.fillStyle='#0a1e25';g.fillRect(0,0,c.width,c.height);g.fillStyle='#fff0c4';g.font='20px Georgia';g.textAlign='center';g.fillText('Иллюстрация недоступна',c.width/2,c.height/2)
    }
    return
  }
  // Небольшой уход и появление в стекле, не «качание» между двумя статичными фонами.
  if(previous){
    let before=set[idx-1];render(c,previous,before[1],a-r.cues[before[0]][0],1,false,1,false)
  }
  render(c,im,k,dt,clamp(dt/(end-a)),false,previous?smooth(dt/.54):1,still);
  const desc=k==='n1'&&ci>=6?'На запотевшем стекле проступило «МЫ».':(art[k]?.[0]||alt[k]);
  if(c.getAttribute('aria-label')!==desc)c.setAttribute('aria-label',desc)
}
window.REIS_FILM={storyboard,expose,paintAgain:f=>{redraw=f},prime:(i,j)=>picture(storyboard[i][j][1])};
{
  const story=[
    [1,'Я вернула бланк','k1','Письмо','Имя пассажира'],
    [1,'Зато в посёлке','k3','В доке','В ожидании батарей'],
    [2,'Это особенно','l2','Третий ряд','Пять помощников'],
    [3,'В восемнадцать','l4','Слишком громко','В салоне «Ласточки»'],
    [4,'Когда Юрий','m1','Две кнопки','Слово или буква'],
    [5,'Оставить всё','m4','После смены','Дверь продлёнки'],
    [6,'Я не догадалась','p4','Семь минут пешком','По дороге к складу'],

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
  q("#dialog")?.addEventListener("close",refresh);
  const io=new IntersectionObserver(events=>{
    for(const entry of events){let el=entry.target;if(entry.isIntersecting)selected.add(el);else selected.delete(el)}
    refresh()
  },{rootMargin:'140px 0px'});
  function refresh(){if(!ticking)ticking=requestAnimationFrame(draw)}
  function draw(now){
    ticking=0;if(document.hidden||q("#dialog")?.open)return;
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
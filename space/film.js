(()=>{
'use strict';
const $=id=>document.getElementById(id);
const lens=window.DoorLens,reel=window.DOOR_REEL;
const story=window.DOOR_STORY, media=window.DOOR_MEDIA||{music:{},voice:{}};
const roles={T:'Тамара',R:'Рун',A:'Ася',L:'Лев',Q:'Тише',N:'Рассказчик'};
const colors={T:'#ffd49f',R:'#ffc491',A:'#a1ecdd',L:'#b5dbef',Q:'#bbede9',N:'#ebdcc5'};
const teams={post:'Портовые артели',navy:'Флотские команды',garden:'Садовники Выси',ward:'Медики Рифа',link:'Связисты'};
const endings={stay:'Немного старше',longway:'Обычный ход',relay:'Двенадцать разных лет'};
const epilogue={stay:'Для Рифа прошла секунда. Для Тамары и Льва прошли двенадцать лет.',longway:'Весь караван прошёл долгим путём. Двенадцать лет прошли для всех.',relay:'Двенадцать человек приняли по одной вахте. У каждого теперь свой лишний год.'};
const icons={
left:'M20 12H4M10 6l-6 6 6 6',right:'M4 12h16M14 6l6 6-6 6',mix:'M4 6h6m4 0h6M4 12h11m4 0h1M4 18h2m4 0h10M10 4v4m5 2v4m-9 2v4',menu:'M3 5h4m4 0h10M3 12h4m4 0h10M3 19h4m4 0h10',close:'M6 6l12 12M6 18 18 6',
sun:'M12 1v6m0 10v6M1 12h6m10 0h6M5 5l4 4m6 6 4 4M5 19l4-4m6-6 4-4M2 12Q12 11 12 2Q12 11 22 12Q12 13 12 22Q12 13 2 12Z',
book:'M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1Zm0 0v14',
play:'M7 4L20 12 7 20Z',pause:'M7 5h3v14H7zM14 5h3v14h-3z',next:'M7 5l10 7-10 7zM19 5v14',prev:'M17 5 7 12l10 7zM5 5v14',skip:'M4 6l8 6-8 6zM12 6l8 6-8 6zM22 6v12',speaker:'M3 9h4l5-4v14l-5-4H3ZM15 9q4 3 0 6M18 5q7 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',
ear:'M5 9a7 7 0 1 1 14 0c0 4-4 5-5 9-1 5-8 4-8-1m3-8c0-5 7-5 7 0 0 3-4 4-4 6',
hand:'M6 12V6a1.5 1.5 0 1 1 3 0v5-8a1.5 1.5 0 1 1 3 0v8-7a1.5 1.5 0 1 1 3 0v7-5a1.5 1.5 0 1 1 3 0v7l2-2q3-1 2 2l-5 7q-2 3-6 2-4 0-5-3L2 12q-1-3 2-2l2 2',
house:'M2 12 12 3l10 9M5 10v11h5v-6h4v6h5V10',cup:'M4 4h16v3q0 8-8 8T4 7ZM12 15v5M7 20h10',wave:'M2 8q4-6 10 0t10 0M2 14q4-6 10 0t10 0M2 20q4-6 10 0t10 0',tick:'M4 12l5 5L20 6',turn:'M5 11a8 8 0 1 1 3 7M5 5v6h6',
locker:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3'};
function icon(k){return '<svg viewBox="0 0 24 24" fill="'+(['pause','play'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="'+(icons[k]||icons.right)+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(x=>x.innerHTML=icon(x.dataset.i));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(id,label,style='text-btn',sym='')=>'<button id="'+id+'" class="'+style+'">'+(sym?icon(sym):'')+label+'</button>';
const key='archive2126.space.v1',prefsKey=key+'.prefs',stampKey=key+'.end';
let noticeTimer=0,storage=true;
function say(msg,delay=4000){clearTimeout(noticeTimer);$('live').textContent=msg;noticeTimer=setTimeout(()=>$('live').textContent='',delay)}
function get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
function put(k,d){try{localStorage.setItem(k,JSON.stringify(d))}catch{if(storage)say('Браузер не разрешил сохранять путь. Не закрывайте эту вкладку.');storage=false}}
const fresh=()=>({started:false,scene:'boarding',line:0,part:0,clock:0,phase:'line',mode:'read',allies:[],history:[],ending:null,selected:[],complete:false});
let s=fresh(),pref={voice:.94,music:.38,captions:true,motion:true,speed:1,size:1,...get(prefsKey,{})},saved=get(key,null),seen=get(stampKey,[]);
const validSave=x=>x&&x.started===true&&Object.hasOwn(story,x.scene)&&Number.isInteger(x.line)&&x.line>=0&&x.line<story[x.scene].lines.length&&Array.isArray(x.history)&&Array.isArray(x.allies)&&x.allies.every(k=>Object.hasOwn(teams,k))&&['line','act','end'].includes(x.phase);
if(!validSave(saved))saved=null;
if(!Array.isArray(seen))seen=[];
const save=()=>{if(s.started){put(key,s);saved=s}};
const sc=()=>story[s.scene], voice=()=>media.voice[s.scene], reading=()=>s.mode!=='listen'||!voice(), allVoiced=Object.keys(media.voice).length===Object.keys(story).length;
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const percent=(el,num)=>el.style.setProperty('--percent',Math.max(0,Math.min(1,num))*100+'%');
const near=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
let readMotion=false,readFrame=0;
let showing='door',surface='cover',pages=[],running=false,loading=false,tickId=0,scrubbing=false,lastSaved=0,selection=[];
function art(name){
 if(surface==='play'&&reel?.shots[s.scene])return;
 if(showing===name)return;
 showing=name;
 const current=document.querySelector('.sky.on'), other=document.querySelector('.sky:not(.on)');
 const src='plates/cover.webp';const a=new Image();
 a.onload=()=>{if(showing!==name)return;other.style.backgroundImage='url("'+src+'")';other.classList.add('on');current.classList.remove('on')};a.src=src
}
function show(where){const cinema=where==='play'&&!!reel?.shots[s.scene];document.body.classList.toggle('cinematic',cinema);if(!cinema){lens?.hide();cancelAnimationFrame(readFrame)}clearTimeout(noticeTimer);$('live').textContent='';surface=where;for(const id of ['cover','play','end'])$(id).hidden=where!==id;document.body.classList.toggle('in',where==='play');document.body.classList.toggle('choosing',where==='play'&&s.phase==='act');if(where!=='play')$('kicker').textContent='';window.scrollTo(0,0)}
function splitText(text,line=s.line){
 const tracks=reel?.captions[s.scene]?.[line], cuts=reel?.shots[s.scene];
 if(!reading()&&tracks?.length)return tracks.map(([start],i)=>text.slice(start,tracks[i+1]?.[0]).trim());
 const marks=cuts?.filter(([i,a])=>i===line&&a>0).map(e=>e[1])||[];
 if(!marks.length)return splitBlocks(text);
 const list=[0,...marks,text.length];
 return list.slice(0,-1).flatMap((a,i)=>splitBlocks(text.slice(a,list[i+1]).trim()))
}
function splitBlocks(text){
 const max=innerWidth<410?Math.floor(152/pref.size):innerWidth<750?Math.floor(180/pref.size):Math.floor(214/pref.size);
 if(text.length<=max)return [text];
 const parts=[];let z=text;
 while(z.length>max){
  let cut=0;let start=Math.floor(max*.48);let goal=Math.min(max,Math.ceil(z.length/Math.ceil(z.length/max))*1.13);
  for(const rx of [/[.!?…][»)]?\s/g,/[,;:]\s/g,/\s/g]){
   let candidates=[...z.slice(0,goal).matchAll(rx)].map(m=>m.index+m[0].length).filter(n=>n>start);if(candidates.length){cut=candidates.at(-1);break}
  }
  if(!cut)cut=max;parts.push(z.slice(0,cut).trim());z=z.slice(cut).trim()
 }
 if(z)parts.push(z);
 return parts
}
function lensPosition(seek=null,force=false){
 if(!lens||surface!=='play'||!reel?.shots[s.scene])return;
 const time=seek??s.clock??0, timed=!reading();
 let at=0;
 if(!timed&&s.phase==='line'&&pages.length>1){
  const text=sc().lines[s.line][1];let from=0;
  for(let i=0;i<=s.part;i++){at=Math.max(0,text.indexOf(pages[i],from));from=at+pages[i].length}
 }
 lens.render({scene:s.scene,line:s.line,char:at,time,timed,phase:s.phase,motion:pref.motion!==false,playing:!document.hidden&&!$('sheet').open&&s.phase==='line'&&((running&&!loading)||(!timed&&readMotion))},force)
}
function silentCamera(){
 cancelAnimationFrame(readFrame);
 if(!running&&readMotion&&surface==='play'&&reel?.shots[s.scene]&&reading()&&s.phase==='line'&&!document.hidden&&!$('sheet').open&&pref.motion!==false&&!lens?.reduced.matches){
  lensPosition();readFrame=requestAnimationFrame(silentCamera)
 }
}
const audio=(()=>{
 let ac,voiceBus,musicBus,bg,keyPlaying='',currentVoice,ref=0,offset=0,request=0,channel=0;
 const buffers=new Map();
 function init(){
  if(!ac){const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)throw Error('audio not supported');
   ac=new Ctx();voiceBus=ac.createGain();musicBus=ac.createGain();voiceBus.connect(ac.destination);musicBus.connect(ac.destination);levels()}
  if(ac.state!=='running')ac.resume().catch(()=>{});
 }
 function levels(){
  if(!ac)return;
  voiceBus.gain.setTargetAtTime(pref.voice,ac.currentTime,.052);
  musicBus.gain.setTargetAtTime(pref.music*((s.phase==='line'&&!reading())?.58:.90),ac.currentTime,.24)
 }
 async function file(path){
  if(buffers.has(path))return buffers.get(path);
  const c=new AbortController();let timeout=setTimeout(()=>c.abort(),20000);
  const p=fetch(path,{signal:c.signal,cache:'default'}).then(r=>{if(!r.ok)throw Error('audio not found');return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b));
  buffers.set(path,p);while(buffers.size>4)buffers.delete(buffers.keys().next().value);
  try{return await p}catch(e){buffers.delete(path);throw e}finally{clearTimeout(timeout)}
 }
 function stopVoice(){request++;if(currentVoice){currentVoice.onended=null;try{currentVoice.stop()}catch{}currentVoice=null}}
 function stopMusic(hard=false){
  channel++;keyPlaying='';
  if(!bg)return;
  const {source,gain}=bg;bg=null;
  const t=ac.currentTime;gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(0,t,hard?.008:.25);try{source.stop(t+(hard?.05:1.55))}catch{}
 }
 async function music(){
  const m=sc().music;
  if(!running||!media.music[m]||pref.music<=0){if(pref.music<=0)stopMusic(true);return}
  if(keyPlaying===m&&bg)return;
  const id=++channel;
  try{
   const b=await file('audio/music/'+m+'.mp3');
   if(id!==channel||!running||s.phase==='end'||sc().music!==m)return;
   stopMusic();
   const source=ac.createBufferSource(), gain=ac.createGain();
   source.buffer=b;source.loop=true;source.loopStart=media.music[m].loop;source.loopEnd=b.duration;
   gain.gain.value=0;source.connect(gain);gain.connect(musicBus);gain.gain.setTargetAtTime(1,ac.currentTime,.34);source.start();
   keyPlaying=m;bg={source,gain}
  }catch{if(id===channel&&running)say('Музыка не загрузилась. Сюжет доступен без неё.')}
 }
 async function speech(){
  stopVoice();
  if(!running||s.phase!=='line'||reading())return;
  const id=++request,k=s.scene; loading=true; updateControls();
  try{
   const b=await file('audio/voice/'+k+'.mp3');
   if(id!==request||k!==s.scene||s.phase!=='line'||!running)return;
   currentVoice=ac.createBufferSource();currentVoice.buffer=b;currentVoice.playbackRate.value=pref.speed;currentVoice.connect(voiceBus);
   offset=near(s.clock,0,Math.max(0,b.duration-.035));ref=ac.currentTime;
   currentVoice.onended=()=>{if(id===request&&k===s.scene&&running&&s.phase==='line'){currentVoice=null;s.clock=0;finishScene()}};
   currentVoice.start(0,offset);loading=false; paintLine()
  }catch{
   if(id!==request)return; loading=false; s.mode='read';s.part=0;say('Голос не загрузился. Можно читать или снова включить озвучку в настройках.',5500);paintLine();levels();save()
  }
 }
 function time(){return currentVoice?near(offset+(ac.currentTime-ref)*pref.speed,0,voice()?.length||Infinity):s.clock}
 function pause(){if(currentVoice)s.clock=time();stopVoice();loading=false;channel++;if(ac&&ac.state==='running')ac.suspend().catch(()=>{})}
 function hush(){pause();stopMusic(true)}
 function start(){if(!running)return;try{init();levels();music();speech()}catch{running=false;loading=false;s.mode='read';paintLine();say('На этом устройстве звук недоступен. Можно пройти историю в тексте.')}}
 return{start,pause,hush,time,levels,music,stopVoice,speech,init}
})();
function stop(){running=false;readMotion=false;cancelAnimationFrame(readFrame);audio.pause();cancelAnimationFrame(tickId);if(surface==='play'){updateControls();lensPosition(null,true)}save()}
function start(){
 if(surface!=='play')return;
 running=true;readMotion=false;cancelAnimationFrame(readFrame);
 audio.start();updateControls();cancelAnimationFrame(tickId);tickId=requestAnimationFrame(tick)
}
function tick(){
 if(!running||surface!=='play')return;
 if(!reading()&&s.phase==='line'&&!loading&&!scrubbing){
  let v=voice(),t=audio.time();s.clock=t;
  let i=0;while(i<v.start.length-1&&t>=v.start[i+1])i++;
  if(i!==s.line){s.line=i;pages=splitText(sc().lines[i][1]);s.part=0;paintLine(true)}
  if(pages.length>1){
   const tracks=reel?.captions[s.scene]?.[i]||[], span=Math.max(.08,v.stop[i]-v.start[i]);
   let j=0;
   while(j<pages.length-1){
    const next=tracks[j+1];
    if(!next||t<(next[1]??(v.start[i]+span*next[0]/sc().lines[i][1].length)))break;
    j++
   }
   if(j!==s.part){s.part=j;paintLine(true)}
  }
  timeline();
  if(performance.now()-lastSaved>1600){save();lastSaved=performance.now()}
 }
 if(!scrubbing)lensPosition();
 tickId=requestAnimationFrame(tick)
}
function timeline(){
 if(scrubbing)return;
 const bar=$('scrub'),v=voice(), n=sc().lines.length;
 if(reading()){bar.max=n-1;bar.step=1;bar.value=s.line;$('elapsed').textContent=(s.line+1);$('duration').textContent=n;percent(bar,s.line/(n-1||1));bar.setAttribute('aria-valuetext','Реплика '+(s.line+1)+' из '+n)}
 else{bar.max=v.length;bar.step=.05;bar.value=s.clock||0;$('elapsed').textContent=fmt(+bar.value);$('duration').textContent=fmt(v.length);percent(bar,+bar.value/v.length);bar.setAttribute('aria-valuetext',fmt(+bar.value)+' из '+fmt(v.length))}
}
function updateControls(){
 const act=s.phase==='act',read=reading();
 const ctrl=$('toggle'), label=loading?'Загружается звук':running?(read||act?'Выключить музыку':'Пауза'):(read||act?'Включить музыку':'Воспроизвести');
 ctrl.setAttribute('aria-label',label);ctrl.title=label;ctrl.innerHTML=icon(act||read?(running?'speaker':'mute'):(running?'pause':'play'));
 document.body.classList.toggle('frozen',!running);
 document.body.classList.toggle('sounding',running&&!read&&!loading&&!act);
 $('toggle').hidden=(read||act)&&!media.music[sc().music];$('timeline').hidden=act;$('advance').hidden=!read||act;$('next').hidden=act;$('prev').hidden=act;$('go').hidden=act;
 $('controls').classList.toggle('read',read);$('prev').disabled=s.line===0&&s.part===0;
 if(act)return;
 $('words').hidden=!(pref.captions||read||!running);
 const prompt=sc().next.startsWith('@')&&sc().next!=='@roster';
 $('advance').innerHTML=((s.line===sc().lines.length-1&&s.part===pages.length-1)?(sc().next==='@end'?'Финал':prompt?'Решить':'Дальше'):'Дальше')+icon('right');
 $('go').innerHTML=(sc().next==='@end'?'К финалу':prompt?'К выбору':'Дальше')+icon('skip');
 $('go').setAttribute('aria-label',sc().next==='@end'?'Перейти к финалу':prompt?'Пропустить оставшиеся реплики до выбора':'Перейти к следующей сцене');
 timeline()
}
function paintLine(keep=false){
 const line=sc().lines[s.line];if(!line)return;
 const [r,t]=line;
 if(!keep){
  pages=splitText(t);
  const c=reel?.captions[s.scene]?.[s.line];
  if(!reading()&&c){s.part=0;while(s.part+1<c.length&&c[s.part+1][1]!=null&&s.clock>=c[s.part+1][1])s.part++}
 }
 s.part=near(s.part||0,0,pages.length-1);
 const subtitle=pref.captions||reading()||!running;
 $('speaker').style.color=colors[r];
 $('speaker').innerHTML='<span class="dots"><i></i><i></i><i></i></span>'+roles[r]+(loading?' · загрузка':'');
 $('words').hidden=!subtitle;$('words').classList.toggle('long',pages[s.part].length>152);
 $('words').innerHTML=esc(pages[s.part])+(reading()&&s.part<pages.length-1?'<span class="nextpage">'+(s.part+1)+'/'+pages.length+'</span>':'');
 $('words').setAttribute('aria-label',roles[r]+': '+pages[s.part]);
 updateControls();lensPosition(null,true);if(!running)silentCamera()
}
function targetLine(i,part=0,time=null){
 const n=sc().lines.length;
 if(i>=n){finishScene();return}
 s.line=near(i,0,n-1);s.part=Math.max(0,part);s.clock=time??(voice()?.start[s.line]||0);
 paintLine();save();if(running&&!reading())audio.speech()
}
function next(){
 if(s.phase!=='line')return;
 if(reading()&&s.part<pages.length-1){s.part++;paintLine(true);save();return}
 targetLine(s.line+1)
}
function prev(){
 if(s.phase!=='line')return;
 if(reading()&&s.part>0){s.part--;paintLine(true);save();return}
 const i=Math.max(0,s.line-1);targetLine(i,reading()?splitText(sc().lines[i][1],i).length-1:0)
}
function goScene(id,record=true){
 if(!Object.hasOwn(story,id))return;
 audio.stopVoice();loading=false;s.scene=id;s.phase='line';s.line=0;s.clock=0;s.part=0;selection=[];
 if(endings[id])s.ending=id;
 if(record)s.history.push({id,allies:[...s.allies],ending:s.ending,selected:[...s.selected]});
 display()
}
function display(){
 show('play');art(sc().art);
 $('slug').textContent=sc().where;$('sceneTitle').textContent=sc().title;
 $('kicker').textContent='Сцена '+String(s.history.length).padStart(2,'0')+'   /   '+sc().pov;
 if(s.mode==='listen'&&!voice()&&s.phase==='line'){
  s.mode='read';say('Дальше можно читать с музыкой.',3700)
 }
 $('action').hidden=s.phase!=='act';$('lineUi').hidden=s.phase!=='line';
 if(s.phase==='act'){quest();lensPosition(null,true)}else paintLine();
 if(running)start();else updateControls();
 save()
}
function finishScene(){
 if(s.phase!=='line')return;audio.stopVoice();loading=false;
 const nextId=sc().next;
 if(nextId==='@end'){finishFilm();return}
 if(nextId==='@roster'){goScene(s.allies.length>=3?'harbor':'neutral');return}
 if(!nextId.startsWith('@')){goScene(nextId);return}
 s.phase='act';s.line=sc().lines.length-1;s.part=0;s.clock=0;selection=[];display()
}
function home(){
 readMotion=false;running=false;audio.hush();cancelAnimationFrame(tickId);show('cover');art('door');document.body.classList.remove('frozen','sounding');
 let resume=saved&&!saved.complete,hasVoice=!!media.voice.boarding;
 $('begin').innerHTML=resume?button('resume','Продолжить','cta','play')+button('reset','Сначала','text-btn','turn'):
  button('first',hasVoice?'Слушать':'Читать с музыкой','cta',hasVoice?'play':'speaker')+button('read',hasVoice?'Читать':'Без звука','text-btn',hasVoice?'book':'mute');
 $('spec').textContent=resume?'Сохранено · '+story[saved.scene].title:'≈ 45 минут · 5 линий · 3 финала';
 if(!allVoiced){
  let n=0,id='boarding';while(id&&media.voice[id]){n++;id=story[id].next;if(id.startsWith('@'))break}
  $('release').textContent=n?'Предпросмотр. '+(n===1?'Озвучена первая сцена.':'Озвучены первые '+n+' '+(n<5?'сцены.':'сцен.'))+' Дальше можно читать с музыкой.':'Предпросмотр. Сюжет и музыка доступны полностью. Озвучка в работе.'
 }else $('release').textContent='';if(reel&&Object.keys(reel.shots).length===34&&Object.keys(media.voice).length===3)$('release').textContent='Вся история в иллюстрациях. Озвучены первые три сцены, дальше можно читать с музыкой.';
 if(resume){$('resume').onclick=()=>{s=structuredClone(saved);running=true;display()};$('reset').onclick=resetDialog}
 else{$('first').onclick=()=>begin(hasVoice?'listen':'read',true);$('read').onclick=()=>begin('read',false)}
}
function begin(mode,sound){readMotion=mode==='read'&&!sound;s=fresh();s.started=true;s.mode=mode;running=sound;goScene('boarding')}
function finishFilm(){
 stop();audio.hush();s.phase='end';s.complete=true;save();seen=Array.from(new Set([...seen,s.ending]));put(stampKey,seen);
 show('end');art('door');
 $('end').innerHTML='<div class="eyebrow">'+icon('sun')+'Финал · '+seen.length+' из 3</div><h2>'+endings[s.ending]+'</h2><p class="lead">'+epilogue[s.ending]+'</p><div class="actions">'+button('again','К рычагу','cta','turn')+button('path','Мой путь','text-btn','menu')+'</div><div class="micro">Подержите дверь<br>Архив 2126</div>';
 $('again').onclick=()=>rewind(s.history.findIndex(h=>h.id==='debt'),true);
 $('path').onclick=chapters
}
function qFrame(kind,title,detail,contents){
 $('action').innerHTML='<div class="micro">'+kind+'</div><h2 tabindex="-1">'+title+'</h2><p>'+detail+'</p>'+contents;
}
function decide(id,ally){
 if(s.phase!=='act')return;
 if(ally&&!s.allies.includes(ally))s.allies.push(ally);
 goScene(id);
 if(ally)say(teams[ally]+' · +4 добровольца',2300)
}
function quest(){
 const id=sc().next;document.body.classList.add('choosing');
 if(id==='@bell'||id==='@flags'){
  const b=id==='@bell',keys=b?[['house','Дом'],['ear','Ухо'],['hand','Ладонь']]:[['cup','Чаша'],['wave','Волна'],['sun','Солнце']];
  qFrame(b?'Палуба семь · пневмопочта':'Световая почта · флагман',
    b?'Соедините два берега':'Ответьте обоим флотам',
    b?'Передайте три знака по очереди. Тише должно вас услышать прежде, чем вы возьмётесь держать линию. Дом завершает набор.':'Ася видит слева направо солнце, чашу и волну. Корабли читают ваш ответ в зеркале.',
    '<div class="slotset" aria-live="polite"></div><div class="keys">'+keys.map(([i,l],n)=>'<button class="key" data-key="'+n+'">'+icon(i)+l+'<sup></sup></button>').join('')+'</div><div class="operate">'+button('sendKey',b?'Соединить':'Передать','cta','right')+button('clearKey','Сбросить','text-btn','turn')+'</div><p class="hint">'+(b?'При ошибке посылку получит другой адресат.':'Ошибка изменит исход переговоров. История продолжится.')+'</p>');
  const render=()=>{
   document.querySelector('.slotset').innerHTML=[0,1,2].map(n=>'<span>'+(selection[n]!=null?keys[selection[n]][1]:'·')+'</span>').join('');
   document.querySelectorAll('[data-key]').forEach(x=>{const place=selection.indexOf(+x.dataset.key);
    x.classList.toggle('active',place!==-1);x.setAttribute('aria-pressed',String(place!==-1));x.querySelector('sup').textContent=place!==-1?place+1:''});
   $('sendKey').disabled=selection.length!==3
  };
  document.querySelectorAll('[data-key]').forEach(x=>x.onclick=()=>{const v=+x.dataset.key;selection=selection.includes(v)?selection.filter(k=>k!==v):[...selection,v];render()});
  $('clearKey').onclick=()=>{selection=[];render()};
  $('sendKey').onclick=()=>{const ok=selection.join()===(b?'1,2,0':'1,0,2');decide(b?(ok?'offer':'promise'):(ok?'echo':'trial'),ok?(b?'post':'link'):null)};
  render()
 }else if(id==='@court'||id==='@letter'){
  const court=id==='@court';
  const choices=court?[
   ['toast','Поднять тост за обе армии','Рискнуть судом, чтобы заставить капитанов выслушать друг друга.','navy'],
   ['asylum','Попросить убежища на камбузе','Получить доступ к обоим приказам под флагом нейтралитета.']
  ]:[
   ['confess','Передать в эфир оригинал','Признаться в подмене и лишиться права подписи.','ward'],
   ['quiet','Составить новое соглашение','Сохранить печать. Работать вдвоём с Асей, не открывая правду флотам.']
  ];
  qFrame(court?'Рун · государственное зеркало':'Лев · закрытая линия',court?'Кому отдать последнее слово?':'Что сказать на двух языках?',court?'Обе стороны готовы сдаться. В эфире ждут вашего решения.':'Вы отвечаете за то, какой текст дойдёт до людей.', '<div class="choices">'+choices.map(([k,a,b])=>'<button class="pick" id="'+k+'"><span><b>'+a+'</b><small>'+b+'</small></span>'+icon('right')+'</button>').join('')+'</div>');
  choices.forEach(([k,,,ally])=>$(k).onclick=()=>decide(k,ally))
 }else if(id==='@path'){
  qFrame('Ася · сад под парусом','Проведите лифт через сад','Счёт от солнца. Лифт на втором парусе. Ближе к солнцу нельзя. На чётных замерзают корни, а пятый порван.',
   '<div class="keys" id="sails">'+[1,2,3,4,5].map(i=>'<button class="key" data-sail="'+i+'" aria-label="Парус '+i+'">'+(i===1?icon('sun'):i===2?icon('house'):i===5?icon('close'):icon('wave'))+'<strong>'+i+'</strong></button>').join('')+'</div><div id="flight" class="pulse" role="status">Выберите парус.</div><div class="operate">'+button('fly','Проложить курс','cta','right')+button('drop','Сбросить часть груза')+'</div>');
  let sail=null;$('fly').disabled=true;
  document.querySelectorAll('[data-sail]').forEach(x=>x.onclick=()=>{
   sail=+x.dataset.sail;document.querySelectorAll('[data-sail]').forEach(y=>{y.classList.toggle('active',x===y);y.setAttribute('aria-pressed',String(x===y))});
   $('fly').disabled=false;$('flight').textContent='Лифт   02   →   Парус   0'+sail;
  });
  const result=win=>decide(win?'dock':'swale',win?'garden':null);
  $('fly').onclick=()=>result(sail===3);$('drop').onclick=()=>result(false)
 }else if(id==='@lever'){
  const n=s.allies.length*4, ready=n>=12;
  qFrame('Тамара · служебный вагон','Кто подержит дверь?','Переведите рычаг или нажмите на подпись. Перед отправлением можно изменить решение.',
  '<div class="track"><input type="range" min="0" max="2" step="1" value="'+(ready?1:2)+'" id="lever" aria-label="Рычаг Порога"><div class="tickrow">'+['Обычный ход','По сменам','Вахта'].map((a,i)=>'<button data-pos="'+i+'">'+a+'</button>').join('')+'</div></div><div id="debt" aria-live="polite"></div><div class="operate">'+button('move','Подтвердить','cta','right')+'</div><p class="hint">Добровольцев: <strong>'+n+'</strong>. Нужно: 12.'+(n?' '+s.allies.map(x=>teams[x]).join(', ')+'.':'')+'</p>');
  const v=$('lever'),d=$('debt'),btn=$('move');
  const desc=[
   ['Дорога · 12 лет для всех','Тамара, Ася и Лев останутся с караваном. На Рифе пройдёт столько же времени. Порт поможет пережить первую зиму.','Идти по звёздам'],
   ready?['12 вахт · по году на человека','Вы распределите дежурства между добровольцами. Снаружи для перехода нужна одна секунда.','Распределить жетоны']:['Не хватает добровольцев','Нужны три команды по четыре человека. Можно выбрать другой ход или вернуться к развилке через меню.','Смены недоступны'],
   ['Вахта · 12 лет внутри вагона','Тамара и Лев останутся вместе на все двенадцать лет. Для их близких пройдёт всего секунда.','Остаться на вахте']
  ];
  const render=()=>{
   const p=+v.value,entry=desc[p];
   document.querySelectorAll('[data-pos]').forEach(el=>{el.classList.toggle('active',+el.dataset.pos===p);el.setAttribute('aria-pressed',String(+el.dataset.pos===p))});
   v.setAttribute('aria-valuetext',entry[0]);d.innerHTML='<p class="result"><span>'+entry[0]+'</span>'+entry[1]+'</p>';
   btn.innerHTML=entry[2]+icon('right');btn.disabled=!ready&&p===1
  };
  v.oninput=render;document.querySelectorAll('[data-pos]').forEach(x=>x.onclick=()=>{v.value=x.dataset.pos;render()});
  btn.onclick=()=>{const p=+v.value;if(p===1&&!ready)return;decide(['longway','balance','stay'][p])};
  render()
 }else if(id==='@tokens'){
  qFrame('Рун · именные жетоны','Соберите двенадцать вахт','Выберите три команды в порядке их дежурства. В каждой четверо. У всех будет ровно год.',
  '<div id="coins" class="checks" role="status"></div><div class="choices" id="crew">'+s.allies.map(k=>'<button data-crew="'+k+'" class="pick"><span><b>'+teams[k]+'</b><small></small></span><i></i></button>').join('')+'</div><div class="operate">'+button('switch','Передать смену','cta','right')+button('restore','Вернуться к рычагу')+'</div>');
  const render=()=>{
   $('coins').innerHTML=Array.from({length:12},(_,i)=>'<i class="'+(i<selection.length*4?'lit':'')+'"></i>').join('');
   $('coins').setAttribute('aria-label','Жетонов '+selection.length*4+' из 12');
   $('switch').disabled=selection.length!==3;
   document.querySelectorAll('[data-crew]').forEach(x=>{const i=selection.indexOf(x.dataset.crew);
    x.classList.toggle('selected',i!==-1);x.disabled=i===-1&&selection.length===3;x.setAttribute('aria-pressed',String(i!==-1));
    x.querySelector('small').textContent=i===-1?'4 добровольца':'Вахты '+(1+i*4)+'–'+(4+i*4);x.querySelector('i').innerHTML=i===-1?'':icon('tick')
   })
  };
  document.querySelectorAll('[data-crew]').forEach(x=>x.onclick=()=>{const k=x.dataset.crew;if(selection.includes(k))selection=selection.filter(i=>i!==k);else if(selection.length<3)selection.push(k);render()});
  $('switch').onclick=()=>{if(selection.length===3){s.selected=selection.slice();decide('relay')}};
  $('restore').onclick=()=>rewind(s.history.findIndex(x=>x.id==='debt'),true);render()
 }
 updateControls()
}
function sheet(title,body,shouldPause=true){
 if(shouldPause&&running)stop();
 if(shouldPause&&surface==='play'&&s.phase==='line')paintLine();
 $('sheetTitle').textContent=title;$('sheetBody').innerHTML=body;
 if(!$('sheet').open)$('sheet').showModal();$('sheet').scrollTop=0
}
function close(){$('sheet').close();if(surface==='play'){lensPosition(null,true);silentCamera()}}
function resetDialog(){
 sheet('Начать сначала?','<p>Текущий путь будет заменён. Найденные финалы сохранятся.</p><div class="operate">'+button('new','Начать заново','cta','turn')+button('no','Отмена')+'</div>');
 $('new').onclick=()=>{close();begin(media.voice.boarding?'listen':'read',true)};$('no').onclick=close
}
function rewind(i,action=false){
 if(i<0||!s.history[i])return;
 const prev=s.history[i];audio.pause();s.history=s.history.slice(0,i+1);s.scene=prev.id;s.allies=[...prev.allies];s.selected=[...(prev.selected||[])];s.ending=prev.ending;s.complete=false;
 selection=[];s.phase=action?'act':'line';s.line=action?sc().lines.length-1:0;s.part=0;s.clock=0;
 display()
}
function chapters(){
 const current=surface==='cover'?saved:s;
 if(!current){sheet('Путь через Порог','<p>Пять разных историй начнутся параллельно. Когда рассказ прервётся, помогите героям сделать выбор. Некоторые неудачи открывают новые сцены.</p><p class="muted">После начала здесь появится ваш путь. Можно будет вернуться к пройденным развилкам. Сохранение остаётся на этом устройстве.</p>');return}
 const items=current.history.map(({id},i)=>{
  const x=story[id];let tag=x.next.startsWith('@')&&!['@roster','@end'].includes(x.next)?' · выбор':'';
  return '<button class="listrow '+(current.scene===id?'active':'')+'" data-index="'+i+'"><em>'+String(i+1).padStart(2,'0')+'</em><span><b>'+x.title+'</b><small>'+x.pov+tag+'</small></span></button>'
 }).join('');
 sheet('Мой путь','<div class="row"><p class="micro">Финалы · '+seen.length+' из 3</p><p>'+(current.allies.length?'В очереди: '+current.allies.length*4+'. '+current.allies.map(x=>teams[x]).join(', ')+'.':'Пока никто не записался на вахту.')+'</p>'+(current.selected.length?'<p class="muted">Порядок смен: '+current.selected.map(x=>teams[x]).join(' → ')+'.</p>':'')+button('returnHome','На обложку','text-btn','left')+'</div><div class="row">'+items+'</div><div class="row">'+(current.history.some(h=>h.id==='paper')?button('slip','Почтовый ящик · невостребованное','text-btn','book')+'<br>':'')+button('restart','Начать заново','text-btn','turn')+'</div>');
 $('returnHome').onclick=()=>{close();home()};
 $('restart').onclick=resetDialog;
 if($('slip'))$('slip').onclick=()=>{
  sheet('Вложение № 26','<div class="micro">Городская линия · старый носитель</div><div class="row"><p>На обороте бумажного талона карандашом исправлено слово «позже».</p><p>«Сверься, пока створки открыты. Метка на часах нужна к концу работы, а не для старта».</p><p class="muted">Другим почерком: «Если нажать дважды, переход не отменится. Предупреждать заранее».</p></div>'+button('backnote','К списку','text-btn','left'));$('backnote').onclick=chapters
 };
 document.querySelectorAll('[data-index]').forEach(x=>x.onclick=()=>{
  const i=+x.dataset.index, spot=current.history[i], item=story[spot.id],branch=item.next.startsWith('@')&&!['@roster','@end'].includes(item.next);
  sheet(item.title,'<p>Переход сюда заменит путь после этой сцены. Открытые финалы сохранятся.</p><div class="operate">'+button('here','С начала сцены','cta','play')+(branch?button('atChoice','К решению'):'')+button('noHere','Назад')+'</div>');
  const jump=action=>{close();s=structuredClone(current);rewind(i,action)};
  $('here').onclick=()=>jump(false);if(branch)$('atChoice').onclick=()=>jump(true);$('noHere').onclick=chapters
 })
}
function textPage(){
 const content=sc().lines.map(([role,t],i)=>'<button class="caption '+(i===s.line?'active':'')+'" data-line="'+i+'"><strong>'+roles[role]+'</strong>'+esc(t)+'</button>').join('');
 sheet(sc().title,'<p class="muted">Коснитесь реплики, чтобы вернуться к ней.</p>'+content);
 document.querySelectorAll('[data-line]').forEach(x=>x.onclick=()=>{close();s.phase='line';s.line=+x.dataset.line;s.part=0;s.clock=voice()?.start[s.line]||0;display()})
}
function settings(){
 const row=(id,label)=>'<div class="row"><label for="'+id+'">'+label+'<small id="'+id+'Val">'+Math.round(pref[id]*100)+'%</small></label><input id="'+id+'" type="range" min="0" max="100" step="1" value="'+Math.round(pref[id]*100)+'"></div>';
 const chips=(id,a)=>'<div class="switches">'+a.map(([v,title])=>'<button class="chip '+(pref[id]===v?'active':'')+'" data-pref="'+id+'" data-v="'+v+'">'+title+'</button>').join('')+'</div>';
 const avail=surface==='play'&&!!voice(),mode=surface==='play'&&s.phase==='line';
 sheet('Звук и текст',(mode&&avail?'<div class="row">'+button('change',reading()?'Слушать с этой реплики':'Читать вручную','text-btn',reading()?'play':'book')+'</div>':'')+
 row('voice','Голоса')+row('music','Музыка')+
 '<div class="row"><label>Субтитры при озвучке<input type="checkbox" id="subs" '+(pref.captions?'checked':'')+'></label></div>'+
 '<div class="row"><label>Движение планов<input type="checkbox" id="motion" '+(pref.motion!==false&&!lens?.reduced.matches?'checked':'')+' '+(lens?.reduced.matches?'disabled':'')+'></label>'+(lens?.reduced.matches?'<small>Анимацию отключили в настройках устройства. Смена кадров остаётся.</small>':'')+'</div>'+
 '<div class="row">Размер текста'+chips('size',[[.88,'Меньше'],[1,'Обычный'],[1.16,'Крупнее']])+'</div>'+
 '<div class="row">Темп озвучки'+chips('speed',[[.9,'0,9×'],[1,'1×'],[1.15,'1,15×'],[1.3,'1,3×']])+'</div>'+
 '<div class="row"><p class="muted">'+(surface==='play'&&media.music[sc().music]?'Играет «'+media.music[sc().music].title+'». ':'')+(allVoiced?'':avail?'Голоса доступны в этой сцене.':'Для части сцен озвучка в работе. ')+'Настройки остаются на этом устройстве.</p></div>'+
 (surface==='play'?button('resumeNow',running?'Вернуться':'Продолжить','cta','play'):''));
 for(const k of ['voice','music']){
  let r=$(k);percent(r,pref[k]);r.oninput=()=>{pref[k]=r.value/100;percent(r,pref[k]);$(k+'Val').textContent=r.value+'%';audio.levels();put(prefsKey,pref)}
 }
 $('motion').onchange=()=>{pref.motion=$('motion').checked;put(prefsKey,pref);lensPosition(null,true)};
 $('subs').onchange=()=>{pref.captions=$('subs').checked;put(prefsKey,pref)};
 document.querySelectorAll('[data-pref]').forEach(x=>x.onclick=()=>{
  const k=x.dataset.pref;pref[k]=+x.dataset.v;document.documentElement.style.setProperty('--type',pref.size);
  document.querySelectorAll('[data-pref="'+k+'"]').forEach(y=>y.classList.toggle('active',x===y));put(prefsKey,pref);
  if(surface==='play'&&s.phase==='line'){s.part=0;paintLine()}
 });
 if($('change'))$('change').onclick=()=>{close();s.mode=reading()?'listen':'read';s.clock=voice().start[s.line];s.part=0;paintLine();save();if(!reading())start()};
 if($('resumeNow'))$('resumeNow').onclick=()=>{close();if(mode)paintLine();start()}
}
$('sound').onclick=settings;$('chapters').onclick=chapters;$('close').onclick=close;
$('sheet').addEventListener('click',e=>{if(e.target===$('sheet')){let b=$('sheet').getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}});
$('prev').onclick=prev;$('next').onclick=next;$('advance').onclick=next;
$('toggle').onclick=()=>{running?stop():start();if(s.phase==='line')paintLine()};
$('words').onclick=()=>{if(reading())next();else $('toggle').click()};
$('words').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('words').click()}};
$('go').onclick=finishScene;$('page').onclick=textPage;
$('scrub').oninput=e=>{scrubbing=true;const x=+e.target.value;if(!reading())lensPosition(x,true);percent(e.target,x/+e.target.max);$('elapsed').textContent=reading()?x+1:fmt(x)};
$('scrub').onchange=e=>{scrubbing=false;const x=+e.target.value;if(reading())targetLine(Math.round(x));else{let t=voice().start,i=0;while(i<t.length-1&&t[i+1]<=x)i++;targetLine(i,0,x)}};
$('scrub').onblur=()=>{scrubbing=false};
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||$('sheet').open||surface!=='play'||e.target.tagName==='INPUT')return;
 if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();$('toggle').click()}
 if(e.key==='ArrowRight'){e.preventDefault();next()}
 if(e.key==='ArrowLeft'){e.preventDefault();prev()}
 if(e.key==='Escape'){e.preventDefault();if(running)stop();else chapters()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)stop();else if(!document.hidden&&readMotion)silentCamera()});
window.addEventListener('pagehide',()=>{if(running)stop()});
window.addEventListener('resize',()=>{if(surface==='play'&&s.phase==='line')paintLine()});
document.documentElement.style.setProperty('--type',pref.size);
home();
})();


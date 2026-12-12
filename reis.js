/* Рейс без заявки. У зрителя всегда есть текст; кино и звук запускаются только им самим. */
(function voyage(){
'use strict';
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],D=q('#dialog'),A=q('#rAudio'),C=q('#rCanvas'),
 F=window.REIS_FILM,T=window.REIS_TRACKS,R=q('#rReel'),seek=q('#rSeek'),root=document.documentElement,
 titles=all('.scene .copy h2').map(x=>x.textContent),paras=all('.scene').map(el=>[...el.querySelectorAll('.prose p')]),
 gate=q('#rGate'),aside=q('#n05 aside'),slot=document.createComment('Три расписания'),status=q('#rStatus');
if(!F||!T||!D?.showModal||T.length!==6)return;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)), pad=n=>String(n).padStart(2,'0'), fmt=s=>Math.floor(Math.max(0,s)/60)+':'+pad(Math.floor(Math.max(0,s))%60),
 still=()=>root.classList.contains('still'),set=(el,t)=>{if(el.textContent!==t)el.textContent=t},
 pref=(k,v)=>{try{if(v===undefined)return localStorage.getItem('f2126.reis.'+k);if(v===null)localStorage.removeItem('f2126.reis.'+k);else localStorage.setItem('f2126.reis.'+k,String(v))}catch{}};
const paths={
 book:'M3 5q5-2 9 1q4-3 9-1v14q-5-2-9 1q-4-3-9-1zM12 6v14',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6M22 9l-6 6',
 expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
 shrink:'M9 3v6H3M21 9h-6V3M15 21v-6h6M3 15h6v6',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',sync:'M5 8h14M5 12h14M5 16h14M12 3v3M12 18v3',
 card:'M3 5h18v14H3zM7 10v5M11 8v7M15 13h2',
 waves:'M3 10v4M7 7v10M11 3v18M15 5v14M19 9v6M23 11v2',
 rew:'M4 8a9 9 0 1 1-1 6M4 3v5h5',fwd:'M20 8a9 9 0 1 0 1 6M20 3v5h-5',
 play:'M7 4l13 8-13 8z',pause:'M6 5h3v14H6zM15 5h3v14h-3z'
};
function icon(el,n){
  if(el.dataset.icon===n)return;
  el.dataset.icon=n;
  el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[n]+'"'+(['pause','play'].includes(n)?' fill="currentColor"':'')+'/>'+(['rew','fwd'].includes(n)?'<text x="12" y="15.4" text-anchor="middle" fill="currentColor" stroke="none" font-family="Arial" font-size="8.5" font-weight="700">10</text>':'')+'</svg>'
}
all('[data-r]').forEach(x=>icon(x,x.dataset.r));
const times=T.map((r,i)=>F.storyboard[i].map(([n])=>r.cues[n][0])),night=matchMedia('(max-width: 760px), (max-height: 480px)');
let scene=0,phrase=-1,cut=-1,pending=0,session=0,lastPaint=-1,frame=0,hold=false,finished=false,nextWish=false,
 currentSrc='',quiet=pref('mute')==='1',explanations=pref('marks')!=='0',speed=Number(pref('speed'))||1,
 video=false,pausedReason='',lastSave=-1,lines=[],markKey='',drawing=null,gateMode='',tracking=true;
const rates=[.8,1,1.15,1.3,1.5];if(!rates.includes(speed))speed=1;
function tell(t){status.hidden=!t;set(status,t||'')}
function updateSound(){
 A.muted=quiet;A.defaultPlaybackRate=speed;A.playbackRate=speed;
 q('#rSound').setAttribute('aria-pressed',String(!quiet));icon(q('#rSound i'),quiet?'mute':'sound');
 q('#rSound').title=quiet?'Включить звук (M)':'Выключить звук (M)';
 set(q('#rSpeed'),String(speed).replace('.',',')+'×');q('#rSpeed').setAttribute('aria-label','Скорость воспроизведения '+speed+'×')
}
function uiPlay(){
 let going=!A.paused&&!A.ended&&D.open&&!gateMode;
 let btn=q('#rPlay');icon(btn.firstElementChild,going?'pause':'play');
 btn.title=going?'Пауза (пробел)':'Продолжить (пробел)';btn.setAttribute('aria-label',going?'Пауза':'Продолжить');
 D.classList.toggle('on-air',!!going)
}
function pos(){
 return clamp(pending!==null?pending:Number(A.currentTime)||0,0,T[scene].sec)
}
function store(force=false){
 if(!D.open||finished||!currentSrc)return;
 let v=pos();
 if(!force&&Math.abs(v-lastSave)<1.9)return;
 lastSave=v;
 if(v<1&&scene===0)return;
 pref('position',scene+'|'+v.toFixed(2))
}
function resumeData(){
 const [n,at]=(pref('position')||'').split('|').map(Number);
 return Number.isInteger(n)&&n>=0&&n<T.length&&Number.isFinite(at)&&at>=0&&at<=T[n].sec+.1?[n,Math.min(T[n].sec-.15,at)]:null
}
function resumeBtn(){
 const v=resumeData(),btn=q('#cinemaResume');btn.hidden=!v;
 if(v)set(btn,'Продолжить · '+pad(v[0]+1)+' / '+fmt(v[1])+' · '+titles[v[0]])
}
// Карточки повторяют именно данные рассказа. Шкала иллюстративна, не топографична.
const signs=[
 [[2,6,'name','L',4],[17,20,'fleet','L',18],[20,24,'trip','R',22,23],[24,26,'seats','R',25],[26,29,'wait','R',27],[34,36,'work','R'],[39,41,'counter','R',40]],
 [[7,11,'private','L',9,10],[21,23,'violin','R'],[23,26,'late','R',24],[32,35,'capacity','L',34]],
 [[18,20,'spring','L',19],[31,32,'clock','R'],[35,38,'stay','L',36]],
 [[9,12,'source','L',11],[14,16,'buttons','L',15],[23,27,'miss','R',24,25,26]],
 [[2,5,'lost','R',3],[8,11,'workshop','L',9],[25,28,'detour','L',27],[28,30,'pocket','L',29]],
 [[7,10,'job','L',8],[17,19,'wharf','L',18],[22,26,'walk','R',23,25],[29,31,'six','R',30],[39,42,'voice','R',41]]
];
const graphics={
 name:[['Имя в заявлении','Тот, кто ещё не вышел из дома',''],['На полях','А если отменить паром?','']],
 fleet:[['Флот Астры','46 катеров',''],['Флот Астры','46 катеров · 2 буксира','']],
 trip:[['«Ласточка»','18:07 · отправление','water'],['Другой берег','9 минут у причала','water'],['Возвращение','Больше рейсов нет','water']],
 seats:[['Вместимость','32 места','dots32'],['За три недели','0 заявок','dots32']],
 wait:[['За затоном','После второй смены',''],['Среднее ожидание','26 минут','']],
 work:[['За затоном','64 человека','']],
 counter:[['За три недели','0 заявок',''],['За три недели','0 заявок · 378 посадок','']],
 private:[['Астра видит','Два берега и время','water'],['Личный помощник','Причину поездки',''],['Через полчаса','Номер поездки забыт','']],
 violin:[['Пять помощников','От реки до третьего ряда','stops']],
 late:[['Опоздание','Слушательница · 3 мин',''],['Опоздание','Скрипач · 8 мин','']],
 capacity:[['В среднем за сутки','18 пассажиров',''],['За 4 минуты до рейса','3 катера','boats']],
 spring:[['Календарь','Встреча весны',''],['6 мероприятий','Все уже прошли','']],
 clock:[['Стоянка','9 минут','']],
 stay:[['В некоторые дни','20 на борту','dots20'],['На берег вышел','1 из 20','dots20']],
 source:[['Из семейных записей','Два поздравления',''],['И ещё','40 минут о рубанке','']],
 buttons:[['На рукаве','Две кнопки',''],['На выбор','Слово или по буквам','']],
 miss:[['Первая встреча','Опоздал',''],['Вторая встреча','Не пришёл',''],['Третья встреча','Объяснял отсутствие',''],['Ещё через неделю','Не брал трубку','']],
 lost:[['Расписание 01','Оставить паром',''],['Сменщикам за затоном','+12 минут в среднем','']],
 workshop:[['Расписание 02','Открыть мастерскую',''],['На берегу','С 18:00 · без записи','']],
 detour:[['Расписание 03','Крюк для 11 человек','detour'],['Речной бригаде','+12 минут к смене','detour']],
 pocket:[['Те же 12 минут','Кто заплатит временем?',''],['Кто заплатит временем?','У них не спросили','']],
 job:[['В расчёте','Пассажир',''],['На самом деле','28 лет за штурвалом','']],
 wharf:[['У склада','Причал с пандусом','shore'],['Предложение бригады','Напрямую, мимо острова','shore']],
 walk:[['Расписание 04','От пристани до склада','walk'],['От пристани до склада','7 минут пешком','walk'],['На обратном пути','Пробный рейс согласован','walk']],
 six:[['По четвергам','Катер с продуктами',''],['По четвергам','6 мест и ящик овощей','dots6']],
 voice:[['Мест всего шесть','Кому седьмое?','dots6'],['Седьмое место','На динамике','speaker']]
};
function drawSign(s,stage,u){
 if(!s)return '';
 let line='',point=(x,y,r=3.6,c='#bdd7cf')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>',
 path=(d,dash='')=>'<path d="'+d+'" stroke="#b2c9c4" fill="none" stroke-width="1.55" stroke-linecap="round" '+dash+'/>';
 if(s.startsWith('dots')){
   let count=Number(s.slice(4)),cols=count===32?16:count===20?10:6;
   for(let j=0;j<count;j++){
     let chosen=count===20&&stage?j===0:!(count===32&&stage);
     line+=point(9+(j%cols)*(220/(cols-1)),count===6?15:9+14*Math.floor(j/cols),count===6?6:3.85,chosen?'#f7c581':'#6a817f')
   }
 }else if(s==='boats'){
   for(let a=0;a<3;a++)line+=path('M'+(12+a*80)+' 17h48l-8 9H20'.replace(/H20/,'h-32')+'z m9-1v-8h22v8')+point(32+a*80,5,2,'#ffb762')
 }else if(s==='speaker'){
   line+=path('M12 11h20L53 2v27l-21-9H12zM20 21l3 7h6l-2-7');
   for(let j=0;j<20;j++){let h=3+9*Math.abs(Math.sin(j*.72+u*2));line+=path('M'+(71+j*8.15)+' '+(16-h)+'v'+2*h)}
 }else{
   const a=s==='detour'||s==='shore',d=a?'M10 24Q108 -12 230 22':'M10 16H230';
   line+=path(d,s==='walk'||s==='stops'?'stroke-dasharray="2 6"':'');
   if(a)line+=path('M10 24L230 22','stroke-dasharray="3 7" opacity=".58"');
   if(s==='stops')for(let j=0;j<5;j++)line+=point(10+j*55,16,3.8);
   line+=point(10,a?24:16)+point(230,a?22:16);
   let w=s==='water'&&stage===2?1-u:u;
   line+=point(a?(1-w)**2*10+2*(1-w)*w*108+w*w*230:10+220*w,a?(1-w)**2*24-24*(1-w)*w+w*w*22:16,5.3,'#ffbc74')
 }
 return '<svg viewBox="0 0 240 32" aria-hidden="true">'+line+'</svg>'
}
function mark(t,ci){
 const el=q('#rInk'),rec=signs[scene].find(x=>x[0]<=ci&&ci<x[1]);
 if(!rec||!explanations){el.hidden=true;markKey='';return}
 const [start,end,key,side,...steps]=rec,stage=steps.filter(x=>x<=ci).length,[h,b,kind]=graphics[key][stage],id=scene+key+stage;
 const a=T[scene].cues[stage?steps[stage-1]:start][0],z=T[scene].cues[steps[stage]||end]?.[0]??T[scene].sec;
 if(id!==markKey){
   markKey=id;el.hidden=false;el.dataset.side=side;el.dataset.code=key;
   el.innerHTML='<small></small><strong></strong><div></div>';set(el.children[0],h);set(el.children[1],b);
   el.lastElementChild.hidden=!kind;el.dataset.unit=''
 }
 if(kind){
   const f=still()?1:Math.round(clamp((t-a)/Math.max(.7,z-a-.3),0,1)*90)/90;
   if(el.dataset.unit!==String(f)){el.lastElementChild.innerHTML=drawSign(kind,stage,f);el.dataset.unit=String(f)}
 }
}

let paragraph=null,led=-1,retry=false,ticket=false,holdTime=0;
function center(){
 if(!tracking||phrase<0||!lines[phrase]||!R.clientHeight)return;
 const active=lines[phrase];
 R.scrollTop=Math.max(0,active.offsetTop-(R.clientHeight-active.offsetHeight)*.46)
}
function follow(on){
 tracking=on;
 q('#rSync').hidden=on;
 if(on)center()
}
function repaint(force=false){
 if(!D.open)return;
 let t=pos(),v=T[scene],ci=Math.max(0,v.cues.findLastIndex(row=>row[0]<=t+.0002)),
   k=Math.max(0,times[scene].findLastIndex(at=>at<=t+.0002));
 if(phrase!==ci||force){
   if(phrase!==ci&&lines[phrase])lines[phrase].removeAttribute('aria-current');
   phrase=ci;lines[ci]?.setAttribute('aria-current','true');
   set(q('#rCaption'),v.cues[ci][2]);center();
   const txt=paras[scene][v.cues[ci][1]];
   if(txt!==paragraph){paragraph?.classList.remove('in-voice');paragraph=txt;paragraph.classList.add('in-voice')}
   q('#rQuestion').hidden=!(scene===4&&ci>=30);
   q('#rQuestion').title='Остановить запись и рассмотреть расписания';
   q('#rQuestion').textContent='Три расписания →'
 }
 if(cut!==k||force){
   cut=k;set(q('#rCount'),pad(k+1)+' / '+pad(times[scene].length));
   q('#rCutPrev').disabled=k===0;q('#rCutNext').disabled=k===times[scene].length-1
 }
 mark(t,ci);
 if(!hold)seek.value=t;
 const now=fmt(Math.round(t*10)/10);
 if(led!==now){set(q('#rNow'),now);led=now;seek.setAttribute('aria-valuetext',now+' из '+fmt(v.sec))}
 q('.v-bar').style.setProperty('--pos',clamp(t/v.sec*100,0,100)+'%');
 if(force||Math.abs(lastPaint-t)>.026){
    F.expose(C,scene,ci,t,k);lastPaint=t
 }
 store()
}
function tick(time){
 frame=0;if(!D.open||document.hidden||gateMode||hold)return;
 if(time-holdTime>44){holdTime=time;repaint()}
 if(!A.paused&&!A.ended&&!still())frame=requestAnimationFrame(tick)
}
function wake(){
 if(frame)cancelAnimationFrame(frame);frame=0;
 if(!D.open||document.hidden)return;
 repaint(true);
 if(!gateMode&&!hold&&!A.paused&&!A.ended&&!still())frame=requestAnimationFrame(tick)
}
function settlePending(){
 if(pending===null||A.readyState<1||retry||A.error)return;
 const target=clamp(pending,0,Math.max(0,(Number.isFinite(A.duration)?A.duration:T[scene].sec)-.05));
 try{A.currentTime=target;pending=null}catch{}
}
function jump(t){
 finished=false;
 const target=clamp(t,0,T[scene].sec-.10);
 pending=target;settlePending();follow(true);wake();store(true)
}
function ready(){
 if(!D.open||A.getAttribute('src')!==currentSrc)return;
 settlePending();updateSound();wake()
}
function play(){
 if(!D.open||gateMode)return;
 let token=session;
 if(A.error||retry){
   pending=pos();retry=false;
   A.src=currentSrc;A.load()
 }
 settlePending();nextWish=true;
 let task;
 try{task=A.play()}catch{tell('Не удалось запустить звук. Нажмите ▶ ещё раз или откройте текст.');return}
 task?.catch(e=>{
    if(token!==session||!D.open||gateMode||!nextWish||e.name==='AbortError')return;
    if(A.error)retry=true;
    tell(retry?'Запись не загрузилась. Нажмите ▶ для повтора. Текст и кадры доступны.':'Воспроизведение остановлено. Нажмите ▶, чтобы продолжить.');
    nextWish=false;uiPlay()
 })
}
function stop(){nextWish=false;A.pause();uiPlay();store(true)}
function toggle(){
 if(gateMode)return;
 if(A.paused||A.ended){if(A.ended&&!retry)jump(0);play()}else stop()
}
function switchScene(i,t=0,run=!A.paused){
 if(i<0||i>=T.length)return;
 if(gateMode)hideGate();
 session++;stop();hold=false;finished=false;scene=i;
 const chapter=T[i];lastPaint=-1;pending=t;retry=false;
 led=-1;currentSrc=chapter.file;phrase=cut=-1;lastSave=-1;markKey='';tracking=true;
 tell('');q('#rSync').hidden=true;
 q('#rPrev').disabled=i===0;q('#rNext').disabled=i===T.length-1;
 set(q('#rHeading'),titles[i]);set(q('#rScene'),'Сцена '+pad(i+1)+' / '+pad(T.length));
 all('[data-j]').forEach((el,j)=>{if(j===i)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')});
 R.replaceChildren();
 lines=chapter.cues.map(([start,p,s],j)=>{
   let line=document.createElement('button');line.type='button';line.className='r-line';
   line.title='Перейти к '+fmt(start);line.dataset.at=start;line.dataset.para=p;
   line.setAttribute('aria-label',fmt(start)+'. '+s);line.textContent=s;
   line.onclick=()=>{jump(start+.004);line.focus({preventScroll:true})};
   line.addEventListener('keydown',e=>{if(e.key==='Tab')follow(false)});
   R.append(line);return line
 });
 R.scrollTop=0;set(q('#rTime'),fmt(chapter.sec));seek.max=chapter.sec;
 q('#rTicks').innerHTML=times[i].slice(1).map(x=>'<b style="left:'+(100*x/chapter.sec)+'%"></b>').join('');
 const startCut=Math.max(0,times[i].findLastIndex(u=>u<=t));
 F.prime(i,startCut);
 A.src=currentSrc;A.load();updateSound();
 if(run)play();
 wake();uiPlay()
}
function open(i=0,t=0){
 if(!D.open){
  currentSrc='';root.classList.add('at-film');D.showModal();q('#rPlay').focus({preventScroll:true})
 }
 switchScene(i,t,true);
 if(night.matches)follow(true)
}
function close(){
 if(!D.open)return;
 store(true);stop();session++;
 if(gateMode)hideGate();if(frame)cancelAnimationFrame(frame);frame=0;
 D.close();root.classList.remove('at-film');resumeBtn();
 let p=paragraph||paras[scene][0];
 p.tabIndex=-1;
 p.focus({preventScroll:true});p.scrollIntoView({block:'center',behavior:'instant'});
 q('#returnFilm').hidden=finished;
 if(!finished)set(q('#returnFilm'),'▶  К записи · '+fmt(pos()))
}
function hideGate(){
 if(!gateMode)return;
 if(slot.parentNode)slot.replaceWith(aside);
 gateMode='';gate.hidden=true;
 for(let el of all('.v-nav,.v-page,.v-console'))el.inert=false;
 if(D.open)q('#rPlay').focus({preventScroll:true})
}
function interlude(mode){
 if(!D.open||gateMode)return;
 stop();gateMode=mode;tell('');let last=mode==='end';finished=last;
 if(last){pref('position',null);q('#returnFilm').hidden=true}
 else{aside.before(slot);q('#rVote').append(aside)}
 if(frame)cancelAnimationFrame(frame);frame=0;
 for(let el of all('.v-nav,.v-page,.v-console'))el.inert=true;
 q('#rVote').hidden=last;q('#rFin').hidden=!last;q('#rArchive').hidden=!last;
 set(q('#rProceed'),last?'Сначала':mode==='peek'?'Продолжить':'К шестой сцене →');
 set(q('#rAgain'),last?'Открыть текст':'К пятой сцене');
 gate.hidden=false;gate.scrollTop=0;gate.focus({preventScroll:true});
 q('#rProceed').onclick=()=>{
   hideGate();
   if(last)switchScene(0,0,true);else if(mode==='peek')play();else switchScene(5,0,true)
 };
 q('#rAgain').onclick=()=>{
    if(last){close();return}
    hideGate();if(mode!=='peek')jump(times[4].at(-1)+.01);wake()
 }
}
function selectCut(n){let t=times[scene][cut+n];if(t!=null)jump(t+.63<T[scene].sec?t+.57:t+.01)}
function keypress(e){
 if(!D.open||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;
 if(e.code==='Escape'){
   e.preventDefault();
   if(gateMode&&gateMode!=='end'){q('#rAgain').click();return}
   close();return
 }
 if(gateMode)return;
 if(e.target.matches('input,select,textarea')&&e.code!=='Space')return;
 if(e.code==='Space'&&e.target.matches('button')&&e.target.id!=='rPlay')return;
 const binding={Space:toggle,KeyM:()=>q('#rSound').click(),KeyF:()=>q('#rExpand').click(),
  KeyD:()=>q('#rMotion').click(),ArrowLeft:()=>jump(pos()-10),ArrowRight:()=>jump(pos()+10),
  Home:()=>jump(0),End:()=>jump(T[scene].sec-.25)};
 if(binding[e.code]){e.preventDefault();binding[e.code]()}
}
function adjust(){
 const enabled=!still();
 q('#rMotion').setAttribute('aria-pressed',String(enabled));q('#rMotion').title=enabled?'Остановить движение (D)':'Включить движение (D)';
 q('#rMark').setAttribute('aria-pressed',String(explanations));q('#rExpand').setAttribute('aria-pressed',String(video));
 q('#rExpand').title=video?'Показать текст сбоку (F)':'Крупный план (F)';icon(q('#rExpand i'),video?'shrink':'expand');
 D.classList.toggle('cinema',video);wake()
}
function bind(){
 const run=fmt(Math.round(T.reduce((sum,row)=>sum+row.sec,0)));
 set(q('#runTime'),'голос ИИ '+run+' · чтение ≈ 10 мин');
 q('#cinemaStart').hidden=false;q('#cinemaStart').onclick=()=>open();
 const later=()=>{const v=resumeData();if(v)open(v[0],v[1]);else open(scene,pos())};
 q('#cinemaResume').onclick=later;resumeBtn();
 const floater=document.createElement('button');floater.type='button';floater.id='returnFilm';floater.hidden=true;floater.onclick=later;document.body.append(floater);
 all('.scene-listen').forEach((b,i)=>{b.hidden=false;b.onclick=()=>open(i)});
 q('#leaveFilm').onclick=q('#rAllText').onclick=close;
 q('#rQuestion').onclick=()=>interlude('peek');
 q('#rPlay').onclick=toggle;
 q('#rPrev').onclick=()=>switchScene(scene-1);q('#rNext').onclick=()=>switchScene(scene+1);
 q('#rCutPrev').onclick=()=>selectCut(-1);q('#rCutNext').onclick=()=>selectCut(1);
 q('#rBack').onclick=()=>jump(pos()-10);q('#rFwd').onclick=()=>jump(pos()+10);
 q('#rSound').onclick=()=>{quiet=!quiet;pref('mute',quiet?'1':'0');updateSound()};
 q('#rMotion').onclick=()=>{q('#motion').click();adjust()};
 q('#rMark').onclick=()=>{explanations=!explanations;pref('marks',explanations?'1':'0');adjust()};
 q('#rExpand').onclick=()=>{video=!video;adjust()};
 q('#rSpeed').onclick=()=>{speed=rates[(rates.indexOf(speed)+1)%rates.length];pref('speed',speed);updateSound()};
 q('#rSync').onclick=()=>follow(true);
 all('[data-j]').forEach((el,index)=>el.onclick=()=>switchScene(index));
 for(let type of ['wheel','touchstart','pointerdown'])R.addEventListener(type,()=>{if(!A.paused)follow(false)},{passive:true});
 R.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown'].includes(e.key))follow(false)});
 D.addEventListener('cancel',e=>{e.preventDefault();close()});
 seek.addEventListener('input',()=>{jump(Number(seek.value))});
 seek.addEventListener('change',()=>{hold=false;wake()});
 for(let type of ['loadedmetadata','canplay'])A.addEventListener(type,ready);
 A.addEventListener('timeupdate',()=>{if(D.open&&!gateMode&&!hold&&!document.hidden)repaint()});
 A.addEventListener('playing',()=>{if(!D.open||gateMode){A.pause();return}tell('');retry=false;uiPlay();wake()});
 A.addEventListener('play',()=>{uiPlay();wake()});
 A.addEventListener('pause',()=>{if(!D.open)return;uiPlay();wake()});
 A.addEventListener('waiting',()=>{if(D.open&&nextWish&&!gateMode)tell('Загрузка записи…')});
 A.addEventListener('error',()=>{
  if(!D.open||!currentSrc||A.getAttribute('src')!==currentSrc)return;
  retry=true;nextWish=false;uiPlay();tell('Запись недоступна. Кадры и текст открыты. Нажмите ▶, чтобы повторить.')
 });
 A.addEventListener('ended',()=>{
   if(!D.open||gateMode||!A.ended||!nextWish)return;
   if(scene===4){interlude('choose');return}
   if(scene===5){interlude('end');return}
   switchScene(scene+1,0,true)
 });
 document.addEventListener('keydown',keypress);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){store(true);if(frame)cancelAnimationFrame(frame);frame=0}else wake()});
 window.addEventListener('pagehide',()=>{if(D.open)stop()});
 window.addEventListener('pageshow',wake);
 new MutationObserver(adjust).observe(root,{attributes:true,attributeFilter:['class']});
 new ResizeObserver(()=>{wake();center()}).observe(C);
 F.paintAgain(wake);adjust();updateSound()
}
bind()
})();
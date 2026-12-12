(function archive() {
'use strict';
const FRAMES=[[["Опись 01","Четыре предмета"],["Ключ","Кому можно вернуться?"],["2126","Условная точка наблюдения"],["Проверка","Что случится после отказа?"],["Банда","Урожай и свобода продажи"]],[["Банда","Из одного плода две пряности"],["1602–1605","У общин разные договоры"],["1621","Монополия силой"],["Имя покупателя","Кто остался на рынке?"]],[["Счёт","К расходам добавился налоговый доход"],["1765","Дивани · право на доходы"],["Закупка","Часть местных сборов идёт на товар"],["Проверка","Кто распоряжается поступлениями?"]],[["120 кресел","Две избирательные коллегии"],["1830","Начало завоевания Алжира"],["Ст. 2 и 30","Равенство граждан · 60 мест у каждой коллегии"],["Цена голоса","За креслами разное число избирателей"]],[["Два листка","1945 и 1949"],["17.08.1945","Провозглашение независимости"],["27.12.1949","Передача суверенитета"],["1962","Референдум в Алжире"]],[["Перос-Баньос","Индийский океан"],["03.09.2018","Мари Лизби Элизе · Гаага"],["1967–1973","Запрет возвращения и выселение"],["Дом","Чьё право предстоит восстановить?"]],[["Три вопроса","Земля · база · право на возвращение"],["25.02.2019","Консультативное заключение суда"],["22.05.2025","Подписание · срок не начал течь"],["20.11.2026","Суд: договор ещё не ратифицирован"]],[["655,957","Один евро · две валюты"],["1945 → 1999","От французского франка к евро"],["2019","Новые правила для западной зоны"],["Голоса","Правительство и жители"]],[["Опись","Как вещь попала в собрание?"],["20.09.2024","284 предмета с Бали и 4 скульптуры с Явы"],["Индонезия","Кто составил список?"],["Декабрь 2025","Другое дело · коллекция Дюбуа"],["Джакарта","Кто напишет новую этикетку?"]],[["Старые связи","Чьи выгоды под угрозой?"],["1885","Парламентский спор во Франции"],["Цена отказа","Переговоры, издержки или принуждение?"],["1965","Кваме Нкрума · понятие неоколониализма"]],[["Опись 01","Что именно мы возвращаем?"],["Три утраты","Выбор · доходы · представительство"],["Ключ","Хватит ли его, чтобы попасть домой?"],["Соберите свидетельства","Документ · возражение · результат"],["2126","Чьё последнее слово?"]]];
const $=id=>document.getElementById(id);
const SVG={
arrow:'<path d="M3 12h17M13 5l7 7-7 7"/>',
left:'<path d="M21 12H4m7-7-7 7 7 7"/>',
diag:'<path d="M5 19 19 5M6 5h13v13"/>',
play:'<path d="M6 3.8v16.4c0 .85.96 1.36 1.68.91l13-8.2a1.08 1.08 0 0 0 0-1.82l-13-8.2A1.1 1.1 0 0 0 6 3.8Z" fill="currentColor" stroke="none"/>',
pause:'<path d="M5 3h5v18H5zm9 0h5v18h-5z" fill="currentColor" stroke="none"/>',
rew:'<path d="M4 10a9 9 0 1 1 1 7M4 4v6h6"/><path d="M9 15V9l-2 2m9 2c0-5-4-5-4 0s4 5 4 0" transform="translate(2 2) scale(.9)" stroke-width="1.4"/>',
music:'<path d="M9 18V5l12-3v13M9 9l12-3"/><ellipse cx="5.6" cy="18.3" rx="3.3" ry="2.55"/><ellipse cx="17.6" cy="15.3" rx="3.3" ry="2.55"/>',
list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2" stroke-width="1.8"/>',
book:'<path d="M2 4Q6 2 12 5Q17 2 22 4v16q-5-2-10 1-5-3-10-1ZM12 5v16"/>',
expand:'<path d="M3 9V3h6M15 3h6v6M3 15v6h6m6 0h6v-6"/>',
contract:'<path d="M9 3v6H3m12-6v6h6M3 15h6v6m12-6h-6v6"/>',
screen:'<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8M10 8l5 3-5 3Z"/>',
auto:'<path d="M3 4v16l11-8zm12 2 7 6-7 6"/>',
x:'<path d="M5 5l14 14m0-14L5 19"/>',
star:'<path d="M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10ZM4 2v4M2 4h4"/>'
};
function icon(name){return '<i><svg aria-hidden="true" viewBox="0 0 24 24">'+SVG[name]+'</svg></i>'}
function pad(n){return String(n).padStart(2,'0')}
function sec(t){t=Math.max(0,Math.round(Number(t)||0));return Math.floor(t/60)+':'+pad(t%60)}
function cites(ids){return ids.map(id=>`<button class="cite" title="${SOURCES[id][2]}" aria-label="Источник ${id}. ${SOURCES[id][2]}" data-ref="${id}">[${id}]</button>`).join('')}
Object.assign(window,{$,cites,icon});
const voice=$('voice'),body=document.body,dialog=$('dialog'),autoBtn=$('auto'),plate=$('plate'),area=$('page'),reader=$('read'),seek=$('seek'),pbtn=$('play');
let index=-1,cinema=false,userMusic=false,auto=true,speed=1,pending=false,track=0,stamp='',currentTheme='',serial=0,manualUntil=0,highlight=-1,messages,bookmark=-1;
let dialogStack=[],dialogMode=null,wasPlaying=false,captionClips=[],initiation=0;;
const saved=(prop,value)=>{try{if(value===undefined)return localStorage.getItem('archive2126.'+prop);localStorage.setItem('archive2126.'+prop,value)}catch{}};
const reduce=()=>document.documentElement.classList.contains('still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const seen=new Set((saved('seen')||'').split(',').filter(Boolean).map(Number));
const channels=[$('bgA'),$('bgB')];
let fadeFrame=0;
function notify(s){clearTimeout(messages);$('toast').hidden=false;$('toast').textContent=s;messages=setTimeout(()=>$('toast').hidden=true,4500)}
function volume(){
  cancelAnimationFrame(fadeFrame);
  const target=userMusic ? (voice.paused ? 0.72 : 0.36) : 0;
  const from=channels.map(m=>m.volume), t=performance.now();
  function change(now){
    const u=Math.min(1,(now-t)/(reduce()?180:730));
    channels.forEach((m,k)=>{let v=track===k?target:0;m.volume=Math.max(0,Math.min(1,from[k]+(v-from[k])*u));if(u===1&&!v)m.pause()});
    if(u<1)fadeFrame=requestAnimationFrame(change)
  }
  fadeFrame=requestAnimationFrame(change)
}
function music(){
  const theme=index===-1?'archive':STORY[index].score;
  $('music').setAttribute('aria-pressed',String(userMusic));$('music').title=userMusic?'Выключить фоновую музыку':'Включить фоновую музыку';
  if(userMusic){
    if(theme!==currentTheme){track=1-track;currentTheme=theme;const m=channels[track];m.pause();m.src='./audio/'+theme+'.mp3';m.volume=0}
    const m=channels[track];if(m.paused)m.play().catch(e=>{if(e.name!=='AbortError'&&m===channels[track]&&userMusic){userMusic=false;currentTheme='';music();notify('Не удалось запустить музыку. Проверьте папку audio.')}})
  }volume()
}
function offset(){
  return isFinite(voice.duration)&&voice.duration?voice.duration:(index<0?0:CUES[STORY[index].id]?.seconds||1)
}
function redrawPlay(){
  const on=!voice.paused&&!voice.ended;
  body.classList.toggle('playing',on);pbtn.innerHTML=icon(on?'pause':'play');pbtn.title=on?'Пауза':'Слушать главу';pbtn.setAttribute('aria-label',pbtn.title);
  volume()
}
async function play(){
  if(index<0)return;
  const v=++serial;
  if(voice.ended||voice.currentTime>=offset()-.025)voice.currentTime=0;
  pending=true;
  voice.playbackRate=speed;
  try{await voice.play()}catch(e){if(v===serial&&e.name!=='AbortError'){notify('Запись не запустилась. Нажмите «Слушать» или проверьте аудиофайл.')}}finally{if(v===serial){pending=false;redrawPlay()}}
}
function stop(){serial++;pending=false;voice.pause();redrawPlay()}
function togglePlay(){if(index<0)return;if(voice.paused&&!pending){manualUntil=0;play()}else stop()}
function makeCaptions(){
  const s=STORY[index],cue=CUES[s.id];captionClips=[];
  if(!cue)return;
  if(cue.cues?.length){
    cue.cues.forEach(([at,line],k)=>{
      const end=cue.cues[k+1]?.[0]||cue.seconds;
      const max=innerWidth<600?72:120;
      let frag='',bits=[];
      for(let word of line.split(/\s+/)){if(frag&&frag.length+word.length>max){bits.push(frag);frag=''}frag+=(frag?' ':'')+word}
      if(frag.length<16&&bits.length)bits[bits.length-1]+=' '+frag;else bits.push(frag);
      let dt=at;bits.forEach(bit=>{captionClips.push([dt,bit]);dt+=(end-at)*(bit.length+1)/(line.length+1)})
    });return
  }
  s.pars.forEach((p,j)=>{
    const start=cue.paragraphs[j],end=(cue.paragraphs[j+1]||cue.seconds)-.25;
    const words=p.split(/\s+/),max=innerWidth<600?55:96;
    let phrases=[],line='';
    words.forEach((w,i)=>{
      if(line.length+w.length+1>max||(line.length>max*.5&&/[!?;.][»”]?$/.test(line))){phrases.push(line);line=''}
      line+=(line?' ':'')+w;
    });
    if(line&&line.length<14&&phrases.length)phrases[phrases.length-1]+=' '+line;else if(line)phrases.push(line);
    const length=s=>s.replace(/[0-9]{4}/g,'XXX XX XX XXXX XX XXX').length+s.split(/[,.:!?—]/).length*2;
    const total=phrases.reduce((sum,z)=>sum+length(z),0);let t=start;
    phrases.forEach(z=>{captionClips.push([t,z]);t+=(end-start)*length(z)/total})
  })
}
function update(force=false){
  if(index<0)return;
  let d=offset(),t=voice.currentTime||0;
  seek.max=String(d);seek.value=String(t);seek.style.setProperty('--pos',(100*t/d)+'%');seek.setAttribute('aria-valuetext',sec(t)+' из '+sec(d));
  $('elapsed').textContent=sec(t);$('duration').textContent=sec(d);
  const cue=CUES[STORY[index].id];
  let p=cue?cue.paragraphs.findLastIndex(x=>x<=t+.12):-1;
  if(highlight!==p||force){
    highlight=p;
    const frame=FRAMES[index][Math.max(p,0)];
    $('moment').innerHTML='<b>'+frame[0]+'</b><span>'+frame[1]+'</span>';
    $('live-instrument').innerHTML=STORY[index].action+icon('diag');
    if(cinema&&!reduce())$('moment').animate([{opacity:0,translate:'-8px 0'},{opacity:1,translate:'0 0'}],{duration:420});
    document.querySelectorAll('#transcript p').forEach((el,j)=>{
      el.classList.toggle('current',j===p);if(j===p&&p>0&&!cinema&&Date.now()>manualUntil&&!dialog.open){
        let ref=innerWidth<=820?reader:area, b=ref.getBoundingClientRect(),r=el.getBoundingClientRect();
        if(r.bottom>b.bottom-20||r.top<b.top-10)ref.scrollBy({top:r.top-b.top-30,behavior:reduce()?'instant':'smooth'})
      }
    });
  }
  if(cinema){let cap=captionClips.findLast(c=>c[0]<=t+.18)?.[1];if(!cap)cap=STORY[index].title;if(cap!==stamp){stamp=cap;$('subtitles').textContent=cap}}
}
function project(v){
  cinema=Boolean(v&&index>=0);body.classList.toggle('project',cinema);
  $('expand').innerHTML=icon(cinema?'contract':'expand');$('expand').title=cinema?'Вернуться к тексту':'Развернуть иллюстрацию';$('expand').setAttribute('aria-label',$('expand').title);
  $('screen').setAttribute('aria-pressed',String(cinema));$('screen').title=cinema?'Вернуться к тексту':'Иллюстрация и субтитры';$('screen').innerHTML=icon(cinema?'book':'screen')+'<span>'+(cinema?'Текст':'Показ')+'</span>';
  $('subtitles').hidden=!cinema;stamp='';manualUntil=0;update(true)
}
function route(n){
  try{history.replaceState(null,'',n<0?location.href.split('#')[0]:('#'+STORY[n].id))}catch{}
}
function timeline(){
  $('timeline').innerHTML=STORY.map((s,i)=>`<button data-jump="${i}" data-caption="${s.place} · ${s.date}" class="${seen.has(i)?'done':''}" aria-label="Глава ${i+1}. ${s.title}" ${i===index?'aria-current="step"':''}><b></b><span>${s.id}</span></button>`).join('');
  $('timeline').style.setProperty('--progress',Math.max(0,index)*10+'%')
}
function bookmarkBtn(){
  const s=STORY[bookmark];$('resume').hidden=!s||!bookmark;
  if(s)$('resume').innerHTML='Продолжить с главы '+s.id+' · '+s.place+icon('arrow')
}
function go(n,run=false,show=cinema,fromAudio=false){
  if(dialog.open)finishDialog(false);
  if(n>10)n=-1;if(n<0)n=-1;
  stop();index=n;const s=STORY[n];
  body.classList.toggle('cover',n<0);$('intro').hidden=n>=0;reader.hidden=n<0;$('player').hidden=n<0;
  if(n<0){project(false);bookmarkBtn();document.title='Чьё последнее слово? · Архив 2126';timeline();route(-1);music();if(!fromAudio)$('main').focus({preventScroll:true});return}
  saved('last',n);bookmark=n;seen.add(n);saved('seen',[...seen].join(','));
  document.title=s.title+' · '+s.id+' · Архив 2126';
  $('main').scrollTop=0;reader.scrollTop=area.scrollTop=0;highlight=-1;manualUntil=0;
  plate.src='./images/'+s.id+'.png';plate.alt=s.alt;plate.dataset.scene=s.id;
  $('stage').style.setProperty('--backdrop','url("./images/'+s.id+'.png")');
  $('location').innerHTML=`${s.place}<b></b><span>${s.date}</span>`;
  $('label').textContent=s.id+' / 11   ·   '+s.mechanism;
  $('chapterTitle').textContent=s.title;
  $('transcript').innerHTML=s.pars.map((t,i)=>`<p>${t}${s.links[i]?.length?' '+cites(s.links[i]):''}</p>`).join('');
  $('aside').innerHTML=`<h3>${s.note[0]}</h3><p>${s.note[1]} ${cites(s.note[2])}</p>`;
  $('labverb').textContent=s.action;$('labtitle').textContent=s.ask;$('belowLab').innerHTML=s.action+icon('diag');
  $('forward').title=n===10?'К обложке':'Следующая глава';$('forward').setAttribute('aria-label',$('forward').title);
  $('back').title=n===0?'К обложке':'Предыдущая глава';$('back').setAttribute('aria-label',$('back').title);
  $('readNext').innerHTML='<span><span class="kicker">'+(n===10?'Конец рассказа':'Дальше · '+STORY[n+1].id)+'</span>'+(n===10?'К обложке':STORY[n+1].title)+'</span>'+icon('arrow');
  $('more-story')?.remove();
  $('append-compare')?.remove();
  if(n===9)$('transcript').insertAdjacentHTML('beforebegin','<button id="append-compare" class="outline" data-act="compare">Сравнить три державы '+icon('diag')+'</button>');
  if(n===10)$('readNext').insertAdjacentHTML('beforebegin','<a class="other" id="more-story" href="./future.html"><span class="kicker">Художественная история · 10 минут</span>Будущее с ИИ: «Рейс без заявки» '+icon('diag')+'</a>');
  timeline();route(n);
  voice.src='./audio/'+s.id+'.mp3';voice.load();voice.playbackRate=speed;
  makeCaptions();project(show);music();
  if(!reduce()){
    $('plate').animate([{opacity:.32},{opacity:1}],{duration:480,easing:'ease-out'});
    document.querySelector('.textcolumn').animate([{opacity:.25,translate:'0 .3rem'},{opacity:1,translate:'0 0'}],{duration:360})
  }
  if(!fromAudio)(cinema?$('main'):$('chapterTitle')).focus({preventScroll:true});
  if(run)play();
}
function direct(n){const wasOn=!voice.paused||pending;const wasDialog=dialog.open;go(n,wasDialog?false:wasOn,wasDialog?false:cinema)}
const COMPARISONS=[{"country":"Великобритания","old":"Бенгалия · 1765","now":"Чагос · 1965–2026","lever":"Доходы с территории → стратегический доступ","left":"Ост-Индской компании было недостаточно сбыта. Получив право на доходы, она смогла содержать аппарат власти и финансировать закупки из местных поступлений. В этой цепочке покупатель мог воздействовать и на условия, в которых жил поставщик.","right":"На Чагосе важен не сбор доходов, а доступ к конкретному месту в океане. Договор 2025 года показывает возможный обмен: признание суверенитета Маврикия при длительном сохранении британских полномочий для работы базы. Позиция США тоже влияет на возможность реализации сделки. На 20 ноября 2026 года ратификация не состоялась.","test":"Маврикий вынес вопрос на международный уровень. Жители добивались собственного голоса. Даже если два государства придут к согласию, право конкретной семьи вернуться не вытекает из этого автоматически.","ids":[5,6,7,15,16,17,18,19,36],"jump":6},{"country":"Франция","old":"Алжир · 1947","now":"Дакар и Яунде · 2019–2026","lever":"Правила представительства → правила обмена","left":"В Алжире часть европейских поселенцев и их политические союзники выигрывали от равного числа мест у неравных коллегий. Их положение поддерживала конкретная норма, которую можно найти на одной странице закона. Статут одновременно обещал гражданское равенство.","right":"В валютных союзах сходство с прошлым не означает тождества. Гарантия обмена требует обязательств и координации. Участники западного союза сохранили фиксированный курс, но изменили управление и вопрос резервов. В Центральной Африке действуют иные условия. Реформу в Дакаре нельзя выдавать за реформу в Яунде.","test":"Участники могут хотеть предсказуемого курса и спорить о том, кто хранит резервы. В 2025 году Сенегал добился ухода французского военного контингента, не выходя из валютного союза. Отказ в одной сфере не требует разрыва во всех остальных.","ids":[8,23,24,34,39,40],"jump":7},{"country":"Нидерланды","old":"Острова Банда · 1602–1621","now":"Индонезия · 2023–2026","lever":"Исключительное право покупки → судьба изъятых вещей","left":"Отдельные общины искали союзников и договаривались о торговле. Компания добивалась единственного канала сбыта. Принуждение и последовавшее разрушение местного общества отделяют эту монополию от простой рыночной удачи.","right":"В делах о возврате коллекций положение сторон иное. Голландское учреждение располагало предметами и описями. Индонезийские специалисты восстанавливали происхождение вещей, формировали требования и меняли итог. В сентябре 2024 года оформили возврат 288 предметов. В октябре в Джакарте показывали возвращённые ценности.","test":"Состоявшийся возврат ограничивает тезис о неизменной власти бывшей метрополии. Он не означает, что все коллекции переданы или что исчерпан спор о месте их хранения. Дела о Банда и Бадунге относятся к разным островам и событиям.","ids":[1,2,3,26,27,28,37],"jump":8}];
function compareProgram(which){
  return `<div class="sources-controls">${dialogStack.length?'<button class="forth" data-act="pop">'+icon('left')+' Назад</button>':''}</div>
  <div class="compareIntro"><p>Зачем удерживать влияние, если уже не надо управлять целой колонией? Во многом затем, чтобы сохранить доступ к тому, что трудно заменить: месту в океане, устойчивому курсу, музейной коллекции. Но договориться о доступе и распоряжаться без согласия другого — разные виды власти.</p>
  <p>Смена государственного флага меняет законные полномочия. Она не переносит порт, не создаёт новую систему расчётов и не переписывает музейную опись. Старый порядок могут поддерживать и те, кому он выгоден внутри независимой страны. Проверьте, где его удалось изменить.</p></div>
  <div class="tabs" aria-label="Сопоставить исторические случаи">${COMPARISONS.map((c,i)=>`<button class="tab" data-contrast="${i}" aria-pressed="${which===i}">${c.country}</button>`).join('')}</div>
  <div id="pairing" aria-live="polite">${compareBody(which)}</div>
  <details class="credits"><summary>Почему это не три «национальных характера»?</summary><p>Британская и нидерландская компании обе торговали, договаривались и принуждали. Французские политики спорили между собой о самом праве на экспансию. Нынешние правительства, банки и музеи не действуют как единое лицо. Сравнение выделяет конкретные способы получить власть, а не врождённые свойства народов или единую политику на протяжении веков. ${cites([2,7,29,30])}</p><p>Шесть эпизодов подобраны для сравнения механизмов. Это не выборка, по которой можно измерить, как часто каждая страна прибегала к принуждению. Стрелка времени не означает, что один случай стал причиной другого.</p></details>`
}
function compareBody(i){const c=COMPARISONS[i];return `<p class="kicker lever">${c.lever}</p><div class="compare-row"><section><h3>${c.old}</h3><p>${c.left}</p></section><section><h3>${c.now}</h3><p>${c.right}</p></section></div><div class="reply"><h3>Кто изменил ход дела?</h3><p>${c.test}</p></div><div class="evidence">Документы ${cites(c.ids)}</div><div class="lab-foot"><button class="forth" data-jump="${c.jump}">Открыть эпизод ${pad(c.jump+1)} ${icon('arrow')}</button><button class="outline" data-jump="9">Проверить вывод ${icon('diag')}</button></div>`}
function makeRef(k,active){
  const [addr,author,title,what]=SOURCES[k];
  let text=`<span class="nr">${k===0?'◇':pad(k)}</span><div><b>${author}</b><h3>${title}</h3><p>${what}</p></div>`;
  return addr?`<a class="ref${k===active?' active':''}" href="${addr}" target="_blank" rel="noopener noreferrer" id="sref-${k}">${text}${icon('diag')}</a>`:`<div class="ref">${text}</div>`
}
const voiceLength=()=>sec(STORY.reduce((n,x)=>n+(CUES[x.id]?.seconds||0),0));
const voiceLabel='Синтетическая озвучка: Google Gemini 3.8 Flash TTS. Голоса рассказчика и архивной пометки не являются записями исторических лиц.';
function credits(){
return `<details class="credits"><summary>Об издании и управлении</summary>
<p>«Архив 2126» · авторский документальный рассказ Astra. Срез проверки 12.12.2026. Сцены соединяют научные работы, нормативные тексты, музейные каталоги и личный рассказ. Оценочные выводы принадлежат автору. Географические и политические названия относятся к описанному периоду.</p>
<p>Будущее и опись вымышлены. Все иллюстрации созданы с помощью генеративной графики, они не архивные фотографии, портреты свидетелей или копии документов. Схемы выполнены в SVG. Цифры в квадратных скобках открывают сведения об источнике. Расположение точек в схеме зала иллюстрирует число мест, а не план здания. Описание и порядок событий в воображаемом музее условны. ${voiceLabel} Музыка создана для издания. Абзацы подсвечиваются по времени записи, фразы в режиме показа появляются по меткам озвучки.</p>
<p>Стрелки по краям счётчика «Кадр» меняют иллюстрацию и переводят запись к нужной фразе. ← и → · главы. Пробел · пауза. M · музыка. F · показ. D · включить или остановить движение картин. Esc · выход из диалога или показа. Когда фокус на кнопке, пробел нажимает её. Прогресс сохраняется только локально, если это разрешено браузером.</p>
<p>Около 20 минут: ${voiceLength()} звучания плюс время на работу с предметами. Углублённые заметки и отдельная фантастическая история в эти 20 минут не входят.</p></details>`
}
function dshow(kind,ref=-1,restore=false){
  if(!dialog.open){wasPlaying=!voice.paused||pending;stop();dialogStack=[]}
  else if(!restore&&dialogMode)dialogStack.push({...dialogMode,y:$('scrollbody').scrollTop});
  dialogMode={kind,ref};
  let title='',top='',html='',s=STORY[index];dialog.className='dialog-'+kind;
  const prev=dialogStack.length?`<button class="forth" data-act="pop">${icon('left')} Назад</button> `:'';
  if(kind==='compare'){
    top='Сравнение · три державы';title='Что пережило конец империй?';html=compareProgram(ref>=0?ref:0)
  }else if(kind==='menu'){
    title='Содержание';top='Архив / 2126';
    html=`<p class="description">11 глав · ${voiceLength()} аудио · время на задания выбираете сами</p><p class="about-voice"><b>Об аудиодорожке.</b> ${voiceLabel}</p><div class="sources-controls"><button class="outline" data-act="compare">Сравнить три державы ${icon('diag')}</button></div>`+STORY.map((z,i)=>`<button class="tocrow${i===index?' here':''}" data-jump="${i}"><span class="nr">${z.id}</span><img src="./images/${z.id}.png" alt=""><span><b>${z.title}</b><small>${z.place} · ${z.date}</small></span><span class="time">${sec(CUES[z.id]?.seconds)}</span>${icon('arrow')}</button>`).join('')+'<a class="other" href="./future.html"><span class="kicker">Отдельный рассказ · 10 минут чтения</span>«Рейс без заявки» · Будущее с ИИ '+icon('diag')+'</a>';
  }else if(kind==='lab'){
    title=s.ask;top='Рабочий стол · '+s.id+' / 11';html=LAB.html(index)
  }else if(kind==='notes'){
    let id=ref<0?(s?.id||'01'):pad(ref+1);top='Исследовательское приложение · '+id;title=STORY[Number(id)-1].title;
    html=`<div class="sources-controls">${prev}<a class="outline" href="./research.md" download>Сохранить заметки · MD</a></div>
    <div class="reading-notes">${NOTES[id]}</div><div class="lab-foot"><button class="forth" data-act="pop">${icon('left')} Назад</button>${id!=='11'?`<button class="outline" data-notes="${Number(id)}">К заметкам ${pad(Number(id)+1)} ${icon('arrow')}</button>`:''}</div>`;
  }else{
    title='Источники и метод';top=s&&kind!=='all'?'Глава '+s.id+' · '+s.place:'Архив / 2126';
    let list=kind==='all'||!s?SOURCES.map((_,i)=>i):s.bibliography;
    if(ref>=0&&!list.includes(ref))list=[ref,...list];
    html=`<p class="description">Проверка фактов: 12 декабря 2026 года. Ссылки на документы откроются в новой вкладке при подключении к интернету. Заметки с разбором доступны офлайн.</p><div class="sources-controls">${prev}<button data-act="research" class="outline">${icon('book')} Разбор документов</button><button class="outline" data-act="compare">Сравнить три державы</button>${s&&kind!=='all'?'<button class="outline" data-act="all">Весь список</button>':''}</div>${credits()}<div class="source-list">${list.map(i=>makeRef(i,ref)).join('')}</div>`;
  }
  $('eyebrow').textContent=top;$('dialogtitle').textContent=title;$('dialogbody').innerHTML=html;
  if(!dialog.open)dialog.showModal();
  $('scrollbody').scrollTop=0;
  if(kind==='sources'&&ref>=0){const el=$('sref-'+ref);el?.focus({preventScroll:true});el?.scrollIntoView({block:'center'})}
  else if(kind==='menu'&&index>4){document.querySelector('.here')?.scrollIntoView({block:'center'})}
  else dialog.querySelector('.x').focus({preventScroll:true})
}
function pop(){let d=dialogStack.pop();if(!d){finishDialog(true);return}dshow(d.kind,d.ref,true);$('scrollbody').scrollTop=d.y}
function finishDialog(resume=true){
  if(!dialog.open)return;dialog.close();dialogMode=null;dialogStack=[];if(resume&&wasPlaying)play();wasPlaying=false
}
function action(k){
  switch(k){
    case 'begin':go(0,false,false);break;
    case 'listen':go(0,true,true);break;
    case 'resume':go(bookmark,false,false);break;
    case 'home':go(-1);break;
    case 'play':togglePlay();break;
    case 'music':userMusic=!userMusic;music();break;
    case 'auto':auto=!auto;autoBtn.setAttribute('aria-pressed',String(auto));notify(auto?'Включён переход к следующей главе':'Пауза в конце каждой главы');break;
    case 'speed':{let opts=[1,1.15,1.3,1.5,.85];speed=opts[(opts.indexOf(speed)+1)%opts.length];voice.playbackRate=speed;$('speed').textContent=String(speed).replace('.',',')+'×';break}
    case 'rew':manualUntil=0;voice.currentTime=Math.max(0,voice.currentTime-10);update(true);break;
    case 'cinema':project(!cinema);break;
    case 'sources':dshow('sources');break;
    case 'research':dshow('notes');break;
    case 'all':dshow('all');break;
    case 'compare':dshow('compare',index===1||index===4||index===8?2:index===3||index===7?1:0);break;
    case 'menu':dshow('menu');break;
    case 'lab':dshow('lab');break;
    case 'back':if(index>=0)direct(index-1);break;
    case 'forward':if(index===10)go(-1);else direct(index+1);break;
    case 'close':finishDialog();break;
    case 'pop':pop();break;
  }
}
function init(){
  document.querySelectorAll('[data-i]').forEach(x=>x.outerHTML=icon(x.dataset.i));
  $('dust').innerHTML=Array.from({length:38},(_,k)=>`<u style="left:${(k*23.024)%100}%;top:${8+k*41.51%94}%;animation-delay:-${(k*3.13)%18}s"></u>`).join('');
  channels.forEach(c=>c.volume=0);bookmark=Number(saved('last')||-1);
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b){if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)finishDialog()}return}
    const d=b.dataset;
    if(d.contrast!==undefined){
      const k=Number(d.contrast);dialogMode.ref=k;
      document.querySelectorAll('[data-contrast]').forEach(x=>x.setAttribute('aria-pressed',String(Number(x.dataset.contrast)===k)));
      $('pairing').innerHTML=compareBody(k);
      const loc=b.parentElement.getBoundingClientRect(),clip=$('scrollbody').getBoundingClientRect();
      if(clip.bottom-loc.bottom<180){$('scrollbody').scrollBy({top:loc.top-clip.top-12,behavior:reduce()?'instant':'smooth'})}
    }else if(d.jump!==undefined)direct(Number(d.jump));
    else if(d.ref!==undefined)dshow('sources',Number(d.ref));
    else if(d.notes!==undefined)dshow('notes',Number(d.notes));
    else if(d.act)action(d.act);
    else if(dialogMode?.kind==='lab')LAB.act(index,b)
  });
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;
    if(dialog.open){if(e.key==='Escape'){e.preventDefault();if(dialogStack.length)pop();else finishDialog()}return}
    if(e.target.matches('input,textarea,select,summary'))return;
    if(e.key==='ArrowRight'){e.preventDefault();action('forward')}
    if(e.key==='ArrowLeft'){e.preventDefault();action('back')}
    if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();if(index<0)action('listen');else togglePlay()}
    if(e.code==='KeyM')action('music');
    if(e.code==='KeyF'&&index>=0)action('cinema');
    if(e.key==='Escape'&&cinema)project(false)
  });
  dialog.addEventListener('cancel',e=>{e.preventDefault();finishDialog()});
  [area,reader].forEach(el=>{['wheel','touchmove','pointerdown'].forEach(ev=>el.addEventListener(ev,()=>manualUntil=Date.now()+14000,{passive:true}))});
  seek.addEventListener('input',()=>{manualUntil=0;voice.currentTime=Number(seek.value);update(true)});
  voice.addEventListener('play',redrawPlay);voice.addEventListener('pause',redrawPlay);
  voice.addEventListener('loadedmetadata',()=>update(true));voice.addEventListener('timeupdate',()=>update());
  voice.addEventListener('ended',()=>{if(index>=0&&index<10&&auto&&!dialog.open)go(index+1,true,cinema,true);else if(index===10){project(false);notify('Конец рассказа. Какую подпись вы оставите у фотографии?')}});
  window.addEventListener('resize',()=>{if(index>=0){makeCaptions();update(true)}});
  window.addEventListener('pagehide',()=>{stop();channels.forEach(a=>a.pause())});
  window.addEventListener('pageshow',ev=>{if(ev.persisted){userMusic=false;music()}});
  const m=location.hash.match(/^#(0[1-9]|10|11)$/);if(m)go(Number(m[1])-1,false,false,true);else{timeline();bookmarkBtn()}
}
init();
})();
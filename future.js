const VARIANTS=[
 [
  "Сохранить паром",
  "На воде",
  "Ежедневно · 32 места",
  "За затоном",
  "+12 минут в среднем",
  "Тридцать два места остаются открытыми для тех, кто придёт без заявки. В посёлке за затоном по вечерам по-прежнему ждут катер. Чьё время стоило бы записать в расходы парома, помимо времени пассажиров?"
 ],
 [
  "Открыть комнату",
  "На пристани",
  "Каждый вечер",
  "За затоном",
  "−12 минут в среднем",
  "Обе секции отправятся на малые катера. Мастерская на берегу сохранит возможность встречи. Кто перестанет приходить, если исчезнет повод просто сесть на паром?"
 ],
 [
  "Изменить путь катера",
  "На воде",
  "До 11 пассажиров",
  "У речников",
  "+12 минут к смене",
  "За затоном ждать придётся меньше. У других людей станет длиннее рабочий день. Кто, кроме смотрительницы и пассажиров, должен согласиться на такое расписание?"
 ]
];
(function(){
  const $=q=>document.querySelector(q),$$=q=>Array.from(document.querySelectorAll(q));
  const parts=$$('.scene'),buttons=$$('.step'),res=$('#result');
  const get=(k,v)=>{try{if(v===undefined)return localStorage.getItem('f2126.'+k);localStorage.setItem('f2126.'+k,v)}catch{}};
  let size=Number(get('size'))||100,choice=get('choice'),rum=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function scale(n){size=Math.max(85,Math.min(150,n));document.documentElement.style.setProperty('--fontsize',size/100+'em');$('#smaller').disabled=size===85;$('#larger').disabled=size===150;$('#level').textContent=size+'%';get('size',size)}
  function show(n){
    choice=n;
    const c=VARIANTS[n];if(!c)return;
    $$('.vote').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===n)));
    res.innerHTML=`<div><span>${c[1]}</span>${c[2]}</div><div><span>${c[3]}</span>${c[4]}</div><p>${c[5]}</p>`;
    get('choice',n);
  }
  $('#smaller').onclick=()=>scale(size-5);$('#larger').onclick=()=>scale(size+5);$$('.vote').forEach((x,i)=>x.onclick=()=>show(i));scale(size);if(choice!==null&&choice!==undefined&&choice!=='')show(Number(choice));
  let active=-1,queued=false;
  function update(){
    queued=false;
    const current=Math.max(0,parts.findLastIndex(p=>p.getBoundingClientRect().top<=innerHeight*.41));
    if(active!==current){active=current;buttons.forEach((b,j)=>{if(j===active)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});$('#pos').textContent='0'+(current+1)+' / 06';}
    const frac=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);$('#prog').style.transform='scaleX('+Math.min(1,Math.max(0,frac))+')'
  }
  window.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(update)}},{passive:true});window.addEventListener('resize',update);window.addEventListener('load',update);update();
  document.addEventListener('keydown',e=>{if($('#dialog')?.open||e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return;if(['ArrowLeft','ArrowRight'].includes(e.key)){const i=Math.max(0,Math.min(5,active+(e.key==='ArrowRight'?1:-1)));e.preventDefault();parts[i].scrollIntoView({behavior:rum||document.documentElement.classList.contains('still')?'instant':'smooth',block:'start'});parts[i].focus({preventScroll:true})}})
})();
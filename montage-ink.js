/* Легенда, цифры и линии. Ступени зависят от настоящего времени фонограммы.
   Ни счётчиков с промежуточными ложными значениями, ни относительных площадей
   при неизвестных долях. m.refs ссылается на индексы SOURCES из book.js. */
window.archiveInk=(()=>{
 'use strict';
 const gold='#ffd28c',mint='#94ddd2',white='#fff7e2',grey='#c1cdc4',rule='#859e90';
 const txt=(x,y,s,size=16,c=white,anc='middle',face='ui')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anc+'" fill="'+c+'" class="ink-'+face+'" font-size="'+size+'">'+s+'</text>';
 const line=(d,c=gold,w=1.5,a=1,reveal=false)=>'<path d="'+d+'" stroke="'+c+'" fill="none" stroke-width="'+w+'" opacity="'+a+'" stroke-linecap="round" stroke-linejoin="round" '+(reveal?'class="ink-trace" pathLength="1" stroke-dasharray="1"':'')+'/>';
 const ring=(x,y,r,c,a=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" opacity="'+a+'"/>';
 const field=(title,refs,body)=>({title,refs,body});
 const big=(title,refs,headline,sub)=>field(title,refs,txt(9,43,headline,headline.length>22?22:headline.length>16?25:31,gold,'start','serif')+line('M10 55H310',rule,.8,.58,true)+txt(10,80,sub,sub.length>33?14:15.5,white,'start'));
 const split=(title,refs,A,B,a,b,n=1)=>field(title,refs,
 line('M160 12V75',rule,.8,.63,true)+txt(80,40,A,23,gold,'middle','serif')+txt(80,69,a,14.4)+
 (n?txt(239,40,B,23,mint,'middle','serif')+txt(239,69,b,14.4):txt(239,48,'?',29,grey)));
 function route(title,refs,words,level){
    let out='';
    for(let i=0;i<words.length;i++){
     let visible=i<=level,y=19+i*29;
     if(i)out+=line('M16 '+(y-22)+'v15',visible?gold:rule,1,visible?.96:.44,visible);
     out+=ring(16,y,5.4,visible?gold:rule,visible?1:.45)+ring(16,y,2,'#0c201e');
     if(visible)out+=txt(35,y+5,words[i],words[i].length>28?14.5:16.5,i===level?gold:white,'start');
    }
    return field(title,refs,out)
 }
 function chair(k,late){
    let out='',both=k>=1||late;
    for(let side of [-1,1]){
       let c=both?(!late&&k===1?(side<0?'var(--warm,#ffd28c)':'var(--cool,#94ddd2)'):(side<0?gold:mint)):grey;
       for(let r=0;r<4;r++){
         const count=[9,13,17,21][r];
         for(let j=0;j<count;j++){
           const a=.1+(j/(count-1))*1.36,x=160+side*(64+r*25)*Math.sin(a),y=58-(24+r*10.4)*Math.cos(a);
           out+=ring(x.toFixed(2),y.toFixed(2),2.68,c,.98)
         }
       }
    }
    out+=(both?txt(80,74,'60 мест',18,gold)+txt(240,74,'60 мест',18,mint):txt(160,77,'120 мест',23,gold,'middle','serif'));
    return field(late?(k?'Разный вес голосов':'Две коллегии'):k===2?'А сколько избирателей?':'Собрание Алжира · 1947',[8],out);
 }
 function inventory(k){
   let out='',count=0;
   for(let j=0;j<8;j++)for(let i=0;i<36;i++){
      const c=count<284?(k===1?'var(--warm,#ffd28c)':k>1?gold:grey):k>1?'var(--cool,#94ddd2)':grey;
      out+=ring(12+i*8.46,7+5.88*j,2.1,c);count++;
   }
   out+=k?txt(10,79,'284 · Бадунг',16.5,gold,'start')+(k>1?txt(310,79,'4 · Ява',16.5,mint,'end'):''):txt(160,78,'288 предметов',22,gold,'middle','serif');
   return field(k?'Состав · 288 предметов':'Соглашение · 20.09.2024',[27],out);
 }
 function fork(heading,refs,source,targets,k){
   let out=txt(11,51,source,17,gold,'start','serif');
   const u=targets.length;
   for(let j=0;j<u;j++){
      let y=u===2?24+j*42:15+j*31,v=j<=k;
      out+=line('M103 45 C130 45 131 '+y+' 159 '+y,v?gold:rule,1.4,v?1:.37,v);
      if(v)out+=ring(161,y,3.8,mint)+txt(175,y+5,targets[j],targets[j].length>14?14.3:16,white,'start')
   }
   return field(heading,refs,out)
 }
 function balances(k){
    let out=txt(11,21,'Дакар',16.5,white,'start')+txt(307,21,'655,957 XOF',19,gold,'end');
    out+=line('M12 32H308',gold,2.1,1,true);
    if(k>0)out+=txt(11,58,'Яунде',16.5,white,'start')+txt(307,58,'655,957 XAF',19,mint,'end')+line('M12 69H308',mint,2.1,1,true);
    return field(k>1?'Курс за 1 евро · две валюты':'Курс за 1 евро',k?[21,22]:[21],out)
 }
 function rooms(k){
   let q='';
   for(let j=0;j<(k>1?2:1);j++){
     const y=18+j*44,n=j?6:8,c=j?mint:gold;
     for(let i=0;i<n;i++)q+=ring(16+i*13,y,4.7,c);
     q+=txt(127,y+4,j?'6 стран · центр':'8 стран · запад',16,c,'start');
     q+=txt(11,y+22,j?'Часть резервов хранят во Франции':k===1?'Без постоянного представителя':'Хранить во Франции не обязаны',14,white,'start')
   }
   return field(k===1?'Реформа · управление':'Хранение резервов',[23,24],q)
 }
 function ledger(k){
   let out=txt(10,16,'Расход',14.5,grey,'start')+txt(173,16,'Доход',14.5,grey,'start')+
    line('M10 24H310M157 4V85',rule,.95,.8)+txt(10,49,'Покупка ткани',16.5,white,'start');
   if(k)out+=txt(173,49,'Продажа',16.5,white,'start');
   if(k===2)out+=txt(173,75,'+ Налог',18,gold,'start')+line('M171 82H269',gold,1.5,1,true);
   return field('Модель счёта · без сумм',[6],out)
 }
 function make(id,k){
   switch(id){
    case 'owner':return big('Условная опись',[],'Вернуть владельцу','А кто вправе получить вещь?');
    case 'window':return split('Граница рассказа',[],'2126','2026','Точка обзора','Срез источников',k);
    case 'refusal':return k===0?big('Мысленный опыт',[],'Одна сторона против','Что случится после отказа?'):route('Как проверить власть',[],['Кто мог настоять на своём?','Кто заплатил за отказ?','Куда обратиться за пересмотром?'],k-1);
    case 'mace':return fork('Две пряности',[1],'Плод',['Семя · орех','Оболочка · мацис'],1);
    case 'market':return k<2?fork(k?'Что мешало монополии?':'Выбор на рынке',k?[2,3]:[38],'Урожай',['Рис','Ткань','Серебро'],2):big('Цель компании',[2,3],'Один покупатель','Продавец не выбирает покупателя');
    case 'banda':return big('Острова Банда',[2,4],'1621','Монополию навязали силой');
    case 'ledger':return ledger(k);
    case 'diwani':return big('Бенгалия · Бихар · Орисса',[5,6],k?'Дивани':'1765','Компания получает право на сборы');
    case 'circle':return k===0?big('Обычная закупка',[],'Купец ищет деньги','Сначала нужно оплатить товар'):fork('Куда шли местные сборы',[6,7],'Доходы',['Закупки','Армия'],k-1);
    case 'seats':return chair(k,false);
    case 'share':return chair(k,true);
    case 'statute':return k===0?big('Статут Алжира · 1947',[8],'Статья 2','Равенство граждан'):k===2?split('Сколько было избирателей?',[8,9],'I коллегия','II коллегия','Меньше','Больше'):split('Статья 30 · распределение',[8],'I коллегия','II коллегия','60 мест','60 мест');
    case 'dates':return split('Два события · Индонезия',[11,12],'17.08.1945','27.12.1949','Провозглашение','Передача власти',k);
    case 'proclamation':return big('Джакарта',[11,12],'17 августа 1945','Объявлена независимость');
    case 'transfer':return k?big('Хартия · статья 2',[13],'Запад Новой Гвинеи','Решение отложили'):big('Гаага · передача суверенитета',[12,13],'27 декабря 1949','Получатель — федерация');
    case 'algeria':return route('Алжир · другая хронология',[10,14],['Война за независимость','Переговоры в Эвиане','Референдум · 1962'],2);
    case 'witness':return big('Гаага · свидетельство',[15],'3 сентября 2018','Суду показывают запись рассказа');
    case 'crossing':return big('По рассказу Мари Лизби Элизе',[15],'Четыре дня в пути','Перос-Баньос → Маврикий');
    case 'separate':return split('До независимости',[16],'1965','1968','Чагос отделён','Независимость',k);
    case 'key':return split('Разные свидетельства',[15],'Ключ','Рассказ','Вымысел','Запись в суде');
    case 'three':return route('Не один вопрос',[],['Кому принадлежит земля?','Кто управляет базой?','Кому можно вернуться?'],k);
    case 'court':return big('Международный суд ООН',[16],'25 февраля 2019','Консультативное заключение');
    case 'agreement':return k===0?big('Чагос · подписание',[17],'22 мая 2025','Лондон и Порт-Луи'):k===1?split('Что предусмотрел бы договор',[17],'Маврикий','Британия','Суверенитет','Работа базы'):k===2?big('При вступлении в силу',[17,18],'99 лет','Первоначальный срок договора'):big('Переселение по договору',[17],'Диего-Гарсия','Исключение из правила');
    case 'condition':return big('Статус на дату решения суда',[18],'20 ноября 2026','Договор ещё не ратифицирован');
    case 'parity':return balances(k);
    case 'currency':return k===2?big('Гарантия обмена',[23],'Казначейство Франции','По условиям соглашений'):split('История курса',[20],'1945','1999','Франк КФА','Привязка к евро',k);
    case 'reserves':return rooms(k);
    case 'objects':return inventory(k);
    case 'origin':return route('Работа комитета Индонезии',[26],['Сверить описи','Установить происхождение','Добиться возвращения'],k?2:1);
    case 'dubois':return big('Другое дело · декабрь 2025',[28],'Коллекция Дюбуа','Переданы первые четыре образца');
    case 'interest':return route('Возможная мотивация',[],['Уже есть связи и бюджет','Потери ощутимы сразу','Чья-то выгода придёт позднее'],k);
    case 'debate':return split('Франция · спор 1885 года',[29,30],'Ферри','Клемансо','За экспансию','Против доводов');
    case 'choice':return k<2?big('Мысленный опыт',[],'Все согласны',k?'Это не доказывает принуждение':'Можно ли было отказаться?'):k===2?big('Мысленный опыт',[],'Появилось возражение','Что произошло дальше?'):fork('Возможные исходы',[],'Отказ',['Переговоры','Потеря выгод','Принуждение'],2);
    case 'term':return big('Концепция Кваме Нкрумы',[31,35],'Неоколониализм','Кто принимает ключевые решения?');
    case 'rights':return [big('Банда',[2,3],'Выбор покупателя','Кому продать свой урожай?'),big('Бенгалия',[6],'Доходы','Кто решает, куда идут сборы?'),big('Алжир',[8],'Представительство','Что может изменить мой голос?')][k];
    case 'door':return big('Условная сцена',[],'Ключ у владельца','Путь домой всё ещё закрыт');
    case 'evidence':return route('Что сохранить для читателя',[],['Текст соглашения','Голос несогласного','Что изменилось на деле?'],2);
   }
   return null;
 }
 return make;
})();
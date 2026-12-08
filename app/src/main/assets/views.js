'use strict';
const paths={
  today:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3m-17-7 2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 5h1m4 0h1m-6 3h1m4 0h1"/>',
  journal:'<path d="M5 3h14a1 1 0 0 1 1 1v16H6a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1zM4 17a2 2 0 0 1 2-2h14M8 7h8m-8 4h6"/>',
  stats:'<path d="M3 3v18h18M8 16v-4m5 4V8m5 8v-6"/>',
  book:'<path d="M12 7c-2-3-7-3-9-2v14c3-1 7-1 9 2 2-3 6-3 9-2V5c-2-1-7-1-9 2zm0 0v14"/>',
  chat:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l2-3a8.5 8.5 0 1 1 15-5.5zM9 12h.1m3.9 0h.1m3.9 0h.1"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2 2m8.8 8.8 2 2m0-12.8-2 2m-8.8 8.8-2 2"/><circle cx="12" cy="12" r="7"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', arrow:'<path d="M4 12h15m-5-5 5 5-5 5"/>',
  next:'<path d="m9 6 6 6-6 6"/>', prev:'<path d="m15 6-6 6 6 6"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>',
  drop:'<path d="M12 3c3 5 7 9 7 13a7 7 0 0 1-14 0c0-4 4-8 7-13z"/>',
  bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/>',
  more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  guide:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 4m0 3h.01"/>'
};
const icon=(name)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>';
const esc=(x)=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
const fmt=(date,opts)=>validDate(date)?new Intl.DateTimeFormat('ru-RU',opts).format(from(date)):'—';
const short=(date)=>fmt(date,{day:'numeric',month:'short'});
const long=(date)=>fmt(date,{day:'numeric',month:'long',year:'numeric'});
const plural=(n,one,few,many)=>n%100>=11&&n%100<=14?many:n%10===1?one:n%10>=2&&n%10<=4?few:many;
const nDays=(n)=>n+' '+plural(n,'день','дня','дней');
const primaryNav=[['today','Сегодня'],['calendar','Календарь'],['journal','Дневник'],['stats','Аналитика']];
const secondaryNav=[['book','Библиотека'],['chat','Поддержка'],['guide','Как пользоваться'],['settings','Настройки']];
const nav=[...primaryNav,...secondaryNav];
const route=()=>decodeURIComponentSafe(location.hash.slice(1)||'today');
function decodeURIComponentSafe(v){try{return decodeURIComponent(v)}catch{return 'today'}}
const paint=(id,html)=>{document.getElementById(id).innerHTML=html};
let selected=today(), month=selected.slice(0,7)+'-01', filter='Все', query='', activePrompt='', summary='';
const btn=(label,action,style='quiet',glyph='',value='')=>'<button type="button" class="button '+style+'" data-action="'+action+'"'+(value?' data-value="'+esc(value)+'"':'')+'>'+ (glyph?icon(glyph):'')+esc(label)+'</button>';
const link=(label,to,glyph='')=>'<a class="link" href="#'+to+'">'+esc(label)+(glyph?' '+icon(glyph):'')+'</a>';
const pageHead=(title,desc='',right='')=>'<div class="heading"><div><h1>'+title+'</h1>'+(desc?'<p class="muted">'+desc+'</p>':'')+'</div>'+right+'</div>';
const panel=(html,cls='')=>'<section class="panel '+cls+'">'+html+'</section>';
const emptyText=(str)=>'<p class="muted">'+str+'</p>';
const navRoute=()=>route().split('/')[0];
function currentSection(part=navRoute()) {
  return part==='article'?'book':part==='report'?'stats':part;
}
function navItem([id,label],current,extraClass='') {
  return '<a class="navlink '+extraClass+'" href="#'+id+'" title="'+label+'" aria-label="'+label+'" '+(id===current?'aria-current="page"':'')+'>'+icon(id)+'<span>'+label+'</span></a>';
}
function render() {
  const part=navRoute();
  const current=currentSection(part);
  const extra=secondaryNav.find(([id])=>id===current);
  paint('nav',primaryNav.map(item=>navItem(item,current)).join('')+
    secondaryNav.map(item=>(item[0]==='settings'?'<div class="nav-divider"></div>':'')+navItem(item,current,'secondary-nav')).join('')+
    '<button type="button" class="navlink more-toggle" data-action="more" aria-controls="dialog" aria-haspopup="dialog" aria-expanded="false"'+
    (extra?' data-active aria-label="Ещё, открыт раздел «'+extra[1]+'»"':'')+'>'+icon('more')+'<span>Ещё</span></button>');
  paint('crumb','Личный дневник <span aria-hidden="true">/</span> '+(nav.find(([id])=>id===current)?.[1]??'Сегодня'));
  paint('top-actions',demo?'<span class="demo-tag">ДЕМО</span>'+btn('Начать дневник','start','primary small','plus'):btn('Напоминания','show-reminders','quiet small','bell'));
  paint('rail-foot',icon('lock')+'<span>Данные хранятся<br>в этом браузере</span>');
  const pages={today:todayPage,calendar:calendarPage,journal:journalPage,stats:statsPage,book:bookPage,chat:chatPage,guide:guidePage,settings:settingsPage,article:articlePage,report:reportPage};
  paint('main',(storageError?'<p class="callout">Хранилище браузера недоступно или не удалось прочитать данные. Проверьте настройки браузера и сохраните резервную копию.</p>':'')+(Object.hasOwn(pages,part)?pages[part]():todayPage()));
}
const colored=(color,label)=>'<span><i class="dot '+color+'"></i>'+label+'</span>';
function weekStrip(date) {
  const start=add(date,-((from(date).getDay()+6)%7));
  return '<div class="weekstrip" aria-label="Дни недели">'+Array.from({length:7},(_,i)=>{
    const d=add(start,i);
    return '<button class="week-day '+dayColor(d)+'" data-action="pick" data-value="'+d+'" aria-label="'+long(d)+'" aria-pressed="'+(d===date)+'"><span>'+fmt(d,{weekday:'short'})+'</span>'+from(d).getDate()+'<i aria-hidden="true"></i></button>';
  }).join('')+'</div>';
}
const chip=(label,action,pressed)=>'<button type="button" class="chip" data-action="'+action+'" data-value="'+esc(label)+'" aria-pressed="'+Boolean(pressed)+'">'+esc(label)+'</button>';
function waveform(c) {
  const length=c.actualNext?gap(c.actualNext,c.last):c.count;
  const count=Math.min(90,Math.max(1,length));
  const angle=360/count, radius=103, center=128;
  const point=(a,r=radius)=>[center+r*Math.sin(a*Math.PI/180),center-r*Math.cos(a*Math.PI/180)];
  const marks=Array.from({length:count},(_,i)=>{
    const date=add(c.last,i), color=data.logs[date]?.period?'#ed6658':date===c.ovulation?'#c27b21':c.fertile&&date>=c.fertile&&date<c.ovulation?'#3c8972':'#ffffffa0';
    const a=point(i*angle+angle*.14), b=point((i+1)*angle-angle*.14);
    return '<path d="M '+a.join(' ')+' A '+radius+' '+radius+' 0 0 1 '+b.join(' ')+'" stroke="'+color+'" stroke-width="15" stroke-linecap="round" fill="none"/>';
  }).join('');
  const marker=point(Math.min(count-1,Math.max(0,c.day-1))*angle+angle/2);
  return '<div class="cycle-orbit"><svg viewBox="0 0 256 256" role="img" aria-label="День '+c.day+' цикла">'+marks+'<circle cx="'+marker[0]+'" cy="'+marker[1]+'" r="5" fill="#242c28" stroke="white" stroke-width="2"/></svg><div class="orbit-center"><span>ДЕНЬ ЦИКЛА</span><strong>'+c.day+'</strong><small>из '+length+(c.actualNext?'':' · прогноз')+'</small></div></div><div class="orbit-legend">'+colored('period','Месячные')+colored('fertile','Фертильное окно')+colored('ovulation','Овуляция')+'</div>';
}
function feature(a=articles[0]){
  const isCycle=a.id==='cycle-basics';
  return '<a class="feature '+(isCycle?'cycle-feature':'')+'" href="#article/'+a.id+'"><div class="feature-copy"><p class="mini muted">'+(isCycle?'<span class="feature-badge">'+icon('book')+' Библиотека</span>':'Из библиотеки')+'</p><h2>'+esc(a.title)+'</h2><span class="feature-link">'+(isCycle?'Открыть статью':'Читать')+' '+icon('arrow')+'</span></div>'+ (isCycle?'<img class="feature-art" src="cycle-art.svg?v=12" alt="" width="320" height="240">':'<img class="feature-photo" src="cover.jpg" alt="" width="420" height="300">')+'</a>';
}

function pregnancyWeek(g){
  const base='https://www.nhs.uk/best-start-in-life/pregnancy/week-by-week-guide-to-pregnancy/';
  const range=g.week<13?'1st':g.week<28?'2nd':'3rd';
  const url=g.week>=4&&g.week<=41?base+range+'-trimester/week-'+g.week+'/':base;
  return panel('<h2>Неделя за неделей</h2><p class="muted">Материал о развитии ребёнка и изменениях в организме на вашем сроке.</p><a class="link" href="'+url+'" target="_blank" rel="noopener noreferrer">'+(g.week>=4&&g.week<=41?'Читать про '+g.week+'-ю неделю в NHS':'Открыть справочник NHS')+'</a>');
}
function todayPage() {
  const c=cycleInfo(selected), entry=data.logs[selected]??{}, g=gestation(selected);
  const cycleMode=['cycle','trying'].includes(data.mode);
  const isPeriod=entry.period===true, isFertile=Boolean(c.fertile&&selected>=c.fertile&&selected<=c.ovulation);
  let phaseTitle='Начните с даты', detail='Отметьте начало последних месячных.', caption='Личный дневник';
  if(cycleMode&&c.day){
    phaseTitle=isPeriod?'Менструация':c.delay?'Ожидаемая дата прошла':selected===c.ovulation?'Расчётная овуляция':isFertile?'Фертильное окно':!c.ovulation?'Фаза не определена':selected<c.ovulation?'Вероятная фолликулярная фаза':'Вероятная лютеиновая фаза';
    detail=c.delay?'Ожидаемая дата прошла '+nDays(c.delay)+' назад.':isPeriod?'Месячные отмечены в дневнике.':(c.actualNext?'Следующая запись · ':'Ожидаемая менструация · ')+short(c.actualNext||c.next);
    caption=c.actualNext?'ПРОШЛЫЙ ЦИКЛ':'ТЕКУЩИЙ ЦИКЛ';
  }
  if(data.mode==='pregnancy'){phaseTitle=g?g.week+' нед. '+g.extra+' дн.':'Укажите срок';detail=g?'Предполагаемая дата родов · '+short(g.due):'Укажите дату последних месячных или срок.';caption='БЕРЕМЕННОСТЬ';}
  if(data.mode==='peri'){phaseTitle='Перименопауза';detail='Записывайте сон, приливы и изменения цикла.';caption='ВАШ ДНЕВНИК';}
  if(data.mode==='postpartum'){phaseTitle='Восстановление';detail=data.birth&&selected>=data.birth?nDays(gap(selected,data.birth))+' после родов.':'Сохраняйте наблюдения о восстановлении.';caption='ПОСЛЕ РОДОВ';}
  const len=c.actualNext?gap(c.actualNext,c.last):c.count;
  const segmentCount=12, progress=c.day?Math.min(1,c.day/Math.max(1,len)):0;
  const segments=Array.from({length:segmentCount},(_,i)=>'<i class="'+(i<Math.ceil(progress*segmentCount)?'filled':'')+'"></i>').join('');
  const hero='<section class="hero-new"><div class="hero-text"><span class="hero-kicker">'+caption+'</span><h2>'+esc(phaseTitle)+'</h2><p>'+esc(detail)+'</p></div><img class="mascot" src="mascot.svg?v=12" alt="" width="320" height="320"><div class="hero-action">'+(cycleMode?btn('Отметить месячные','period-range','primary','plus'):btn('Добавить запись','log','primary','plus',selected))+'</div></section>';
  const progressCard=cycleMode&&c.day?'<section class="metric-card lavender"><div class="metric-top"><span class="metric-icon">'+icon('today')+'</span><strong>День цикла</strong><span class="metric-pill">'+(c.actualNext?'История':data.forecastMode==='auto'?'Авто':'Вручную')+'</span></div><div class="metric-value">'+c.day+'<small> / '+len+' дн.</small></div><div class="segments" role="img" aria-label="День '+c.day+' из '+len+'">'+segments+'</div><div class="metric-bottom"><span>'+Math.round(progress*100)+'% цикла</span>'+btn('Настроить','cycle-settings','quiet small','settings')+'</div></section>':'';
  const forecastCards=cycleMode&&c.day&&!c.delay?'<div class="bento"><section class="metric-card pink"><div class="metric-top"><span class="metric-icon">'+icon('drop')+'</span><strong>Месячные</strong></div><div class="date-big">'+short(c.actualNext||c.next)+'</div><span class="metric-label">'+(c.actualNext?'Следующая запись':'Ожидаемое начало')+'</span></section><section class="metric-card green"><div class="metric-top"><span class="metric-icon">'+icon('calendar')+'</span><strong>Фертильное окно</strong></div><div class="date-big">'+(c.fertile?(c.fertile.slice(0,7)===c.ovulation.slice(0,7)?from(c.fertile).getDate()+'–'+short(c.ovulation):short(c.fertile)+'–'+short(c.ovulation)):'—')+'</div><span class="metric-label">Овуляция · '+short(c.ovulation)+'</span></section></div>':'';
  const dailyMarks=data.mode==='peri'?['Прилив жара','Ночная потливость','Нарушение сна','Тревога']:data.mode==='pregnancy'?['Тошнота утром','Усталость','Шевеления','Изжога']:quick;
  const journal='<section class="wellness panel"><div class="section-header"><h2>Как вы себя чувствуете?</h2>'+btn('Запись','log','quiet small','plus',selected)+'</div><div class="wellness-grid">'+dailyMarks.map((x,i)=>'<button class="symptom" data-action="quick" data-value="'+esc(x)+'" aria-pressed="'+Boolean(entry.marks?.includes(x))+'"><span>'+icon(['drop','today','journal','chat'][i%4])+'</span>'+esc(x)+'</button>').join('')+'</div></section>';
  return '<div class="home-new"><div class="home-title"><div><p class="eyedate">'+fmt(selected,{weekday:'long',day:'numeric',month:'long'})+'</p><h1>'+(selected===today()?'Ваш <b>ритм</b>':esc(fmt(selected,{day:'numeric',month:'long'})))+'</h1></div>'+btn(goals[data.mode],'goal','quiet small','settings')+'</div><div class="day-tabs"><a class="active" href="#today">Сегодня</a><a href="#calendar">Календарь</a><a href="#stats">Аналитика</a></div>'+weekStrip(selected)+hero+progressCard+forecastCards+journal+(cycleMode?historyPanel():'')+(data.mode==='pregnancy'&&g?pregnancyWeek(g):feature(articles.find(a=>a.tag===goals[data.mode])??articles[0]))+'<p class="footnote">'+(cycleMode?'Оценки фаз и дат приблизительны. Не используйте прогноз для контрацепции.':'Записи помогают подготовиться к разговору с медицинским специалистом.')+'</p></div>';
}
function calendarPage(){
  const c=cycleInfo(selected), start=add(month,-((from(month).getDay()+6)%7)), dow=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
  const grid=dow.map(x=>'<span class="dow">'+x+'</span>').join('')+Array.from({length:42},(_,i)=>{
    const d=add(start,i), v=data.logs[d], color=dayColor(d);
    if(d.slice(0,7)!==month.slice(0,7)) return '<span class="cal-empty"></span>';
    return '<button class="calday '+color+'" data-action="pick" data-value="'+d+'" aria-label="'+long(d)+(v?', есть запись':'')+'" aria-pressed="'+(d===selected)+'" '+(d===today()?'aria-current="date"':'')+'><span>'+from(d).getDate()+'</span>'+(v?'<small></small>':'')+'</button>';
  }).join('');
  return pageHead('Календарь','Ваш цикл по дням',btn('Записать месячные','period-range','primary','drop'))+'<div class="split">'+panel('<div class="monthbar"><button class="icon-btn" data-action="month" data-value="-1" aria-label="Предыдущий месяц">'+icon('prev')+'</button><h2>'+fmt(month,{month:'long',year:'numeric'})+'</h2><button class="icon-btn" data-action="month" data-value="1" aria-label="Следующий месяц">'+icon('next')+'</button></div><div class="calendar">'+grid+'</div><div class="legend">'+colored('period','Месячные')+colored('forecast','Прогноз месячных')+colored('fertile','Фертильные дни')+colored('ovulation','Овуляция')+'</div>')+panel(entryBlock(selected)+cycleSummary(selected))+'</div>'+historyPanel();
}
function cycleSummary(date){
  const c=cycleInfo(date);
  if(!c.last||!['cycle','trying'].includes(data.mode))return '';
  return '<hr class="rule"><p class="mini muted">'+(c.actualNext?'Ретроспективная оценка':'Прогноз по известным записям')+'</p><div class="event-row"><span>День цикла</span><strong>'+c.day+'</strong></div><div class="event-row"><span>Расчётная овуляция</span><strong>'+short(c.ovulation)+'</strong></div><div class="event-row"><span>Следующая менструация</span><strong>'+short(c.actualNext||c.next)+'</strong></div><p class="footnote">Оценка не подтверждает овуляцию и не подходит для контрацепции.</p>';
}
function historyPanel(){
  const history=periodHistory(), c=cycleInfo();
  return panel('<div class="section-header"><h2>История циклов</h2>'+btn('Добавить','period-range','primary small','plus')+'</div><div class="cycle-config"><div><p class="mini muted">Длина для прогноза · '+(data.forecastMode==='manual'?'вручную':'автоматически')+'</p><strong>'+c.count+' дней</strong></div>'+btn('Настроить','cycle-settings','quiet small','settings')+'</div>'+
    (history.length?'<ul class="content-list cycle-history">'+history.map((r,i)=>({ ...r, length:history[i+1]?gap(history[i+1].start,r.start):null})).reverse().map(r=>'<li><div class="history-row"><button data-action="pick" data-value="'+r.start+'"><span><strong>'+long(r.start)+' — '+short(r.end)+'</strong><p class="muted mini">'+nDays(r.duration)+' менструации · '+(r.length?nDays(r.length)+' цикл':'Последний цикл')+'</p></span></button>'+btn('Изменить','edit-cycle','quiet small','',r.start)+'</div></li>').join('')+'</ul>':emptyText('Добавьте прошлые менструации, чтобы уточнить прогноз.')),'history-panel');
}
function entryDetails(v){
  if(!v)return '';
  return [v.period?'Месячные'+(v.flow?' · '+v.flow.toLowerCase():''):'',...(v.marks??[]),v.lh?'Тест на овуляцию · '+v.lh.toLowerCase():'',v.temp?'БТ '+v.temp+' °C':'',v.weight?v.weight+' кг':'',v.sleep?'Сон '+v.sleep+' ч':'',v.water?'Вода '+v.water+' л':''].filter(Boolean).join(' · ');
}
function entryBlock(d){
  const v=data.logs[d];
  return '<h2>'+long(d)+'</h2>'+(v?'<p>'+esc(entryDetails(v))+'</p>'+(v.note?'<p class="muted">'+esc(v.note)+'</p>':''):emptyText('На этот день пока нет записи.'))+'<div class="actions">'+btn(v?'Изменить запись':'Добавить запись','log','primary','plus',d)+'</div>';
}
function journalPage(){
  const rows=Object.keys(data.logs).sort().reverse();
  return pageHead('Дневник','Самочувствие, привычки и личные заметки',btn('Добавить запись','log','primary','plus',today()))+
    panel(rows.length?'<ul class="content-list">'+rows.map(d=>'<li><button data-action="log" data-value="'+d+'"><span><strong>'+long(d)+'</strong><p class="muted mini">'+esc(entryDetails(data.logs[d])||(data.logs[d].note??'').slice(0,80))+'</p></span>'+icon('next')+'</button></li>').join('')+'</ul>':emptyText('Первая запись появится здесь.'));
}
function bar(label,value,max,suffix=''){
  return '<div class="bar-row"><span>'+esc(label)+'</span><div class="track"><span style="width:'+Math.min(100,Math.max(0,value/max*100))+'%"></span></div><strong>'+value+suffix+'</strong></div>';
}
function statsPage(){
  const c=cycleInfo(), counts={};
  Object.values(data.logs).forEach(v=>(v.marks??[]).forEach(m=>{counts[m]=(counts[m]??0)+1}));
  const marks=Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,7);
  const pairs=c.starts.slice(1).map((d,i)=>[d,gap(d,c.starts[i])]).filter(([,n])=>n>=15&&n<=90).slice(-6);
  const measurements=Object.entries(data.logs).filter(([,v])=>v.temp||v.weight||v.sleep||v.water).sort(([a],[b])=>b.localeCompare(a));
  return pageHead('Аналитика','Закономерности в ваших записях','<a class="button quiet" href="#report">Отчёт для врача '+icon('arrow')+'</a>')+
    '<div class="split">'+panel('<h2>Циклы</h2><div class="stat-line"><div class="stat"><strong>'+(c.recent.length?c.observed+' дн.':'—')+'</strong><span>Средний цикл</span></div><div class="stat"><strong>'+(c.durations.length>1?c.duration+' дн.':'—')+'</strong><span>Средняя менструация</span></div><div class="stat"><strong>'+c.starts.length+'</strong><span>Начал цикла</span></div></div>'+(pairs.length?'<div class="bar-grid">'+pairs.map(([d,n])=>bar(short(d),n,Math.max(35,...pairs.map(x=>x[1])),' дн.')).join('')+'</div>':'<p class="footnote">Длина цикла появится после записи хотя бы двух начал менструации.</p>'))+
    panel('<h2>Частые отметки</h2>'+(marks.length?'<div class="bar-grid">'+marks.map(([m,n])=>bar(m,n,marks[0][1])).join('')+'</div>':emptyText('Добавьте симптомы или настроение в дневник.')))+'</div><div class="stack" style="margin-top:16px">'+
    panel('<h2>Измерения</h2>'+(measurements.length?'<div class="table-wrap"><table><thead><tr><th>Дата</th><th>БТ, °C</th><th>Вес, кг</th><th>Сон, ч</th><th>Вода, л</th></tr></thead><tbody>'+measurements.map(([d,v])=>'<tr><td>'+long(d)+'</td>'+['temp','weight','sleep','water'].map(k=>'<td>'+esc(v[k]||'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':emptyText('Здесь будут измерения из дневника.')))+'</div>';
}
function reportPage(){
  const minDate=from(today());minDate.setDate(1);minDate.setMonth(minDate.getMonth()-5);
  const rows=Object.entries(data.logs).filter(([d])=>d>=ymd(minDate)&&d<=today()).sort(([a],[b])=>b.localeCompare(a));
  const saved=Object.entries(data.plan).filter(([,items])=>items.length);
  const topics=saved.length?'<h2>К обсуждению</h2>'+saved.map(([id,items])=>'<h3>'+esc(prompts[id].label)+'</h3><ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>').join('')+'<hr class="rule">':'';
  return pageHead('Отчёт для врача','Записи за шесть календарных месяцев, включая текущий','<div class="actions">'+btn('Печать / PDF','print','primary')+btn('CSV записей','csv','quiet')+'</div>')+panel('<p class="mini muted">'+(demo?'Демо-отчёт. ':'')+'Период с '+long(ymd(minDate))+' по '+long(today())+'.</p>'+topics+(rows.length?'<div class="table-wrap"><table><thead><tr><th>Дата</th><th>Отметки и измерения</th><th>Заметка</th></tr></thead><tbody>'+rows.map(([d,v])=>'<tr><td>'+long(d)+'</td><td>'+esc(entryDetails(v))+'</td><td>'+esc(v.note??'')+'</td></tr>').join('')+'</tbody></table></div>':emptyText('В этом периоде пока нет записей.')),'report');
}

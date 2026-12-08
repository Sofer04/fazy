'use strict';
function articlePage(){
  const a=articles.find(x=>x.id===route().split('/')[1]);
  if(!a)return pageHead('Материал не найден','',link('Библиотека','book'));
  return pageHead(esc(a.title),esc(a.tag),btn(data.saved.includes(a.id)?'Убрать из сохранённых':'Сохранить','bookmark','quiet','',a.id))+
    panel((a.id==='cycle-basics'?'<img class="article-cycle-art" src="cycle-art.svg?v=12" alt="Стилизованное кольцо фаз цикла" width="320" height="240">':'')+
    a.body.map(t=>'<p>'+esc(t)+'</p>').join('')+'<p class="mini"><a href="'+a.url+'" target="_blank" rel="noopener noreferrer">'+esc(a.source)+'</a></p>'+link('Все материалы','book'),'article');
}
function bookRows() {
  const match=articles.filter(a=>(filter==='Все'||(filter==='Сохранённые'?data.saved.includes(a.id):a.tag===filter))&&[a.title,a.tag,a.desc].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return match.length?'<ul class="content-list">'+match.map(a=>'<li><a href="#article/'+a.id+'"><span><strong>'+esc(a.title)+'</strong><p class="muted mini">'+esc(a.tag)+' · '+esc(a.desc)+'</p></span>'+icon('next')+'</a></li>').join('')+'</ul>':emptyText('По этому запросу ничего не найдено.');
}
function bookPage(){
  const tags=['Все','Сохранённые',...new Set(articles.map(a=>a.tag))];
  return pageHead('Библиотека','Материалы о цикле, беременности и самочувствии')+
    '<div class="split">'+panel('<label class="field">Поиск по библиотеке<input class="search" type="search" id="search" placeholder="Например, овуляция" value="'+esc(query)+'"></label><div class="filters">'+tags.map(t=>chip(t,'filter',filter===t)).join('')+'</div><div id="book-rows" aria-live="polite">'+bookRows()+'</div>')+feature()+'</div>';
}
function chatPage(){
  const p=prompts[activePrompt];
  const helper=panel('<h2>Помощник по дневнику</h2><p class="muted mini">Выберите тему, чтобы собрать вопросы к врачу или найти статью.</p><div class="chips">'+Object.entries(prompts).map(([id,item])=>'<button class="chip" data-action="prompt" data-value="'+id+'" aria-pressed="'+(id===activePrompt)+'">'+item.label+'</button>').join('')+'</div>'+
    (p?'<div class="bubbles"><p class="bubble user">'+p.label+'</p><p class="bubble">'+(p.checks.length?'Отметьте свои наблюдения. Список можно сохранить для консультации.':'Откройте материал о прогнозе и результатах тестов.')+'</p></div><form data-form="help">'+p.checks.map((x,i)=>'<label class="toggle-line"><input type="checkbox" name="check" value="'+i+'" '+(data.plan[activePrompt]?.includes(x)?'checked':'')+'>'+x+'</label>').join('')+
    '<div class="actions" style="margin-top:12px">'+(p.checks.length?'<button class="button primary">Сохранить для консультации</button>':'')+link('Читать материал','article/'+p.article,'arrow')+'</div></form>':'')+(summary?'<p class="callout" style="margin-top:16px">'+esc(summary)+' '+link('Открыть отчёт','report')+'</p>':''));
  return pageHead('Поддержка','Вопросы о самочувствии и подготовка к разговору')+'<div class="split">'+helper+'<div class="stack">'+panel('<h2>С партнёром</h2>'+emptyText('Соберите короткую сводку из выбранных данных. Вы решаете, чем делиться.')+btn('Собрать сводку','partner','quiet','arrow'))+panel('<h2>Личные размышления</h2>'+emptyText('Сохраните тему, которую хотите обсудить. Черновик виден в этом браузере.')+btn('Открыть черновик','draft','quiet','journal'))+'</div></div>';
}
function settingsPage(){
  return pageHead('Настройки','Цель, напоминания и данные')+'<div class="split"><div class="stack">'+
    panel('<h2>Дневник</h2><div class="setting"><h3>Текущая цель</h3><p class="muted mini">'+goals[data.mode]+'</p>'+btn('Изменить цель','goal')+'</div><div class="setting"><h3>Категории отметок</h3><p class="muted mini">Выберите, какие разделы видеть в форме записи.</p>'+btn('Настроить категории','categories')+'</div><div class="setting"><h3>Настройки прогноза</h3><p class="muted mini">Длина цикла для ручного режима — '+data.cycle+' дн. Менструация — '+data.duration+' дн.</p>'+btn('Изменить параметры','cycle-settings')+'</div>')+
    panel('<h2>Напоминания</h2>'+emptyText('Список в приложении и экспорт событий в системный календарь.')+btn('Открыть напоминания','show-reminders','quiet','bell'))+
    '</div>'+panel('<h2>Данные и приватность</h2><div class="setting"><h3>Локальный профиль</h3><p class="muted mini">Регистрация не требуется. Записи доступны в этом браузере и могут исчезнуть при очистке его данных. Используйте экспорт для переноса.</p></div><div class="setting"><div class="actions">'+btn('Скачать копию','export')+btn('Импортировать','import')+'</div><p class="footnote">Файл содержит личные сведения. Храните его в безопасном месте.</p></div><div class="setting">'+btn('Удалить данные','erase','quiet danger')+'</div>')+'</div>';
}
function guidePage(){
  const sections=[
    ['Запишите месячные','В «Календаре» нажмите «Записать месячные» и укажите первый и последний день. Если месячные только начались, укажите одну и ту же дату в обоих полях. Позже можно добавить оставшиеся дни.','Календарь','calendar'],
    ['Отмечайте самочувствие','На экране «Сегодня» нажмите на симптом или откройте запись, чтобы добавить настроение, измерения и заметку. Для прошлой даты выберите нужный день в календаре. Запись можно изменить из дневника.','Дневник','journal'],
    ['Читайте календарь и аналитику','В календаре сплошным цветом выделены записанные месячные, пунктиром — ожидаемые. Прогноз уточняется по мере накопления записей. Даты овуляции и месячных приблизительные. Прогноз не подходит для контрацепции. В «Аналитике» можно посмотреть историю и открыть «Отчёт для врача», чтобы распечатать его или сохранить в PDF.','Аналитика','stats'],
    ['Выберите цель','Нажмите кнопку с текущей целью на экране «Сегодня» или откройте «Настройки» и выберите «Изменить цель». Можно отслеживать цикл, планировать беременность, вести дневник беременности, восстановления после родов или перименопаузы. Для беременности укажите предполагаемую дату родов или начало последних месячных.','Настройки','settings'],
    ['Настройте напоминания','В «Настройках» откройте «Напоминания». Введите название, дату и время и нажмите «Добавить». Выберите «В календарь» рядом с напоминанием и откройте скачанный файл в календаре телефона, чтобы получать уведомление.','Настройки','settings'],
    ['Сохраните копию дневника','Записи хранятся в этом браузере. Чтобы перенести их на другое устройство или восстановить после очистки браузера, в «Настройках» нажмите «Скачать копию». На новом устройстве выберите «Импортировать» и откройте скачанный JSON-файл. Импорт заменяет текущий дневник.','Настройки','settings']
  ];
  return pageHead('Как пользоваться','От первой записи до резервной копии')+
    panel('<section><h2>Начните свой дневник</h2><p>Если вверху есть пометка «Демо-данные», вы смотрите пример. Нажмите «Начать дневник», чтобы открыть свой профиль. Указывать имя или email не нужно.</p>'+
    (demo?btn('Начать дневник','start','primary'):link('Перейти на экран «Сегодня»','today'))+'</section>'+
    sections.map(([title,text,label,to])=>'<section><h2>'+title+'</h2><p>'+text+'</p>'+link(label,to)+'</section>').join(''),'article guide');
}
let toastTimer;
function notify(msg) {const t=document.querySelector('#toast');t.textContent=msg;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.hidden=true},3500);}
function committed(message){if(!persist()) message='Изменения доступны в этой вкладке. Браузер не смог сохранить их.';render();notify(message);}
const dialog=document.querySelector('#dialog');
let restoringFocus;
function show(title,html,form='',save='Сохранить',left='') {
  if(!dialog.open) restoringFocus=document.activeElement;
  const inner='<div class="dialog-head"><h2 id="dialog-title">'+title+'</h2><button class="icon-btn" type="button" data-action="close" aria-label="Закрыть">'+icon('close')+'</button></div><div class="dialog-body">'+html+
    '</div>'+(form?'<div class="dialog-foot"><span>'+left+'</span><button type="submit" class="button primary">'+save+'</button></div>':'');
  dialog.innerHTML=form?'<form data-form="'+form+'">'+inner+'</form>':inner;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
dialog.addEventListener('close',()=>{
  document.querySelector('.more-toggle')?.setAttribute('aria-expanded','false');
  if(restoringFocus?.isConnected)restoringFocus.focus();
});
const options=(entries,chosen)=>entries.map(([key,label])=>'<option value="'+esc(key)+'" '+(key===chosen?'selected':'')+'>'+esc(label)+'</option>').join('');
const pairs=(values)=>values.map(v=>[v,v]);
const field=(label,html,cls='')=>'<label class="field '+cls+'">'+label+html+'</label>';
const input=(name,value,type='text',attrs='')=>'<input type="'+type+'" name="'+name+'" value="'+esc(value)+'" '+attrs+'>';
const select=(name,entries,value)=>'<select name="'+name+'">'+options(entries,value)+'</select>';
function editLog(date) {
  const v=data.logs[date]??{}, marked=v.marks??[];
  const groups=Object.entries(categories).filter(([g])=>!data.hidden.includes(g)).map(([g,items])=>'<fieldset class="log-group"><legend>'+g+'</legend><div class="chips">'+items.map(m=>chip(m,'mark',marked.includes(m))).join('')+'</div></fieldset>').join('');
  const mode=data.mode;
  show('Запись за '+fmt(date,{day:'numeric',month:'long'}),'<input type="hidden" name="date" value="'+date+'"><div class="field-grid">'+
    '<label class="toggle-line"><input type="checkbox" name="period" '+(v.period?'checked':'')+'> Месячные</label>'+field('Интенсивность',select('flow', [['','Не указана'],...pairs(flowValues)],v.flow??''))+
    (mode!=='pregnancy'?field('Тест на овуляцию',select('lh',[['','Не указан'],...pairs(lhValues)],v.lh??''))+field('Базальная температура, °C',input('temp',v.temp??'','number','min="33" max="43" step=".01"')):'')+
    field('Вес, кг',input('weight',v.weight??'','number','min="20" max="400" step=".1"'))+
    field('Сон, ч',input('sleep',v.sleep??'','number','min="0" max="24" step=".1"'))+
    field('Вода, л',input('water',v.water??'','number','min="0" max="20" step=".1"'))+
    field('Заметка','<textarea name="note" maxlength="1000">'+esc(v.note??'')+'</textarea>','wide')+
    '</div><hr class="rule">'+groups,'log','Сохранить запись',data.logs[date]?btn('Удалить','delete-entry','quiet danger small','',date):'');
}
function pregnancyOutcome(){
  show('Обновить статус беременности',
    '<div class="field-grid">'+field('Событие',select('outcome',[['birth','Роды'],['loss','Потеря беременности']],'birth'))+
    field('Дата',input('endDate',today(),'date','required max="'+today()+'"'))+'</div><p class="footnote">Записи останутся в дневнике. Вы сможете изменить цель в настройках.</p>','outcome','Сохранить');
}
function goalDialog(){
  show('Цель дневника',field('Режим',select('mode',Object.entries(goals),data.mode))+
    '<div id="pregnancy-fields" class="stack" style="margin-top:12px" '+(data.mode==='pregnancy'?'':'hidden')+'><div class="field-grid">'+
    field('Предполагаемая дата родов',input('due',data.pregnancy.due,'date'))+field('Первый день последней менструации',input('last',data.pregnancy.last,'date','max="'+today()+'"'))+
    field('Число плодов',input('count',data.pregnancy.count,'number','min="1" max="5"'))+'</div><p class="mini muted">Если заполнили обе даты, срок рассчитывается от предполагаемой даты родов.</p></div>'+
    '<div id="birth-fields" style="margin-top:12px" '+(data.mode==='postpartum'?'':'hidden')+'>'+field('Дата родов',input('birth',data.birth,'date','max="'+today()+'"'))+'</div>'+
    (data.mode==='pregnancy'?'<div class="setting" style="margin-top:16px">'+btn('Обновить статус беременности','outcome')+'</div>':''),'goal','Применить');
}
function reminderDialog(){
  const rows=data.reminders.toSorted((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  show('Напоминания',(rows.length?rows.map(r=>'<div class="event-row"><span><strong>'+esc(r.label)+'</strong><br><span class="mini muted">'+long(r.date)+', '+r.time+'</span></span><div class="actions">'+btn('В календарь','ics','quiet small','',r.id)+btn('Удалить','remove-reminder','quiet small','',r.id)+'</div></div>').join(''):emptyText('Ваши напоминания появятся здесь.'))+
    '<div class="actions" style="margin:12px 0">'+btn('Следующие месячные','preset','quiet small','','period')+btn('Овуляция','preset','quiet small','','ovulation')+btn('Привычка','preset','quiet small','','habit')+'</div>'+
    '<div class="field-grid">'+field('О чём напомнить',input('label','','text','required maxlength="70"'),'wide')+field('Дата',input('date',today(),'date','required min="'+today()+'"'))+field('Время',input('time','09:00','time','required'))+'</div><p class="footnote">Для системного уведомления добавьте событие в календарь устройства.</p>','reminder','Добавить');
}
function shareText(selectedData) {
  const c=cycleInfo(), g=gestation(), parts=['Фазы · сводка для партнёра'];
  if(selectedData.has('mode')) parts.push('Цель — '+goals[data.mode]+'.');
  if(selectedData.has('dates')&&(data.mode==='cycle'||data.mode==='trying')&&c.next) parts.push('Ожидаемая менструация — '+long(c.next)+'.');
  if(selectedData.has('preg')&&data.mode==='pregnancy'&&g) parts.push('Срок — '+g.week+' нед. '+g.extra+' дн.');
  if(selectedData.has('note')&&data.notes.partner) parts.push(data.notes.partner);
  return parts.join('\n');
}
function partnerDialog(){
  show('Сводка для партнёра',['mode','dates','preg','note'].map((k,i)=>'<label class="toggle-line"><input type="checkbox" name="'+k+'" '+(i===0?'checked':'')+'> '+['Цель дневника','Ближайшая менструация','Срок беременности','Ваша заметка'][i]+'</label>').join('')+field('Заметка','<textarea name="noteText" maxlength="1000">'+esc(data.notes.partner??'')+'</textarea>')+'<p class="footnote">Скачайте файл, чтобы просмотреть и отправить его самостоятельно.</p>','partner','Скачать сводку');
}
function download(name,contents,type) {
  if(window.FazyAndroid){ window.FazyAndroid.save(name,String(contents),type); return; }
  const url=URL.createObjectURL(new Blob([contents],{type})), a=document.createElement('a');
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
const csvCell=(text)=>'"'+((/^[=+@\-\t\r]/.test(String(text))?"'":'')+String(text)).replaceAll('"','""')+'"';
function csv(){
  const minDate=from(today());minDate.setDate(1);minDate.setMonth(minDate.getMonth()-5);
  const rows=[['Дата','Отметки и измерения','Заметка'],...Object.entries(data.logs).filter(([d])=>d>=ymd(minDate)&&d<=today()).sort(([a],[b])=>b.localeCompare(a)).map(([d,v])=>[d,entryDetails(v),v.note??''])];
  download('fazy-report.csv','\ufeff'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n'),'text/csv;charset=utf-8');
}
function calendarFile(r){
  const dt=r.date.replaceAll('-','')+'T'+r.time.replace(':','')+'00';
  const uid=globalThis.crypto?.randomUUID?.()??Date.now()+'-'+r.id;
  const stamp=new Date().toISOString().replaceAll(/[-:]/g,'').split('.')[0]+'Z';
  const safe=r.label.replaceAll('\\','\\\\').replaceAll('\n','\\n').replaceAll(';','\\;').replaceAll(',','\\,');
  download('fazy-reminder.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Fazy//Journal//RU','BEGIN:VEVENT','UID:'+uid+'@fazy','DTSTAMP:'+stamp,'DTSTART:'+dt,'SUMMARY:'+safe,'BEGIN:VALARM','TRIGGER:-PT0M','ACTION:DISPLAY','DESCRIPTION:Напоминание','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n'),'text/calendar;charset=utf-8');
}

function deleteEntry(date){
  show('Удалить запись?','<p>Запись за '+long(date)+' будет удалена из дневника.</p><input type="hidden" name="date" value="'+date+'">','delete-entry','Удалить запись');
}
function periodDialog(edit=''){
  const old=periodHistory().find(x=>x.start===edit);
  const initial=old?.start||(selected<=today()?selected:today());
  show(old?'Изменить менструацию':'Добавить менструацию','<input type="hidden" name="old" value="'+(old?.start||'')+'"><div class="field-grid">'+field('Первый день',input('start',initial,'date','required max="'+today()+'"'))+field('Последний день',input('end',old?.end||initial,'date','required max="'+today()+'"'))+
    field('Действие',select('operation',[['add','Сохранить даты'],['remove','Убрать отметку']], 'add'))+'</div><p class="footnote">Другие заметки за эти дни сохранятся.</p>','period','Применить');
}
function selectDay(date) {
  if(!validDate(date))return;
  selected=date;month=date.slice(0,7)+'-01';
  render();
  document.querySelector('[data-action="pick"][aria-pressed="true"]')?.focus();
}
const actions={
  start() {show('Начать свой дневник','<p>Вы откроете чистый профиль. Ваши записи будут сохраняться в этом браузере.</p>','start','Начать');},
  close(){dialog.close();},
  more(_,button){
    show('Другие разделы','<nav class="more-links" aria-label="Другие разделы">'+nav.map(item=>navItem(item,currentSection())).join('')+'</nav>');
    restoringFocus=button;
    button.setAttribute('aria-expanded','true');
    dialog.querySelector('.more-links a').focus();
  },
  pick:selectDay,
  log(date){if(validDate(date))editLog(date);},
  'period-range':periodDialog,
  'edit-cycle':periodDialog,
  'delete-entry':deleteEntry,
  quick(mark){
    if(!indicators.includes(mark))return;
    const existing=data.logs[selected]??{marks:[]};
    const marks=new Set(existing.marks??[]);
    if(marks.has(mark))marks.delete(mark);else marks.add(mark);
    data.logs[selected]={...existing,marks:[...marks]};
    data=sanitize(data);
    committed(marks.has(mark)?'Отметка добавлена':'Отметка убрана');
    [...document.querySelectorAll('[data-action="quick"]')].find(x=>x.dataset.value===mark)?.focus();
  },
  mark(_,button){button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'));},
  month(direction){
    const d=from(month);d.setMonth(d.getMonth()+Number(direction));month=ymd(d);selected=month;render();
    document.querySelector('[data-action="month"][data-value="'+direction+'"]')?.focus();
  },
  filter(value){filter=value;render();[...document.querySelectorAll('[data-action="filter"]')].find(x=>x.dataset.value===value)?.focus();},
  bookmark(id){
    if(!articles.some(a=>a.id===id))return;
    const removed=data.saved.includes(id);
    data.saved=removed?data.saved.filter(x=>x!==id):[...data.saved,id];
    committed(removed?'Материал убран из сохранённых':'Материал сохранён');
    document.querySelector('[data-action="bookmark"]')?.focus();
  },
  prompt(id){if(Object.hasOwn(prompts,id)){activePrompt=id;summary='';render();document.querySelector('[data-action="prompt"][data-value="'+id+'"]')?.focus();}},
  goal:goalDialog,
  outcome:pregnancyOutcome,
  partner:partnerDialog,
  draft(){show('Личный черновик',field('Что хочется обсудить?','<textarea name="draft" maxlength="1000">'+esc(data.notes.community??'')+'</textarea>'),'draft');},
  categories(){show('Категории отметок',Object.keys(categories).map(g=>'<label class="toggle-line"><input type="checkbox" name="visible" value="'+esc(g)+'" '+(!data.hidden.includes(g)?'checked':'')+'>'+g+'</label>').join(''),'categories');},
  'cycle-settings'(){show('Параметры прогноза','<div class="field-grid">'+field('Расчёт прогноза',select('forecastMode',[['auto','Автоматически по истории'],['manual','Вручную']],data.forecastMode),'wide')+field('Длина цикла, дней',input('cycle',data.cycle,'number','required min="15" max="90"'))+field('Длительность менструации, дней',input('duration',data.duration,'number','required min="1" max="14"'))+'</div><p class="footnote">В автоматическом режиме используется среднее последних шести интервалов. В ручном — ваши параметры, даже при наличии истории.</p>','cycle');},
  'show-reminders':reminderDialog,
  preset(kind){
    const c=cycleInfo(), form=dialog.querySelector('form');
    const presets={period:['Следующие месячные',c.next],ovulation:['Ожидаемая овуляция',c.ovulation],habit:['Стакан воды',today()]};
    const [label,date]=presets[kind];
    form.elements.label.value=label;
    form.elements.date.value=date&&date>=today()?date:today();
  },
  'remove-reminder'(id){data.reminders=data.reminders.filter(x=>x.id!==id);committed('Напоминание удалено');reminderDialog();},
  ics(id){const r=data.reminders.find(x=>x.id===id);if(r)calendarFile(r);},
  print(){if(window.FazyAndroid){window.FazyAndroid.print();}else{window.print();}},
  csv,
  export(){download(demo?'fazy-demo.json':'fazy-backup.json',JSON.stringify(data,null,2),'application/json;charset=utf-8');notify('Резервная копия скачана');},
  import(){show('Импорт дневника','<p>Импорт заменит текущие записи и настройки. При необходимости скачайте копию перед заменой.</p>'+field('Файл «Фазы»','<input type="file" name="file" accept=".json,application/json" required>'),'import','Импортировать');},
  erase(){show('Удалить все данные?','<p>Дневник, настройки, напоминания и сохранённые материалы будут удалены из этого профиля браузера. Скачанные файлы останутся у вас.</p>','erase','Удалить данные');}
};
document.addEventListener('click',event=>{
  if(event.target.closest('.more-links a')){dialog.close();return;}
  const button=event.target.closest('button[data-action]');
  const action=button?.dataset.action;
  if(Object.hasOwn(actions,action))actions[action](button.dataset.value,button);
});
document.addEventListener('input',event=>{
  if(event.target.id==='search'){query=event.target.value;paint('book-rows',bookRows());}
});
document.addEventListener('change',event=>{
  if(event.target.name==='mode'){
    document.querySelector('#pregnancy-fields').hidden=event.target.value!=='pregnancy';
    document.querySelector('#birth-fields').hidden=event.target.value!=='postpartum';
  }
});
function formError(form,msg){
  let out=form.querySelector('[role=alert]');
  if(!out){out=document.createElement('p');out.className='callout';out.setAttribute('role','alert');(form.querySelector('.dialog-body')??form).prepend(out);}
  out.textContent=msg;out.scrollIntoView({block:'nearest'});
}
const submitters={
  start(){
    demo=false;data=empty();selected=today();month=selected.slice(0,7)+'-01';location.hash='today';return 'Личный дневник открыт';
  },
  log(f,form){
    const d=f.get('date'), old=data.logs[d]??{};
    if(!validDate(d))throw Error('Проверьте дату.');
    const kept=(old.marks??[]).filter(x=>data.hidden.some(g=>categories[g].includes(x)));
    const marks=[...kept,...[...form.querySelectorAll('[data-action="mark"][aria-pressed=true]')].map(b=>b.dataset.value)];
    data.logs[d]={marks,period:f.has('period'),flow:f.get('flow'),lh:f.get('lh')??old.lh,temp:f.get('temp')??old.temp,weight:f.get('weight'),sleep:f.get('sleep'),water:f.get('water'),note:f.get('note').trim()};
    data=sanitize(data);return 'Запись сохранена';
  },
  'delete-entry'(f){delete data.logs[f.get('date')];return 'Запись удалена';},
  period(f){
    const start=f.get('start'), end=f.get('end');
    if(!validDate(start)||!validDate(end)||end>today()||end<start||gap(end,start)>13)throw Error('Проверьте даты. Укажите от 1 до 14 дней до сегодняшнего дня включительно.');
    const period=f.get('operation')==='add';
    const old=periodHistory().find(x=>x.start===f.get('old'));
    if(old) for(let d=old.start;d<=old.end;d=add(d,1)) data.logs[d]={...data.logs[d],period:false};
    for(let d=start;d<=end;d=add(d,1)) data.logs[d]={...(data.logs[d]??{}),period};
    data=sanitize(data);selected=today();month=selected.slice(0,7)+'-01';return period?'Месячные отмечены':'Отметка о месячных убрана';
  },
  goal(f){
    const mode=f.get('mode'), due=f.get('due'), last=f.get('last'), birth=f.get('birth');
    if(mode==='pregnancy'){
      if(!due&&!last)throw Error('Укажите предполагаемую дату родов или первый день последней менструации.');
      if((due&&gap(due,today())>280)||(last&&last>today()&&!due))throw Error('Проверьте даты беременности.');
      data.pregnancy={due,last,count:Number(f.get('count')||1)};
    }
    if(mode==='postpartum')data.birth=birth;
    data.mode=mode;return 'Цель обновлена';
  },
  outcome(f){
    const d=f.get('endDate'), born=f.get('outcome')==='birth';
    if(!validDate(d)||d>today())throw Error('Проверьте дату.');
    data.mode=born?'postpartum':'cycle';
    if(born)data.birth=d;
    data.notes.outcome=(born?'Роды':'Потеря беременности')+' · '+long(d);
    const previous=data.logs[d]??{};
    data.logs[d]={...previous,note:[previous.note,data.notes.outcome].filter(Boolean).join('\n').slice(-1000)};
    data.pregnancy=empty().pregnancy;return 'Статус беременности обновлён';
  },
  categories(f){data.hidden=Object.keys(categories).filter(k=>!f.getAll('visible').includes(k));return 'Категории обновлены';},
  cycle(f){data.forecastMode=f.get('forecastMode')==='manual'?'manual':'auto';data.cycle=Number(f.get('cycle'));data.duration=Number(f.get('duration'));return 'Параметры обновлены';},
  reminder(f){
    const label=f.get('label').trim();
    if(!label)throw Error('Введите название напоминания.');
    if(data.reminders.length>=50)throw Error('Список заполнен. Удалите старое напоминание и попробуйте снова.');
    data.reminders.push({id:globalThis.crypto?.randomUUID?.()??String(Date.now()),label,date:f.get('date'),time:f.get('time')});
    return 'Напоминание добавлено';
  },
  help(f){
    const p=prompts[activePrompt];
    data.plan[activePrompt]=f.getAll('check').map(i=>p.checks[Number(i)]).filter(Boolean);
    summary=data.plan[activePrompt].length?'Список добавлен к отчёту для врача.':'Список для этого вопроса очищен.';
    return 'Наблюдения обновлены';
  },
  draft(f){data.notes.community=f.get('draft').trim();return 'Черновик сохранён';},
  partner(f){data.notes.partner=f.get('noteText').trim();download('fazy-partner.txt',shareText(new Set(f.keys())),'text/plain;charset=utf-8');return 'Сводка скачана';},
  async import(f){
    const file=f.get('file');
    if(!file?.size||file.size>8_000_000)throw Error('Выберите непустой JSON-файл до 8 МБ.');
    try {const incoming=sanitize(JSON.parse(await file.text()));data=incoming;demo=false;} catch {throw Error('Не удалось прочитать резервную копию «Фазы». Проверьте файл.');}
    return 'Дневник восстановлен';
  },
  erase(){
    try {localStorage.removeItem(key);storageError=false;} catch {throw Error('Браузер заблокировал удаление данных. Очистите данные сайта в настройках браузера.');}
    data=makeDemo();demo=true;selected=today();month=selected.slice(0,7)+'-01';summary='';activePrompt='';return 'Личные данные удалены';
  }
};
document.addEventListener('submit',async event=>{
  const form=event.target, kind=form.dataset.form;
  if(!Object.hasOwn(submitters,kind))return;
  event.preventDefault();
  const control=form.querySelector('button[type="submit"],button:not([type])');
  if(control?.disabled)return;
  if(control)control.disabled=true;
  try {
    const wasDemo=demo, previous=data;
    if(demo&&['period','cycle','log'].includes(kind)){data=empty();demo=false;}
    let message;
    try{message=await submitters[kind](new FormData(form),form);}catch(e){if(wasDemo){data=previous;demo=true;}throw e;}
    if(dialog.open)dialog.close();
    committed(message);
    if(kind==='reminder')reminderDialog();
  } catch(error){formError(form,error.message||'Не удалось сохранить данные.');}
  finally {if(control)control.disabled=false;}
});
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);document.querySelector('main').focus({preventScroll:true});});
render();
if(!window.FazyAndroid&&'serviceWorker' in navigator&&['https:','http:'].includes(location.protocol)) {
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
}



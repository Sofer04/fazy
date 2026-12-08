'use strict';
const key = 'fazy-journal-v1';
const indicators = Object.values(categories).flat();
const empty = () => ({mode:'cycle',cycle:28,duration:5,forecastMode:'auto',logs:{},hidden:[],pregnancy:{due:'',last:'',count:1},birth:'',reminders:[],saved:[],plan:{},notes:{}});
const validDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;
const ymd = (d) => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const today = () => ymd(new Date());
const from = (s) => new Date(s+'T12:00:00');
function add(s,n) {const d=from(s);d.setDate(d.getDate()+n);return ymd(d)}
const gap = (a,b) => Math.round((Date.parse(a)-Date.parse(b))/86400000);
const bounded = (n,min,max,fallback) => Number.isInteger(n) && n>=min && n<=max ? n : fallback;
const shortText = (s,n=1000) => typeof s==='string' ? s.slice(0,n) : '';
const numberText = (value,min,max) => {
  const clean=shortText(value,12);
  return /^\d+(\.\d+)?$/.test(clean) && Number(clean)>=min && Number(clean)<=max ? clean : '';
};
const flowValues=['Лёгкое','Умеренное','Обильное'];
const lhValues=['Отрицательный','Положительный','Неясный'];
function sanitize(input) {
  if (!input || typeof input!=='object' || Array.isArray(input) || !input.logs || typeof input.logs!=='object' || Array.isArray(input.logs)) throw Error('Файл дневника повреждён.');
  const result=empty();
  if(Object.hasOwn(goals,input.mode)) result.mode=input.mode;
  result.forecastMode=input.forecastMode==='manual'?'manual':'auto';
  result.cycle=bounded(input.cycle,15,90,28);
  result.duration=bounded(input.duration,1,14,5);
  result.hidden=Array.isArray(input.hidden)?input.hidden.filter(x=>Object.hasOwn(categories,x)):[];
  result.saved=Array.isArray(input.saved)?articles.filter(a=>input.saved.includes(a.id)).map(a=>a.id):[];
  result.birth=validDate(input.birth)?input.birth:'';
  const p=input.pregnancy;
  if(p) result.pregnancy={due:validDate(p.due)?p.due:'',last:validDate(p.last)?p.last:'',count:bounded(p.count,1,5,1)};
  for(const [date,value] of Object.entries(input.logs).slice(0,15000)) {
    if(!validDate(date)||!value||typeof value!=='object') continue;
    const marks=Array.isArray(value.marks)?indicators.filter(x=>value.marks.includes(x)):[];
    const record={marks,period:value.period===true,flow:flowValues.includes(value.flow)?value.flow:'',lh:lhValues.includes(value.lh)?value.lh:'',temp:numberText(value.temp,33,43),weight:numberText(value.weight,20,400),sleep:numberText(value.sleep,0,24),water:numberText(value.water,0,20),note:shortText(value.note)};
    if(!record.period) record.flow='';
    if(record.marks.length||Object.entries(record).some(([k,v])=>k!=='marks'&&v)) result.logs[date]=record;
  }
  if(Array.isArray(input.reminders)) result.reminders=input.reminders.filter(x=>x&&validDate(x.date)&&shortText(x.label,70)).slice(0,50).map((x,i)=>({id:String(i),label:shortText(x.label,70),date:x.date,time:/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(x.time)?x.time:'09:00'}));
  for (const [k,v] of Object.entries(input.plan??{})) if(Object.hasOwn(prompts,k)&&Array.isArray(v)) result.plan[k]=prompts[k].checks.filter(x=>v.includes(x));
  for (const [k,v] of Object.entries(input.notes??{})) if(['partner','community','outcome'].includes(k)) result.notes[k]=shortText(v);
  return result;
}
function makeDemo() {
  const base=empty(), now=today();
  for(const start of [-124,-96,-66,-39,-10]) {
    for(let d=0;d<5;d++) base.logs[add(now,start+d)]={period:true,flow:d>1?'Лёгкое':'Умеренное',marks:d===0?['Спазмы','Боль в спине']:[]};
  }
  base.logs[add(now,-2)]={marks:['Тренировка','Хороший сон'],temp:'36.4',sleep:'7.5'};
  base.logs[add(now,-1)]={marks:['Головная боль'],temp:'36.5'};
  base.logs[now]={marks:['Усталость']};
  return base;
}
let storageError=false;
let personal=null;
try {const saved=localStorage.getItem(key); if(saved) personal=sanitize(JSON.parse(saved));} catch {storageError=true;}
let demo=personal===null;
let data=personal??makeDemo();
function persist() {
  if(demo) return true;
  try {localStorage.setItem(key,JSON.stringify(data));return true;} catch {storageError=true;return false;}
}
const average=(values,fallback) => values.length?Math.round(values.reduce((sum,n)=>sum+n,0)/values.length):fallback;
function periodHistory() {
  const dates=Object.keys(data.logs).filter(d=>data.logs[d].period&&d<=today()).sort();
  const groups=[];
  for(const d of dates){
    const last=groups.at(-1);
    if(last&&gap(d,last.end)===1){last.end=d;last.duration++;}
    else groups.push({start:d,end:d,duration:1});
  }
  return groups;
}
function cycleInfo(date=today()) {
  const history=periodHistory(), past=history.filter(x=>x.start<=date);
  const starts=past.map(x=>x.start), durations=past.map(x=>x.duration);
  const recent=starts.slice(1).map((d,i)=>gap(d,starts[i])).filter(n=>n>=15&&n<=90).slice(-6);
  const observed=average(recent,data.cycle);
  const count=data.forecastMode==='manual'?data.cycle:observed;
  const duration=data.forecastMode==='manual'?data.duration:average(durations.slice(0,-1).slice(-6),data.duration);
  const last=starts.at(-1), actualNext=history.find(x=>x.start>date)?.start||'';
  const next=last?add(last,count):'', day=last?gap(date,last)+1:0;
  const boundary=actualNext||next;
  let ovulation=boundary&&last&&gap(boundary,last)>=15?add(boundary,-14):'';
  const loggedLh=last&&Object.entries(data.logs).filter(([d,v])=>d>=last&&d<=date&&v.lh==='Положительный').map(([d])=>d).sort()[0];
  if(loggedLh&&loggedLh<boundary) ovulation=add(loggedLh,1);
  return {starts,recent,durations,count,observed,duration,last,next,actualNext,day,ovulation,fertile:ovulation?add(ovulation,-5):'',delay:next&&!actualNext&&date<=today()?Math.max(0,gap(date,next)):0};
}
function dayColor(date,c=cycleInfo(date)) {
  if(data.logs[date]?.period) return 'period';
  if(!c.next||!['cycle','trying'].includes(data.mode)) return '';
  const current=cycleInfo(today());
  if(date>=today()&&current.next&&gap(date,current.next)>=0&&gap(date,current.next)<current.duration)return 'forecast';
  if(c.ovulation&&date===c.ovulation) return 'ovulation';
  if(c.fertile&&date>=c.fertile&&date<c.ovulation) return 'fertile';
  return '';
}
function gestation(date=today()) {
  const {due,last,count}=data.pregnancy;
  const start=due?add(due,-280):last;
  if(!start||date<start) return null;
  const days=gap(date,start);
  return {days,week:Math.floor(days/7),extra:days%7,start,due:due||add(start,280),count};
}


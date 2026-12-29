'use strict';
(function(root){
 const text={
  ar:{partial:"بيانات الفترة غير مكتملة. الشرطة تعني أن الرقم غير متاح.",now:"اليوم",around:"أيام الأسبوع المحدد",byMonth:"الزيارات حسب الشهر",yearLabel:"زيارات السنة",monthLabel:"زيارات الشهر",weekLabel:"زيارات الأسبوع",dayLabel:"زيارات اليوم المحدد",year:"سنوي",month:"شهري",week:"أسبوعي",day:"يومي",brand:'أُنس',admin:'لوحة الإدارة',back:'العودة للحساب',previewBack:'العودة لأُنس',title:'إحصائيات الزيارات',subtitle:'متابعة إجمالي الزيارات للموقع، بدون معلومات تعريفية.',refresh:'تحديث',total:'إجمالي الزيارات',chart:'الزيارات حسب اليوم',timezone:'بتوقيت عمّان',table:'عرض الأرقام بالتفصيل',date:'التاريخ',visits:'الزيارات',credit:'جميع الحقوق محفوظة © أُنس · Developed by shahd hassan',preview:'معاينة تجريبية — هذه أرقام توضيحية وليست زيارات حقيقية.',since:'منذ تفعيل العدّاد:',demoSince:'بداية الفترة التوضيحية:',loading:'جارٍ تحميل الإحصائيات…',login:'لوحة خاصة بالمسؤول. سجّل الدخول عبر حساب الإدارة والتحقق بخطوتين.',denied:'اللوحة متاحة فقط للمسؤول الذي أتمّ التحقق بخطوتين.',missing:'العدّاد غير مفعّل بعد، أو تعذّر الوصول إليه. لا توجد أرقام موثوقة لعرضها.',err:'تعذّر تحميل الأرقام. حاول مرة أخرى.',noData:'لا توجد زيارات مسجّلة بعد.',period:'الفترة'},
  en:{partial:"Incomplete data for this period. A dash means the count is unavailable.",now:"Today",around:"Week of selected day",byMonth:"Visits by month",yearLabel:"Annual visits",monthLabel:"Monthly visits",weekLabel:"Weekly visits",dayLabel:"Selected day",year:"Year",month:"Month",week:"Week",day:"Day",brand:'UNS',admin:'Administration',back:'Back to account',previewBack:'Back to UNS',title:'Visit statistics',subtitle:'Track aggregate website visits without identifying information.',refresh:'Refresh',total:'Total visits',chart:'Visits by day',timezone:'Amman time',table:'View detailed figures',date:'Date',visits:'Visits',credit:'All rights reserved © UNS · Developed by shahd hassan',preview:'Demo preview — the figures are illustrative, not real visits.',since:'Counting enabled since:',demoSince:'Illustrative period starts:',loading:'Loading statistics…',login:'Private administrator dashboard. Sign in to the administrator account and complete two-step verification.',denied:'Only administrators with two-step verification can open this dashboard.',missing:'The counter has not been enabled or cannot be reached. No verified figures are available.',err:'Unable to load figures. Try again.',noData:'No recorded visits yet.',period:'Period'}
 };
 const safeCount=v=>{const n=Number(v);return Number.isSafeInteger(n)&&n>=0?n:0};
 const dayKey=d=>d.toISOString().slice(0,10);
 const amman=date=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Amman',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
 const utc=k=>new Date(k+'T00:00:00Z');
 function shift(k,n){const date=utc(k);date.setUTCDate(date.getUTCDate()+n);return dayKey(date)}
 function limits(k,unit){
  const start=unit==='week'?shift(k,-utc(k).getUTCDay()):unit==='month'?k.slice(0,7)+'-01':unit==='year'?k.slice(0,4)+'-01-01':k;
  const d=utc(start);
  if(unit==='year')d.setUTCFullYear(d.getUTCFullYear()+1);
  else if(unit==='month')d.setUTCMonth(d.getUTCMonth()+1);
  else d.setUTCDate(d.getUTCDate()+(unit==='week'?7:1));
  return [start,shift(dayKey(d),-1)];
 }
 function readPeriod(data,key,unit){
  const [start,end]=limits(key,unit);
  const from=start<data.first?data.first:start,to=end>data.last?data.last:end;
  const values=new Map();
  for(let k=from;k<=to;k=shift(k,1)){
   const label=unit==='year'?k.slice(0,7)+'-01':k;
   const prev=values.get(label)||0;
   values.set(label,!data.counts.has(k)||values.get(label)===null?null:prev+data.counts.get(k));
  }
  const rows=Array.from(values,([day,visits])=>({day,visits}));
  const total=rows.length&&rows.every(x=>x.visits!==null)?rows.reduce((s,x)=>s+x.visits,0):null;
  return {rows,total,from,to};
 }
 function normalize(raw){
  if(!raw?.enabled_at||!Number.isFinite(new Date(raw.enabled_at).getTime())||!Array.isArray(raw.days))throw Error('Invalid response');
  const first=amman(new Date(raw.enabled_at)),last=raw.through_day||amman(new Date());
  const counts=new Map();
  for(const {day,visits} of raw.days){
   if(/^\d{4}-\d\d-\d\d$/.test(day)&&Number.isSafeInteger(visits)&&visits>=0)counts.set(day,visits);
  }
  return {first,last,total:safeCount(raw.total),counts};
 }
 function demoData(){
  const last=amman(new Date()),first=(Number(last.slice(0,4))-2)+'-01-01',days=[];
  let total=0;
  for(let day=first;day<=last;day=shift(day,1)){
   const i=days.length,visits=5+Math.floor(i/70)+Math.round(8*(1+Math.sin(i/29)))+(i*13)%17;
   total+=visits;days.push({day,visits});
  }
  return {enabled_at:first+'T12:00:00Z',through_day:last,total,days};
 }
 if(typeof module==='object'&&module.exports){module.exports={normalize,demoData,readPeriod,limits};return}
 const d=root.document,$=id=>d.getElementById(id);
 let lang='ar';try{lang=root.localStorage.getItem('uns_language')==='en'?'en':'ar'}catch(_){}
 let period='week',selected=null,data=null,notice='loading',busy=false;
 const config=root.UNS_CONFIG||{};
 // Preview fixtures are available only on the isolated preview or local test,
 // never via a query parameter on the public production website.
 const preview=(config.url==='https://uns-preview.invalid'||(!config.url&&new URLSearchParams(location.search).get('demo')==='1'))&&(/\.chatgpt\.site$/.test(location.hostname)||['localhost','127.0.0.1'].includes(location.hostname));
 const embedded=root.parent!==root&&new URLSearchParams(root.location.search).get('embedded')==='team';
 const client=!preview&&!embedded&&config.url&&config.key&&root.supabase?root.supabase.createClient(config.url,config.key):null;
 const tr=k=>text[lang][k],fmt=n=>new Intl.NumberFormat(lang==='ar'?'ar-JO':'en').format(n);
 const formatDay=(day,short=false)=>new Intl.DateTimeFormat(lang==='ar'?'ar-JO':'en-GB',{day:'numeric',month:short?'numeric':'short',...(short?{}:{year:'numeric'}),timeZone:'Asia/Amman'}).format(new Date(day.length===10?day+'T12:00:00Z':day));
 function el(tag,cls,label){const n=d.createElement(tag);if(cls)n.className=cls;if(label!==undefined)n.textContent=label;return n}
 function publicTotal(){
  const value=root.UNSVisits?.current()?.total, node=$('public-total');
  if(!node)return;
  node.hidden=!!data||preview||!Number.isSafeInteger(value);
  if(!node.hidden)node.textContent=tr('total')+' · '+fmt(value);
 }
 root.addEventListener('uns-visit-total',publicTotal);
 if(!preview&&!embedded)root.UNSVisits?.refresh();
 function render(){
  publicTotal();
  d.documentElement.lang=lang;d.documentElement.dir=lang==='ar'?'rtl':'ltr';d.title=tr('title')+' — '+tr('brand');
  d.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=tr(e.dataset.i18n));
  $('stats-language').textContent=lang==='ar'?'English':'العربية';
  $('stats-back').hidden=embedded;$('stats-back').textContent=tr(preview?'previewBack':'back');$('stats-back').href=preview?'index.html':'app.html';
  $('stats-refresh').hidden=preview||(!client&&!embedded);$('stats-refresh').disabled=busy;
  $('stats-status').textContent=notice?tr(notice):'';
  if(['denied','login'].includes(notice)){$('stats-status').append(el('a','',tr('back')));$('stats-status').lastChild.href='app.html'}
  $('stats-data').hidden=!data;
  d.querySelector('.stats-segment').setAttribute('aria-label',tr('period'));
  d.querySelectorAll('[data-period]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.period===period)));
  if(!data)return;
  if(!selected||selected<data.first||selected>data.last)selected=data.last;
  const pick=$('stats-date'),year=$('stats-year');
  pick.hidden=period==='year';year.hidden=!pick.hidden;
  pick.type=period==='month'?'month':'date';
  const len=period==='month'?7:10;
  pick.min=data.first.slice(0,len);pick.max=data.last.slice(0,len);pick.value=selected.slice(0,len);
  pick.setAttribute('aria-label',tr(period));year.setAttribute('aria-label',tr('year'));
  year.replaceChildren();
  for(let y=Number(data.last.slice(0,4));y>=Number(data.first.slice(0,4));y--)year.add(new Option(String(y),String(y)));
  year.value=selected.slice(0,4);
  const section=readPeriod(data,selected,period);
  const days=period==='day'?readPeriod(data,selected,'week').rows:section.rows;
  const range=section.from===section.to?formatDay(section.from):formatDay(section.from)+' – '+formatDay(section.to);
  $('stats-total').textContent=fmt(data.total);
  $('stats-since').textContent=tr('since')+' '+formatDay(data.first);
  $('stats-period').textContent=tr(period+'Label');
  $('stats-value').textContent=section.total===null?'—':fmt(section.total);
  $('stats-range').textContent=range;
  $('stats-missing').textContent=section.total===null?tr('partial'):'';
  const bars=$('stats-bars'),rows=$('stats-rows');bars.replaceChildren();rows.replaceChildren();
  const title=tr(period==='year'?'byMonth':period==='day'?'around':'chart');
  $('chart-title').textContent=title;
  bars.setAttribute('aria-label',title+' — '+range);
  const max=Math.max(1,...days.map(x=>x.visits||0));
  bars.style.setProperty('--bars',String(Math.max(1,days.length)));bars.dataset.dense=String(days.length>12);
  const monthName=k=>new Intl.DateTimeFormat(lang==='ar'?'ar-JO':'en-GB',{month:'long',year:'numeric',timeZone:'UTC'}).format(utc(k));
  days.forEach(({day,visits},i)=>{
   const label=period==='year'?monthName(day):formatDay(day);
   const value=visits===null?'—':fmt(visits);
   const bar=el('div','stats-bar');bar.title=label+' · '+value;
   if(period==='day'&&selected===day)bar.classList.add('chosen');
   const track=el('div','stats-bar-track'),fill=el('span','stats-bar-fill');
   fill.style.setProperty('--bar-h',(visits?Math.max(1,Math.round(visits/max*80)):0)+'%');
   fill.hidden=!visits;
   track.append(el('span','stats-bar-number',value),fill);
   const tick=period==='year'?fmt(Number(day.slice(5,7))):fmt(Number(day.slice(-2)));
   bar.append(track,el('span','stats-bar-date',days.length<=12||i===0||i%5===0?tick:''));
   bars.append(bar);
   const row=el('tr');row.append(el('td','',label),el('td','',value));rows.append(row);
  });
 }
 async function load(){
  if(busy)return;
  if(preview){data=normalize(demoData());notice='preview';render();return}
  if(!embedded)data=null;
  notice='loading';busy=true;render();
  try{
   if(embedded){
    root.parent.postMessage({type:'uns-stats-request'},root.location.origin);
    return;
   }
   if(!client){notice='missing';return}
   const {data:auth,error:authError}=await client.auth.getSession();
   if(authError||!auth?.session){notice='login';return}
   const {data:raw,error}=await client.rpc('uns_visit_summary');
   if(error){notice=error.code==='42501'?'denied':error.code==='PGRST202'?'missing':'err';return}
   data=normalize(raw);notice='';
  }catch(_){notice='err'}finally{busy=false;render()}
 }
 if(embedded&&!preview){
  root.addEventListener('message',event=>{
   if(event.origin!==root.location.origin||event.source!==root.parent||event.data?.type!=='uns-stats-result')return;
   try{
    if(event.data.status!=='ok'){data=null;notice=['denied','missing','err'].includes(event.data.status)?event.data.status:'err'}
    else {data=normalize(event.data.summary);notice=''}
   }catch(_){data=null;notice='err'}
   busy=false;render();
  });
 }
 $('stats-language').onclick=()=>{lang=lang==='ar'?'en':'ar';render()};
 $('stats-refresh').onclick=load;
 d.querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>{period=b.dataset.period;render()});
 function choose(){
  const v=this.value;if(!v||!this.validity.valid)return;
  selected=v.length===4?v+'-01-01':v.length===7?v+'-01':v;
  if(selected<data.first)selected=data.first;
  render();
 }
 $('stats-date').onchange=choose;
 $('stats-year').onchange=choose;
 $('stats-now').onclick=()=>{selected=data.last;render()};
 load();
})(typeof window==='undefined'?null:window);

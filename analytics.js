'use strict';
(function(root){
 const text={
  ar:{brand:'أُنس',admin:'لوحة الإدارة',back:'العودة للحساب',previewBack:'العودة لأُنس',title:'إحصائيات الزيارات',subtitle:'متابعة إجمالي الزيارات للموقع، بدون معلومات تعريفية.',refresh:'تحديث',total:'إجمالي الزيارات',browsers:'الأجهزة (متصفحات تقريبية)',browserHint:'منذ تفعيل العدّاد',today:'زيارات اليوم',week:'آخر 7 أيام',month:'آخر 30 يومًا',chart:'الزيارات حسب اليوم',timezone:'بتوقيت عمّان',table:'عرض الأرقام بالتفصيل',date:'التاريخ',visits:'الزيارات',method:'كيف نحسب الزيارات؟',methodText:'تُحتسب الزيارة مرة تقريبًا لكل جلسة تبويب جديدة أو بعد 30 دقيقة من عدم العودة، ويُحتسب المتصفح عند أول زيارة باستخدام علامة محلية فقط. مسح بيانات المتصفح أو فتح متصفح آخر قد يزيد عدد الأجهزة التقريبي. لا تشمل الأرقام ما قبل التفعيل، ولا تمثل أشخاصًا أو أجهزة فعلية بدقة. لا نحفظ أسماء أو معرّفات متصفحات أو عناوين IP أو بيانات طفل في جداول الإحصائيات.',credit:'جميع الحقوق محفوظة © أُنس · التطوير والتصميم من قبل شهد حسن',preview:'معاينة تجريبية — هذه أرقام توضيحية وليست زيارات حقيقية. العدّاد الفعلي غير مفعّل.',since:'منذ تفعيل العدّاد:',demoSince:'بداية الفترة التوضيحية:',loading:'جارٍ تحميل الإحصائيات…',login:'لوحة خاصة بالمسؤول. سجّل الدخول عبر حساب الإدارة والتحقق بخطوتين.',denied:'اللوحة متاحة فقط للمسؤول الذي أتمّ التحقق بخطوتين.',missing:'العدّاد غير مفعّل بعد، أو تعذّر الوصول إليه. لا توجد أرقام موثوقة لعرضها.',err:'تعذّر تحميل الأرقام. حاول مرة أخرى.',noData:'لا توجد زيارات مسجّلة بعد.',period:'الفترة'},
  en:{brand:'UNS',admin:'Administration',back:'Back to account',previewBack:'Back to UNS',title:'Visit statistics',subtitle:'Track aggregate website visits without identifying information.',refresh:'Refresh',total:'Total visits',browsers:'Approx. unique browsers',browserHint:'Since counting started',today:'Visits today',week:'Last 7 days',month:'Last 30 days',chart:'Visits by day',timezone:'Amman time',table:'View detailed figures',date:'Date',visits:'Visits',method:'How do we count visits?',methodText:'Each new browser tab session, or return after 30 minutes, is counted approximately once. A browser is counted on its first visit using a local marker only. Clearing browser storage or using another browser can increase the approximate browser count. These are not exact counts of devices or people, and do not cover visits before activation. Statistics tables store no names, browser identifiers, IP addresses or child data.',credit:'All rights reserved © UNS · Developed and designed by shahd hassan',preview:'Demo preview — the figures are illustrative, not real visits. Live counting is not enabled.',since:'Counting enabled since:',demoSince:'Illustrative period starts:',loading:'Loading statistics…',login:'Private administrator dashboard. Sign in to the administrator account and complete two-step verification.',denied:'Only administrators with two-step verification can open this dashboard.',missing:'The counter has not been enabled or cannot be reached. No verified figures are available.',err:'Unable to load figures. Try again.',noData:'No recorded visits yet.',period:'Period'}
 };
 const safeCount=v=>{const n=Number(v);return Number.isSafeInteger(n)&&n>=0?n:0};
 function normalize(raw){
  if(!raw||typeof raw!=='object'||!raw.enabled_at||!Number.isFinite(new Date(raw.enabled_at).getTime()))throw Error('Invalid response');
  return {enabled_at:raw.enabled_at,total:safeCount(raw.total),browsers:safeCount(raw.browsers),today:safeCount(raw.today),last7:safeCount(raw.last7),last30:safeCount(raw.last30),days:(Array.isArray(raw.days)?raw.days:[]).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.day)).slice(-30).map(x=>({day:x.day,visits:safeCount(x.visits)}))};
 }
 function demoData(){
  const numbers=[5,8,4,10,7,11,8,13,6,10,15,8,12,9];
  const end=new Date('2026-12-25T12:00:00Z');
  const days=numbers.map((visits,i)=>{const d=new Date(end);d.setUTCDate(end.getUTCDate()-numbers.length+1+i);return {day:d.toISOString().slice(0,10),visits}});
  const total=numbers.reduce((a,b)=>a+b,0);
  return {enabled_at:days[0].day+'T00:00:00+03:00',total,browsers:82,today:numbers.at(-1),last7:numbers.slice(-7).reduce((a,b)=>a+b,0),last30:total,days};
 }
 if(typeof module==='object'&&module.exports){module.exports={normalize,demoData};return}
 const d=root.document,$=id=>d.getElementById(id);
 let lang='ar';try{lang=root.localStorage.getItem('uns_language')==='en'?'en':'ar'}catch(_){}
 let period=7,data=null,notice='loading',busy=false;
 const config=root.UNS_CONFIG||{};
 // Preview fixtures are available only on the isolated preview or local test,
 // never via a query parameter on the public production website.
 const preview=config.url==='https://uns-preview.invalid'&&(/\.chatgpt\.site$/.test(location.hostname)||['localhost','127.0.0.1'].includes(location.hostname));
 const embedded=root.parent!==root&&new URLSearchParams(root.location.search).get('embedded')==='team';
 const client=!preview&&!embedded&&config.url&&config.key&&root.supabase?root.supabase.createClient(config.url,config.key):null;
 const tr=k=>text[lang][k],fmt=n=>new Intl.NumberFormat(lang==='ar'?'ar-JO':'en').format(n);
 const formatDay=(day,short=false)=>new Intl.DateTimeFormat(lang==='ar'?'ar-JO':'en-GB',{day:'numeric',month:short?'numeric':'short',...(short?{}:{year:'numeric'}),timeZone:'Asia/Amman'}).format(new Date(day.length===10?day+'T12:00:00Z':day));
 function el(tag,cls,label){const n=d.createElement(tag);if(cls)n.className=cls;if(label!==undefined)n.textContent=label;return n}
 function render(){
  d.documentElement.lang=lang;d.documentElement.dir=lang==='ar'?'rtl':'ltr';d.title=tr('title')+' — '+tr('brand');
  d.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=tr(e.dataset.i18n));
  $('stats-language').textContent=lang==='ar'?'English':'العربية';
  $('stats-back').hidden=embedded;$('stats-back').textContent=tr(preview?'previewBack':'back');$('stats-back').href=preview?'index.html':'app.html';
  $('stats-refresh').hidden=preview||(!client&&!embedded);$('stats-refresh').disabled=busy;
  $('stats-status').textContent=notice?tr(notice):'';
  if(['denied','login'].includes(notice)){$('stats-status').append(el('a','',tr('back')));$('stats-status').lastChild.href='app.html'}
  $('stats-data').hidden=!data;
  d.querySelector('.stats-segment').setAttribute('aria-label',tr('period'));
  d.querySelectorAll('[data-period]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.period)===period)));
  if(!data)return;
  for(const [id,key] of [['stats-total','total'],['stats-browsers','browsers'],['stats-today','today'],['stats-week','last7'],['stats-month','last30']])$(id).textContent=fmt(data[key]);
  $('stats-since').textContent=tr(preview?'demoSince':'since')+' '+formatDay(data.enabled_at);
  const days=data.days.slice(-period),max=Math.max(1,...days.map(x=>x.visits));
  const bars=$('stats-bars'),rows=$('stats-rows');bars.replaceChildren();rows.replaceChildren();
  bars.style.setProperty('--bars',String(Math.max(1,days.length)));bars.dataset.dense=String(days.length>10);bars.setAttribute('aria-label',tr('chart')+' — '+tr(period===7?'week':'month'));
  if(!days.length){bars.append(el('p','',tr('noData')));return}
  days.forEach((item,i)=>{
   const bar=el('div','stats-bar');bar.title=formatDay(item.day)+': '+fmt(item.visits);
   const track=el('div','stats-bar-track'),fill=el('span','stats-bar-fill');
   fill.style.setProperty('--bar-h',Math.round(item.visits/max*80)+'%');
   track.append(el('span','stats-bar-number',fmt(item.visits)),fill);
   bar.append(track,el('span','stats-bar-date',days.length<=10||i===0||i===days.length-1||i%5===0?formatDay(item.day,true):''));
   bars.append(bar);
   const row=el('tr');row.append(el('td','',formatDay(item.day)),el('td','',fmt(item.visits)));rows.append(row);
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
 d.querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>{period=Number(b.dataset.period);render()});
 load();
})(typeof window==='undefined'?null:window);

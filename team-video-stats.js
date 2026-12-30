/* The session stays in the inbox closure. Closing the dialog discards its data. */
function teamVideoStats(db) {
  const $=id=>document.getElementById(id);
  const trigger=$('team-videos'),dialog=$('video-stats'),body=$('video-rows');
  const period=$('video-period'),language=$('video-language'),status=$('video-status'),refresh=$('video-refresh');
  const fmt=new Intl.NumberFormat('ar-JO');
  let data=null,version=0,timer;
  const fields=['views','downloads','views1','downloads1','views7','downloads7','views30','downloads30'];
  function clear(){
    data=null;
    $('video-results').hidden=true;
    $('video-views').textContent=$('video-downloads').textContent='—';
    body.replaceChildren();
  }
  function draw(){
    if(!data)return;
    const days=period.value,lang=language.value;
    const rows=new Map();
    for (const [film,title] of UNSVideo.assets) {
      if(lang==='en' && film.startsWith('guide-'))continue;
      rows.set(film,{title:title[0],views:0,downloads:0});
    }
    let views=0,downloads=0;
    for(const record of data){
      if(lang&&record.lang!==lang)continue;
      if(!rows.has(record.film))rows.set(record.film,{title:record.film,views:0,downloads:0});
      const item=rows.get(record.film);
      const v=record['views'+days],d=record['downloads'+days];
      item.views+=v;item.downloads+=d;views+=v;downloads+=d;
    }
    $('video-views').textContent=fmt.format(views);
    $('video-downloads').textContent=fmt.format(downloads);
    const sorted=[...rows.values()].sort((a,b)=>b.views-a.views||b.downloads-a.downloads||a.title.localeCompare(b.title,'ar'));
    body.replaceChildren();
    for(const item of sorted){
      const tr=body.insertRow();
      const name=document.createElement('th');name.scope='row';name.textContent=item.title;tr.append(name);
      tr.insertCell().textContent=fmt.format(item.views);
      tr.insertCell().textContent=fmt.format(item.downloads);
      tr.className=item.views||item.downloads?'has-activity':'';
    }
    $('video-results').hidden=false;
    $('video-empty').hidden=views+downloads>0;
  }
  async function load(){
    if(!dialog.open||trigger.hidden)return;
    const current=++version;
    refresh.disabled=true;
    status.textContent=data?'':'جارٍ تحميل الإحصائيات…';
    try {
      const {data:rows,error}=await UNSVideo.summary(db);
      if(current!==version||!dialog.open||trigger.hidden)return;
      if(error?.code==='42501'){clear();status.textContent='هذه الإحصائيات لفريق أُنس فقط. تحقّقي من صلاحية الدخول.';return}
      if(error||!Array.isArray(rows))throw Error();
      data=rows.map(row=>{
        if(!row||typeof row.film!=='string'||!/^[a-z0-9-]{1,40}$/.test(row.film)||!['ar','en'].includes(row.lang))throw Error();
        const record={film:row.film,lang:row.lang};
        for(const field of fields){
          const value=row[field];
          const amount=typeof value==='string'&&/^\d+$/.test(value)?Number(value):value;
          if(!Number.isSafeInteger(amount)||amount<0)throw Error();
          record[field]=amount;
        }
        return record;
      });draw();status.textContent='';
    } catch {
      if(current===version){clear();status.textContent='تعذّر تحميل إحصائيات الفيديوهات. حاولي التحديث مرة أخرى.'}
    } finally {if(current===version)refresh.disabled=false}
  }
  function discard(){
    clearInterval(timer);version++;clear();status.textContent='';refresh.disabled=false;
  }
  dialog.onclose=discard;
  $('video-close').onclick=()=>dialog.close();
  language.onchange=period.onchange=draw;
  refresh.onclick=load;
  $('video-preview').hidden=!UNSVideo.preview;
  trigger.onclick=()=>{
    if(trigger.hidden||dialog.open)return;
    period.value=language.value='';
    dialog.showModal();dialog.scrollTop=0;load();
    timer=setInterval(()=>{if(!document.hidden&&!refresh.disabled)load()},30000);
  };
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&dialog.open)load()});
  function setActive(active){
    trigger.hidden=!active;
    if(!active){if(dialog.open)dialog.close();discard()}
  }
  window.addEventListener('pagehide',()=>setActive(false));
  return setActive;
}

// Keep route snapshots in this page session. Browser history contains only an opaque entry ID.
const siteHistoryEntries=new Map();
const siteHistoryRun=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
let siteHistoryCount=0,siteHistoryCurrent=null,siteHistoryMoving=false;
const siteHistoryTabs={
 landing:['lpf'], onb:['step'], feel:['step'], health:['step'], care:['ct'],
 nurse:['npt','nurseDeskTab','nurseReportType','nurseReportDetails'],
 settings:['gardenSettingTab'], people:['peopleRoomTab','peopleCabin','peopleAlbumPage','pSel','pAdd'],
 wish:['wpArchive','wpStamp','wmsg'], companion:['companionStudioTab'],
 acad:['top','lb'], story:['sid','sn','styAge'], adopt:['pa'], petcare:['pi','pt','petWardrobe'],
 video:['vid'], familytask:['dgTaskId']
};
const siteHistoryDrafts={
 onb:['onboarding'], feel:['f','w','txt','mc','mwho','msh','mdo','mrid','mskip'],
 health:['a','pain','q','s','h','bm'], wish:['wtxt'], care:['pld','plv','plf'],
 people:['pn','pr','pi'], story:['syp','sugg'], acad:['qs','qz','hospitalReturn']
};
function siteHistorySignature(){
 const view=ST.view;
 const tabs=view==='onb'?[ST.onboarding?.step]:((siteHistoryTabs[view]||[]).map(key=>ST[key]));
 return JSON.stringify([view,tabs]);
}
function siteHistorySnapshot(){
 const view=ST.view,keys=[...(siteHistoryTabs[view]||[]),...(siteHistoryDrafts[view]||[])];
 return {view,signature:siteHistorySignature(), values:JSON.parse(JSON.stringify(
  Object.fromEntries(keys.map(key=>[key,ST[key]]))
 )),keys,paintId:view==='color'?G.paintId:undefined,scroll:window.scrollY||0};
}
function siteHistorySave(){
 if(!siteHistoryCurrent||siteHistoryMoving)return;
 const old=siteHistoryEntries.get(siteHistoryCurrent);
 if(old?.signature===siteHistorySignature())siteHistoryEntries.set(siteHistoryCurrent,{...siteHistorySnapshot(),url:old.url});
}
function siteHistoryWrite(method,url=location.href){
 const id=siteHistoryRun+'-'+(++siteHistoryCount);
 const entry=siteHistorySnapshot();
 history[method]({...history.state,unsNavigation:id},'',url);
 entry.url=location.href;
 siteHistoryEntries.set(id,entry);
 siteHistoryCurrent=id;
}
function siteHistoryRender(){
 if(siteHistoryMoving)return;
 const previous=siteHistoryEntries.get(siteHistoryCurrent);
 if(!previous){siteHistoryWrite('replaceState');return}
 if(previous.signature===siteHistorySignature()){siteHistorySave();return}
 previous.scroll=window.scrollY||0;
 siteHistoryWrite('pushState');
}
function siteHistoryGo(view,{clean=false}={}){
 const previous=siteHistoryEntries.get(siteHistoryCurrent);
 siteHistorySave();
 siteHistoryMoving=true;
 try{enter(view)}finally{siteHistoryMoving=false}
 const next=new URL(location.href);
 next.hash=ST.view==='landing'?'':ST.view;
 if(clean)next.search='';
 if(previous?.signature===siteHistorySignature()&&next.href===location.href){siteHistorySave();return}
 siteHistoryWrite('pushState',next.href);
}
function siteHistoryRestore(){
 const id=history.state?.unsNavigation;
 const entry=siteHistoryEntries.get(id);
 if(siteHistoryCurrent===id&&entry?.url===location.href)return;
 siteHistoryMoving=true;
 try{
  if(entry&&entry.url===location.href){
   const {view,keys,values}=entry;
   if(view==='color')G.paintId=entry.paintId;
   const restore=()=>{for(const key of keys)ST[key]=Object.hasOwn(values,key)?JSON.parse(JSON.stringify(values[key])):undefined};
   if(ST.view!==view){
    restore();
    if(!NEEDS[view]||NEEDS[view]())enter(view);
    else{enter(PARENT[view]);return}
   }
   restore();
   R();
   window.scrollTo(0,entry.scroll);
   siteHistoryCurrent=id;
  }else enter(routeOf());
 }finally{
  siteHistoryMoving=false;
  if(siteHistoryCurrent!==id||!entry||entry.url!==location.href)siteHistoryWrite('replaceState');
 }
}
addEventListener('popstate',siteHistoryRestore);
addEventListener('hashchange',siteHistoryRestore);
addEventListener('scroll',()=>{
 const entry=siteHistoryEntries.get(siteHistoryCurrent);
 if(!siteHistoryMoving&&entry)entry.scroll=window.scrollY;
},{passive:true});
if('scrollRestoration' in history)history.scrollRestoration='manual';

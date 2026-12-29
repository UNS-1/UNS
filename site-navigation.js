// Keep route snapshots in this page session. Browser history contains only an opaque entry ID.
const siteHistoryEntries=new Map();
const siteHistoryRun=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
let siteHistoryCount=0,siteHistoryCurrent=null,siteHistoryMoving=false;
const siteHistoryTabs={
 about:['bookPage'], landing:['lpf'], onb:['step'], feel:['step'], health:['step'], care:['ct'], handbook:['supportGroup','supportId'],
 nurse:['npt','nurseDeskTab','nurseReportType','nurseReportDetails'],
 settings:['gardenSettingTab'], people:['peopleRoomTab','peopleCabin','peopleAlbumPage','pSel','pAdd'],
 wish:['wpArchive','wpStamp','wmsg'], companion:['companionStudioTab'],
 acad:['top','lb'], story:['sid','sn','styAge'], adopt:['pa'], petcare:['pi','pt','petWardrobe'],
 video:['vid'], familytask:['dgTaskId']
};
const siteHistoryDrafts={
 handbook:['supportQuery'],
 landing:['welcomeLook'], onb:['onboarding'], feel:['f','w','txt','mc','mwho','msh','mdo','mrid','mskip'],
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
 if(old?.signature===siteHistorySignature())siteHistoryEntries.set(siteHistoryCurrent,{...siteHistorySnapshot(),url:old.url,parent:old.parent});
}
function siteHistoryWrite(method,url=location.href){
 const id=siteHistoryRun+'-'+(++siteHistoryCount);
 const entry=siteHistorySnapshot();
 entry.parent=method==='pushState'?siteHistoryCurrent:null;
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
function siteHistoryGo(view,{clean=false,film=null}={}){
 const previous=siteHistoryEntries.get(siteHistoryCurrent);
 siteHistorySave();
 siteHistoryMoving=true;
 try{enter(view,film)}finally{siteHistoryMoving=false}
 const next=new URL(location.href);
 next.hash=ST.view==='landing'?'':ST.view;
 if(clean)next.search='';
 if(previous?.signature===siteHistorySignature()&&next.href===location.href){siteHistorySave();return}
 siteHistoryWrite('pushState',next.href);
}
function siteHistoryRestore(){
 document.getElementById("bk-dialog")?.close();
 if(history.state?.unsGuide && history.state.unsNavigation===siteHistoryCurrent){
  guideOpen(history.state.unsGuide,true);return;
 }
 guideDismiss();
 const id=history.state?.unsNavigation;
 const entry=siteHistoryEntries.get(id);
 if(siteHistoryCurrent===id&&entry?.url===location.href)return;
 siteHistoryMoving=true;
 try{
  if(entry&&entry.url===location.href){
   const {view,keys,values}=entry;
   if(view==='color')G.paintId=entry.paintId;
   const restore=()=>{for(const key of keys)ST[key]=Object.hasOwn(values,key)?JSON.parse(JSON.stringify(values[key])):undefined};
   const enteringBook=view==="about"&&ST.view!==view;
   if(ST.view!==view){
    restore();
    if(!NEEDS[view]||NEEDS[view]())enter(view,view==='acad'?values.lb:null);
    else{enter(PARENT[view]);history.replaceState({},'', '#'+ST.view);siteHistoryCurrent=null;return}
   }
   restore();
   if(enteringBook)ST.bookPage=0;
   R();
   window.scrollTo(0,enteringBook?0:entry.scroll);
   siteHistoryCurrent=id;
  }else enter(routeOf());
 }finally{
  siteHistoryMoving=false;
  if(!siteHistoryCurrent||siteHistoryCurrent!==id||!entry||entry.url!==location.href)siteHistoryWrite('replaceState');
 }
}
addEventListener('popstate',siteHistoryRestore);
addEventListener('hashchange',siteHistoryRestore);
addEventListener('scroll',()=>{
 const entry=siteHistoryEntries.get(siteHistoryCurrent);
 if(!siteHistoryMoving&&entry)entry.scroll=window.scrollY;
},{passive:true});
if('scrollRestoration' in history)history.scrollRestoration='manual';

// Only traverse this page's own history. A deep link always has a safe parent.
function siteReturn(fallback){
 const view=ST.view;
 let entry=siteHistoryEntries.get(siteHistoryCurrent), distance=0;
 while(entry && entry.view===view){
  entry=siteHistoryEntries.get(entry.parent);
  distance++;
 }
 if(view==='people'){
  if(ST.pAdd)return peopleCancel();
  if(ST.pSel)return peopleSelect(ST.pSel);
  if(ST.peopleCabin)return peopleShowCabin(false);
  if(ST.peopleRoomTab!=='circle')return peopleTab('circle');
 }

 let target=fallback;
 if(view==='color')target='album';
 if(view==='pzplay')target='puzzle';
 const prev=entry?.view;
 if(prev && !['home','jour','onb'].includes(view)){
  if(['care','nurse','settings','companion'].includes(view) ||
     ['daily','familytask','people','jour','happy','settings','pets','home'].includes(prev) &&
     !['color','pzplay','adopt','petcare'].includes(view))target=prev;
 }
 if(view==='jour'||(view==='home'&&target==='landing')){
  while(entry && entry.view!==target){entry=siteHistoryEntries.get(entry.parent);distance++}
 }
 if(target===entry?.view && (!NEEDS[target]||NEEDS[target]())){
  siteHistorySave();
  history.go(-distance);
  return;
 }
 // A direct link has no earlier in-app entry. Replace it instead of creating a return loop.
 if(!entry||target!==entry.view){
  if(target==='landing'){ST.tk=null;ST.dgTaskId=null}
  siteHistoryMoving=true;
  try{enter(target)}finally{siteHistoryMoving=false}
  const url=new URL(location.href);url.hash=ST.view==='landing'?'':ST.view;
  if(target==='landing')url.search='';
  siteHistoryWrite('replaceState',url.href);window.scrollTo(0,0);
  return;
 }
 go(target);
}

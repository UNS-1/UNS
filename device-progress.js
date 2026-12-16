// Local activity progress. Do not store access codes, report contents or nursing notes here.
function deviceRead(key){
 try{return JSON.parse(localStorage.getItem(key)||'null')}catch(error){return null}
}
function deviceWrite(key,value){
 try{localStorage.setItem(key,JSON.stringify(value))}catch(error){}
}
const DEVICE_LAST_CHILD='uns_device_last_child_v1';
const DEVICE_DEMO_REVIEW='uns_device_demo_review_v1';
function deviceChildKey(){
 return 'uns_device_progress_v1_'+(PS.link?'linked_'+PS.link:psKey());
}
function deviceLastProfile(){
 const saved=deviceRead(DEVICE_LAST_CHILD);
 if(typeof saved==='string')return {name:saved.trim().slice(0,20),key:null};
 const name=typeof saved?.name==='string'?saved.name.trim().slice(0,20):'';
 const key=typeof saved?.key==='string'&&/^uns_pz_[a-z0-9؀-ۿ]{1,20}$/.test(saved.key)?saved.key:null;
 return {name,key};
}
function deviceRename(value){
 const name=String(value).trim().slice(0,20);
 if(name===ST.nick)return;
 if(PS.link){
  if(PS.role==='caregiver'){ST.nick=name;R()}
  return;
 }
 ST.deviceLocalKey=psKey();
 ST.nick=name;
 psSave();
 R();
}
function devicePeople(people){
 if(!Array.isArray(people))return [];
 return people.filter(person=>person&&Number.isSafeInteger(person.id)&&person.id>0&&Object.hasOwn(RELIC,person.rel)).map(person=>({
  id:person.id,name:typeof person.name==='string'?person.name.slice(0,20):'',rel:person.rel,
  loves:Array.isArray(person.loves)?[...new Set(person.loves.filter(i=>Number.isInteger(i)&&i>=1&&i<=5))]:[],
  treePlace:person.treePlace==='cabin'?'cabin':'tree'
 }));
}
function deviceTaskActivity(task){
 const activity=dgPlanActivity(task);
 return activity&&activity.type!=='learn'&&!['health','feelings','wishes'].includes(activity.id)?activity:null;
}
function deviceTrackTask(task){
 task.deviceSave=!!linkedFamilyPatient()?.live&&plMine(task)&&!!deviceTaskActivity(task);
 return task;
}
function devicePlannerTasks(tasks){
 if(!Array.isArray(tasks))return [];
 return tasks.filter(row=>row?.deviceSave&&Number.isSafeInteger(row.id)&&row.id>0&&plParse(row.date)&&PLR.includes(row.rep))
  .flatMap(row=>{
   const activity=deviceTaskActivity({...row,title:row.title||''});
   if(!activity)return [];
   const times=Array.isArray(row.times)?[...new Set(row.times.filter(time=>PLTM.test(time)))].slice(0,PLM):[];
   const slots=times.length?times:['*'];
   const done=Object.fromEntries(Object.entries(row.done||{}).filter(([date])=>plParse(date)).flatMap(([date,marks])=>{
    const checked=slots.filter(slot=>marks?.[slot]==='c');
    return checked.length?[[date,Object.fromEntries(checked.map(slot=>[slot,'c']))]]:[];
   }));
   return [{id:row.id,activity:activity.id,cat:'act',date:row.date,times,rep:row.rep,done,deviceSave:true,
    days:Array.isArray(row.days)?row.days.filter(day=>Number.isInteger(day)&&day>=0&&day<=6).slice(0,7):[],
    end:plParse(row.end)?row.end:'',rem:PLREM.includes(row.rem)?row.rem:-1}];
  });
}
function deviceLoadChild(){
 const key=deviceChildKey();
 if(D.deviceProgressKey===key)return;
 const previous=D.deviceProgressKey;
 const saved=deviceRead(key)||{};
 D.deviceProgressKey=key;
 if(saved.character==='boy'||saved.character==='girl')feelMirrorCharacter=saved.character;
 else if(previous)feelMirrorCharacter='boy';
 if(previous||saved.people)D.fam=devicePeople(saved.people);
 D.pid=Math.max(0,...D.fam.map(person=>person.id))+1;
 ST.peopleSeason=['summer','winter'].includes(saved.season)?saved.season:null;
 ST.peopleLight=['day','night'].includes(saved.light)?saved.light:null;
 if(previous||saved.tasks){
  const restored=devicePlannerTasks(saved.tasks).map(task=>({...task,by:'parent',off:0,title:actTitle(ACT.find(item=>item.id===task.activity))}));
  D.pl.tasks=[...D.pl.tasks.filter(task=>task.demo),...restored];
  D.pl.nid=Math.max(0,...D.pl.tasks.map(task=>task.id))+1;
  D.dailyApproval=null;
 }
}
function deviceSaveChild(){
 if(D.deviceProgressKey!==deviceChildKey())return;
 deviceWrite(D.deviceProgressKey,{
  character:feelMirrorCharacter,people:devicePeople(D.fam),
  season:ST.peopleSeason,light:ST.peopleLight,tasks:devicePlannerTasks(D.pl.tasks.filter(task=>!task.off))
 });
}
function deviceDemoItems(){
 return [...allRep(),...allWish()].filter(item=>item.demo&&Number.isSafeInteger(item.id));
}
function deviceLoadNurse(){
 const checked=deviceRead(DEVICE_DEMO_REVIEW);
 if(!Array.isArray(checked))return;
 const ids=new Set(checked.filter(Number.isSafeInteger));
 for(const item of deviceDemoItems())if(ids.has(item.id))item.rev=1;
}
function deviceSaveNurse(item){
 if(item.demo)deviceWrite(DEVICE_DEMO_REVIEW,deviceDemoItems().filter(entry=>entry.rev).map(entry=>entry.id));
}

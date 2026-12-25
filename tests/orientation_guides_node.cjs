const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),src=fs.readFileSync(path.join(root,'orientation/guide.js'),'utf8');
let events=[];
const context={URL,URLSearchParams,studioWords:(a,b)=>a,window:{unsFamilyDemo:false},location:{href:'https://preview.invalid/UNS/#home',search:'',assign:url=>events.push(['assign',url])},go:view=>events.push(['go',view]),welcomeFromLogo:()=>events.push(['landing']),ST:{},D:{pts:[]},nurseDemoSignIn:()=>{events.push(['demoSignIn']);context.ST.nok=1},nurseDeskOpen:id=>events.push(['open',id]),nurseDeskReportType:filter=>events.push(['filter',filter]),nurseDeskSelect:tab=>events.push(['tab',tab]),familyGardenOpen:tab=>events.push(['family',tab])};
// Use actual UNS rendering helpers, not synthetic illustrations.
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
context.t=k=>k;context.esc=k=>String(k);context.ageNow=()=>context.demoAge;context.mmAge=()=>context.demoAge;context.demoAge='9-10';
vm.createContext(context);
const feel=read('feel-needs.js');
vm.runInContext(feel.slice(0,feel.indexOf('let feelReturnDraft')),context);
vm.runInContext(read('bodymap.js'),context);
vm.runInContext(read('health-journal.js'),context);
vm.runInContext(index.match(/const MM_TINT=[^\n]+/)[0]+'\n'+index.slice(index.indexOf('function mmMirror('),index.indexOf('/* ---- الواجهة ---- */',index.indexOf('function mmMirror('))),context);
vm.runInContext(src+'\nthis.data=guideData;this.visuals=guideVisuals;this.actions=guideActions;',context);
const assets=[];
for(const [role,g] of Object.entries(context.data)){
 assert.equal(g.steps.length,context.visuals[role].length);assert.equal(g.steps.length,context.actions[role].length);
 for(let i=0;i<g.steps.length;i++){
  const v=context.visuals[role][i],images=[v.hero,v.body,...(v.items||[]).map(t=>t[2])].filter(Boolean);
  for(const asset of images){assert(fs.existsSync(path.join(root,asset)),asset);assets.push(asset)}
  assert(context.guideVisual(role,i).includes('guide-illustration'));
  assert(context.guideCard(role).includes('aria-haspopup="dialog"'));
  events=[];context.guideNavigate(context.actions[role][i]);
  assert.equal(events.length,1,role+' '+i);
  const action=context.actions[role][i];
  if(role==='child')assert.deepEqual(events[0],action==='landing'?['landing']:['go',action]);
  else{
   assert.equal(events[0][0],'assign');const next=new URL(events[0][1]);
   assert.equal(next.origin,'https://preview.invalid');assert.equal(next.searchParams.get('familyDemo'),'1');
   const [type,section]=action.split(':');
   assert.equal(next.hash,type==='family'?'#care':type==='nurse'?'#nurse':'#'+section);
   if(type!=='demo')assert.equal(next.searchParams.get('guideTarget'),section);
  }
 }
}
assert.equal(assets.length,new Set(assets).size);
// The density fitting logic adapts without changing the dialog or action geometry.
const box={open:true,dataset:{},querySelector(){return {clientHeight:400,get scrollHeight(){return ({normal:520,compact:410,dense:390})[box.dataset.density]}}}};
context.guideFit(box);assert.equal(box.dataset.density,'dense');
assert(src.includes('class="guide-fixed-actions"'));
assert(src.includes("guideFit(box);box.querySelector('.guide-scroll').scrollTop=0;"));
assert(context.guideVisual('family',0).includes('people-art/living-room.webp'));

assert(context.guideVisual('child',0).includes('welcome-art/gateway-mobile.webp'));
for(const action of ['happy','people','wish'])assert(context.guideChildVisual(0).includes('data-guide-action="'+action+'"'));
for(const [step,count] of [[1,3],[5,3],[6,4],[7,3]]){
 const state=JSON.stringify(context.ST),html=context.guideChildVisual(step);
 assert.equal((html.match(/data-guide-choice=/g)||[]).length,count);
 vm.runInContext('guideExample.choices['+step+']=1',context);
 assert(context.guideChildVisual(step).includes('data-guide-choice="1" aria-pressed="true"'));
 assert.equal(JSON.stringify(context.ST),state);
}

assert(context.guideVisual('child',7).includes('wish-art/post.webp'));
assert(!context.guideVisual('child',7).includes('wish-art/post-mailbox.webp'));
assert(context.guideVisual('nurse',0).includes('guide-care-flow'));
assert(context.guideVisual('nurse',1).includes('guide-directory-row'));
const sampleCode=context.guideVisual('nurse',3).match(/<code dir="ltr">([^<]+)<\/code>/)[1];
assert.equal(sampleCode,'DEMO1-UNS01');
assert(!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}$/.test(sampleCode),'Example must not be a valid family code');
assert(!context.guideVisual('nurse',3).includes('•••••'));
assert(context.guideVisual('nurse',6).includes('guide-wish-letter'));
assert(context.guideVisual('nurse',6).includes('wish-art/draw.webp'));
// All actual mirror ages and characters; the guide must render approved assets and not mutate ST.
for(const age of ['7-8','9-10','11-12'])for(const character of ['boy','girl']){
 context.demoAge=age;vm.runInContext('feelMirrorCharacter='+JSON.stringify(character),context);
 const state=JSON.stringify(context.ST);const html=context.guideFeelExample();
 assert.equal((html.match(/data-guide-emotion=/g)||[]).length,12);
 for(const match of html.matchAll(/(?:src|href)="([^"]+\.webp)"/g))assert(fs.existsSync(path.join(root,match[1])),match[1]);
 assert(html.includes('feel-art/people/'+age+'/'+character+'/calm.webp'));
 const map=context.guideHealthExample();
 assert(map.includes('map-'+age+'-'+character+'-front-clothes.webp'));
 assert.equal((map.match(/data-guide-pain=/g)||[]).length,6);
 assert.equal(JSON.stringify(context.ST),state);
}
vm.runInContext("guideExample.area='back';guideExample.pain=6",context);
assert(context.guideHealthExample().includes('-back-clothes.webp'));assert(context.guideHealthExample().includes('data-guide-pain="6" aria-pressed="true"'));
events=[];context.guideNavigate('family:sum');assert.equal(new URL(events[0][1]).searchParams.get('guideTarget'),'sum');
events=[];context.guideNavigate('https://invalid.test/');assert.equal(events.length,0);
// A manually supplied query must never open a nurse file outside isolated demo mode.
context.location.search='?guideTarget=feel';context.ST.view='nurse';events=[];context.guideDemoTarget();assert.equal(events.length,0);
context.window.unsFamilyDemo=true;context.D.pts=[{id:'real',live:true,reports:[{k:'feel'},{k:'sym'}]},{id:'sample',demo:1,reports:[{k:'feel'},{k:'sym'}]}];
for(const tab of ['start','about','profile','feel','sym','wishes','notes']){
 context.location.search='?guideTarget='+tab;context.ST.nok=0;events=[];context.guideDemoTarget();
 assert.deepEqual(events[0],['demoSignIn']);
 if(tab==='start')assert.equal(events.length,1);
 else{assert.deepEqual(events[1],['open','sample']);assert.deepEqual(events[2],['feel','sym'].includes(tab)?['filter',tab]:['tab',tab]);}
}
for(const tab of ['start','about','plan','msg','sum','skl','acd']){
 context.ST.view='care';context.location.search='?guideTarget='+tab;events=[];context.guideDemoTarget();assert.deepEqual(events,[['family',tab]]);
}
console.log('PASS: 27 guide destinations, unique existing image assets, family summary, isolated demo targets, and unsafe route rejection');

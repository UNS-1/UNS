const PET_ROOM_SPOTS={
 center:{x:50,y:4},
 bed:{x:76,y:13},
 window:{x:55,y:19},
 rug:{x:43,y:6},
 bath:{x:51,y:10}
};
const PET_REST_PROFILES={
 cat:{bedWidth:37,bedHeight:28,sleeper:33,sleepY:11},
 dog:{bedWidth:46,bedHeight:32,sleeper:42,sleepY:12},
 rabbit:{bedWidth:41,bedHeight:29,sleeper:38,sleepY:11},
 hamster:{bedWidth:27,bedHeight:21,sleeper:24,sleepY:9},
 parrot:{bedWidth:31,bedHeight:23,sleeper:28,sleepY:10},
 turtle:{bedWidth:37,bedHeight:27,sleeper:34,sleepY:11},
 duck:{bedWidth:33,bedHeight:24,sleeper:30,sleepY:10},
 hedgehog:{bedWidth:30,bedHeight:23,sleeper:28,sleepY:10}
};
const PET_DINING_MOUTH={"cat":[[0.255,0.93],[0.255,0.93],[0.26,0.93],[0.255,0.935]],"dog":[[0.26,0.93],[0.265,0.935],[0.265,0.935],[0.27,0.93]],"rabbit":[[0.27,0.915],[0.275,0.925],[0.255,0.915],[0.275,0.92]],"hamster":[[0.205,0.93],[0.215,0.93],[0.215,0.94],[0.23,0.935]],"parrot":[[0.135,0.925],[0.155,0.925],[0.16,0.935],[0.155,0.935]],"turtle":[[0.195,0.915],[0.205,0.925],[0.2,0.925],[0.185,0.925]],"duck":[[0.17,0.79],[0.18,0.8],[0.16,0.77],[0.22,0.77]],"hedgehog":[[0.195,0.94],[0.2,0.945],[0.195,0.935],[0.205,0.93]]};
const PET_GAIT={
 cat:'prowl',dog:'trot',rabbit:'hop',hamster:'scurry',parrot:'flutter',
 turtle:'crawl',duck:'waddle',hedgehog:'shuffle'
};
let petRoomVisit=null;

function petRoomState(){
 const pet=D.pets[ST.pi];
 if(!pet)return null;
 if(petRoomVisit?.pet!==pet){
  petRoomLeave();
  petRoomVisit={pet,position:PET_ROOM_SPOTS.center,trip:null,arrival:0,idle:0,roam:0,spot:'center',dish:null};
 }
 return petRoomVisit;
}

function petRoomLeave(){
 if(!petRoomVisit)return;
 clearTimeout(petRoomVisit.arrival);
 clearTimeout(petRoomVisit.idle);
 clearTimeout(petRoomVisit.mealTimer);
 petRoomVisit=null;
 ST.pfx=null;
}

function petRoomPosition(visit){
 const trip=visit.trip;
 if(!trip)return visit.position;
 const fraction=Math.min(1,(performance.now()-trip.started)/trip.duration);
 return {
  x:trip.from.x+(trip.to.x-trip.from.x)*fraction,
  y:trip.from.y+(trip.to.y-trip.from.y)*fraction
 };
}

function petRoomStopAction(){
 const visit=petRoomVisit;
 if(!visit)return;
 visit.position=petRoomPosition(visit);
 visit.trip=null;
 clearTimeout(visit.arrival);
 clearTimeout(visit.idle);
 clearTimeout(visit.mealTimer);
 visit.idle=0;
 visit.dish=null;
 visit.pending=null;
 ST.pfx=null;
}

function petRoomReduceMotion(){
 return ST.rm||matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function petBowlContact(pet,stage){
 const [mouthX,mouthY]=PET_DINING_MOUTH[pet.type][habitatLook(pet.hlook)];
 const width=stage?.clientWidth||390;
 const height=stage?.clientHeight||253;
 const poseSize=Math.min(width*.43,height*.56);
 const bowlImageHeight=Math.min(height*.155,width*.20*285/418);
 const targetX=.317*width;
 const targetHeight=height*(.039+.155*.5)+bowlImageHeight*.15;
 return {
  x:(targetX+(.5-mouthX)*poseSize)/width*100,
  y:(targetHeight-(1-mouthY)*poseSize)/height*100
 };
}

function petRestDestination(spot,pet){
 if(spot==='bed')return {...PET_ROOM_SPOTS.bed,y:PET_REST_PROFILES[pet.type].sleepY};
 return petBowlContact(pet,document.querySelector('.ph-stage'));
}

function petRequestPose(spot,action){
 const visit=petRoomState();
 if(!visit)return;
 const request={spot,action};
 const interrupted=!!visit.trip;
 petRoomStopAction();
 visit.pending=request;
 if(interrupted)petHomeRender();
 habitatReadyPose(visit.pet,action.id==='water'?'drink':action.kind).then(ready=>{
  if(petRoomVisit!==visit||visit.pending!==request||ST.view!=='petcare')return;
  visit.pending=null;
  if(!ready){
   ST.pm=petWord('تعذّر تحميل الرسم. جرّب مرة أخرى.','The illustration did not load. Try again.');
   petHomeRender();
   return;
  }
  petRoomWalk(spot,action);
 });
}
function petRoomWalk(spot,action=null){
 const visit=petRoomState();
 if(!visit)return;
 const destination=spot==='bowl'||spot==='bed'?petRestDestination(spot,visit.pet):PET_ROOM_SPOTS[spot];
 petRoomStopAction();
 const from=visit.position;
 const distance=Math.hypot(from.x-destination.x,(from.y-destination.y)*.65);
 const pace={cat:23,dog:18,rabbit:23,hamster:16,parrot:18,turtle:46,duck:27,hedgehog:32};
 const duration=petRoomReduceMotion()||distance<1?0:Math.min(2350,Math.max(500,distance*pace[visit.pet.type]));
 if(action?.kind==='feed')visit.dish=action.food;
 const finish=()=>{
  if(petRoomVisit!==visit||ST.view!=='petcare')return;
  visit.position=destination;
  visit.spot=spot;
  visit.trip=null;
  if(action)petPerform(action.kind,action.id);
  else petHomeRender();
 };
 if(!duration){finish();return}
 visit.trip={from,to:destination,started:performance.now(),duration,action};
 visit.arrival=setTimeout(finish,duration);
 petHomeRender();
}

function petDo(kind,id){
 const pet=D.pets[ST.pi];
 if(!pet)return;
 if(kind==='feed'){
  const food=FD.find(item=>item[0]===id&&PDIET[pet.type].includes(id));
  if(!food)return;
  petRequestPose('bowl',{kind,id,food});
 }else if(kind==='sleep'){
  if(!PA.sleep[id])return;
  if(ST.pfx?.k==='sleep'){
   ST.pfx.choice=id;
   petHomeRender();
   return;
  }
  petRequestPose('bed',{kind,id});
 }else if(kind==='play'||kind==='bath'){
  if(!PA[kind][id])return;
  petRoomWalk(kind==='bath'?'bath':'rug',{kind,id});
 }
}

function petRoomMount(){
 const visit=petRoomState();
 const animal=document.getElementById('pet-animal');
 if(!visit||!animal)return;
 if(!visit.trip&&visit.spot==='bowl'&&ST.pfx?.k==='feed'){
  visit.position=petBowlContact(visit.pet,animal.parentElement);
 }
 const position=petRoomPosition(visit);
 animal.style.left=position.x+'%';
 animal.style.bottom=position.y+'%';
 if(visit.trip){
  const trip=visit.trip;
  const remaining=trip.duration-(performance.now()-trip.started);
  if(remaining>0&&!petRoomReduceMotion()){
   animal.animate([
    {left:position.x+'%',bottom:position.y+'%'},
    {left:trip.to.x+'%',bottom:trip.to.y+'%'}
   ],{duration:remaining,fill:'forwards',easing:'linear'});
  }else{
   animal.style.left=trip.to.x+'%';
   animal.style.bottom=trip.to.y+'%';
  }
  return;
 }
 petMealMount(visit);
 if(ST.pfx||visit.idle||visit.pending||ST.pt==='dress'||petRoomReduceMotion())return;
 visit.idle=setTimeout(()=>{
  visit.idle=0;
  if(petRoomVisit!==visit||ST.view!=='petcare'||visit.pending||ST.pt==='dress'||petRoomReduceMotion())return;
  const route=['rug','window','center'];
  let spot=route[visit.roam++%route.length];
  if(spot===visit.spot)spot=route[visit.roam++%route.length];
  petRoomWalk(spot);
 },6500);
}

function petMealMount(visit){
 clearTimeout(visit.mealTimer);
 const meal=ST.pfx;
 if(meal?.k!=='feed'||meal.choice==='water')return;
 const dish=document.querySelector('.habitat-portioned');
 if(!dish)return;
 const parts=[...dish.querySelectorAll('[data-bite]')];
 const update=()=>{
  if(petRoomVisit!==visit||ST.pfx!==meal||!dish.isConnected)return;
  const bites=petBitesServed(meal.started);
  let piecesLeft=0;
  for(const part of parts){
   const served=Number(part.dataset.bite)>bites;
   if(served)piecesLeft++;
   part.dataset.served=String(served);
  }
  dish.dataset.piecesLeft=String(piecesLeft);
  if(bites>=PET_MEAL_BITE_COUNT)return;
  const next=meal.started+PET_MEAL_FIRST_BITE+bites*PET_MEAL_MS;
  visit.mealTimer=setTimeout(update,Math.max(0,next-performance.now())+3);
 };
 update();
}

const PET_GARMENT_FIT={
 cat:{hat:[.86,.89,0,-2],neck:[.84,.76,0],body:[46,29,34,8],cape:[.91,.90]},
 dog:{hat:[.96,.92,0,1],neck:[.87,.79,0],body:[49,30,35,10],cape:[.94,.91]},
 rabbit:{hat:[.68,.77,0,2],neck:[.79,.76,1],body:[44,26,32,10],cape:[.88,.86]},
 hamster:{hat:[.77,.77,0,1],neck:[.84,.64,2],body:[49,29,32,12],cape:[.88,.82]},
 parrot:{hat:[.75,.82,0,-2],neck:[.72,.68,0],body:[40,24,29,9],cape:[.78,.82]},
 turtle:{hat:[.71,.76,0,2],neck:[.74,.62,3],body:[40,25,29,15],cape:[.75,.70]},
 duck:{hat:[.79,.83,0,-1],neck:[.75,.70,1],body:[46,25,32,9],cape:[.84,.84]},
 hedgehog:{hat:[.75,.77,0,2],neck:[.81,.70,2],body:[47,27,32,11],cape:[.80,.78]}
};
const petGarmentNumber=n=>Math.round(n*100)/100;

function petGarmentPattern(id,garment){
 if(!garment.f)return '';
 if(id==='mint-pajamas'){
  return `${garment.f()}<rect x="-60" y="-45" width="120" height="90" fill="#8ccfbb"/>${[-34,-12,12,34].flatMap((x,i)=>[-17,0,17,32].map((y,j)=>`<path transform="translate(${x+(j%2?4:0)} ${y})" d="M-5 0Q-5 -4 -1 -3Q1 -7 5 -4Q9 -4 9 0Z" fill="#eefaf2" opacity="${(i+j)%2?.76:.93}"/>`)).join('')}<path d="M0 -29V40" stroke="#559b8b" stroke-width="2.5"/>`;
 }
 if(id==='berry-overall'){
  return `<rect x="-60" y="-45" width="120" height="90" fill="#f3b5cf"/><path d="M-24 -38V1H24V-38M-52 15Q0 0 52 15V45H-52Z" fill="#b66592" stroke="#7f416e" stroke-width="3"/><path d="M-16 13H16V24Q0 35 -16 24Z" fill="#e5a1be" stroke="#7f416e" stroke-width="2"/><circle cx="-22" cy="2" r="4" fill="#ffd89a"/><circle cx="22" cy="2" r="4" fill="#ffd89a"/>`;
 }
 if(id==='ocean-knit'){
  return `<rect x="-60" y="-45" width="120" height="90" fill="#87badb"/>${[-21,-6,9,24].map(y=>`<path d="M-60 ${y}${Array.from({length:10},()=> 'q6 -7 12 0').join('')}" fill="none" stroke="#d8eef9" stroke-width="3"/>`).join('')}<path d="M-60 33H60" stroke="#4d84ad" stroke-width="5"/>`;
 }
 if(id==='raincoat'||id==='picnic-vest'){
  const rain=id==='raincoat';
  const color=rain?'#f2c965':'#ee9f7e';
  const line=rain?'#b1813d':'#aa5961';
  return `<rect x="-60" y="-45" width="120" height="90" fill="${color}"/><path d="M-45 -28Q0 16 45 -28" fill="none" stroke="#fff4d6" stroke-width="4"/><path d="M0 -26V41M-36 17l14 11m58-11-14 11" fill="none" stroke="${line}" stroke-width="3"/><circle cx="7" cy="6" r="3" fill="#fff6da"/><circle cx="7" cy="17" r="3" fill="#fff6da"/>`;
 }
 return garment.f();
}

function petFitClothes(clothing,g){
 const c=clothing||{};
 const out={bb:'',body:'',neck:'',face:'',head:''};
 const fit=PET_GARMENT_FIT[g.type];
 const n=petGarmentNumber;
 const scale=g.hr/42;
 const body=PCLO.body[c.body];
 const neck=PCLO.neck[c.neck];
 const face=PCLO.face[c.face];
 const head=PCLO.head[c.head];
 const fillId=g.u+'garment';
 const lightId=g.u+'fabricLight';
 if(body?.f){
  const torso=petWardrobeCut(fit,g.type,c.body);
  const tf=`translate(${g.hx} ${g.bcy+1}) scale(${n(g.bx/52)} ${n(g.by/38)})`;
  out.body=`<g class="pt-cloth pt-fitted-body" transform="${tf}">
   <clipPath id="${fillId}"><path d="${torso}"/></clipPath>
   <defs><linearGradient id="${lightId}" x2=".86" y2="1">
    <stop stop-color="#fff" stop-opacity=".29"/><stop offset=".44" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#352049" stop-opacity=".27"/>
   </linearGradient></defs>
   <g clip-path="url(#${fillId})">${petGarmentPattern(c.body,body)}
    <path d="${torso}" fill="url(#${lightId})"/>
    <path d="${torso}" stroke="#fff" stroke-opacity=".22" stroke-width="6" fill="none"/>
   </g>
   <path d="${torso}" fill="none" stroke="${PK}" stroke-opacity=".84" stroke-width="2" stroke-linejoin="round"/>
  </g>`;
 }
 if(body?.b){
  out.bb=`<g class="pt-cloth pt-fitted-cape" transform="translate(${g.hx} ${g.bcy-4}) scale(${n(g.bx/52*fit.cape[0])} ${n(g.by/38*fit.cape[1])})">${body.b()}</g>`;
 }
 const [neckX,neckY,drop]=fit.neck;
 const collarY=Math.max(g.hy+g.hr*.79,g.bcy-g.by*.58)+drop;
 const neckTf=`translate(${g.hx} ${n(collarY)}) scale(${n(scale*neckX)} ${n(scale*neckY)})`;
 const clasp=body?.b?`<path d="M-30 4Q0 19 30 4" fill="none" stroke="#f4cd75" stroke-width="3"/><circle cy="11" r="5" fill="#f5db91" ${PSK}/>`:'';
 if(neck||clasp)out.neck=`<g class="pt-cloth pt-fitted-neck" transform="${neckTf}">${clasp}${neck?neck():''}</g>`;
 if(face){
  const sx=g.ex/(c.face==='mint-round'||c.face==='violet-stars'||c.face==='sunset-frames'||c.face==='seaside-frames'?20:17);
  const sy=Math.min(scale,1);
  out.face=`<g class="pt-cloth pt-fitted-face" transform="translate(${g.hx} ${n(g.ey)}) scale(${n(sx)} ${n(sy)})">${face()}</g>`;
 }
 if(head){
  let [wide,height,dx,shift]=fit.hat;
  if(c.head==='🎧'){wide=Math.max(wide,.88);height=.94;shift+=4}
  if(c.head==='🌸'){wide=Math.max(wide,.88);shift-=3}
  if(c.head==='🎀'&&g.type==='rabbit'){dx=3;shift-=6}
  const base=g.hy-g.hr*.9+shift;
  out.head=`<g class="pt-cloth pt-fitted-head" transform="translate(${g.hx+dx} ${n(base)}) scale(${n(scale*wide)} ${n(scale*height)})">${head()}</g>`;
 }
 return out;
}

function petToggleNap(){
 if(ST.pfx?.k==='sleep'){petWake();return}
 if(petRoomVisit?.trip?.action?.kind==='sleep'||petRoomVisit?.pending?.action?.kind==='sleep'){
  petRoomStopAction();
  ST.pm=petWord('بقي مستيقظًا.','Still awake.');
  petHomeRender();
  return;
 }
 petDo('sleep',0);
}

function petWake(){
 if(ST.pfx?.k!=='sleep')return;
 petRoomStopAction();
 ST.pm=petWord('استيقظ بهدوء.','Your pet woke up.');
 petFxStart({k:'wake'});
 petHomeRender();
}

addEventListener('resize',()=>{
 const visit=petRoomVisit;
 const animal=document.getElementById('pet-animal');
 if(!visit||visit.trip||visit.spot!=='bowl'||ST.pfx?.k!=='feed'||!animal)return;
 visit.position=petBowlContact(visit.pet,animal.parentElement);
 animal.style.left=visit.position.x+'%';
 animal.style.bottom=visit.position.y+'%';
});

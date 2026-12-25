// One aggregate visit per browser tab session (30-minute inactivity window) on the approved public website.
// No identifier is transmitted, no referrer/path sent, and no data is written
// to a child profile. The preview, test automation, and family demo are excluded.
(function(root){
 'use strict';
 const KEY='uns_aggregate_visit_counted_v1';
 const BROWSER_KEY='uns_first_browser_counted_v1';
 const WINDOW_MS=30*60*1000;
 function eligible(loc,demo,webdriver){
  return loc.protocol==='https:'&&loc.hostname==='uns-1.github.io'&&
   loc.pathname.startsWith('/UNS/')&&!demo&&!webdriver&&
   new URLSearchParams(loc.search).get('familyDemo')!=='1';
 }
 async function record(env){
  if(!eligible(env.location,env.demo,env.webdriver)||!env.config?.url||!env.config?.key)return false;
  if(env.visibility()!=='visible')return false;
  const now=env.now?env.now():Date.now();
  try{
   const saved=String(env.storage.getItem(KEY)||'');
   const previous=Number(saved.replace(/^pending:/,''));
   if(previous>0&&now-previous<WINDOW_MS){
    if(!saved.startsWith('pending:'))env.storage.setItem(KEY,String(now));
    return false;
   }
   // In-flight requests are protected against reloads; old markers can expire.
   env.storage.setItem(KEY,'pending:'+now);
  }catch(_){return false}
  let first=false;
  try{if(env.browserStorage&&!env.browserStorage.getItem(BROWSER_KEY)){
   env.browserStorage.setItem(BROWSER_KEY,'1');first=true;
  }}catch(_){}
  try{
   const url=new URL('/rest/v1/rpc/uns_record_visit',env.config.url);
   if(url.protocol!=='https:'||url.hostname.endsWith('.invalid'))throw Error('Unavailable');
   const response=await env.fetch(url.href,{method:'POST',headers:{apikey:env.config.key,'Content-Type':'application/json'},body:JSON.stringify({is_first_browser:first}),credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
   if(!response.ok)throw Error('Unavailable');
   env.storage.setItem(KEY,String(now));
   return true;
  }catch(_){
   try{env.storage.removeItem(KEY)}catch(_){}
   if(first)try{env.browserStorage.removeItem(BROWSER_KEY)}catch(_){}
   return false;
  }
 }
 function previewAllowed(loc,config){
  return config?.url==='https://uns-preview.invalid'&&(/\.chatgpt\.site$/.test(loc.hostname)||['localhost','127.0.0.1'].includes(loc.hostname));
 }
 async function getTotal(env){
  if(previewAllowed(env.location,env.config))return {total:126,demo:true};
  if(!eligible(env.location,false,false)||!env.config?.url||!env.config?.key)return {total:null,demo:false};
  try{
   const url=new URL('/rest/v1/rpc/uns_visit_total',env.config.url);
   if(url.protocol!=='https:'||url.hostname.endsWith('.invalid'))return {total:null,demo:false};
   const res=await env.fetch(url.href,{method:'POST',headers:{apikey:env.config.key,'Content-Type':'application/json'},body:'{}',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
   if(!res.ok)return {total:null,demo:false};
   const val=await res.json(),total=typeof val==='number'?val:typeof val==='string'&&/^\d+$/.test(val)?Number(val):NaN;
   return {total:Number.isSafeInteger(total)&&total>=0?total:null,demo:false};
  }catch(_){return {total:null,demo:false}}
 }
 if(typeof module==='object'&&module.exports)module.exports={eligible,record,getTotal,previewAllowed,KEY,BROWSER_KEY};
 if(!root?.document)return;
 let cached={total:null,demo:false},pending=null;
 const publicEnv=()=>({location:root.location,config:root.UNS_CONFIG||root.UNS_MAIL_CONFIG,fetch:root.fetch.bind(root)});
 async function refresh(){
  if(!pending)pending=getTotal(publicEnv()).then(next=>{
   cached=next;root.dispatchEvent(new Event('uns-visit-total'));return cached;
  }).finally(()=>{pending=null});
  return pending;
 }
 root.UNSVisits={refresh,current:()=>cached};
 // Record anonymous browsing visits and refresh the public total after recording.
 async function start(){
  if(root.document.visibilityState!=='visible')return;
  try{const counted=await record({location:root.location,demo:!!root.unsFamilyDemo,webdriver:root.navigator.webdriver,config:root.UNS_CONFIG||root.UNS_MAIL_CONFIG,visibility:()=>root.document.visibilityState,storage:root.sessionStorage,browserStorage:root.localStorage,fetch:root.fetch.bind(root)});if(counted&&root.document.getElementById('unsSide')?.open)await refresh()}catch(_){}
 }
 if(root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',start,{once:true});
 else start();
 root.document.addEventListener('visibilitychange',start);
})(typeof window==='undefined'?null:window);

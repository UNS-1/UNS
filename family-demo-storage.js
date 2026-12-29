if(/^#family-code=[A-Z2-9]{12}$/.test(location.hash)){
 window.guardianCode=location.hash.slice(13);
 history.replaceState(null,'',location.pathname+'#care');
}
(() => {
 const params=new URLSearchParams(location.search);
 window.guardianMode=params.get('linked')==='1' && !params.has('familyDemo');
 if(!window.guardianMode && params.get('familyDemo')!=='1')return;

 // The demo replaces both storage objects below. Keep only a tab-local exit
 // marker outside that sandbox so history cannot silently restart a closed demo.
 if(!window.guardianMode){
  let tab;
  try{tab=window.sessionStorage}catch{}
  const key='uns_family_demo_ended';
  const ended=()=>{try{return tab?.getItem(key)==='1'}catch{return false}};
  const leave=()=>{
   try{tab?.setItem(key,'1')}catch{}
   // A normal navigation can be hash-only after returning through Home.
   // Reload the clean URL to discard the in-memory profile and demo CSP.
   history.replaceState(null,'',location.pathname+'#care');
   location.reload();
  };
  window.exitFamilyDemo=leave;
  if(ended()&&performance.getEntriesByType('navigation')[0]?.type==='back_forward'){
   leave();
   return;
  }
  try{tab?.removeItem(key)}catch{}
  window.addEventListener('pageshow',event=>{if(event.persisted&&ended())leave()});
 }

 // Give the preview its own temporary profile and keep its activity out of the saved profiles.
 const preferences=new Map();
 try{
  for(const key of ['uns_language','uns_motion','uns_theme']){
   const value=window.localStorage.getItem(key);
   if(value!==null)preferences.set(key,value);
  }
 }catch{}
 function memoryStorage(values){
  return {
   get length(){return values.size},
   key(index){return Array.from(values.keys())[index]??null},
   getItem(key){return values.get(String(key))??null},
   setItem(key,value){values.set(String(key),String(value))},
   removeItem(key){values.delete(String(key))},
   clear(){values.clear()}
  };
 }
 Object.defineProperty(window,'localStorage',{value:memoryStorage(preferences)});
 if(window.guardianMode)return;
 Object.defineProperty(window,'sessionStorage',{value:memoryStorage(new Map())});
 window.unsFamilyDemo=true;
 const offline=document.createElement('meta');
 offline.httpEquiv='Content-Security-Policy';
 offline.content="connect-src https://gfbmkaelbdekoqsoetyr.supabase.co/rest/v1/rpc/uns_visit_total; worker-src 'none'";
 document.head.append(offline);
})();

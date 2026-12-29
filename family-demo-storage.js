if(/^#family-code=[A-Z2-9]{12}$/.test(location.hash)){
 window.guardianCode=location.hash.slice(13);
 history.replaceState(null,'',location.pathname+'#care');
}
(() => {
 const params=new URLSearchParams(location.search);
 window.guardianMode=params.get('linked')==='1' && !params.has('familyDemo');
 if(!window.guardianMode && params.get('familyDemo')!=='1')return;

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

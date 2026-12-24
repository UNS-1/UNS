(()=>{
 const base=new URL('.',document.currentScript.src);
 const standalone=new Set(['feedback.html','inbox.html','app.html','recovery.html']);
 function sitePath(url){
  if(url.origin!==base.origin||!url.pathname.startsWith(base.pathname))return null;
  const path=url.pathname.slice(base.pathname.length);
  if(path&&path!=='index.html'&&!standalone.has(path))return null;
  return path;
 }
 function pageAddress(url,depth=0){
  const path=sitePath(url);
  if(path===null)return null;
  const result=new URL(path,base);
  if(/^(?:#[a-z][a-z0-9-]*)$/i.test(url.hash))result.hash=url.hash;
  if(path==='app.html'&&['care','nurse'].includes(url.searchParams.get('from')))result.searchParams.set('from',url.searchParams.get('from'));
  const previous=url.searchParams.get('returnTo');
  if(previous&&depth<3){
   try{
    const parent=pageAddress(new URL(previous,base),depth+1);
    if(parent)result.searchParams.set('returnTo',parent.href.slice(base.href.length)||'./');
   }catch{}
  }
  return result;
 }
 const current=new URL(location.href);
 const incoming=current.searchParams.get('returnTo');
 let returnTo=null;
 if(incoming){try{returnTo=pageAddress(new URL(incoming,base))}catch{}}
 if(returnTo&&sitePath(returnTo)===sitePath(current))returnTo=null;
 document.addEventListener('click',event=>{
  const link=event.composedPath().find(node=>node instanceof HTMLAnchorElement);
  if(!link)return;
  if(link.matches('[data-go-back]')&&returnTo&&!event.defaultPrevented){
   event.preventDefault();
   location.replace(returnTo.href);
   return;
  }
  if(link.matches('[data-go-back]'))return;
  const next=new URL(link.href);
  const path=sitePath(next);
  const here=pageAddress(new URL(location.href));
  if(!here||!standalone.has(path)||sitePath(here)===path)return;
  next.searchParams.set('returnTo',here.href.slice(base.href.length)||'./');
  link.href=next.href;
 },true);
})();

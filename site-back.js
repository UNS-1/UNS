function siteBack(action,destination='',hooks=''){
 const route=/^go\('([a-z-]+)'\)$/.exec(action);
 if(route)action="siteReturn('"+route[1]+"')";
 if(action==='welcomeFirst()'||action==="welcomeAdultHome('care')")action="siteReturn('landing')";
 const movieBack=action==='hospitalReturn()'&&ST.hospitalReturn==='care';
 const label=movieBack?studioWords('رجوع للمكتبة','Back to library'):studioWords('رجوع','Back');
 if(movieBack)destination='';
 const name=destination?esc(label+studioWords('، ',' — ')+destination):label;
 return `<button type="button" class="site-back${hooks?' '+hooks:''}" onclick="${esc(action)}"${destination?` aria-label="${name}" title="${esc(destination)}"`:''}>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 5-7 7 7 7M5 12h14"/></svg>
  <span>${label}</span>
 </button>`;
}

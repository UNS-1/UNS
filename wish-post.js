const WP_STAMPS = [
 ['wm1','story','قصة','Story'],
 ['wm2','draw','رسم','Drawing'],
 ['wm3','music','موسيقى','Music'],
 ['wm4','time','وقت مع أحبّتي','Time together'],
 ['wm5','ask','سؤال لممرضتي','Ask my nurse'],
 ['custom','write','أمنية من عندي','My own wish']
];
function wpText(ar,en){return ST.lang==='ar'?ar:en}
let wpSceneImages;
function wpReset(){
 ST.wpStamp='';
 ST.wmsg=0;
 ST.wtxt='';
 ST.wpDelivery=null;
 ST.wpArchive=false;
 wpSceneImages??=['mailbox','mailbox-color','uns','uns-scarf'].map(key=>{
  const image=new Image();
  image.src='wish-art/'+key+'.webp';
  return image;
 });
}
function wpFocus(id,{scroll=false}={}){
 const element=document.getElementById(id);
 if(!element)return;
 element.focus({preventScroll:true});
 if(scroll)element.scrollIntoView({block:'nearest',behavior:'instant'});
}
function wpArt(stamp){
 return `<img src="wish-art/${stamp[1]}.webp" width="118" height="118" alt="" decoding="async">`;
}
function wpPick(key){
 if(ST.wpDelivery||!WP_STAMPS.some(stamp=>stamp[0]===key))return;
 ST.wpStamp=key;
 ST.wmsg=0;
 R();
 wpFocus(key==='custom'?'wt':'wp-compose-heading',{scroll:true});
}
function wpChangeStamp(){
 ST.wpStamp='';
 R();
 wpFocus('wp-pick-heading',{scroll:true});
}
function wpShowArchive(open){
 ST.wpArchive=open;
 R();
 wpFocus(open?'wp-history-heading':'wp-title',{scroll:true});
}
function wpEditText(value){
 ST.wtxt=value;
 const draft=document.getElementById('wp-draft');
 if(draft)draft.textContent=value.trim()||wpText('رسالتك ستظهر هنا.','Your message will appear here.');
 document.getElementById('wp-send').disabled=!value.trim();
 wcount();
}
function wpRestart(){
 wpReset();
 R();
 wpFocus('wp-pick-heading',{scroll:true});
}
function wpSend(){
 const key=ST.wpStamp;
 if(ST.wmsg===1||ST.wpDelivery||!WP_STAMPS.some(stamp=>stamp[0]===key))return;
 if(key==='custom'&&!(ST.wtxt||'').trim())return;
 const motion=!ST.rm&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
 const delivery=motion?{started:performance.now()}:null;
 ST.wpDelivery=delivery;
 if(key==='custom')addOwnWish();
 else addWish(key);
 if(ST.wmsg!==1){ST.wpDelivery=null;return}
 if(!delivery){wpFocus('wp-sent-title',{scroll:true});return}
 wpFocus('wp-delivery-status');
 document.querySelector('.wp-delivery')?.scrollIntoView({block:'nearest',behavior:'instant'});
 window.setTimeout(()=>{
  if(ST.view!=='wish'||ST.wpDelivery!==delivery)return;
  ST.wpDelivery=null;
  R();
  wpFocus('wp-sent-title',{scroll:true});
 },1900);
}
function wpDeliveryScene(delivery){
 // A theme or language change re-renders the page. Resume from the same point in the sequence.
 const elapsed=delivery?Math.max(0,performance.now()-delivery.started):0;
 return `<div class="wp-delivery" data-moving="${!!delivery}" style="--wp-elapsed:${elapsed}ms" aria-hidden="true">
  <div class="wp-post-box">
   <img src="wish-art/mailbox.webp" width="308" height="540" alt="">
   <img class="wp-paint" src="wish-art/mailbox-color.webp" width="308" height="540" alt="">
  </div>
  <div class="wp-post-uns">
   <img class="wp-uns-body" src="wish-art/uns.webp" width="240" height="240" alt="">
   <img class="wp-uns-arm" src="wish-art/uns.webp" width="240" height="240" alt="">
   <img class="wp-scarf" src="wish-art/uns-scarf.webp" width="240" height="240" alt="">
  </div>
  ${delivery?`<div class="wp-flying-envelope">
   <span class="wp-flying-paper"></span><span class="wp-flying-pocket"></span>
   <span class="wp-flying-lid"></span><span class="wp-flying-seal"></span>
  </div>`:''}
  <span class="wp-mail-glow"></span>
 </div>`;
}
function wpEnvelope(stamp){
 const placeholder=wpText('رسالتك ستظهر هنا.','Your message will appear here.');
 const draft=stamp?.[0]==='custom'?esc((ST.wtxt||'').trim()||placeholder):stamp?t(stamp[0]):placeholder;
 return `<div class="wp-envelope">
 <div class="wp-paper"><span class="wp-paper-to">${wpText('إلى فريق الرعاية','To my care team')}</span>
 <p id="wp-draft">${draft}</p>
 ${stamp?`<div class="wp-paper-stamp">${wpArt(stamp)}</div>`:''}</div>
 <div class="wp-envelope-fold" aria-hidden="true"><span></span></div>
 </div>`;
}
function wpMailbox(stamp){
 const sent=ST.wmsg===1;
 const delivery=ST.wpDelivery;
 const custom=stamp?.[0]==='custom';
 return `<section class="wp-compose" aria-labelledby="${delivery?'wp-delivery-status':sent?'wp-sent-title':'wp-compose-heading'}">
 ${sent?'':`<h2 id="wp-compose-heading" tabindex="-1">${wpText('أمنيتك','Your wish')}</h2>`}
 <div class="wp-compose-body" data-custom="${custom&&!sent}">
 ${custom&&!sent?`<div class="wp-field"><label for="wt">${wpText('ماذا تتمنّى؟','What do you wish for?')}</label>
 <textarea id="wt" rows="3" maxlength="200" placeholder="${t('w_ph')}" oninput="wpEditText(this.value)" aria-describedby="wp-draft-note wc">${esc(ST.wtxt||'')}</textarea>
 <p class="wp-draft-note" id="wp-draft-note">${wpText('احتفظ باسمك الكامل وعنوانك ورقم هاتفك لنفسك.','Keep your full name, address, and phone number private.')}</p><bdi id="wc" dir="ltr">${(ST.wtxt||'').length}/200</bdi></div>`:''}
 ${sent?wpDeliveryScene(delivery):wpEnvelope(stamp)}
 </div>
 ${delivery?`<p class="wp-delivery-status" id="wp-delivery-status" role="status" tabindex="-1">${wpText('أُنس يرسل أمنيتك…','Uns is mailing your wish…')}</p>`:
 sent?`<div class="wp-sent" role="status"><strong id="wp-sent-title" tabindex="-1">${wpText('أُرسلت أمنيتك','Your wish was sent')}</strong></div>
 <button type="button" class="wp-action" onclick="wpRestart()">${wpText('أمنية جديدة','Make another wish')}</button>`:
 `<button type="button" class="wp-action" id="wp-send" ${(!stamp||(custom&&!(ST.wtxt||'').trim()))?'disabled':''} onclick="wpSend()">${wpText('أرسل الأمنية','Send my wish')}</button>`}
 </section>`;
}
function wpHistory(entries){
 return `<section class="wp-history" aria-labelledby="wp-history-heading"><h2 id="wp-history-heading" tabindex="-1">${t('w_mine')}</h2>
 <ul>${entries.map(wish=>{
  const stamp=WP_STAMPS.find(item=>item[0]===wish.m)||WP_STAMPS.at(-1);
  return `<li class="wp-history-item">
  <div class="wp-history-art">${wpArt(stamp)}</div>
  <div><h3>${wishText(wish)}</h3><p>${t(wish.rev?'w_seen':'w_wait')}</p>
  ${wish.reply?`<blockquote><b>${t('wr_from')}</b><p>${t('wr'+wish.reply)}</p></blockquote>`:''}</div></li>`;
 }).join('')}</ul></section>`;
}
function wpStampPicker(){
 return `<section class="wp-stamps" aria-labelledby="wp-pick-heading">
 <h2 id="wp-pick-heading" tabindex="-1">${wpText('اختر طابع أمنيتك','Pick a stamp')}</h2>
 <div class="wp-stamp-grid">${WP_STAMPS.map(choice=>`<button type="button" id="wp-stamp-${choice[0]}" onclick="wpPick('${choice[0]}')">
 ${wpArt(choice)}<span>${wpText(choice[2],choice[3])}</span></button>`).join('')}</div></section>`;
}
function wishPostView(){
 const stamp=WP_STAMPS.find(item=>item[0]===ST.wpStamp);
 const entries=D.wishes.filter(w=>!w.demo).slice().reverse();
 const picking=!stamp&&!ST.wpArchive;
 const backAction=ST.wpArchive?'wpShowArchive(false)':picking||ST.wpDelivery?"go('home')":ST.wmsg===1?'wpRestart()':'wpChangeStamp()';
 return `<section class="wish-post" data-wish-step="${picking?'stamps':ST.wpArchive?'archive':'envelope'}" aria-labelledby="wp-title">
 <div class="wp-nav">
 <button type="button" onclick="${backAction}">${t('back')}</button>
 ${entries.length&&!ST.wpArchive&&!ST.wpDelivery?`<button type="button" onclick="wpShowArchive(true)">${wpText('الأمنيات المُرسلة','Sent wishes')}</button>`:''}
 </div>
 <div class="wp-hero"><h1 id="wp-title" tabindex="-1">${wpText('بريد الأمنيات','Wish Post')}</h1>
 ${picking?`<p>${wpText('رسالة صغيرة يرسلها أُنس لفريق الرعاية.','Uns mails your wish to your care team.')}</p>`:''}</div>
 <div class="wp-workbench">
 ${picking?`<div class="wp-hero-art" aria-hidden="true">
  <img src="wish-art/post.webp" width="1200" height="800" alt="">
  <img class="wp-paint" src="wish-art/post-mailbox.webp" width="1200" height="800" alt="">
  <img class="wp-scarf" src="wish-art/post-scarf.webp" width="1200" height="800" alt="">
 </div>`:''}
 ${ST.wpArchive?wpHistory(entries):picking?wpStampPicker():wpMailbox(stamp)}</div>
 ${!picking&&!ST.wpArchive&&!ST.wmsg?`<details class="wp-privacy" id="wp-privacy"><summary>${wpText('قبل أن ترسل','Before you send')}</summary><p>${t('wnote')}</p><p>${t('w_priv')}</p></details>`:''}
 </section>`;
}

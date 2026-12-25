(()=>{
const base=new URL('.',document.currentScript.src),get=k=>{try{return localStorage.getItem('uns_'+k)}catch{return null}},save=(k,v)=>{try{localStorage.setItem('uns_'+k,v)}catch{}};
const root=document.documentElement;
const pages=['home','settings','nurse','care'];
const names=['الرئيسية','إعداداتي','منطقة الكادر الصحي','منطقة الأهل','English','تقليل الحركة','ألوان الموقع'];
const labels=['Home','Settings','Healthcare team area','Parents area','العربية','Reduce motion','Site colours'];
const tones={sky:['#eee5fa','#594084','بنفسجي','Violet'],gar:['#d9efda','#3e634b','أخضر','Green'],sea:['#d8eef9','#245b80','أزرق','Blue'],cl:['#fae2ed','#913f69','وردي','Pink'],sun:['#ffe6bf','#884e17','ذهبي','Gold']};
const host=document.createElement('div'),bar=host.attachShadow({mode:'open'});
host.id='shared-nav';document.body.prepend(host);
const headerSpacing=document.createElement('style');
headerSpacing.textContent='body:has(>#shared-nav){padding-block-start:0}';
document.head.append(headerSpacing);
bar.innerHTML=`<style>
:host{display:block;margin:0 auto 14px;max-width:1640px;font:700 18px/1.4 Tajawal,Arial,sans-serif;color:var(--tone)}
*{box-sizing:border-box}header,nav,section,aside{display:flex;align-items:center;gap:6px;justify-content:center;flex-wrap:wrap}
header{background:#fffdf8;padding:10px 12px;border-bottom:1px solid #e4ddec;justify-content:space-between}
button,a{color:inherit;font:inherit;border-radius:10px;border:1px solid #dfdce3;background:white;padding:8px 11px;text-decoration:none;cursor:pointer;min-height:44px;display:inline-flex;align-items:center;justify-content:center;text-align:center}
a.brand{font-size:34px;background:none;border:none;line-height:1.5;padding:0 8px;gap:5px}i{font-size:22px;font-style:normal;color:#b78545}
section button{background:#faf7ef}button:hover,a:hover,[aria-pressed=true],[aria-expanded=true]{background:var(--tint);border-color:currentColor}
aside{width:100%}aside button{gap:6px}em{width:20px;height:20px;border-radius:6px}aside[hidden]{display:none}
@media(max-width:1150px){nav{order:2;width:100%}aside{order:3}button,a{font-size:16px}}
@media(max-width:620px){header{padding:7px 2px;gap:4px}nav,section{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}section{flex:1;grid-template-columns:repeat(3,1fr)}button,a{padding:4px 2px;font-size:14px;height:100%}a.brand{font-size:24px;padding:3px}i{font-size:15px}}
dialog{margin:12px;margin-inline-start:auto;border:0;border-radius:22px;background:#fffdf8;color:var(--tone);padding:20px;width:min(320px,92vw);box-shadow:0 12px 48px #30213d38}dialog::backdrop{background:#2d203956}dialog section{display:grid;grid-template-columns:1fr;gap:10px;margin:14px 0}dialog button,dialog a{font-size:19px;min-height:46px}#who,#team-entry{display:flex;width:100%;height:auto;margin-top:8px;text-align:start;justify-content:start;padding:10px 14px;background:var(--tint);border-color:var(--tone)}dialog{max-height:calc(100dvh - 24px);overflow:auto;width:min(355px,calc(100vw - 24px))}#drawer,#shut{width:48px;font-size:26px}</style><link rel="stylesheet" href="${new URL('shared-header.css?v=8',base)}"><header><a class="brand" href="${base.href}"><i>✦</i><span></span></a><nav></nav><button id="drawer" aria-haspopup="dialog"><svg width="27" height="24" viewBox="0 0 27 24" aria-hidden="true"><path d="M3 4H24M3 12H24M3 20H24" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button></header><dialog><button id="shut">×</button><a id="who" href="${base.href}#who"></a><a id="team-entry" href="${new URL('inbox.html',base)}">دخول فريق أُنس</a><section></section><aside hidden></aside></dialog>`;
const find=s=>bar.querySelector(s);
const controls=names.map((n,i)=>{let el=document.createElement(i<4?'a':'button');if(i<4)el.href=base.href+'#'+pages[i];find(i<4?'nav':'section').append(el);return el});
const palette=find('aside');
const panel=find('dialog');
find('#drawer').onclick=()=>panel.showModal();
find('#shut').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel && !panel.matches(':hover'))panel.close()};
function update(){
 const en=get('language')==='en',reduced=get('motion')==='1',key=get('theme')||'sky',tone=tones[key]||tones.sky;
 root.lang=en?'en':'ar';root.dir=en?'ltr':'rtl';root.style.setProperty('--tint',tone[0]);root.style.setProperty('--tone',tone[1]);root.classList.toggle('quiet-ui',reduced);
 find('#drawer').ariaLabel=en?'Menu':'القائمة';find('#shut').ariaLabel=en?'Close':'إغلاق';find('#who').textContent=en?'About us':'من نحن';find('#team-entry').textContent=en?'UNS team sign-in':'دخول فريق أُنس';
 find('.brand span').textContent=en?'UNS':'أُنس';
 controls.forEach((c,i)=>c.textContent=(en?labels:names)[i]);
 controls[5].setAttribute('aria-pressed',reduced);controls[6].setAttribute('aria-expanded',!palette.hidden);
 palette.replaceChildren();
 for(const [id,t] of Object.entries(tones)){
 const b=document.createElement('button');b.innerHTML='<em style="background:linear-gradient(135deg,'+t[0]+' 50%,'+t[1]+' 50%)"></em>'+t[en?3:2];b.setAttribute('aria-pressed',id===key);
 b.onclick=()=>{save('theme',id);palette.hidden=true;update();controls[6].focus()};palette.append(b)}
 document.querySelectorAll('[data-go-back]').forEach(b=>b.textContent=en?'← Back':'→ رجوع');
 document.dispatchEvent(new Event('uns-language'));
}
controls[4].onclick=()=>{save('language',root.lang==='en'?'ar':'en');update()};
controls[5].onclick=()=>{save('motion',get('motion')==='1'?'0':'1');update()};
controls[6].onclick=()=>{palette.hidden=!palette.hidden;controls[6].setAttribute('aria-expanded',!palette.hidden)};
document.addEventListener('keydown',e=>{if(!palette.hidden&&e.key==='Escape'){palette.hidden=true;update();controls[6].focus()}});
const labelsByText=new Map(Object.entries({
'الاسم':'Name','التعليق المناسب يُنشر فورًا. عند الشكّ، يبقى مخفيًا حتى يوافق عليه فريق أُنس. تجنّب الأرقام والتفاصيل الصحية ومعلومات التواصل. للملاحظات الخاصة، اختر البريد الخاص.':'Suitable posts appear immediately. Flagged posts stay hidden until approved. Avoid numbers, health details and contact information. Choose Private feedback for private messages.','الرسالة خاصة بفريق أُنس. تجنّب المعلومات الصحية وأكواد الدخول ومعلومات التواصل. للمساعدة الطبية، احكِ مع فريق الرعاية مباشرة.':'Only the UNS team can read this. Avoid health details, login codes and contact information. For medical help, contact your care team directly.','إذا كتبته سيظهر مع بطاقتك للعامة بعد مراجعتها. تجنّب الاسم الكامل ومعلومات التواصل.':'If entered, your name will be shown publicly on your card after review. Avoid full names and contact details.','يظهر الاسم لفريق أُنس فقط.':'Only the UNS team can see your name.','اكتب الاسم بحروف فقط.':'Enter a name using letters only.',

'دخول فريق أُنس إلى صندوق الرسائل':'Uns team sign-in','مساحة خاصة لفريق أُنس':'Private team space','صندوق بريد أُنس':'Uns inbox','البريد الإلكتروني':'Email','كلمة المرور':'Password','إظهار كلمة المرور':'Show password','إخفاء كلمة المرور':'Hide password','فتح صندوق الفريق':'Open team inbox','نسيت كلمة المرور؟':'Forgot your password?','تسجيل الخروج':'Sign out','استخدم البريد وكلمة المرور لحساب أُنس المعتمد للفريق. بعد أول دخول يمكنك تفعيل رمز من ٧ أرقام على جهازك الشخصي.':'Use the approved Uns team account. After signing in, you can set a seven-digit code on your personal device.','على جهاز مشترك، سجّل الخروج بعد الانتهاء.':'Sign out when using a shared device.',
'بريد المجتمع':'Community mail','البريد الخاص':'Private feedback','كلمات يراها الجميع':'Visible to everyone','لفريق أُنس فقط':'For the Uns team only','كلمة منك تفرّح غيرك':'Brighten someone’s day','اكتب بطريقتك أو اختر عبارات جاهزة، وأضف نجمة للبطاقات اللي حبيتها.':'Write your own note or use an Arabic template. Give a star to your favourite cards.','بكلماتي':'My own words','عبارات جاهزة':'Arabic templates','شو بتحب تحكي لمجتمع أُنس؟':'What would you like to share?','هكذا ستظهر بطاقتك':'Your card preview','كلماتك رح تظهر هون…':'Your words will appear here…','نشر للجميع':'Post publicly','بطاقات المجتمع':'Community cards','تحديث':'Refresh','بماذا تبدأ؟':'Opening line','اختر ختامًا لطيفًا':'Closing line','التعليق المناسب يُنشر فورًا. عند الشكّ، يبقى مخفيًا حتى يوافق عليه فريق أُنس. تجنّب الأسماء والأرقام والتفاصيل الصحية. للملاحظات الخاصة، اختر البريد الخاص.':'Suitable posts appear immediately. Flagged posts stay hidden until approved. Avoid names, numbers and medical details. Choose Private feedback for private messages.',
'كيف كانت تجربتك؟':'How was your experience?','حبيتها':'Loved it','منيحة':'Good','واجهت صعوبة':'Had trouble','نوع الرسالة':'Message type','اختياري':'Optional','عندي فكرة':'Idea','كلمة شكر':'Thanks','في مشكلة':'Issue','رسالتك لفريق أُنس':'Your message to the Uns team','الرسالة خاصة بفريق أُنس. تجنّب الأسماء والمعلومات الصحية وأكواد الدخول. للمساعدة الطبية، احكِ مع فريق الرعاية مباشرة.':'Only the Uns team can read this. Avoid names, health details and access codes. For medical help, contact your care team directly.','إرسال الرسالة ✦':'Send message ✦','وصلتنا رسالتك!':'Message received!','شكرًا لأنك ساعدتنا نطوّر أُنس.':'Thank you for helping us improve Uns.','رسالة أخرى':'Another message',
'البريد بانتظار أول كلمة لطيفة. ابدأ ببطاقتك!':'Send the first card!','تفعيل رمز من ٧ أرقام':'Set a seven-digit code','قفل الصندوق':'Lock inbox','الدخول بالحساب':'Use account','أدخل رمز الفريق من ٧ أرقام':'Enter the seven-digit team code','إلغاء الطلب':'Cancel request','سماح':'Allow','رفض':'Deny','غير المقروءة فقط':'Unread only','كل الأنواع':'All messages','الخاص فقط':'Private only','بانتظار موافقة الفريق':'Pending team review','الأفكار':'Ideas','المشكلات':'Issues','الشكر':'Thanks','تنزيل لـ Excel':'Download for Excel',
'أدلّة أُنس قبل التبسيط وبعده':'Uns video comparison','الطفل':'Child','الأهل':'Parents','التمريض':'Nursing','النسخة السابقة ·':'Original ·','الخرائط البصرية ·':'Visual maps ·','تشغيل معًا':'Play together','إيقاف مؤقّت':'Pause','من البداية':'Restart','شاركنا رأيك':'Share feedback','العودة إلى أُنس':'Home','التشغيل المشترك يبطّئ النسخة الأقصر حتى تنتهيا معًا.':'Playing together slows the shorter film so both end together.','المواضيع قد تختلف في ترتيبها. أوقف التشغيل المشترك لمشاهدة كل فيديو بسرعته الأصلية.':'Pause shared playback to watch each video at its original speed.'
}));
const originals=new WeakMap();
function translate(){
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
 const n=walker.currentNode;
 if(n.parentElement.closest('script,style,#preview,#board,#list,textarea,#first,#last'))continue;
 const original=originals.get(n);
 const source=original&&n.nodeValue===labelsByText.get(original)?original:n.nodeValue.trim();
 if(!labelsByText.has(source))continue;
 originals.set(n,source);
 const text=root.lang==='en'?labelsByText.get(source):source;
 if(n.nodeValue!==text)n.nodeValue=text
 }}
new MutationObserver(translate).observe(document.body,{childList:true,subtree:true});
document.addEventListener('uns-language',translate);
document.addEventListener('uns-set-language',e=>{if(['ar','en'].includes(e.detail)){save('language',e.detail);update()}});
addEventListener('pageshow',update);update();
})();

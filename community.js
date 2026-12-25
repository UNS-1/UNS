(()=>{
const A=["شكرًا لكل من ينشر الفرح","إلى كل طفل يقرأ رسالتي","إلى كل عائلة هنا","إلى فريق الرعاية الصحية","إلى فريق أُنس","أحببت عالم أُنس","أحببت سهولة التعبير عن مشاعري","استمتعت بالألعاب مع عائلتي","أحببت الرسم والتلوين","أحببت رفيقي في أُنس","أحببت بيت الشجرة","أحببت الفيديوهات","أحببت ألوان أُنس"],B=["أرسل لكم قلبًا مليئًا بالمحبّة","أتمنى لكم يومًا لطيفًا","شكرًا لأنكم هنا","أهديكم نجمة وابتسامة","كل خطوة صغيرة تستحق الفرح","صوتكم مهمّ","وجودكم يصنع فرقًا","أتمنى لكم وقتًا ممتعًا معًا","شكرًا على اهتمامكم","أتمنى لكم لحظة هدوء وفرح","أرسل لكم ابتسامة من قلبي","شكرًا على كل كلمة لطيفة","أتمنى أن تجدوا ما يريحكم اليوم","معكم تصير اللحظات الصعبة أخف"];
const ui=document.querySelector('main'),wall=$('wall'),board=$('board'),privateTab=$('private'),publicTab=$('public');
let visitor_id=crypto.randomUUID();
try{visitor_id=localStorage.getItem('unsStarVisitor')||visitor_id;localStorage.setItem('unsStarVisitor',visitor_id)}catch{}
const rpc=async(name,args)=>{const r=await fetch(UNS_MAIL_CONFIG.url+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:UNS_MAIL_CONFIG.key,'Content-Type':'application/json'},body:JSON.stringify(args),signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error();if(r.status!==204)return r.json()};
let custom=true,posting=false;
function preview(){
 const words=$('words').value.trim();
 $('meter').textContent=$('words').value.length+' / 160';
 $('preview').textContent=custom?(words||'كلماتك رح تظهر هون…'):$('first').value+'، '+$('last').value+'!';
 const name=$('public-name').value.trim();$('preview-name').textContent=name;$('preview-name').hidden=!name;
 $('post').disabled=posting||(custom&&!words);
 $('info').textContent='';
}
function switchMode(m){
 custom=m;$('own').hidden=!m;$('templates').hidden=m;
 $('write').setAttribute('aria-pressed',m);$('ready').setAttribute('aria-pressed',!m);
 preview()
}
$('words').oninput=preview;$('public-name').oninput=preview;$('write').onclick=()=>switchMode(true);$('ready').onclick=()=>switchMode(false);
for(const [id,list] of [['first',A],['last',B]]){for(const t of list)$(id).add(new Option(t,t));$(id).onchange=preview}preview();
const art=['buddy-art/star','feel-art/support-story','daily-art/puzzle','feel-art/reason-dream','wish-art/write','daily-art/planner'];
let version=0;
async function reload(){
 const v=++version;
 if(feedbackPreview){$('none').textContent='معاينة فقط — لا تعرض الرسائل الحقيقية.';return}
 try{const all=await rpc('uns_wall_named_reviewed',{visitor_id});if(version!==v)return;
 board.replaceChildren();$('none').textContent=all.length?'':'البريد بانتظار أول كلمة لطيفة. ابدأ ببطاقتك!';
 all.forEach((r,i)=>{
 const card=document.createElement('div');card.className='letter';
 card.innerHTML='<img alt=""><p></p><button type="button"></button>';
 card.querySelector('img').src=art[parseInt(r.letter_id[0],16)%art.length]+'.webp';
 card.querySelector('p').dir='auto';card.querySelector('p').textContent=r.body;if(r.sender_name){const author=document.createElement('small');author.className='feedback-author';author.textContent=r.sender_name;author.dir='auto';card.append(author)}
 if(r.reviewed_by){const label=document.createElement('small');label.textContent='تمت المراجعة من قبل '+r.reviewed_by;card.append(label)}
 const btn=card.querySelector('button');
 function star(){btn.setAttribute('aria-pressed',r.starred);btn.textContent=(r.starred?'★':'☆')+'  '+r.stars;btn.setAttribute('aria-label',(r.starred?'إزالة نجمتي':'أضف نجمة')+' · '+r.stars)}
 star();btn.onclick=async()=>{btn.disabled=true;try{await rpc('uns_star',{letter_id:r.letter_id,visitor_id,liked:!r.starred});r.starred=!r.starred;r.stars+=r.starred?1:-1;star()}catch{btn.textContent='أعد المحاولة'}finally{btn.disabled=false}};
 board.append(card)})}catch{$('none').textContent='تعذّر تحميل البطاقات. اضغط على تحديث.'}}
const reasons={
 length:'اكتب ثلاث حروف على الأقل، وبحد أقصى ١٦٠ حرفًا.',
 privacy:'احذف الأرقام والروابط ومعلومات التواصل قبل النشر.',
 language:'خلّينا نختار كلمات ألطف. عدّل التعليق وجرّب مرة ثانية.',
 chars:'استخدم حروفًا عربية أو إنجليزية ورموزًا بسيطة مثل ⭐.',
 duplicate:'هذه البطاقة نُشرت مؤخرًا. جرّب كلمات مختلفة.',
 slow:'وصلتنا بطاقات كثيرة. جرّب بعد دقيقة.'
};
$('post').onclick=async()=>{
 if(posting)return;
 const sender_name=feedbackName('public-name');
 if(sender_name===null){$('info').textContent='اكتب الاسم بحروف فقط.';return}
 if(feedbackPreview){$('info').textContent='معاينة فقط — لم تُنشر الرسالة أو الاسم.';return}
 posting=true;
 const controls=['write','ready','words','first','last','public-name','post'];
 controls.forEach(id=>$(id).disabled=true);
 $('info').textContent='لحظة، نفحص البطاقة…';
 try{
 const body=$('preview').textContent;
 const result=sender_name?await rpc(custom?'uns_write_named_letter':'uns_offer_named_thanks',{body,sender_name}):custom?await rpc('uns_write_letter',{body}):await rpc('uns_offer_thanks',{body,feeling:''});
 if(result==='pending'){$('words').value='';$('public-name').value='';preview();$('info').textContent='وصل تعليقك للمراجعة. لن يظهر للآخرين إلا بعد موافقة فريق أُنس.';return}
 if((custom||sender_name)&&result!=='ok'){$('info').textContent=reasons[result]||'تعذّر نشر النص. جرّب تعديله.';return}
 if(custom)$('words').value='';$('public-name').value='';
 preview();$('info').textContent='نُشرت بطاقتك في بريد المجتمع ✦';await reload()
 }catch{$('info').textContent='لم نتأكّد من النشر. حدّث البطاقات قبل إعادة المحاولة.'}
 finally{posting=false;controls.forEach(id=>$(id).disabled=false);$('post').disabled=custom&&!$('words').value.trim()}
};
$('reload').onclick=reload;
function show(){const priv=location.hash==='#private';ui.hidden=!priv;wall.hidden=priv;privateTab.setAttribute('aria-pressed',priv);publicTab.setAttribute('aria-pressed',!priv);if(!priv)reload()}
publicTab.onclick=()=>{history.replaceState(null,'','#community');show()};privateTab.onclick=()=>{history.replaceState(null,'','#private');show()};window.addEventListener('hashchange',show);show();
})();

// Preview only: no real patient data or network sync. Only the active demo file can read a projection.
const myBook=(()=>{
 const x=(a,b)=>studioWords(a,b);
 const topics=[
 ['people-art/color','هواياتي','My hobbies','شو بتحب تعمل بوقت فراغك؟','What do you like doing?', ['أرسم وألوّن','Draw and colour'],['أحلّ الألغاز','Solve puzzles'],['أسمع الموسيقى','Listen to music']],
 ['feel-art/reason-proud','شيء أتقنه','My talents','شو بتعمل وبتفتخر فيه؟','What makes you proud?', ['أخترع قصصًا','Making up stories'],['أساعد أصدقائي','Helping friends'],['أبني بالمكعّبات','Building with blocks']],
 ['happy-art/rocket','أحلامي','My dreams','شو بتحلم تصير أو تجرّب؟','What would you like to be or try?', ['أستكشف الفضاء','Explore space'],['أصير رسّامًا','Become an artist'],['أزور البحر','Visit the sea']],
 ['people-art/play','أصدقائي','My friends','شو بتحب تعمل مع أصحابك؟','What do you like doing with friends?', ['نلعب لعبة','Play a game'],['نتبادل الرسومات','Swap drawings'],['نحكي سوا','Chat together']],
 ['feel-art/support-teddy','ما يضحكني','My smiles','شو بيرسم بسمة على وجهك؟','What makes you smile?', ['نكتة لطيفة','A funny joke'],['حيواني المفضّل','My favourite animal'],['رسالة ممّن أحبّ','A note from someone I love']],
 ['feel-art/support-talk','قبل الفحص','Before an exam','كيف تحب يشرحوا لك الفحص؟','How would you like things explained?', ['اشرحوا لي كل خطوة','Explain each step'],['أروني بالرسم','Show me a picture'],['أعطوني وقتًا للأسئلة','Give me time for questions']],
 ['feel-art/support-fam','مين أحبّ يكون معي؟','Who I want nearby','مين بتحب يكون جنبك إذا أمكن؟','Who would you like nearby if possible?', ['أمّي','My mum'],['أبي','My dad'],['شخص أثق به','Someone I trust']],
 ['feel-art/support-quiet','راحتي في الغرفة','My surroundings','شو بيريّحك بالغرفة؟','What helps you feel comfortable?', ['أصوات هادئة','Quiet voices'],['إضاءة خفيفة','Soft light'],['عدد أقل من الزوّار','Fewer visitors']],
 ['feel-art/support-story','لما أخاف','When I feel scared','شو بتحب نعمل لما تخاف؟','What helps when you feel afraid?', ['احكوا لي قصّة','Tell me a story'],['اسمعوني قليلًا','Listen to me'],['خلّوا لعبتي معي','Keep my toy nearby']],
 ['feel-art/support-hug','مساحتي الخاصة','My personal space','شو بتحب نعرف قبل ما نلمسك؟','What should we know before touching you?', ['خبروني قبل ما تلمسوني','Tell me before touching me'],['اسألوني أولًا','Ask me first'],['أحبّ أن أمسك يد أهلي','I like holding a family member’s hand']],
 ['daily-art/move','على مهلي','At my pace','كيف بتخبرنا إنك بحاجة لوقت؟','How can we tell you need time?', ['أرفع يدي','I raise my hand'],['أطلب استراحة قصيرة','I ask for a short break'],['اسألوني إن كنت مستعدًا','Ask if I am ready']]
 ];
 const key=()=>deviceChildKey();
 const storageKey=owner=>'uns_book_v1:'+owner;
 function read(owner=key()){
  const saved=deviceRead(storageKey(owner)),entries={};
  topics.forEach((topic,i)=>{
   const r=saved?.[i];
   if(!r||typeof r.words!=='string')return;
   const words=r.words.trim().slice(0,120);
   if(!words&&(!Number.isInteger(r.choice)||r.choice<0||r.choice>=topic.length-5))return;
   entries[i]={words,choice:words?-1:r.choice,family:r.family===true,nurse:r.nurse===true};
  });
  return entries;
 }
 function write(owner,entries){
  try{
   if(Object.keys(entries).length)localStorage.setItem(storageKey(owner),JSON.stringify(entries));
   else localStorage.removeItem(storageKey(owner));
   return true;
  }catch{
   alert(x('تعذّر حفظ التغيير. تأكّد من السماح بالتخزين وتوفّر مساحة في المتصفّح.','Could not save this change. Check browser storage permissions and available space.'));
   return false;
  }
 }
 addEventListener('storage',e=>{
  if(e.key!==null&&e.key!==storageKey(key()))return;
  if(ST.view==='about'||(ST.view==='care'&&ST.ct==='about')||(ST.view==='nurse'&&ST.nurseDeskTab==='about')){
   document.querySelector('#bk-dialog')?.close();
   R();
  }
 });
 const title=i=>x(topics[i][1],topics[i][2]);
 const art=i=>`<img src="${topics[i][0]}.webp" alt="">`;
 const text=(i,r)=>r.words||x(...topics[i][5+r.choice]);
 const who=r=>r.family?(r.nurse?x('أهلي والتمريض','Family and nurses'):x('أهلي','Family')):r.nurse?x('التمريض','Nurses'):x('لي وحدي','Only me');
 const intro=()=>x('تعرّف عليّ','All about me');
 const heading=n=>n?x('كيف أرتاح؟','What helps me'):x('عالمي','My world');
 const icons=['kid-settings-art/profile','feel-art/support-hug','wish-art/write'];
 const icon=n=>`<img alt="" src="${icons[n]}.webp">`;
 const prompts=i=>x(topics[i][3],topics[i][4]);
 const notice=()=>x('يُحفظ دفترك في هذا المتصفّح على هذا الجهاز. من يفتح ملفّك هنا يستطيع قراءته، فلا تكتب معلومات حسّاسة.','Your book is saved in this browser on this device. Anyone opening your profile here can read it. Avoid sensitive information.');
 const page=()=>ST.bookPage||0;
 function turn(n){
  ST.bookPage=n;R();document.querySelector('#book-tab-'+n)?.focus({preventScroll:true});
 }
 function tiles(n){
  const entries=read();
  return topics.map((topic,i)=>{
   if((i<5)!==(n===0))return '';
   const r=entries[i];
   return `<button type="button" class="bk-tile" id="book-item-${i}" onclick="myBook.edit(${i})">
    ${art(i)}<span><strong>${title(i)}</strong>${r?`<bdi>${esc(text(i,r))}</bdi><small>${who(r)}</small>`:''}</span>
    <span aria-hidden="true">${r?'✎':'+'}</span></button>`;
  }).join('');
 }
 function list(rows,edit=false){
  return rows.map(([i,r])=>`<${edit?'button type="button" onclick="myBook.edit('+i+')"':'div'} class="bk-row">${art(i)}<span><small>${title(i)}</small><bdi>${esc(text(i,r))}</bdi></span>${edit?'✎':''}</${edit?'button':'div'}>`).join('');
 }
 function review(){
  const all=Object.entries(read()).map(([i,r])=>[+i,r]);
  return `<div class="bk-review">${['family','nurse','private'].map((role,j)=>{
   const visible=all.filter(([,r])=>role==='private'?!r.nurse&&!r.family:r[role]);
   return `<section><h2>${icon(j)}${[x('ما يراه أهلي','My family sees'),x('ما يراه التمريض','My nurses see'),x('لي وحدي','Only me')][j]}</h2>
    ${list(visible,true)||`<p>${x('لا شيء هنا بعد.','Nothing here yet.')}</p>`}</section>`;
  }).join('')}</div>`;
 }
 function view(){
  const n=page(),name=ST.nick?esc(ST.nick):x('صديقي','friend');
  return `<section class="bk" aria-labelledby="book-heading">
   <header class="bk-top">${siteBack("go('home')")}<h1 id="book-heading">${intro()}</h1></header>
   <nav class="bk-tabs">${[heading(0),heading(1),x('مَن يرى ماذا؟','Who sees what?')].map((t,j)=>`<button type="button" id="book-tab-${j}" aria-pressed="${n===j}" onclick="myBook.turn(${j})">${icon(j)}${t}</button>`).join('')}</nav>
   ${n===2?review():`<div class="bk-cover">
    <section class="bk-left"><div class="bk-picture"><img src="people-art/${n?'reading-letter':'living-room'}.webp" alt=""></div>
     <h2>${n?x('شو بيريّحك؟','What helps you feel safe?'):x('أهلًا يا ','Hello, ')+name+'!'}</h2>
     <p>${n?x('احكِ لنا كيف نساعدك. وإذا احتجت مساعدة الآن، نادِ الممرّضة أو شخصًا كبيرًا.','Tell us what helps. If you need help now, call a nurse or a grown-up.'):x('شو بتحب؟ وشو بتحلم تصير؟ اختار بطاقة واحكي بطريقتك.','What do you enjoy or dream of? Pick a card and tell it your way.')}</p>
     <div class="bk-note"><img src="feel-art/share-p.webp" alt="">${x('كل جواب إلك وحدك، إلا إذا اخترت تشاركه.','Each answer stays yours unless you share it.')}</div>
    </section>
    <section class="bk-right"><h2>${n?x('كيف أحبّ أن تعتنوا بي','How I like to be cared for'):x('أشياء تشبهني','Things that make me, me')}</h2>
     <div class="bk-tiles">${tiles(n)}</div>
     <button class="bk-next" onclick="myBook.turn(${n+1})">${n?x('راجع المشاركة','Check sharing'):x('كيف أرتاح؟','What helps me')} <span aria-hidden="true">${x('←','→')}</span></button>
    </section>
   </div>`}
   <p class="bk-foot">${notice()}</p></section>`;
 }
 function edit(i){
  if(ST.view!=='about'||!topics[i]||document.querySelector('#bk-dialog'))return;
  const owner=key(),r=read()[i];
  let choice=r?.choice??-1;
  const box=document.createElement('dialog');box.id='bk-dialog';box.className='bk';box.setAttribute('aria-labelledby','bk-question');
  box.innerHTML=`<form><div class="bk-top">${art(i)}<h2 id="bk-question">${prompts(i)}</h2><button type="button" data-close aria-label="${x('إغلاق','Close')}">×</button></div>
  <div class="bk-choices">${topics[i].slice(5).map((lab,j)=>`<button type="button" data-choice="${j}">${x(...lab)}</button>`).join('')}</div>
  <label for="bk-words">${x('أو اكتب بطريقتك','Or use your own words')}</label>
  <textarea id="bk-words" rows="2" dir="auto" maxlength="120">${esc(r?.words||'')}</textarea>
  <fieldset><legend>${x('مين يشوف هالجواب؟','Who can see this answer?')}</legend>
  ${['family','nurse'].map((a,j)=>`<label><input type="checkbox" name="${a}" ${r?.[a]?'checked':''}>${j?x('التمريض','Nurses'):x('أهلي','My family')}</label>`).join('')}
  </fieldset>
  <p role="status"></p><div class="bk-buttons"><button type="submit" class="bk-next"></button>
  ${r?`<button type="button" data-delete>${x('حذف الجواب','Delete answer')}</button>`:''}</div>
  <small>${notice()}</small></form>`;
  document.body.append(box);
  const f=box.querySelector('form'),words=f.querySelector('textarea'),save=f.querySelector('[type=submit]');
  const data=()=>({choice,words:words.value.trim(),family:f.elements.family.checked,nurse:f.elements.nurse.checked});
  function update(){
   const d=data();
   f.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.choice)===choice));
   save.disabled=!d.words&&choice<0;
   save.textContent=d.family||d.nurse?x('احفظ وشارك','Save and share'):x('احفظ لي وحدي','Save privately');
   f.querySelector('[role=status]').textContent=x('بعد الحفظ • ','After saving • ')+who(d);
  }
  function commit(value){
   if(owner!==key()||ST.view!=='about'){box.close();return}
   const entries=read();
   if(value)entries[i]=value;else delete entries[i];
   if(!write(owner,entries))return;
   box.close();R();
   document.getElementById('book-item-'+i)?.focus({preventScroll:true});
  }
  f.onsubmit=e=>{e.preventDefault();if(!save.disabled)commit(data())};
  f.oninput=e=>{if(e.target===words)choice=-1;update()};
  f.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{choice=Number(b.dataset.choice);words.value='';update()});
  f.querySelector('[data-close]').onclick=()=>box.close();
  const del=f.querySelector('[data-delete]');
  if(del)del.onclick=()=>{if(confirm(x('حذف هذا الجواب من الدفتر ومن المشاركة؟','Remove this answer from the book and stop sharing it?')))commit(null)};
  box.onclose=()=>box.remove();
  update();box.showModal();
 }
 function shared(patient,role){
  const family=role==='family';
  const valid=patient?.live&&(family?ST.view==='care'&&patient===linkedFamilyPatient()&&ST.bookFamilyKey===key():role==='nurse'&&ST.view==='nurse'&&ST.nok&&ptCur()===patient);
  const rows=valid?Object.entries(read()).filter(([,r])=>r[role]).map(([i,r])=>[+i,r]):[];
  const message=family?x('بكلمات طفلي','In my child’s words'):x('بكلمات الطفل','In the child’s words');
  const care=rows.find(([i])=>i>=5);
  const prompt=care?(family?x('شو بتحب أعمل عشان ترتاح أكثر اليوم؟','What can I do to help you feel comfortable today?'):x('قبل ما نبدأ، هل لسه هالطريقة بتريحك؟','Before we begin, does this still feel right for you?')):(family?x('شو بتحب نعمل سوا اليوم؟','What would you like to do together today?'):x('شو بتحب تحكي لي عن هالشي؟','What would you like to tell me about this?'));
  return `<section class="bk-adult">
   <div class="bk-adult-banner"><img src="people-art/${family?'living-room':'reading-letter'}.webp" alt=""><div><h2>${message}</h2>
   <p>${rows.length?x('هذه اختيارات الطفل الآن. اسألوه إن كانت لا تزال تناسبه.','These are the child’s current choices. Ask if they still feel right.'):x('لا توجد إجابات مشارَكة معك حاليًا.','No answers shared with you yet.')}</p></div></div>
   ${rows.length?`<div class="bk-spread">${[0,1].map(n=>{const part=rows.filter(([i])=>(i<5)===(n===0));return part.length?`<section><h3>${heading(n)}</h3>${list(part)}</section>`:''}).join('')}</div>
   <div class="bk-note"><img src="daily-art/talk.webp" alt=""><div><strong>${x('سؤال لبدء الحديث','A conversation starter')}</strong><p>${prompt}</p></div></div>`:''}
   </section>`;
 }
 function unlink(patient){
  if(!patient.live)return true;
  const owner=ST.bookFamilyKey||key(),entries=read(owner);
  for(const r of Object.values(entries))r.family=false;
  if(!write(owner,entries))return false;
  ST.bookFamilyKey=null;
  return true;
 }
 return {view,turn,edit,shared,unlink,intro};
})();

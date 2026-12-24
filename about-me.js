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
 const icons=['kid-settings-art/profile','feel-art/support-hug','wish-art/write','daily-art/book'];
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
 // Journal pages never enter the profile answer store or sharing views.
 const papers=[
  ['#ffebf0','وردي','Pink'],['#e8f5ff','سماوي','Sky blue'],['#e4f8ef','نعناعي','Mint'],
  ['#f0ebff','بنفسجي','Lilac'],['#fff4cd','أصفر','Yellow']
 ];
 const ideas=()=>[x('اليوم صار معي…','Today I…'),x('بكرا حابّ…','Tomorrow I’d like to…'),x('بحبّ…','I love…')];
 const journalKey=()=> 'uns_journal_v1:'+key();
 const journalState=new Map();
 function notebook(){
  const id=journalKey();
  if(!journalState.has(id)){
   const raw=deviceRead(id);
   const pages=Array.isArray(raw)?raw.filter(p=>p&&typeof p.title==='string'&&typeof p.body==='string'&&Number.isInteger(p.color)&&papers[p.color]&&Number.isFinite(p.date)):[];
   journalState.set(id,{pages,selected:pages[0]||null,color:2,failed:false});
  }
  return journalState.get(id);
 }
 const dateText=p=>new Date(p.date).toLocaleDateString(ST.lang==='ar'?'ar-JO':'en-GB',{year:'numeric',month:'short',day:'numeric'});
 const pageName=p=>(p.title.trim()||p.body.trim().split('\n')[0]||x('بلا عنوان','Untitled')).slice(0,34);
 function pageList(book){
  return book.pages.map((p,i)=>{
   const title=pageName(p),label=esc(x('حذف صفحة «'+title+'»','Delete page “'+title+'”'));
   return `<div class="bk-entry"><button type="button" onclick="myBook.openPage(${i})" aria-current="${p===book.selected}" style="border-inline-start:8px solid ${papers[p.color][0]}"><bdi>${esc(title)}</bdi><small>${dateText(p)}</small></button>
   <button type="button" class="bk-trash" title="${label}" aria-label="${label}" onclick="myBook.removePage(${i})">
    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M9 6V3h6v3M5 6l1 14q0 1 2 1h8q2 0 2-1l1-14M10 10v7m4-7v7"/></svg>
   </button></div>`;
  }).join('');
 }
 function status(book){
  return book.failed?x('تعذّر الحفظ. انسخ كلماتك قبل إغلاق الصفحة.','Could not save. Copy your words before closing.'):book.selected?x('✓ محفوظ على هذا الجهاز','✓ Saved on this device'):x('تُحفظ الصفحة تلقائيًا عندما تكتب.','Your page saves as you write.');
 }
 function journal(){
  const book=notebook(),p=book.selected,color=p?.color??book.color;
  return `<div class="bk-journal bk-cover">
   <section class="bk-pages"><div class="bk-picture"><img src="daily-art/planner.webp" alt=""></div><h2>${x('صفحاتي','My pages')}</h2>
   <button class="bk-plus" type="button" onclick="myBook.openPage(-1)">＋ ${x('صفحة جديدة','New page')}</button>
   <nav id="bk-list" aria-label="${x('صفحاتي المحفوظة','Saved pages')}">${pageList(book)}</nav></section>
   <section class="bk-paper" style="--paper:${papers[color][0]}">
   <div class="bk-palette" role="group" aria-label="${x('لون الورقة','Paper colour')}"><strong>${x('لون ورقتي','Paper colour')}</strong>
   ${papers.map(([shade,ar,en],i)=>`<button type="button" style="background:${shade}" aria-label="${x(ar,en)}" title="${x(ar,en)}" aria-pressed="${i===color}" onclick="myBook.paint(${i})"></button>`).join('')}</div>
   <input id="bk-title" dir="auto" maxlength="100" autocomplete="off" aria-label="${x('عنوان الصفحة','Page title')}" placeholder="${x('عنوان الصفحة (اختياري)','Page title (optional)')}" value="${esc(p?.title||'')}" oninput="myBook.savePage()">
   <div class="bk-muse">${ideas().map((t,i)=>`<button type="button" onclick="myBook.startLine(${i})">${t}</button>`).join('')}</div>
   <textarea id="bk-words" dir="auto" autocomplete="off" aria-label="${x('كتابتي','My writing')}" placeholder="${x('اكتب أي شيء يخطر ببالك…','Write whatever is on your mind…')}" oninput="myBook.savePage()">${p?'&#10;'+esc(p.body):''}</textarea>
   <div class="bk-actions"><output id="bk-saved">${status(book)}</output>
   <button type="button" id="bk-delete" ${p?'':'hidden'} onclick="myBook.removePage()">${x('حذف الصفحة','Delete page')}</button></div>
   <p>${x('هذه الصفحات لا تظهر في لوحة الأهل أو الكادر الصحي.','These pages do not appear in the family or healthcare dashboards.')}</p>
   </section></div>`;
 }
 function openPage(i){
  const book=notebook();
  book.selected=book.pages[i]||null;
  book.color=book.selected?.color??(book.pages.length+2)%papers.length;
  R();document.getElementById('bk-words')?.focus({preventScroll:true});
 }
 function savePage(){
  const book=notebook(),title=document.getElementById('bk-title').value,body=document.getElementById('bk-words').value;
  if(!book.selected){
   if(!title.trim()&&!body.trim())return;
   book.selected={date:Date.now(),color:book.color};
   book.pages.unshift(book.selected);
  }
  Object.assign(book.selected,{title,body});
  try{localStorage.setItem(journalKey(),JSON.stringify(book.pages));book.failed=false}catch{book.failed=true}
  const out=document.getElementById('bk-saved');
  if(out.textContent!==status(book))out.textContent=status(book);
  document.getElementById('bk-delete').hidden=false;
  const list=document.getElementById('bk-list'),markup=pageList(book);
  if(list.dataset.last!==markup){list.innerHTML=markup;list.dataset.last=markup}
 }
 function paint(i){
  const book=notebook();book.color=i;
  document.querySelector('.bk-paper').style.setProperty('--paper',papers[i][0]);
  document.querySelectorAll('.bk-palette button').forEach((btn,j)=>btn.setAttribute('aria-pressed',String(j===i)));
  if(book.selected){book.selected.color=i;savePage()}
 }
 function startLine(i){
  const field=document.getElementById('bk-words');
  field.value+=(field.value&&!field.value.endsWith('\n')?'\n':'')+ideas()[i].replace('…',' ');
  field.focus();field.setSelectionRange(field.value.length,field.value.length);field.scrollTop=field.scrollHeight;savePage();
 }
 function removePage(i){
  const book=notebook(),target=i===undefined?book.selected:book.pages[i];
  if(!target)return;
  const title=pageName(target);
  const box=document.createElement('dialog');
  box.id='bk-dialog';box.className='bk';box.setAttribute('aria-labelledby','bk-question');
  box.innerHTML=`<form method="dialog"><h2 id="bk-question">${x('حذف صفحة «','Delete “')}<bdi>${esc(title)}</bdi>${x('»؟','”?')}</h2>
    <p>${x('بعد الحذف ما رح تقدر ترجعها.','You can’t restore this page after deleting it.')}</p>
    <div class="bk-buttons"><button value="cancel" autofocus>${x('إلغاء','Cancel')}</button>
    <button value="delete" class="bk-confirm">${x('نعم، احذف الصفحة','Yes, delete page')}</button></div></form>`;
  const owner=journalKey();
  document.querySelector('.bk-journal').append(box);
  box.onclose=()=>{
   const valid=box.isConnected&&box.returnValue==='delete'&&owner===journalKey()&&book===notebook()&&book.pages.includes(target);
   box.remove();
   if(valid)deleteConfirmed(book,target);
  };
  box.showModal();
 }
 function deleteConfirmed(book,target){
  const rest=book.pages.filter(p=>p!==target);
  try{
   if(rest.length)localStorage.setItem(journalKey(),JSON.stringify(rest));else localStorage.removeItem(journalKey());
  }catch{alert(x('تعذّر حذف الصفحة.','Could not delete this page.'));return}
  book.pages=rest;book.failed=false;
  if(target===book.selected)openPage(0);else R();
 }
 addEventListener('storage',e=>{
  if(e.key!==null&&e.key!==journalKey())return;
  journalState.delete(journalKey());
  if(ST.view==='about'&&page()===3)R();
 });
 function view(){
  const n=page(),name=ST.nick?esc(ST.nick):x('صديقي','friend');
  return `<section class="bk" aria-labelledby="book-heading">
   <header class="bk-top">${siteBack("go('home')")}<h1 id="book-heading">${intro()}</h1></header>
   <nav class="bk-tabs">${[[0,heading(0)],[1,heading(1)],[3,x('يومياتي','My diary')],[2,x('مَن يرى ماذا؟','Who sees what?')]].map(([j,t])=>`<button type="button" id="book-tab-${j}" aria-pressed="${n===j}" onclick="myBook.turn(${j})">${icon(j)}${t}</button>`).join('')}</nav>
   ${n===3?journal():n===2?review():`<div class="bk-cover">
    <section class="bk-left"><div class="bk-picture"><img src="people-art/${n?'reading-letter':'living-room'}.webp" alt=""></div>
     <h2>${n?x('شو بيريّحك؟','What helps you feel safe?'):x('أهلًا يا ','Hello, ')+name+'!'}</h2>
     <p>${n?x('احكِ لنا كيف نساعدك. وإذا احتجت مساعدة الآن، نادِ الممرّضة أو شخصًا كبيرًا.','Tell us what helps. If you need help now, call a nurse or a grown-up.'):x('شو بتحب؟ وشو بتحلم تصير؟ اختار بطاقة واحكي بطريقتك.','What do you enjoy or dream of? Pick a card and tell it your way.')}</p>
     <div class="bk-note"><img src="feel-art/share-p.webp" alt="">${x('كل جواب إلك وحدك، إلا إذا اخترت تشاركه.','Each answer stays yours unless you share it.')}</div>
    </section>
    <section class="bk-right"><h2>${n?x('كيف أحبّ أن تعتنوا بي','How I like to be cared for'):x('أشياء تشبهني','Things that make me, me')}</h2>
     <div class="bk-tiles">${tiles(n)}</div>
     <button class="bk-next" onclick="myBook.turn(${n?3:1})">${n?x('يومياتي','My diary'):x('كيف أرتاح؟','What helps me')} <span aria-hidden="true">${x('←','→')}</span></button>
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
 return {view,turn,edit,shared,unlink,intro,openPage,savePage,paint,startLine,removePage};
})();

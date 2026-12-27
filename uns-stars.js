function setupUnsStars(){
 const head=document.getElementById('site-header'),btn=document.createElement('button'),panel=document.createElement('dialog');
 btn.id='unsMenu';btn.type='button';btn.innerHTML='<svg width="27" height="24" viewBox="0 0 27 24" aria-hidden="true"><path d="M3 4H24M3 12H24M3 20H24" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
 btn.setAttribute('aria-haspopup','dialog');panel.id='unsSide';panel.className='uns-menu-panel';panel.style.setProperty('--menu-accent','var(--world-ink,var(--garden-accent))');panel.style.setProperty('--menu-wash','var(--world-light,var(--garden-wash))');panel.style.setProperty('--menu-ink','#292442');head.append(btn);document.body.append(panel);
 function fill(){
 const w=studioWords;
 const previewTeam=window.UNS_CONFIG?.url==='https://uns-preview.invalid'&&(/\.chatgpt\.site$/.test(location.hostname)||['localhost','127.0.0.1'].includes(location.hostname));
 panel.dir=ST.lang==='ar'?'rtl':'ltr';btn.setAttribute('aria-label',w('القائمة','Menu'));panel.setAttribute('aria-label',btn.getAttribute('aria-label'));
 panel.innerHTML=`<div class="us-line"><strong>✦ ${w('أُنس','UNS')}</strong><button aria-label="${w('إغلاق','Close')}" data-do="close">×</button></div>
 <div class="us-menu-rows"><a class="uns-menu-link" href="#who" data-do="who">${w('من نحن','About us')}</a>
 <a class="uns-menu-link" href="${previewTeam?'inbox.html?previewAnalytics=1':'inbox.html'}">${w('دخول فريق أُنس','UNS team sign-in')}</a>
 <button data-do="lang">${t('lang')}</button><button data-do="motion" aria-pressed="${!!ST.rm}">${t('rm')} <span>${ST.rm?'✓':''}</span></button></div>
 <div class="us-visit-card"><div><span>${w('عدد الزيارات','Website visits')}</span><small data-visit-note>${w('منذ تفعيل العدّاد','Since counting began')}</small></div><strong data-visit-total aria-live="polite">—</strong></div>
 <h3>${w('ألوان الموقع','Site colours')}</h3><div class="us-swatches">${TH.map(([k,,c])=>`<button data-do="${k}" title="${t('th_'+k)}" aria-label="${t('th_'+k)}" aria-pressed="${k===ST.theme}" style="background:linear-gradient(135deg,${c[0]} 50%,${c[1]} 50%)">${k===ST.theme?'✓':''}</button>`).join('')}</div>
 `;
 updateVisit();
 }
 function updateVisit(){
  const value=window.UNSVisits?.current(),total=panel.querySelector('[data-visit-total]'),note=panel.querySelector('[data-visit-note]');
  if(!total||!note)return;
  total.textContent=Number.isSafeInteger(value?.total)?new Intl.NumberFormat(ST.lang==='ar'?'ar-JO':'en').format(value.total):'—';
  note.textContent=value?.demo?studioWords('رقم توضيحي للمعاينة','Illustrative preview value'):studioWords('منذ تفعيل العدّاد','Since counting began');
 }
 fill();btn.onclick=()=>{fill();panel.showModal();window.UNSVisits?.refresh()};
 addEventListener('uns-visit-total',updateVisit);
 setInterval(()=>{if(panel.open&&!document.hidden)window.UNSVisits?.refresh()},15000);

 panel.onclick=e=>{
 const a=e.target.closest('[data-do]')?.dataset.do;
 if(!a){if(e.target===panel&&!panel.matches(':hover'))panel.close();return}
 if(a==='close'||a==='who'){panel.close();if(a==='who'){e.preventDefault();go('who')}return}
 if(a==='lang')L();else if(a==='motion')RM();else setTh(a);
 fill();panel.querySelector('[data-do="'+a+'"]').focus();
 };
 addEventListener('hashchange',()=>panel.close());
 V.jar=starRoom;V.who=unsAboutView;
}
const starNotes=`كل مشاعرك إلها مكان، حتى لو اجتمعت بنفس اللحظة.|All your feelings belong, even when they come together.
تقدر تقول «بدي أرتاح شوي» حتى بنصّ اللعبة.|You can ask for a rest, even in the middle of a game.
لو شعورك إله لون، شو بتختار؟ جرّب ترسمه.|If your feeling had a colour, what would it be? Try drawing it.
ممكن تقول للممرّض «احكي لي شو رح يصير قبل ما نبدأ».|You can ask your nurse to explain what will happen before you start.
ضحكتك حلوة، وقيمتك هي نفسها حتى لو ما ضحكت اليوم.|Your smile is lovely. You matter just as much on days you do not smile.
مين بتحب يقعد جنبك؟ احكيله، حتى لو بدك تقعدوا بصمت.|Who would you like beside you? You can sit quietly together.
إذا الكلام صعب، جرّب تشير لصورة في «مشاعري».|When words are hard, point to a picture in My feelings.
بشو بتحب ينادوك؟ علّم رفيقك اسمك المفضّل.|What do you like to be called? Teach a friend your favourite name.
اختار أغنية بتحبها واطلب من شخص قريب يدندنها معك.|Pick a song and ask someone close to hum it with you.
حتى أبطال الحكايات بطلبوا مساعدة. تقدر تطلبها كمان.|Even storybook heroes ask for help. You can too.
لو عندك غيمة صغيرة، شو بتحب تخبّي فيها من أحلامك؟|If you had a little cloud, which dream would you tuck inside it?
حلو إنك تعرف شو ما بتحب. فيك تقول «مش هلّأ».|Knowing what you dislike matters. You can say “not right now”.
إذا اشتقت لحدا، ابعت له رسمة صغيرة مع شخص تثق فيه.|If you miss someone, send a drawing with a trusted adult.
تقدر تسأل نفس السؤال مرّة ثانية. من حقك تفهم.|It is okay to ask again. You deserve to understand.
اليوم إلك تختار حكاية. تحب بطلها يطير أو يختفي؟|Pick a story today. Would its hero fly or turn invisible?
إنت أدرى بشعور جسمك. إذا في وجع، احكي للي معك فورًا.|You know how your body feels. Tell a grown-up right away if something hurts.
مش لازم تلاقي اسم لشعورك. «مش عارف» جواب مقبول.|You do not have to name a feeling. “I don’t know” is okay.
لو بتحب، اختار لعبة يلعبها معك واحد من أهلك.|If you want, choose a game to play with someone in your family.
خوفك ما بيلغي شجاعتك. ممكن تحس بالاثنين سوا.|You can feel scared and brave at the same time.
شو ألطف صوت سمعته اليوم؟ ممكن يكون صوت شخص بتحبه.|What gentle sound did you hear today? Maybe a voice you love.
فيك تطلب من اللي معك يكتب لك كلمة تحب تتذكرها.|Ask someone to write a word you would like to remember.
إذا تعبت، خذ استراحة. نجومك بتستنّاك.|If you feel tired, rest. Your stars can wait.
لو نجمتك بتحكي، شو بتحب تسألك عن يومك؟|If your star could talk, what would you want it to ask about your day?
فيك تختار بين حضن أو تلويحة أو بس ابتسامة.|You can choose a hug, a wave, or just a smile.
إنت أكثر من مرضك. شو هواية بتحب تحكي عنها؟|You are more than your illness. What hobby do you like talking about?
إذا الصوت عالي، احكي للي جنبك إنك بتحب الهدوء.|If it is noisy, tell someone you would like some quiet.
جرّب اخترع اسم مضحك لنجمتك وخلي حدّا يخمّنه.|Give your star a silly name and let someone guess it.
تقدر تغيّر رأيك حتى لو اخترت قبل شوي.|It is okay to change your mind, even if you just chose.
شو إشي صغير ممكن يخلّي هاللحظة أريح؟ اطلبه لو بتحب.|What small thing could make this moment easier? Ask for it if you like.
وجودك مهم، حتى بالأيام اللي ما عندك فيها طاقة تعمل إشي.|You matter, even on days when you have no energy to do anything.
إذا بدك تبكي، عادي. ممكن تطلب من حدا يضلّ معك.|It is okay to cry. You can ask someone to stay.
اختار صورة بتحبها واحكِ شو قصتها للي جنبك.|Choose a picture you like and tell someone its story.
لو يومك كتاب، شو عنوان الصفحة اللي إنت فيها؟|If your day were a book, what would you call this page?
تقدر تقول «بدي حدا يسمعني بس، بدون نصائح».|You can say “Please just listen. I don’t need advice right now.”
مش لازم تضحّك الكل. خلي حدا يحكيلك نكتة لو بتحب.|You do not have to entertain anyone. Ask for a joke if you like.
شو بتحب يظلّ قريب منك؟ كتاب، لعبة، أو صورة؟|What would you like near you? A book, a toy, or a picture?
لو مو قادر تحكي، اتفق مع أهلك على إشارة معناها «احتاجك».|Choose a sign with your family that means “I need you” when words are hard.
تقدر تسأل الممرضة «شو اسم هالجهاز وشو بيعمل؟».|You can ask your nurse what a machine is called and what it does.
اختار لونين وارسم فيهم مكان بتحب تزوره بخيالك.|Pick two colours and draw somewhere to visit in your imagination.
إذا زعلت من شي، زعلك مهم ومن حقك تحكي عنه.|If something upsets you, your feelings matter. You can talk about it.
لو إلك كوكب صغير، مين أول واحد بتدعوه يزورك؟|If you had a tiny planet, who would you invite to visit first?
فيك تطلب من حدا يقرأ لك صفحة، وإنت اختار النهاية.|Ask someone to read you a page. You get to pick the ending.
لما تشتاق للبيت، احكي لحدا عن زاويتك المفضّلة فيه.|When you miss home, tell someone about your favourite corner there.
ما في طريقة وحدة صح للرسم. حتى خط صغير بيحكي حكاية.|There is no single right way to draw. Even one line can tell a story.
لو عندك سؤال ومش وقته، خليه مع شخص كبير يذكّرك فيه.|A grown-up can help you remember a question for later.
إذا إشي بخوّفك، قول للفريق «خلّينا نفهمه سوا».|If something scares you, ask the team to explain it together.
خلّي حدا يوصف لك رسمة وإنت خَمّن شو هي.|Ask someone to describe a picture and guess what it is.
حتى لو تغيّرت خطط اليوم، فيك تختار كيف تقضي استراحتك.|Even if plans change, you can choose how to spend your break.
تقدر تقول «بحبك» برسمة أو كلمة أو غمزة.|You can say “I love you” with a picture, a word, or a wink.
شو بتحب يعرف عنك صديق جديد؟ شارك بس اللي بيريحك.|What would you tell a new friend? Share only what feels comfortable.
إنت مش السبب بمرضك، ومش مطلوب منك تصلّح كل شي.|Your illness is not your fault. You do not have to fix everything.
إذا بدك خصوصية، اطلب من شخص كبير يساعدك تلاقيها.|If you need privacy, ask a grown-up to help you find it.
تخيّل لنجمتك جيب صغير. شو بتحط فيه؟|Imagine your star has a tiny pocket. What goes inside?
ممكن تفرح بشي صغير حتى لو يومك كان صعب.|You can enjoy a little moment even on a hard day.
إذا بدّك تشارك بلعبة وإنت تعبان، فيك تكون الحكم.|If you want to play but feel tired, you could be the referee.
احكي لحدا عن شيء بتعرف تعمله وعلّمه خطوة منه.|Tell someone about something you can do and teach them one step.
ممكن تحب حدا وتزعل منه بنفس الوقت. هاد طبيعي.|You can love someone and feel upset with them too. That is normal.
فيك تطلب شرح بكلمات أسهل أو برسمة صغيرة.|You can ask for simpler words or a little drawing.
جرّب تختار مع أهلك كلمة سرّ مضحكة معناها «وقت الحكاية».|Choose a funny family code word that means “story time”.
حتى لو خلصت النجوم، في ناس بتقدر تسمعك. احكي لشخص بتثق فيه.|Even when the stars run out, you can talk to someone you trust.
كل شعور تشعر به مهم، حتى الصعب منها.|Every feeling you have matters, even the difficult ones.
لا بأس أن تبكي. يمكنك أن تطلب من شخص تثق به أن يبقى قربك.|It is okay to cry. You can ask someone you trust to stay beside you.
يمكنك أن تشعر بالسعادة والحزن في نفس الوقت، وهذا طبيعي.|You can feel happy and sad at the same time, and that is normal.
أنت تعرف مشاعرك أفضل من أي شخص آخر.|You know your feelings better than anyone else.
ليس عيبًا أن تطلب المساعدة عندما تشعر بالضيق.|It is not shameful to ask for help when you feel upset.
مشاعرك تستحق أن تُسمع، وأنت تستحق أن تُفهم.|Your feelings deserve to be heard, and you deserve to be understood.
أحيانًا نحتاج أن نرتاح قبل أن نكمل، وهذا ذكي.|Sometimes we need to rest before we continue, and that is smart.
التعبير عن مشاعرك هو نوع من الشجاعة.|Expressing your feelings is a kind of courage.
أنت تستحق أن تشعر بالأمان والطمأنينة.|You deserve to feel safe and peaceful.
مشاعرك ليست عبئًا، بل جزء منك، وأنت رائع كما أنت.|Your feelings are not a burden; they are part of you, and you are wonderful as you are.
أنت محبوب، وأنت مهم، وأنت تستحق الحب.|You are loved, you matter, and you deserve love.
هناك أشخاص يهتمون بك ويحبونك كما أنت.|There are people who care about you and love you as you are.
أنت تستحق أن تكون محاطًا بمن يحبونك.|You deserve to be surrounded by people who love you.
أنت تستحق أن تشعر بالدفء والحنان.|You deserve to feel warmth and tenderness.
أنت جزء مهم من عائلتك، ومن قصتهم.|You are an important part of your family and their story.
أنت تستحق أن تُسمع، وأن تُفهم، وأن تُحَب.|You deserve to be heard, understood, and loved.
أنت محبوب كما أنت، بكل ما فيك.|You are loved as you are, with everything in you.
من حقك أن ترتاح، أنت تستحق الراحة.|You have the right to rest; you deserve rest.
أنت تستحق أن تكون لطيفًا مع نفسك.|You deserve to be kind to yourself.
الراحة ليست كسلًا، بل جزء من القوة.|Rest is not laziness; it is part of strength.
أنت تستحق أن تشعر بالراحة في جسمك وقلبك.|You deserve to feel comfortable in your body and heart.
عندما تشعر بالتعب، تذكّر أن الراحة جزء من رحلتك.|When you feel tired, remember rest is part of your journey.
اللطف مع نفسك هو أجمل هدية تقدمها لنفسك.|Kindness to yourself is the most beautiful gift you can give yourself.
أنت تستحق أن تكون في مكان هادئ ومريح.|You deserve to be in a calm and comfortable place.
خذ وقتك، لا بأس أن تتقدم بخطوات صغيرة.|Take your time; it is okay to move in small steps.
أنت تستحق أن تستمتع بالأشياء الصغيرة الجميلة.|You deserve to enjoy small beautiful things.
اسمح لنفسك أن تكون سعيدًا، ولو للحظة.|Allow yourself to be happy, even for a moment.
كل يوم هو فرصة جديدة لتكون لطيفًا مع نفسك.|Every day is a new chance to be kind to yourself.
أنت رائع، وأنت تستحق كل شيء جميل.|You are wonderful, and you deserve everything beautiful.
أنت لست بحاجة أن تكون مثاليًا، فقط أن تكون نفسك.|You do not need to be perfect; you only need to be yourself.`.split('\n').map(s=>s.split('|'));
const jarMemory=new Map();
function jarBatch(exclude=[]){
 const pool=starNotes.map((_,i)=>i).filter(i=>!exclude.includes(i));
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 return pool.slice(0,30);
}
function jarNext(s,now){
 s.history=[...new Set([...(s.history||[]),...s.picked])];
 s.batch=jarBatch(s.batch||s.picked);s.picked=[];s.round++;s.lastFill=now;
}
function jarData(){
 const key='uns.starJar.1.'+psKey(),now=Date.now(),period=15*86400000;
 let s=jarMemory.get(key);
 try{s=JSON.parse(localStorage.getItem(key))||s}catch{}
 if(!s||!Number.isFinite(s.start)||!Array.isArray(s.picked))s={start:now,picked:[],round:0,seed:Math.floor(Math.random()*30)};
 if(!s.lastFill)s.lastFill=s.start+s.round*30*86400000;
 if(!s.batch)s.batch=[...s.picked,...jarBatch(s.picked)].slice(0,30);
 if(now-s.lastFill>=period)jarNext(s,now);
 function save(){jarMemory.set(key,s);try{localStorage.setItem(key,JSON.stringify(s));return true}catch{return false}}
 const persistent=save();
 return {s,save,persistent,days:Math.max(1,Math.ceil((s.lastFill+period-now)/86400000))}
}
function refillStarJar(){
 const {s,save}=jarData();jarNext(s,Date.now());save();R();document.getElementById('jarRefill')?.focus({preventScroll:true});
}
function starRoom(){
 const {s,days,persistent}=jarData(),w=studioWords,left=30-s.picked.length;
 const note=i=>w(...starNotes[i]);
 const star=i=>`<img src="happy-art/jar-star-v2.webp" alt="" style="filter:${['none','hue-rotate(320deg) saturate(.65)','hue-rotate(205deg) saturate(.45)','hue-rotate(145deg) saturate(.45)','none'][((i*7)+Math.floor(i/5)*3)%5]};transform:rotate(${i*17%19-9}deg)">`;
 const opened=[...new Set([...(s.history||[]),...s.picked])];
 const order=s.batch.filter(i=>!s.picked.includes(i));
 return siteBack("go('happy')")+`<section class="us-jar"><div class="us-copy"><h1>${w('مرطبان النجوم','Star jar')}</h1>
 <p>${left?w('المس أيّ نجمة لتكتشف رسالتها.','Touch any star to discover its note.'):w('فتحت كل النجوم! رسائلك هون لتقرأها وقت ما بتحب.','All stars opened! Read your notes again anytime.')}</p>
 <div class="us-count">${w('باقي','Left')} <b>${left}</b> / 30 · ${w('يتجدّد بعد','Refills in')} ${days} ${w('يوم','days')}</div>
 <button id="jarRefill" type="button" onclick="refillStarJar()">${w('إعادة تعبئة النجوم','Refill my stars')}</button><p class="jar-refill-help">${w('رسائل جديدة وقت ما تحب، أو تتجدّد تلقائيًا كل ١٥ يومًا.','Fresh notes whenever you like, or automatically every 15 days.')}</p>
 ${persistent?'':'<p>'+w('الحفظ مؤقت على هذا الجهاز.','Storage is temporary on this device.')+'</p>'}
 ${opened.length?`<details><summary>${w('رسائلي','My notes')} (${opened.length})</summary><div>${[...opened].reverse().map(i=>'<p>'+star(i)+note(i)+'</p>').join('')}</div></details>`:''}</div>
 <div class="us-shelf"><div class="us-glass"><div class="us-pile">${order.map((i,j)=>`<button aria-label="${w('نجمة','Star')} ${j+1}" onclick="openStar(${i},${s.round},this)">${star(i)}</button>`).join('')}</div></div></div>
 <dialog id="usNote" aria-labelledby="usText"></dialog></section>`;
}
function openStar(i,round,b){
 const {s,save}=jarData(),d=document.getElementById('usNote');
 if(d.open)return;
 if(round!==s.round||s.picked.includes(i)){R();return}
 s.picked.push(i);save();
 d.innerHTML=b.innerHTML+'<p id="usText">'+studioWords(...starNotes[i])+'</p><button onclick="this.closest(\'dialog\').close()">'+studioWords('رجوع للنجوم','Back to my stars')+'</button>';
 d.onclose=()=>{R();document.querySelector('.us-pile button, .us-copy:only-child summary')?.focus({preventScroll:true})};
 b.style.visibility='hidden';document.querySelector('.us-count b').textContent=30-s.picked.length;d.showModal();
}
addEventListener('storage',e=>{if(e.key?.startsWith('uns.starJar.')&&ST.view==='jar'&&!document.querySelector('#usNote[open]'))R()});

function unsAboutView(){
 const w=studioWords;
 const values=[
  ['home-garden-art/feel.webp','مساحة للتعبير','Room for expression','صورة أو رسمة أو كلمة؛ للطفل أن يعبّر عن مشاعره بالطريقة التي تناسبه.','A picture, drawing or word: children can express feelings in a way that suits them.'],
  ['kid-settings-art/profile.webp','اختيارات تحترم الطفل','Choices that respect the child','ما يحبّه وما يريحه، وما يرغب بمشاركته مع أهله وفريق رعايته.','What they enjoy, what helps them feel comfortable, and what they wish to share with family and their care team.'],
  ['home-garden-art/people.webp','رفقة وانتماء','Connection and belonging','لحظات لعب وتواصل ومعرفة، حسب عمر الطفل ورغبته وطاقته.','Moments of play, connection and learning, guided by each child’s age, wishes and energy.']
 ];
 const team=[['شهد','shahd hassan'],['أليسار','Alesar Adeeb'],['فداء','Fidaa Hussein'],['غيداء','Ghaida Lafi'],['سيبسا','Sebsa Qayet']];
 return back()+`<article class="us-about us-about-v2" aria-labelledby="ua-title">
  <header class="ua-hero">
   <div class="ua-intro"><span class="ua-eyebrow">${w('عالم أُنس','THE WORLD OF UNS')}</span>
    <h1 id="ua-title">${w('من نحن','About us')}</h1>
    <p class="ua-lead">${w('للطفل صوت،<br>ولرحلته رفقة.','A voice for every child.<br>Companionship along the way.')}</p>
    <p class="ua-description">${w('أُنس مساحة رقمية داعمة للأطفال من عمر ٧ إلى ١٢ سنة في الرعاية التلطيفية. تجمع اللعب والتعبير والمعرفة، وتقرّب ما يشعر به الطفل وما يحتاجه من أهله وفريق رعايته.','UNS is a supportive digital space for children aged 7–12 receiving palliative care. It brings together play, expression and learning, helping families and care teams understand children’s feelings and needs.')}</p>
    <ul class="ua-facts" aria-label="${w('عن أُنس','About UNS')}"><li>${w('٧–١٢ سنة','Ages 7–12')}</li><li>${w('بالعربية والإنجليزية','Arabic & English')}</li><li>${w('مع الطفل وأسرته','With children and families')}</li></ul>
   </div>
   <figure class="ua-portrait"><div class="ua-star-scene"><img src="buddy-art/star.webp" width="360" height="360" alt="${w('أُنس، رفيق على شكل نجمة مبتسمة','UNS, a smiling star companion')}"></div><figcaption>${w('كل شعور صغير<br>يستحق أن يُسمع.','Every little feeling<br>deserves to be heard.')}</figcaption></figure>
  </header>
  <section class="ua-purpose" aria-labelledby="ua-purpose-title"><div class="ua-section-heading"><span class="ua-eyebrow">${w('لماذا أُنس؟','WHY UNS?')}</span><h2 id="ua-purpose-title">${w('نرى الطفل بكل ما يحبّ ويشعر.','Seeing the whole child.')}</h2></div><p>${w('قد تتغيّر طاقة الطفل خلال رحلة الرعاية، وتبقى حاجته إلى القرب والاختيار واللعب والتعبير مهمة. صُمّم أُنس ليمنحه مساحة يشارك فيها يومه بطريقته، ويفتح حوارًا مع الأشخاص الذين يثق بهم.','A child’s energy may change during care. Connection, choice, play and self-expression still matter. UNS offers a space to take part in the day in their own way and begin conversations with people they trust.')}</p></section>
  <section class="ua-values" aria-label="${w('ما الذي نهتم به','What we care about')}">${values.map(([art,ar,en,bodyAr,bodyEn])=>`<div class="ua-value"><img src="${art}" width="90" height="80" alt=""><h3>${w(ar,en)}</h3><p>${w(bodyAr,bodyEn)}</p></div>`).join('')}</section>
  <section class="ua-team-section" aria-labelledby="ua-team-title"><div class="ua-team-heading"><div><span class="ua-eyebrow">${w('وراء هذه المساحة','BEHIND THIS SPACE')}</span><h2 id="ua-team-title">${w('فريق أُنس','The UNS team')}</h2></div><p>${w('نجتمع على فكرة واحدة: أن تكون تجربة الطفل أكثر قربًا وفهمًا واهتمامًا بما يهمّه.','United by one idea: a more thoughtful experience, shaped around what matters to the child.')}</p></div>
   <ul class="ua-team" aria-label="${w('أعضاء فريق أُنس','UNS team members')}">${team.map(([ar,en])=>`<li><span class="ua-member-mark" aria-hidden="true">✦</span><span>${w(ar,en)}</span></li>`).join('')}</ul>
  </section>
  <aside class="ua-care-note"><span class="ua-note-icon" aria-hidden="true">✦</span><div><h2>${w('رفيق داعم ضمن رحلة الرعاية','A supportive companion along the care journey')}</h2><p>${w('تهتم الرعاية التلطيفية براحة الطفل وجودة حياته ودعم أسرته، ويمكن أن ترافق العلاج الموجّه للمرض. أُنس يدعم التواصل والتعلّم، ولا يشخّص أو يعالج أو يحلّ محل الفريق الصحي. عند الألم أو الحاجة إلى مساعدة، تواصلوا مع فريق الرعاية مباشرةً.','Palliative care supports a child’s comfort, quality of life and family, and can accompany treatment for the illness. UNS supports communication and learning. It does not diagnose, treat or replace the healthcare team. For pain or help, contact the care team directly.')}</p></div></aside>
  <footer class="ua-footer"><span>${w('أُنس · مساحة لما يهمّ الطفل','UNS · A space for what matters to the child')}</span><a class="us-team-login" href="inbox.html">${w('دخول فريق أُنس','UNS team sign in')} <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg></a></footer>
 </article>`;
}

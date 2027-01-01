/* Family handbook search and age-band explanations for the bilingual library. */
(() => {

 // Each row follows the existing parentTopics order. Search-only words never
 // appear in the articles or change their guidance.
 const aliases = [
  'مصل محلول وريدي سيروم تركيب كانيولا وقنيه قسطرة وريدية | iv line intravenous line drip cannula saline catheter needle phobia',
  'أول يوم بالمستشفى إقامة ليلة المنامة | first day first night overnight inpatient hospitalization hospitalisation',
  'ما بده اتركه بعيط لحاله بكاء عند الفراق | separation anxiety crying when i leave upset when parent leaves',
  'فحص لسه ما طلع النتيجة متأخرة نتائج المختبر | waiting for lab results test result delay pending report',
  'ما فهمنا التشخيص لغة الإشارة مترجم | medical jargon plain language explain diagnosis translator language barrier',
  'طفشان محجور عزل ترفيه نشاط بالغرفة | isolated in room stir crazy bored at hospital',
  'وخزة فحص مختبر سحب عينة الدم | blood draw phlebotomy blood sample needle stick',
  'رنين مغناطيسي سكانر صوت الأشعة سكان تصوير مقطعي | magnetic resonance imaging loud scanner scan sounds cat scan',
  'قبل العملية ممنوع يشرب أكل مي ماء صايم | pre-op fasting nothing by mouth npo wants a drink',
  'تخدير عام بنج كامل غرفة العمليات | general anaesthetic anesthetic going to sleep operation surgery prep',
  'وجع مكان الجرح الوجع بعد الجراحة تغيير الضمادة | post-op soreness incision dressing change wound pain',
  'محرج جسمه ينكشف ملابس ستر استحياء تياب الفحص لبس الفحص | dignity modesty gown body exam feels exposed privacy during exam',
  'عصبية ضرب نوبة غضب انفجار عصبي بيصرخ | meltdown outburst lashing out aggressive hitting',
  'طلب الاهتمام بيناديني ما بيتركني | reassurance seeking calls for me clingy needs attention',
  'فزع من الضجة توتر هلع حساسية صوت انزعاج | startled loud noise panic sensory overload noise sensitivity',
  'مضايق حزين منطوي ما بده يحكي | low mood withdrawn feels down quiet sad',
  'صعوبة حكي ما بحكي كلمات بديل تواصل صور | speech difficulty cannot speak nonspeaking aac communication board',
  'يفكر يؤذي حاله إيذاء الذات تمني الموت | suicidal thoughts wants to die hurting themselves self injury',
  'ترك اللعب وجهه متغير مؤلم مش عم يلعب | pain signs not playing sore aches hurts',
  'سخونة الجسم ارتفعت حرارة حرارة عالية | high temperature temp fever feels hot',
  'استفراغ بده يرجع ترجيع طراش ما عم يشرب | throwing up puking cannot keep fluids down dehydrated',
  'ما عم يتبرز قبض حمام صعب براز ناشف | hard stool trouble pooping painful poop',
  'اختلاج نوبة صرعية صرع تشنجات | convulsions epileptic episode fit shaking',
  'ملخبط مش مركز تغيّر الوعي هذيان | delirium suddenly confused altered awareness disorientation',
  'تخريج رجوع للبيت ورقة الخروج خطة الخروج | discharge instructions leaving hospital going home after stay',
  'ما بده ياخد الدوا ما بلع الحبة بصق الدواء | refuses meds spits medicine out won’t take pills',
  'فقدان الشهية فم ملتهب وجع بالفم ما عم ياكل | won’t eat poor appetite mouth sores mouth ulcers painful swallowing',
  'كابوس فزع بالليل أحلام مزعجة ما بنام | bad dreams wakes scared night terrors after hospital',
  'تعبان بسرعة ما عنده طاقة يقوى على اللعب | tired during play low energy gets tired quickly',
  'موعد متابعة ما بده يرجع خوف العودة | follow-up appointment visit refusal scared to go back',
  'الغيرة بين الاخوة أخته مهمشة | brother sister jealousy sibling overlooked',
  'زملاء الصف الرجوع للمدرسة اشتياق للرفقات | classmates returning to school missed classes',
  'تساقط الشعر شعر وقع تغير الشكل تريقة | hair loss appearance changes teasing taunts',
  'ألوم حالي المرض بسببي هل غلطت | self blame my fault caused illness punishment',
  'رح يموت شفاء نهاية الحياة خبر صعب | questions about death prognosis end-of-life palliative care',
  'احتراق نفسي إنهاك الوالدين إرهاق مقدّم الرعاية | parental burnout exhausted parent carer burnout caregiver stress'
 ];
 const plain = value => supportNormal(value.replace(/['’]/g, ''));
 const terms = value => plain(value).split(' ').filter(Boolean);
 const ignore = new Set(terms('what who when how why can do is a an the i my child me to for of from and in on كيف شو ايش وين ليش هل ما هو هي عند طفلي عن من إلى في'));
 const stem = word => word.replace(/^ال(?=...)/, '');
 const distinct = words => [...new Set(words.map(stem))];
 const index = parentTopics.map((topic, id) => ({
  id, title:plain(topic.title.join(' ')), keywords:plain(topic.keywords),
  synonyms:plain(aliases[id] || ''), body:plain([...topic.steps.flat(),...topic.say].join(' '))
 }));
 const previousChoices = supportChoices;
 supportChoices = query => {
  const normalized = plain(query);
  if (!normalized) return previousChoices(query);
  const words = distinct(terms(query).filter(word => !ignore.has(word)));
  if (!words.length) return previousChoices(query);
  const contains = (text, word) => text.split(' ').some(token => {
   const root = stem(token);
   return root === word || (word.length >= 4 && root.startsWith(word));
  });
  const matches = index.flatMap(item => {
   const weights = words.map(word => contains(item.title,word) ? 6 :
    contains(item.keywords,word) ? 5 : contains(item.synonyms,word) ? 4 :
    contains(item.body,word) ? 1 : 0);
   if (weights.includes(0)) return [];
   const phrase = ' ' + words.join(' ') + ' ';
   const synonymPhrase = ' ' + distinct(item.synonyms.split(' ')).join(' ') + ' ';
   return [{id:item.id, score:weights.reduce((total,weight)=>total+weight,0) +
    (words.length>1 && synonymPhrase.includes(phrase) ? 6 : 0)}];
  });
  if (!matches.length) return previousChoices(query);
  return supportList(matches.sort((a,b)=>b.score-a.score||a.id-b.id).map(item=>item.id));
 };

 // Add a short age-specific viewing lens to the question already on screen.
 // Facts in the clips, captions and the handbook articles stay as authored.
 const explanations = {
  feelings:[
   ['شوف الوجه والرسمة. كل واحد فيهم طريقة تحكي كيف حاسس.','Look at the face and the drawing. Both can show how you feel.'],
   ['تابع كيف تغيّر شعور أُنس خلال اليوم. الموقف نفسه ممكن يخلّيه يحس بشعورين.','Notice how Uns’s feelings change during the day. One situation can bring two feelings.'],
   ['لاحظ كيف بيفرّق أُنس بين الموقف، والشعور، والشي اللي ممكن يساعده.','Notice how Uns separates what happened, how it felt and what might help.']
  ],
  kidney:[
   ['شوف شكل الكلية. الرسّام لوّنها حتى تميّزها عن عظام الظهر.','Look at the shape of a kidney. Its colour helps you tell it apart from the bones.'],
   ['اتبع قطرة المي الزرقا: مرّة عند المصفاة ومرّة وهي راجعة للدم.','Follow the blue water drop at the filter and then on its way back to the blood.'],
   ['النقطة الزرقا بتمثّل المي. بالرسمة مسار للمي الراجعة للدم ومسار للي بيكمل باتجاه المثانة.','The blue dot represents water. The diagram separates the route back to the blood from the route towards the bladder.']
  ],
  blood:[
   ['بلّش من القلب وتابع الكريّة الحمرا لجوا الأنبوب الصغير.','Start at the heart and follow the red cell into the little tube.'],
   ['في مشهد الشُعيرة، انتبه للنقطة الزرقا وهي بتنتقل من الدم للخليّة.','At the capillary, watch the blue dot travel from the blood to the cell.'],
   ['قارن بين آخر ثلاث لقطات: وصول الأكسجين، مقاومة الجراثيم وتجمّع الصفائح عند الجرح.','Compare the last three scenes: oxygen delivery, fighting germs and platelets gathering at a cut.']
  ],
  bones:[
   ['راقب التفاحة مرّة وهي على الطاولة، ومرّة وهي قريب من أُنس.','Watch the apple on the table and then when it is close to Uns.'],
   ['في مشهد الوتر، اتبع طرفه من العضلة لحد العظمة.','In the tendon scene, trace it from the muscle to the bone.'],
   ['رتّب اللي شفته: العضلة تقصر، الوتر ينشدّ، والمرفق ينثني.','Put what you saw in order: the muscle shortens, the tendon pulls and the elbow bends.']
  ],
  prevent:[
   ['عدّ الكاسات عالطاولة، وبعدين شوف شو بيعمل أُنس قبل الأكل.','Count the cups and watch what Uns does before eating.'],
   ['شوف كيف أُنس وصاحبه بيتعاونوا: لكل واحد كوب، والاثنين بيغسلوا إيديهم.','Watch how Uns and his friend work together: each has a cup and both wash their hands.'],
   ['فرّق بين عادة بيعملها أُنس وقت الزيارة، وبين مين بيحكي معه إذا حس إنه تعبان.','Separate what Uns can do during the visit from who he can speak to if he feels unwell.']
  ],
  cough:[
   ['راقب وين بيروح المنديل أول ما يخلّص أُنس.','Watch where the tissue goes when Uns is finished with it.'],
   ['قارن اللقطتين: مرّة مع المنديل، ومرّة مع ثنية المرفق.','Compare the two scenes: one with a tissue and one with a bent elbow.'],
   ['تابع التسلسل من تغطية الكحّة أو العطسة لحدّ غسل الإيدين.','Follow the sequence from covering the cough or sneeze to washing hands.']
  ]
 };
 const newerQuestions = {
  angry:[
   ['شو عمل أُنس بإيديه بعد ما وقع البرج؟','What did Uns do with his hands after the tower fell?'],
   ['لو وقع برجك، بأي كلمات بتقدر تطلب دقيقة؟','If your tower fell, how could you ask for a minute?'],
   ['لاحظ إمتى طلب أُنس مساعدة. شو تغيّر بين بداية الموقف وآخره؟','Notice when Uns asked for help. What changed between the beginning and the end?']
  ],
  sad:[
   ['مين شاف أُنس على الشاشة؟','Who did Uns see on the screen?'],
   ['كيف ساعدته المكالمة وهو لسه مشتاق؟','How did the call help Uns while he still missed his cat?'],
   ['كيف ممكن تكون مبسوط إنك شفت حدا ومشتاقله بنفس الوقت؟','How could you feel glad to see someone and still miss them at the same time?']
  ],
  fear:[
   ['مين من فريقك ممكن تسأله لو بدك تعرف شو رح يصير؟','Who on your team could you ask about what will happen?'],
   ['أي خطوة من تجهيز المغذّي بتحب فريقك يشرحها مرّة ثانية؟','Which step of IV setup would you like your team to explain again?'],
   ['كيف بتقول لفريقك شو بتحتاج قبل ما يبلّشوا، وخلال الخطوات؟','How could you tell your team what you need before they start and during the steps?']
  ]
 };
 const getAge = () => {
  if (ST.hospitalReturn==='care' && !HOSPITAL_AGES.includes(ST.hospitalParentAge)) {
   const patient = linkedFamilyPatient();
   const linkedAge = patient ? ptAb(patient) : '';
   if (HOSPITAL_AGES.includes(linkedAge)) return linkedAge;
  }
  return hospitalBand();
 };
 const approvedArabic = {"feelings":{"chapters":[[0.0,"مشاعري","Feelings"],[7.42,"شعوران","Two feelings"],[18.332,"أختار وجهًا","Pick a face"],[24.286,"أرسم","Draw"],[31.091,"أفتح مشاعري","My Feelings"],[37.046,"أحكي","Talk"]],"duration":43.0,"path":"video-review/sound-edition/feelings-ar-v2.mp4"},"kidney":{"chapters":[[0.0,"أين كليتاي؟","Where are my kidneys?"],[7.04,"العمود الفقري","My spine"],[13.978,"الأضلاع","My ribs"],[20.886,"الكلية اليسرى","My left kidney"],[27.778,"الكلية اليمنى","My right kidney"],[34.671,"كليتان تعملان معًا","My two kidneys"],[40.584,"الدم يصل إلى الكلية","Blood enters a kidney"],[48.461,"مصفاة صغيرة","A tiny filter"],[55.353,"ماذا يمرّ من المصفاة؟","What passes through?"],[63.231,"جسمي يستعيد الماء","My body keeps the water it needs"],[71.108,"إلى المثانة","To the bladder"]],"duration":79.0,"path":"video-review/sound-edition/kidney-ar-v2.mp4"},"blood":{"chapters":[[0.0,"القلب","Heart"],[6.0,"الوعاء","Vessel"],[13.0,"الكريّة الحمراء","Red cell"],[20.0,"الأكسجين","Oxygen"],[28.0,"الشُّعيرة","Capillary"],[36.0,"وصول الأكسجين","Delivery"],[45.0,"الكريّة البيضاء","White cell"],[53.0,"الصفائح","Platelets"]],"duration":62.0,"path":"video-review/sound-edition/blood-ar-v2.mp4"},"bones":{"chapters":[[0.0,"أين ينثني ذراعي؟","Where does my arm bend?"],[5.998,"المِرفق","My elbow"],[12.971,"عظم العَضُد","Upper arm bone"],[19.938,"السّاعد","My forearm"],[27.9,"الوتر","Tendon"],[35.863,"العضلة","Muscle"],[44.82,"ها هي التفّاحة!","Here comes the apple!"]],"duration":51.0,"path":"video-review/sound-edition/bones-ar-v2.mp4"},"prevent":{"chapters":[[0.0,"كيف نحمي بعضنا؟","Looking out for each other"],[7.04,"كوب خاصّ بي","My own cup"],[14.04,"قبل أن آكل","Before eating"],[21.04,"عند السعال","When I cough"],[29.04,"إذا شعرت بالمرض","If I feel ill"]],"duration":36.04,"path":"video-review/sound-edition/prevent-ar-v2.mp4"},"cough":{"chapters":[[0.0,"أشعر بعطسة!","A sneeze is coming!"],[7.0,"معي منديل","I have a tissue"],[14.0,"بعدها مباشرة","Right after"],[21.0,"وإذا لم أجد منديلًا؟","No tissue handy?"],[29.0,"والآن يداي","Now my hands"]],"duration":36.0,"path":"video-review/sound-edition/cough-ar-v2.mp4"}};
 const originalPath = hospitalFilmPath;
 const originalVideo = hospitalVideo;
 const originalDownloads = unsMovieDownloads;
 const reviewPath = id => `video-review/sound-edition/${id}-en-v2.mp4`;
 const track = (id, lang) => `<track kind="captions" srclang="${lang}" label="${lang==='ar'?'العربية':'English'}" src="video-review/sound-edition/captions/${id}-${lang}.vtt">`;
 hospitalFilmPath = (movie, light = false) =>
  ST.lang==='en' && Object.hasOwn(explanations, movie.id) ? reviewPath(movie.id) : approvedArabic[movie.id]?.path || originalPath(movie, light);

 unsMovieDownloads = movie => {
  const existing = originalDownloads(movie);
  const id = movie.id;
  if (!Object.hasOwn(explanations, id)) return existing;
  // Keep the established Arabic download, and pair the English menu with its player.
  const temp = document.createElement('template');
  temp.innerHTML = existing;
  const arabic = temp.content.querySelector('[data-file-lang="ar"]');
  if (arabic) arabic.setAttribute('href',new URL(approvedArabic[id].path,document.baseURI).href);
  const english = temp.content.querySelector('[data-file-lang="en"]');
  if (english) english.setAttribute('href', new URL(reviewPath(movie.id),document.baseURI).href);
  return temp.innerHTML;
 };
 hospitalVideo = movie => {
  const prose = explanations[movie.id];
  const prompts = newerQuestions[movie.id] || hospitalQuestions[movie.id];
  if (!prose && !prompts) return originalVideo(movie);
  const language = ST.lang==='en' ? 'en' : 'ar';
  // Use the candidate's original English cut, including its chapter timings.
  const row = window.UNS_POLISH_CATALOG.find(item=>item.id===movie.id);
  const render = () => {
   const age = getAge();
   const index = HOSPITAL_AGES.indexOf(age);
   const markup = originalVideo(movie);
   if (prose) return markup.replace('</video>', track(movie.id, language)+'</video>')
    .replace(/(<details class="film-guide film-reflect"><summary>.*?<\/summary>)/s,
    (_, heading) => heading+`<p style="padding:12px 16px 0;margin:0" data-explanation-age="${age}">${esc(studioWords(...prose[index]))}</p>`);
   return markup.replace(
    /(<details class="film-guide film-reflect">\s*<summary>.*?<\/summary>\s*)<p[^>]*>.*?<\/p>/s,
    (_, heading) => heading+`<p style="padding:0 16px 16px" data-explanation-age="${age}">${esc(studioWords(...prompts[index]))}</p>`
   );
  };
  if (!prose || !row) return render();
  const chapters = language==='ar' ? approvedArabic[movie.id].chapters : row.chapters;
  movie = {...movie,chapters};
  const previous = quickScenes[movie.id], cues = hospitalCues[movie.id];
  quickScenes[movie.id] = chapters;
  hospitalCues[movie.id] = chapters.map(([time,ar,en])=>[time,[ar,'',en,'']]);
  try { return render(); }
  finally { quickScenes[movie.id] = previous; hospitalCues[movie.id] = cues; }
 };
})();

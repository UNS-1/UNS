# UNS digital companion

A character that keeps the child company. The child **chooses it and customises it**, and it adapts its voice to the child's age. It is **scripted, not generative**: every sentence is written in advance (Arabic and English), so nothing it says is unpredictable, and there is no free chat.

## What it does
- **Welcomes** the child on the home screen by name and time of day. The first time ever it introduces itself and says that for real help the child should tell their nurse or a grown-up.
- **Encourages effort** after the puzzle, memory, matching, academy quiz, story endings, coloring and drawing saves, wishes, and (every fifth action) pet care. The praise is about *trying and persisting*, never about being "smart" or "best".
- **Suggests new challenges** on the home screen and after an activity: one at a time, with "Try it" and "Another idea". It prefers activities not yet tried, suited to the age, in the growth areas the child has explored least. When everything has been tried it offers to play one again, possibly at a new level.
- **Celebrates exploring**, not winning: your first activity, 5, 10 and 15 different activities, and trying all five growth areas. Each is celebrated **once** and remembered. If a game's level changes, it says so gently ("a slightly bigger level next time", or "a friendlier one, practising is what matters").
- **Talks differently by age**: 7-8 large, playful, short sentences with emoji; 9-10 friendly and plain; 11-12 small, calm, emphasising choice ("your call"), no exclamation marks, and told they can quieten or switch it off.

## Customising
Ten characters (star, fox, bunny, bear, owl, cloud, butterfly, whale, dino, robot; original drawings), ten colours plus a free colour picker, six accessories (none, party hat, bow, glasses, scarf, crown), and a name of the child's choosing (up to 14 characters). Without a name it uses a default in the current language. It has moods (happy, celebrating, calm, thinking, waving). Chosen in onboarding (step 7 of 8) and any time in **My Companion** (also reachable from the home screen and Settings).

## Safety rules (enforced by automated tests)
- **Never praises or rewards feelings, pain levels or health answers.** After My Feelings (any feeling) and My Health (any pain level, including none) it only says thank you. After My Health it adds that it is only a helper in the app and cannot assess how the child is, and points to a nurse or grown-up. It never offers a challenge there.
- My Health and My Feelings are **never suggested as challenges and never counted** towards celebrations.
- No scores, points, streaks, rankings, comparisons, hurrying, or guilt about absence; no words like "best", "perfect", "failed".
- Not gendered in Arabic, not a person, not a monitor: it cannot see or interpret a report.
- **The child controls it**: *Normal*, *Quietly* (greets, thanks, celebrates exploring only) or *Off* (silent; only a link to customise remains). It respects the reduced-motion setting. Bubbles are announced politely to screen readers and can be closed.

## What is saved
The choices and a minimal progress record (which activities were opened, which milestones were already celebrated, the day of the last visit) are saved on the device per child, and **with the child's account** when the child's world is linked to Supabase (`child_preferences.settings`, keys `companion` and `prog`). **`backend/09_companion_settings.sql`** allows those two keys with strict checks (character, accessory and talk level from fixed lists, hex colour, name without markup and at most 14 characters, at most 25 activity ids and 12 milestones, no extra fields, size limit). An older database without 09 is tolerated: the site retries without the new fields and keeps the choices on the device. This is not a score, a rating or an assessment.

## Deploying
Upload `index.html`, `companion.js` and `personalize.js` (all others unchanged). Run `09_companion_settings.sql` once (after 07; it is additive, safe to run twice, and re-creates the settings trigger itself). Until then everything works on the device.

## Honest limits
- It is a fixed script: about 95 sentences. Variety is limited, and the Arabic should be reviewed by a native educator and by the care team (tone, register, what a child at your hospital should and should not hear).
- The drawings are simple and original; real illustration would improve them. No voice or sound yet.
- Milestone thresholds (1, 5, 10, 15, all five areas) are my choice and not validated.
- Verified with automated tests (unit, simulated browser, local PostgreSQL) and by looking at rendered drawings. Not tried by children, on real phones, or against your live Supabase project.
- It is a helper, not support. It must never replace a nurse, a caregiver or a conversation.


## دمجه في النسخة الحالية `v2026-11-28-x` (ملاحظات التكامل)
وصل الرفيق من جلسة أخرى مبنيًا على نسخة أقدم من الموقع، فدُمج يدويًا في النسخة الحالية (لا استبدال ملفاتها). الملفات المتغيّرة للرفع: **`index.html` و`personalize.js` و`companion.js` (جديد)**. و**`09_companion_settings.sql`** يُشغَّل مرة واحدة في Supabase (اختياري؛ بدونه يعمل كل شيء على الجهاز).
- **أين يظهر:** الرئيسية (تحية واقتراح نشاط)، صفحة «رفيقي» (الشخصية واللون والإكسسوار والاسم ومستوى الكلام)، قسم في «إعداداتي»، وخطوة في صفحة الترحيب.
- **أين يتكلم (ربطتُه بأقسام النسخة الحالية):** نهاية مرآتي العاطفية (شكر فقط)، إرسال صحتي (شكر + أنا مجرد مساعد، أخبر ممرضك أو شخصًا كبيرًا)، لعبة الذاكرة، الأحجية، فقاعات السحر، الاختبار الأكاديمي، نهايات القصص التفاعلية (`styGo`)، حفظ التلوين والرسم، الأمنيات، ورعاية الحيوان الأليف (كل خمس مرات).
- **لم أغيّر:** نصوص الرفيق ولا رسوماته ولا قواعد أمانه، ولا تصميم الأقسام الأخرى. أُزيل سطر 🌟 الثابت من الرئيسية لأن الرفيق يقترح بنفسه (يبقى إن اختار الطفل «متوقف»).
- **اختلاف عن وثيقتهم:** الترحيب عندنا صفحة واحدة بأقسام، فصار قسم الرفيق فيها بدل «الخطوة 7 من 8».
- **تعارض ترقيم:** يوجد `backend/09_planner.DRAFT.sql` مسودة؛ عند اعتماده يُعاد ترقيمه (10) حتى لا يتعارض مع `09_companion_settings.sql`.
- **الاختبار:** `tools/companion_e2e.py` (Chromium، 118 فحصًا: ظهور الرفيق في 3 أعمار ولغتين وجهازين، الحفظ على الجهاز، تنظيف الاسم واللون، لا مديح للمشاعر أو الألم ولا تحدٍّ بعدهما، المعالم مرة واحدة، الهادئ والمتوقف، حدث لكل نشاط). اختبارات `tests/unit|ui/companion.test.js` وقاعدة البيانات `tests/db/companion.sql` وصلت معهم ولم تُشغَّل هنا (تحتاج jsdom وPostgreSQL).


## عشرة رفقاء ورفيقك هو شخصيتك `v2026-11-28-y`
- **«اختر شخصيتك» أُزيل:** لا صفّ إيموجي منفصل في الترحيب ولا في «إعداداتي». رفيقك هو شخصيتك: `ST.av` صار يُقرأ من الرفيق المختار (⭐🦊🐰🐻🦉☁️🦋🐳🦕🤖)، فتظهر شخصيته في تحية الرئيسية ودائرتي والقصص ومرآتي وملخص الأهل. وإسناد إيموجي إلى `ST.av` يختار الرفيق المناسب (توافق مع الشيفرة القديمة).
- **4 رفقاء جدد (صاروا 10):** فراشة 🦋 (Flutter)، حوت 🐳 (Splash)، ديناصور 🦕 (Dino)، روبوت 🤖 (Robo). الفراشة والحوت كانا ضمن شخصيات الإيموجي القديمة، فلا يخسر الطفل ما اعتاد عليه. رسومات أصلية بنفس أسلوب الستة الأولى (`compBody`/`CG` في `companion.js`)، تعمل مع كل الإكسسوارات والحالات المزاجية، ولها زينة على وجه «مرآتي» (`mmFaceG`).
- **الاختيار في مكانه:** قسم «رفيقي» في الإعدادات فيه الآن صف الرفقاء العشرة مباشرة (وصفحة «رفيقي» للاسم واللون والإكسسوار).
- **إصلاح:** الرفيق المختار قبل كتابة الاسم كان يضيع (ملف الطفل مفتاحه الاسم)؛ الآن يُحمَل إلى الملف الجديد (`psLoad`).
- **قاعدة البيانات:** `09_companion_settings.sql` يقبل الأنواع العشرة (إن شغّلتِ نسخته القديمة في Supabase فأعيدي تشغيل الجديدة).
- **الاختبار:** `tools/companion_e2e.py` 136 فحصًا (العشرة ترسم بكل إكسسوار وحالة، الإيموجي فريد، الاختيار يغيّر `ST.av`، زينة المرآة، العبارة القديمة اختفت). `settings_e2e.py` عُدّل لأن صف الشخصية القديم اختفى.


## الرفيق بجانب التحية `v2026-11-28-z`
- في الرئيسية يظهر **رسم الرفيق نفسه** (بالنوع واللون والإكسسوار) بجانب «مرحبًا، [الاسم]!» واسم الرفيق تحتها، بدل إيموجي الشخصية. يبقى ظاهرًا حتى لو اختار الطفل «متوقف» (يُسكَت كلامه فقط).
- كتلة الكلام تحت التحية صارت نصًا فقط (اسم الرفيق وصورته لم يتكرّرا فيها).
- أماكن أخرى ما زالت تعرض الإيموجي المقابل للرفيق (دائرتي، القصص، ملخص الأهل). إن أردتِ الرسم نفسه هناك أيضًا فهو تغيير صغير.
- الاختبار: `companion_e2e.py` 164 فحصًا (يتضمن: اللون والاسم والإكسسوار في التحية، الأنواع العشرة بأسمائها، عدم تجاوز العرض، وضع «متوقف»).

// Each story has two routes, a shared final station, and two endings.
const starTogetherStories = [
 {
  id:'bells', art:'puzzle-art/sky-balloons.webp', friend:'cloud',
  title:['أجراس الغيم','Cloud Bells'],
  opening:['هربت نجمة صغيرة من خريطة السماء. عند مفترق الغيم، رنّ جرس وعرفت النجمة أن أحدًا يناديها. جمّعوا إشارات الجسر لتصلوا إلى الصوت.','A little star slipped out of the sky map. At the cloud crossing, a bell rang. Put your clues together to reach whoever is calling.'],
  routes:[
   [['سلال المناطيد','Balloon Baskets'],['الريح فرّقت الأكياس التي توازن المنطاد. اعثروا معًا على السلة التي تحمل العلامات المطلوبة.','The wind scattered the bags that balance the balloon. Find the basket marked with all your clues.']],
   [['سُلّم الضباب','The Mist Ladder'],['غيمة حائرة تريد العبور معكم. بين درابزينات الضباب، ابحثوا عن السُلّم الذي يطابق إشاراتكم.','A lost little cloud wants to cross with you. Among the misty rails, find the ladder that matches your clues.']]
  ],
  final:['عند الجرس الأخير تجمّعت الغيوم. اختاروا الجرس الذي تستطيع النجمة أن تسمعه من الجهة الأخرى.','The clouds gather around the last bell. Find the bell the little star can hear from the other side.'],
  endings:[
   [['ضوء على الجسر','A Light on the Bridge'],['علّقتم النجمة فوق الجسر. صار للغيوم ضوء يدلّها على الطريق كل ليلة.','You hung the star over the bridge. Now the clouds have a light to guide them every night.']],
   [['رسالة بالجرس','A Bell Message'],['عادت النجمة إلى خريطتها، وتركت للغيمة رنّة صغيرة تقول لها إن أصدقاءها قريبون.','The star returned to its map and left the cloud a little ring that means its friends are near.']]
  ]
 },
 {
  id:'harbor', art:'puzzle-art/lighthouse.webp', friend:'whale',
  title:['رسالة عند المنارة','A Letter at the Lighthouse'],
  opening:['وجد الحوت رسالة مبلّلة بانتظار من يوصلها. على طرفها علامات تساعدكم تميّزوا قارب البريد.','Whale found a damp letter waiting to be delivered. The marks on its edge will help you identify the mailboat.'],
  routes:[
   [['خلجان المدّ','Tide Pools'],['بين البرك الضحلة قواقع تحفظ العلامات. طابقوا الإشارات لتجدوا المعبر قبل أن يملأه المدّ.','Shells hold markings in the shallow pools. Match your clues to find a crossing through the rising tide.']],
   [['أرصفة الميناء','Harbor Piers'],['تتأرجح القوارب على الحبال. ابحثوا عن الرصيف الذي يحمل كل إشارات المرسل.','The boats bob on their ropes. Look for the pier that carries every mark from the sender.']]
  ],
  final:['على باب المنارة صندوقان للبريد وصندوق للخرائط. جمّعوا العلامات التي تدلّ على مكان الرسالة.','Two mailboxes and a map box wait at the lighthouse. Put the marks together to find where the letter belongs.'],
  endings:[
   [['ضوء للقوارب','A Light for the Boats'],['رفعتم الرسالة إلى حارسة المنارة. قرأتها وأشعلت الضوء للقوارب التي ما زالت في البحر.','You brought the letter to the keeper. She read it and lit the beam for the boats still out at sea.']],
   [['ردّ على الشاطئ','A Reply on the Shore'],['كتبت الحارسة ردًا، وانتظرتم على الشاطئ حتى عاد قارب البريد ليحمله معه.','The keeper wrote a reply, and you waited on the beach for the mailboat to take it home.']]
  ]
 },
 {
  id:'orchard', art:'puzzle-art/orchard.webp', friend:'fox',
  title:['فانوس بين التفّاح','The Orchard Lantern'],
  opening:['غابت الشمس قبل ما يلاقي ثعلوب سلّته. على سياج البستان إشارات إلى أول فانوس.','The sun went down before Fox could find his basket. Marks on the fence point to the first lantern.'],
  routes:[
   [['باب البستان','The Orchard Gate'],['على كل باب تعليقة من الخشب. اختاروا التعليقة التي تفتح طريق أشجار التفاح.','Each gate has a wooden tag. Find the tag that opens the way to the apple trees.']],
   [['درب السناجب','Squirrel Trail'],['سنجاب لعب بالسلال ثم أعادها. اسمعوا وصف بعضكم لتعرفوا أي سلّة مرّت من هنا.','A squirrel played with the baskets and put them back. Listen to one another to work out which basket passed this way.']]
  ],
  final:['وصلتم إلى شجرة واسعة الفروع. اختاروا الفانوس الذي كان ثعلوب يحمله كي يجد سلّته.','You reach a tree with branches stretching far and wide. Find the lantern Fox carried when he last had his basket.'],
  endings:[
   [['تفّاح للجيران','Apples for the Neighbors'],['حملتم السلّة إلى البيوت القريبة، وتركتم تفاحة عند كل باب مضاء.','You brought the basket to the nearby houses and left an apple at every lit doorway.']],
   [['فطور تحت الشجرة','Breakfast Under the Tree'],['خبّأتم التفاح للفطور، وعلّقتم الفانوس في الشجرة حتى يجدكم الأصدقاء صباحًا.','You saved the apples for breakfast and hung the lantern so your friends could find you in the morning.']]
  ]
 },
 {
  id:'train', art:'puzzle-art/train.webp', friend:'bear',
  title:['القطار الذي ينتظرنا','The Train That Waited'],
  opening:['حجز دبّوب مقعدًا بجانبه لصديقه، لكن بطاقات العربات اختلطت. اعثروا على بطاقة العربة الصحيحة.','Bear saved the seat beside him for a friend, but the carriage tickets got mixed up. Find the right ticket.'],
  routes:[
   [['جسر النهر','The River Bridge'],['تحت الجسر عوامات عليها رموز. اجمعوا إشاراتكم لتعرفوا أي مسار جاهز لعبور القطار.','Floats under the bridge carry symbols. Combine your clues to find the track ready for the train.']],
   [['نفق الصدى','Echo Tunnel'],['ردَّ النفق الصافرة بأكثر من صدى. اختاروا لوحة الإشارات المطابقة ليعرف السائق أين يمر.','The tunnel echoes the whistle in several ways. Match the signal board so the driver knows which way to go.']]
  ],
  final:['على الرصيف الأخير يلوّح أحدهم. اعثروا على راية المحطة لتدلّوا دبّوب أن صديقه وصل.','Someone is waving at the last platform. Find the station flag so Bear knows his friend has arrived.'],
  endings:[
   [['المقعد قرب النافذة','The Window Seat'],['صعد الصديق وجلس قرب النافذة، وعددتم معًا الأضواء بين الأشجار طوال الطريق.','The friend took the window seat, and you counted lights in the trees all the way home.']],
   [['نلتقي عند المحطة','Meet Me at the Station'],['قررتم تأجيل الرحلة. بقي دبّوب مع صديقه على الرصيف يتبادلان الحكايات حتى موعد القطار التالي.','You decided to travel later. Bear and his friend shared stories on the platform until the next train.']]
  ]
 },
 {
  id:'seeds', art:'match-art/greenhouse.webp', friend:'butterfly',
  title:['بذور لحديقة الجيران','Seeds for the Neighborhood'],
  opening:['جمعت فراشة بذورًا من بيوت مختلفة، ومسحت قطرة مطر جزءًا من كل ملصق. اجمعوا معلوماتكم لتعرفوا الكيس الأول.','Butterfly collected seeds from several homes. Rain washed part of each label away. Combine what you know to identify the first packet.'],
  routes:[
   [['ممرّ الأحواض','The Planter Path'],['كل حوض له علامة ومكان مختلف. ابحثوا عن الحوض الذي تشير إليه العلامات التي معكم.','Each planter has a mark and a different spot. Find the planter your clues point to.']],
   [['رفّ الأدوات','The Garden Shelf'],['كل مرشّة تطبع شكلًا على التراب المبلّل. طابقوا الإشارات لاختيار المرشّة المطلوبة.','Each watering can stamps a shape into wet soil. Match your clues to pick the right can.']]
  ],
  final:['صارت البذور جاهزة. اعثروا على لافتة الزراعة المشتركة التي سيقرأها الجيران.','The seeds are ready. Find the planting sign everyone in the neighborhood will read.'],
  endings:[
   [['حديقة عند الباب','A Garden at the Door'],['زرعتم البذور قرب المدخل. صار كل جار يترك كوب ماء ليشرب منه الزرع.','You planted the seeds near the entrance. Neighbors left cups of water to help them grow.']],
   [['أصيص لكل نافذة','A Pot for Every Window'],['قسّمتم البذور بين أصص صغيرة. بعد أيام، صار كل جار يري الآخرين أول ورقة عند نافذته.','You divided the seeds among little pots. Days later, everyone showed off the first leaf at their window.']]
  ]
 },
 {
  id:'reef', art:'match-art/reef.webp', friend:'whale',
  title:['سرّ المرجان اللامع','The Shining Reef'],
  opening:['التقط الحوت لمعة سقطت في الماء. عليه أن يعيدها للمكان الذي كانت تنير فيه، ومعكم إشارات لتجدوا مدخل الشعاب.','Whale caught a glimmer that fell into the sea. Help return it to where it belongs by finding the reef entrance.'],
  routes:[
   [['ممرّ الفقاعات','Bubble Passage'],['تتحرك الفقاعات في دوائر وتترك علامات وراءها. اجمعوا أدلتكم لتتبعوا المجموعة الصحيحة.','Bubble rings drift by, leaving marks behind. Put your clues together to follow the right group.']],
   [['كهف الصدف','Shell Cave'],['في الكهف أصداف متشابهة. اعثروا على الصدفة التي تحمل كل العلامات المطلوبة.','The cave is full of similar shells. Find the shell with all the marks you need.']]
  ],
  final:['عند المرجان ثلاث فتحات تقريبًا تشبه بعضها. اختاروا العلامة التي تدل على موضع اللمعة.','The coral has several openings that look alike. Match the sign that shows where the glimmer belongs.'],
  endings:[
   [['نور للشعاب','Light for the Reef'],['أعدتم اللمعة للمرجان فأنارت الطريق للأسماك الصغيرة العائدة إلى بيوتها.','You returned the glimmer to the coral, lighting the way for small fish swimming home.']],
   [['نجمة على سطح الماء','A Star on the Water'],['حملتم اللمعة إلى السطح. بقي انعكاسها فوق الشعاب علامة يتذكّر بها الحوت طريقه.','You took the glimmer to the surface. Its reflection above the reef helps Whale remember the way.']]
  ]
 },
 {
  id:'library', art:'puzzle-art/library.webp', friend:'owl',
  title:['الفصل الضائع','The Missing Chapter'],
  opening:['نامت بومة على كتاب الحكايات. حين صحيت وجدت صفحة ناقصة وعلامة صغيرة مكانها. حدّدوا الرفّ الذي يدل عليها باقي الأدلة.','Owl fell asleep over the storybook. When she woke up, a page was gone and a small mark was left behind. Find the shelf your other clues point to.'],
  routes:[
   [['مكتب الرسّام','The Illustrator’s Desk'],['اختلطت الرسومات على المكتب. اختاروا الرسمة التي تناسب العلامات التي اكتشفتموها.','The drawings are mixed up. Find the illustration that matches the clues you discovered.']],
   [['غرفة الخرائط','The Map Room'],['وراء كل خريطة جيب من الورق. اعثروا على الجيب الذي قد يحمل الصفحة المفقودة.','Every map has a paper pocket behind it. Find the pocket that might hold the missing page.']]
  ],
  final:['وجدتم الصفحة لكنّ الرقم تلاشى. قارنوا العلامات لتعرفوا أين تضعونها في الكتاب.','You find the page, but its number has faded. Compare your clues to work out where it fits.'],
  endings:[
   [['حكاية على ضوء القمر','A Story by Moonlight'],['عادت الصفحة للكتاب. جلست بومة عند الشبّاك وقرأت الحكاية للأصدقاء حتى نهايتها.','The page went back in the book. Owl read the story all the way through to her friends by the window.']],
   [['صفحة لنا','A Page of Our Own'],['حفظتم الصفحة، وقررتم رسم فصل إضافي عن الرحلة التي عشتوها سوا.','You saved the page and drew an extra chapter about the adventure you shared.']]
  ]
 },
 {
  id:'bakery', art:'puzzle-art/bakery.webp', friend:'bunny',
  title:['مخبز آخر الليل','The Midnight Bakery'],
  opening:['أراد أرنوب خبز شيء لجيرانه. ترك الخبّاز ملاحظات متفرقة عن طبق اليوم. تعرفوا معًا على أول علبة.','Rabbit wants to bake for the neighbors. The baker left scattered notes about today’s treat. Put them together to find the first box.'],
  routes:[
   [['رفّ التوابل','The Spice Shelf'],['كل علبة تحمل رمزًا مختلفًا. اختاروا العلبة التي يشير إليها وصف كل لاعب.','Each jar has a different symbol. Find the jar that fits what each player describes.']],
   [['صواني العجين','The Baking Trays'],['أرنوب شكل العجين على أكثر من صينية. اعثروا على الصينية التي اجتمعت عليها علاماتكم.','Rabbit shaped dough on several trays. Find the tray with all your marks.']]
  ],
  final:['جهزت المخبوزات. طابقوا الإشارات حتى تجدوا السلة التي ينتظرها الجيران.','The baking is ready. Match the signs to find the basket the neighbors are expecting.'],
  endings:[
   [['خبز على العتبات','Bread on Doorsteps'],['قسّمتم الخبز وتركتم لكل جار قطعة ورسمة صغيرة.','You divided the bread and left each neighbor a slice and a little drawing.']],
   [['مائدة واحدة','One Big Table'],['دعوتُم الجيران إلى مائدة واحدة. جلب كل واحد شيئًا من بيته وشارك حكاية من يومه.','You invited the neighbors to one table. Everyone brought something from home and shared a story about their day.']]
  ]
 },
 {
  id:'snow', art:'puzzle-art/snow.webp', friend:'fox',
  title:['آثار فوق الثلج','Tracks in the Snow'],
  opening:['على الثلج آثار كثيرة، وثعلوب يتذكّر أنه ترك قفّازًا قرب الشجرة. اجمعوا أدلتكم لتعرفوا أي أثر تتبعون.','Tracks crisscross the snow. Fox remembers leaving a mitten near a tree. Share your clues to find which trail to follow.'],
  routes:[
   [['الجدول المجمّد','The Frozen Stream'],['الأحجار الملوّنة تشير لمكان عبور الجدول. اعثروا على العلامة التي وصفها الفريق.','Colored stones mark a way over the stream. Find the one described by the whole team.']],
   [['كوخ الصنوبر','The Pine Cabin'],['وجدتم عدّة قفازات منشورة عند الكوخ. اعثروا على القفّاز الذي يحمل إشاراتكم.','Several mittens hang by the cabin. Find the mitten with the marks in your clues.']]
  ],
  final:['في الثلج رسالة تشكر من أعاد القفاز. قارنوا العلامات لتعرفوا إلى أي باب تقودكم.','A note in the snow thanks whoever returns the mitten. Compare your marks to find the door it leads to.'],
  endings:[
   [['دفء عند الموقد','Warmth by the Fire'],['أعدتم القفّاز، وتوقّفتم قرب الموقد لتدفّئوا أيديكم وتحكوا كيف وجدتموه.','You returned the mitten and stopped by the fire to warm your hands and tell how you found it.']],
   [['علامة للطريق','A Trail Marker'],['صنعتم علامة من أغصان الصنوبر حتى يعرف كل من يلعب في الثلج طريقه إلى الكوخ.','You made a pine-branch marker so that everyone playing in the snow could find the cabin.']]
  ]
 },
 {
  id:'moon', art:'star-art/world-moon.webp', friend:'robot',
  title:['الباب الصغير على القمر','The Little Door on the Moon'],
  opening:['التقط روبو نداءً قصيرًا من سطح القمر. تقطّعت الإشارة بين أجهزتكم، وكل واحد معه جزء. اجمعوها لتختاروا مكان الهبوط.','Robot picked up a small call from the moon. The signal broke into pieces across your devices. Combine them to pick a landing spot.'],
  routes:[
   [['عربة الغبار','The Dust Rover'],['غطّى الغبار علامات العربات. تكلموا عن الجزء الذي رآه كل واحد لاختيار العربة المناسبة.','Dust covers the rover marks. Tell each other what you saw to find the correct rover.']],
   [['مرآة القمر','The Moon Mirror'],['انعكس الضوء عن أكثر من مرآة. طابقوا الإشارات لتعرفوا المرآة التي تشير إلى الباب.','Light bounces off several mirrors. Match your clues to find the one that points to the door.']]
  ],
  final:['خلف الباب رفيق صغير ينتظر ردًا. اجمعوا مفاتيح الإرسال لتختاروا الإشارة التي سيفهمها.','A small friend behind the door is waiting for an answer. Put your signal keys together to choose a reply.'],
  endings:[
   [['رسالة من الأرض','A Message from Earth'],['أرسلتم تحية. ردّ الرفيق برسم الأرض كما يراها من نافذته على القمر.','You sent a greeting. Your friend answered with a picture of Earth as seen from the moon.']],
   [['موعد مع القمر','An Appointment with the Moon'],['اتفقتم على إضاءة مصباح عند الزيارة القادمة. من يومها صار الرفيق يراقب السماء في انتظاركم.','You agreed to light a lamp on your next visit. Now your friend watches the sky for you.']]
  ]
 },
 {
  id:'lanterns', art:'puzzle-art/balloon.webp', friend:'butterfly',
  title:['ليلة الفوانيس الورقيّة','Paper Lantern Night'],
  opening:['أفلتت الريح أول فانوس قبل أن تُضاء الساحة. بقي طرف خيط في يد كل واحد منكم. تتبّعوا العلامات لتجدوا مكانه.','The wind swept away the first lantern before the square was lit. Each of you holds a piece of its thread. Follow the marks to find it.'],
  routes:[
   [['بين الشرفات','Between the Balconies'],['كل شرفة علّقت شرائط. طابقوا العلامات لتعرفوا أي شرفة التقطت الفانوس.','Each balcony has ribbons. Match the marks to find which one caught the lantern.']],
   [['فوق بركة المدينة','Over the Town Pond'],['اختلط انعكاس الفانوس بانعكاسات أخرى. اجمعوا قطع الوصف لتعرفوا أين انعكس ضوؤه.','Other reflections mingle with the lantern’s. Put your descriptions together to find its light.']]
  ],
  final:['عاد الفانوس إلى الساحة. اختاروا المربط الذي يحمل كل الإشارات حتى يستقرّ خيطه.','The lantern is back in the square. Find the post with all the marks so you can tie the line securely.'],
  endings:[
   [['فوانيس تتقاسم الضوء','Lanterns Sharing Light'],['أضأتم الفوانيس واحدًا بعد الآخر. اختار كل شخص لونًا ليشاركه مع الباقين.','You lit the lanterns one by one. Everyone chose a color to share with the others.']],
   [['فانوس عند النافذة','A Lantern at the Window'],['أخذتم فانوسًا للنافذة لتراه صديقة لم تستطع أن تحضر. لوّحت لكم من بعيد.','You brought a lantern to the window for a friend who could not come. She waved from across the square.']]
  ]
 },
 {
  id:'camp', art:'puzzle-art/camp.webp', friend:'bear',
  title:['خريطة المخيّم قبل النوم','The Camp Before Bedtime'],
  opening:['عندما خفّت النار، لاحظ دبّوب نجمة قرب الخيمة. لا تعرف النجمة أي طريق يرجعها للسماء. افتحوا الخريطة بإشاراتكم.','As the fire burned low, Bear saw a star near the tent. It doesn’t know the way back to the sky. Use your clues to open the map.'],
  routes:[
   [['شجرة الأرجوحة','The Swing Tree'],['وجدتم قطع قماش على الأغصان. اختاروا الشريط الذي يشير للطريق المرتفع.','Scraps of cloth hang from the branches. Find the ribbon that marks the high trail.']],
   [['ممرّ اليراعات','The Firefly Trail'],['تضيء اليراعات على شكل مجموعات. اجمعوا أوصافكم حتى تجدوا طريق المرج.','Fireflies glow in groups. Combine your clues to find the way to the meadow.']]
  ],
  final:['في المرج ثلاثة أماكن لمراقبة السماء. ابحثوا عن العلامة التي ترشدكم للمكان المناسب لتوديع النجمة.','The meadow has several places to watch the sky. Match the marker that leads to a good spot to say goodbye.'],
  endings:[
   [['الوداع فوق التلّ','Goodbye on the Hill'],['راقبتم النجمة وهي تصعد، ثم عدتم إلى الخيمة وتذكّر كل واحد لحظته المفضّلة في الرحلة.','You watched the star rise, then returned to the tent and each remembered a favorite moment.']],
   [['نجمة تبقى حتى الصباح','A Star Until Morning'],['طلبت النجمة أن تبقى قليلًا. فرشتم بطانية وعددتم النجوم حتى نامت قربكم قبل رحلتها.','The star asked to stay a little longer. You spread a blanket and counted the stars until it fell asleep beside you.']]
  ]
 }
];

const starTogetherRouteArt = {
 bells:['puzzle-art/balloon.webp','puzzle-art/sky-balloons.webp'],
 harbor:['match-art/bay.webp','puzzle-art/marina.webp'],
 orchard:['puzzle-art/sunflowers.webp','match-art/trail.webp'],
 train:['puzzle-art/train.webp','match-art/station.webp'],
 seeds:['match-art/garden.webp','match-art/greenhouse.webp'],
 reef:['match-art/current.webp','puzzle-art/coral.webp'],
 library:['match-art/studio.webp','puzzle-art/library.webp'],
 bakery:['puzzle-art/bakery.webp','puzzle-art/color-bakery-thumb.webp'],
 snow:['puzzle-art/snow.webp','puzzle-art/camp.webp'],
 moon:['star-art/world-mars.webp','star-art/world-nebula.webp'],
 lanterns:['puzzle-art/sky-balloons.webp','match-art/bay.webp'],
 camp:['match-art/trail.webp','puzzle-art/camp.webp']
};

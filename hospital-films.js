const HOSPITAL_MOVIES = [
  {
    "id": "blood",
    "group": "body",
    "minAge": 7,
    "title": [
      "رحلة الدم",
      "Blood on the move"
    ],
    "poster": "hospital-art/library/blood.webp",
    "seconds": 30
  },
  {
    "id": "bones",
    "group": "body",
    "minAge": 7,
    "title": [
      "عظامي وعضلاتي",
      "My bones and muscles"
    ],
    "poster": "hospital-art/library/bones.webp",
    "seconds": 30
  },
  {
    "id": "brain",
    "group": "body",
    "minAge": 7,
    "title": [
      "كيف يتواصل دماغي؟",
      "How does my brain communicate?"
    ],
    "poster": "hospital-art/library/brain.webp",
    "seconds": 30
  },
  {
    "id": "kidney",
    "group": "body",
    "minAge": 7,
    "title": [
      "ماذا تفعل كليتاي؟",
      "What do my kidneys do?"
    ],
    "poster": "hospital-art/library/kidney.webp",
    "seconds": 45
  },
  {
    "id": "lungs",
    "group": "body",
    "minAge": 7,
    "title": [
      "كيف أتنفّس؟",
      "How do I breathe?"
    ],
    "poster": "hospital-art/library/lungs.webp",
    "seconds": 30
  },
  {
    "id": "skin",
    "group": "body",
    "minAge": 7,
    "title": [
      "جلدي يحميني",
      "My skin protects me"
    ],
    "poster": "hospital-art/library/skin.webp",
    "seconds": 30
  },
  {
    "id": "tummy",
    "group": "body",
    "minAge": 7,
    "title": [
      "رحلة الطعام في جسمي",
      "Food's journey through my body"
    ],
    "poster": "hospital-art/library/tummy.webp",
    "seconds": 30
  },
  {
    "id": "pain",
    "group": "hospital",
    "minAge": 7,
    "title": [
      "كيف أحكي عن الألم؟",
      "How can I talk about pain?"
    ],
    "poster": "hospital-art/library/pain.webp",
    "seconds": 25
  },
  {
    "id": "xray",
    "group": "hospital",
    "minAge": 7,
    "title": [
      "صورة من داخل جسمي",
      "A picture from inside my body"
    ],
    "poster": "hospital-art/library/xray.webp",
    "seconds": 50
  },
  {
    "id": "drip",
    "group": "hospital",
    "minAge": 7,
    "title": [
      "كيف يعمل المغذّي؟",
      "How does an IV work?"
    ],
    "poster": "hospital-art/library/drip.webp",
    "seconds": 35
  },
  {
    "id": "team",
    "group": "hospital",
    "minAge": 7,
    "title": [
      "مين بيساعدني بالمستشفى؟",
      "Who helps me at the hospital?"
    ],
    "poster": "hospital-art/library/team.webp",
    "seconds": 25
  },
  {
    "id": "cough",
    "group": "habits",
    "minAge": 7,
    "title": [
      "الكحّة والعطسة",
      "Coughs and sneezes"
    ],
    "poster": "hospital-art/library/cough.webp",
    "seconds": 25
  },
  {
    "id": "move",
    "group": "habits",
    "minAge": 7,
    "title": [
      "أتحرّك على راحتي",
      "Moving at my own pace"
    ],
    "poster": "hospital-art/library/move.webp",
    "seconds": 25
  },
  {
    "id": "plate",
    "group": "habits",
    "minAge": 7,
    "title": [
      "ماذا يوجد في طبقي؟",
      "What's on my plate?"
    ],
    "poster": "hospital-art/library/plate.webp",
    "seconds": 25
  },
  {
    "id": "water",
    "group": "habits",
    "minAge": 7,
    "title": [
      "الماء وخطّة الشرب",
      "Water and my drinking plan"
    ],
    "poster": "hospital-art/library/water.webp",
    "seconds": 25
  },
  {
    "id": "prevent",
    "group": "habits",
    "minAge": 7,
    "title": [
      "عادات تساعدنا نحمي بعض",
      "Small habits that protect us"
    ],
    "poster": "hospital-art/library/prevent.webp",
    "seconds": 25
  },
  {
    "id": "sleep",
    "group": "habits",
    "minAge": 7,
    "title": [
      "ما الذي يساعدني قبل النوم؟",
      "What helps me at bedtime?"
    ],
    "poster": "hospital-art/library/sleep.webp",
    "seconds": 25
  },
  {
    "id": "sugar",
    "group": "habits",
    "minAge": 7,
    "title": [
      "كيف أختار وجبتي الخفيفة؟",
      "Choosing my snack"
    ],
    "poster": "hospital-art/library/sugar.webp",
    "seconds": 25
  },
  {
    "id": "wash",
    "group": "habits",
    "minAge": 7,
    "title": [
      "كيف أغسل يديّ؟",
      "How do I wash my hands?"
    ],
    "poster": "hospital-art/library/wash.webp",
    "seconds": 40
  },
  {
    "id": "when",
    "group": "habits",
    "minAge": 7,
    "title": [
      "متى أغسل يديّ؟",
      "When should I wash my hands?"
    ],
    "poster": "hospital-art/library/when.webp",
    "seconds": 25
  },
  {
    "id": "feelings",
    "group": "feelings",
    "minAge": 7,
    "title": [
      "شو جواي اليوم؟",
      "What am I feeling today?"
    ],
    "poster": "hospital-art/library/feelings.webp",
    "seconds": 30,
    "chapters": [
      [
        0,
        "شو جواي؟",
        "My feelings"
      ],
      [
        5,
        "أكتر من شعور",
        "More than one feeling"
      ],
      [
        10,
        "أختار وجهًا",
        "Choose a face"
      ],
      [
        15,
        "أرسم بطريقتي",
        "Draw my way"
      ],
      [
        22,
        "مشاعري",
        "My Feelings"
      ],
      [
        26,
        "إذا حبيت أحكي",
        "If I want to talk"
      ]
    ]
  },
  {
    "id": "fear",
    "group": "feelings",
    "minAge": 7,
    "title": [
      "لما أخاف من تركيب المغذّي",
      "When I am afraid of an IV"
    ],
    "poster": "hospital-art/library/fear.webp",
    "seconds": 36,
    "chapters": [
      [
        0,
        "قبل ما نبدأ",
        "Before we start"
      ],
      [
        6,
        "تجهيز المغذّي",
        "Preparing the IV"
      ],
      [
        12,
        "تنظيف الجلد",
        "Cleaning"
      ],
      [
        18,
        "الإبرة والأنبوب",
        "Needle and soft tube"
      ],
      [
        24,
        "التثبيت",
        "Dressing"
      ],
      [
        30,
        "أخبر فريقي",
        "Tell my team"
      ]
    ]
  },
  {
    "id": "sad",
    "group": "feelings",
    "minAge": 7,
    "title": [
      "اليوم أنا زعلان",
      "Today I feel sad"
    ],
    "poster": "hospital-art/library/sad.webp",
    "seconds": 30,
    "chapters": [
      [
        0,
        "اليوم أنا زعلان",
        "Feeling sad"
      ],
      [
        6,
        "آخد وقتي",
        "Take my time"
      ],
      [
        12,
        "أعبّر بطريقتي",
        "Express myself"
      ],
      [
        19,
        "أطلب المساندة",
        "Ask for support"
      ],
      [
        25,
        "أحكي لفريقي",
        "Tell my care team"
      ]
    ]
  }
];
const hospitalCues = {
  "blood": [
    [
      0,
      [
        "القلب",
        "مع كل نبضة، يدفع قلبك الدم في الأوعية.",
        "Heart",
        "Each heartbeat pushes blood through vessels."
      ]
    ],
    [
      5,
      [
        "داخل وعاء دموي",
        "تعال نقترب من الدم المتحرّك.",
        "Inside a vessel",
        "Let’s look closer at the flowing blood."
      ]
    ],
    [
      10,
      [
        "كريّات الدم الحمراء",
        "تحمل الأكسجين من الرئتين إلى الجسم.",
        "Red blood cells",
        "They carry oxygen from your lungs to your body."
      ]
    ],
    [
      15,
      [
        "وعاء دموي صغير",
        "يعبر الأكسجين جداره إلى الخلايا القريبة.",
        "Capillary",
        "Oxygen crosses its wall to reach nearby cells."
      ]
    ],
    [
      20,
      [
        "كريّات الدم البيضاء",
        "تساعد جسمك في مقاومة العدوى.",
        "White blood cells",
        "They help your body fight infections."
      ]
    ],
    [
      25,
      [
        "الصفائح الدموية",
        "تتجمّع عند الجرح لتساعد على وقف الدم.",
        "Platelets",
        "They gather at a cut to help stop bleeding."
      ]
    ]
  ],
  "bones": [
    [
      0,
      [
        "أين ينثني ذراعي؟",
        "عظامي تسند جسمي. هل ترى مرفقي؟",
        "Where does my arm bend?",
        "My bones support me. Can you spot my elbow?"
      ]
    ],
    [
      5,
      [
        "لنقترب من المرفق",
        "هنا تلتقي عظام ذراعي.",
        "A closer look",
        "My arm bones meet at my elbow."
      ]
    ],
    [
      10,
      [
        "مثل مفصّل الباب",
        "يسمح لي المرفق بثني ذراعي ومدّها.",
        "Like a door hinge",
        "My elbow lets my arm bend and straighten."
      ]
    ],
    [
      15,
      [
        "ما الذي يشدّ العظم؟",
        "يربط الوتر العضلة بالعظم مثل حبل قوي.",
        "What pulls the bone?",
        "A tendon joins muscle to bone like a strong cord."
      ]
    ],
    [
      20,
      [
        "عندما أثني ذراعي",
        "تقصر العضلة وتشدّ العظم عن طريق الوتر.",
        "When I bend my arm",
        "The muscle shortens and pulls through the tendon."
      ]
    ],
    [
      25,
      [
        "ها هي التفاحة!",
        "يتحرّك ساعدي فتقترب التفاحة منّي.",
        "Here comes the apple!",
        "As my forearm moves, it brings the apple closer."
      ]
    ]
  ],
  "brain": [
    [
      0,
      [
        "رأيتُ تفاحة!",
        "تلتقط عيني الضوء القادم من التفاحة.",
        "I see an apple!",
        "My eye picks up light from the apple."
      ]
    ],
    [
      5,
      [
        "رسالة من عيني",
        "ترسل عيني رسالة إلى دماغي عبر عصب.",
        "A message from my eye",
        "A nerve carries the message to my brain."
      ]
    ],
    [
      10,
      [
        "عرفتُها!",
        "يفهم دماغي الرسالة. هذه تفاحة حمراء.",
        "I know it!",
        "My brain makes sense of it. A red apple!"
      ]
    ],
    [
      15,
      [
        "هل ألتقطها؟",
        "أقرّر أن أمدّ يدي نحوها.",
        "Shall I pick it up?",
        "I decide to reach for the apple."
      ]
    ],
    [
      20,
      [
        "رسالة إلى يدي",
        "تصل أوامر دماغي عبر الأعصاب إلى عضلاتي.",
        "A message to my hand",
        "Nerves carry signals to my muscles."
      ]
    ],
    [
      25,
      [
        "أمسكتُ بها!",
        "تحرّك العضلات أصابعي حول التفاحة.",
        "Got it!",
        "My muscles move my fingers around the apple."
      ]
    ]
  ],
  "cough": [
    [
      0,
      [
        "أشعر بعطسة!",
        "قد تخرج قطرات صغيرة مع العطس أو السعال.",
        "A sneeze is coming!",
        "Coughs and sneezes can spread tiny droplets."
      ]
    ],
    [
      5,
      [
        "معي منديل",
        "أغطّي أنفي وفمي بالمنديل.",
        "I have a tissue",
        "I cover my nose and mouth with it."
      ]
    ],
    [
      10,
      [
        "بعدها مباشرة",
        "أرمي المنديل المستعمل في سلّة المهملات.",
        "Right after",
        "I put the used tissue straight into the bin."
      ]
    ],
    [
      15,
      [
        "وإذا لم أجد منديلًا؟",
        "أعطس في ثنية مرفقي، بعيدًا عن يدي.",
        "No tissue handy?",
        "I sneeze into my elbow to keep my hands clean."
      ]
    ],
    [
      20,
      [
        "والآن يداي",
        "أغسلهما بالماء والصابون.",
        "Now my hands",
        "I wash them with soap and water."
      ]
    ]
  ],
  "drip": [
    [
      0,
      [
        "المغذّي بجانب سريري",
        "قد يعطيني هذا الكيس سوائل أو دواءً.",
        "The IV by my bed",
        "The bag can give me fluid or medicine."
      ]
    ],
    [
      5,
      [
        "تتبّع القطرة",
        "ينزل السائل من الكيس في أنبوب رفيع.",
        "Follow the drop",
        "Fluid flows from the bag down a thin tube."
      ]
    ],
    [
      10,
      [
        "مَنْ ينظّم السرعة؟",
        "قد يستخدم الفريق مضخّة تضبط كمّية السائل.",
        "Who sets the speed?",
        "The team may use a pump to control the flow."
      ]
    ],
    [
      15,
      [
        "على ظهر يدي",
        "يثبّت اللاصق الأنبوب الصغير في مكانه.",
        "On the back of my hand",
        "A dressing holds the tiny tube in place."
      ]
    ],
    [
      20,
      [
        "تحت الجلد",
        "بعد الوخزة، تخرج الإبرة ويبقى أنبوب ليّن في الوريد.",
        "Under the skin",
        "After a pinch, the needle comes out. A soft tube stays."
      ]
    ],
    [
      25,
      [
        "إلى أين يذهب السائل؟",
        "يدخل الوريد من طرف الأنبوب ويحمله الدم معه.",
        "Where does the fluid go?",
        "It leaves the tube and travels with my blood."
      ]
    ],
    [
      30,
      [
        "أنادي الممرّضة فورًا",
        "إذا شعرت بحرقة أو رأيت انتفاخًا، أخبرها ولا ألمس المضخّة.",
        "I call my nurse right away",
        "If it burns or swells, I tell my nurse and leave the pump alone."
      ]
    ]
  ],
  "kidney": [
    [
      0,
      [
        "كُليتان تشبهان حبّتَي فاصولياء",
        "تعملان على تنظيف دمي طوال اليوم.",
        "Two bean-shaped helpers",
        "My kidneys clean my blood all day."
      ]
    ],
    [
      5,
      [
        "ما الذي يصل إليهما؟",
        "يحمل الدم ماءً وفضلات لا يحتاجها جسمي.",
        "What comes in?",
        "Blood brings water and waste my body makes."
      ]
    ],
    [
      10,
      [
        "مصفاة صغيرة",
        "في كلّ كلية مصافٍ صغيرة جدًّا.",
        "Tiny filters",
        "Each kidney has many tiny filters."
      ]
    ],
    [
      15,
      [
        "ماذا يمرّ منها؟",
        "يمرّ الماء والفضلات. تبقى كريّات الدم.",
        "What slips through?",
        "Water and waste pass through. Blood cells stay in."
      ]
    ],
    [
      20,
      [
        "نستعيد الماء",
        "يرجع معظم الماء إلى الدم. يبقى بعضه مع الفضلات.",
        "Water comes back",
        "Most water returns to the blood. Some stays behind."
      ]
    ],
    [
      25,
      [
        "رحلة البول",
        "ينزل الماء الزائد والفضلات كبول إلى المثانة.",
        "Where does urine go?",
        "Extra water and waste go to the bladder as urine."
      ]
    ]
  ],
  "lungs": [
    [
      0,
      [
        "الشهيق",
        "يدخل الهواء عبر القصبة الهوائية.",
        "Breathing in",
        "Air flows down your windpipe."
      ]
    ],
    [
      5,
      [
        "الشُّعب الهوائية",
        "يتفرّع طريق الهواء إلى أنابيب أصغر.",
        "Bronchi",
        "The airways branch into smaller tubes."
      ]
    ],
    [
      10,
      [
        "كيس هواء صغير",
        "اسمه حُوَيصلة. بجانبه وعاء دموي رفيع.",
        "Alveolus",
        "A tiny air sac sits beside a tiny blood vessel."
      ]
    ],
    [
      15,
      [
        "الأكسجين",
        "ينتقل من الحُوَيصلة إلى الدم.",
        "Oxygen",
        "Oxygen moves from the air sac into the blood."
      ]
    ],
    [
      20,
      [
        "ثاني أكسيد الكربون",
        "ينتقل من الدم إلى الحُوَيصلة.",
        "Carbon dioxide",
        "Carbon dioxide moves from blood into the air sac."
      ]
    ],
    [
      25,
      [
        "الزفير",
        "يخرج الهواء حاملًا ثاني أكسيد الكربون.",
        "Breathing out",
        "Air carries carbon dioxide out of your lungs."
      ]
    ]
  ],
  "move": [
    [
      0,
      [
        "كيف أشعر اليوم؟",
        "أسأل فريقي أيّ حركة تناسبني اليوم.",
        "How do I feel today?",
        "I ask my team which movements are safe today."
      ]
    ],
    [
      5,
      [
        "حركة صغيرة",
        "إذا ناسبتني، أفتح أصابعي وأضمّها برفق.",
        "A tiny movement",
        "If it feels right, I spread my fingers and relax them."
      ]
    ],
    [
      10,
      [
        "على راحتي",
        "قد أختار التمدّد وأنا جالس.",
        "At my own pace",
        "I might stretch while sitting down."
      ]
    ],
    [
      15,
      [
        "خطوات قصيرة",
        "إذا سمح فريقي، أمشي قليلًا مع شخص كبير.",
        "Small steps",
        "If my team agrees, I can walk a little with an adult."
      ]
    ],
    [
      20,
      [
        "أحتاج استراحة",
        "إذا تألّمت أو شعرت بدوار، أتوقّف وأخبر شخصًا كبيرًا.",
        "Time for a break",
        "If I hurt or feel dizzy, I stop and tell an adult."
      ]
    ]
  ],
  "pain": [
    [
      0,
      [
        "الألم يستحقّ أن يُسمع",
        "إذا تألّمت، أخبر شخصًا كبيرًا أو فريق الرعاية الآن.",
        "Speak up about pain",
        "If I hurt, I tell an adult or my care team now."
      ]
    ],
    [
      5,
      [
        "أين يؤلمني؟",
        "أشير إلى المكان على جسمي أو على رسمة.",
        "Where does it hurt?",
        "I point to the spot on my body or on a drawing."
      ]
    ],
    [
      10,
      [
        "كيف أشعر به؟",
        "هل هو مثل وخزة أم ضغط؟ أصفه بكلماتي.",
        "What does it feel like?",
        "A prick or a squeeze? I use my own words."
      ]
    ],
    [
      15,
      [
        "كم يؤلمني؟",
        "أستطيع أن أقول قليلًا أو كثيرًا أو لست متأكّدًا.",
        "How much does it hurt?",
        "I can say a little, a lot, or I’m not sure."
      ]
    ],
    [
      20,
      [
        "ماذا تغيّر؟",
        "أخبرهم إذا خفّ الألم أو بقي أو زاد.",
        "What changed?",
        "I tell them if it feels better, the same or worse."
      ]
    ]
  ],
  "plate": [
    [
      0,
      [
        "ما في طبقي؟",
        "قد يختلف طبقي عن طبق صديقي. أتّبع خطّتي.",
        "On my plate",
        "My plate may look different. I follow my care plan."
      ]
    ],
    [
      5,
      [
        "الأرزّ",
        "يعطيني طاقة لأفكّر وألعب.",
        "Rice",
        "Rice gives me energy to think and play."
      ]
    ],
    [
      10,
      [
        "الدجاج",
        "فيه بروتين يساعد جسمي على النموّ وإصلاح الأنسجة.",
        "Chicken",
        "Its protein helps my body grow and repair itself."
      ]
    ],
    [
      15,
      [
        "الخضار",
        "تزوّدني بفيتامينات يحتاجها جسمي.",
        "Vegetables",
        "They give me vitamins my body needs."
      ]
    ],
    [
      20,
      [
        "أخبر أهلي",
        "إذا شبعت أو صَعُب عليّ الأكل، أخبرهم.",
        "I tell my family",
        "I tell them if I am full or eating feels hard."
      ]
    ]
  ],
  "prevent": [
    [
      0,
      [
        "كيف نحمي بعضنا؟",
        "عادات صغيرة تساعد على تقليل انتقال الجراثيم.",
        "Looking out for each other",
        "Small habits help slow the spread of germs."
      ]
    ],
    [
      5,
      [
        "كوب خاصّ بي",
        "أستخدم كوبي وأترك لصديقي كوبه.",
        "My own cup",
        "I use my cup and my friend uses theirs."
      ]
    ],
    [
      10,
      [
        "قبل أن آكل",
        "أغسل يديّ بالماء والصابون.",
        "Before eating",
        "I wash my hands with soap and water."
      ]
    ],
    [
      15,
      [
        "عند السعال",
        "أغطّي فمي وأنفي بمنديل أو بمرفقي.",
        "When I cough",
        "I cover my mouth and nose with a tissue or elbow."
      ]
    ],
    [
      20,
      [
        "إذا شعرت بالمرض",
        "أخبر شخصًا كبيرًا وأسأل فريقي ماذا أفعل.",
        "If I feel ill",
        "I tell an adult and ask my team what to do."
      ]
    ]
  ],
  "skin": [
    [
      0,
      [
        "الجلد",
        "يغطي جسمك ويساعد على حمايته.",
        "Skin",
        "Your skin covers and protects your body."
      ]
    ],
    [
      5,
      [
        "تحت السطح",
        "لننظر من الجانب. أين يتكوّن العرق؟",
        "Beneath the surface",
        "Let’s look from the side. Where is sweat made?"
      ]
    ],
    [
      10,
      [
        "أين يبدأ العرق؟",
        "عندما تشعر بالحرّ، تصنع هذه الغدّة العرق.",
        "Sweat gland",
        "When you get hot, this gland makes sweat."
      ]
    ],
    [
      15,
      [
        "قناة العرق",
        "يتحرّك العرق داخل أنبوب رفيع.",
        "Sweat duct",
        "Sweat travels through a thin tube."
      ]
    ],
    [
      20,
      [
        "المَسام",
        "يخرج العرق من فتحة صغيرة على الجلد.",
        "Pore",
        "Sweat comes out through a tiny opening."
      ]
    ],
    [
      25,
      [
        "التبخّر",
        "عندما يتبخّر العرق، يبرد جلدك.",
        "Evaporation",
        "As sweat turns into water vapour, your skin cools."
      ]
    ]
  ],
  "sleep": [
    [
      0,
      [
        "حان وقت الهدوء",
        "يمكنني اختيار عادة مريحة قبل النوم.",
        "Winding down",
        "I can choose a calming bedtime habit."
      ]
    ],
    [
      5,
      [
        "أودّع الشاشة",
        "أطلب من أهلي وضع الهاتف جانبًا.",
        "Goodnight, screen",
        "I ask my family to put the phone away."
      ]
    ],
    [
      10,
      [
        "قصّة قصيرة",
        "أختار حكاية يقرؤها لي شخص أحبّه.",
        "A short story",
        "I choose a story for someone I love to read."
      ]
    ],
    [
      15,
      [
        "ضوء أهدأ",
        "أطلب تخفيف الضوء إن أمكن.",
        "Softer light",
        "I ask to dim the lights if possible."
      ]
    ],
    [
      20,
      [
        "إذا لم أرتح",
        "أخبر أهلي أو الممرّضة إذا أقلقني شيء أو آلمني.",
        "If I feel uncomfortable",
        "I tell my family or nurse if I’m worried or in pain."
      ]
    ]
  ],
  "sugar": [
    [
      0,
      [
        "وقت وجبة خفيفة؟",
        "أسأل عن الخيارات المناسبة لخطّتي.",
        "Snack time?",
        "I ask which choices fit my plan."
      ]
    ],
    [
      5,
      [
        "ماذا أحبّ؟",
        "قد أختار فاكهة أو لبنًا إذا ناسبا خطّتي.",
        "What do I like?",
        "Fruit or yoghurt might fit my plan."
      ]
    ],
    [
      10,
      [
        "أختار القوام",
        "هل أفضّل شيئًا طريًّا أم مقرمشًا اليوم؟",
        "Choosing a texture",
        "Would I prefer soft or crunchy today?"
      ]
    ],
    [
      15,
      [
        "إذا صَعُب البلع",
        "أتوقّف وأخبر شخصًا كبيرًا فورًا.",
        "If swallowing is hard",
        "I stop and tell an adult right away."
      ]
    ],
    [
      20,
      [
        "رأيي مهمّ",
        "أستطيع أن أقول «أفضّل شيئًا آخر».",
        "My choice matters",
        "I can say, “I’d prefer something else.”"
      ]
    ]
  ],
  "team": [
    [
      0,
      [
        "مَن حولي؟",
        "أستطيع أن أسأل كلّ شخص عن اسمه وعمله.",
        "Who is here?",
        "I can ask each person their name and what they do."
      ]
    ],
    [
      5,
      [
        "الممرّضة",
        "أخبرها كيف أشعر، وأطلب المساعدة عند الألم.",
        "Nurse",
        "I tell my nurse how I feel and ask for help with pain."
      ]
    ],
    [
      10,
      [
        "الطبيب",
        "أسأله عن خطّتي. ماذا سنفعل اليوم؟",
        "Doctor",
        "I can ask about my plan. What will we do today?"
      ]
    ],
    [
      15,
      [
        "فنيّ التصوير",
        "يريني أين أقف أو أستلقي لالتقاط الصورة.",
        "Imaging technologist",
        "They show me where to stand or lie for a picture."
      ]
    ],
    [
      20,
      [
        "لي دور أيضًا",
        "أستطيع أن أقول «اشرح لي مرّة أخرى، من فضلك».",
        "I have a part too",
        "I can say, “Please explain that again.”"
      ]
    ]
  ],
  "tummy": [
    [
      0,
      [
        "لقمة تفاح",
        "تقطّع أسناني اللقمة ويرطّبها اللعاب.",
        "A bite of apple",
        "My teeth break it up. Saliva makes it moist."
      ]
    ],
    [
      5,
      [
        "بعد أن أبلع",
        "يدفع المريء اللقمة إلى المعدة.",
        "When I swallow",
        "A tube called the oesophagus pushes food down."
      ]
    ],
    [
      10,
      [
        "في المعدة",
        "تعجن المعدة الطعام وتخلطه بعصارات الهضم.",
        "In my stomach",
        "My stomach churns food with digestive juices."
      ]
    ],
    [
      15,
      [
        "الأمعاء الدقيقة",
        "يتفتّت الطعام أكثر إلى أجزاء صغيرة جدًّا.",
        "Small intestine",
        "Food breaks down into even smaller parts."
      ]
    ],
    [
      20,
      [
        "ما الذي يستفيد منه جسمي؟",
        "تعبر مغذّيات مثل السكّر من الأمعاء إلى الدم.",
        "What can my body use?",
        "Nutrients like simple sugars pass into my blood."
      ]
    ],
    [
      25,
      [
        "ما الذي يبقى؟",
        "تمتصّ الأمعاء الغليظة الماء ويتكوّن البراز.",
        "What is left?",
        "The large intestine takes up water. Stool forms."
      ]
    ]
  ],
  "wash": [
    [
      0,
      [
        "نبدأ بالماء",
        "أبلّل يديّ بماء جارٍ نظيف.",
        "Start with water",
        "I wet my hands under clean running water."
      ]
    ],
    [
      5,
      [
        "الصابون",
        "أضع الصابون وأفرك يديّ لتظهر الرغوة.",
        "Add soap",
        "I rub my hands together to make bubbles."
      ]
    ],
    [
      10,
      [
        "نفرك عشرين ثانية على الأقلّ",
        "أبدأ براحتي يديّ. تابع الدائرة معي.",
        "Scrub for at least 20 seconds",
        "I start with my palms. Follow the circle."
      ]
    ],
    [
      15,
      [
        "ظهر اليدين",
        "أفرك ظهر كلّ يد.",
        "Backs of hands",
        "I rub the back of each hand."
      ]
    ],
    [
      20,
      [
        "بين الأصابع",
        "أمرّر الرغوة بين أصابعي.",
        "Between fingers",
        "I work the bubbles between my fingers."
      ]
    ],
    [
      25,
      [
        "تحت الأظافر",
        "أفرك أطراف أصابعي في راحة يدي.",
        "Under nails",
        "I rub my fingertips against my palm."
      ]
    ],
    [
      30,
      [
        "الشطف",
        "أزيل الصابون بماء جارٍ نظيف.",
        "Rinse",
        "I rinse the soap away under running water."
      ]
    ],
    [
      35,
      [
        "التجفيف",
        "أجفّف يديّ بمنشفة نظيفة.",
        "Dry",
        "I dry my hands with a clean towel."
      ]
    ]
  ],
  "water": [
    [
      0,
      [
        "لماذا نحتاج الماء؟",
        "يساعد الماء أجسامنا على ضبط حرارتها.",
        "Why water?",
        "Water helps our bodies manage temperature."
      ]
    ],
    [
      5,
      [
        "خطّة الشرب",
        "أسأل فريقي عن الكمّية التي تناسبني.",
        "My drinking plan",
        "I ask my team how much is right for me."
      ]
    ],
    [
      10,
      [
        "كيف أتذكّر؟",
        "أطلب من أهلي تذكيري بأوقات الشرب في خطّتي.",
        "How can I remember?",
        "My family can remind me when it’s time to drink."
      ]
    ],
    [
      15,
      [
        "رشفة صغيرة",
        "إذا سُمح لي بالشرب، آخذ وقتي.",
        "A small sip",
        "If drinking is allowed, I can take my time."
      ]
    ],
    [
      20,
      [
        "إذا شعرت بالعطش",
        "أخبر فريقي، خصوصًا إذا كانت كمّية الشرب محدّدة.",
        "Feeling thirsty?",
        "I tell my team, especially if I have a fluid limit."
      ]
    ]
  ],
  "when": [
    [
      0,
      [
        "متى أغسل يديّ؟",
        "لنبحث عن أوقات الغسل في يومي.",
        "When should I wash?",
        "Let’s spot handwashing times in my day."
      ]
    ],
    [
      5,
      [
        "قبل الأكل",
        "أغسل يديّ قبل لمس طعامي.",
        "Before I eat",
        "I wash before touching my food."
      ]
    ],
    [
      10,
      [
        "بعد الحمّام",
        "أغسلهما بعد استخدام المرحاض.",
        "After the toilet",
        "I wash after using the toilet."
      ]
    ],
    [
      15,
      [
        "بعد العطس",
        "أغسلهما بعد السعال أو تنظيف أنفي أيضًا.",
        "After sneezing",
        "I also wash after coughing or blowing my nose."
      ]
    ],
    [
      20,
      [
        "بعد لمس حيوان",
        "أغسل يديّ بعد اللعب مع حيواني الأليف.",
        "After touching an animal",
        "I wash after playing with my pet."
      ]
    ]
  ],
  "xray": [
    [
      0,
      [
        "أيّ جهاز سأرى؟",
        "هذه أربعة أمثلة. اسأل فريقك أيّ صورة تحتاج.",
        "Which scanner will I see?",
        "Here are four examples. Ask which one you need."
      ]
    ],
    [
      5,
      [
        "الأشعّة السينيّة",
        "لصورة الصدر قد أقف أمام لوح وأبقى ثابتًا.",
        "Chest X-ray",
        "I may stand still with my chest against a panel."
      ]
    ],
    [
      10,
      [
        "صورة سريعة",
        "قد يطلبون منّي حبس نَفَسي لحظة. ها هي أضلعي!",
        "A quick picture",
        "I may need to hold my breath briefly. There are my ribs!"
      ]
    ],
    [
      15,
      [
        "السونار",
        "أستلقي ويضعون جلًّا على بطني. قد يكون باردًا.",
        "Ultrasound",
        "I lie down. The gel on my tummy may feel cool."
      ]
    ],
    [
      20,
      [
        "مسبار صغير",
        "يتحرّك فوق الجلّ. تصنع الموجات الصوتية صورة.",
        "A small probe",
        "It slides over the gel. Sound waves make a picture."
      ]
    ],
    [
      25,
      [
        "التصوير الطبقي",
        "أستلقي على سرير أمام حلقة كبيرة وقصيرة.",
        "CT scan",
        "I lie on a table by a big, short ring."
      ]
    ],
    [
      30,
      [
        "يمرّ السرير عبر الحلقة",
        "أثبت قليلًا. يجمع الحاسوب صور الأشعّة السينيّة.",
        "Through the ring",
        "I stay still. A computer puts X-ray pictures together."
      ]
    ],
    [
      35,
      [
        "الرنين المغناطيسي",
        "فيه مغناطيس قوي. يفحص الفريق أيّ معدن معي.",
        "MRI scan",
        "It uses a strong magnet. Staff check for metal first."
      ]
    ],
    [
      40,
      [
        "داخل النفق",
        "يتحرّك السرير إلى الداخل. أرتدي واقيات للأذنين.",
        "Into the tunnel",
        "The table slides in. I wear ear protection."
      ]
    ],
    [
      45,
      [
        "قد أسمع طرقًا عاليًا",
        "أبقى ثابتًا. أسأل قبل البدء كيف أنادي الفريق.",
        "I may hear loud knocks",
        "I keep still. Before we start, I ask how to call for help."
      ]
    ]
  ],
  "factory": [
    [
      0.0,
      [
        "مصنع المشاعر",
        "آلة الألوان تنتظر أوّل شعور. هل نبدأ؟",
        "The Feelings Factory",
        "The colour machine is waiting. Ready?"
      ]
    ],
    [
      6.0,
      [
        "فرحة صغيرة",
        "ضحكت مع صديقي فاخترتُ الأصفر.",
        "A little joy",
        "I laughed with my friend and picked yellow."
      ]
    ],
    [
      12.0,
      [
        "أشتاق إلى بيتي",
        "اليوم أختار الأزرق لحزني.",
        "Missing home",
        "Today I’ll give my sadness a shade of blue."
      ]
    ],
    [
      18.0,
      [
        "حين أغضب",
        "أختار الأحمر وأرسم خطًّا متعرّجًا.",
        "When I’m angry",
        "I choose red and draw a zigzag."
      ]
    ],
    [
      24.0,
      [
        "الخوف له مكان",
        "سأعطي خوفي نقطة بنفسجية.",
        "Fear belongs too",
        "I’ll give my fear a purple dot."
      ]
    ],
    [
      30.0,
      [
        "لوني يتغيّر",
        "قد أختار لونًا آخر غدًا. وأنت؟",
        "Colours can change",
        "I might choose differently tomorrow. And you?"
      ]
    ],
    [
      36.0,
      [
        "أكثر من شعور",
        "في لوحتي مكان لها كلّها.",
        "More than one feeling",
        "There’s room for all of them in my picture."
      ]
    ],
    [
      42.0,
      [
        "أيّ لون يشبه يومك؟",
        "يمكنك اختيار لون أو عدّة ألوان.",
        "What colour is your day?",
        "Pick one colour or as many as you like."
      ]
    ]
  ],
  "letters": [
    [
      0.0,
      [
        "رسائل من القلب",
        "عندي كلام يصعب عليّ قوله.",
        "Messages from the Heart",
        "Some words are hard to say out loud."
      ]
    ],
    [
      6.0,
      [
        "سأرسم رسالة",
        "قلب صغير يعني أنّني أحبّك.",
        "I’ll draw a message",
        "A little heart means “I love you.”"
      ]
    ],
    [
      12.0,
      [
        "تخيّل معي",
        "نطوي الورقة فتصير طائرًا!",
        "Imagine with me",
        "Fold the paper into a bird!"
      ]
    ],
    [
      18.0,
      [
        "الطائر الأوّل",
        "اشتقتُ لك. هل نقرأ قصّة معًا؟",
        "The first bird",
        "“I miss you. Can we read together?”"
      ]
    ],
    [
      24.0,
      [
        "الطائر الثاني",
        "أحتاج إلى هدوء. ابقَ بقربي.",
        "The second bird",
        "“I need quiet. Please stay close.”"
      ]
    ],
    [
      30.0,
      [
        "الطائر الثالث",
        "عندي سؤال. هل تسمعني؟",
        "The third bird",
        "“I have a question. Can you listen?”"
      ]
    ],
    [
      36.0,
      [
        "لمن أكتب؟",
        "أختار شخصًا أثق به، أو أحتفظ برسالتي.",
        "Who is it for?",
        "I can choose someone I trust or keep it private."
      ]
    ],
    [
      42.0,
      [
        "رسالتك بطريقتك",
        "ارسم أو اكتب أو قل ما تريد إن أحببت.",
        "Your message, your way",
        "Draw, write or speak if you like."
      ]
    ]
  ],
  "fort": [
    [
      0.0,
      [
        "مخبئي من الوسائد",
        "ماذا لو بنينا ركنًا صغيرًا على ذوقنا؟",
        "My Pillow Fort",
        "What if we built a little corner our way?"
      ]
    ],
    [
      6.0,
      [
        "بطانيّة فوق كرسيّين",
        "طرف هنا، وطرف هناك. صار لنا سقف!",
        "A blanket across two chairs",
        "One end here, one there. Now we have a roof!"
      ]
    ],
    [
      12.0,
      [
        "أرض ناعمة",
        "أختار وسادة كبيرة. وأنت، ماذا تضيف؟",
        "A soft floor",
        "I’ll pick a big cushion. What would you add?"
      ]
    ],
    [
      18.0,
      [
        "نافذة من خيالي",
        "أحبّ منظر البحر. ماذا تحبّ أن ترى؟",
        "My imaginary window",
        "I like the sea. What would you like to see?"
      ]
    ],
    [
      24.0,
      [
        "أغيّر رأيي أحيانًا",
        "هذه المرّة أختار الغابة.",
        "I can change my mind",
        "This time I’ll choose the forest."
      ]
    ],
    [
      30.0,
      [
        "نور صغير",
        "أحبّ ضوءًا خافتًا. كم ضوءًا تريد؟",
        "A little glow",
        "I like a soft glow. How many lights would you like?"
      ]
    ],
    [
      36.0,
      [
        "هل تريد رفيقًا؟",
        "دعوتُ دبّي. ويمكنك تخيّل ركنك لك وحدك.",
        "Want some company?",
        "I invited my bear. You can have your corner to yourself."
      ]
    ],
    [
      42.0,
      [
        "هذا ركني",
        "هل ترسم ركنك أم تحتفظ به في خيالك؟",
        "My own little corner",
        "Would you draw yours or keep it in your imagination?"
      ]
    ]
  ],
  "song": [
    [
      0.0,
      [
        "بطولتي بصوتي",
        "وعدتُ أصدقائي أن أعزف في حفل الحديقة.",
        "Brave in My Own Way",
        "I promised to play at our garden concert."
      ]
    ],
    [
      6.0,
      [
        "اقترب موعد الحفل",
        "أحبّ الموسيقى، لكنني اليوم متعب.",
        "Almost showtime",
        "I love music, but I feel tired today."
      ]
    ],
    [
      12.0,
      [
        "هل سيحزن أصدقائي؟",
        "أخاف أن أخيّب أملهم إن لم أعزف.",
        "Will my friends be sad?",
        "I’m afraid I’ll let them down if I don’t play."
      ]
    ],
    [
      18.0,
      [
        "سأحكي لصديقتي",
        "يا بومة، أحتاج أن أرتاح اليوم.",
        "I’ll tell my friend",
        "“Owl, I need some rest today.”"
      ]
    ],
    [
      24.0,
      [
        "سمعتني البومة",
        "قالت لي إنّ مكاني بينهم محفوظ.",
        "Owl heard me",
        "“You’re part of our band either way,” she said."
      ]
    ],
    [
      30.0,
      [
        "خطّة جديدة",
        "هل تعزفين مكاني؟ أريد أن أستمع.",
        "A new plan",
        "“Will you play my part? I’d like to listen.”"
      ]
    ],
    [
      36.0,
      [
        "الحفل يبدأ",
        "أعزف أحيانًا، وأستمع أحيانًا أخرى.",
        "The concert begins",
        "Sometimes I play. Sometimes I listen."
      ]
    ],
    [
      42.0,
      [
        "بطولتي اليوم",
        "قلتُ ما أحتاجه، وبقيتُ مع أصدقائي.",
        "My brave moment",
        "I said what I needed and stayed with my friends."
      ]
    ]
  ],
  "train": [
    [
      0.0,
      [
        "قطار بيني وبين أختي",
        "كلّ مساء كنّا نبني سكّة في غرفتنا.",
        "A Train Between Us",
        "My sister and I built a railway every evening."
      ]
    ],
    [
      6.0,
      [
        "الليلة في المستشفى",
        "اشتقتُ لأختي ولصوت قطارنا.",
        "Tonight I’m in hospital",
        "I miss my sister and the sound of our train."
      ]
    ],
    [
      12.0,
      [
        "مرّ وقت اللعب",
        "هل ما زالت تتذكّر لعبتنا؟",
        "It’s past playtime",
        "I wonder if she still remembers our game."
      ]
    ],
    [
      18.0,
      [
        "سأخبر أمّي",
        "اشتقتُ لها. هل نسمع صوتها إذا كانت مستعدّة؟",
        "I tell Mum",
        "“I miss her. Could we call if she feels up to it?”"
      ]
    ],
    [
      24.0,
      [
        "ردّت أختي",
        "اشتقتُ لك أيضًا! تركتُ لك آخر قطعة.",
        "My sister answers",
        "“I miss you too! I saved the last piece for you.”"
      ]
    ],
    [
      30.0,
      [
        "كيف ألعب من هنا؟",
        "قالت لي أختي إنّني أستطيع اختيار المحطّة.",
        "How can I play from here?",
        "My sister says I can choose the next stop."
      ]
    ],
    [
      36.0,
      [
        "محطّة دوّار الشمس!",
        "أنا أختار وهي تبني. ها قد وصل القطار!",
        "Sunflower Station!",
        "I choose and she builds. Here comes the train!"
      ]
    ],
    [
      42.0,
      [
        "لعبتنا تنتظرنا",
        "إذا تعبنا، نستطيع إكمالها في يوم آخر.",
        "Our game can wait",
        "If either of us gets tired, we can play another day."
      ]
    ]
  ],
  "ask": [
    [
      0.0,
      [
        "اشرحوا لي أنا كمان",
        "سمعتُ الممرّضة وأمّي تتحدّثان عنّي.",
        "Tell Me Too",
        "I heard my nurse and Mum talking about me."
      ]
    ],
    [
      6.0,
      [
        "ما معنى ضِماد؟",
        "لم أفهم الكلمة، وبدأتُ أقلق.",
        "What’s a dressing?",
        "I didn’t know that word. I started to worry."
      ]
    ],
    [
      12.0,
      [
        "عندي سؤال",
        "ممكن تشرحوا لي أنا كمان؟",
        "I have a question",
        "“Could you explain it to me too?”"
      ]
    ],
    [
      18.0,
      [
        "الممرّضة تشرح",
        "الضِّماد غطاء يحمي الجرح.",
        "My nurse explains",
        "“A dressing is a cover that protects a wound.”"
      ]
    ],
    [
      24.0,
      [
        "ماذا سيحدث أوّلًا؟",
        "سنزيل الغطاء القديم. هل أريك على دبّك؟",
        "What happens first?",
        "“We’ll take off the old cover. Shall I show you on Teddy?”"
      ]
    ],
    [
      30.0,
      [
        "اخترتُ أن أرى",
        "نعم، خطوة واحدة كلّ مرّة، من فضلك.",
        "I choose to watch",
        "“Yes, please. One step at a time.”"
      ]
    ],
    [
      36.0,
      [
        "ما الذي يساعدني؟",
        "أريد أن تمسك أمّي بيدي. وسأخبركم إذا تألّمت.",
        "What would help me?",
        "“I’d like Mum to hold my hand. I’ll tell you if it hurts.”"
      ]
    ],
    [
      42.0,
      [
        "لي دور في الحديث",
        "أستطيع أن أسأل، والكبار يساعدونني في القرار.",
        "I’m part of the conversation",
        "I can ask questions. Grown-ups help me decide."
      ]
    ]
  ],
  "photo": [
    [
      0.0,
      [
        "صورتي، قراري",
        "زارتني صديقتي في المستشفى ورسمنا معًا.",
        "My Photo, My Choice",
        "My friend visited me in hospital. We drew together."
      ]
    ],
    [
      6.0,
      [
        "صورة للصفّ؟",
        "أرادت أن نلتقط صورة ونشاركها مع زملائنا.",
        "A class photo?",
        "She wanted to take a photo and share it with our class."
      ]
    ],
    [
      12.0,
      [
        "تردّدت قليلًا",
        "اشتقتُ إليهم، لكنني لا أريد أن يروا غرفتي.",
        "I hesitated",
        "I missed them, but I didn’t want them to see my room."
      ]
    ],
    [
      18.0,
      [
        "هل أقدر أن أرفض؟",
        "أحببت الزيارة. ولم أرغب في التصوير.",
        "Can I say no?",
        "I loved the visit. I didn’t want a picture."
      ]
    ],
    [
      24.0,
      [
        "قلتُ لها ما أريد",
        "من فضلك، لا تصوّريني ولا تصوّري الغرفة.",
        "I spoke up",
        "“Please don’t take a photo of me or the room.”"
      ]
    ],
    [
      30.0,
      [
        "عندنا فكرة أخرى",
        "ما رأيك أن نريهم الرسم فقط؟",
        "Another idea",
        "“How about showing them just our drawing?”"
      ]
    ],
    [
      36.0,
      [
        "راجعنا الرسم مع أمّي",
        "لا أسماء ولا تفاصيل عن علاجي. واتّفقنا مَن سيراه.",
        "We checked with Mum",
        "No names or care details. We agreed who could see it."
      ]
    ],
    [
      42.0,
      [
        "بقيت الزيارة بيننا",
        "أستطيع أيضًا أن أحتفظ بالرسم لنفسي.",
        "The visit stayed private",
        "I could also have kept the drawing for myself."
      ]
    ]
  ],
  "waiting": [
    [
      0.0,
      [
        "إلى أن تظهر النتيجة",
        "انتهى الفحص، لكنّ النتيجة لم تصل بعد.",
        "While I Wait for Results",
        "The test is over. The result isn’t back yet."
      ]
    ],
    [
      6.0,
      [
        "الدقائق بطيئة",
        "كلّما نظرت إلى الساعة تخيّلت خبرًا سيّئًا.",
        "Time feels slow",
        "Every glance at the clock made me imagine bad news."
      ]
    ],
    [
      12.0,
      [
        "فكرة أم معلومة؟",
        "أنا خائف. لكنّ خوفي لا يخبرني بالنتيجة.",
        "A thought or a fact?",
        "I feel scared. That feeling can’t tell me the result."
      ]
    ],
    [
      18.0,
      [
        "ما الذي أعرفه؟",
        "أعرف أنّ الفحص انتهى. لا أعرف ماذا سيقول الطبيب.",
        "What do I know?",
        "The test is done. I don’t yet know what the doctor will say."
      ]
    ],
    [
      24.0,
      [
        "سؤالي للفريق",
        "مَن سيشرح لي النتيجة؟ ومتى نسأل عنها مجدّدًا؟",
        "A question for my team",
        "“Who will explain the result? When can we check again?”"
      ]
    ],
    [
      30.0,
      [
        "خطّة للانتظار",
        "اتّفقتُ مع أبي أن نسأل الممرّضة بعد الغداء.",
        "A plan for the wait",
        "Dad and I will check with my nurse after lunch."
      ]
    ],
    [
      36.0,
      [
        "ما زلت قلقًا",
        "يا أبي، ابقَ معي. لنكمل اللغز إذا أحببت.",
        "I’m still worried",
        "“Dad, stay with me. Let’s finish our puzzle if you like.”"
      ]
    ],
    [
      42.0,
      [
        "خطوة واحدة الآن",
        "إذا زاد قلقي، أقدر أن أطلب المساعدة الآن.",
        "One step at a time",
        "If my worry grows, I can ask for help right away."
      ]
    ]
  ],
  "school": [
    [
      0.0,
      [
        "مكاني في فريق الصفّ",
        "نُعدّ مجلّة للصفّ. سأرسم غلافها.",
        "My Spot on the Class Team",
        "We’re making a class magazine. I’m drawing the cover."
      ]
    ],
    [
      6.0,
      [
        "يوم طويل",
        "بعد العلاج تعبتُ قبل أن أُكمل الرسم.",
        "A long day",
        "After treatment I felt tired before I could finish."
      ]
    ],
    [
      12.0,
      [
        "موعد التسليم غدًا",
        "هل سأخسر دوري إذا طلبتُ وقتًا؟",
        "It’s due tomorrow",
        "Will I lose my part if I ask for more time?"
      ]
    ],
    [
      18.0,
      [
        "أخبرتُ معلّمتي",
        "أريد المشاركة. هل نقسّم المهمّة؟",
        "I told my teacher",
        "“I want to take part. Could we split the work?”"
      ]
    ],
    [
      24.0,
      [
        "مساحة للاختيار",
        "أختار العنوان أو أرسم جزءًا صغيرًا حين أستطيع.",
        "A choice of roles",
        "I can pick a title or draw a small part when I feel able."
      ]
    ],
    [
      30.0,
      [
        "فكرتي للغلاف",
        "أرسم جبلًا واحدًا ويضيف زميلي الشمس.",
        "My cover idea",
        "I’ll draw one mountain. My classmate can add the sun."
      ]
    ],
    [
      36.0,
      [
        "غلافنا المشترك",
        "جمعنا الرسمتين. وصارت لنا لوحة واحدة.",
        "Our shared cover",
        "We brought both drawings together into one picture."
      ]
    ],
    [
      42.0,
      [
        "وإذا تعبتُ غدًا؟",
        "يمكننا تعديل الخطّة مرّة أخرى. ما زلتُ من الفريق.",
        "What if I’m tired tomorrow?",
        "We can change the plan again. I still belong."
      ]
    ]
  ],
  "weight": [
    [
      0.0,
      [
        "هل أنا السبب؟",
        "سمعتُ أمّي تقول إنّها لم تنم جيّدًا.",
        "Was It My Fault?",
        "I heard Mum say she hadn’t slept well."
      ]
    ],
    [
      6.0,
      [
        "فكرة ثقيلة",
        "كانت معي طوال الليل. هل أنا سبب تعبها؟",
        "A heavy thought",
        "She was with me all night. Did I make her tired?"
      ]
    ],
    [
      12.0,
      [
        "كدتُ أسكت",
        "احتجتُ إلى مساعدتها وخفتُ أن أزعجها.",
        "I almost kept quiet",
        "I needed her help but worried I’d bother her."
      ]
    ],
    [
      18.0,
      [
        "سألتُها",
        "هل تتعبين بسببي عندما أناديك؟",
        "I asked her",
        "“Is it my fault you’re tired when I call you?” "
      ]
    ],
    [
      24.0,
      [
        "جواب أمّي",
        "أحتاج للراحة أحيانًا. وأنت لم تفعل شيئًا خاطئًا.",
        "Mum’s answer",
        "“Sometimes I need rest. You did nothing wrong.”"
      ]
    ],
    [
      30.0,
      [
        "للكبار خطّتهم",
        "سأرتاح قليلًا، وخالتك ستبقى معك.",
        "The adults have a plan",
        "“I’ll rest for a while. Your aunt will stay with you.”"
      ]
    ],
    [
      36.0,
      [
        "طلبتُ ما أحتاجه",
        "خالتي، هل تبقين قربي؟ عندي شيء يقلقني.",
        "I asked for what I needed",
        "“Auntie, could you sit with me? Something’s worrying me.”"
      ]
    ],
    [
      42.0,
      [
        "لا أحملها وحدي",
        "يمكنني طلب المساعدة. راحة الكبار مسؤوليّتهم.",
        "I don’t carry this alone",
        "I can ask for help. Adults can plan their own rest."
      ]
    ]
  ],
  "signal": [
    [
      0.0,
      [
        "لما يتغيّر الألم",
        "بدأ ألم جديد وأنا أرسم. أخبرتُ أبي فورًا.",
        "When Pain Changes",
        "A new pain started as I drew. I told Dad right away."
      ]
    ],
    [
      6.0,
      [
        "الفريق معنا الآن",
        "سألتني الممرّضة أين يؤلمني. أشرتُ إلى بطني.",
        "My nurse is here",
        "She asked where it hurt. I pointed to my tummy."
      ]
    ],
    [
      12.0,
      [
        "أبحث عن وصف",
        "صعب أن أجد كلمة. كأنّ حزامًا يضغط عليّ.",
        "Finding the words",
        "It’s hard to describe. It feels like a tight belt."
      ]
    ],
    [
      18.0,
      [
        "ما الذي تغيّر؟",
        "كان خفيفًا، والآن يزداد. قلتُ لها ذلك فورًا.",
        "What changed?",
        "It was mild. Now it’s getting worse. I told her at once."
      ]
    ],
    [
      24.0,
      [
        "كيف أثّر عليّ؟",
        "كنت أرسم. الآن يصعب عليّ إكمال خطّ واحد.",
        "What got harder?",
        "I was drawing. Now I can barely finish one line."
      ]
    ],
    [
      30.0,
      [
        "حتى لو لم أجد كلمة",
        "أقدر أن أشير أو أقول إنني لا أعرف.",
        "If words don’t come",
        "I can point or say, “I’m not sure.”"
      ]
    ],
    [
      36.0,
      [
        "سؤالي للممرّضة",
        "ماذا ستفعلون الآن؟ ومتى تعودون لتسألوني؟",
        "My question for the nurse",
        "“What happens next? When will you check on me again?”"
      ]
    ],
    [
      42.0,
      [
        "أطلب المساعدة فورًا",
        "مع ألم جديد أو متزايد، أخبر شخصًا كبيرًا أو فريقي حالًا.",
        "Tell someone right away",
        "Tell an adult or your team at once about new or worsening pain."
      ]
    ]
  ],
  "identity": [
    [
      0.0,
      [
        "عندي حكايات ثانية",
        "كلّما اتّصل أصدقائي سألوني عن علاجي.",
        "More to My Story",
        "Every time my friends called, they asked about treatment."
      ]
    ],
    [
      6.0,
      [
        "أفتقد سؤالًا آخر",
        "أحبّ اهتمامهم. وأشتاق للكلام عن هواياتي.",
        "I miss a different question",
        "I like that they care. I miss talking about my hobbies."
      ]
    ],
    [
      12.0,
      [
        "أنا أحبّ الأصوات",
        "أجمع أصوات المطر والطيور لأصنع حكاية.",
        "I love sounds",
        "I collect the sounds of rain and birds to tell a story."
      ]
    ],
    [
      18.0,
      [
        "غيّرتُ الموضوع",
        "شكرًا لسؤالك. هل تسمع أوّل حلقة من برنامجي؟",
        "I changed the subject",
        "“Thanks for asking. Want to hear my first show?”"
      ]
    ],
    [
      24.0,
      [
        "هنا إذاعة الغابة",
        "صوت قطرات على الأوراق. أين يختبئ الطائر؟",
        "You’re listening to Forest Radio",
        "Raindrops on leaves. Where is the bird hiding?"
      ]
    ],
    [
      30.0,
      [
        "صديقي يشارك",
        "قال إنّه يسمع الطائر قرب الجدول. هل سمعته؟",
        "My friend joins in",
        "He hears the bird by the stream. Can you hear it?"
      ]
    ],
    [
      36.0,
      [
        "جاء دوري لأختار",
        "أريد أن نسمّي الحلقة معًا. ما رأيك بلحن المطر؟",
        "My turn to choose",
        "“Let’s name it together. How about Rain Song?”"
      ]
    ],
    [
      42.0,
      [
        "ماذا تحبّ أن يعرفوا عنك؟",
        "أنت تختار متى تحكي عن مرضك مع أصدقائك.",
        "What would you like friends to know?",
        "You decide when to talk to friends about your illness."
      ]
    ]
  ]
};
const hospitalQuestions = {
  "blood": [
    [
      "ما الذي يدفع الدم؟",
      "What pushes blood along?"
    ],
    [
      "ماذا تحمل كريّات الدم الحمراء؟",
      "What do red blood cells carry?"
    ],
    [
      "كيف يختلف دور الصفائح عن دور الكريّات البيضاء؟",
      "How are platelets different from white blood cells?"
    ]
  ],
  "bones": [
    [
      "أين ينثني ذراعك؟",
      "Where does your arm bend?"
    ],
    [
      "ما الذي يصل العضلة بالعظم؟",
      "What connects a muscle to a bone?"
    ],
    [
      "ماذا يحدث لطول العضلة ذات الرأسين عند ثني المرفق؟",
      "What happens to the length of the biceps when the elbow bends?"
    ]
  ],
  "brain": [
    [
      "ماذا رأت العين؟",
      "What did the eye see?"
    ],
    [
      "إلى أين ذهبت رسالة العين؟",
      "Where did the eye’s message go?"
    ],
    [
      "كيف تعاونت العين والدماغ والعضلات لالتقاط التفاحة؟",
      "How did the eye, brain and muscles work together to pick up the apple?"
    ]
  ],
  "cough": [
    [
      "أين نرمي المنديل؟",
      "Where does a used tissue go?"
    ],
    [
      "بماذا تغطّي فمك وأنفك إن لم تجد منديلًا؟",
      "What could you use if you have no tissue?"
    ],
    [
      "كيف تساعد الآخرين بعد العطس في منديل؟",
      "How could you help protect others after sneezing into a tissue?"
    ]
  ],
  "drip": [
    [
      "أين تبدأ رحلة القطرة؟",
      "Where does the drop start?"
    ],
    [
      "ماذا يبقى في الوريد بعد خروج الإبرة؟",
      "What stays in the vein once the needle is out?"
    ],
    [
      "إذا شعرت بحرقة، من تنادي وماذا تقول؟",
      "If you feel burning, whom do you call and what do you say?"
    ]
  ],
  "kidney": [
    [
      "إلى أين ينزل البول؟",
      "Where does urine go?"
    ],
    [
      "أيّهما يمرّ من المصفاة، الماء أم كريّات الدم؟",
      "Which passes through the filter, water or blood cells?"
    ],
    [
      "ماذا يحدث لمعظم الماء بعد مروره من المصفاة؟",
      "What happens to most water after it passes through the filter?"
    ]
  ],
  "lungs": [
    [
      "أين ترى أكياس الهواء الصغيرة؟",
      "Where do you see tiny air sacs?"
    ],
    [
      "أيّ غاز ينتقل من الحُوَيصلة إلى الدم؟",
      "Which gas moves from an air sac into blood?"
    ],
    [
      "لماذا يتّجه سهما الغازين في اتجاهين متعاكسين؟",
      "Why do the two gas arrows point in opposite directions?"
    ]
  ],
  "move": [
    [
      "ما الحركة الصغيرة التي رأيتها؟",
      "Which tiny movement did you see?"
    ],
    [
      "كيف تطلب استراحة؟",
      "How could you ask for a break?"
    ],
    [
      "كيف تختار مع فريقك حركة تناسب طاقتك؟",
      "How could you choose a movement with your team that fits your energy?"
    ]
  ],
  "pain": [
    [
      "كيف تُريني أين يؤلمك؟",
      "How could you show me where it hurts?"
    ],
    [
      "ما الكلمة التي تختارها لوصف الألم؟",
      "Which word would you choose to describe pain?"
    ],
    [
      "كيف تخبر الفريق أنّ الألم تغيّر؟",
      "How would you tell the team your pain has changed?"
    ]
  ],
  "plate": [
    [
      "ما الذي رأيته في الطبق؟",
      "What did you spot on the plate?"
    ],
    [
      "أيّ طعام في الفيلم يعطينا البروتين؟",
      "Which food in the film provides protein?"
    ],
    [
      "ماذا تقول إذا شبعت ولم تُنهِ وجبتك؟",
      "What could you say if you feel full before finishing?"
    ]
  ],
  "prevent": [
    [
      "أيّ كوب تختار؟",
      "Which cup would you use?"
    ],
    [
      "ماذا تفعل قبل أن تلمس طعامك؟",
      "What do you do before touching your food?"
    ],
    [
      "ما عادتان قد تساعدان في حماية من تحبّ؟",
      "Which two habits might help protect someone you love?"
    ]
  ],
  "skin": [
    [
      "أين تظهر قطرة العرق؟",
      "Where does the drop of sweat appear?"
    ],
    [
      "كيف يصل العرق من الغدّة إلى سطح الجلد؟",
      "How does sweat reach the surface from the gland?"
    ],
    [
      "ماذا يحدث للجلد عندما يتبخّر العرق؟",
      "What happens to skin when sweat evaporates?"
    ]
  ],
  "sleep": [
    [
      "أيّ قصّة تحبّ قبل النوم؟",
      "Which story would you like at bedtime?"
    ],
    [
      "ما الشيء الذي يمكن أن نخفّفه في الغرفة؟",
      "What could we dim in the room?"
    ],
    [
      "كيف تطلب المساعدة إذا منعك القلق من النوم؟",
      "How could you ask for help if worry keeps you awake?"
    ]
  ],
  "sugar": [
    [
      "ماذا تحبّ أن تختار؟",
      "What would you like to choose?"
    ],
    [
      "كيف تصف قوامك المفضّل؟",
      "How would you describe your favourite texture?"
    ],
    [
      "ماذا تفعل إذا كان البلع صعبًا؟",
      "What do you do if swallowing is difficult?"
    ]
  ],
  "team": [
    [
      "مَن يساعدك في التقاط الصورة؟",
      "Who helps take a picture inside you?"
    ],
    [
      "ماذا تسأل إذا لم تفهم شيئًا؟",
      "What could you ask if something is unclear?"
    ],
    [
      "ما السؤال الذي تودّ طرحه عن خطّة اليوم؟",
      "What would you like to ask about today’s plan?"
    ]
  ],
  "tummy": [
    [
      "ماذا فعلت الأسنان باللقمة؟",
      "What did the teeth do to the bite?"
    ],
    [
      "ما الذي يدفع الطعام إلى المعدة؟",
      "What pushes food into the stomach?"
    ],
    [
      "كيف ينتقل السكّر من الأمعاء إلى باقي الجسم؟",
      "How does sugar get from the intestine to the rest of the body?"
    ]
  ],
  "wash": [
    [
      "ماذا نضع بعد تبليل اليدين؟",
      "What comes after wetting our hands?"
    ],
    [
      "ما الأماكن التي نفركها غير راحة اليد؟",
      "Where do we scrub besides the palms?"
    ],
    [
      "أيّ خطوة استغرقت عشرين ثانية؟",
      "Which step took twenty seconds?"
    ]
  ],
  "water": [
    [
      "من يساعدك على تذكّر خطّتك؟",
      "Who can help you remember your plan?"
    ],
    [
      "من يحدّد كمّية الشرب المناسبة لك؟",
      "Who helps decide how much you can drink?"
    ],
    [
      "ماذا تفعل إذا عطشت وكانت كمّية الشرب محدّدة؟",
      "What could you do if you feel thirsty on a fluid limit?"
    ]
  ],
  "when": [
    [
      "ماذا تفعل بعد لمس حيوانك؟",
      "What do you do after touching your pet?"
    ],
    [
      "متى تغسل يديك قبل الوجبة؟",
      "When do you wash your hands before a meal?"
    ],
    [
      "تخيّل يومك. متى تحتاج إلى غسل يديك؟",
      "Think through your day. When would you wash your hands?"
    ]
  ],
  "xray": [
    [
      "أيّ جهاز يشبه الحلقة؟",
      "Which scanner looks like a ring?"
    ],
    [
      "في أيّ فحص قد تشعر بجلّ بارد على جلدك؟",
      "Which scan might use cool gel on your skin?"
    ],
    [
      "ماذا تحبّ أن تسأل الفريق قبل الدخول إلى جهاز الرنين؟",
      "What would you ask the team before your MRI?"
    ]
  ],
  "factory": [
    [
      "ما لون يومك؟",
      "What colour is your day?"
    ],
    [
      "كيف ترسم الفرح؟",
      "How would you draw joy?"
    ],
    [
      "كيف ترسم شعورين في لوحة واحدة؟",
      "How could you show two feelings in one picture?"
    ]
  ],
  "letters": [
    [
      "ماذا ترسم على ورقتك؟",
      "What would you draw?"
    ],
    [
      "ماذا تحبّ أن تقول لشخص قريب؟",
      "What would you tell someone close?"
    ],
    [
      "ما الذي تفضّل التعبير عنه بالرسم بدل الكلام؟",
      "What would you rather draw than say aloud?"
    ]
  ],
  "fort": [
    [
      "من جلس بجانب أُنس؟",
      "Who sat beside UNS?"
    ],
    [
      "ماذا تريد أن ترى من نافذتك؟",
      "What would you like to see from your window?"
    ],
    [
      "ما الذي تختاره لتجعل ركنك مريحًا لك؟",
      "What would you choose to make your corner comfortable?"
    ]
  ],
  "song": [
    [
      "من عزف مكان أُنس؟",
      "Who played for UNS?"
    ],
    [
      "ماذا قال أُنس عندما تعب؟",
      "What did UNS say when he felt tired?"
    ],
    [
      "كيف تحبّ أن تبقى مع أصدقائك في يوم لا تملك فيه طاقة للّعب؟",
      "How could you join your friends on a day when playing feels like too much?"
    ]
  ],
  "train": [
    [
      "ماذا اختار أُنس لمحطّته؟",
      "What did UNS choose for the station?"
    ],
    [
      "أيّ لعبة تحبّ أن تشاركها من بعيد؟",
      "What game would you like to share from far away?"
    ],
    [
      "كيف تبقى على تواصل مع من تحبّ في يوم لا يناسبك فيه الكلام؟",
      "How could you stay connected on a day you don’t feel like talking?"
    ]
  ],
  "ask": [
    [
      "على أيّ لعبة شرحت الممرّضة؟",
      "Which toy did the nurse use?"
    ],
    [
      "من تحبّ أن يجلس معك عندما يشرح الفريق؟",
      "Who would you like beside you when your team explains?"
    ],
    [
      "أيّ طريقة تناسبك لفهم ما سيحدث، شرح قصير أم صورة أم تجربة على دمية؟",
      "Would you prefer words, a picture, or a demonstration on a toy?"
    ]
  ],
  "photo": [
    [
      "كيف تطلب من صديق احترام خصوصيتك؟",
      "How might you ask a friend to respect your privacy?"
    ],
    [
      "كيف تطلب من صديق احترام خصوصيتك؟",
      "How might you ask a friend to respect your privacy?"
    ],
    [
      "كيف تطلب من صديق احترام خصوصيتك؟",
      "How might you ask a friend to respect your privacy?"
    ]
  ],
  "waiting": [
    [
      "ما السؤال الذي يساعدك على معرفة الخطوة التالية؟",
      "What question could help you find out what comes next?"
    ],
    [
      "ما السؤال الذي يساعدك على معرفة الخطوة التالية؟",
      "What question could help you find out what comes next?"
    ],
    [
      "ما السؤال الذي يساعدك على معرفة الخطوة التالية؟",
      "What question could help you find out what comes next?"
    ]
  ],
  "school": [
    [
      "أيّ جزء من مشروع الصفّ يناسب طاقتك اليوم؟",
      "Which part of a class project fits your energy today?"
    ],
    [
      "أيّ جزء من مشروع الصفّ يناسب طاقتك اليوم؟",
      "Which part of a class project fits your energy today?"
    ],
    [
      "أيّ جزء من مشروع الصفّ يناسب طاقتك اليوم؟",
      "Which part of a class project fits your energy today?"
    ]
  ],
  "weight": [
    [
      "ماذا تقول لصديق يخشى أن يزعج أهله بطلب المساعدة؟",
      "What would you tell a friend who worries about asking for help?"
    ],
    [
      "ماذا تقول لصديق يخشى أن يزعج أهله بطلب المساعدة؟",
      "What would you tell a friend who worries about asking for help?"
    ],
    [
      "ماذا تقول لصديق يخشى أن يزعج أهله بطلب المساعدة؟",
      "What would you tell a friend who worries about asking for help?"
    ]
  ],
  "signal": [
    [
      "كيف تشرح لفريقك ما تغيّر، حتى لو لم تجد كلمة للألم؟",
      "How could you show your team what changed if words are hard to find?"
    ],
    [
      "كيف تشرح لفريقك ما تغيّر، حتى لو لم تجد كلمة للألم؟",
      "How could you show your team what changed if words are hard to find?"
    ],
    [
      "كيف تشرح لفريقك ما تغيّر، حتى لو لم تجد كلمة للألم؟",
      "How could you show your team what changed if words are hard to find?"
    ]
  ],
  "identity": [
    [
      "لو قدّمت برنامجًا قصيرًا، عن أيّ هواية تحبّ أن تحكي؟",
      "If you hosted a short show, what hobby would you share?"
    ],
    [
      "لو قدّمت برنامجًا قصيرًا، عن أيّ هواية تحبّ أن تحكي؟",
      "If you hosted a short show, what hobby would you share?"
    ],
    [
      "لو قدّمت برنامجًا قصيرًا، عن أيّ هواية تحبّ أن تحكي؟",
      "If you hosted a short show, what hobby would you share?"
    ]
  ]
};

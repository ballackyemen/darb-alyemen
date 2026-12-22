// كل النصوص التي تظهر في اللعبة. غيّر الكلام بين علامتي ' ' فقط.
// All the words in the game. Change only what is between the ' ' marks.
window.TEXT={
  gameName:'درب اليمن',

  // المدن التسع بالترتيب - اترك الخانة فارغة '' حتى تختار المدينة
  // The nine cities in order. Leave '' until a city is chosen.
  cities:['البيضاء','إب','ريمة','المحويت','الحديدة','عمران','حجة','صنعاء','صعدة'],

  // وحش كل مرحلة وكلام الزعيم - each stage's monster and the villain's lines
  stages:[
    {monster:'السلطعون العملاق', villainStart:'هاها! لن تلحق بي أبدًا. يا سلطعون، أوقفه!', villainEnd:'مستحيل! سأنتظرك في المدينة التالية!'},
    {monster:'العقرب العملاق',   villainStart:'وصلت إلى هنا؟ يا عقرب، لا تدعه يمر!',        villainEnd:'لا! لن تلحق بي في المرة القادمة!'},
  ],
  villain:'الزعيم',

  // الأزرار والشاشات - buttons and screens
  stage:'المرحلة', start:'ابدأ اللعب', next:'المرحلة التالية', soon:'المرحلة التالية قريبًا', again:'العب مرة أخرى',
  cityFreed:'تحررت', won:'انتصرت!', coins:'العملات', kills:'الأعداء المهزومون', time:'الوقت',
  gameOver:'انتهت المحاولات', tryAgain:'حاول مرة أخرى', pause:'استراحة', resume:'متابعة', mute:'كتم الصوت', unmute:'تشغيل الصوت', restart:'من البداية',
  walk:'مشي', space:'مسافة', jump:'قفز', shoot:'إطلاق', support:'دعم', duck:'انحناء',
  fullScreen:'ملء الشاشة', homeTitle:'العب بملء الشاشة', homeSteps:['اضغط زر المشاركة، وقد تجده خلف زر ⋯','اضغط «عرض المزيد» ثم «إضافة إلى الشاشة الرئيسية»','افتح اللعبة من أيقونتها الجديدة'], homeNote:'إن كان لديك حساب، فسجّل الدخول مرة أخرى هناك.',
  // رسالة الهاتف - shown when a phone is held upright
  rotate:'أدر هاتفك بالعرض', rotateNote:'لتجربة أفضل، العب وهاتفك بالعرض حتى ترى اللعبة كاملة.', rotateGo:'التشغيل بالعرض', rotateStay:'المتابعة هكذا', rotateLock:'لم تدُر الشاشة؟ أوقف قفل التدوير في هاتفك.',

  // الخريطة - map
  map:'خريطة اليمن', comingSoon:'قريبًا', locked:'مغلقة', done:'تمت', play:'العب', practice:'تجربة', practiceDone:'أحسنت! انتهت التجربة', gateOpen:'فُتحت البوابة!', toMap:'الخريطة',

  // المتجر - shop
  shop:'المتجر', wallet:'رصيدك', back:'رجوع', full:'مكتمل', chosen:'مختار', choose:'اختيار', powers:'الدعم', upgrades:'التطوير', unlockAfter:'يفتح بعد المرحلة',
  up:{
    hearts:['قلب إضافي','تتحمل ضربات أكثر'], lives:['محاولة إضافية','تبدأ بمحاولات أكثر'], rate:['سلاح أسرع','إطلاق أسرع'],
    damage:['رصاص أقوى','تهزم الأعداء أسرع'], support:['دعم أقوى','كل أنواع الدعم تتحسن'],
  },
  // أنواع الدعم - support powers: [name, short description]
  power:{
    coffee:['قهوة يمنية','سرعة وإطلاق أسرع'], shield:['درع','يصد الضربات'], friend:['رفيق','مقاتل يساعدك'], air:['دعم جوي','يضرب كل الأعداء'],
  },
  swap:'تبديل الدعم',

  // رسائل أثناء اللعب - messages during play
  lostLife:'حاول مرة أخرى!', extraLife:'محاولة إضافية!', checkpoint:'نقطة حفظ', supportReady:'الدعم جاهز!', ready:'جاهز!',

  // الإعلانات وإزالتها (متوقفة الآن) - ads and removing them (switched off for now)
  revenue:{
    extraLife:'شاهد إعلانًا وأكمل من آخر علم', doubleCoins:'شاهد إعلانًا وضاعف عملاتك', doubled:'تضاعفت عملاتك!',
    remove:'إزالة الإعلانات', removeNote:'ادفع مرة واحدة والعب بدون إعلانات تقطع اللعب. تبقى إعلانات المكافآت لمن يختارها.',
    buy:'شراء', restore:'استعادة الشراء', thanks:'شكرًا لك! أُزيلت الإعلانات', notFound:'لا يوجد شراء سابق', failed:'لم يكتمل الشراء. حاول مرة أخرى.',
  },

  // اللاعبون والحساب والمتصدرون - players, accounts and the leaderboard
  players:{
    how:'كيف تريد أن تلعب؟', google:'المتابعة باستخدام Google', email:'البريد الإلكتروني', guest:'العب كضيف', guestNote:'لن يُحفظ تقدمك',
    signIn:'تسجيل الدخول', newAccount:'حساب جديد', create:'إنشاء الحساب', haveAccount:'لدي حساب', emailLabel:'البريد الإلكتروني', passLabel:'كلمة السر (٦ أحرف أو أكثر)',
    pickName:'اختر اسمك في اللعبة', nameNote:'سيظهر هذا الاسم للجميع في قائمة المتصدرين', save:'حفظ', hello:'أهلًا', wait:'لحظة...',
    account:'حسابي', saved:'تقدمك محفوظ', notSaved:'سيُحفظ تقدمك عند عودة الإنترنت', rename:'تغيير الاسم', signOut:'تسجيل الخروج',
    remove:'حذف الحساب', removeNote:'سيُحذف حسابك وتقدمك نهائيًا، ولا يمكن استرجاعهما.', removeYes:'احذف حسابي',
    board:'المتصدرون', boardNote:'مجموع العملات التي جمعها كل لاعب', all:'القائمة كاملة', empty:'كن أول المتصدرين!', join:'سجّل لتظهر هنا', keep:'احفظ تقدمك',
    demo:'نسخة تجريبية: الحسابات هنا للتجربة فقط', demoPass:'نسخة تجريبية: لا تكتب كلمة سرك الحقيقية',
    errors:{
      offline:'لا يوجد اتصال بالإنترنت', unknown:'حدث خطأ. حاول مرة أخرى.', busy:'محاولات كثيرة. انتظر قليلًا ثم حاول.', over_request_rate_limit:'محاولات كثيرة. انتظر قليلًا ثم حاول.',
      invalid_credentials:'البريد أو كلمة السر غير صحيحة', user_already_exists:'هذا البريد مسجل. اختر «لدي حساب».', email_exists:'هذا البريد مسجل. اختر «لدي حساب».', weak_password:'كلمة السر قصيرة أو سهلة', validation_failed:'اكتب بريدًا إلكترونيًا صحيحًا', email_address_invalid:'اكتب بريدًا إلكترونيًا صحيحًا',
      confirm_email:'أرسلنا رسالة إلى بريدك. افتحها ثم سجّل الدخول.', email_not_confirmed:'افتح رسالة التأكيد في بريدك أولًا', bad_name:'من ٢ إلى ١٦ حرفًا أو رقمًا، بدون رموز', name_taken:'هذا الاسم مستخدم. اختر اسمًا آخر.', google_cancelled:'لم يكتمل الدخول بحساب Google', not_signed_in:'سجّل الدخول مرة أخرى',
    },
  },
};

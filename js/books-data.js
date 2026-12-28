/**
 * 小芽启蒙乐园 - 10本精装双语故事点读绘本（每本4页完整起承转合故事）
 * - 第1-3本配备全套12幅定制出版级水彩手绘插画（images/books/bookX_pY.jpg）
 * - 每页含完整角色对话故事（中/英独立可点读）+ 重点双语词汇表（点词即读）
 * - 第4-10本配备分层绘本插画 + 画面互动热点，后续配额恢复可无缝升级水彩大图
 */
window.BABY_BOOKS = [
  // ==================== 第1本：妈妈，我爱你（水彩精装） ====================
  {
    id: "mom_love",
    titleZh: "妈妈，我爱你",
    titleEn: "Mom, I Love You",
    tag: "水彩精装 · 亲情",
    coverImage: "images/books/book1_p3.jpg",
    coverBg: "linear-gradient(155deg, #FDEBD6 0%, #FAD9E2 100%)",
    spineColor: "#D98A9C",
    coverEmoji: "🦔",
    coverAccent: "🌸",
    pages: [
      {
        image: "images/books/book1_p1.jpg",
        scene: "morning",
        zh: "清晨阳光暖洋洋的，刺猬妈妈和小刺猬豆豆手拉手走在开满鲜花的小路上。",
        en: "On a sunny morning, Mother Hedgehog and little Doudou walked hand in hand along the flower path.",
        vocab: [
          { en: "hedgehog", zh: "刺猬" },
          { en: "hand in hand", zh: "手拉手" },
          { en: "flower", zh: "花朵" },
        ],
        hotspots: [],
      },
      {
        image: "images/books/book1_p2.jpg",
        scene: "meadow",
        zh: "豆豆悄悄停下脚步，在草地上采了一束五颜六色的小野花，心里甜甜的。",
        en: "Doudou stopped on the green meadow and picked a colorful bouquet of wildflowers with a sweet smile.",
        vocab: [
          { en: "meadow", zh: "草地" },
          { en: "bouquet", zh: "花束" },
          { en: "sweet", zh: "甜甜的" },
        ],
        hotspots: [],
      },
      {
        image: "images/books/book1_p3.jpg",
        scene: "home",
        zh: "“妈妈，妈妈！”豆豆害羞地递上小花。“怎么了，宝贝？”“我就是想说，妈妈，我爱你！”",
        en: "\"Mom, Mom!\" Doudou offered the flowers. \"What's up, baby?\" \"I just want to tell you, Mom, I love you!\"",
        vocab: [
          { en: "baby", zh: "宝贝" },
          { en: "love", zh: "爱" },
          { en: "smile", zh: "微笑" },
        ],
        hotspots: [],
      },
      {
        image: "images/books/book1_p4.jpg",
        scene: "morning",
        zh: "“宝贝，妈妈也爱你！”刺猬妈妈蹲下来紧紧抱住豆豆，花瓣轻轻飘落下来。",
        en: "\"Baby, I love you too!\" Mother Hedgehog gave Doudou a big warm hug as petals floated down.",
        vocab: [
          { en: "hug", zh: "拥抱" },
          { en: "warm", zh: "温暖的" },
          { en: "happy", zh: "开心的" },
        ],
        hotspots: [],
      },
    ],
  },

  // ==================== 第2本：小熊找抱抱（水彩精装） ====================
  {
    id: "bear_hug",
    titleZh: "小熊找抱抱",
    titleEn: "Little Bear Looks for a Hug",
    tag: "水彩精装 · 温暖",
    coverImage: "images/books/book2_p4.jpg",
    coverBg: "linear-gradient(155deg, #FFE8C2 0%, #F8D3A8 100%)",
    spineColor: "#C8844B",
    coverEmoji: "🐻",
    coverAccent: "💛",
    pages: [
      {
        image: "images/books/book2_p1.jpg",
        scene: "home",
        zh: "太阳照进温暖的小木屋，小熊伸了个大懒腰：“今天我想要一个最暖和的抱抱！”",
        en: "Morning sunlight filled the cozy bedroom. Little Bear stretched wide, \"Today I want the warmest hug!\"",
        vocab: [
          { en: "bear", zh: "小熊" },
          { en: "morning", zh: "早晨" },
          { en: "bed", zh: "小床" },
        ],
        hotspots: [],
      },
      {
        image: "images/books/book2_p2.jpg",
        scene: "meadow",
        zh: "小熊在山坡上遇见了白绵羊。“可以抱抱吗？”软绵绵的羊毛真舒服呀！",
        en: "Little Bear met a fluffy white lamb on the hill. \"May I hug you?\" The soft wool felt so cozy!",
        vocab: [
          { en: "lamb", zh: "小绵羊" },
          { en: "soft", zh: "软软的" },
          { en: "hill", zh: "小山坡" },
        ],
        hotspots: [],
      },
      {
        image: "images/books/book2_p3.jpg",
        scene: "forest",
        zh: "森林里的小象伸出长鼻子轻轻卷住小熊，哈哈大笑起来：“大象抱抱真好玩！”",
        en: "In the sunny forest, Baby Elephant wrapped his gentle trunk around Little Bear. Both giggled happily!",
        vocab: [
          { en: "elephant", zh: "小象" },
          { en: "forest", zh: "森林" },
          { en: "laugh", zh: "大笑" },
        ],
        hotspots: [],
      },
      {
        image: "images/books/book2_p4.jpg",
        scene: "morning",
        zh: "傍晚回家啦，熊爸爸和熊妈妈张开怀抱。原来爸爸妈妈的抱抱，才是世界上最暖的！",
        en: "At sunset, Papa Bear and Mama Bear hugged Little Bear tight. A family hug is the warmest of all!",
        vocab: [
          { en: "family", zh: "一家人" },
          { en: "home", zh: "温暖的家" },
          { en: "sunset", zh: "傍晚日落" },
        ],
        hotspots: [],
      },
    ],
  },

  // ==================== 第3本：迷路的小鸭子（水彩精装） ====================
  {
    id: "lost_duckling",
    titleZh: "迷路的小鸭子",
    titleEn: "The Little Lost Duckling",
    tag: "水彩精装 · 勇气",
    coverImage: "images/books/book3_p1.jpg",
    coverBg: "linear-gradient(155deg, #D5F0FA 0%, #E2F5D8 100%)",
    spineColor: "#5AA3C2",
    coverEmoji: "🦆",
    coverAccent: "🪷",
    pages: [
      {
        image: "images/books/book3_p1.jpg",
        scene: "pond",
        zh: "荷花池里，小黄鸭追着一只漂亮的蓝蝴蝶拍拍翅膀，不知不觉游得好远好远。",
        en: "On the lotus pond, Little Duckling chased a bright blue butterfly and swam far away from Mom.",
        vocab: [
          { en: "duckling", zh: "小鸭子" },
          { en: "butterfly", zh: "蝴蝶" },
          { en: "pond", zh: "池塘" },
        ],
        hotspots: [],
      },
      {
        image: "images/books/book3_p2.jpg",
        scene: "pond",
        zh: "“嘎嘎，妈妈在哪儿呀？”小黄鸭有点着急。荷叶上的小青蛙挥挥手：“别怕，我来帮你！”",
        en: "\"Quack, where is Mom?\" Little Duckling worried. A kind green frog waved, \"Don't worry, I will help!\"",
        vocab: [
          { en: "frog", zh: "青蛙" },
          { en: "help", zh: "帮忙" },
          { en: "kind", zh: "友善的" },
        ],
        hotspots: [],
      },
      {
        image: "images/books/book3_p3.jpg",
        scene: "pond",
        zh: "戴眼镜的乌龟爷爷游过来，笑着说：“跟我来吧，穿过前面的小木桥就到家啦！”",
        en: "Grandpa Turtle smiled with his round glasses, \"Follow me! Your home is right past the wooden bridge!\"",
        vocab: [
          { en: "turtle", zh: "乌龟爷爷" },
          { en: "bridge", zh: "小木桥" },
          { en: "follow", zh: "跟着走" },
        ],
        hotspots: [],
      },
      {
        image: "images/books/book3_p4.jpg",
        scene: "pond",
        zh: "小黄鸭欢快地扑进鸭妈妈雪白的翅膀里：“谢谢你们！”夕阳下的池塘真温暖。",
        en: "Little Duckling splashed right into Mother Duck's soft white wings. \"Thank you, friends!\"",
        vocab: [
          { en: "thank you", zh: "谢谢" },
          { en: "wings", zh: "翅膀" },
          { en: "friends", zh: "好朋友" },
        ],
        hotspots: [],
      },
    ],
  },

  // ==================== 第4本：分享草莓的小兔子 ====================
  {
    id: "bunny_strawberries",
    titleZh: "分享草莓的小兔子",
    titleEn: "Bunny Shares Strawberries",
    tag: "学会分享",
    coverBg: "linear-gradient(155deg, #FFE4EC 0%, #FFF3CE 100%)",
    spineColor: "#DF7F98",
    coverEmoji: "🐰",
    coverAccent: "🍓",
    pages: [
      {
        scene: "meadow",
        zh: "阳光照在草莓园里，小白兔提着小竹篮，采了满满一篮又红又甜的大草莓！",
        en: "In the sunny garden, Little Bunny picked a whole wicker basket of sweet red strawberries!",
        vocab: [
          { en: "bunny", zh: "小兔子" },
          { en: "strawberry", zh: "草莓" },
          { en: "basket", zh: "小篮子" },
        ],
        hotspots: [
          { emoji: "🐰", zh: "小兔子", en: "Bunny", x: 32, y: 58, size: 102, anim: "anim-big-jump", effect: "sparkle" },
          { emoji: "🍓", zh: "小草莓", en: "Strawberry", x: 64, y: 62, size: 88, anim: "anim-jiggle", effect: "pop" },
          { emoji: "☀️", zh: "太阳", en: "Sun", x: 80, y: 24, size: 74, anim: "anim-sun-spin", effect: "sparkle" },
        ],
      },
      {
        scene: "forest",
        zh: "回家的路上遇见了小松鼠。“给你两颗甜草莓！”小松鼠开心得大尾巴一翘一翘的。",
        en: "On the forest path, Bunny met a fluffy squirrel. \"Here are sweet strawberries for you!\"",
        vocab: [
          { en: "squirrel", zh: "小松鼠" },
          { en: "share", zh: "分享" },
          { en: "path", zh: "小路" },
        ],
        hotspots: [
          { emoji: "🐰", zh: "小兔子", en: "Bunny", x: 34, y: 60, size: 96, anim: "anim-hop", effect: "sparkle" },
          { emoji: "🐿️", zh: "小松鼠", en: "Squirrel", x: 68, y: 58, size: 96, anim: "anim-wiggle", effect: "pop" },
          { emoji: "🍓", zh: "小草莓", en: "Strawberry", x: 50, y: 44, size: 68, anim: "anim-jiggle", effect: "sparkle" },
        ],
      },
      {
        scene: "meadow",
        zh: "草地上小刺猬闻到了香味。小白兔笑着招招手：“快来一起尝尝吧！”",
        en: "Little Hedgehog smelled the sweet berries. Bunny waved warmly, \"Come taste them with us!\"",
        vocab: [
          { en: "taste", zh: "品尝" },
          { en: "wave", zh: "招手" },
          { en: "together", zh: "一起" },
        ],
        hotspots: [
          { emoji: "🦔", zh: "小刺猬", en: "Hedgehog", x: 30, y: 62, size: 96, anim: "anim-wiggle", effect: "pop" },
          { emoji: "🐰", zh: "小兔子", en: "Bunny", x: 66, y: 58, size: 96, anim: "anim-hop", effect: "sparkle" },
          { emoji: "🌸", zh: "小花朵", en: "Flower", x: 82, y: 70, size: 70, anim: "anim-sun-spin", effect: "pop" },
        ],
      },
      {
        scene: "morning",
        zh: "大家铺开格子布开起草莓野餐。原来和好朋友一起分享，草莓变得更甜啦！",
        en: "They had a happy strawberry picnic on the grass. Sharing with friends makes everything sweeter!",
        vocab: [
          { en: "picnic", zh: "野餐" },
          { en: "sweeter", zh: "更甜" },
          { en: "happy", zh: "快乐的" },
        ],
        hotspots: [
          { emoji: "🧺", zh: "野餐篮", en: "Picnic basket", x: 50, y: 62, size: 96, anim: "anim-jiggle", effect: "sparkle" },
          { emoji: "🐰", zh: "小兔子", en: "Bunny", x: 24, y: 60, size: 84, anim: "anim-hop", effect: "sparkle" },
          { emoji: "🐿️", zh: "小松鼠", en: "Squirrel", x: 76, y: 60, size: 84, anim: "anim-hop", effect: "pop" },
        ],
      },
    ],
  },

  // ==================== 第5本：怕黑的小猫头鹰 ====================
  {
    id: "little_owl",
    titleZh: "怕黑的小猫头鹰",
    titleEn: "Little Owl and the Stars",
    tag: "克服怕黑",
    coverBg: "linear-gradient(155deg, #2C375B 0%, #4E5E91 100%)",
    spineColor: "#1F2845",
    darkCover: true,
    coverEmoji: "🦉",
    coverAccent: "⭐",
    pages: [
      {
        scene: "night",
        zh: "夜幕降临了，树洞里的小猫头鹰缩着小翅膀：“天好黑呀，我不敢飞出去。”",
        en: "Night fell softly. Little Owl hid in the tree hollow, \"It is dark outside. I am afraid to fly.\"",
        vocab: [
          { en: "owl", zh: "猫头鹰" },
          { en: "night", zh: "夜晚" },
          { en: "tree", zh: "大树" },
        ],
        hotspots: [
          { emoji: "🦉", zh: "猫头鹰", en: "Owl", x: 50, y: 58, size: 108, anim: "anim-nod", effect: "bird" },
          { emoji: "🌳", zh: "大树", en: "Tree", x: 24, y: 60, size: 96, anim: "anim-sail", effect: "pop" },
          { emoji: "🌙", zh: "月亮", en: "Moon", x: 78, y: 26, size: 82, anim: "anim-sail", effect: "sparkle" },
        ],
      },
      {
        scene: "night",
        zh: "月亮婆婆温柔地说：“别怕，抬头看看，我为你点亮了一盏盏小星星灯！”",
        en: "Grandma Moon whispered gently, \"Look up! I lit bright little star lanterns just for you!\"",
        vocab: [
          { en: "moon", zh: "月亮" },
          { en: "star", zh: "星星" },
          { en: "bright", zh: "明亮的" },
        ],
        hotspots: [
          { emoji: "🌙", zh: "月亮", en: "Moon", x: 48, y: 34, size: 112, anim: "anim-sail", effect: "sparkle" },
          { emoji: "⭐", zh: "小星星", en: "Star", x: 24, y: 34, size: 78, anim: "anim-sun-spin", effect: "sparkle" },
          { emoji: "🌟", zh: "亮星星", en: "Bright star", x: 76, y: 36, size: 82, anim: "anim-sun-spin", effect: "sparkle" },
        ],
      },
      {
        scene: "night",
        zh: "小猫头鹰鼓起勇气扇动翅膀，和萤火虫一起在闪闪星光下飞起来啦！",
        en: "Little Owl flapped his wings bravely and soared under the twinkling stars with fireflies!",
        vocab: [
          { en: "brave", zh: "勇敢的" },
          { en: "fly", zh: "飞翔" },
          { en: "twinkle", zh: "闪烁" },
        ],
        hotspots: [
          { emoji: "🦉", zh: "猫头鹰", en: "Owl", x: 48, y: 44, size: 110, anim: "anim-fly", effect: "bird" },
          { emoji: "✨", zh: "星光", en: "Starlight", x: 24, y: 44, size: 74, anim: "anim-sun-spin", effect: "sparkle" },
          { emoji: "✨", zh: "萤火虫", en: "Firefly", x: 76, y: 58, size: 74, anim: "anim-balloon-rise", effect: "sparkle" },
        ],
      },
      {
        scene: "night",
        zh: "“原来夜晚这么温柔美丽呀！”小猫头鹰开心地向月亮挥挥翅膀说晚安。",
        en: "\"The night is so gentle and pretty!\" Little Owl waved happily to the moon and said goodnight.",
        vocab: [
          { en: "gentle", zh: "温柔的" },
          { en: "pretty", zh: "美丽的" },
          { en: "goodnight", zh: "晚安" },
        ],
        hotspots: [
          { emoji: "🦉", zh: "猫头鹰", en: "Owl", x: 36, y: 58, size: 100, anim: "anim-hop", effect: "bird" },
          { emoji: "🌙", zh: "月亮", en: "Moon", x: 68, y: 34, size: 98, anim: "anim-sail", effect: "sparkle" },
          { emoji: "⭐", zh: "小星星", en: "Star", x: 22, y: 28, size: 70, anim: "anim-sun-spin", effect: "sparkle" },
        ],
      },
    ],
  },

  // ==================== 第6本：雨伞下的好朋友 ====================
  {
    id: "umbrella_friends",
    titleZh: "雨伞下的好朋友",
    titleEn: "Friends Under the Umbrella",
    tag: "乐于助人",
    coverBg: "linear-gradient(155deg, #D2E8FA 0%, #FDE4E6 100%)",
    spineColor: "#6396C8",
    coverEmoji: "☔",
    coverAccent: "🐻",
    pages: [
      {
        scene: "rain",
        zh: "嘀嗒嘀嗒，天空下起小雨啦！小熊撑开一把漂亮的大红伞出门散步。",
        en: "Drip, drop! Rain began to fall. Little Bear opened his big red umbrella for a walk.",
        vocab: [
          { en: "rain", zh: "下雨" },
          { en: "umbrella", zh: "雨伞" },
          { en: "walk", zh: "散步" },
        ],
        hotspots: [
          { emoji: "☔", zh: "小雨伞", en: "Umbrella", x: 50, y: 42, size: 106, anim: "anim-wiggle", effect: "pop" },
          { emoji: "🐻", zh: "小熊", en: "Bear", x: 50, y: 66, size: 92, anim: "anim-hop", effect: "sparkle" },
          { emoji: "🌧️", zh: "雨云", en: "Rain cloud", x: 22, y: 26, size: 78, anim: "anim-sail", effect: "fish" },
        ],
      },
      {
        scene: "rain",
        zh: "树下有一只淋湿耳朵的小猫。“快进来躲雨吧！”小熊把大伞往小猫那边倾斜。",
        en: "A little cat stood under a tree. \"Come under my umbrella!\" Bear tilted it kindly over Cat.",
        vocab: [
          { en: "cat", zh: "小猫" },
          { en: "under", zh: "在下面" },
          { en: "dry", zh: "干爽的" },
        ],
        hotspots: [
          { emoji: "🐻", zh: "小熊", en: "Bear", x: 36, y: 62, size: 96, anim: "anim-nod", effect: "sparkle" },
          { emoji: "🐱", zh: "小猫", en: "Cat", x: 64, y: 64, size: 92, anim: "anim-wiggle", effect: "cat" },
          { emoji: "☔", zh: "大红伞", en: "Red umbrella", x: 50, y: 32, size: 94, anim: "anim-sail", effect: "pop" },
        ],
      },
      {
        scene: "rain",
        zh: "小兔子和小鸟也跑过来了。大家挤在暖暖的大红伞下，一边走一边唱雨天歌！",
        en: "Little Bunny and Little Bird joined them too! Everyone sang a cheerful rain song together!",
        vocab: [
          { en: "sing", zh: "唱歌" },
          { en: "song", zh: "歌曲" },
          { en: "cheerful", zh: "欢快的" },
        ],
        hotspots: [
          { emoji: "🐰", zh: "小兔子", en: "Bunny", x: 30, y: 64, size: 88, anim: "anim-hop", effect: "sparkle" },
          { emoji: "🐦", zh: "小鸟", en: "Bird", x: 70, y: 42, size: 78, anim: "anim-fly", effect: "bird" },
          { emoji: "🎵", zh: "音乐", en: "Music", x: 50, y: 26, size: 72, anim: "anim-balloon-rise", effect: "sparkle" },
        ],
      },
      {
        scene: "sky",
        zh: "雨停啦，太阳出来架起彩虹桥！好朋友拉起手跳起舞，雨天也变得好开心！",
        en: "The rain stopped and a rainbow appeared! The friends danced hand in hand under the sun!",
        vocab: [
          { en: "rainbow", zh: "彩虹" },
          { en: "sun", zh: "太阳" },
          { en: "dance", zh: "跳舞" },
        ],
        hotspots: [
          { emoji: "🌈", zh: "彩虹", en: "Rainbow", x: 50, y: 34, size: 120, anim: "anim-hop", effect: "sparkle" },
          { emoji: "🐻", zh: "小熊", en: "Bear", x: 30, y: 66, size: 86, anim: "anim-hop", effect: "sparkle" },
          { emoji: "🐱", zh: "小猫", en: "Cat", x: 70, y: 66, size: 86, anim: "anim-wiggle", effect: "cat" },
        ],
      },
    ],
  },

  // ==================== 第7本：小火车去海边 ====================
  {
    id: "train_beach",
    titleZh: "小火车去海边",
    titleEn: "Little Train to the Beach",
    tag: "交通旅行",
    coverBg: "linear-gradient(155deg, #D5F3F0 0%, #FFEBC8 100%)",
    spineColor: "#48A2A6",
    coverEmoji: "🚂",
    coverAccent: "🌊",
    pages: [
      {
        scene: "station",
        zh: "呜——咔嚓咔嚓！小狐狸开着蓝色小火车出发啦：“我们要去看蓝蓝的大海！”",
        en: "Choo-choo! Little Fox drove the blue train out of the station. \"We are going to the sea!\"",
        vocab: [
          { en: "train", zh: "小火车" },
          { en: "fox", zh: "小狐狸" },
          { en: "sea", zh: "大海" },
        ],
        hotspots: [
          { emoji: "🚂", zh: "小火车", en: "Train", x: 54, y: 62, size: 112, anim: "anim-chug", effect: "train" },
          { emoji: "🦊", zh: "小狐狸", en: "Fox", x: 26, y: 58, size: 86, anim: "anim-hop", effect: "sparkle" },
          { emoji: "💨", zh: "白烟", en: "Steam", x: 44, y: 30, size: 68, anim: "anim-balloon-rise", effect: "pop" },
        ],
      },
      {
        scene: "meadow",
        zh: "小火车穿过开满鲜花的大草原，小狗摇着尾巴跳上车厢一起去旅行！",
        en: "The train rolled past sunny flower fields, and Little Dog hopped happily aboard!",
        vocab: [
          { en: "dog", zh: "小狗" },
          { en: "field", zh: "田野" },
          { en: "trip", zh: "旅行" },
        ],
        hotspots: [
          { emoji: "🐶", zh: "小狗", en: "Dog", x: 30, y: 60, size: 92, anim: "anim-hop", effect: "dog" },
          { emoji: "🚂", zh: "小火车", en: "Train", x: 64, y: 62, size: 104, anim: "anim-chug", effect: "train" },
          { emoji: "🌻", zh: "向日葵", en: "Sunflower", x: 84, y: 64, size: 74, anim: "anim-sun-spin", effect: "sparkle" },
        ],
      },
      {
        scene: "forest",
        zh: "钻过黑黑的小山洞，大家一起喊：“一、二、三，出来啦！”前面飘来海风的味道。",
        en: "Through the cozy tunnel they went! \"One, two, three, out we come!\" They smelled the ocean breeze.",
        vocab: [
          { en: "tunnel", zh: "山洞" },
          { en: "wind", zh: "海风" },
          { en: "count", zh: "数一数" },
        ],
        hotspots: [
          { emoji: "🚂", zh: "小火车", en: "Train", x: 50, y: 62, size: 110, anim: "anim-chug", effect: "train" },
          { emoji: "🌳", zh: "大树", en: "Tree", x: 20, y: 54, size: 96, anim: "anim-sail", effect: "pop" },
          { emoji: "🐦", zh: "小鸟", en: "Bird", x: 78, y: 34, size: 74, anim: "anim-fly", effect: "bird" },
        ],
      },
      {
        scene: "pond",
        zh: "哗啦啦，闪闪发光的大海到了！大家在金色沙滩上堆沙堡、捡贝壳，真开心！",
        en: "Splash! The sparkling beach was here! Everyone built sandcastles and collected pretty shells!",
        vocab: [
          { en: "beach", zh: "海滩" },
          { en: "shell", zh: "贝壳" },
          { en: "wave", zh: "海浪" },
        ],
        hotspots: [
          { emoji: "🌊", zh: "海浪", en: "Wave", x: 50, y: 66, size: 104, anim: "anim-sail", effect: "boat" },
          { emoji: "🐚", zh: "贝壳", en: "Shell", x: 26, y: 68, size: 80, anim: "anim-jiggle", effect: "pop" },
          { emoji: "🐳", zh: "鲸鱼", en: "Whale", x: 76, y: 52, size: 94, anim: "anim-swim", effect: "fish" },
        ],
      },
    ],
  },

  // ==================== 第8本：种下一颗小种子 ====================
  {
    id: "little_seed",
    titleZh: "种下一颗小种子",
    titleEn: "Planting a Little Seed",
    tag: "耐心成长",
    coverBg: "linear-gradient(155deg, #E2F6D8 0%, #FFF3C7 100%)",
    spineColor: "#75B567",
    coverEmoji: "🌻",
    coverAccent: "🌱",
    pages: [
      {
        scene: "farm",
        zh: "春天来了，小猪在温暖的泥土里挖个小洞，轻轻种下一颗圆圆的小种子。",
        en: "Spring arrived! Little Pig dug a small hole in the soil and planted a tiny round seed.",
        vocab: [
          { en: "pig", zh: "小猪" },
          { en: "seed", zh: "种子" },
          { en: "spring", zh: "春天" },
        ],
        hotspots: [
          { emoji: "🐷", zh: "小猪", en: "Pig", x: 36, y: 60, size: 102, anim: "anim-jiggle", effect: "pig" },
          { emoji: "🌰", zh: "小种子", en: "Seed", x: 66, y: 70, size: 72, anim: "anim-hop", effect: "pop" },
          { emoji: "🏡", zh: "小屋", en: "House", x: 78, y: 42, size: 84, anim: "anim-jiggle", effect: "sparkle" },
        ],
      },
      {
        scene: "meadow",
        zh: "小猪每天提着小水壶浇水：“喝吧喝吧，快快长！”太阳公公也每天来晒晒它。",
        en: "Every day Little Pig watered the seed gently, and the warm sun shone brightly on it.",
        vocab: [
          { en: "water", zh: "浇水" },
          { en: "grow", zh: "长大" },
          { en: "sunshine", zh: "阳光" },
        ],
        hotspots: [
          { emoji: "💧", zh: "水滴", en: "Water", x: 46, y: 48, size: 80, anim: "anim-hop", effect: "fish" },
          { emoji: "🌱", zh: "小嫩芽", en: "Sprout", x: 52, y: 70, size: 88, anim: "anim-hop", effect: "sparkle" },
          { emoji: "☀️", zh: "太阳", en: "Sun", x: 78, y: 24, size: 86, anim: "anim-sun-spin", effect: "sparkle" },
        ],
      },
      {
        scene: "meadow",
        zh: "过了几天，泥土里钻出两片绿油油的小叶子，越长越高，还结出了大花苞！",
        en: "Soon two green leaves popped out of the soil! It grew taller and taller with a big bud!",
        vocab: [
          { en: "leaf", zh: "树叶" },
          { en: "tall", zh: "高高的" },
          { en: "green", zh: "绿色的" },
        ],
        hotspots: [
          { emoji: "🌿", zh: "绿叶", en: "Leaves", x: 50, y: 58, size: 106, anim: "anim-sail", effect: "pop" },
          { emoji: "🐝", zh: "小蜜蜂", en: "Bee", x: 26, y: 40, size: 78, anim: "anim-fly", effect: "bee" },
          { emoji: "🐞", zh: "小瓢虫", en: "Ladybug", x: 74, y: 66, size: 74, anim: "anim-wiggle", effect: "pop" },
        ],
      },
      {
        scene: "morning",
        zh: "哇！早晨推开窗，一朵金灿灿的大向日葵绽放了，冲着小猪露出大大微笑！",
        en: "Wow! One bright morning, a golden sunflower bloomed wide and smiled at Little Pig!",
        vocab: [
          { en: "sunflower", zh: "向日葵" },
          { en: "bloom", zh: "开花" },
          { en: "golden", zh: "金黄的" },
        ],
        hotspots: [
          { emoji: "🌻", zh: "向日葵", en: "Sunflower", x: 52, y: 52, size: 122, anim: "anim-sun-spin", effect: "sparkle" },
          { emoji: "🐷", zh: "小猪", en: "Pig", x: 24, y: 64, size: 90, anim: "anim-hop", effect: "pig" },
          { emoji: "🦋", zh: "花蝴蝶", en: "Butterfly", x: 78, y: 38, size: 78, anim: "anim-fly", effect: "bird" },
        ],
      },
    ],
  },

  // ==================== 第9本：爱刷牙的小鳄鱼 ====================
  {
    id: "croc_teeth",
    titleZh: "爱刷牙的小鳄鱼",
    titleEn: "Little Crocodile Brushes Teeth",
    tag: "卫生习惯",
    coverBg: "linear-gradient(155deg, #D9F5E3 0%, #D9F0FC 100%)",
    spineColor: "#5EB483",
    coverEmoji: "🐊",
    coverAccent: "🪥",
    pages: [
      {
        scene: "home",
        zh: "小鳄鱼最爱吃甜甜的小蛋糕和糖果，可是吃完从来不爱刷牙。",
        en: "Little Crocodile loved eating sweet cake and candy, but he never wanted to brush his teeth.",
        vocab: [
          { en: "crocodile", zh: "小鳄鱼" },
          { en: "cake", zh: "小蛋糕" },
          { en: "candy", zh: "糖果" },
        ],
        hotspots: [
          { emoji: "🐊", zh: "小鳄鱼", en: "Crocodile", x: 38, y: 60, size: 108, anim: "anim-wiggle", effect: "pop" },
          { emoji: "🎂", zh: "小蛋糕", en: "Cake", x: 72, y: 62, size: 84, anim: "anim-jiggle", effect: "sparkle" },
          { emoji: "🍬", zh: "糖果", en: "Candy", x: 78, y: 38, size: 70, anim: "anim-hop", effect: "pop" },
        ],
      },
      {
        scene: "home",
        zh: "“哎呀，牙牙有点疼！”小鳄鱼捂着腮帮子。小鸟医生飞过来：“快请小牙刷帮忙吧！”",
        en: "\"Ouch, my tooth hurts!\" Bird Doctor flew over, \"Let Mr. Toothbrush help clean your teeth!\"",
        vocab: [
          { en: "tooth", zh: "牙齿" },
          { en: "doctor", zh: "医生" },
          { en: "clean", zh: "干净的" },
        ],
        hotspots: [
          { emoji: "🐦", zh: "小鸟医生", en: "Bird doctor", x: 32, y: 42, size: 88, anim: "anim-fly", effect: "bird" },
          { emoji: "🐊", zh: "小鳄鱼", en: "Crocodile", x: 56, y: 64, size: 104, anim: "anim-nod", effect: "pop" },
          { emoji: "🪥", zh: "小牙刷", en: "Toothbrush", x: 80, y: 46, size: 78, anim: "anim-wiggle", effect: "sparkle" },
        ],
      },
      {
        scene: "home",
        zh: "上刷刷，下刷刷，左刷刷，右刷刷！香香的白泡泡把脏东西全都赶跑啦！",
        en: "Brush up, brush down, brush all around! Minty bubbles chased all the dirt away!",
        vocab: [
          { en: "brush", zh: "刷牙" },
          { en: "bubbles", zh: "泡泡" },
          { en: "clean", zh: "刷干净" },
        ],
        hotspots: [
          { emoji: "🪥", zh: "小牙刷", en: "Toothbrush", x: 30, y: 54, size: 86, anim: "anim-wiggle", effect: "pop" },
          { emoji: "🫧", zh: "泡泡", en: "Bubbles", x: 54, y: 42, size: 90, anim: "anim-balloon-rise", effect: "pop" },
          { emoji: "🐊", zh: "小鳄鱼", en: "Crocodile", x: 68, y: 66, size: 96, anim: "anim-hop", effect: "sparkle" },
        ],
      },
      {
        scene: "morning",
        zh: "小鳄鱼张开嘴哈哈一笑，露出一排亮晶晶的大白牙！每天早晚刷牙真棒！",
        en: "Little Crocodile smiled wide with shiny white teeth! Brushing every day feels wonderful!",
        vocab: [
          { en: "shiny", zh: "亮晶晶" },
          { en: "white", zh: "雪白的" },
          { en: "every day", zh: "每一天" },
        ],
        hotspots: [
          { emoji: "🐊", zh: "小鳄鱼", en: "Crocodile", x: 48, y: 58, size: 112, anim: "anim-hop", effect: "sparkle" },
          { emoji: "✨", zh: "闪闪亮", en: "Shiny", x: 26, y: 40, size: 76, anim: "anim-sun-spin", effect: "sparkle" },
          { emoji: "🍎", zh: "红苹果", en: "Apple", x: 76, y: 64, size: 78, anim: "anim-jiggle", effect: "pop" },
        ],
      },
    ],
  },

  // ==================== 第10本：晚安，森林朋友 ====================
  {
    id: "goodnight_forest",
    titleZh: "晚安，森林朋友",
    titleEn: "Goodnight, Forest Friends",
    tag: "睡前故事",
    coverBg: "linear-gradient(155deg, #273255 0%, #445382 100%)",
    spineColor: "#1B233D",
    darkCover: true,
    coverEmoji: "🌙",
    coverAccent: "🦌",
    pages: [
      {
        scene: "night",
        zh: "夕阳慢慢落下，柔柔的蓝夜空盖在森林上，弯弯的月亮出来值班啦。",
        en: "The sun went down softly. A calm blue night covered the forest, and the moon came out.",
        vocab: [
          { en: "forest", zh: "森林" },
          { en: "calm", zh: "安静的" },
          { en: "moon", zh: "弯月亮" },
        ],
        hotspots: [
          { emoji: "🌙", zh: "月亮", en: "Moon", x: 50, y: 34, size: 110, anim: "anim-sail", effect: "sparkle" },
          { emoji: "⭐", zh: "小星星", en: "Star", x: 24, y: 32, size: 72, anim: "anim-sun-spin", effect: "sparkle" },
          { emoji: "🌲", zh: "大松树", en: "Pine tree", x: 78, y: 62, size: 96, anim: "anim-sail", effect: "pop" },
        ],
      },
      {
        scene: "night",
        zh: "树洞里，小松鼠用毛茸茸的大尾巴当被子盖好：“晚安，大树公公！”",
        en: "Inside the tree, Little Squirrel tucked himself under his fluffy tail, \"Goodnight, big tree!\"",
        vocab: [
          { en: "squirrel", zh: "小松鼠" },
          { en: "tail", zh: "大尾巴" },
          { en: "blanket", zh: "小被子" },
        ],
        hotspots: [
          { emoji: "🐿️", zh: "小松鼠", en: "Squirrel", x: 48, y: 60, size: 104, anim: "anim-nod", effect: "pop" },
          { emoji: "💤", zh: "睡觉觉", en: "Sleep", x: 68, y: 38, size: 72, anim: "anim-balloon-rise", effect: "sparkle" },
          { emoji: "🌳", zh: "大树", en: "Tree", x: 24, y: 58, size: 96, anim: "anim-sail", effect: "pop" },
        ],
      },
      {
        scene: "night",
        zh: "草坪上，小鹿依偎在鹿妈妈温暖的怀里，轻轻打了个哈欠闭上眼睛。",
        en: "On the soft grass, Little Deer cuddled close to Mother Deer, yawned gently, and closed his eyes.",
        vocab: [
          { en: "deer", zh: "小鹿" },
          { en: "cuddle", zh: "依偎抱抱" },
          { en: "yawn", zh: "打哈欠" },
        ],
        hotspots: [
          { emoji: "🦌", zh: "小鹿", en: "Deer", x: 48, y: 60, size: 108, anim: "anim-nod", effect: "sparkle" },
          { emoji: "⭐", zh: "小星星", en: "Star", x: 26, y: 32, size: 74, anim: "anim-sun-spin", effect: "sparkle" },
          { emoji: "🌙", zh: "月亮", en: "Moon", x: 76, y: 30, size: 84, anim: "anim-sail", effect: "sparkle" },
        ],
      },
      {
        scene: "night",
        zh: "森林里的小动物都睡着啦。亲爱的宝宝也盖好小被子，晚安，做个甜甜的美梦！",
        en: "All the forest friends are fast asleep. Sweet dreams, dear baby. Goodnight!",
        vocab: [
          { en: "asleep", zh: "睡着了" },
          { en: "sweet dreams", zh: "甜甜美梦" },
          { en: "dear baby", zh: "亲爱宝宝" },
        ],
        hotspots: [
          { emoji: "👶", zh: "小宝宝", en: "Baby", x: 50, y: 58, size: 108, anim: "anim-nod", effect: "sparkle" },
          { emoji: "🧸", zh: "小熊玩偶", en: "Teddy Bear", x: 24, y: 66, size: 82, anim: "anim-wiggle", effect: "sparkle" },
          { emoji: "🌙", zh: "弯弯月亮", en: "Moon", x: 78, y: 28, size: 84, anim: "anim-sail", effect: "sparkle" },
        ],
      },
    ],
  },
];

/**
 * 小芽启蒙乐园 - 主交互逻辑（含超大动画剧场、分类筛选、自动儿歌弹奏与护眼控制）
 */
(() => {
  const stage = document.getElementById("stage");
  const fxLayer = document.getElementById("fxLayer");
  const navButtons = document.querySelectorAll(".nav-btn");
  const stageFullBtn = document.getElementById("stageFullBtn");
  const exitStageFullBtn = document.getElementById("exitStageFullBtn");
  const appShell = document.querySelector(".app-shell");
  const muteBtn = document.getElementById("muteBtn");
  const langBadge = document.getElementById("langBadge");
  const keyboardHint = document.getElementById("keyboardHint");

  // 超大动画剧场元素
  const spotlightOverlay = document.getElementById("spotlightOverlay");
  const spotlightCard = document.getElementById("spotlightCard");
  const spotlightScene = document.getElementById("spotlightScene");
  const spotlightProps = document.getElementById("spotlightProps");
  const spotlightSound = document.getElementById("spotlightSound");
  const spotlightHeroBtn = document.getElementById("spotlightHeroBtn");
  const spotlightHero = document.getElementById("spotlightHero");
  const spotlightZh = document.getElementById("spotlightZh");
  const spotlightEn = document.getElementById("spotlightEn");

  // 家长设置与护眼定时器元素
  const parentBtn = document.getElementById("parentBtn");
  const parentHoldFill = document.getElementById("parentHoldFill");
  const parentModal = document.getElementById("parentModal");
  const closeParentModal = document.getElementById("closeParentModal");
  const langSegmented = document.getElementById("langSegmented");
  const speedSegmented = document.getElementById("speedSegmented");
  const timerSegmented = document.getElementById("timerSegmented");
  const moduleToggleGrid = document.getElementById("moduleToggleGrid");
  const modulePresetRow = document.getElementById("modulePresetRow");
  const timerStatus = document.getElementById("timerStatus");
  const fullscreenBtn = document.getElementById("fullscreenBtn");
  const restOverlay = document.getElementById("restOverlay");
  const resumeFromRestBtn = document.getElementById("resumeFromRestBtn");

  // 应用状态
  let currentModule = "animals"; // animals | family | colors | toys | flashcards | math
  let animalFilter = "全部";
  let colorFilter = "全部";
  let flashcardIndex = 0;
  let mathMode = "mixed"; // mixed | add | sub
  let mathQuestion = null;
  let mathSolved = false;
  let lastKeyTriggerAt = 0;
  let spotlightTimer = null;
  let currentSpotlightPayload = null;
  let activeSongTimer = null;

  // 护眼定时器状态
  let restLimitMinutes = 5;
  let remainingSeconds = 5 * 60;
  let timerInterval = null;

  const LANG_LABELS = {
    both: "中英双语",
    zh: "仅中文",
    en: "仅英文",
  };

  // ==================== 柔和粒子反馈 ====================
  const FX_SYMBOLS = ["✨", "⭐", "🎵", "💛", "🌸", "🫧"];

  function spawnBurst(x, y, count = 6, customSymbols = null) {
    const pool = customSymbols && customSymbols.length ? customSymbols : FX_SYMBOLS;
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "fx-particle";
      el.textContent = pool[Math.floor(Math.random() * pool.length)];
      const dx = (Math.random() - 0.5) * 180;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.setProperty("--dx", `${dx}px`);
      fxLayer.appendChild(el);
      setTimeout(() => el.remove(), 880);
    }
  }

  function triggerBounce(el) {
    if (!el) return;
    el.classList.remove("popped");
    void el.offsetWidth;
    el.classList.add("popped");
  }

  function triggerVisualAnim(actorEl, animClass) {
    if (!actorEl || !animClass) return;
    actorEl.classList.remove(animClass);
    void actorEl.offsetWidth;
    actorEl.classList.add(animClass);
    setTimeout(() => {
      actorEl.classList.remove(animClass);
    }, 1400);
  }

  // ==================== 形状 SVG 生成 ====================
  function renderShapeSvg(shape, color) {
    switch (shape) {
      case "circle":
        return `<svg width="86" height="86" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="${color}" stroke="#fff" stroke-width="5"/></svg>`;
      case "square":
        return `<svg width="86" height="86" viewBox="0 0 100 100" aria-hidden="true"><rect x="14" y="14" width="72" height="72" rx="16" fill="${color}" stroke="#fff" stroke-width="5"/></svg>`;
      case "triangle":
        return `<svg width="86" height="86" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 12 L88 82 Q90 86 85 86 L15 86 Q10 86 12 82 Z" fill="${color}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></svg>`;
      case "heart":
        return `<svg width="86" height="86" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 84 C20 64 12 46 12 33 C12 20 22 12 34 12 C42 12 47 16 50 22 C53 16 58 12 66 12 C78 12 88 20 88 33 C88 46 80 64 50 84 Z" fill="${color}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></svg>`;
      case "moon":
        return `<svg width="86" height="86" viewBox="0 0 100 100" aria-hidden="true"><path d="M66 16 A36 36 0 1 0 82 72 A28 28 0 1 1 66 16 Z" fill="${color}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></svg>`;
      case "star":
      default:
        return `<svg width="86" height="86" viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,10 61,36 90,38 68,57 75,86 50,70 25,86 32,57 10,38 39,36" fill="${color}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></svg>`;
    }
  }

  // ==================== 超大动画剧场（Spotlight） ====================
  function spawnSpotlightProps(propsList) {
    spotlightProps.innerHTML = "";
    const icons = propsList && propsList.length ? propsList : FX_SYMBOLS;
    const positions = [
      { tx: "-220px", ty: "-120px" },
      { tx: "220px", ty: "-120px" },
      { tx: "-250px", ty: "20px" },
      { tx: "250px", ty: "20px" },
      { tx: "-180px", ty: "130px" },
      { tx: "180px", ty: "130px" },
      { tx: "0px", ty: "-165px" },
    ];

    positions.forEach((pos, idx) => {
      const span = document.createElement("span");
      span.className = "orbit-prop";
      span.textContent = icons[idx % icons.length];
      span.style.left = "50%";
      span.style.top = "45%";
      span.style.setProperty("--tx", pos.tx);
      span.style.setProperty("--ty", pos.ty);
      span.style.animationDelay = `${(idx * 0.06).toFixed(2)}s`;
      spotlightProps.appendChild(span);
    });
  }

  function openSpotlight(payload) {
    currentSpotlightPayload = payload;
    clearTimeout(spotlightTimer);

    spotlightCard.style.background = payload.bg || "#FFFBF2";
    spotlightScene.className = "spotlight-scene";
    if (payload.scene) {
      spotlightScene.classList.add(`scene-${payload.scene}`);
    }

    if (payload.soundText) {
      spotlightSound.textContent = payload.soundText;
      spotlightSound.classList.remove("hidden");
    } else {
      spotlightSound.classList.add("hidden");
    }

    spotlightHero.innerHTML = `<span class="visual-actor ${payload.idleAnim || "idle-breathe"}">${payload.visualHtml}</span>`;
    spotlightZh.textContent = payload.zh;
    spotlightEn.textContent = payload.en;

    spotlightOverlay.classList.remove("hidden");
    replaySpotlightAction();
  }

  function replaySpotlightAction() {
    if (!currentSpotlightPayload) return;
    clearTimeout(spotlightTimer);

    const actor = spotlightHero.querySelector(".visual-actor");
    triggerVisualAnim(actor, currentSpotlightPayload.anim || "anim-hop");
    spawnSpotlightProps(currentSpotlightPayload.props);

    BabyAudio.speakBilingual(
      currentSpotlightPayload.zh,
      currentSpotlightPayload.en,
      currentSpotlightPayload.effect
    );

    // 约 3.4 秒后自动温柔退回列表，方便宝宝继续点其他卡片
    spotlightTimer = setTimeout(() => {
      closeSpotlight();
    }, 3400);
  }

  function closeSpotlight() {
    clearTimeout(spotlightTimer);
    if (!spotlightOverlay.classList.contains("hidden")) {
      BabyAudio.stopAll();
    }
    spotlightOverlay.classList.add("hidden");
    currentSpotlightPayload = null;
  }

  spotlightHeroBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    replaySpotlightAction();
  });

  spotlightOverlay.addEventListener("click", (e) => {
    if (e.target === spotlightOverlay) {
      closeSpotlight();
    }
  });

  // ==================== 停止儿歌播放 ====================
  function stopSongPlayback() {
    if (activeSongTimer) {
      clearTimeout(activeSongTimer);
      activeSongTimer = null;
    }
    document.querySelectorAll(".song-btn").forEach((b) => b.classList.remove("playing"));
  }

  // 全部 13 个板块定义与家长可见性开关（持久化保存）
  const ALL_MODULES = [
    { id: "animals", label: "🐱 动物与车" },
    { id: "family", label: "👨‍👩‍👧 认家人" },
    { id: "books", label: "📚 绘本馆" },
    { id: "body", label: "👀 身体部位" },
    { id: "habits", label: "🪥 好习惯" },
    { id: "doodle", label: "🎨 彩虹画板" },
    { id: "colors", label: "🍎 颜色水果" },
    { id: "toys", label: "🫧 泡泡与琴" },
    { id: "flashcards", label: "📖 双语闪卡" },
    { id: "games", label: "🎮 小游戏" },
    { id: "lullaby", label: "🌙 睡前哄睡" },
    { id: "math", label: "🔢 加减法" },
    { id: "poetry", label: "📜 古诗词" },
  ];

  const MODULE_PRESETS = {
    age1: ["animals", "family", "books", "body", "habits", "doodle", "toys", "games", "lullaby", "poetry"],
    all: ALL_MODULES.map((m) => m.id),
    bedtime: ["books", "lullaby", "poetry", "family"],
  };

  const STORAGE_KEY_MODULES = "xiaoya_enabled_modules";
  const STORAGE_KEY_SEEN = "xiaoya_seen_modules";
  let enabledModules = new Set(ALL_MODULES.map((m) => m.id));
  try {
    const raw = localStorage.getItem(STORAGE_KEY_MODULES);
    const seenRaw = localStorage.getItem(STORAGE_KEY_SEEN);
    const seenSet = new Set(seenRaw ? JSON.parse(seenRaw) : []);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        enabledModules = new Set(parsed.filter((id) => ALL_MODULES.some((m) => m.id === id)));
        // 后续新增的板块自动默认开启，无需老用户手动重新勾选
        ALL_MODULES.forEach((m) => {
          if (!seenSet.has(m.id)) enabledModules.add(m.id);
        });
      }
    }
    localStorage.setItem(STORAGE_KEY_SEEN, JSON.stringify(ALL_MODULES.map((m) => m.id)));
  } catch (_) {}

  function saveEnabledModules() {
    try {
      localStorage.setItem(STORAGE_KEY_MODULES, JSON.stringify(Array.from(enabledModules)));
    } catch (_) {}
  }

  function applyModuleVisibility() {
    navButtons.forEach((btn) => {
      const mod = btn.dataset.module;
      const visible = enabledModules.has(mod);
      btn.classList.toggle("hidden", !visible);
    });

    // 若当前所在模块被家长隐藏了，自动切到第一个可见模块
    if (!enabledModules.has(currentModule)) {
      const firstVisible = ALL_MODULES.find((m) => enabledModules.has(m.id));
      if (firstVisible) {
        currentModule = firstVisible.id;
        navButtons.forEach((b) => b.classList.toggle("active", b.dataset.module === currentModule));
        renderStage();
      }
    }

    renderModuleToggleGrid();
  }

  function renderModuleToggleGrid() {
    if (!moduleToggleGrid) return;
    moduleToggleGrid.innerHTML = "";
    ALL_MODULES.forEach((m) => {
      const on = enabledModules.has(m.id);
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `mod-toggle-chip ${on ? "on" : ""}`;
      chip.dataset.modId = m.id;
      chip.textContent = `${on ? "✓" : "○"} ${m.label}`;
      chip.addEventListener("click", () => {
        if (enabledModules.has(m.id)) {
          if (enabledModules.size <= 1) return; // 至少保留 1 个模块
          enabledModules.delete(m.id);
        } else {
          enabledModules.add(m.id);
        }
        saveEnabledModules();
        BabyAudio.playEffect("tap");
        applyModuleVisibility();
      });
      moduleToggleGrid.appendChild(chip);
    });
  }

  if (modulePresetRow) {
    modulePresetRow.addEventListener("click", (e) => {
      const btn = e.target.closest(".preset-chip");
      if (!btn) return;
      const list = MODULE_PRESETS[btn.dataset.preset];
      if (!list) return;
      enabledModules = new Set(list);
      saveEnabledModules();
      BabyAudio.playEffect("sparkle");
      applyModuleVisibility();
    });
  }

  // ==================== 全局统一切换/后台停音总闸 ====================
  function silenceEverything() {
    stopSongPlayback();
    if (typeof BabyGames !== "undefined") BabyGames.cleanup();
    if (typeof BabyPoetry !== "undefined") BabyPoetry.cleanup();
    if (typeof BabyEarlyPlay !== "undefined") BabyEarlyPlay.cleanup();
    if (typeof BabyBooks !== "undefined") BabyBooks.cleanup();
    if (typeof BabyAudio !== "undefined" && BabyAudio.stopAll) {
      BabyAudio.stopAll();
    }
  }

  // 切换应用、切换浏览器标签页、手机划回桌面或锁屏时，立刻停止所有声音（保留当前画面）
  function pauseAudioOnBackground() {
    stopSongPlayback();
    if (typeof BabyPoetry !== "undefined") BabyPoetry.cleanup();
    if (typeof BabyBooks !== "undefined" && BabyBooks.stopAudio) BabyBooks.stopAudio();
    if (typeof BabyAudio !== "undefined" && BabyAudio.stopAll) {
      BabyAudio.stopAll();
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pauseAudioOnBackground();
    }
  });
  window.addEventListener("pagehide", pauseAudioOnBackground);
  window.addEventListener("blur", pauseAudioOnBackground);

  // ==================== 渲染各模块 ====================
  function renderStage() {
    closeSpotlight();
    silenceEverything();
    stage.innerHTML = "";
    if (currentModule === "animals") {
      keyboardHint.textContent = "🐾 点任意小动物或小车，打开超大动画剧场！拍打键盘任意键也会随机演出哦！";
      renderAnimalsModule();
      BabyAudio.preloadTexts(BABY_DATA.animalsVehicles);
    } else if (currentModule === "family") {
      keyboardHint.textContent = "👨‍👩‍👧 点一点爸爸、妈妈、爷爷、奶奶、外公、外婆，和宝宝一起喊家人吧！";
      renderFamilyModule();
      BabyAudio.preloadTexts(BABY_DATA.familyMembers);
    } else if (currentModule === "books") {
      keyboardHint.textContent = "📚 10本双语点读绘本：点画里的小动物或物体读单词，点中英文句子读整句！";
      if (typeof BabyBooks !== "undefined") {
        BabyBooks.render(stage, { spawnBurst });
      }
    } else if (currentModule === "body") {
      keyboardHint.textContent = "👀 点卡通小宝宝的眼睛、鼻子、耳朵、小手和小脚丫，边点边和宝宝指认吧！";
      if (typeof BabyEarlyPlay !== "undefined") {
        BabyEarlyPlay.renderBody(stage, { spawnBurst });
      }
    } else if (currentModule === "habits") {
      keyboardHint.textContent = "🪥 刷牙、洗手、喝水、睡觉、说拜拜、收玩具——每天玩一玩，养成好习惯！";
      if (typeof BabyEarlyPlay !== "undefined") {
        BabyEarlyPlay.renderHabits(stage, { spawnBurst });
      }
    } else if (currentModule === "doodle") {
      keyboardHint.textContent = "🎨 随便用手指或鼠标划拉屏幕，画出彩虹光带、星星和彩色泡泡！";
      if (typeof BabyEarlyPlay !== "undefined") {
        BabyEarlyPlay.renderDoodle(stage);
      }
    } else if (currentModule === "lullaby") {
      keyboardHint.textContent = "🌙 深蓝暗屏护眼哄睡：选择柔和八音盒或细雨/海浪白噪音，陪宝宝安稳入睡。";
      if (typeof BabyEarlyPlay !== "undefined") {
        BabyEarlyPlay.renderLullaby(stage);
      }
    } else if (currentModule === "colors") {
      keyboardHint.textContent = "🎨 点击颜色、形状或水果美食，欣赏大舞台动画并跟读中英文吧！";
      renderColorsModule();
      BabyAudio.preloadTexts(BABY_DATA.colorsShapesFruits);
    } else if (currentModule === "toys") {
      keyboardHint.textContent = "🫧 点天空吹泡泡、点泡泡戳破它；下方彩虹小钢琴支持听儿歌、鼠标点按或拍打键盘！";
      renderToysModule();
    } else if (currentModule === "flashcards") {
      keyboardHint.textContent = "📖 点击超大闪卡欣赏专属动画与双语读音，点左右箭头或按空格/方向键翻页。";
      renderFlashcardsModule();
      BabyAudio.preloadTexts(BABY_DATA.flashcards);
    } else if (currentModule === "math") {
      keyboardHint.textContent = "🔢 看可爱水果和气球动画学 10 以内加减法！点击大数字答题，或按键盘数字键。";
      renderMathModule();
      BabyAudio.preloadTexts([
        { zh: "答对啦！", en: "Great!" },
        { zh: "加", en: "plus" },
        { zh: "减", en: "minus" },
        { zh: "等于", en: "equals" },
        { zh: "等于几呢？", en: "What is" },
        ...Array.from({ length: 11 }, (_, n) => ({ zh: String(n), en: String(n) })),
      ]);
    } else if (currentModule === "games") {
      keyboardHint.textContent = "🎮 4款低龄亲子小游戏：敲地鼠、戳气球、敲彩蛋、喂小动物！触屏、鼠标和拍键盘都能玩！";
      if (typeof BabyGames !== "undefined") {
        BabyGames.render(stage, { spawnBurst });
      }
    } else if (currentModule === "poetry") {
      keyboardHint.textContent = "📜 小学 117 首必背古诗词带注音与温婉女声慢读，家长可随时一键关闭有声朗读。";
      if (typeof BabyPoetry !== "undefined") {
        BabyPoetry.render(stage);
      }
    }
  }

  // 新增模块：认家人（多列大卡片网格，支持真实家人照片）
  function renderFamilyModule() {
    const grid = document.createElement("div");
    grid.className = "card-grid";

    BABY_DATA.familyMembers.forEach((item) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "baby-card";
      card.dataset.id = item.id;
      card.style.background = item.bg;

      const visualHtml = item.photo
        ? `<img class="family-photo" src="${item.photo}" alt="${item.zh}" loading="lazy" decoding="async" />`
        : item.emoji;

      card.innerHTML = `
        <span class="sound-bubble">${item.soundTextZh}</span>
        <div class="card-visual">
          <span class="visual-actor ${item.idleAnim || "idle-breathe"}">${visualHtml}</span>
        </div>
        <div class="card-zh">${item.zh}</div>
        <div class="card-en">${item.en}</div>
      `;

      card.addEventListener("click", (e) => {
        triggerBounce(card);
        const rect = card.getBoundingClientRect();
        spawnBurst(
          e.clientX || rect.left + rect.width / 2,
          e.clientY || rect.top + rect.height / 2,
          8,
          item.props
        );
        openSpotlight({
          visualHtml,
          zh: item.zh,
          en: item.en,
          soundText: BabyAudio.getLangMode() === "en" ? item.soundTextEn : item.soundTextZh,
          effect: item.effect,
          anim: item.anim,
          idleAnim: item.idleAnim,
          scene: item.scene,
          props: item.props,
          bg: item.bg,
        });
      });

      grid.appendChild(card);
    });

    stage.appendChild(grid);
  }

  // 模块1：动物与交通工具
  function renderAnimalsModule() {
    const categories = ["全部", "动物", "交通工具"];
    const bar = document.createElement("div");
    bar.className = "category-bar";

    categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `sub-pill ${animalFilter === cat ? "active" : ""}`;
      btn.textContent = cat;
      btn.addEventListener("click", () => {
        animalFilter = cat;
        BabyAudio.playEffect("tap");
        renderStage();
      });
      bar.appendChild(btn);
    });
    stage.appendChild(bar);

    const grid = document.createElement("div");
    grid.className = "card-grid";

    const list =
      animalFilter === "全部"
        ? BABY_DATA.animalsVehicles
        : BABY_DATA.animalsVehicles.filter((i) => i.category === animalFilter);

    list.forEach((item) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "baby-card";
      card.dataset.id = item.id;
      card.style.background = item.bg;
      card.innerHTML = `
        <span class="sound-bubble">${item.soundTextZh}</span>
        <div class="card-visual">
          <span class="visual-actor ${item.idleAnim || "idle-breathe"}">${item.emoji}</span>
        </div>
        <div class="card-zh">${item.zh}</div>
        <div class="card-en">${item.en}</div>
      `;

      card.addEventListener("click", (e) => {
        triggerBounce(card);
        const rect = card.getBoundingClientRect();
        spawnBurst(
          e.clientX || rect.left + rect.width / 2,
          e.clientY || rect.top + rect.height / 2,
          7,
          item.props
        );
        openSpotlight({
          visualHtml: item.emoji,
          zh: item.zh,
          en: item.en,
          soundText: BabyAudio.getLangMode() === "en" ? item.soundTextEn : item.soundTextZh,
          effect: item.effect,
          anim: item.anim,
          idleAnim: item.idleAnim,
          scene: item.scene,
          props: item.props,
          bg: item.bg,
        });
      });

      grid.appendChild(card);
    });

    stage.appendChild(grid);
  }

  // 模块2：颜色、形状与水果美食
  function renderColorsModule() {
    const categories = ["全部", "颜色", "形状", "水果美食"];
    const bar = document.createElement("div");
    bar.className = "category-bar";

    categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `sub-pill ${colorFilter === cat ? "active" : ""}`;
      btn.textContent = cat;
      btn.addEventListener("click", () => {
        colorFilter = cat;
        BabyAudio.playEffect("tap");
        renderStage();
      });
      bar.appendChild(btn);
    });
    stage.appendChild(bar);

    const grid = document.createElement("div");
    grid.className = "card-grid";

    const list =
      colorFilter === "全部"
        ? BABY_DATA.colorsShapesFruits
        : BABY_DATA.colorsShapesFruits.filter((i) => i.category === colorFilter);

    list.forEach((item) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "baby-card";
      card.style.background = item.bg;

      let visualHtml = "";
      let animClass = "anim-jiggle";
      let idleClass = "idle-breathe";
      let scene = "meadow";

      if (item.kind === "color") {
        visualHtml = `<div class="color-swatch" style="background:${item.colorHex}"></div>`;
        animClass = "anim-ripple";
        scene = "sky";
      } else if (item.kind === "shape") {
        idleClass = item.shape === "star" ? "idle-spin-slow" : "idle-sway";
        visualHtml = renderShapeSvg(item.shape, item.colorHex);
        animClass = "anim-spin-pop";
        scene = "sky";
      } else {
        visualHtml = item.emoji;
        idleClass = "idle-sway";
        animClass = "anim-jiggle";
        scene = "meadow";
      }

      card.innerHTML = `
        <div class="card-visual">
          <span class="visual-actor ${idleClass}">${visualHtml}</span>
        </div>
        <div class="card-zh">${item.zh}</div>
        <div class="card-en">${item.en}</div>
      `;

      card.addEventListener("click", (e) => {
        triggerBounce(card);
        const rect = card.getBoundingClientRect();
        spawnBurst(
          e.clientX || rect.left + rect.width / 2,
          e.clientY || rect.top + rect.height / 2,
          7,
          item.props
        );
        openSpotlight({
          visualHtml,
          zh: item.zh,
          en: item.en,
          soundText: "",
          effect: item.effect,
          anim: animClass,
          idleAnim: idleClass,
          scene,
          props: item.props,
          bg: item.bg,
        });
      });

      grid.appendChild(card);
    });

    stage.appendChild(grid);
  }

  // 模块3：戳泡泡 + 彩虹小钢琴 + 自动儿歌演示
  const BUBBLE_COLORS = [
    "rgba(255, 183, 178, 0.72)",
    "rgba(255, 218, 193, 0.75)",
    "rgba(226, 240, 203, 0.78)",
    "rgba(181, 234, 215, 0.75)",
    "rgba(199, 206, 234, 0.75)",
    "rgba(253, 235, 168, 0.78)",
  ];
  const BUBBLE_ICONS = ["🫧", "⭐", "🌸", "🎵", "🦋", "🎈", "☁️"];

  function renderToysModule() {
    const wrapper = document.createElement("div");
    wrapper.className = "toys-wrapper";

    // 儿歌自动弹奏栏
    const songBar = document.createElement("div");
    songBar.className = "song-bar";

    Object.entries(BABY_DATA.songs).forEach(([key, song]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "song-btn";
      btn.dataset.song = key;
      btn.textContent = `🎵 听儿歌：${song.name}`;
      btn.addEventListener("click", () => playSongDemo(key, btn));
      songBar.appendChild(btn);
    });

    const stopBtn = document.createElement("button");
    stopBtn.type = "button";
    stopBtn.className = "song-btn";
    stopBtn.textContent = "⏹ 停止弹奏";
    stopBtn.addEventListener("click", () => {
      stopSongPlayback();
      BabyAudio.playEffect("tap");
    });
    songBar.appendChild(stopBtn);

    // 上半区：泡泡池
    const arena = document.createElement("div");
    arena.className = "bubble-arena";
    arena.id = "bubbleArena";
    arena.innerHTML = `<div class="arena-prompt">点一点吹泡泡，再点泡泡戳破它 🫧</div>`;

    arena.addEventListener("click", (e) => {
      if (e.target.classList.contains("bubble")) return;
      const rect = arena.getBoundingClientRect();
      spawnBubble(arena, e.clientX - rect.left, e.clientY - rect.top);
      BabyAudio.playEffect("sparkle");
    });

    setTimeout(() => {
      if (!document.body.contains(arena)) return;
      const rect = arena.getBoundingClientRect();
      for (let i = 0; i < 8; i++) {
        const bx = 70 + Math.random() * Math.max(120, rect.width - 140);
        const by = 60 + Math.random() * Math.max(80, rect.height - 120);
        spawnBubble(arena, bx, by);
      }
    }, 30);

    // 下半区：彩虹小钢琴
    const piano = document.createElement("div");
    piano.className = "piano-board";
    piano.id = "pianoBoard";

    BABY_DATA.pianoKeys.forEach((k, idx) => {
      const keyBtn = document.createElement("button");
      keyBtn.type = "button";
      keyBtn.className = "piano-key";
      keyBtn.dataset.index = String(idx);
      keyBtn.style.background = k.color;
      keyBtn.innerHTML = `
        <span class="piano-note">${k.note}</span>
        <span class="piano-zh">${k.labelZh}</span>
        <span class="piano-hint">${k.keyHint}</span>
      `;
      keyBtn.addEventListener("pointerdown", () => {
        stopSongPlayback();
        playPianoKey(idx, keyBtn);
      });
      piano.appendChild(keyBtn);
    });

    wrapper.appendChild(songBar);
    wrapper.appendChild(arena);
    wrapper.appendChild(piano);
    stage.appendChild(wrapper);
  }

  function playSongDemo(songKey, btnEl) {
    stopSongPlayback();
    const song = BABY_DATA.songs[songKey];
    if (!song) return;
    btnEl.classList.add("playing");

    let step = 0;
    function nextNote() {
      if (currentModule !== "toys" || step >= song.notes.length) {
        stopSongPlayback();
        return;
      }
      const noteIdx = song.notes[step];
      if (noteIdx >= 0) {
        const keyEl = document.querySelector(`.piano-key[data-index="${noteIdx}"]`);
        playPianoKey(noteIdx, keyEl);
        const arena = document.getElementById("bubbleArena");
        if (arena) {
          const rect = arena.getBoundingClientRect();
          spawnBubble(
            arena,
            70 + Math.random() * Math.max(100, rect.width - 140),
            60 + Math.random() * Math.max(80, rect.height - 120)
          );
        }
      }
      step += 1;
      activeSongTimer = setTimeout(nextNote, song.tempoMs);
    }

    nextNote();
  }

  function spawnBubble(arena, x, y) {
    if (!arena) return;
    const existing = arena.querySelectorAll(".bubble");
    if (existing.length >= 18) {
      existing[0].remove();
    }

    const size = 78 + Math.floor(Math.random() * 48);
    const bubble = document.createElement("button");
    bubble.type = "button";
    bubble.className = "bubble";
    bubble.style.width = `${size}px`;
    bubble.style.height = `${size}px`;
    bubble.style.left = `${Math.max(10, x - size / 2)}px`;
    bubble.style.top = `${Math.max(10, y - size / 2)}px`;
    bubble.style.background = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
    bubble.style.animationDelay = `${(Math.random() * 2).toFixed(2)}s`;
    bubble.textContent = BUBBLE_ICONS[Math.floor(Math.random() * BUBBLE_ICONS.length)];

    bubble.addEventListener("click", (e) => {
      e.stopPropagation();
      const rect = bubble.getBoundingClientRect();
      BabyAudio.playEffect("pop");
      spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 7);
      bubble.style.transform = "scale(1.5)";
      bubble.style.opacity = "0";
      setTimeout(() => {
        bubble.remove();
        if (document.body.contains(arena) && arena.querySelectorAll(".bubble").length < 5) {
          const aRect = arena.getBoundingClientRect();
          spawnBubble(
            arena,
            70 + Math.random() * Math.max(100, aRect.width - 140),
            60 + Math.random() * Math.max(80, aRect.height - 120)
          );
        }
      }, 140);
    });

    arena.appendChild(bubble);
  }

  function playPianoKey(index, keyEl) {
    const k = BABY_DATA.pianoKeys[index];
    if (!k) return;
    BabyAudio.playTone(k.freq, 0.55, "triangle", 0.24);
    BabyAudio.playTone(k.freq * 2, 0.3, "sine", 0.08);

    if (keyEl) {
      keyEl.classList.add("pressed");
      const rect = keyEl.getBoundingClientRect();
      spawnBurst(rect.left + rect.width / 2, rect.top + 12, 4, ["🎵", "✨", "⭐"]);
      setTimeout(() => keyEl.classList.remove("pressed"), 170);
    }
  }

  // 模块4：极简双语闪卡
  function renderFlashcardsModule() {
    const item = BABY_DATA.flashcards[flashcardIndex];
    const container = document.createElement("div");
    container.className = "flashcard-stage";

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "arrow-btn";
    prevBtn.textContent = "◀";
    prevBtn.setAttribute("aria-label", "上一张");
    prevBtn.addEventListener("click", () => changeFlashcard(-1));

    const card = document.createElement("button");
    card.type = "button";
    card.className = "flashcard-main";
    card.id = "activeFlashcard";
    card.style.background = item.bg;
    card.innerHTML = `
      <span class="flashcard-index">${flashcardIndex + 1} / ${BABY_DATA.flashcards.length}</span>
      <div class="flashcard-emoji">
        <span class="visual-actor ${item.idleAnim || "idle-float"}">${item.emoji}</span>
      </div>
      <div class="flashcard-zh">${item.zh}</div>
      <div class="flashcard-en">${item.en}</div>
      <div class="flashcard-tip">${item.tipZh}</div>
    `;
    card.addEventListener("click", (e) => {
      speakCurrentFlashcard(card, e.clientX, e.clientY);
    });

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "arrow-btn";
    nextBtn.textContent = "▶";
    nextBtn.setAttribute("aria-label", "下一张");
    nextBtn.addEventListener("click", () => changeFlashcard(1));

    container.appendChild(prevBtn);
    container.appendChild(card);
    container.appendChild(nextBtn);
    stage.appendChild(container);
  }

  function speakCurrentFlashcard(cardEl, x, y) {
    const item = BABY_DATA.flashcards[flashcardIndex];
    triggerBounce(cardEl);
    triggerVisualAnim(cardEl.querySelector(".visual-actor"), item.anim || "anim-hop");
    const rect = cardEl.getBoundingClientRect();
    spawnBurst(
      x || rect.left + rect.width / 2,
      y || rect.top + rect.height / 2,
      10,
      item.props
    );
    BabyAudio.speakBilingual(item.zh, item.en, item.effect);
  }

  function changeFlashcard(delta) {
    const total = BABY_DATA.flashcards.length;
    flashcardIndex = (flashcardIndex + delta + total) % total;
    renderStage();
    const card = document.getElementById("activeFlashcard");
    if (card) {
      speakCurrentFlashcard(card);
    }
  }

  // ==================== 模块5：10以内动画加减法 ====================
  const MATH_OBJECTS = [
    { emoji: "🍎", zh: "个苹果", en: "apples" },
    { emoji: "🍓", zh: "颗草莓", en: "strawberries" },
    { emoji: "🦆", zh: "只小鸭", en: "ducks" },
    { emoji: "🎈", zh: "个气球", en: "balloons" },
    { emoji: "⭐", zh: "颗星星", en: "stars" },
    { emoji: "🧸", zh: "只小熊", en: "bears" },
    { emoji: "🍌", zh: "根香蕉", en: "bananas" },
  ];

  function createMathQuestion() {
    const op =
      mathMode === "add"
        ? "+"
        : mathMode === "sub"
          ? "-"
          : Math.random() < 0.55
            ? "+"
            : "-";

    let a = 1;
    let b = 1;
    let answer = 2;

    if (op === "+") {
      answer = 2 + Math.floor(Math.random() * 9); // 2 ~ 10
      a = 1 + Math.floor(Math.random() * (answer - 1));
      b = answer - a;
    } else {
      a = 2 + Math.floor(Math.random() * 9); // 2 ~ 10
      b = 1 + Math.floor(Math.random() * (a - 1));
      answer = a - b; // 1 ~ 9
    }

    const obj = MATH_OBJECTS[Math.floor(Math.random() * MATH_OBJECTS.length)];
    const options = new Set([answer]);
    while (options.size < 3) {
      const delta = Math.floor(Math.random() * 5) - 2;
      const cand = Math.max(0, Math.min(10, answer + (delta === 0 ? 1 : delta)));
      options.add(cand);
    }
    const choices = Array.from(options).sort((x, y) => x - y);

    mathQuestion = { a, b, op, answer, obj, choices };
    mathSolved = false;
  }

  function speakMathPrompt(includeAnswer = false) {
    if (!mathQuestion) return;
    const { a, b, op, answer } = mathQuestion;
    const opZh = op === "+" ? "加" : "减";
    const opEn = op === "+" ? "plus" : "minus";
    if (includeAnswer) {
      BabyAudio.speakBilingual(
        `答对啦！${a}${opZh}${b}等于${answer}`,
        `Great! ${a} ${opEn} ${b} equals ${answer}`,
        "sparkle"
      );
    } else {
      BabyAudio.speakBilingual(
        `${a}${opZh}${b}等于几呢？`,
        `What is ${a} ${opEn} ${b}?`,
        "pop"
      );
    }
  }

  function renderMathModule(keepQuestion = false) {
    if (!keepQuestion || !mathQuestion) {
      createMathQuestion();
    }
    const q = mathQuestion;
    const wrapper = document.createElement("div");
    wrapper.className = "math-wrapper";

    // 顶部模式与控制条
    const toolbar = document.createElement("div");
    toolbar.className = "math-toolbar";

    [
      { id: "mixed", label: "加减混合" },
      { id: "add", label: "只练加法 (+)" },
      { id: "sub", label: "只练减法 (-)" },
    ].forEach((m) => {
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = `sub-pill ${mathMode === m.id ? "active" : ""}`;
      pill.textContent = m.label;
      pill.addEventListener("click", () => {
        mathMode = m.id;
        BabyAudio.playEffect("tap");
        renderStage();
      });
      toolbar.appendChild(pill);
    });

    const replayBtn = document.createElement("button");
    replayBtn.type = "button";
    replayBtn.className = "song-btn";
    replayBtn.textContent = "🎬 再看动画";
    replayBtn.addEventListener("click", () => {
      renderStage();
      speakMathPrompt(false);
    });
    toolbar.appendChild(replayBtn);

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "song-btn";
    nextBtn.textContent = "🔄 换一题";
    nextBtn.addEventListener("click", () => {
      createMathQuestion();
      renderMathOnly();
      speakMathPrompt(false);
    });
    toolbar.appendChild(nextBtn);

    // 主算式与动画舞台
    const stageCard = document.createElement("div");
    stageCard.className = "math-stage-card";

    const eq = document.createElement("div");
    eq.className = "math-equation";
    eq.innerHTML = `
      <span class="math-num-badge">${q.a}</span>
      <span class="math-op-sign">${q.op}</span>
      <span class="math-num-badge">${q.b}</span>
      <span class="math-op-sign">=</span>
      <span class="math-num-badge answer-slot" id="mathAnswerSlot">${mathSolved ? q.answer : "?"}</span>
    `;

    const arena = document.createElement("div");
    arena.className = "math-visual-arena";
    arena.id = "mathVisualArena";

    if (q.op === "+") {
      // 加法：左右两组实物依次弹跳出现
      const groupA = document.createElement("div");
      groupA.className = "math-group";
      for (let i = 0; i < q.a; i++) {
        const span = document.createElement("span");
        span.className = "math-item";
        span.textContent = q.obj.emoji;
        span.style.animationDelay = `${(i * 0.1).toFixed(2)}s`;
        groupA.appendChild(span);
      }

      const plusSign = document.createElement("span");
      plusSign.className = "math-group-op";
      plusSign.textContent = "+";

      const groupB = document.createElement("div");
      groupB.className = "math-group";
      for (let i = 0; i < q.b; i++) {
        const span = document.createElement("span");
        span.className = "math-item";
        span.textContent = q.obj.emoji;
        span.style.animationDelay = `${((q.a + i) * 0.1 + 0.15).toFixed(2)}s`;
        groupB.appendChild(span);
      }

      arena.appendChild(groupA);
      arena.appendChild(plusSign);
      arena.appendChild(groupB);
    } else {
      // 减法：先全部出现，再让最后 b 个缓缓飘走消失
      const group = document.createElement("div");
      group.className = "math-group";
      for (let i = 0; i < q.a; i++) {
        const span = document.createElement("span");
        span.className = "math-item";
        span.textContent = q.obj.emoji;
        span.style.animationDelay = `${(i * 0.08).toFixed(2)}s`;
        if (i >= q.answer) {
          span.dataset.takeaway = "1";
        }
        group.appendChild(span);
      }
      arena.appendChild(group);

      // 等实物全部进场后，演示飘走动画
      setTimeout(() => {
        if (!document.body.contains(arena)) return;
        arena.querySelectorAll('[data-takeaway="1"]').forEach((el, idx) => {
          setTimeout(() => {
            el.classList.add("take-away");
            BabyAudio.playEffect("pop");
          }, idx * 240);
        });
      }, q.a * 85 + 320);
    }

    const feedback = document.createElement("div");
    feedback.className = "math-feedback";
    feedback.id = "mathFeedback";
    feedback.textContent =
      q.op === "+"
        ? `数一数，一共有几${q.obj.zh}呀？`
        : `飞走了 ${q.b} ${q.obj.zh}，还剩几${q.obj.zh}呀？`;

    const choicesEl = document.createElement("div");
    choicesEl.className = "math-choices";

    q.choices.forEach((num) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "math-choice-btn";
      btn.dataset.choice = String(num);
      btn.textContent = String(num);
      btn.addEventListener("click", (e) => handleMathChoice(num, btn, e.clientX, e.clientY));
      choicesEl.appendChild(btn);
    });

    stageCard.appendChild(eq);
    stageCard.appendChild(arena);
    stageCard.appendChild(feedback);
    stageCard.appendChild(choicesEl);

    wrapper.appendChild(toolbar);
    wrapper.appendChild(stageCard);
    stage.appendChild(wrapper);
  }

  function renderMathOnly() {
    stage.innerHTML = "";
    renderMathModule(true);
  }

  function handleMathChoice(num, btnEl, x, y) {
    if (!mathQuestion || mathSolved) return;
    const feedback = document.getElementById("mathFeedback");
    const slot = document.getElementById("mathAnswerSlot");
    const arena = document.getElementById("mathVisualArena");

    if (num === mathQuestion.answer) {
      mathSolved = true;
      btnEl.classList.add("correct");
      if (slot) slot.textContent = String(mathQuestion.answer);
      if (feedback) {
        feedback.textContent = `🎉 真棒！${mathQuestion.a} ${mathQuestion.op} ${mathQuestion.b} = ${mathQuestion.answer}`;
        feedback.classList.add("success");
      }

      // 庆祝烟花 + 逐个发光数数动画
      const rect = btnEl.getBoundingClientRect();
      spawnBurst(x || rect.left + rect.width / 2, y || rect.top + rect.height / 2, 14, [
        "🎉",
        "⭐",
        "✨",
        mathQuestion.obj.emoji,
      ]);

      if (arena) {
        arena.classList.add("merged");
        const remainingItems = Array.from(arena.querySelectorAll(".math-item")).filter(
          (el) => !el.dataset.takeaway
        );
        remainingItems.forEach((el, idx) => {
          setTimeout(() => {
            el.classList.remove("count-pulse");
            void el.offsetWidth;
            el.classList.add("count-pulse");
            const note = BABY_DATA.pianoKeys[idx % BABY_DATA.pianoKeys.length];
            BabyAudio.playTone(note.freq, 0.25, "triangle", 0.16);
          }, idx * 200);
        });
      }

      speakMathPrompt(true);

      // 3 秒后自动出下一题
      setTimeout(() => {
        if (currentModule === "math" && mathSolved) {
          createMathQuestion();
          renderMathOnly();
          speakMathPrompt(false);
        }
      }, 3200);
    } else {
      btnEl.classList.add("wrong");
      BabyAudio.playEffect("tap");
      if (feedback) {
        feedback.textContent = "再仔细数一数上面的图案哦~";
      }
      setTimeout(() => btnEl.classList.remove("wrong"), 450);
    }
  }

  // ==================== 模块切换 ====================
  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentModule = btn.dataset.module;
      navButtons.forEach((b) => b.classList.toggle("active", b === btn));
      BabyAudio.playEffect("tap");
      renderStage();
    });
  });

  // ==================== 全站通用全屏沉浸模式（全部13个项目通用） ====================
  let isStageFullscreen = false;

  function setStageFullscreen(next) {
    isStageFullscreen = Boolean(next);
    if (appShell) appShell.classList.toggle("stage-fullscreen", isStageFullscreen);
    if (exitStageFullBtn) exitStageFullBtn.classList.toggle("hidden", !isStageFullscreen);
    if (stageFullBtn) stageFullBtn.textContent = isStageFullscreen ? "✕" : "⛶";

    if (isStageFullscreen) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    // 通知画板等需要自适应尺寸的模块重算尺寸
    setTimeout(() => window.dispatchEvent(new Event("resize")), 80);
  }

  if (stageFullBtn) {
    stageFullBtn.addEventListener("click", () => {
      BabyAudio.playEffect("tap");
      setStageFullscreen(!isStageFullscreen);
    });
  }

  if (exitStageFullBtn) {
    exitStageFullBtn.addEventListener("click", () => {
      BabyAudio.playEffect("tap");
      setStageFullscreen(false);
    });
  }

  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && isStageFullscreen) {
      isStageFullscreen = false;
      if (appShell) appShell.classList.remove("stage-fullscreen");
      if (exitStageFullBtn) exitStageFullBtn.classList.add("hidden");
      if (stageFullBtn) stageFullBtn.textContent = "⛶";
      setTimeout(() => window.dispatchEvent(new Event("resize")), 80);
    }
  });

  // ==================== 静音按钮 ====================
  muteBtn.addEventListener("click", () => {
    const nextMuted = !BabyAudio.isMuted();
    BabyAudio.setMuted(nextMuted);
    muteBtn.textContent = nextMuted ? "🔇" : "🔊";
    if (!nextMuted) BabyAudio.playEffect("tap");
  });

  // ==================== 全键盘宝宝友好互动 ====================
  const PIANO_KEY_MAP = { a: 0, s: 1, d: 2, f: 3, g: 4, h: 5, j: 6, k: 7 };

  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "p") {
      e.preventDefault();
      openParentSettings();
      return;
    }

    if (!parentModal.classList.contains("hidden") || !restOverlay.classList.contains("hidden")) {
      return;
    }

    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) {
      return;
    }

    if (e.key === "Escape") {
      if (!spotlightOverlay.classList.contains("hidden")) {
        closeSpotlight();
        return;
      }
      if (isStageFullscreen) {
        setStageFullscreen(false);
        return;
      }
    }

    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Tab"].includes(e.code)) {
      e.preventDefault();
    }

    const now = Date.now();
    if (now - lastKeyTriggerAt < 220) return;
    lastKeyTriggerAt = now;

    if (currentModule === "toys") {
      stopSongPlayback();
      const lower = e.key.toLowerCase();
      const idx =
        lower in PIANO_KEY_MAP
          ? PIANO_KEY_MAP[lower]
          : Math.floor(Math.random() * BABY_DATA.pianoKeys.length);
      const keyEl = document.querySelector(`.piano-key[data-index="${idx}"]`);
      playPianoKey(idx, keyEl);

      const arena = document.getElementById("bubbleArena");
      if (arena) {
        const rect = arena.getBoundingClientRect();
        spawnBubble(
          arena,
          70 + Math.random() * Math.max(100, rect.width - 140),
          60 + Math.random() * Math.max(80, rect.height - 120)
        );
      }
      return;
    }

    if (currentModule === "flashcards") {
      if (e.code === "ArrowLeft") {
        changeFlashcard(-1);
      } else if (e.code === "ArrowRight" || e.code === "Space") {
        changeFlashcard(1);
      } else {
        const card = document.getElementById("activeFlashcard");
        if (card) speakCurrentFlashcard(card);
      }
      return;
    }

    if (currentModule === "math") {
      if (e.code === "Space") {
        createMathQuestion();
        renderMathOnly();
        speakMathPrompt(false);
        return;
      }
      if (/^[0-9]$/.test(e.key)) {
        const btn = stage.querySelector(`.math-choice-btn[data-choice="${e.key}"]`);
        if (btn) btn.click();
      }
      return;
    }

    if (currentModule === "games") {
      if (typeof BabyGames !== "undefined") {
        BabyGames.handleKey();
      }
      return;
    }

    if (currentModule === "poetry") {
      if (typeof BabyPoetry !== "undefined") {
        BabyPoetry.handleKey(e);
      }
      return;
    }

    if (currentModule === "books") {
      if (typeof BabyBooks !== "undefined") {
        BabyBooks.handleKey(e);
      }
      return;
    }

    if (["body", "habits", "doodle"].includes(currentModule)) {
      if (typeof BabyEarlyPlay !== "undefined") {
        BabyEarlyPlay.handleKey(currentModule);
      }
      return;
    }

    // 动物与车 / 认家人 / 颜色形状水果：随机打开一个超大动画剧场
    const cards = Array.from(stage.querySelectorAll(".baby-card, .family-row-card"));
    if (cards.length > 0) {
      const randomCard = cards[Math.floor(Math.random() * cards.length)];
      randomCard.click();
    }
  });

  // ==================== 家长防误触长按按钮 ====================
  let holdTimer = null;
  let holdStart = 0;
  const HOLD_DURATION_MS = 1200;

  function startHold() {
    holdStart = Date.now();
    clearInterval(holdTimer);
    holdTimer = setInterval(() => {
      const elapsed = Date.now() - holdStart;
      const pct = Math.min(100, (elapsed / HOLD_DURATION_MS) * 100);
      parentHoldFill.style.width = `${pct}%`;
      if (elapsed >= HOLD_DURATION_MS) {
        cancelHold();
        openParentSettings();
      }
    }, 30);
  }

  function cancelHold() {
    clearInterval(holdTimer);
    holdTimer = null;
    parentHoldFill.style.width = "0%";
  }

  parentBtn.addEventListener("pointerdown", startHold);
  parentBtn.addEventListener("pointerup", cancelHold);
  parentBtn.addEventListener("pointerleave", cancelHold);
  parentBtn.addEventListener("pointercancel", cancelHold);

  function openParentSettings() {
    pauseAudioOnBackground();
    parentModal.classList.remove("hidden");
  }

  closeParentModal.addEventListener("click", () => {
    parentModal.classList.add("hidden");
  });

  parentModal.addEventListener("click", (e) => {
    if (e.target === parentModal) {
      parentModal.classList.add("hidden");
    }
  });

  // 语言切换
  langSegmented.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    const mode = btn.dataset.lang;
    BabyAudio.setLangMode(mode);
    langBadge.textContent = LANG_LABELS[mode] || "中英双语";
    langSegmented.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
    BabyAudio.playEffect("tap");
  });

  // 语速切换
  if (speedSegmented) {
    speedSegmented.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      const preset = btn.dataset.speed;
      BabyAudio.setSpeedPreset(preset);
      speedSegmented.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
      BabyAudio.speakBilingual("慢一点读给你听", "Slow and clear", "tap");
    });
  }

  // 全屏切换（同步全站沉浸模式）
  fullscreenBtn.addEventListener("click", () => {
    parentModal.classList.add("hidden");
    setStageFullscreen(!isStageFullscreen);
  });

  // ==================== 护眼定时休息提醒 ====================
  function formatTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  function updateTimerDisplay() {
    if (restLimitMinutes <= 0) {
      timerStatus.textContent = "护眼定时提醒：已关闭";
    } else {
      timerStatus.textContent = `护眼倒计时：${formatTime(remainingSeconds)}`;
    }
  }

  function startRestTimer(minutes) {
    restLimitMinutes = minutes;
    clearInterval(timerInterval);
    if (minutes <= 0) {
      updateTimerDisplay();
      return;
    }
    remainingSeconds = minutes * 60;
    updateTimerDisplay();
    timerInterval = setInterval(() => {
      if (!restOverlay.classList.contains("hidden")) return;
      remainingSeconds -= 1;
      updateTimerDisplay();
      if (remainingSeconds <= 0) {
        clearInterval(timerInterval);
        closeSpotlight();
        silenceEverything();
        restOverlay.classList.remove("hidden");
        parentModal.classList.add("hidden");
        BabyAudio.speakBilingual("小眼睛休息一下啦", "Time to rest your eyes", "sparkle");
      }
    }, 1000);
  }

  timerSegmented.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    const mins = Number(btn.dataset.minutes);
    timerSegmented.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
    startRestTimer(mins);
    BabyAudio.playEffect("tap");
  });

  resumeFromRestBtn.addEventListener("click", () => {
    restOverlay.classList.add("hidden");
    startRestTimer(restLimitMinutes);
  });

  // 初始化
  applyModuleVisibility();
  renderStage();
  startRestTimer(5);
})();

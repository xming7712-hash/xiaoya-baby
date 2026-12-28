/**
 * 小芽启蒙乐园 - 4款 1岁宝宝专属启蒙模块
 * 1. 👀 认识身体部位（大卡通宝宝点击互动 + 部位专属动画 + 晓晓/Jenny双语）
 * 2. 🪥 日常好习惯（刷牙、洗手、喝水、睡觉、说拜拜、收玩具 6大生活互动场景）
 * 3. 🎨 彩虹涂鸦画板（触屏/鼠标滑动发光彩虹丝带、星星、泡泡 + 五声风铃）
 * 4. 🌙 睡前哄睡 / 暗屏八音盒（小星星/摇篮曲八音盒 + 细雨/海浪白噪音 + 定时停止）
 */
const BabyEarlyPlay = (() => {
  let activeTimers = [];
  let activeCleanups = [];

  function addTimeout(fn, ms) {
    const id = setTimeout(fn, ms);
    activeTimers.push({ type: "timeout", id });
    return id;
  }

  function addInterval(fn, ms) {
    const id = setInterval(fn, ms);
    activeTimers.push({ type: "interval", id });
    return id;
  }

  function cleanup() {
    activeTimers.forEach((t) => {
      if (t.type === "timeout") clearTimeout(t.id);
      else clearInterval(t.id);
    });
    activeTimers = [];
    activeCleanups.forEach((fn) => {
      try { fn(); } catch (_) {}
    });
    activeCleanups = [];
  }

  // ==================== 1. 👀 认识身体部位（精致绘本大宝宝 + 超大防误触点击热区） ====================
  const BODY_PARTS = [
    { id: "head", zh: "小脑袋", en: "Head", tip: "拍拍聪明的小脑袋！", emoji: "🙂", color: "#FFF2D6", burst: ["⭐", "✨", "💡"] },
    { id: "eyes", zh: "小眼睛", en: "Eyes", tip: "小眼睛，眨呀眨！", emoji: "👀", color: "#E7F4FC", burst: ["✨", "👀", "⭐"] },
    { id: "ears", zh: "小耳朵", en: "Ears", tip: "小耳朵，听声音！", emoji: "👂", color: "#FDEEF2", burst: ["🎵", "🎶", "✨"] },
    { id: "nose", zh: "小鼻子", en: "Nose", tip: "点点可爱小鼻子！", emoji: "👃", color: "#FFF0E5", burst: ["🌸", "✨", "💛"] },
    { id: "mouth", zh: "小嘴巴", en: "Mouth", tip: "小嘴巴，笑哈哈！", emoji: "👄", color: "#FCEAF0", burst: ["💗", "❤️", "✨"] },
    { id: "hands", zh: "小手手", en: "Hands", tip: "拍拍小手挥一挥！", emoji: "🙌", color: "#EAF7EB", burst: ["👋", "⭐", "✨"] },
    { id: "tummy", zh: "小肚皮", en: "Tummy", tip: "软软圆圆小肚皮！", emoji: "💛", color: "#FFF7DB", burst: ["💛", "✨", "🌟"] },
    { id: "feet", zh: "小脚丫", en: "Feet", tip: "踢踢可爱小脚丫！", emoji: "👣", color: "#EEF1FC", burst: ["👣", "⭐", "✨"] },
  ];

  function renderBody(stageEl, api) {
    cleanup();
    const wrapper = document.createElement("div");
    wrapper.className = "body-wrapper";

    const tipBanner = document.createElement("div");
    tipBanner.className = "early-banner body-banner";
    tipBanner.id = "bodyTipBanner";
    tipBanner.textContent = "👀 点一点大宝宝的眼睛、鼻子、耳朵、小手和小脚丫吧！";

    const mainBox = document.createElement("div");
    mainBox.className = "body-main";

    // 精致绘本风超大卡通小宝宝交互式 SVG（每个部位自带超大隐形点击热区，1岁宝宝一拍就中！）
    const svgWrap = document.createElement("div");
    svgWrap.className = "body-svg-card";
    svgWrap.innerHTML = `
      <div class="body-speech-pop hidden" id="bodySpeechPop"></div>
      <svg class="baby-body-svg" viewBox="0 0 420 500" role="img" aria-label="精致卡通小宝宝">
        <defs>
          <radialGradient id="skinGrad" cx="45%" cy="38%" r="60%">
            <stop offset="0%" stop-color="#FFF0E1"/>
            <stop offset="72%" stop-color="#FFE0C6"/>
            <stop offset="100%" stop-color="#F6C8A4"/>
          </radialGradient>
          <linearGradient id="shirtGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFF7D6"/>
            <stop offset="100%" stop-color="#FFE8A3"/>
          </linearGradient>
          <linearGradient id="overallGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#8FD4A4"/>
            <stop offset="100%" stop-color="#6BBF86"/>
          </linearGradient>
          <radialGradient id="haloGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFF9E8"/>
            <stop offset="100%" stop-color="#FFF1D0" stop-opacity="0.35"/>
          </radialGradient>
        </defs>

        <!-- 暖柔绘本底圆与地面投影 -->
        <circle cx="210" cy="240" r="196" fill="url(#haloGrad)" />
        <ellipse cx="210" cy="462" rx="126" ry="18" fill="#E9DAC2" opacity="0.55" />

        <!-- 小脚丫（超大热区） -->
        <g class="bp-zone" data-part="feet" id="bp-feet">
          <!-- 左腿右腿 -->
          <rect x="148" y="376" width="38" height="48" rx="18" fill="url(#skinGrad)" stroke="#E3A982" stroke-width="3.5" />
          <rect x="234" y="376" width="38" height="48" rx="18" fill="url(#skinGrad)" stroke="#E3A982" stroke-width="3.5" />
          <!-- 肉肉小脚丫 + 5颗小脚趾 -->
          <ellipse cx="152" cy="436" rx="44" ry="25" fill="url(#skinGrad)" stroke="#E3A982" stroke-width="4" />
          <ellipse cx="268" cy="436" rx="44" ry="25" fill="url(#skinGrad)" stroke="#E3A982" stroke-width="4" />
          <circle cx="116" cy="426" r="6" fill="#F4A98C" />
          <circle cx="129" cy="419" r="5.5" fill="#F4A98C" />
          <circle cx="143" cy="418" r="5" fill="#F4A98C" />
          <circle cx="304" cy="426" r="6" fill="#F4A98C" />
          <circle cx="291" cy="419" r="5.5" fill="#F4A98C" />
          <circle cx="277" cy="418" r="5" fill="#F4A98C" />
          <!-- 超大隐形热区 -->
          <rect x="92" y="388" width="236" height="84" rx="40" fill="transparent" />
        </g>

        <!-- 小身体 / 圆滚滚小肚皮（背带裤 + 小熊口袋） -->
        <g class="bp-zone" data-part="tummy" id="bp-tummy">
          <rect x="122" y="250" width="176" height="150" rx="68" fill="url(#shirtGrad)" stroke="#ffffff" stroke-width="5" />
          <!-- 背带裤 -->
          <path d="M126 308 Q210 296 294 308 L292 346 Q290 400 210 400 Q130 400 128 346 Z" fill="url(#overallGrad)" stroke="#ffffff" stroke-width="4" />
          <rect x="150" y="258" width="24" height="58" rx="10" fill="url(#overallGrad)" stroke="#ffffff" stroke-width="3" />
          <rect x="246" y="258" width="24" height="58" rx="10" fill="url(#overallGrad)" stroke="#ffffff" stroke-width="3" />
          <circle cx="162" cy="306" r="6" fill="#FFF2B2" />
          <circle cx="258" cy="306" r="6" fill="#FFF2B2" />
          <!-- 小熊胸袋 -->
          <rect x="174" y="320" width="72" height="54" rx="22" fill="#FFF8DC" stroke="#ffffff" stroke-width="3" />
          <text x="210" y="357" text-anchor="middle" font-size="32">🐻</text>
          <!-- 超大隐形热区 -->
          <ellipse cx="210" cy="332" rx="92" ry="74" fill="transparent" />
        </g>

        <!-- 小手手（左右双臂 + 肉肉小手掌） -->
        <g class="bp-zone" data-part="hands" id="bp-hands">
          <!-- 左手 -->
          <path d="M126 276 Q66 254 46 294 Q34 324 72 328 Q104 330 128 308" fill="url(#skinGrad)" stroke="#E3A982" stroke-width="4" stroke-linecap="round" />
          <circle cx="48" cy="300" r="24" fill="url(#skinGrad)" stroke="#E3A982" stroke-width="4" />
          <circle cx="34" cy="285" r="8" fill="#FFE0C6" stroke="#E3A982" stroke-width="3" />
          <!-- 右手 -->
          <path d="M294 276 Q354 254 374 294 Q386 324 348 328 Q316 330 292 308" fill="url(#skinGrad)" stroke="#E3A982" stroke-width="4" stroke-linecap="round" />
          <circle cx="372" cy="300" r="24" fill="url(#skinGrad)" stroke="#E3A982" stroke-width="4" />
          <circle cx="386" cy="285" r="8" fill="#FFE0C6" stroke="#E3A982" stroke-width="3" />
          <!-- 超大隐形热区 -->
          <circle cx="62" cy="300" r="56" fill="transparent" />
          <circle cx="358" cy="300" r="56" fill="transparent" />
        </g>

        <!-- 小耳朵（左右大圆耳 + 超大热区） -->
        <g class="bp-zone" data-part="ears" id="bp-ears">
          <circle cx="88" cy="166" r="30" fill="url(#skinGrad)" stroke="#E3A982" stroke-width="4" />
          <circle cx="91" cy="166" r="14" fill="#F8B49B" opacity="0.85" />
          <circle cx="332" cy="166" r="30" fill="url(#skinGrad)" stroke="#E3A982" stroke-width="4" />
          <circle cx="329" cy="166" r="14" fill="#F8B49B" opacity="0.85" />
          <!-- 超大隐形热区 -->
          <circle cx="78" cy="166" r="48" fill="transparent" />
          <circle cx="342" cy="166" r="48" fill="transparent" />
        </g>

        <!-- 脸蛋底盘（非热区背景，避免盖住五官） -->
        <ellipse cx="210" cy="162" rx="116" ry="104" fill="url(#skinGrad)" stroke="#E3A982" stroke-width="4.5" />
        <!-- 粉嫩水彩腮红 -->
        <ellipse cx="136" cy="186" rx="22" ry="12" fill="#FF9A9E" opacity="0.45" />
        <ellipse cx="284" cy="186" rx="22" ry="12" fill="#FF9A9E" opacity="0.45" />

        <!-- 小脑袋（头顶头发、可爱卷毛 + 小太阳发夹，超大顶区热区） -->
        <g class="bp-zone" data-part="head" id="bp-head">
          <path d="M102 132 Q108 54 210 50 Q312 54 318 132 Q284 96 246 106 Q216 86 178 106 Q138 94 102 132 Z" fill="#5A4232" />
          <path d="M196 54 Q212 18 232 46 Q246 28 248 56" fill="none" stroke="#5A4232" stroke-width="9" stroke-linecap="round" />
          <!-- 可爱小花发夹 -->
          <circle cx="278" cy="96" r="11" fill="#FFD166" stroke="#ffffff" stroke-width="3" />
          <circle cx="278" cy="96" r="4" fill="#F28B82" />
          <!-- 超大隐形热区 -->
          <ellipse cx="210" cy="78" rx="108" ry="54" fill="transparent" />
        </g>

        <!-- 小眼睛（水灵立体大眼睛 + 双高光 + 弯弯眉毛，超大热区） -->
        <g class="bp-zone" data-part="eyes" id="bp-eyes">
          <!-- 弯弯小眉毛 -->
          <path d="M140 124 Q162 112 184 122" fill="none" stroke="#6E523F" stroke-width="5" stroke-linecap="round" />
          <path d="M236 122 Q258 112 280 124" fill="none" stroke="#6E523F" stroke-width="5" stroke-linecap="round" />
          <!-- 左眼 -->
          <ellipse cx="162" cy="156" rx="21" ry="23" fill="#3B2F27" />
          <circle cx="169" cy="148" r="7" fill="#ffffff" />
          <circle cx="154" cy="164" r="3.5" fill="#ffffff" opacity="0.85" />
          <!-- 右眼 -->
          <ellipse cx="258" cy="156" rx="21" ry="23" fill="#3B2F27" />
          <circle cx="265" cy="148" r="7" fill="#ffffff" />
          <circle cx="250" cy="164" r="3.5" fill="#ffffff" opacity="0.85" />
          <!-- 超大隐形热区 -->
          <ellipse cx="162" cy="152" rx="44" ry="38" fill="transparent" />
          <ellipse cx="258" cy="152" rx="44" ry="38" fill="transparent" />
        </g>

        <!-- 小鼻子（圆润可爱小鼻头 + 超大热区） -->
        <g class="bp-zone" data-part="nose" id="bp-nose">
          <ellipse cx="210" cy="182" rx="15" ry="11" fill="#F29B7E" />
          <ellipse cx="206" cy="179" rx="5" ry="3" fill="#FFD9C8" opacity="0.85" />
          <!-- 超大隐形热区 -->
          <circle cx="210" cy="182" r="34" fill="transparent" />
        </g>

        <!-- 小嘴巴（甜甜微笑小嘴 + 粉嫩小舌头 + 超大热区） -->
        <g class="bp-zone" data-part="mouth" id="bp-mouth">
          <path d="M174 208 Q210 244 246 208 Z" fill="#E36B6B" stroke="#C95252" stroke-width="4" stroke-linejoin="round" />
          <ellipse cx="210" cy="224" rx="16" ry="8" fill="#FF9E9E" />
          <!-- 超大隐形热区 -->
          <ellipse cx="210" cy="222" rx="52" ry="34" fill="transparent" />
        </g>
      </svg>
    `;

    // 右侧超大易点卡片按钮区
    const pillsGrid = document.createElement("div");
    pillsGrid.className = "body-pills-grid";
    const speechPop = svgWrap.querySelector("#bodySpeechPop");

    function activateBodyPart(partId, x, y) {
      const info = BODY_PARTS.find((p) => p.id === partId);
      if (!info) return;

      const svgZone = svgWrap.querySelector(`#bp-${partId}`);
      if (svgZone) {
        svgZone.classList.remove("bp-active");
        void svgZone.getBoundingClientRect();
        svgZone.classList.add("bp-active");
        addTimeout(() => svgZone.classList.remove("bp-active"), 900);
      }

      pillsGrid.querySelectorAll(".body-part-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.part === partId);
      });

      if (speechPop) {
        speechPop.textContent = `${info.emoji} ${info.zh} · ${info.en}`;
        speechPop.classList.remove("hidden");
        speechPop.classList.remove("popped");
        void speechPop.offsetWidth;
        speechPop.classList.add("popped");
      }

      tipBanner.textContent = `${info.emoji} ${info.zh}（${info.en}）— ${info.tip}`;
      const rect = (svgZone || svgWrap).getBoundingClientRect();
      api.spawnBurst(
        x || rect.left + rect.width / 2,
        y || rect.top + rect.height / 2,
        10,
        info.burst || [info.emoji, "✨", "💛"]
      );
      BabyAudio.speakBilingual(info.zh, info.en, "sparkle");
    }

    svgWrap.querySelectorAll(".bp-zone").forEach((zone) => {
      zone.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        activateBodyPart(zone.dataset.part, e.clientX, e.clientY);
      });
    });

    BODY_PARTS.forEach((part) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "body-part-btn";
      btn.dataset.part = part.id;
      btn.style.background = part.color;
      btn.innerHTML = `
        <span class="bp-emoji">${part.emoji}</span>
        <div>
          <div class="bp-zh">${part.zh}</div>
          <div class="bp-en">${part.en}</div>
        </div>
      `;
      btn.addEventListener("click", (e) => {
        activateBodyPart(part.id, e.clientX, e.clientY);
      });
      pillsGrid.appendChild(btn);
    });

    mainBox.appendChild(svgWrap);
    mainBox.appendChild(pillsGrid);
    wrapper.appendChild(tipBanner);
    wrapper.appendChild(mainBox);
    stageEl.appendChild(wrapper);

    BabyAudio.preloadTexts(BODY_PARTS);
  }

  // ==================== 2. 🪥 日常好习惯互动（6大真正可动手的互动小游戏） ====================
  const HABIT_TABS = [
    { id: "brush", tab: "🪥 刷刷牙", zh: "刷刷牙，真干净", en: "Brush your teeth", bg: "#EAF7FA" },
    { id: "wash", tab: "🧼 洗洗手", zh: "洗洗手，泡泡多", en: "Wash your hands", bg: "#E9F8F1" },
    { id: "drink", tab: "🥤 喝水水", zh: "咕嘟咕嘟喝水水", en: "Drink some water", bg: "#EDF5FD" },
    { id: "sleep", tab: "🌙 睡大觉", zh: "盖好被子晚安啦", en: "Good night, sweet dreams", bg: "#EEEFF9" },
    { id: "bye", tab: "👋 说拜拜", zh: "挥挥小手说拜拜", en: "Wave and say bye-bye", bg: "#FDF0F4" },
    { id: "tidy", tab: "🧸 收玩具", zh: "玩具收好真棒呀", en: "Tidy up the toys", bg: "#FFF6E6" },
  ];

  let activeHabitIdx = 0;

  function renderHabits(stageEl, api) {
    cleanup();
    stageEl.innerHTML = "";

    const wrapper = document.createElement("div");
    wrapper.className = "habits-wrapper";

    const bar = document.createElement("div");
    bar.className = "games-bar";

    HABIT_TABS.forEach((h, idx) => {
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = `sub-pill ${idx === activeHabitIdx ? "active" : ""}`;
      pill.textContent = h.tab;
      pill.addEventListener("click", () => {
        activeHabitIdx = idx;
        BabyAudio.stopAll();
        BabyAudio.playEffect("tap");
        renderHabits(stageEl, api);
      });
      bar.appendChild(pill);
    });

    const cur = HABIT_TABS[activeHabitIdx];
    const card = document.createElement("div");
    card.className = "habit-stage-card";
    card.id = "habitStageCard";
    card.style.background = cur.bg;

    wrapper.appendChild(bar);
    wrapper.appendChild(card);
    stageEl.appendChild(wrapper);

    BabyAudio.preloadTexts(HABIT_TABS);

    if (cur.id === "brush") buildBrushGame(card, cur, api);
    else if (cur.id === "wash") buildWashGame(card, cur, api);
    else if (cur.id === "drink") buildDrinkGame(card, cur, api);
    else if (cur.id === "sleep") buildSleepGame(card, cur, api);
    else if (cur.id === "bye") buildByeGame(card, cur, api);
    else buildTidyGame(card, cur, api);
  }

  function makeHabitHeader(total, done, promptText) {
    const stars = Array.from({ length: total }, (_, i) => (i < done ? "⭐" : "☆")).join(" ");
    return `
      <div class="habit-progress">${stars}</div>
      <div class="habit-guide" id="habitGuide">${promptText}</div>
    `;
  }

  function celebrateHabit(card, cur, api, onReplay) {
    const rect = card.getBoundingClientRect();
    api.spawnBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.4, 18, ["🎉", "⭐", "✨", "💛", "🌸"]);
    BabyAudio.speakBilingual(cur.zh, cur.en, "sparkle");

    const guide = card.querySelector("#habitGuide");
    if (guide) guide.textContent = `🎉 太棒啦！${cur.zh}（${cur.en}）`;

    if (!card.querySelector(".habit-replay-btn")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "habit-action-btn habit-replay-btn";
      btn.textContent = "🔄 再玩一次";
      btn.addEventListener("click", () => {
        BabyAudio.playEffect("tap");
        onReplay();
      });
      card.appendChild(btn);
    }
  }

  // 好习惯 1：🪥 刷刷牙（点/刷掉牙齿上的 4 颗小污点）
  function buildBrushGame(card, cur, api) {
    const spots = [
      { id: 0, left: "26%", top: "48%" },
      { id: 1, left: "44%", top: "54%" },
      { id: 2, left: "60%", top: "48%" },
      { id: 3, left: "73%", top: "54%" },
    ];
    let cleaned = new Set();

    function draw() {
      const allDone = cleaned.size >= spots.length;
      card.innerHTML = `
        ${makeHabitHeader(spots.length, cleaned.size, allDone ? `✨ 牙齿闪闪发光啦！` : "点牙齿上的脏脏小黄点，帮小熊刷干净吧！")}
        <div class="habit-play-area brush-area">
          <div class="bear-face-box">
            <div class="bear-ears"><span>🐻</span></div>
            <div class="bear-mouth ${allDone ? "sparkling" : ""}">
              <div class="teeth-row">
                <span class="tooth"></span><span class="tooth"></span><span class="tooth"></span><span class="tooth"></span><span class="tooth"></span>
              </div>
              ${spots
                .map((s) =>
                  cleaned.has(s.id)
                    ? `<span class="clean-sparkle" style="left:${s.left};top:${s.top}">✨</span>`
                    : `<button type="button" class="dirt-spot" data-spot="${s.id}" style="left:${s.left};top:${s.top}" aria-label="刷掉污点">🟡</button>`
                )
                .join("")}
            </div>
          </div>
          <button type="button" class="habit-action-btn" id="habitQuickAct">🪥 刷刷刷！</button>
        </div>
      `;

      const cleanSpot = (id, x, y) => {
        if (cleaned.has(id)) return;
        cleaned.add(id);
        BabyAudio.playEffect("pop");
        api.spawnBurst(x, y, 8, ["🫧", "✨", "🪥"]);
        draw();
        if (cleaned.size >= spots.length) {
          celebrateHabit(card, cur, api, () => {
            cleaned = new Set();
            draw();
          });
        }
      };

      card.querySelectorAll(".dirt-spot").forEach((el) => {
        el.addEventListener("pointerdown", (e) => {
          cleanSpot(Number(el.dataset.spot), e.clientX, e.clientY);
        });
      });

      const quickBtn = card.querySelector("#habitQuickAct");
      if (quickBtn) {
        if (allDone) quickBtn.classList.add("hidden");
        quickBtn.addEventListener("click", (e) => {
          const next = spots.find((s) => !cleaned.has(s.id));
          if (next) cleanSpot(next.id, e.clientX, e.clientY);
        });
      }
    }
    draw();
  }

  // 好习惯 2：🧼 洗洗手（搓掉小手上的 4 个小泥点，冒满手泡泡）
  function buildWashGame(card, cur, api) {
    const muds = [
      { id: 0, left: "30%", top: "36%" },
      { id: 1, left: "58%", top: "32%" },
      { id: 2, left: "40%", top: "62%" },
      { id: 3, left: "65%", top: "60%" },
    ];
    let washed = new Set();

    function draw() {
      const allDone = washed.size >= muds.length;
      card.innerHTML = `
        ${makeHabitHeader(muds.length, washed.size, allDone ? "✨ 小手白白净净真香呀！" : "点小手上的泥巴点，用肥皂搓出泡泡洗干净！")}
        <div class="habit-play-area wash-area">
          <div class="hand-stage ${allDone ? "clean-glow" : ""}">
            <div class="big-hand-emoji">${allDone ? "🙌" : "🖐️"}</div>
            ${muds
              .map((m) =>
                washed.has(m.id)
                  ? `<span class="clean-sparkle" style="left:${m.left};top:${m.top}">🫧</span>`
                  : `<button type="button" class="dirt-spot mud-spot" data-mud="${m.id}" style="left:${m.left};top:${m.top}" aria-label="洗掉泥点">🟤</button>`
              )
              .join("")}
          </div>
          <button type="button" class="habit-action-btn" id="habitQuickAct">🧼 搓泡泡洗手！</button>
        </div>
      `;

      const washMud = (id, x, y) => {
        if (washed.has(id)) return;
        washed.add(id);
        BabyAudio.playEffect("fish");
        api.spawnBurst(x, y, 10, ["🫧", "💧", "🧼", "✨"]);
        draw();
        if (washed.size >= muds.length) {
          celebrateHabit(card, cur, api, () => {
            washed = new Set();
            draw();
          });
        }
      };

      card.querySelectorAll(".mud-spot").forEach((el) => {
        el.addEventListener("pointerdown", (e) => {
          washMud(Number(el.dataset.mud), e.clientX, e.clientY);
        });
      });

      const quickBtn = card.querySelector("#habitQuickAct");
      if (quickBtn) {
        if (allDone) quickBtn.classList.add("hidden");
        quickBtn.addEventListener("click", (e) => {
          const next = muds.find((m) => !washed.has(m.id));
          if (next) washMud(next.id, e.clientX, e.clientY);
        });
      }
    }
    draw();
  }

  // 好习惯 3：🥤 喝水水（真实水位大水杯，咕嘟咕嘟喝 4 口喝光）
  function buildDrinkGame(card, cur, api) {
    const totalSips = 4;
    let sips = 0;

    function draw() {
      const pct = Math.max(0, Math.round(((totalSips - sips) / totalSips) * 100));
      const allDone = sips >= totalSips;
      card.innerHTML = `
        ${makeHabitHeader(totalSips, sips, allDone ? "😋 水杯喝光光啦，真棒！" : `点大水杯，咕嘟咕嘟再喝 ${totalSips - sips} 口水吧！`)}
        <div class="habit-play-area drink-area">
          <div class="drink-scene">
            <div class="drink-baby ${sips > 0 ? "anim-hop" : ""}">${allDone ? "😋" : "👶"}</div>
            <button type="button" class="water-cup-btn" id="waterCupBtn" aria-label="喝一口水">
              <div class="water-cup">
                <div class="water-level" style="height:${pct}%"></div>
                <span class="cup-straw">🥤</span>
              </div>
              <span class="cup-label">${allDone ? "喝光啦！" : "点我喝水"}</span>
            </button>
          </div>
          <button type="button" class="habit-action-btn ${allDone ? "hidden" : ""}" id="habitQuickAct">💧 咕嘟喝一口！</button>
        </div>
      `;

      const takeSip = (x, y) => {
        if (sips >= totalSips) return;
        sips += 1;
        BabyAudio.playGlide(320 + sips * 60, 620 + sips * 70, 0.2, "sine", 0.2);
        api.spawnBurst(x, y, 8, ["💧", "✨", "🫧"]);
        draw();
        if (sips >= totalSips) {
          celebrateHabit(card, cur, api, () => {
            sips = 0;
            draw();
          });
        }
      };

      const cupBtn = card.querySelector("#waterCupBtn");
      const quickBtn = card.querySelector("#habitQuickAct");
      if (cupBtn && !allDone) cupBtn.addEventListener("click", (e) => takeSip(e.clientX, e.clientY));
      if (quickBtn && !allDone) quickBtn.addEventListener("click", (e) => takeSip(e.clientX, e.clientY));
    }
    draw();
  }

  // 好习惯 4：🌙 睡大觉（3 步睡前仪式：关灯 → 盖被子 → 拍拍哄睡）
  function buildSleepGame(card, cur, api) {
    let step = 0; // 0: 关灯, 1: 盖被子, 2: 拍拍睡着, 3: 完成

    function draw() {
      const prompts = [
        "第 1 步：点小台灯，把灯光关暗准备睡觉！",
        "第 2 步：点小被子，帮小熊盖好暖暖的被子！",
        "第 3 步：轻轻拍拍小熊，哄它甜甜入睡吧！",
        "🌙 小熊盖好被子甜甜睡着啦，晚安！",
      ];
      card.classList.toggle("habit-night", step >= 1);

      card.innerHTML = `
        ${makeHabitHeader(3, step, prompts[step])}
        <div class="habit-play-area sleep-area">
          <div class="sleep-room">
            <button type="button" class="sleep-lamp-btn ${step >= 1 ? "off" : ""}" id="sleepLampBtn">
              ${step >= 1 ? "🌙" : "💡"}
              <span>${step >= 1 ? "月亮出来啦" : "点我关灯"}</span>
            </button>
            <div class="sleep-bed" id="sleepBed">
              <div class="sleep-bear">${step >= 3 ? "😴" : "🧸"}</div>
              <div class="sleep-blanket ${step >= 2 ? "pulled-up" : ""}">🛏️ 暖暖小被子</div>
              ${step >= 3 ? '<div class="sleep-zzz">💤 Zzz...</div>' : ""}
            </div>
          </div>
          <button type="button" class="habit-action-btn ${step >= 3 ? "hidden" : ""}" id="habitQuickAct">
            ${step === 0 ? "💡 关小台灯" : step === 1 ? "🛏️ 盖上小被子" : "🤲 轻拍哄睡觉"}
          </button>
        </div>
      `;

      const advance = (x, y) => {
        if (step >= 3) return;
        step += 1;
        BabyAudio.playTone(step === 1 ? 392 : step === 2 ? 440 : 523.25, 0.45, "sine", 0.16);
        api.spawnBurst(x, y, 9, step === 1 ? ["🌙", "⭐"] : ["✨", "💤", "💛"]);
        draw();
        if (step >= 3) {
          celebrateHabit(card, cur, api, () => {
            step = 0;
            draw();
          });
        }
      };

      const lamp = card.querySelector("#sleepLampBtn");
      const bed = card.querySelector("#sleepBed");
      const quick = card.querySelector("#habitQuickAct");
      if (lamp && step === 0) lamp.addEventListener("click", (e) => advance(e.clientX, e.clientY));
      if (bed && step >= 1 && step < 3) bed.addEventListener("click", (e) => advance(e.clientX, e.clientY));
      if (quick && step < 3) quick.addEventListener("click", (e) => advance(e.clientX, e.clientY));
    }
    draw();
  }

  // 好习惯 5：👋 说拜拜（和 4 位小动物好朋友挥手告别）
  function buildByeGame(card, cur, api) {
    const friends = [
      { emoji: "🐰", name: "小兔子" },
      { emoji: "🐶", name: "小狗狗" },
      { emoji: "🐱", name: "小猫咪" },
      { emoji: "🐼", name: "大熊猫" },
    ];
    let idx = 0;

    function draw() {
      const allDone = idx >= friends.length;
      const friend = friends[Math.min(idx, friends.length - 1)];
      card.innerHTML = `
        ${makeHabitHeader(friends.length, idx, allDone ? "💗 和所有好朋友都礼貌说拜拜啦！" : `点挥手按钮，和${friend.name}挥挥小手说拜拜！`)}
        <div class="habit-play-area bye-area">
          <div class="bye-friends-stage">
            <div class="bye-friend ${allDone ? "" : "idle-sway"}" id="byeFriend">${allDone ? "🚌💨" : friend.emoji}</div>
            <button type="button" class="bye-hand-btn ${allDone ? "hidden" : ""}" id="habitQuickAct">
              <span class="bye-hand-icon">👋</span>
              <span>和${friend.name}说拜拜！</span>
            </button>
          </div>
        </div>
      `;

      const wave = (x, y) => {
        if (idx >= friends.length) return;
        const fEl = card.querySelector("#byeFriend");
        if (fEl) fEl.classList.add("anim-wiggle");
        BabyAudio.playEffect("sparkle");
        api.spawnBurst(x, y, 10, ["👋", "💗", "🌸", "✨"]);
        idx += 1;
        addTimeout(() => {
          draw();
          if (idx >= friends.length) {
            celebrateHabit(card, cur, api, () => {
              idx = 0;
              draw();
            });
          }
        }, 380);
      };

      const btn = card.querySelector("#habitQuickAct");
      const fEl = card.querySelector("#byeFriend");
      if (btn && !allDone) btn.addEventListener("click", (e) => wave(e.clientX, e.clientY));
      if (fEl && !allDone) fEl.addEventListener("click", (e) => wave(e.clientX, e.clientY));
    }
    draw();
  }

  // 好习惯 6：🧸 收玩具（点地上 4 个散落玩具，一个个飞进收纳箱！）
  function buildTidyGame(card, cur, api) {
    const toys = [
      { id: 0, emoji: "🚗", name: "小汽车" },
      { id: 1, emoji: "⚽", name: "大皮球" },
      { id: 2, emoji: "🧸", name: "小熊" },
      { id: 3, emoji: "🦆", name: "小黄鸭" },
    ];
    let stored = new Set();

    function draw() {
      const allDone = stored.size >= toys.length;
      card.innerHTML = `
        ${makeHabitHeader(toys.length, stored.size, allDone ? "✨ 所有玩具都收得整整齐齐啦！" : "点地上的玩具，把它们一个个放进大收纳箱吧！")}
        <div class="habit-play-area tidy-area">
          <div class="tidy-toys-row">
            ${toys
              .map((t) =>
                stored.has(t.id)
                  ? `<div class="tidy-toy-slot done">✅</div>`
                  : `<button type="button" class="tidy-toy-btn" data-toy="${t.id}" aria-label="收好${t.name}">${t.emoji}</button>`
              )
              .join("")}
          </div>
          <div class="tidy-box ${allDone ? "tidy-box-done" : ""}" id="tidyBox">
            <span class="tidy-box-icon">${allDone ? "🎁" : "📦"}</span>
            <span class="tidy-box-count">已收好 ${stored.size} / ${toys.length}</span>
          </div>
        </div>
      `;

      card.querySelectorAll(".tidy-toy-btn").forEach((btn) => {
        btn.addEventListener("pointerdown", () => {
          const tid = Number(btn.dataset.toy);
          if (stored.has(tid)) return;
          const toy = toys.find((t) => t.id === tid);
          const boxEl = card.querySelector("#tidyBox");
          const fromR = btn.getBoundingClientRect();
          const toR = boxEl.getBoundingClientRect();

          // 玩具飞入箱子弧线动画
          const flyer = document.createElement("span");
          flyer.className = "flying-food";
          flyer.textContent = toy.emoji;
          flyer.style.left = `${fromR.left + fromR.width / 2 - 28}px`;
          flyer.style.top = `${fromR.top + fromR.height / 2 - 28}px`;
          document.body.appendChild(flyer);

          const dx = toR.left + toR.width / 2 - (fromR.left + fromR.width / 2);
          const dy = toR.top + toR.height / 2 - (fromR.top + fromR.height / 2);
          requestAnimationFrame(() => {
            flyer.style.transform = `translate(${dx}px, ${dy}px) scale(0.45)`;
            flyer.style.opacity = "0.25";
          });

          stored.add(tid);
          BabyAudio.playGlide(340, 680, 0.22, "sine", 0.18);

          addTimeout(() => {
            flyer.remove();
            api.spawnBurst(toR.left + toR.width / 2, toR.top + 20, 8, ["⭐", "✨", toy.emoji]);
            draw();
            if (stored.size >= toys.length) {
              celebrateHabit(card, cur, api, () => {
                stored = new Set();
                draw();
              });
            }
          }, 380);
        });
      });
    }
    draw();
  }

  // ==================== 3. 🎨 彩虹涂鸦画板（支持全屏沉浸画画模式） ====================
  const DOODLE_NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];

  function renderDoodle(stageEl) {
    cleanup();
    let brushMode = "rainbow"; // rainbow | stars | bubbles
    let nightBg = false;
    let isFull = false;
    let hue = 0;
    let drawing = false;
    let lastPt = null;
    let lastNoteTime = 0;

    const wrapper = document.createElement("div");
    wrapper.className = "doodle-wrapper";
    wrapper.id = "doodleWrapper";

    const bar = document.createElement("div");
    bar.className = "games-bar doodle-toolbar";

    const brushes = [
      { id: "rainbow", label: "🌈 彩虹画笔" },
      { id: "stars", label: "⭐ 星星魔法棒" },
      { id: "bubbles", label: "🫧 彩色泡泡笔" },
    ];

    brushes.forEach((b) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `sub-pill ${brushMode === b.id ? "active" : ""}`;
      btn.textContent = b.label;
      btn.addEventListener("click", () => {
        brushMode = b.id;
        bar.querySelectorAll(".sub-pill").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        BabyAudio.playEffect("tap");
      });
      bar.appendChild(btn);
    });

    const bgBtn = document.createElement("button");
    bgBtn.type = "button";
    bgBtn.className = "song-btn";
    bgBtn.textContent = "🌙 星空纸";

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "song-btn";
    clearBtn.textContent = "🧹 擦干净";

    const fullBtn = document.createElement("button");
    fullBtn.type = "button";
    fullBtn.className = "song-btn doodle-full-btn";
    fullBtn.id = "doodleFullscreenBtn";
    fullBtn.textContent = "⛶ 全屏画画";

    bar.appendChild(bgBtn);
    bar.appendChild(clearBtn);
    bar.appendChild(fullBtn);

    const canvasShell = document.createElement("div");
    canvasShell.className = "doodle-canvas-shell";

    const canvas = document.createElement("canvas");
    canvas.className = "doodle-canvas";
    canvasShell.appendChild(canvas);

    wrapper.appendChild(bar);
    wrapper.appendChild(canvasShell);
    stageEl.appendChild(wrapper);

    const ctx2d = canvas.getContext("2d");

    function fillPaper() {
      const rect = canvasShell.getBoundingClientRect();
      ctx2d.fillStyle = nightBg ? "#1f273d" : "#fffdf7";
      ctx2d.fillRect(0, 0, rect.width || canvas.width, rect.height || canvas.height);
    }

    // 调整尺寸时保留已经画好的画作
    function resizeCanvas(preserveDrawing = false) {
      let snapshot = null;
      const oldW = canvas.width;
      const oldH = canvas.height;
      if (preserveDrawing && oldW > 0 && oldH > 0) {
        snapshot = document.createElement("canvas");
        snapshot.width = oldW;
        snapshot.height = oldH;
        snapshot.getContext("2d").drawImage(canvas, 0, 0);
      }

      const rect = canvasShell.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(300, Math.floor(rect.width * dpr));
      canvas.height = Math.max(260, Math.floor(rect.height * dpr));
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      fillPaper();

      if (snapshot) {
        ctx2d.drawImage(snapshot, 0, 0, oldW, oldH, 0, 0, rect.width, rect.height);
      }
    }

    function setFullscreenMode(nextFull) {
      isFull = nextFull;
      wrapper.classList.toggle("doodle-fullscreen", isFull);
      fullBtn.textContent = isFull ? "✕ 退出全屏" : "⛶ 全屏画画";
      if (isFull) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
      addTimeout(() => resizeCanvas(true), 60);
    }

    fullBtn.addEventListener("click", () => {
      BabyAudio.playEffect("tap");
      setFullscreenMode(!isFull);
    });

    const onEsc = (e) => {
      if (e.key === "Escape" && isFull) {
        setFullscreenMode(false);
      }
    };
    window.addEventListener("keydown", onEsc);
    const onResize = () => resizeCanvas(true);
    window.addEventListener("resize", onResize);

    activeCleanups.push(() => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onEsc);
      if (isFull && document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    });

    addTimeout(() => resizeCanvas(false), 20);

    bgBtn.addEventListener("click", () => {
      nightBg = !nightBg;
      bgBtn.textContent = nightBg ? "☀️ 暖白纸" : "🌙 星空纸";
      fillPaper();
      BabyAudio.playEffect("sparkle");
    });

    clearBtn.addEventListener("click", () => {
      fillPaper();
      BabyAudio.playEffect("pop");
    });

    function chimeSoft() {
      const now = Date.now();
      if (now - lastNoteTime < 140) return;
      lastNoteTime = now;
      const f = DOODLE_NOTES[Math.floor((hue / 30) % DOODLE_NOTES.length)];
      BabyAudio.playTone(f, 0.25, "sine", 0.09);
    }

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    function drawStamp(x, y) {
      hue = (hue + 9) % 360;
      if (brushMode === "stars") {
        const icons = ["⭐", "✨", "🌸", "💛", "🌈"];
        ctx2d.font = `${30 + Math.floor(Math.random() * 18)}px sans-serif`;
        ctx2d.textAlign = "center";
        ctx2d.textBaseline = "middle";
        ctx2d.fillText(icons[Math.floor(Math.random() * icons.length)], x, y);
      } else if (brushMode === "bubbles") {
        const r = 16 + Math.random() * 24;
        ctx2d.beginPath();
        ctx2d.arc(x, y, r, 0, Math.PI * 2);
        ctx2d.fillStyle = `hsla(${hue}, 82%, 75%, 0.45)`;
        ctx2d.fill();
        ctx2d.lineWidth = 3;
        ctx2d.strokeStyle = `hsla(${hue}, 85%, 92%, 0.9)`;
        ctx2d.stroke();
      } else {
        ctx2d.beginPath();
        ctx2d.arc(x, y, 13, 0, Math.PI * 2);
        ctx2d.fillStyle = `hsl(${hue}, 82%, 68%)`;
        ctx2d.fill();
      }
      chimeSoft();
    }

    canvas.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      canvas.setPointerCapture?.(e.pointerId);
      drawing = true;
      lastPt = getPos(e);
      drawStamp(lastPt.x, lastPt.y);
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!drawing) return;
      e.preventDefault();
      const pt = getPos(e);
      const dist = Math.hypot(pt.x - lastPt.x, pt.y - lastPt.y);
      if (brushMode === "rainbow") {
        hue = (hue + 5) % 360;
        ctx2d.beginPath();
        ctx2d.moveTo(lastPt.x, lastPt.y);
        ctx2d.lineTo(pt.x, pt.y);
        ctx2d.strokeStyle = `hsl(${hue}, 84%, 66%)`;
        ctx2d.lineWidth = 24;
        ctx2d.lineCap = "round";
        ctx2d.lineJoin = "round";
        ctx2d.stroke();
        chimeSoft();
        lastPt = pt;
      } else if (dist > 28) {
        drawStamp(pt.x, pt.y);
        lastPt = pt;
      }
    });

    function endDraw() {
      drawing = false;
      lastPt = null;
    }

    canvas.addEventListener("pointerup", endDraw);
    canvas.addEventListener("pointercancel", endDraw);

    canvas._triggerFirework = () => {
      const rect = canvas.getBoundingClientRect();
      const cx = 60 + Math.random() * Math.max(100, rect.width - 120);
      const cy = 60 + Math.random() * Math.max(100, rect.height - 120);
      for (let i = 0; i < 6; i++) {
        drawStamp(cx + (Math.random() - 0.5) * 90, cy + (Math.random() - 0.5) * 90);
      }
    };
  }

  // ==================== 4. 🌙 睡前哄睡 / 暗屏八音盒 ====================
  let sleepAudioCtx = null;
  let sleepNodes = [];

  function stopSleepAudio() {
    sleepNodes.forEach((n) => {
      try { n.stop?.(); } catch (_) {}
      try { n.disconnect?.(); } catch (_) {}
    });
    sleepNodes = [];
  }

  function ensureSleepCtx() {
    if (!sleepAudioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) sleepAudioCtx = new Ctx();
    }
    if (sleepAudioCtx && sleepAudioCtx.state === "suspended") {
      sleepAudioCtx.resume().catch(() => {});
    }
    return sleepAudioCtx;
  }

  function startWhiteNoise(mode) {
    stopSleepAudio();
    const audioCtx = ensureSleepCtx();
    if (!audioCtx || BabyAudio.isMuted()) return;

    const len = audioCtx.sampleRate * 3;
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    // 生成温暖粉红噪声，避免白噪声尖锐嘶嘶声
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.018) * 1.4;
    }

    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = mode === "rain" ? 720 : 420;

    const gain = audioCtx.createGain();
    gain.gain.value = mode === "rain" ? 0.14 : 0.16;

    // 海浪模式加缓慢呼吸起伏 LFO
    if (mode === "waves") {
      const lfo = audioCtx.createOscillator();
      const lfoGain = audioCtx.createGain();
      lfo.frequency.value = 0.14; // 约 7 秒一次温柔潮汐
      lfoGain.gain.value = 0.08;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      lfo.start();
      sleepNodes.push(lfo, lfoGain);
    }

    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    src.start();
    sleepNodes.push(src, filter, gain);
  }

  const LULLABY_MELODIES = {
    twinkle: {
      tempoMs: 650,
      notes: [
        261.63, 261.63, 392.0, 392.0, 440.0, 440.0, 392.0, 0,
        349.23, 349.23, 329.63, 329.63, 293.66, 293.66, 261.63, 0,
        392.0, 392.0, 349.23, 349.23, 329.63, 329.63, 293.66, 0,
      ],
    },
    brahms: {
      tempoMs: 620,
      notes: [
        329.63, 329.63, 392.0, 0, 329.63, 329.63, 392.0, 0,
        329.63, 392.0, 523.25, 493.88, 440.0, 440.0, 392.0, 0,
        293.66, 329.63, 349.23, 293.66, 293.66, 329.63, 349.23, 0,
      ],
    },
  };

  function renderLullaby(stageEl) {
    cleanup();
    activeCleanups.push(stopSleepAudio);

    let activeSound = null; // twinkle | brahms | rain | waves | null
    let stopMinutes = 15;
    let remainingSec = 0;
    let dimMode = false;
    let melodyTimer = null;
    let countdownTimer = null;

    function stopAllLullaby() {
      stopSleepAudio();
      if (melodyTimer) clearInterval(melodyTimer);
      if (countdownTimer) clearInterval(countdownTimer);
      melodyTimer = null;
      countdownTimer = null;
      activeSound = null;
      updateUI();
    }
    activeCleanups.push(stopAllLullaby);

    function startLullaby(soundId) {
      stopAllLullaby();
      activeSound = soundId;

      if (soundId === "rain" || soundId === "waves") {
        startWhiteNoise(soundId);
      } else {
        const song = LULLABY_MELODIES[soundId];
        if (song) {
          let step = 0;
          const playStep = () => {
            if (activeSound !== soundId) return;
            const freq = song.notes[step % song.notes.length];
            if (freq > 0) {
              BabyAudio.playTone(freq, 0.95, "sine", 0.13, 0);
              BabyAudio.playTone(freq * 2, 0.45, "triangle", 0.035, 0.02);
            }
            step += 1;
          };
          playStep();
          melodyTimer = setInterval(playStep, song.tempoMs);
        }
      }

      if (stopMinutes > 0) {
        remainingSec = stopMinutes * 60;
        countdownTimer = setInterval(() => {
          remainingSec -= 1;
          updateTimerLabel();
          if (remainingSec <= 0) {
            stopAllLullaby();
          }
        }, 1000);
      }
      updateUI();
    }

    const wrapper = document.createElement("div");
    wrapper.className = "lullaby-shell";
    wrapper.id = "lullabyShell";
    wrapper.innerHTML = `
      <div class="lullaby-stars" aria-hidden="true">
        <span>✦</span><span>⭐</span><span>✦</span><span>✨</span><span>✦</span>
      </div>
      <div class="lullaby-moon idle-sway" id="lullabyMoon">🌙</div>
      <h2 class="lullaby-title">晚安小宝贝 · 哄睡暗屏模式</h2>
      <p class="lullaby-sub" id="lullabyStatus">选择一首温柔八音盒或自然白噪音，安抚宝宝入睡</p>

      <div class="lullaby-grid" id="lullabyGrid">
        <button type="button" class="lullaby-btn" data-sound="twinkle">🎵 小星星八音盒</button>
        <button type="button" class="lullaby-btn" data-sound="brahms">🎶 摇篮曲八音盒</button>
        <button type="button" class="lullaby-btn" data-sound="rain">🌧️ 温柔细雨声</button>
        <button type="button" class="lullaby-btn" data-sound="waves">🌊 轻柔海浪声</button>
      </div>

      <div class="lullaby-footer" id="lullabyFooter">
        <button type="button" class="lullaby-mini-btn" id="lullabyTimerBtn">⏱ 定时：15分钟</button>
        <button type="button" class="lullaby-mini-btn" id="lullabyStopBtn">⏹ 停止播放</button>
        <button type="button" class="lullaby-mini-btn" id="lullabyDimBtn">🌑 极暗护眼屏</button>
      </div>
    `;

    const statusEl = wrapper.querySelector("#lullabyStatus");
    const timerBtn = wrapper.querySelector("#lullabyTimerBtn");
    const stopBtn = wrapper.querySelector("#lullabyStopBtn");
    const dimBtn = wrapper.querySelector("#lullabyDimBtn");

    function updateTimerLabel() {
      if (!activeSound) {
        statusEl.textContent = "选择一首温柔八音盒或自然白噪音，安抚宝宝入睡";
      } else if (stopMinutes > 0 && remainingSec > 0) {
        const m = String(Math.floor(remainingSec / 60)).padStart(2, "0");
        const s = String(remainingSec % 60).padStart(2, "0");
        statusEl.textContent = `正在温柔安抚播放中 · ${m}:${s} 后自动停止`;
      } else {
        statusEl.textContent = "正在温柔安抚播放中（循环播放）";
      }
    }

    function updateUI() {
      wrapper.querySelectorAll(".lullaby-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.sound === activeSound);
      });
      updateTimerLabel();
    }

    wrapper.querySelectorAll(".lullaby-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const sid = b.dataset.sound;
        if (activeSound === sid) stopAllLullaby();
        else startLullaby(sid);
      });
    });

    timerBtn.addEventListener("click", () => {
      const opts = [10, 15, 30, 0];
      stopMinutes = opts[(opts.indexOf(stopMinutes) + 1) % opts.length];
      timerBtn.textContent = stopMinutes > 0 ? `⏱ 定时：${stopMinutes}分钟` : "⏱ 定时：一直播放";
      if (activeSound) startLullaby(activeSound);
    });

    stopBtn.addEventListener("click", stopAllLullaby);

    dimBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      dimMode = !dimMode;
      wrapper.classList.toggle("dim-mode", dimMode);
      dimBtn.textContent = dimMode ? "✨ 退出暗屏" : "🌑 极暗护眼屏";
    });

    wrapper.addEventListener("click", () => {
      if (dimMode) {
        dimMode = false;
        wrapper.classList.remove("dim-mode");
        dimBtn.textContent = "🌑 极暗护眼屏";
      }
    });

    stageEl.appendChild(wrapper);
  }

  function handleKey(moduleId) {
    if (moduleId === "doodle") {
      const c = document.querySelector(".doodle-canvas");
      if (c && c._triggerFirework) c._triggerFirework();
    } else if (moduleId === "habits") {
      const btn = document.getElementById("habitQuickAct") || document.querySelector(".habit-replay-btn") || document.querySelector(".tidy-toy-btn");
      if (btn) btn.click();
    } else if (moduleId === "body") {
      const btns = document.querySelectorAll(".body-part-btn");
      if (btns.length) btns[Math.floor(Math.random() * btns.length)].click();
    }
  }

  return {
    renderBody,
    renderHabits,
    renderDoodle,
    renderLullaby,
    cleanup,
    handleKey,
  };
})();

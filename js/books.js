/**
 * 小芽启蒙乐园 - 10本精致交互式双语点读儿童绘本馆
 * 支持：
 * - 精装立体绘本书架（10本原创双语绘本）
 * - 分层矢量精致场景插画（morning / meadow / forest / pond / night / sky / home / rain / farm / station）
 * - 真正的「点到哪里读哪里」：点画中任意动物/物体立刻弹跳发光+弹出双语气泡+晓晓/Jenny真人读词
 * - 点中文句子单读晓晓中文、点英文句子单读Jenny英文、点「朗读本页」中英双语连读
 * - 支持「自动翻页听故事」与后台预加载零延迟播放
 */
const BabyBooks = (() => {
  const STORAGE_KEY_LAYOUT = "xiaoya_book_layout"; // 'overlay' | 'split'
  let activeBook = null;
  let pageIndex = 0;
  let autoPlaying = false;
  let isFullscreen = false;
  let layoutMode = "split"; // 默认零遮挡图文分栏，可一键切换 overlay(文字轻印在画面顶部天空留白处)
  let playToken = 0;
  let stageRef = null;
  let hostApi = null;

  try {
    const saved = localStorage.getItem(STORAGE_KEY_LAYOUT);
    if (saved === "overlay" || saved === "split") layoutMode = saved;
  } catch (_) {}

  // ==================== 精致分层矢量绘本场景背景 ====================
  function renderSceneBackdrop(scene) {
    switch (scene) {
      case "morning":
        return `
          <svg class="book-scene-svg" viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <linearGradient id="g-morn" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#CBEBFF"/>
                <stop offset="65%" stop-color="#FFF5D6"/>
                <stop offset="100%" stop-color="#FFE6BA"/>
              </linearGradient>
            </defs>
            <rect width="800" height="420" fill="url(#g-morn)"/>
            <ellipse cx="140" cy="86" rx="58" ry="26" fill="#FFFFFF" opacity="0.82"/>
            <ellipse cx="176" cy="92" rx="42" ry="20" fill="#FFFFFF" opacity="0.82"/>
            <ellipse cx="460" cy="70" rx="50" ry="22" fill="#FFFFFF" opacity="0.72"/>
            <path d="M-20 340 Q200 245 430 320 T840 300 L840 430 L-20 430 Z" fill="#B8E4A8"/>
            <path d="M-20 365 Q280 300 560 355 T840 345 L840 430 L-20 430 Z" fill="#98D687"/>
          </svg>`;
      case "meadow":
        return `
          <svg class="book-scene-svg" viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <linearGradient id="g-mead" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#BCE6FF"/>
                <stop offset="68%" stop-color="#EAF8FF"/>
                <stop offset="100%" stop-color="#DFF5D8"/>
              </linearGradient>
            </defs>
            <rect width="800" height="420" fill="url(#g-mead)"/>
            <ellipse cx="160" cy="78" rx="64" ry="28" fill="#FFFFFF" opacity="0.86"/>
            <ellipse cx="640" cy="96" rx="56" ry="24" fill="#FFFFFF" opacity="0.8"/>
            <path d="M-20 320 Q220 250 460 310 T840 295 L840 430 L-20 430 Z" fill="#B6E3A4"/>
            <path d="M-20 358 Q260 295 540 348 T840 340 L840 430 L-20 430 Z" fill="#8FD07E"/>
            <circle cx="110" cy="368" r="7" fill="#FFE07D"/>
            <circle cx="690" cy="372" r="8" fill="#FFB3C1"/>
            <circle cx="380" cy="384" r="6" fill="#FFFFFF"/>
          </svg>`;
      case "forest":
        return `
          <svg class="book-scene-svg" viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="800" height="420" fill="#DDF3E8"/>
            <circle cx="120" cy="180" r="110" fill="#B7E4C7" opacity="0.7"/>
            <circle cx="680" cy="160" r="130" fill="#A3D9B5" opacity="0.65"/>
            <circle cx="420" cy="120" r="95" fill="#C9ECD4" opacity="0.6"/>
            <path d="M-20 330 Q260 275 520 325 T840 310 L840 430 L-20 430 Z" fill="#84C88A"/>
          </svg>`;
      case "pond":
        return `
          <svg class="book-scene-svg" viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="800" height="420" fill="#D8F2FF"/>
            <path d="M-20 230 Q200 190 420 225 T840 215 L840 430 L-20 430 Z" fill="#B7E4B0"/>
            <ellipse cx="400" cy="332" rx="370" ry="108" fill="#86D0F5"/>
            <ellipse cx="400" cy="342" rx="320" ry="82" fill="#A2DDF9" opacity="0.65"/>
            <path d="M180 335 Q230 323 280 335" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.65"/>
            <path d="M510 355 Q560 343 610 355" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.65"/>
          </svg>`;
      case "night":
        return `
          <svg class="book-scene-svg" viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <linearGradient id="g-night" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#1E2746"/>
                <stop offset="70%" stop-color="#313E6B"/>
                <stop offset="100%" stop-color="#445282"/>
              </linearGradient>
            </defs>
            <rect width="800" height="420" fill="url(#g-night)"/>
            <circle cx="110" cy="70" r="3" fill="#FFF3B0"/>
            <circle cx="290" cy="52" r="2.5" fill="#FFF3B0"/>
            <circle cx="520" cy="84" r="3.5" fill="#FFF3B0"/>
            <circle cx="710" cy="64" r="3" fill="#FFF3B0"/>
            <circle cx="630" cy="145" r="2" fill="#FFF3B0"/>
            <path d="M-20 335 Q220 278 460 325 T840 310 L840 430 L-20 430 Z" fill="#273255"/>
          </svg>`;
      case "home":
        return `
          <svg class="book-scene-svg" viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="800" height="420" fill="#FFF5E4"/>
            <rect x="64" y="48" width="150" height="128" rx="18" fill="#D5EEFF" stroke="#FFFFFF" stroke-width="8"/>
            <line x1="139" y1="48" x2="139" y2="176" stroke="#FFFFFF" stroke-width="6"/>
            <line x1="64" y1="112" x2="214" y2="112" stroke="#FFFFFF" stroke-width="6"/>
            <rect x="0" y="310" width="800" height="110" fill="#F6DFC0"/>
            <ellipse cx="400" cy="364" rx="260" ry="38" fill="#FDE6C9"/>
          </svg>`;
      case "rain":
        return `
          <svg class="book-scene-svg" viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <linearGradient id="g-rain" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#B9D3EE"/>
                <stop offset="70%" stop-color="#DCEBF9"/>
                <stop offset="100%" stop-color="#C6E4CD"/>
              </linearGradient>
            </defs>
            <rect width="800" height="420" fill="url(#g-rain)"/>
            <g stroke="#7CB4E8" stroke-width="4" stroke-linecap="round" opacity="0.55">
              <line x1="120" y1="130" x2="108" y2="162"/>
              <line x1="250" y1="150" x2="238" y2="182"/>
              <line x1="560" y1="135" x2="548" y2="167"/>
              <line x1="680" y1="158" x2="668" y2="190"/>
              <line x1="410" y1="168" x2="398" y2="200"/>
            </g>
            <path d="M-20 335 Q250 295 520 330 T840 320 L840 430 L-20 430 Z" fill="#9ED2A4"/>
          </svg>`;
      case "station":
        return `
          <svg class="book-scene-svg" viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="800" height="420" fill="#DDF3FC"/>
            <ellipse cx="180" cy="76" rx="56" ry="24" fill="#FFFFFF" opacity="0.85"/>
            <ellipse cx="620" cy="84" rx="64" ry="26" fill="#FFFFFF" opacity="0.82"/>
            <path d="M-20 290 Q240 230 480 285 T840 270 L840 430 L-20 430 Z" fill="#B5E0A5"/>
            <rect x="0" y="330" width="800" height="30" fill="#C9B39B"/>
            <line x1="0" y1="336" x2="800" y2="336" stroke="#7E6B59" stroke-width="5"/>
            <line x1="0" y1="354" x2="800" y2="354" stroke="#7E6B59" stroke-width="5"/>
          </svg>`;
      case "farm":
        return `
          <svg class="book-scene-svg" viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="800" height="420" fill="#DCF1FF"/>
            <path d="M-20 280 Q220 215 460 275 T840 260 L840 430 L-20 430 Z" fill="#C7E8A8"/>
            <path d="M-20 342 Q260 300 540 342 T840 330 L840 430 L-20 430 Z" fill="#9DD47F"/>
            <g stroke="#E8C297" stroke-width="8" stroke-linecap="round">
              <line x1="60" y1="275" x2="60" y2="330"/>
              <line x1="140" y1="275" x2="140" y2="330"/>
              <line x1="220" y1="275" x2="220" y2="330"/>
              <line x1="40" y1="295" x2="240" y2="295"/>
              <line x1="40" y1="315" x2="240" y2="315"/>
            </g>
          </svg>`;
      case "sky":
      default:
        return `
          <svg class="book-scene-svg" viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <linearGradient id="g-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#BDE6FF"/>
                <stop offset="75%" stop-color="#EBF8FF"/>
                <stop offset="100%" stop-color="#FFF7E4"/>
              </linearGradient>
            </defs>
            <rect width="800" height="420" fill="url(#g-sky)"/>
            <ellipse cx="140" cy="110" rx="68" ry="30" fill="#FFFFFF" opacity="0.88"/>
            <ellipse cx="660" cy="128" rx="74" ry="32" fill="#FFFFFF" opacity="0.85"/>
            <ellipse cx="420" cy="360" rx="440" ry="70" fill="#C4E9B2" opacity="0.72"/>
          </svg>`;
    }
  }

  function stopAutoPlay(stopAudio = true) {
    playToken += 1;
    autoPlaying = false;
    if (stopAudio && typeof BabyAudio !== "undefined" && BabyAudio.stopAll) {
      BabyAudio.stopAll();
    }
    updateAutoBtn();
  }

  function exitBookFullscreen() {
    isFullscreen = false;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  function cleanupAll() {
    stopAutoPlay(true);
    exitBookFullscreen();
  }

  function updateAutoBtn() {
    const btn = document.getElementById("bookAutoBtn");
    if (btn) {
      btn.textContent = autoPlaying ? "⏹ 停止听故事" : "▶️ 自动翻页听故事";
      btn.classList.toggle("playing", autoPlaying);
    }
  }

  function preloadBookAudio(book) {
    if (!book || typeof BabyAudio === "undefined" || !BabyAudio.preloadTexts) return;
    const pairs = [{ zh: book.titleZh, en: book.titleEn }];
    book.pages.forEach((p) => {
      pairs.push({ zh: p.zh, en: p.en });
      (p.vocab || []).forEach((v) => pairs.push({ zh: v.zh, en: v.en }));
      (p.hotspots || []).forEach((h) => pairs.push({ zh: h.zh, en: h.en }));
    });
    BabyAudio.preloadTexts(pairs);
  }

  // 单独读中文或英文（直接调用干净无副作用的单语接口，瞬间掐断旧语音）
  async function speakOneLanguage(text, lang) {
    if (typeof BabyAudio !== "undefined" && BabyAudio.speakSingleText) {
      await BabyAudio.speakSingleText(text, lang);
    }
  }

  // ==================== 书架视图 ====================
  function render(stageEl, api) {
    stopAutoPlay();
    stageRef = stageEl;
    hostApi = api;
    if (activeBook) {
      renderBookReader();
    } else {
      renderBookshelf();
    }
  }

  function renderBookshelf() {
    if (!stageRef) return;
    stopAutoPlay();
    stageRef.innerHTML = "";

    const books = window.BABY_BOOKS || [];
    const wrapper = document.createElement("div");
    wrapper.className = "books-wrapper";

    const header = document.createElement("div");
    header.className = "books-shelf-banner";
    header.innerHTML = `
      <span>📚 精选 <strong>${books.length} 本</strong> 原创双语点读绘本 — 点开绘本，画里的物品和每句中英文都能点读哦！</span>
    `;

    const grid = document.createElement("div");
    grid.className = "bookshelf-grid";

    books.forEach((book, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = `book-cover-card ${book.darkCover ? "dark-cover" : ""} ${book.coverImage ? "has-photo-cover" : ""}`;
      card.style.background = book.coverBg;

      const artHtml = book.coverImage
        ? `<div class="book-cover-photo-wrap"><img class="book-cover-photo" src="${book.coverImage}" alt="${book.titleZh}" /></div>`
        : `<div class="book-cover-art">
             <span class="book-cover-accent">${book.coverAccent}</span>
             <span class="book-cover-main visual-actor idle-float">${book.coverEmoji}</span>
           </div>`;

      card.innerHTML = `
        <span class="book-spine" style="background:${book.spineColor}"></span>
        <span class="book-tag">${book.tag}</span>
        <span class="book-num">No.${idx + 1}</span>
        ${artHtml}
        <div class="book-cover-zh">${book.titleZh}</div>
        <div class="book-cover-en">${book.titleEn}</div>
      `;

      card.addEventListener("click", () => {
        stopAutoPlay(true);
        activeBook = book;
        pageIndex = 0;
        preloadBookAudio(book);
        renderBookReader();
        // 翻开绘本后立刻温柔播报第1页（或书名），自动切到当前画面语音
        readCurrentPageBilingual();
      });

      grid.appendChild(card);
    });

    wrapper.appendChild(header);
    wrapper.appendChild(grid);
    stageRef.appendChild(wrapper);
  }

  // ==================== 精装绘本翻页点读视图 ====================
  function renderBookReader() {
    if (!stageRef || !activeBook) return;
    stageRef.innerHTML = "";

    const book = activeBook;
    const page = book.pages[pageIndex] || book.pages[0];
    const isNight = page.scene === "night";

    const wrapper = document.createElement("div");
    wrapper.className = `book-reader-wrapper ${isFullscreen ? "book-fullscreen" : ""}`;
    wrapper.id = "bookReaderWrapper";

    // 顶部栏：返回书架 + 书名 + 模式切换 + 全屏 + 页码点
    const topBar = document.createElement("div");
    topBar.className = "book-reader-top";

    const backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "song-btn";
    backBtn.textContent = "📚 返回书架";
    backBtn.addEventListener("click", () => {
      cleanupAll();
      activeBook = null;
      BabyAudio.playEffect("tap");
      renderBookshelf();
    });

    const titleBox = document.createElement("button");
    titleBox.type = "button";
    titleBox.className = "book-reader-title";
    titleBox.title = "点击朗读书名";
    titleBox.innerHTML = `<strong>${book.titleZh}</strong> <span>${book.titleEn}</span>`;
    titleBox.addEventListener("click", () => {
      stopAutoPlay();
      BabyAudio.speakBilingual(book.titleZh, book.titleEn, "sparkle");
    });

    const rightTools = document.createElement("div");
    rightTools.className = "book-top-tools";

    // 一键切换：文字放图里 ⇄ 图文分栏
    const layoutBtn = document.createElement("button");
    layoutBtn.type = "button";
    layoutBtn.className = "song-btn book-mode-btn";
    layoutBtn.id = "bookLayoutToggleBtn";
    layoutBtn.textContent = layoutMode === "overlay" ? "📖 切换图文分栏" : "🖼️ 文字放图里";
    layoutBtn.addEventListener("click", () => {
      layoutMode = layoutMode === "overlay" ? "split" : "overlay";
      try {
        localStorage.setItem(STORAGE_KEY_LAYOUT, layoutMode);
      } catch (_) {}
      BabyAudio.playEffect("tap");
      renderBookReader();
    });

    // 全屏看绘本按钮
    const fullBtn = document.createElement("button");
    fullBtn.type = "button";
    fullBtn.className = "song-btn doodle-full-btn";
    fullBtn.id = "bookFullscreenBtn";
    fullBtn.textContent = isFullscreen ? "✕ 退出全屏" : "⛶ 全屏看绘本";
    fullBtn.addEventListener("click", () => {
      isFullscreen = !isFullscreen;
      BabyAudio.playEffect("tap");
      if (isFullscreen) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
      renderBookReader();
    });

    const dots = document.createElement("div");
    dots.className = "book-page-dots";
    book.pages.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `book-dot ${i === pageIndex ? "active" : ""}`;
      dot.setAttribute("aria-label", `第 ${i + 1} 页`);
      dot.addEventListener("click", () => {
        if (i === pageIndex) return;
        stopAutoPlay(true);
        pageIndex = i;
        renderBookReader();
        readCurrentPageBilingual();
      });
      dots.appendChild(dot);
    });

    rightTools.appendChild(layoutBtn);
    rightTools.appendChild(fullBtn);
    rightTools.appendChild(dots);

    topBar.appendChild(backBtn);
    topBar.appendChild(titleBox);
    topBar.appendChild(rightTools);

    // 精装双语绘本页卡片（支持 overlay 文字在图里 / split 图文分栏 + 左右滑翻页）
    const spread = document.createElement("div");
    spread.className = `book-spread ${layoutMode === "overlay" ? "overlay-mode" : "split-mode"}`;
    spread.id = "bookSpread";

    // 左滑 / 右滑翻页手势（同时支持触屏和鼠标拖拽，区分点击与滑动）
    let swipeStartX = 0;
    let swipeStartY = 0;
    let swipeTracking = false;
    let justSwiped = false;

    spread.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      swipeStartX = e.clientX;
      swipeStartY = e.clientY;
      swipeTracking = true;
      justSwiped = false;
    });

    spread.addEventListener("pointerup", (e) => {
      if (!swipeTracking) return;
      swipeTracking = false;
      const dx = e.clientX - swipeStartX;
      const dy = e.clientY - swipeStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        justSwiped = true;
        if (dx < 0) turnPage(1);
        else turnPage(-1);
        setTimeout(() => { justSwiped = false; }, 120);
      }
    });

    spread.addEventListener("pointercancel", () => {
      swipeTracking = false;
    });

    // 上半：水彩精装整幅插画 或 分层矢量插画 + 可点读热点物品
    const artBox = document.createElement("div");
    artBox.className = `book-art-stage ${isNight ? "is-night" : ""} ${page.image ? "has-watercolor" : ""}`;

    if (page.image) {
      artBox.innerHTML = `
        <img class="book-watercolor-img" src="${page.image}" alt="${book.titleZh} 第${pageIndex + 1}页" draggable="false" />
        <span class="book-swipe-hint">👈 左右滑动翻页 👉</span>
        <span class="book-page-num-badge">${pageIndex + 1}</span>
      `;
      artBox.addEventListener("click", (e) => {
        if (justSwiped) return;
        stopAutoPlay();
        hostApi?.spawnBurst(e.clientX, e.clientY, 10, ["🌸", "✨", "⭐", "💛"]);
        readCurrentPageBilingual();
      });
    } else {
      artBox.innerHTML = renderSceneBackdrop(page.scene);
      const artTip = document.createElement("span");
      artTip.className = "book-art-badge";
      artTip.textContent = "👆 点画里的小图案，点哪读哪！";
      artBox.appendChild(artTip);

      (page.hotspots || []).forEach((spot, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "book-hotspot";
        btn.style.left = `${spot.x}%`;
        btn.style.top = `${spot.y}%`;
        btn.style.fontSize = `${spot.size}px`;
        btn.style.animationDelay = `${(idx * 0.35).toFixed(2)}s`;
        btn.innerHTML = `
          <span class="hotspot-ping" aria-hidden="true"></span>
          <span class="hotspot-bubble">${spot.zh} · ${spot.en}</span>
          <span class="hotspot-visual visual-actor idle-float">${spot.emoji}</span>
        `;

        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          stopAutoPlay();
          btn.classList.remove("active");
          void btn.offsetWidth;
          btn.classList.add("active");

          const actor = btn.querySelector(".hotspot-visual");
          if (actor && spot.anim) {
            actor.classList.remove(spot.anim);
            void actor.offsetWidth;
            actor.classList.add(spot.anim);
            setTimeout(() => actor.classList.remove(spot.anim), 1200);
          }

          const rect = btn.getBoundingClientRect();
          hostApi?.spawnBurst(
            e.clientX || rect.left + rect.width / 2,
            e.clientY || rect.top + rect.height / 2,
            8,
            ["✨", "⭐", spot.emoji]
          );
          BabyAudio.speakBilingual(spot.zh, spot.en, spot.effect || "sparkle");
        });

        artBox.appendChild(btn);
      });
    }

    // 下半：中英文故事对话独立点读句块 + 重点双语词汇表
    const textBox = document.createElement("div");
    textBox.className = "book-text-panel";

    const zhBtn = document.createElement("button");
    zhBtn.type = "button";
    zhBtn.className = "book-line-tap zh-line";
    zhBtn.id = "bookZhLine";
    zhBtn.innerHTML = `<span class="line-speaker">🔊</span><span>${page.zh}</span>`;
    zhBtn.addEventListener("click", async () => {
      stopAutoPlay();
      zhBtn.classList.add("reading");
      await speakOneLanguage(page.zh, "zh");
      zhBtn.classList.remove("reading");
    });

    const enBtn = document.createElement("button");
    enBtn.type = "button";
    enBtn.className = "book-line-tap en-line";
    enBtn.id = "bookEnLine";
    enBtn.innerHTML = `<span class="line-speaker">🔊</span><span>${page.en}</span>`;
    enBtn.addEventListener("click", async () => {
      stopAutoPlay();
      enBtn.classList.add("reading");
      await speakOneLanguage(page.en, "en");
      enBtn.classList.remove("reading");
    });

    textBox.appendChild(zhBtn);
    textBox.appendChild(enBtn);

    // 复刻实体绘本的重点双语词汇卡片（分栏模式放右页内，文字放图里模式放画框外绝不挡画）
    if (layoutMode === "split" && page.vocab && page.vocab.length > 0) {
      const vocabRow = document.createElement("div");
      vocabRow.className = "book-vocab-row";
      page.vocab.forEach((v) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "book-vocab-chip";
        chip.innerHTML = `<span class="bv-en">${v.en}</span><span class="bv-zh">${v.zh}</span>`;
        chip.addEventListener("click", (e) => {
          stopAutoPlay();
          chip.classList.remove("popped");
          void chip.offsetWidth;
          chip.classList.add("popped");
          hostApi?.spawnBurst(e.clientX, e.clientY, 5, ["✨", "⭐", "🌸"]);
          BabyAudio.speakBilingual(v.zh, v.en, "tap");
        });
        vocabRow.appendChild(chip);
      });
      textBox.appendChild(vocabRow);
    }

    spread.appendChild(artBox);
    spread.appendChild(textBox);

    // 底部独立重点双语词汇条（在「文字放图里」模式下移到画框外，彻底不挡水彩画！）
    const vocabBar = document.createElement("div");
    vocabBar.className = "book-vocab-row book-vocab-outer";
    if (page.vocab && page.vocab.length > 0) {
      page.vocab.forEach((v) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "book-vocab-chip";
        chip.innerHTML = `<span class="bv-en">${v.en}</span><span class="bv-zh">${v.zh}</span>`;
        chip.addEventListener("click", (e) => {
          stopAutoPlay();
          chip.classList.remove("popped");
          void chip.offsetWidth;
          chip.classList.add("popped");
          hostApi?.spawnBurst(e.clientX, e.clientY, 5, ["✨", "⭐", "🌸"]);
          BabyAudio.speakBilingual(v.zh, v.en, "tap");
        });
        vocabBar.appendChild(chip);
      });
    }

    // 底部翻页与整页朗读控制条
    const controls = document.createElement("div");
    controls.className = "book-controls";

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "song-btn";
    prevBtn.textContent = "◀ 上一页";
    prevBtn.disabled = pageIndex === 0;
    prevBtn.addEventListener("click", () => turnPage(-1));

    const readPageBtn = document.createElement("button");
    readPageBtn.type = "button";
    readPageBtn.className = "action-btn poem-primary-btn";
    readPageBtn.textContent = "🔊 双语读本页";
    readPageBtn.addEventListener("click", () => {
      stopAutoPlay();
      readCurrentPageBilingual();
    });

    const autoBtn = document.createElement("button");
    autoBtn.type = "button";
    autoBtn.className = "song-btn";
    autoBtn.id = "bookAutoBtn";
    autoBtn.textContent = autoPlaying ? "⏹ 停止听故事" : "▶️ 自动翻页听故事";
    autoBtn.addEventListener("click", () => {
      if (autoPlaying) {
        stopAutoPlay();
      } else {
        startAutoStory();
      }
    });

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "song-btn";
    nextBtn.textContent = pageIndex === book.pages.length - 1 ? "✨ 读完换一本" : "下一页 ▶";
    nextBtn.addEventListener("click", () => {
      if (pageIndex === book.pages.length - 1) {
        stopAutoPlay();
        activeBook = null;
        BabyAudio.playEffect("sparkle");
        renderBookshelf();
      } else {
        turnPage(1);
      }
    });

    controls.appendChild(prevBtn);
    controls.appendChild(readPageBtn);
    controls.appendChild(autoBtn);
    controls.appendChild(nextBtn);

    wrapper.appendChild(topBar);
    wrapper.appendChild(spread);
    if (layoutMode === "overlay" && vocabBar.childElementCount > 0) {
      wrapper.appendChild(vocabBar);
    }
    wrapper.appendChild(controls);
    stageRef.appendChild(wrapper);
    updateAutoBtn();
  }

  async function readCurrentPageBilingual() {
    if (!activeBook) return;
    const myToken = ++playToken;
    const page = activeBook.pages[pageIndex];
    const zhEl = document.getElementById("bookZhLine");
    const enEl = document.getElementById("bookEnLine");

    const mode = BabyAudio.getLangMode();
    if (mode === "zh" || mode === "both") {
      if (myToken !== playToken) return;
      zhEl?.classList.add("reading");
      await speakOneLanguage(page.zh, "zh");
      zhEl?.classList.remove("reading");
    }
    if (mode === "en" || mode === "both") {
      if (myToken !== playToken) return;
      if (mode === "both") await new Promise((r) => setTimeout(r, 220));
      if (myToken !== playToken) return;
      enEl?.classList.add("reading");
      await speakOneLanguage(page.en, "en");
      enEl?.classList.remove("reading");
    }
  }

  async function startAutoStory() {
    if (!activeBook) return;
    stopAutoPlay(true);
    const myToken = ++playToken;
    autoPlaying = true;
    updateAutoBtn();

    while (autoPlaying && myToken === playToken && activeBook) {
      const page = activeBook.pages[pageIndex];
      const zhEl = document.getElementById("bookZhLine");
      const enEl = document.getElementById("bookEnLine");
      const mode = BabyAudio.getLangMode();

      if (mode === "zh" || mode === "both") {
        if (!autoPlaying || myToken !== playToken) break;
        zhEl?.classList.add("reading");
        await speakOneLanguage(page.zh, "zh");
        zhEl?.classList.remove("reading");
      }
      if (mode === "en" || mode === "both") {
        if (!autoPlaying || myToken !== playToken) break;
        if (mode === "both") await new Promise((r) => setTimeout(r, 220));
        if (!autoPlaying || myToken !== playToken) break;
        enEl?.classList.add("reading");
        await speakOneLanguage(page.en, "en");
        enEl?.classList.remove("reading");
      }

      if (!autoPlaying || myToken !== playToken || !activeBook) break;
      await new Promise((r) => setTimeout(r, 1000));
      if (!autoPlaying || myToken !== playToken || !activeBook) break;

      if (pageIndex < activeBook.pages.length - 1) {
        pageIndex += 1;
        renderBookReader();
        updateAutoBtn();
      } else {
        autoPlaying = false;
        updateAutoBtn();
        BabyAudio.playEffect("sparkle");
        break;
      }
    }
  }

  function turnPage(delta) {
    if (!activeBook) return;
    const next = Math.max(0, Math.min(activeBook.pages.length - 1, pageIndex + delta));
    if (next === pageIndex) return;
    stopAutoPlay(true);
    pageIndex = next;
    renderBookReader();
    // 翻到新页面后，自动切为新页面的语音朗读
    readCurrentPageBilingual();
  }

  function handleKey(e) {
    if (!activeBook) return;
    if (e.code === "ArrowLeft") turnPage(-1);
    else if (e.code === "ArrowRight") turnPage(1);
    else if (e.code === "Space") readCurrentPageBilingual();
    else if (e.key === "Escape") {
      if (isFullscreen) {
        exitBookFullscreen();
        renderBookReader();
      } else {
        cleanupAll();
        activeBook = null;
        renderBookshelf();
      }
    }
  }

  return {
    render,
    cleanup: cleanupAll,
    stopAudio: () => stopAutoPlay(true),
    handleKey,
  };
})();

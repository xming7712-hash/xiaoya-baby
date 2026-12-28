/**
 * 小芽启蒙乐园 - 小学古诗词有声读物板块（117首一~六年级全集）
 * 音频升级：优先播放预合成的「晓晓」真人级神经网络温柔女声 MP3（audio/poems/poem_<idx>.mp3），
 * 彻底告别机械机器人语音；全平台（Chrome / iPhone / iPad）音质统一温暖自然。
 * 保留独立的「有声朗读 开/关」开关，家长随时一键静音/开启。
 */
const BabyPoetry = (() => {
  const STORAGE_KEY_AUDIO = "xiaoya_poetry_audio_enabled";
  const STORAGE_KEY_SPEED = "xiaoya_poetry_speed";

  let audioEnabled = true;
  let speedKey = "slow"; // ultra | slow | normal
  let selectedGrade = "全部";
  let searchQuery = "";
  let currentPoemIdx = 0;
  let isReading = false;
  let autoLoopMode = false;
  let readSessionToken = 0;
  let currentHighlightLine = -1;
  let activeAudioEl = null;
  const poemAudioCache = new Map();

  function preloadPoemAudio(globalIdx) {
    if (globalIdx == null || globalIdx < 0) return;
    const key = `audio/poems/poem_${globalIdx}.mp3`;
    if (poemAudioCache.has(key)) return;
    const pre = new Audio();
    pre.preload = "auto";
    pre.src = key;
    poemAudioCache.set(key, pre);
    if (poemAudioCache.size > 8) {
      const firstKey = poemAudioCache.keys().next().value;
      poemAudioCache.delete(firstKey);
    }
  }

  try {
    const savedAudio = localStorage.getItem(STORAGE_KEY_AUDIO);
    if (savedAudio === "false") audioEnabled = false;
    const savedSpeed = localStorage.getItem(STORAGE_KEY_SPEED);
    if (["ultra", "slow", "normal"].includes(savedSpeed)) speedKey = savedSpeed;
  } catch (_) {}

  // MP3 原始录制已采用 -24% 温柔慢读，这里叠加微调并保持音色自然不变调
  const SPEED_MAP = {
    ultra: { playbackRate: 0.86, ttsRate: 0.6, label: "超慢熏听" },
    slow: { playbackRate: 1.0, ttsRate: 0.68, label: "温柔慢读" },
    normal: { playbackRate: 1.12, ttsRate: 0.8, label: "舒缓朗诵" },
  };

  const GUZHENG_NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];

  function playGuzhengPluck(idx = 0) {
    if (!audioEnabled || BabyAudio.isMuted()) return;
    const freq = GUZHENG_NOTES[idx % GUZHENG_NOTES.length];
    BabyAudio.playTone(freq, 0.85, "triangle", 0.07, 0);
    BabyAudio.playTone(freq * 2, 0.4, "sine", 0.025, 0.02);
  }

  function stopAudioElement() {
    if (activeAudioEl) {
      try {
        activeAudioEl.onended = null;
        activeAudioEl.onerror = null;
        activeAudioEl.ontimeupdate = null;
        activeAudioEl.pause();
        activeAudioEl.currentTime = 0;
      } catch (_) {}
      activeAudioEl = null;
    }
  }

  function stopReading() {
    readSessionToken += 1;
    isReading = false;
    autoLoopMode = false;
    currentHighlightLine = -1;
    stopAudioElement();
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    updateReadingUI();
  }

  function setAudioEnabled(next) {
    audioEnabled = Boolean(next);
    try {
      localStorage.setItem(STORAGE_KEY_AUDIO, String(audioEnabled));
    } catch (_) {}
    if (!audioEnabled) {
      stopReading();
    } else {
      playGuzhengPluck(4);
    }
    updateReadingUI();
  }

  function highlightLine(lineIndex) {
    currentHighlightLine = lineIndex;
    document.querySelectorAll(".poem-line-btn").forEach((el) => {
      const idx = Number(el.dataset.lineIndex);
      el.classList.toggle("speaking", idx === lineIndex);
    });
  }

  function updateReadingUI() {
    const toggleBtn = document.getElementById("poetryAudioToggle");
    if (toggleBtn) {
      toggleBtn.classList.toggle("is-on", audioEnabled);
      toggleBtn.classList.toggle("is-off", !audioEnabled);
      toggleBtn.innerHTML = audioEnabled
        ? `<span class="toggle-dot"></span>🔊 有声朗读：开`
        : `<span class="toggle-dot"></span>🔇 有声朗读：已关`;
    }

    const readBtn = document.getElementById("poetryReadBtn");
    if (readBtn) {
      readBtn.disabled = !audioEnabled;
      readBtn.textContent = isReading && !autoLoopMode ? "⏹ 停止朗读" : "▶️ 拟人女声朗读";
      readBtn.classList.toggle("playing", isReading && !autoLoopMode);
    }

    const loopBtn = document.getElementById("poetryLoopBtn");
    if (loopBtn) {
      loopBtn.disabled = !audioEnabled;
      loopBtn.textContent = autoLoopMode ? "⏹ 停止连续熏听" : "🔁 连续磨耳朵";
      loopBtn.classList.toggle("playing", autoLoopMode);
    }

    const tipEl = document.getElementById("poetryVoiceTip");
    if (tipEl) {
      tipEl.textContent = audioEnabled
        ? "🎙️ 拟人女声：晓晓（真人级温柔朗诵 · 读到哪句自动高亮）"
        : "🔇 已关闭有声朗读（静默阅读模式，点上方开关可随时开启）";
    }

    highlightLine(currentHighlightLine);
  }

  // 根据音频播放进度估算当前朗读到哪一行，实现温柔高亮跟随
  function computeLineIndexByProgress(poem, currentTime, duration) {
    if (!duration || duration <= 0 || !poem.lines.length) return -1;
    const cleanTitle = poem.title.replace(/（.*?）/g, "");
    const headerChars = cleanTitle.length + (poem.dynasty || "").length + (poem.author || "").length + 2;
    const lineLens = poem.lines.map((l) => l[0].length + 2);
    const totalChars = headerChars + lineLens.reduce((a, b) => a + b, 0);
    const ratio = currentTime / duration;
    const curChar = ratio * totalChars;

    if (curChar < headerChars * 0.92) return -1;
    let acc = headerChars;
    for (let i = 0; i < lineLens.length; i++) {
      acc += lineLens[i];
      if (curChar <= acc) return i;
    }
    return poem.lines.length - 1;
  }

  // 播放预合成的真人级晓晓神经网络女声 MP3
  function playPoemMp3(poem, globalIdx, continuous = false) {
    if (!audioEnabled || BabyAudio.isMuted()) return;
    const token = ++readSessionToken;
    stopAudioElement();
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    isReading = true;
    autoLoopMode = continuous;
    currentHighlightLine = -1;
    updateReadingUI();

    const cfg = SPEED_MAP[speedKey] || SPEED_MAP.slow;
    const url = `audio/poems/poem_${globalIdx}.mp3`;
    const cached = poemAudioCache.get(url);
    const audio = cached ? cached : new Audio(url);
    try { audio.currentTime = 0; } catch (_) {}
    audio.preservesPitch = true;
    audio.webkitPreservesPitch = true;
    audio.playbackRate = cfg.playbackRate;
    audio.volume = 0.96;
    activeAudioEl = audio;

    playGuzhengPluck(0);

    audio.ontimeupdate = () => {
      if (token !== readSessionToken) return;
      const lineIdx = computeLineIndexByProgress(poem, audio.currentTime, audio.duration);
      if (lineIdx !== currentHighlightLine) {
        highlightLine(lineIdx);
      }
    };

    audio.onended = () => {
      if (token !== readSessionToken) return;
      activeAudioEl = null;
      highlightLine(-1);

      if (continuous && audioEnabled) {
        setTimeout(() => {
          if (token !== readSessionToken || !audioEnabled) return;
          const filtered = getFilteredPoems();
          if (filtered.length > 0) {
            const pos = filtered.findIndex((x) => x.globalIdx === currentPoemIdx);
            const nextEntry = filtered[(pos + 1) % filtered.length];
            currentPoemIdx = nextEntry.globalIdx;
            renderPoemViewer();
            playPoemMp3(nextEntry.poem, nextEntry.globalIdx, true);
          }
        }, 1100);
        return;
      }

      isReading = false;
      autoLoopMode = false;
      updateReadingUI();
    };

    audio.onerror = () => {
      if (token !== readSessionToken) return;
      // 极端情况 MP3 不可用时，优雅降级为系统语音
      activeAudioEl = null;
      fallbackSpeakPoem(poem, token);
    };

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        if (token !== readSessionToken) return;
        isReading = false;
        autoLoopMode = false;
        updateReadingUI();
      });
    }
  }

  function fallbackSpeakPoem(poem, token) {
    if (!("speechSynthesis" in window) || !audioEnabled) {
      isReading = false;
      updateReadingUI();
      return;
    }
    const cfg = SPEED_MAP[speedKey] || SPEED_MAP.slow;
    const text = `${poem.title.replace(/（.*?）/g, "")}。${poem.lines.map((l) => l[0]).join(" ")}`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "zh-CN";
    utter.rate = cfg.ttsRate;
    utter.pitch = 1.05;
    utter.onend = () => {
      if (token !== readSessionToken) return;
      isReading = false;
      autoLoopMode = false;
      highlightLine(-1);
      updateReadingUI();
    };
    window.speechSynthesis.speak(utter);
  }

  // 点击某一句诗时，直接跳转到该句对应的拟人 MP3 位置起播（零机械声！）
  function jumpToLineAndPlay(poem, globalIdx, lineIndex) {
    if (!audioEnabled || BabyAudio.isMuted()) return;
    const cleanTitle = poem.title.replace(/（.*?）/g, "");
    const headerChars = cleanTitle.length + (poem.dynasty || "").length + (poem.author || "").length + 2;
    const lineLens = poem.lines.map((l) => l[0].length + 2);
    const totalChars = headerChars + lineLens.reduce((a, b) => a + b, 0);
    let beforeChars = headerChars;
    for (let i = 0; i < lineIndex; i++) beforeChars += lineLens[i];
    const startRatio = Math.max(0, Math.min(0.92, beforeChars / totalChars));

    if (activeAudioEl && activeAudioEl.duration && !Number.isNaN(activeAudioEl.duration)) {
      activeAudioEl.currentTime = activeAudioEl.duration * startRatio;
      highlightLine(lineIndex);
      activeAudioEl.play().catch(() => {});
      return;
    }

    playPoemMp3(poem, globalIdx, false);
    const audio = activeAudioEl;
    if (audio) {
      audio.addEventListener(
        "loadedmetadata",
        () => {
          if (audio === activeAudioEl && audio.duration) {
            audio.currentTime = audio.duration * startRatio;
            highlightLine(lineIndex);
          }
        },
        { once: true }
      );
    }
  }

  // ==================== 汉字 + 声调拼音 <ruby> 生成 ====================
  function buildRubyHtml(text, pinyinStr) {
    const syllables = (pinyinStr || "").trim().split(/\s+/).filter(Boolean);
    let syIdx = 0;
    let html = "";

    for (const ch of Array.from(text)) {
      if (/[\u4e00-\u9fff]/.test(ch)) {
        const py = syllables[syIdx++] || "";
        html += `<ruby class="poem-char">${ch}<rt>${py}</rt></ruby>`;
      } else {
        html += `<span class="poem-punct">${ch}</span>`;
      }
    }
    return html;
  }

  // ==================== 数据筛选 ====================
  function getFilteredPoems() {
    const all = window.PRIMARY_POEMS || [];
    const q = searchQuery.trim().toLowerCase();
    const result = [];
    all.forEach((poem, globalIdx) => {
      if (selectedGrade !== "全部" && poem.grade !== selectedGrade) return;
      if (q) {
        const hay = `${poem.title} ${poem.author} ${poem.dynasty} ${poem.lines.map((l) => l[0]).join("")}`.toLowerCase();
        if (!hay.includes(q)) return;
      }
      result.push({ poem, globalIdx });
    });
    return result;
  }

  // ==================== 渲染古诗词主界面 ====================
  function render(stageEl) {
    stopReading();
    stageEl.innerHTML = "";

    const wrapper = document.createElement("div");
    wrapper.className = "poetry-wrapper";

    const topCtrl = document.createElement("div");
    topCtrl.className = "poetry-controls";

    const gradesBar = document.createElement("div");
    gradesBar.className = "poetry-grades";
    const grades = ["全部", "一年级", "二年级", "三年级", "四年级", "五年级", "六年级"];
    grades.forEach((g) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `sub-pill ${selectedGrade === g ? "active" : ""}`;
      btn.textContent = g;
      btn.addEventListener("click", () => {
        selectedGrade = g;
        stopReading();
        const filtered = getFilteredPoems();
        if (filtered.length > 0 && !filtered.some((x) => x.globalIdx === currentPoemIdx)) {
          currentPoemIdx = filtered[0].globalIdx;
        }
        render(stageEl);
      });
      gradesBar.appendChild(btn);
    });

    const audioRow = document.createElement("div");
    audioRow.className = "poetry-audio-row";

    // 独立大开关：家长想关就能关
    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.id = "poetryAudioToggle";
    toggleBtn.className = `poetry-audio-toggle ${audioEnabled ? "is-on" : "is-off"}`;
    toggleBtn.addEventListener("click", () => setAudioEnabled(!audioEnabled));

    // 语速微调（实时同步正在播放的 MP3 速度）
    const speedBtn = document.createElement("button");
    speedBtn.type = "button";
    speedBtn.className = "song-btn";
    speedBtn.id = "poetrySpeedBtn";
    speedBtn.textContent = `🐢 语速：${SPEED_MAP[speedKey].label}`;
    speedBtn.addEventListener("click", () => {
      const order = ["ultra", "slow", "normal"];
      speedKey = order[(order.indexOf(speedKey) + 1) % order.length];
      try {
        localStorage.setItem(STORAGE_KEY_SPEED, speedKey);
      } catch (_) {}
      speedBtn.textContent = `🐢 语速：${SPEED_MAP[speedKey].label}`;
      if (activeAudioEl) {
        activeAudioEl.playbackRate = SPEED_MAP[speedKey].playbackRate;
      }
      BabyAudio.playEffect("tap");
    });

    const searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.className = "poetry-search";
    searchInput.placeholder = "🔍 搜诗名或诗人（如：静夜思、李白）";
    searchInput.value = searchQuery;
    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value;
      renderPoemList();
    });

    audioRow.appendChild(toggleBtn);
    audioRow.appendChild(speedBtn);
    audioRow.appendChild(searchInput);

    topCtrl.appendChild(gradesBar);
    topCtrl.appendChild(audioRow);

    const layout = document.createElement("div");
    layout.className = "poetry-layout";

    const listPane = document.createElement("div");
    listPane.className = "poetry-list-pane";
    listPane.id = "poetryListPane";

    const readerPane = document.createElement("div");
    readerPane.className = "poetry-reader-pane";
    readerPane.id = "poetryReaderPane";

    layout.appendChild(listPane);
    layout.appendChild(readerPane);

    wrapper.appendChild(topCtrl);
    wrapper.appendChild(layout);
    stageEl.appendChild(wrapper);

    renderPoemList();
    renderPoemViewer();
    updateReadingUI();
  }

  function renderPoemList() {
    const listPane = document.getElementById("poetryListPane");
    if (!listPane) return;
    listPane.innerHTML = "";

    const filtered = getFilteredPoems();
    const countEl = document.createElement("div");
    countEl.className = "poetry-list-count";
    countEl.textContent = `共收录 ${filtered.length} 首小学古诗词`;
    listPane.appendChild(countEl);

    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "poetry-empty";
      empty.textContent = "没有找到匹配的古诗，换个关键词试试吧~";
      listPane.appendChild(empty);
      return;
    }

    filtered.forEach(({ poem, globalIdx }) => {
      const itemBtn = document.createElement("button");
      itemBtn.type = "button";
      itemBtn.className = `poetry-list-item ${globalIdx === currentPoemIdx ? "active" : ""}`;
      itemBtn.innerHTML = `
        <div class="pli-top">
          <span class="pli-title">${poem.title}</span>
          <span class="pli-grade">${poem.grade}</span>
        </div>
        <div class="pli-meta">${poem.dynasty} · ${poem.author}</div>
      `;
      itemBtn.addEventListener("click", () => {
        stopReading();
        currentPoemIdx = globalIdx;
        renderPoemList();
        renderPoemViewer();
        if (audioEnabled) {
          playPoemMp3(poem, globalIdx, false);
        }
      });
      listPane.appendChild(itemBtn);
    });
  }

  function renderPoemViewer() {
    const readerPane = document.getElementById("poetryReaderPane");
    if (!readerPane) return;
    const all = window.PRIMARY_POEMS || [];
    const poem = all[currentPoemIdx] || all[0];
    if (!poem) return;

    document.querySelectorAll(".poetry-list-item").forEach((el) => {
      const titleSpan = el.querySelector(".pli-title");
      el.classList.toggle("active", titleSpan && titleSpan.textContent === poem.title);
    });

    readerPane.innerHTML = "";

    const paper = document.createElement("div");
    paper.className = "poem-paper";

    const head = document.createElement("div");
    head.className = "poem-head";
    head.innerHTML = `
      <span class="poem-grade-tag">${poem.grade}</span>
      <h2 class="poem-title-ruby">${buildRubyHtml(poem.title.replace(/（.*?）/g, ""), poem.titlePy)}</h2>
      <div class="poem-author-line">
        <span class="poem-seal">${poem.dynasty}</span>
        <span>${poem.author}</span>
      </div>
    `;

    const body = document.createElement("div");
    body.className = "poem-lines";
    poem.lines.forEach(([lineText, linePy], idx) => {
      const lineBtn = document.createElement("button");
      lineBtn.type = "button";
      lineBtn.className = "poem-line-btn";
      lineBtn.dataset.lineIndex = String(idx);
      lineBtn.title = "点击从这一句开始温柔朗读";
      lineBtn.innerHTML = buildRubyHtml(lineText, linePy);
      lineBtn.addEventListener("click", () => {
        if (audioEnabled) {
          jumpToLineAndPlay(poem, currentPoemIdx, idx);
        }
      });
      body.appendChild(lineBtn);
    });

    const noteBox = document.createElement("div");
    noteBox.className = "poem-note";
    noteBox.innerHTML = `<strong>🌸 亲子赏析：</strong>${poem.note}`;

    const actions = document.createElement("div");
    actions.className = "poem-actions";

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "song-btn";
    prevBtn.textContent = "◀ 上一首";
    prevBtn.addEventListener("click", () => stepPoem(-1));

    const readBtn = document.createElement("button");
    readBtn.type = "button";
    readBtn.className = "action-btn poem-primary-btn";
    readBtn.id = "poetryReadBtn";
    readBtn.addEventListener("click", () => {
      if (!audioEnabled) return;
      if (isReading && !autoLoopMode) {
        stopReading();
      } else {
        playPoemMp3(poem, currentPoemIdx, false);
      }
    });

    const loopBtn = document.createElement("button");
    loopBtn.type = "button";
    loopBtn.className = "song-btn";
    loopBtn.id = "poetryLoopBtn";
    loopBtn.addEventListener("click", () => {
      if (!audioEnabled) return;
      if (autoLoopMode) {
        stopReading();
      } else {
        playPoemMp3(poem, currentPoemIdx, true);
      }
    });

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "song-btn";
    nextBtn.textContent = "下一首 ▶";
    nextBtn.addEventListener("click", () => stepPoem(1));

    actions.appendChild(prevBtn);
    actions.appendChild(readBtn);
    actions.appendChild(loopBtn);
    actions.appendChild(nextBtn);

    const voiceTip = document.createElement("div");
    voiceTip.className = "poem-voice-tip";
    voiceTip.id = "poetryVoiceTip";

    paper.appendChild(head);
    paper.appendChild(body);
    paper.appendChild(noteBox);
    paper.appendChild(actions);
    paper.appendChild(voiceTip);

    readerPane.appendChild(paper);
    updateReadingUI();

    // 预加载当前首和下一首古诗 MP3，点播放立刻秒响
    preloadPoemAudio(currentPoemIdx);
    const filtered = getFilteredPoems();
    if (filtered.length > 1) {
      const pos = filtered.findIndex((x) => x.globalIdx === currentPoemIdx);
      if (pos !== -1) {
        preloadPoemAudio(filtered[(pos + 1) % filtered.length].globalIdx);
      }
    }
  }

  function stepPoem(delta) {
    const filtered = getFilteredPoems();
    if (!filtered.length) return;
    stopReading();
    const pos = filtered.findIndex((x) => x.globalIdx === currentPoemIdx);
    const nextPos = pos === -1 ? 0 : (pos + delta + filtered.length) % filtered.length;
    currentPoemIdx = filtered[nextPos].globalIdx;
    renderPoemList();
    renderPoemViewer();
    if (audioEnabled) {
      playPoemMp3(filtered[nextPos].poem, filtered[nextPos].globalIdx, false);
    }
  }

  function handleKey(e) {
    if (document.activeElement && document.activeElement.tagName === "INPUT") return;
    if (e.code === "ArrowLeft") {
      stepPoem(-1);
    } else if (e.code === "ArrowRight") {
      stepPoem(1);
    } else if (e.code === "Space") {
      const all = window.PRIMARY_POEMS || [];
      const poem = all[currentPoemIdx];
      if (!poem || !audioEnabled) return;
      if (isReading) stopReading();
      else playPoemMp3(poem, currentPoemIdx, false);
    }
  }

  return {
    render,
    cleanup: stopReading,
    handleKey,
  };
})();

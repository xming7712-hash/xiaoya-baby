/**
 * 小芽启蒙乐园 - 4款专为低龄宝宝设计的温柔亲子小游戏
 * 1. 🐹 敲敲小地鼠（慢节奏探头、无扣分、点到开花）
 * 2. 🎈 戳彩色气球（气球缓缓飘升、点破读颜色+星星烟花）
 * 3. 🥚 敲敲神奇彩蛋（连敲3下惊喜孵化小动物+双语读音）
 * 4. 🍎 喂喂小动物（点击大水果飞进小动物嘴里开心蹦跳）
 */
const BabyGames = (() => {
  let activeGame = "mole"; // mole | balloon | egg | feed
  let stars = 0;
  let timers = [];
  let hostApi = null;

  function addTimeout(fn, ms) {
    const id = setTimeout(fn, ms);
    timers.push({ type: "timeout", id });
    return id;
  }

  function addInterval(fn, ms) {
    const id = setInterval(fn, ms);
    timers.push({ type: "interval", id });
    return id;
  }

  function cleanup() {
    timers.forEach((t) => {
      if (t.type === "timeout") clearTimeout(t.id);
      else clearInterval(t.id);
    });
    timers = [];
  }

  function updateScorePill() {
    const pill = document.getElementById("gameScorePill");
    if (pill) {
      pill.textContent = `⭐ 小星星：${stars}`;
    }
  }

  function addStar(amount = 1) {
    stars += amount;
    updateScorePill();
  }

  // ==================== 主入口渲染 ====================
  function render(stageEl, api) {
    cleanup();
    hostApi = api;
    stageEl.innerHTML = "";

    const wrapper = document.createElement("div");
    wrapper.className = "games-wrapper";

    // 顶部 4 款游戏切换条 + 星星收集数
    const bar = document.createElement("div");
    bar.className = "games-bar";

    const gameDefs = [
      { id: "mole", label: "🐹 敲小地鼠" },
      { id: "balloon", label: "🎈 戳彩色气球" },
      { id: "egg", label: "🥚 神奇彩蛋" },
      { id: "feed", label: "🍎 喂小动物" },
    ];

    gameDefs.forEach((g) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `sub-pill ${activeGame === g.id ? "active" : ""}`;
      btn.textContent = g.label;
      btn.addEventListener("click", () => {
        activeGame = g.id;
        BabyAudio.stopAll();
        BabyAudio.playEffect("tap");
        render(stageEl, api);
      });
      bar.appendChild(btn);
    });

    const scorePill = document.createElement("span");
    scorePill.className = "game-score-pill";
    scorePill.id = "gameScorePill";
    scorePill.textContent = `⭐ 小星星：${stars}`;
    bar.appendChild(scorePill);

    const arena = document.createElement("div");
    arena.className = "game-arena-shell";
    arena.id = "miniGameArena";

    wrapper.appendChild(bar);
    wrapper.appendChild(arena);
    stageEl.appendChild(wrapper);

    if (activeGame === "mole") {
      initMoleGame(arena);
    } else if (activeGame === "balloon") {
      initBalloonGame(arena);
    } else if (activeGame === "egg") {
      initEggGame(arena);
    } else {
      initFeedGame(arena);
    }
  }

  // ==================== 游戏1：敲敲小地鼠 ====================
  const MOLE_CRITTERS = [
    { emoji: "🐹", zh: "小地鼠", en: "Hamster", effect: "pop" },
    { emoji: "🐰", zh: "小兔子", en: "Rabbit", effect: "sparkle" },
    { emoji: "🐱", zh: "小猫咪", en: "Cat", effect: "cat" },
    { emoji: "🐶", zh: "小狗狗", en: "Dog", effect: "dog" },
    { emoji: "🐸", zh: "小青蛙", en: "Frog", effect: "frog" },
  ];

  function initMoleGame(arena) {
    arena.classList.add("mole-arena");
    const grid = document.createElement("div");
    grid.className = "mole-grid";

    const holes = [];
    for (let i = 0; i < 6; i++) {
      const hole = document.createElement("button");
      hole.type = "button";
      hole.className = "mole-hole";
      hole.dataset.holeIndex = String(i);
      hole.innerHTML = `
        <div class="mole-mask">
          <span class="mole-critter">🐹</span>
        </div>
        <div class="mole-pit"></div>
        <span class="mole-grass" aria-hidden="true">🌿</span>
      `;

      hole.addEventListener("pointerdown", (e) => {
        if (!hole.classList.contains("up") || hole.classList.contains("bonked")) return;
        bonkMole(hole, e.clientX, e.clientY);
      });

      holes.push(hole);
      grid.appendChild(hole);
    }
    arena.appendChild(grid);

    function bonkMole(hole, x, y) {
      hole.classList.add("bonked");
      addStar(1);
      const critterIdx = Number(hole.dataset.critterIdx || 0);
      const critter = MOLE_CRITTERS[critterIdx] || MOLE_CRITTERS[0];
      const rect = hole.getBoundingClientRect();
      hostApi.spawnBurst(x || rect.left + rect.width / 2, y || rect.top + 40, 10, [
        "⭐",
        "✨",
        "🎉",
        "💛",
      ]);

      // 每敲中 3 次用超慢双语夸奖一次，平时清脆音效+小动物叫声不打架
      if (stars % 3 === 0) {
        BabyAudio.speakBilingual(`抓到${critter.zh}啦，真棒`, `Yay! ${critter.en}`, critter.effect);
      } else {
        BabyAudio.playEffect(critter.effect);
        BabyAudio.playTone(659.25, 0.22, "triangle", 0.18, 0.08);
      }

      addTimeout(() => {
        hole.classList.remove("up", "bonked");
      }, 460);
    }

    function popOneMole() {
      const downHoles = holes.filter((h) => !h.classList.contains("up"));
      if (downHoles.length === 0) return;
      // 最多同时探出 2 只，保持画面温和不慌乱
      const upCount = holes.length - downHoles.length;
      if (upCount >= 2) return;

      const hole = downHoles[Math.floor(Math.random() * downHoles.length)];
      const critterIdx = Math.floor(Math.random() * MOLE_CRITTERS.length);
      const critter = MOLE_CRITTERS[critterIdx];
      hole.dataset.critterIdx = String(critterIdx);
      const critterEl = hole.querySelector(".mole-critter");
      if (critterEl) critterEl.textContent = critter.emoji;

      hole.classList.remove("bonked");
      hole.classList.add("up");
      BabyAudio.playTone(392, 0.12, "sine", 0.1);

      // 停留 2.6 秒，给 1 岁宝宝充裕的反应时间
      addTimeout(() => {
        if (hole.classList.contains("up") && !hole.classList.contains("bonked")) {
          hole.classList.remove("up");
        }
      }, 2600);
    }

    // 马上探出一只，之后每 1.35 秒温和探出一只
    addTimeout(popOneMole, 260);
    addInterval(popOneMole, 1350);
  }

  // ==================== 游戏2：戳彩色气球 ====================
  const SKY_BALLOONS = [
    { color: "#F6A6A6", zh: "红气球", en: "Red balloon", emoji: "🍎" },
    { color: "#FCE08B", zh: "黄气球", en: "Yellow balloon", emoji: "⭐" },
    { color: "#9CD3F5", zh: "蓝气球", en: "Blue balloon", emoji: "🐳" },
    { color: "#A9E4B8", zh: "绿气球", en: "Green balloon", emoji: "🐸" },
    { color: "#D4B5F9", zh: "紫气球", en: "Purple balloon", emoji: "🍇" },
    { color: "#FBC49D", zh: "橙气球", en: "Orange balloon", emoji: "🍊" },
  ];

  function initBalloonGame(arena) {
    arena.classList.add("balloon-arena");
    const prompt = document.createElement("div");
    prompt.className = "arena-prompt";
    prompt.textContent = "点破慢慢飞起来的彩色大气球 🎈";
    arena.appendChild(prompt);

    function launchBalloon() {
      if (!document.body.contains(arena)) return;
      if (arena.querySelectorAll(".sky-balloon").length >= 7) return;

      const info = SKY_BALLOONS[Math.floor(Math.random() * SKY_BALLOONS.length)];
      const balloon = document.createElement("button");
      balloon.type = "button";
      balloon.className = "sky-balloon";
      balloon.style.background = info.color;

      const arenaWidth = Math.max(260, arena.clientWidth - 130);
      const leftPx = 20 + Math.random() * arenaWidth;
      const durSec = (6.8 + Math.random() * 2.4).toFixed(1);
      const swayPx = `${Math.floor((Math.random() - 0.5) * 44)}px`;

      balloon.style.left = `${leftPx}px`;
      balloon.style.setProperty("--dur", `${durSec}s`);
      balloon.style.setProperty("--sway", swayPx);
      balloon.innerHTML = `
        <span class="sky-balloon-emoji">${info.emoji}</span>
        <span class="sky-balloon-label">${info.zh}</span>
      `;

      balloon.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        const rect = balloon.getBoundingClientRect();
        addStar(1);
        hostApi.spawnBurst(
          e.clientX || rect.left + rect.width / 2,
          e.clientY || rect.top + rect.height / 2,
          11,
          ["✨", "⭐", info.emoji, "🎉"]
        );
        balloon.remove();

        if (stars % 2 === 1) {
          BabyAudio.speakBilingual(info.zh, info.en, "pop");
        } else {
          BabyAudio.playEffect("pop");
          BabyAudio.playEffect("sparkle");
        }
      });

      balloon.addEventListener("animationend", () => balloon.remove());
      arena.appendChild(balloon);
    }

    // 初始先飘出 3 个大气球
    addTimeout(launchBalloon, 120);
    addTimeout(launchBalloon, 700);
    addTimeout(launchBalloon, 1300);
    addInterval(launchBalloon, 1500);
  }

  // ==================== 游戏3：敲敲神奇彩蛋 ====================
  const EGG_SURPRISES = [
    { eggBg: "linear-gradient(135deg, #FFE4B5, #FFD1DC)", emoji: "🐣", zh: "小鸡", en: "Chick", effect: "bird" },
    { eggBg: "linear-gradient(135deg, #D4F5DD, #B8E9F5)", emoji: "🦖", zh: "小恐龙", en: "Dinosaur", effect: "tiger" },
    { eggBg: "linear-gradient(135deg, #E3D9FF, #FFD6EC)", emoji: "🐧", zh: "小企鹅", en: "Penguin", effect: "duck" },
    { eggBg: "linear-gradient(135deg, #FFF3B0, #C7F0BD)", emoji: "🐢", zh: "小乌龟", en: "Turtle", effect: "pop" },
    { eggBg: "linear-gradient(135deg, #D9EEFF, #FFF0C9)", emoji: "🦆", zh: "小鸭子", en: "Duck", effect: "duck" },
    { eggBg: "linear-gradient(135deg, #FFE0E9, #FFF3D1)", emoji: "🐰", zh: "小兔子", en: "Bunny", effect: "sparkle" },
  ];

  function initEggGame(arena) {
    arena.classList.add("egg-arena");
    let eggIndex = Math.floor(Math.random() * EGG_SURPRISES.length);
    let taps = 0;
    let hatched = false;

    function renderEggState() {
      arena.innerHTML = "";
      const item = EGG_SURPRISES[eggIndex];

      if (!hatched) {
        const eggBtn = document.createElement("button");
        eggBtn.type = "button";
        eggBtn.className = "egg-btn";
        eggBtn.id = "activeEggBtn";

        const crackIcons = ["🌟", "💫 咚！", "⚡ 快出来啦！"];
        const remain = 3 - taps;

        eggBtn.innerHTML = `
          <div class="egg-shell ${taps > 0 ? "wobble" : ""}" style="background:${item.eggBg}">
            <span class="egg-dots">${taps === 0 ? "🥚" : taps === 1 ? "✨" : "💥"}</span>
            <span class="egg-crack-badge">${crackIcons[taps] || "🌟"}</span>
          </div>
        `;

        eggBtn.addEventListener("pointerdown", (e) => {
          taps += 1;
          const rect = eggBtn.getBoundingClientRect();
          const cx = e.clientX || rect.left + rect.width / 2;
          const cy = e.clientY || rect.top + rect.height / 2;

          if (taps < 3) {
            BabyAudio.playTone(360 + taps * 110, 0.2, "triangle", 0.22);
            hostApi.spawnBurst(cx, cy, 5, ["✨", "⭐"]);
            renderEggState();
          } else {
            hatched = true;
            addStar(2);
            hostApi.spawnBurst(cx, cy, 16, ["🎉", "⭐", "✨", item.emoji, "💛"]);
            renderEggState();
            BabyAudio.speakBilingual(`哇！孵出${item.zh}啦`, `Surprise! ${item.en}`, item.effect);

            addTimeout(() => {
              eggIndex = (eggIndex + 1) % EGG_SURPRISES.length;
              taps = 0;
              hatched = false;
              if (document.body.contains(arena)) {
                renderEggState();
              }
            }, 3000);
          }
        });

        const prompt = document.createElement("div");
        prompt.className = "egg-prompt";
        prompt.textContent = `敲敲大彩蛋，再敲 ${remain} 下看看里面是谁！`;

        arena.appendChild(eggBtn);
        arena.appendChild(prompt);
      } else {
        const box = document.createElement("div");
        box.className = "egg-hatched";
        box.innerHTML = `
          <div class="egg-hatched-emoji visual-actor anim-hop">${item.emoji}</div>
          <div class="egg-hatched-name">${item.zh} · ${item.en}</div>
        `;
        const prompt = document.createElement("div");
        prompt.className = "egg-prompt";
        prompt.textContent = "哇！孵出可爱小动物啦 🎉";
        arena.appendChild(box);
        arena.appendChild(prompt);
      }
    }

    renderEggState();
  }

  // ==================== 游戏4：喂喂小动物 ====================
  const FEED_PETS = [
    { emoji: "🐼", zh: "大熊猫", en: "Panda", foods: ["🎋", "🍎", "🍓", "🍌"], effect: "pop" },
    { emoji: "🐰", zh: "小兔子", en: "Rabbit", foods: ["🥕", "🍓", "🍎", "🍉"], effect: "sparkle" },
    { emoji: "🐒", zh: "小猴子", en: "Monkey", foods: ["🍌", "🍎", "🍇", "🍊"], effect: "bird" },
    { emoji: "🐶", zh: "小狗狗", en: "Dog", foods: ["🦴", "🍎", "🎂", "🍌"], effect: "dog" },
  ];

  function initFeedGame(arena) {
    arena.classList.add("feed-arena");
    let petIdx = 0;
    let fedCount = 0;

    function renderPetRound() {
      arena.innerHTML = "";
      const pet = FEED_PETS[petIdx];

      const foodsBar = document.createElement("div");
      foodsBar.className = "feed-foods";

      pet.foods.forEach((foodEmoji, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "feed-food-btn";
        btn.style.animationDelay = `${(i * 0.25).toFixed(2)}s`;
        btn.textContent = foodEmoji;
        btn.addEventListener("pointerdown", () => feedWithFood(btn, foodEmoji, pet));
        foodsBar.appendChild(btn);
      });

      const petZone = document.createElement("div");
      petZone.className = "feed-pet-zone";

      const speech = document.createElement("div");
      speech.className = "feed-speech";
      speech.id = "feedSpeech";
      speech.textContent = `${pet.zh}肚子饿啦，点上面的美食喂它吃吧！`;

      const petBtn = document.createElement("button");
      petBtn.type = "button";
      petBtn.className = "feed-pet-btn";
      petBtn.id = "feedPetBtn";
      petBtn.textContent = pet.emoji;
      petBtn.title = "点我换一只小动物";
      petBtn.addEventListener("click", () => {
        petIdx = (petIdx + 1) % FEED_PETS.length;
        fedCount = 0;
        BabyAudio.playEffect("tap");
        renderPetRound();
      });

      petZone.appendChild(speech);
      petZone.appendChild(petBtn);

      arena.appendChild(foodsBar);
      arena.appendChild(petZone);
    }

    function feedWithFood(foodBtn, foodEmoji, pet) {
      const petBtn = document.getElementById("feedPetBtn");
      const speech = document.getElementById("feedSpeech");
      if (!petBtn) return;

      const fromRect = foodBtn.getBoundingClientRect();
      const toRect = petBtn.getBoundingClientRect();

      // 飞行水果动画
      const flyer = document.createElement("span");
      flyer.className = "flying-food";
      flyer.textContent = foodEmoji;
      flyer.style.left = `${fromRect.left + fromRect.width / 2 - 28}px`;
      flyer.style.top = `${fromRect.top + fromRect.height / 2 - 28}px`;
      document.body.appendChild(flyer);

      const dx = toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2);
      const dy = toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2);

      requestAnimationFrame(() => {
        flyer.style.transform = `translate(${dx}px, ${dy}px) scale(0.45)`;
        flyer.style.opacity = "0.2";
      });

      BabyAudio.playGlide(360, 620, 0.22, "sine", 0.16);

      addTimeout(() => {
        flyer.remove();
        addStar(1);
        fedCount += 1;
        petBtn.classList.remove("happy");
        void petBtn.offsetWidth;
        petBtn.classList.add("happy");

        hostApi.spawnBurst(
          toRect.left + toRect.width / 2,
          toRect.top + 30,
          10,
          ["❤️", "💗", "✨", "⭐"]
        );

        if (speech) {
          speech.textContent = `啊呜真好吃！${pet.zh}好开心呀 ❤️（已吃 ${fedCount} 口）`;
        }

        if (fedCount % 2 === 1) {
          BabyAudio.speakBilingual("真好吃！谢谢宝宝", "Yummy! Thank you", pet.effect);
        } else {
          BabyAudio.playEffect("sparkle");
        }

        // 喂满 4 口开心换下一只小动物来吃
        if (fedCount >= 4) {
          addTimeout(() => {
            if (!document.body.contains(arena)) return;
            petIdx = (petIdx + 1) % FEED_PETS.length;
            fedCount = 0;
            renderPetRound();
          }, 1500);
        }
      }, 430);
    }

    renderPetRound();
  }

  // ==================== 键盘拍打友好支持 ====================
  function handleKey() {
    const arena = document.getElementById("miniGameArena");
    if (!arena) return;
    if (activeGame === "mole") {
      const upHole = arena.querySelector(".mole-hole.up:not(.bonked)");
      if (upHole) upHole.dispatchEvent(new Event("pointerdown"));
    } else if (activeGame === "balloon") {
      const b = arena.querySelector(".sky-balloon");
      if (b) b.dispatchEvent(new Event("pointerdown"));
    } else if (activeGame === "egg") {
      const eggBtn = document.getElementById("activeEggBtn");
      if (eggBtn) eggBtn.dispatchEvent(new Event("pointerdown"));
    } else if (activeGame === "feed") {
      const foods = arena.querySelectorAll(".feed-food-btn");
      if (foods.length) {
        const pick = foods[Math.floor(Math.random() * foods.length)];
        pick.dispatchEvent(new Event("pointerdown"));
      }
    }
  }

  return {
    render,
    cleanup,
    handleKey,
  };
})();

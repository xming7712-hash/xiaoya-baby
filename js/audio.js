/**
 * 声音引擎：Web Audio API 拟真动物/交通声学合成 + Web Speech API 超慢中英双语语音
 * 采用共振峰滤波（Formant）、LFO 颤音与气声噪声混合，使动物叫声更贴近真实且柔和护眼。
 */
const BabyAudio = (() => {
  let ctx = null;
  let noiseBuffer = null;
  let activeVoiceAudio = null;
  let activeBufferSource = null;
  const activeSfxNodes = new Set();
  const decodedCache = new Map(); // url -> AudioBuffer
  const pendingLoads = new Map(); // url -> Promise<AudioBuffer|null>
  let muted = false;
  let langMode = "both"; // 'zh' | 'en' | 'both'
  let speedPreset = "slow"; // 'slow' | 'medium' | 'normal'
  let speakToken = 0;
  let preloadGen = 0;
  let preloadTimer = null;

  const SPEED_PRESETS = {
    slow: { zh: 0.72, en: 0.58, gapMs: 220, mp3Rate: 0.95 },
    medium: { zh: 0.82, en: 0.7, gapMs: 170, mp3Rate: 1.05 },
    normal: { zh: 0.92, en: 0.84, gapMs: 130, mp3Rate: 1.15 },
  };

  // 短提示音只留极短间隙（几乎秒发声），动物/交通拟声保留紧凑辨识时长
  const SHORT_EFFECTS = new Set(["tap", "pop", "sparkle"]);

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function getNoiseBuffer(audioCtx) {
    if (noiseBuffer) return noiseBuffer;
    const bufferSize = audioCtx.sampleRate * 1.5;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buffer;
    return buffer;
  }

  function stopVoiceAudio() {
    if (activeBufferSource) {
      try {
        activeBufferSource.onended = null;
        activeBufferSource.stop();
      } catch (_) {}
      activeBufferSource = null;
    }
    if (activeVoiceAudio) {
      try {
        activeVoiceAudio.onended = null;
        activeVoiceAudio.onerror = null;
        activeVoiceAudio.pause();
        activeVoiceAudio.currentTime = 0;
      } catch (_) {}
      activeVoiceAudio = null;
    }
  }

  // 自动跳过 MP3 开头和末尾的静音前导，减少起播延迟
  function findSpeechBounds(buffer) {
    const ch = buffer.getChannelData(0);
    const sr = buffer.sampleRate;
    const threshold = 0.012;
    let startSample = 0;
    const maxLead = Math.min(ch.length, Math.floor(sr * 0.45));
    while (startSample < maxLead && Math.abs(ch[startSample]) < threshold) {
      startSample += 16;
    }
    startSample = Math.max(0, startSample - Math.floor(sr * 0.015));

    let endSample = ch.length - 1;
    const minTail = Math.max(startSample + Math.floor(sr * 0.15), ch.length - Math.floor(sr * 0.5));
    while (endSample > minTail && Math.abs(ch[endSample]) < threshold) {
      endSample -= 16;
    }
    endSample = Math.min(ch.length, endSample + Math.floor(sr * 0.04));

    return {
      offset: startSample / sr,
      duration: Math.max(0.08, (endSample - startSample) / sr),
    };
  }

  function loadAudioBuffer(url) {
    if (!url) return Promise.resolve(null);
    if (decodedCache.has(url)) return Promise.resolve(decodedCache.get(url));
    if (pendingLoads.has(url)) return pendingLoads.get(url);

    const p = (async () => {
      try {
        const audioCtx = ensureContext();
        if (!audioCtx) return null;
        const resp = await fetch(url);
        if (!resp.ok) return null;
        const arr = await resp.arrayBuffer();
        const decoded = await audioCtx.decodeAudioData(arr);
        decodedCache.set(url, decoded);
        return decoded;
      } catch (_) {
        return null;
      } finally {
        pendingLoads.delete(url);
      }
    })();

    pendingLoads.set(url, p);
    return p;
  }

  // 后台低优先级静默预热少量音频：延迟启动、单通道限流、切换页面自动取消，绝不阻塞网络和界面
  function preloadTexts(items) {
    if (!window.BABY_VOICE_MAP || !Array.isArray(items)) return;
    preloadGen += 1;
    const myGen = preloadGen;
    if (preloadTimer) {
      clearTimeout(preloadTimer);
      preloadTimer = null;
    }
    const urls = [];
    const capped = items.slice(0, 6);
    capped.forEach((item) => {
      if (item.zh && window.BABY_VOICE_MAP.zh[item.zh]) {
        urls.push(window.BABY_VOICE_MAP.zh[item.zh]);
      }
      if (item.en && window.BABY_VOICE_MAP.en[item.en]) {
        urls.push(window.BABY_VOICE_MAP.en[item.en]);
      }
    });
    if (!urls.length) return;

    preloadTimer = setTimeout(() => {
      preloadTimer = null;
      let idx = 0;
      function pump() {
        if (myGen !== preloadGen || document.hidden) return;
        while (idx < urls.length) {
          const u = urls[idx++];
          if (!decodedCache.has(u) && !pendingLoads.has(u)) {
            loadAudioBuffer(u).finally(() => {
              if (myGen === preloadGen) {
                setTimeout(pump, 120);
              }
            });
            return;
          }
        }
      }
      pump();
    }, 900);
  }

  function stopSfxNodes() {
    activeSfxNodes.forEach((node) => {
      try { node.stop(); } catch (_) {}
      try { node.disconnect(); } catch (_) {}
    });
    activeSfxNodes.clear();
  }

  function trackSfxNode(node) {
    activeSfxNodes.add(node);
    node.onended = () => activeSfxNodes.delete(node);
  }

  // 全局停止总闸：瞬间掐断所有正在播的语音、MP3、系统朗读、协程、音效与后台预加载
  function stopAll() {
    speakToken += 1;
    preloadGen += 1;
    if (preloadTimer) {
      clearTimeout(preloadTimer);
      preloadTimer = null;
    }
    stopVoiceAudio();
    stopSfxNodes();
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function setMuted(val) {
    muted = Boolean(val);
    if (muted) {
      stopAll();
    }
  }

  function isMuted() {
    return muted;
  }

  function setLangMode(mode) {
    if (["zh", "en", "both"].includes(mode)) {
      langMode = mode;
    }
  }

  function getLangMode() {
    return langMode;
  }

  function setSpeedPreset(preset) {
    if (preset in SPEED_PRESETS) {
      speedPreset = preset;
    }
  }

  function getSpeedPreset() {
    return speedPreset;
  }

  // 基础单音（钢琴/柔和提示音）
  function playTone(freq, duration = 0.35, type = "sine", volume = 0.22, startOffset = 0) {
    if (muted) return;
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime + startOffset;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    trackSfxNode(osc);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  // 基础滑音
  function playGlide(startFreq, endFreq, duration = 0.25, type = "sine", volume = 0.2, startOffset = 0) {
    if (muted) return;
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime + startOffset;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    trackSfxNode(osc);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  // 通用：带共振峰滤波器 + 可选颤音的拟真声道合成器
  function playFormantVoice({
    startOffset = 0,
    duration = 0.5,
    oscType = "sawtooth",
    pitchPoints = [[0, 300], [1, 260]],
    filterFreqPoints = [[0, 900], [1, 700]],
    filterQ = 4,
    volume = 0.24,
    vibratoRate = 0,
    vibratoDepth = 0,
    ampModRate = 0,
    ampModDepth = 0,
    noiseMix = 0,
  }) {
    if (muted) return;
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime + startOffset;
    const osc = audioCtx.createOscillator();
    osc.type = oscType;

    // 基频包络
    pitchPoints.forEach(([t, f], i) => {
      const time = now + t * duration;
      if (i === 0) osc.frequency.setValueAtTime(f, time);
      else osc.frequency.exponentialRampToValueAtTime(Math.max(35, f), time);
    });

    // 频率颤音（如绵羊、鸟叫、大象）
    let vibOsc = null;
    if (vibratoRate > 0 && vibratoDepth > 0) {
      vibOsc = audioCtx.createOscillator();
      const vibGain = audioCtx.createGain();
      vibOsc.frequency.setValueAtTime(vibratoRate, now);
      vibGain.gain.setValueAtTime(vibratoDepth, now);
      vibOsc.connect(vibGain);
      vibGain.connect(osc.frequency);
      vibOsc.start(now);
      vibOsc.stop(now + duration + 0.04);
    }

    // 共振峰带通滤波器（模拟口腔/鼻腔发声形状）
    const formant = audioCtx.createBiquadFilter();
    formant.type = "bandpass";
    formant.Q.setValueAtTime(filterQ, now);
    filterFreqPoints.forEach(([t, f], i) => {
      const time = now + t * duration;
      if (i === 0) formant.frequency.setValueAtTime(f, time);
      else formant.frequency.exponentialRampToValueAtTime(Math.max(80, f), time);
    });

    // 额外加一点柔和低通防止刺耳毛刺
    const softener = audioCtx.createBiquadFilter();
    softener.type = "lowpass";
    softener.frequency.setValueAtTime(3400, now);

    const masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(volume, now + Math.min(0.04, duration * 0.15));
    masterGain.gain.setValueAtTime(volume * 0.92, now + duration * 0.72);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    // 可选幅度颤音（绵羊“咩咩”的抖嗓子感）
    let ampLfo = null;
    if (ampModRate > 0 && ampModDepth > 0) {
      ampLfo = audioCtx.createOscillator();
      const ampLfoGain = audioCtx.createGain();
      ampLfo.frequency.setValueAtTime(ampModRate, now);
      ampLfoGain.gain.setValueAtTime(ampModDepth * volume, now);
      ampLfo.connect(ampLfoGain);
      ampLfoGain.connect(masterGain.gain);
      ampLfo.start(now);
      ampLfo.stop(now + duration + 0.04);
    }

    osc.connect(formant);

    // 可选喉音/气声噪声混合（狗叫、老虎、大象、小猪）
    let noiseSrc = null;
    if (noiseMix > 0) {
      noiseSrc = audioCtx.createBufferSource();
      noiseSrc.buffer = getNoiseBuffer(audioCtx);
      const nGain = audioCtx.createGain();
      nGain.gain.setValueAtTime(noiseMix, now);
      noiseSrc.connect(nGain);
      nGain.connect(formant);
      noiseSrc.start(now);
      noiseSrc.stop(now + duration + 0.04);
    }

    formant.connect(softener);
    softener.connect(masterGain);
    masterGain.connect(audioCtx.destination);

    trackSfxNode(osc);
    if (noiseSrc) trackSfxNode(noiseSrc);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  // ==================== 拟真动物与交通工具音效库 ====================
  function playEffect(effectName) {
    if (muted) return;
    switch (effectName) {
      case "cat": // 🐱 小猫：软萌的“喵~”口腔开合共振峰
        playFormantVoice({
          duration: 0.62,
          oscType: "sawtooth",
          pitchPoints: [
            [0, 440],
            [0.28, 720],
            [0.65, 620],
            [1, 370],
          ],
          filterFreqPoints: [
            [0, 750],
            [0.32, 1850],
            [0.7, 1300],
            [1, 680],
          ],
          filterQ: 4.5,
          volume: 0.28,
          vibratoRate: 6,
          vibratoDepth: 12,
        });
        break;

      case "dog": // 🐶 小狗：两声短促带喉音爆破的“汪！汪！”
        [0, 0.24].forEach((offset, idx) => {
          const base = idx === 0 ? 290 : 320;
          playFormantVoice({
            startOffset: offset,
            duration: 0.17,
            oscType: "sawtooth",
            pitchPoints: [
              [0, base * 0.85],
              [0.2, base * 1.15],
              [1, 125],
            ],
            filterFreqPoints: [
              [0, 520],
              [0.25, 1150],
              [1, 360],
            ],
            filterQ: 2.6,
            volume: 0.34,
            noiseMix: 0.35,
          });
        });
        break;

      case "duck": // 🦆 小鸭子：扁扁鼻音“嘎-嘎-嘎”
        [0, 0.19, 0.38].forEach((offset, i) => {
          playFormantVoice({
            startOffset: offset,
            duration: 0.14,
            oscType: "sawtooth",
            pitchPoints: [
              [0, 320 + i * 10],
              [0.3, 390],
              [1, 250],
            ],
            filterFreqPoints: [
              [0, 820],
              [0.35, 1750],
              [1, 950],
            ],
            filterQ: 6.2,
            volume: 0.3,
            noiseMix: 0.12,
          });
        });
        break;

      case "cow": // 🐮 大奶牛：浑厚低沉的“哞~~~”
        playFormantVoice({
          duration: 0.88,
          oscType: "sawtooth",
          pitchPoints: [
            [0, 118],
            [0.35, 148],
            [0.75, 132],
            [1, 96],
          ],
          filterFreqPoints: [
            [0, 310],
            [0.35, 580],
            [0.8, 430],
            [1, 280],
          ],
          filterQ: 3.5,
          volume: 0.38,
          vibratoRate: 4.5,
          vibratoDepth: 4,
          noiseMix: 0.08,
        });
        break;

      case "bird": // 🐦 小鸟：清脆灵动三连“啾啾啾”
        [
          { o: 0, p1: 1650, p2: 2650, p3: 1850, d: 0.14 },
          { o: 0.17, p1: 1850, p2: 2850, p3: 2000, d: 0.13 },
          { o: 0.33, p1: 1700, p2: 2950, p3: 2250, d: 0.18 },
        ].forEach((chirp) => {
          playFormantVoice({
            startOffset: chirp.o,
            duration: chirp.d,
            oscType: "sine",
            pitchPoints: [
              [0, chirp.p1],
              [0.45, chirp.p2],
              [1, chirp.p3],
            ],
            filterFreqPoints: [
              [0, 2200],
              [1, 2600],
            ],
            filterQ: 1.5,
            volume: 0.22,
            vibratoRate: 32,
            vibratoDepth: 45,
          });
        });
        break;

      case "sheep": // 🐑 小绵羊：标志性快速颤音“咩~~~”
        playFormantVoice({
          duration: 0.72,
          oscType: "sawtooth",
          pitchPoints: [
            [0, 275],
            [0.25, 315],
            [0.8, 290],
            [1, 240],
          ],
          filterFreqPoints: [
            [0, 950],
            [0.3, 1380],
            [1, 920],
          ],
          filterQ: 4.2,
          volume: 0.32,
          vibratoRate: 15,
          vibratoDepth: 16,
          ampModRate: 15,
          ampModDepth: 0.48,
        });
        break;

      case "elephant": // 🐘 大象：铜管般扬鼻长鸣
        playFormantVoice({
          duration: 0.72,
          oscType: "sawtooth",
          pitchPoints: [
            [0, 250],
            [0.22, 540],
            [0.58, 620],
            [1, 310],
          ],
          filterFreqPoints: [
            [0, 650],
            [0.3, 1550],
            [0.7, 1300],
            [1, 600],
          ],
          filterQ: 4.0,
          volume: 0.32,
          vibratoRate: 11,
          vibratoDepth: 18,
          noiseMix: 0.16,
        });
        break;

      case "frog": // 🐸 小青蛙：喉囊脉冲上扫“呱！呱！”
        [0, 0.24].forEach((offset) => {
          playFormantVoice({
            startOffset: offset,
            duration: 0.16,
            oscType: "sawtooth",
            pitchPoints: [
              [0, 72],
              [0.5, 98],
              [1, 118],
            ],
            filterFreqPoints: [
              [0, 340],
              [0.7, 1250],
              [1, 920],
            ],
            filterQ: 5.5,
            volume: 0.38,
            noiseMix: 0.15,
          });
        });
        break;

      case "tiger": // 🐯 小老虎：柔和版低沉“嗷呜~”（不吓宝宝）
        playFormantVoice({
          duration: 0.65,
          oscType: "sawtooth",
          pitchPoints: [
            [0, 175],
            [0.25, 195],
            [0.7, 125],
            [1, 82],
          ],
          filterFreqPoints: [
            [0, 480],
            [0.3, 860],
            [1, 310],
          ],
          filterQ: 2.5,
          volume: 0.32,
          vibratoRate: 20,
          vibratoDepth: 10,
          noiseMix: 0.42,
        });
        break;

      case "pig": // 🐷 小猪：鼻音呼噜“哼-哼-哼”
        [0, 0.18, 0.36].forEach((offset, i) => {
          playFormantVoice({
            startOffset: offset,
            duration: 0.13,
            oscType: "sawtooth",
            pitchPoints: [
              [0, 145 + i * 8],
              [0.45, 190],
              [1, 120],
            ],
            filterFreqPoints: [
              [0, 420],
              [0.5, 760],
              [1, 380],
            ],
            filterQ: 5.2,
            volume: 0.34,
            noiseMix: 0.25,
          });
        });
        break;

      case "bee": // 🐝 小蜜蜂：柔和飘忽“嗡嗡嗡”
        playFormantVoice({
          duration: 0.65,
          oscType: "sawtooth",
          pitchPoints: [
            [0, 185],
            [0.35, 215],
            [0.7, 195],
            [1, 225],
          ],
          filterFreqPoints: [
            [0, 520],
            [0.5, 680],
            [1, 560],
          ],
          filterQ: 3.8,
          volume: 0.2,
          vibratoRate: 9,
          vibratoDepth: 12,
        });
        break;

      case "fish": // 🐠 小鱼：连续清脆水泡“咕噜咕噜啵”
        [
          { o: 0, f1: 280, f2: 580, d: 0.08 },
          { o: 0.09, f1: 350, f2: 720, d: 0.08 },
          { o: 0.18, f1: 420, f2: 880, d: 0.09 },
          { o: 0.29, f1: 520, f2: 1120, d: 0.11 },
        ].forEach((b) => {
          playGlide(b.f1, b.f2, b.d, "sine", 0.2, b.o);
        });
        break;

      case "pop": // 泡泡啵一声
        playGlide(320, 780, 0.13, "sine", 0.22);
        break;
      case "sparkle": // 星星叮咚
        playTone(587.33, 0.22, "sine", 0.16, 0);
        playTone(880, 0.28, "triangle", 0.16, 0.07);
        break;
      case "car": // 🚗 汽车双音喇叭滴滴
        playTone(440, 0.14, "triangle", 0.18, 0);
        playTone(554.37, 0.14, "triangle", 0.14, 0);
        playTone(440, 0.16, "triangle", 0.18, 0.19);
        playTone(554.37, 0.16, "triangle", 0.14, 0.19);
        break;
      case "train": // 🚂 火车汽笛和弦呜呜
        playTone(293.66, 0.36, "triangle", 0.18, 0);
        playTone(369.99, 0.36, "sine", 0.16, 0);
        playTone(440, 0.36, "sine", 0.12, 0);
        playTone(293.66, 0.28, "triangle", 0.16, 0.42);
        playTone(369.99, 0.28, "sine", 0.14, 0.42);
        break;
      case "plane": // ✈️ 飞机呼~
        playGlide(220, 500, 0.5, "sine", 0.16, 0);
        break;
      case "boat": // 🚢 轮船低沉汽笛呜~
        playTone(155, 0.55, "triangle", 0.22, 0);
        playTone(207, 0.55, "sine", 0.15, 0);
        break;
      case "firetruck": // 🚒 消防车柔和警笛
        playGlide(480, 680, 0.24, "sine", 0.16, 0);
        playGlide(680, 480, 0.24, "sine", 0.16, 0.24);
        break;
      case "ambulance": // 🚑 救护车柔和嘀嘟
        playTone(587.33, 0.18, "sine", 0.16, 0);
        playTone(440, 0.18, "sine", 0.16, 0.2);
        playTone(587.33, 0.18, "sine", 0.16, 0.4);
        break;
      case "bus": // 🚌 公交车嘀嘀
        playTone(330, 0.16, "triangle", 0.2, 0);
        playTone(330, 0.18, "triangle", 0.2, 0.22);
        break;
      case "rocket": // 🚀 火箭嗖—起飞
        playGlide(180, 900, 0.52, "sine", 0.18, 0);
        playTone(900, 0.22, "triangle", 0.14, 0.46);
        break;
      case "tap":
      default:
        playTone(523.25, 0.18, "sine", 0.16, 0);
        break;
    }
  }

  // 柔和双语语音播报
  function pickVoice(langPrefix) {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const exact = voices.find(
      (v) => v.lang && v.lang.toLowerCase().startsWith(langPrefix.toLowerCase())
    );
    return exact || null;
  }

  async function playMp3Url(url, playbackRate, token) {
    if (muted || token !== speakToken || !url) return false;

    // 优先使用已解码的 Web Audio Buffer（0ms 启动 + 自动裁掉前导静音）
    const audioCtx = ensureContext();
    if (audioCtx) {
      const buffer = await loadAudioBuffer(url);
      if (muted || token !== speakToken) return true;
      if (buffer) {
        return new Promise((resolve) => {
          stopVoiceAudio();
          const source = audioCtx.createBufferSource();
          source.buffer = buffer;
          source.playbackRate.value = playbackRate;
          const gain = audioCtx.createGain();
          gain.gain.value = 0.98;
          source.connect(gain);
          gain.connect(audioCtx.destination);
          activeBufferSource = source;

          const { offset, duration } = findSpeechBounds(buffer);
          source.onended = () => {
            if (activeBufferSource === source) activeBufferSource = null;
            resolve(true);
          };
          try {
            source.start(0, offset, duration);
          } catch (_) {
            if (activeBufferSource === source) activeBufferSource = null;
            resolve(false);
          }
        });
      }
    }

    // 回退：HTML5 Audio（例如 file:// 本地直接双击打开时 fetch 可能受限）
    return new Promise((resolve) => {
      if (muted || token !== speakToken || !url) {
        resolve(false);
        return;
      }
      stopVoiceAudio();
      const audio = new Audio(url);
      audio.preservesPitch = true;
      audio.webkitPreservesPitch = true;
      audio.playbackRate = playbackRate;
      audio.volume = 0.96;
      activeVoiceAudio = audio;

      const finish = (ok) => {
        if (activeVoiceAudio === audio) activeVoiceAudio = null;
        resolve(ok);
      };

      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);

      const p = audio.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => finish(false));
      }
    });
  }

  // 解析加减法动态算式为已预合成的真人女声短语序列
  function resolveNeuralUrls(text, langKey) {
    const map = window.BABY_VOICE_MAP && window.BABY_VOICE_MAP[langKey];
    if (!map || !text) return null;
    if (map[text]) return [map[text]];

    if (langKey === "zh") {
      // 如 "2加3等于几呢？" 或 "答对啦！2加3等于5"
      const mQ = text.match(/^(\d+)(加|减)(\d+)(等于几呢？)$/);
      if (mQ && map[mQ[1]] && map[mQ[2]] && map[mQ[3]] && map[mQ[4]]) {
        return [map[mQ[1]], map[mQ[2]], map[mQ[3]], map[mQ[4]]];
      }
      const mA = text.match(/^(答对啦！)(\d+)(加|减)(\d+)(等于)(\d+)$/);
      if (mA && map[mA[1]] && map[mA[2]] && map[mA[3]] && map[mA[4]] && map[mA[5]] && map[mA[6]]) {
        return [map[mA[1]], map[mA[2]], map[mA[3]], map[mA[4]], map[mA[5]], map[mA[6]]];
      }
    } else if (langKey === "en") {
      // 如 "What is 2 plus 3?" 或 "Great! 2 plus 3 equals 5"
      const mQ = text.match(/^(What is)\s+(\d+)\s+(plus|minus)\s+(\d+)\?$/);
      if (mQ && map[mQ[1]] && map[mQ[2]] && map[mQ[3]] && map[mQ[4]]) {
        return [map[mQ[1]], map[mQ[2]], map[mQ[3]], map[mQ[4]]];
      }
      const mA = text.match(/^(Great!)\s+(\d+)\s+(plus|minus)\s+(\d+)\s+(equals)\s+(\d+)$/);
      if (mA && map[mA[1]] && map[mA[2]] && map[mA[3]] && map[mA[4]] && map[mA[5]] && map[mA[6]]) {
        return [map[mA[1]], map[mA[2]], map[mA[3]], map[mA[4]], map[mA[5]], map[mA[6]]];
      }
    }
    return null;
  }

  async function speakSingle(text, lang, rate, pitch, token) {
    if (muted || !text || token !== speakToken) return;

    const langKey = lang.toLowerCase().startsWith("en") ? "en" : "zh";
    const urls = resolveNeuralUrls(text, langKey);
    const rates = SPEED_PRESETS[speedPreset] || SPEED_PRESETS.slow;

    if (urls && urls.length > 0) {
      let allPlayed = true;
      for (let i = 0; i < urls.length; i++) {
        if (muted || token !== speakToken) return;
        const ok = await playMp3Url(urls[i], rates.mp3Rate || 0.96, token);
        if (!ok) {
          allPlayed = false;
          break;
        }
        if (i < urls.length - 1 && token === speakToken && !muted) {
          await new Promise((r) => setTimeout(r, 70));
        }
      }
      if (allPlayed) return;
    }

    // 兜底：若极少数词条未命中 MP3，再退回系统语音
    await new Promise((resolve) => {
      if (muted || !("speechSynthesis" in window) || token !== speakToken) {
        resolve();
        return;
      }
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      utter.rate = rate;
      utter.pitch = pitch;
      utter.volume = 0.95;
      const voice = pickVoice(lang.split("-")[0]);
      if (voice) utter.voice = voice;
      utter.onend = () => resolve();
      utter.onerror = () => resolve();
      window.speechSynthesis.speak(utter);
    });
  }

  // 干净单语播报（不修改全局 langMode，调用瞬间自动掐断旧语音）
  async function speakSingleText(text, langKey = "zh") {
    if (muted || !text) return;
    stopAll();
    const currentToken = speakToken;
    const rates = SPEED_PRESETS[speedPreset] || SPEED_PRESETS.slow;
    if (langKey === "en") {
      await speakSingle(text, "en-US", rates.en, 1.06, currentToken);
    } else {
      await speakSingle(text, "zh-CN", rates.zh, 1.12, currentToken);
    }
  }

  async function speakBilingual(zhText, enText, effectName = null) {
    if (muted) return;
    stopAll();
    const currentToken = speakToken;

    // 同一毫秒并行预拉中英文 MP3，避免播完音效再开始下载
    const zhUrls = resolveNeuralUrls(zhText, "zh");
    const enUrls = resolveNeuralUrls(enText, "en");
    if (zhUrls) zhUrls.forEach((u) => loadAudioBuffer(u));
    if (enUrls) enUrls.forEach((u) => loadAudioBuffer(u));

    if (effectName) {
      playEffect(effectName);
      const waitMs = SHORT_EFFECTS.has(effectName) ? 100 : 340;
      await new Promise((r) => setTimeout(r, waitMs));
    }

    if (currentToken !== speakToken || muted) return;

    const rates = SPEED_PRESETS[speedPreset] || SPEED_PRESETS.slow;

    if (langMode === "zh") {
      await speakSingle(zhText, "zh-CN", rates.zh, 1.12, currentToken);
    } else if (langMode === "en") {
      await speakSingle(enText, "en-US", rates.en, 1.06, currentToken);
    } else {
      await speakSingle(zhText, "zh-CN", rates.zh, 1.12, currentToken);
      if (currentToken !== speakToken || muted) return;
      await new Promise((r) => setTimeout(r, rates.gapMs));
      if (currentToken !== speakToken || muted) return;
      await speakSingle(enText, "en-US", rates.en, 1.06, currentToken);
    }
  }

  if ("speechSynthesis" in window) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.getVoices();
    };
  }

  return {
    playTone,
    playGlide,
    playEffect,
    speakBilingual,
    speakSingleText,
    stopAll,
    setMuted,
    isMuted,
    setLangMode,
    getLangMode,
    setSpeedPreset,
    getSpeedPreset,
    preloadTexts,
  };
})();

// 圣诞星递 · 4 变奏《Jingle Bells》无缝配乐 + 三树专属生长音效 + 烟火声景引擎（纯 Web Audio API）
(() => {
 let ac = null, master = null, bgmGain = null, sfxGain = null
 let muted = true
 let activeNodes = []
 let currentStage = 'gentle', targetStage = 'gentle'
 let currentTree = -1, treeCue = 0, snowShattered = false
 let nextStepTime = 0, stepIndex = 0
 let nextFireworkTime = 0, lastAmbientTime = 0
 let bgmDucked = false

 const midiHz = n => 220 * 2 ** (n / 12)
 const rand = (a, b) => a + Math.random() * (b - a)

 function ensureCtx() {
  if (!ac) {
   ac = new (window.AudioContext || window.webkitAudioContext)()
   master = ac.createGain()
   master.gain.value = 0.85
   master.connect(ac.destination)

   bgmGain = ac.createGain()
   bgmGain.gain.value = 1.0
   bgmGain.connect(master)

   sfxGain = ac.createGain()
   sfxGain.gain.value = 1.0
   sfxGain.connect(master)
  }
  return ac
 }

 // 共享 2 秒白噪缓冲
 let sharedNoise = null
 function getNoiseBuf() {
  if (sharedNoise && sharedNoise.sampleRate === ac.sampleRate) return sharedNoise
  const len = ac.sampleRate * 2
  const buf = ac.createBuffer(1, len, ac.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
  return (sharedNoise = buf)
 }

 function track(src, gainParam, group = 'sfx') {
  const entry = { src, gain: gainParam, group }
  activeNodes.push(entry)
  src.onended = () => {
   const idx = activeNodes.indexOf(entry)
   if (idx >= 0) activeNodes.splice(idx, 1)
  }
  return entry
 }

 function stopGroup(group) {
  const now = ac ? ac.currentTime : 0
  for (let i = activeNodes.length - 1; i >= 0; i--) {
   const item = activeNodes[i]
   if (group !== 'all' && item.group !== group) continue
   try {
    if (item.gain && ac) {
     item.gain.cancelScheduledValues(now)
     item.gain.setTargetAtTime(0.0001, now, 0.05)
    }
    if (item.src) item.src.stop(now + 0.18)
   } catch {}
   activeNodes.splice(i, 1)
  }
 }

 function destFor(group) {
  return group === 'bgm' ? bgmGain : sfxGain
 }

 function playTone(freq, dur, vol, opts = {}) {
  if (muted || !ac) return
  const {
   type = 'sine',
   delay = 0,
   freqEnd = null,
   attack = 0.018,
   filterFreq = null,
   filterEnd = null,
   q = 1,
   group = 'bgm'
  } = opts
  const t = ac.currentTime + delay
  const o = ac.createOscillator(), g = ac.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (freqEnd) o.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(vol, t + Math.min(attack, dur * 0.4))
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)

  const out = destFor(group)
  if (filterFreq) {
   const flt = ac.createBiquadFilter()
   flt.type = 'lowpass'; flt.Q.value = q
   flt.frequency.setValueAtTime(filterFreq, t)
   if (filterEnd) flt.frequency.exponentialRampToValueAtTime(Math.max(60, filterEnd), t + dur)
   o.connect(flt).connect(g).connect(out)
  } else {
   o.connect(g).connect(out)
  }
  o.start(t); o.stop(t + dur + 0.03)
  track(o, g.gain, group)
 }

 function playPartialBell(freq, dur, vol, ratios, opts = {}) {
  if (muted || !ac) return
  const { delay = 0, attack = 0.006, group = 'tree', type = 'sine' } = opts
  ratios.forEach(([mul, amp, decayScale]) => {
   playTone(freq * mul, dur * decayScale, vol * amp, { type, delay, attack, group })
  })
 }

 function playNoise(dur, vol, opts = {}) {
  if (muted || !ac) return
  const {
   filterType = 'bandpass',
   freqStart = 800,
   freqEnd = null,
   q = 1.6,
   delay = 0,
   attack = 0.04,
   group = 'sfx'
  } = opts
  const t = ac.currentTime + delay
  const src = ac.createBufferSource()
  src.buffer = getNoiseBuf()
  src.loop = dur > 1.8
  const flt = ac.createBiquadFilter(), g = ac.createGain()
  flt.type = filterType; flt.Q.value = q
  flt.frequency.setValueAtTime(freqStart, t)
  if (freqEnd) flt.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(vol, t + Math.min(attack, dur * 0.35))
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(flt).connect(g).connect(destFor(group))
  src.start(t, Math.random() * 0.8); src.stop(t + dur + 0.03)
  track(src, g.gain, group)
 }

 // ==================== 兼容原有单次提示音 ====================
 function note(n, d = 0.9, v = 0.048) {
  playTone(midiHz(n), d, v, { type: 'sine', group: 'sfx' })
 }
 function chime() {
  for (const [i, n] of [15, 22, 27, 34].entries()) {
   playTone(midiHz(n), 1.35, 0.018, { type: 'triangle', delay: i * 0.04, group: 'sfx' })
  }
 }
 function wind(dur = 4.2, vol = 0.055) {
  playNoise(dur, vol, { filterType: 'bandpass', freqStart: 480, freqEnd: 820, q: 1.4, attack: 1.3, group: 'sfx' })
 }

 // ==================== 真实多层次烟火绽放声 ====================
 function playFireworkBurst(style, soft = false) {
  if (muted || !ac) return
  const scale = soft ? 0.40 : 0.95
  playNoise(0.30, 0.016 * scale, {
   filterType: 'bandpass', freqStart: 700, freqEnd: 2300, q: 3.2, attack: 0.05, group: 'fw'
  })
  const popDelay = 0.28
  const boomFreq = style === 0 ? 130 : style === 2 ? 170 : 150
  playTone(boomFreq, 0.34, 0.082 * scale, {
   type: 'sine', delay: popDelay, freqEnd: 38, attack: 0.006, group: 'fw'
  })
  playNoise(0.42, 0.072 * scale, {
   filterType: 'lowpass', freqStart: style === 2 ? 1350 : 920, freqEnd: 180, q: 0.9,
   delay: popDelay, attack: 0.008, group: 'fw'
  })
  const cracks = soft ? 5 : 9
  for (let i = 0; i < cracks; i++) {
   const d = popDelay + 0.09 + i * rand(0.05, 0.095)
   const fBase = style === 2 ? rand(4200, 7200) : style === 0 ? rand(2600, 5000) : rand(3200, 6000)
   playNoise(rand(0.045, 0.09), rand(0.018, 0.040) * scale, {
    filterType: 'bandpass', freqStart: fBase, freqEnd: fBase * 0.65, q: 3.5,
    delay: d, attack: 0.003, group: 'fw'
   })
  }
  const sparkNotes = [27, 31, 34]
  const pick = sparkNotes[Math.floor(Math.random() * sparkNotes.length)]
  playTone(midiHz(pick), 0.65, 0.009 * scale, { type: 'sine', delay: popDelay + 0.15, group: 'fw' })
 }

 // ==================== 三棵圣诞树专属生长音效（独立舞台，BGM 静默避让） ====================
 function triggerTreeGrowth(style, sec) {
  if (muted || !ac || sec < 0) return

  if (style === 0) {
   // 【极光巨树】宏大北欧自然奇观：流星破空 -> 冰湖次低音破冰 + 极光神柱圣咏 -> 拔地长风 -> 顶星爆发与烟火
   if (treeCue < 1 && sec >= 0.02) {
    treeCue = 1
    playTone(1320, 0.96, 0.032, { type: 'sine', freqEnd: 220, attack: 0.03, group: 'tree' })
    playNoise(0.95, 0.050, { filterType: 'bandpass', freqStart: 2400, freqEnd: 360, q: 2.0, attack: 0.06, group: 'tree' })
   }
   if (treeCue < 2 && sec >= 0.98) {
    treeCue = 2
    playTone(96, 1.35, 0.12, { type: 'sine', freqEnd: 34, attack: 0.006, group: 'tree' })
    playTone(145, 0.55, 0.055, { type: 'triangle', freqEnd: 52, attack: 0.008, group: 'tree' })
    playNoise(0.52, 0.072, { filterType: 'bandpass', freqStart: 1800, freqEnd: 4600, q: 1.5, attack: 0.005, group: 'tree' })
    playNoise(0.28, 0.062, { filterType: 'highpass', freqStart: 3800, freqEnd: 6500, q: 1.2, delay: 0.05, attack: 0.004, group: 'tree' })
    // C 大调极光神柱宽广铺底（C3-G3-C4-E4）
    for (const [n, det] of [[-9, 0], [-2, 0.6], [3, -0.5], [7, 0.8]]) {
     playTone(midiHz(n) + det, 3.4, 0.028, {
      type: 'sawtooth', delay: 0.08, attack: 0.85, filterFreq: 320, filterEnd: 1600, q: 1.2, group: 'tree'
     })
    }
   }
   if (treeCue < 3 && sec >= 1.65) {
    treeCue = 3
    playNoise(2.8, 0.042, { filterType: 'bandpass', freqStart: 280, freqEnd: 1080, q: 1.1, attack: 0.7, group: 'tree' })
    for (const [n, d] of [[3, 0], [10, 0.45], [15, 0.9], [19, 1.35], [27, 1.85]]) {
     playTone(midiHz(n), 2.3, 0.026, { type: 'triangle', delay: d, attack: 0.35, filterFreq: 1400, group: 'tree' })
    }
   }
   if (treeCue < 4 && sec >= 4.42) {
    treeCue = 4
    for (const [n, d] of [[3, 0], [15, 0.02], [22, 0.05], [27, 0.08], [31, 0.12], [34, 0.16]]) {
     playTone(midiHz(n), 2.5, 0.026, { type: 'triangle', delay: d, attack: 0.04, filterFreq: 2400, group: 'tree' })
    }
    playFireworkBurst(0, false)
   }
  } else if (style === 1) {
   // 【水晶霓裳】高定珠宝与白纱：轻柔丝绸拂风 + 暖润香槟竖琴旋舞 + 玻璃琴共鸣 + 八芒水晶钟
   if (treeCue < 1 && sec >= 0.02) {
    treeCue = 1
    playNoise(3.6, 0.022, { filterType: 'bandpass', freqStart: 1600, freqEnd: 4200, q: 3.4, attack: 0.4, group: 'tree' })
    const harp = [15, 19, 22, 26, 27, 29, 31, 34, 36, 38, 39, 43, 46, 51]
    harp.forEach((n, i) => {
     playPartialBell(midiHz(n - 12), 1.35, 0.025, [[1, 1, 1], [2, 0.32, 0.55], [3, 0.10, 0.3]], {
      delay: i * 0.25, attack: 0.008, group: 'tree', type: 'sine'
     })
    })
   }
   if (treeCue < 2 && sec >= 0.72) {
    treeCue = 2
    for (const [d, chord] of [[0.0, [15, 19, 22]], [1.15, [19, 22, 26]], [2.35, [22, 26, 27]]]) {
     for (const n of chord) {
      playTone(midiHz(n), 1.9, 0.017, { type: 'sine', delay: d, attack: 0.45, group: 'tree' })
      playTone(midiHz(n) * 2.003, 1.5, 0.006, { type: 'sine', delay: d + 0.08, attack: 0.5, group: 'tree' })
     }
    }
   }
   if (treeCue < 3 && sec >= 4.32) {
    treeCue = 3
    for (const [i, n] of [15, 22, 27, 31, 34, 39].entries()) {
     playPartialBell(midiHz(n), 2.2, 0.023, [[1, 1, 1], [2.76, 0.26, 0.45], [5.4, 0.07, 0.22]], {
      delay: i * 0.045, attack: 0.005, group: 'tree'
     })
    }
    playFireworkBurst(1, false)
   }
  } else {
   // 【极光冰殿】冷冽几何冰塔：高频冰风与风铃拍频 + 16 层清脆冰棱级联敲击 + 冰晶钟声
   if (treeCue < 1 && sec >= 0.02) {
    treeCue = 1
    playNoise(2.2, 0.030, { filterType: 'highpass', freqStart: 3200, freqEnd: 5800, q: 2.2, attack: 0.25, group: 'tree' })
    playPartialBell(midiHz(22), 2.4, 0.022, [[1, 1, 1], [2.41, 0.34, 0.65], [3.85, 0.15, 0.4]], {
     delay: 0, attack: 0.02, group: 'tree', type: 'triangle'
    })
    playPartialBell(midiHz(27) + 2.0, 2.4, 0.016, [[1, 1, 1], [2.41, 0.28, 0.6]], {
     delay: 0.08, attack: 0.04, group: 'tree', type: 'sine'
    })
   }
   if (treeCue < 2 && sec >= 0.42) {
    treeCue = 2
    const shards = [22, 27, 26, 31, 29, 34, 31, 36, 34, 39, 41, 43]
    shards.forEach((n, i) => {
     playPartialBell(midiHz(n), 0.50, 0.025, [[1, 0.9, 1], [2.0, 0.44, 0.7], [3.92, 0.26, 0.38]], {
      delay: i * 0.165, attack: 0.002, group: 'tree', type: 'sine'
     })
    })
   }
   if (treeCue < 3 && sec >= 2.48) {
    treeCue = 3
    for (const [i, n] of [22, 27, 31, 34, 39, 43].entries()) {
     playPartialBell(midiHz(n), 2.0, 0.023, [[1, 1, 1], [2.41, 0.30, 0.55], [4.1, 0.13, 0.28]], {
      delay: i * 0.038, attack: 0.003, group: 'tree'
     })
    }
    playFireworkBurst(2, false)
   }
  }
 }

 // ==================== 4 个统一 C 大调《Jingle Bells》大阶段变奏 ====================
 // 统一调性（C 大调：C4=3, D4=5, E4=7, F4=8, G4=10, A4=12, B4=14, C5=15, D5=17, E5=19, F5=20, G5=22）
 // 阶段切换不强行打断旋律，等当前 4 拍小节自然衔接，杜绝割裂感
 const JB_CHORUS = [
  19, 19, 19, null,  19, 19, 19, null,  19, 22, 15, 17,  19, null, null, null,
  20, 20, 20, 20,    20, 19, 19, 19,    19, 17, 17, 19,  17, null, 22, null,
  19, 19, 19, null,  19, 19, 19, null,  19, 22, 15, 17,  19, null, null, null,
  20, 20, 20, 20,    20, 19, 19, 19,    22, 22, 20, 17,  15, null, null, null
 ]
 const JB_BASS = [
  -9, -9, -9, -9,   -4, -9, -7, -2,
  -9, -9, -9, -9,   -4, -9, -2, -9
 ]

 const STAGES = {
  // 1. 温柔期待版（首页 / 制作 / 收信 / 工坊 / 礼盒静候）：轻柔水晶八音盒
  gentle: {
   interval: 0.42, vol: 0.030, bassVol: 0.034, style: 'musicbox'
  },
  // 2. 欢乐启程版（驯鹿启程 / 星球旅行）：明快跃动 + 轻脆雪橇摇铃
  joyful: {
   interval: 0.28, vol: 0.033, bassVol: 0.044, style: 'joyful', jingle: true
  },
  // 3. 梦境旅途版（月光海 / 极光雪山 / 抵达暴雪）：空灵梦幻竖琴铺底 + 柔和风海呼吸
  dreamy: {
   interval: 0.46, vol: 0.026, bassVol: 0.038, style: 'dreamy'
  },
  // 4. 温柔尾声版（奇观盛开后烟火期 / 读信页）：舒缓深情深夜柔音八音盒
  warm: {
   interval: 0.54, vol: 0.025, bassVol: 0.032, style: 'lullaby'
  }
 }

 function resolveStage(st) {
  if (st.mode === 'letter' || st.mode === 'reveal') return 'warm'
  if (st.mode === 'play') {
   if (st.scene === 'fly' || st.scene === 'earth') return 'joyful'
   if (st.scene === 'coast' || st.scene === 'alpine' || st.scene === 'snow') return 'dreamy'
  }
  return 'gentle'
 }

 function playStageNote(freq, cfg) {
  const dur = cfg.interval * 2.2
  if (cfg.style === 'musicbox') {
   playPartialBell(freq, dur * 1.15, cfg.vol, [[1, 1, 1], [2, 0.24, 0.5], [4, 0.06, 0.25]], { attack: 0.008, group: 'bgm' })
  } else if (cfg.style === 'joyful') {
   playTone(freq, cfg.interval * 1.6, cfg.vol, { type: 'triangle', attack: 0.008, filterFreq: 2800, group: 'bgm' })
   playTone(freq * 2, cfg.interval * 0.9, cfg.vol * 0.20, { type: 'sine', attack: 0.006, group: 'bgm' })
  } else if (cfg.style === 'dreamy') {
   playTone(freq, cfg.interval * 2.8, cfg.vol, { type: 'sine', attack: 0.14, group: 'bgm' })
   playTone(freq * 1.5, cfg.interval * 2.4, cfg.vol * 0.22, { type: 'triangle', delay: 0.06, attack: 0.22, filterFreq: 1300, group: 'bgm' })
  } else {
   // lullaby：温柔深情尾声
   playTone(freq, cfg.interval * 2.7, cfg.vol, { type: 'sine', attack: 0.04, group: 'bgm' })
   playTone(freq * 0.5, cfg.interval * 2.3, cfg.vol * 0.30, { type: 'triangle', attack: 0.06, filterFreq: 850, group: 'bgm' })
  }
 }

 function tickMusic(st) {
  const now = ac.currentTime
  if (now < nextStepTime) return

  // 只在小节边界（每 4 拍）自然切换变奏风格，旋律连贯不断裂
  if (targetStage !== currentStage && stepIndex % 4 === 0) {
   currentStage = targetStage
  }
  const cfg = STAGES[currentStage] || STAGES.gentle
  nextStepTime = now + cfg.interval

  // 圣诞树生长期间 BGM 避让，不调度背景音符
  if (bgmDucked) return

  const mNote = JB_CHORUS[stepIndex % JB_CHORUS.length]
  if (mNote !== null) playStageNote(midiHz(mNote), cfg)

  if (stepIndex % 4 === 0) {
   const bNote = JB_BASS[Math.floor(stepIndex / 4) % JB_BASS.length]
   playTone(midiHz(bNote), cfg.interval * 4.2, cfg.bassVol, {
    type: cfg.style === 'dreamy' ? 'triangle' : 'sine',
    attack: cfg.style === 'dreamy' ? 0.28 : 0.04,
    filterFreq: cfg.style === 'dreamy' ? 680 : null,
    group: 'bgm'
   })
   if (cfg.style === 'joyful') {
    playTone(midiHz(bNote + 7), cfg.interval * 2.0, cfg.bassVol * 0.42, {
     type: 'sine', delay: cfg.interval * 0.5, attack: 0.02, group: 'bgm'
    })
   }
  }

  if (cfg.jingle && stepIndex % 2 === 1) {
   playNoise(0.05, 0.013, { filterType: 'highpass', freqStart: 5400, freqEnd: 7600, q: 2.6, attack: 0.003, group: 'bgm' })
  }

  // 梦境旅途柔和自然环境呼吸（海浪 / 微风 / 雪声）
  if (currentStage === 'dreamy' && now - lastAmbientTime > 3.2) {
   lastAmbientTime = now
   if (st.scene === 'coast') {
    playNoise(3.6, 0.028, { filterType: 'lowpass', freqStart: 220, freqEnd: 500, q: 0.9, attack: 1.3, group: 'amb' })
   } else if (st.scene === 'alpine') {
    playNoise(3.4, 0.024, { filterType: 'bandpass', freqStart: 420, freqEnd: 1050, q: 1.8, attack: 1.1, group: 'amb' })
   } else if (st.scene === 'snow') {
    playNoise(3.0, 0.040, { filterType: 'bandpass', freqStart: 620, freqEnd: 1650, q: 1.5, attack: 0.8, group: 'amb' })
   }
  }

  stepIndex = (stepIndex + 1) % JB_CHORUS.length
 }

 function setBgmDuck(ducked) {
  if (bgmDucked === ducked || !ac || !bgmGain) return
  bgmDucked = ducked
  const now = ac.currentTime
  bgmGain.gain.cancelScheduledValues(now)
  if (ducked) {
   // 0.35 秒丝滑淡出，把舞台彻底让给圣诞树生长音效
   bgmGain.gain.setTargetAtTime(0.0001, now, 0.18)
  } else {
   // 树盛开后用 1.2 秒温柔慢起，自然迎回尾声变奏
   bgmGain.gain.setTargetAtTime(1.0, now, 0.55)
   nextStepTime = now + 0.15
  }
 }

 function update(st) {
  if (muted || !ac) return
  const now = ac.currentTime
  targetStage = resolveStage(st)

  if (st.scene !== 'snow') snowShattered = false
  if (st.mode !== 'reveal' && st.mode !== 'letter') stopGroup('fw')

  // 圣诞树生长期间（拆盒起至顶星落定后约 0.8 秒）BGM 主动静默避让，绝不相互干扰
  const growEnd = st.activeTree === 2 ? 3.4 : 5.2
  const treeGrowing = st.mode === 'reveal' && st.isTree && st.treeSec < growEnd
  setBgmDuck(treeGrowing)

  // 抵达冰晶雪花碎散现出 3D 礼盒瞬间
  if (st.mode === 'play' && st.scene === 'snow' && !snowShattered && st.snowElapsed >= 3.42) {
   snowShattered = true
   playNoise(0.55, 0.055, { filterType: 'highpass', freqStart: 3200, freqEnd: 6800, q: 1.8, attack: 0.005, group: 'sfx' })
   for (const [i, n] of [15, 22, 27, 34, 39].entries()) {
    playPartialBell(midiHz(n), 1.5, 0.020, [[1, 1, 1], [2.4, 0.24, 0.45]], { delay: i * 0.04, group: 'sfx' })
   }
  }

  // 三棵圣诞树专属生长音效
  if (st.mode === 'reveal' && st.isTree) {
   if (currentTree !== st.activeTree) {
    currentTree = st.activeTree
    treeCue = 0
   }
   triggerTreeGrowth(st.activeTree, st.treeSec)
  }

  // 周期性烟火绽放声
  if (st.fireworksActive) {
   if (nextFireworkTime === 0) nextFireworkTime = now + 0.65
   if (now >= nextFireworkTime) {
    const fwStyle = st.isTree ? st.activeTree : 1
    playFireworkBurst(fwStyle, st.mode === 'letter')
    nextFireworkTime = now + (st.mode === 'letter' ? rand(2.6, 4.0) : rand(1.4, 2.4))
   }
  } else {
   nextFireworkTime = 0
  }

  tickMusic(st)
 }

 function resetTree() {
  stopGroup('tree')
  stopGroup('fw')
  treeCue = 0
  nextFireworkTime = 0
  currentTree = -1
 }

 function setEnabled(on) {
  muted = !on
  if (on) {
   ensureCtx()
   ac.resume()
   bgmDucked = false
   bgmGain.gain.setValueAtTime(1.0, ac.currentTime)
   nextStepTime = ac.currentTime + 0.05
   note(19, 0.8, 0.040)
  } else {
   stopGroup('all')
   ac?.suspend()
  }
 }

 window.StarAudio = {
  setEnabled,
  isMuted: () => muted,
  note,
  chime,
  wind,
  update,
  resetTree,
  playFireworkBurst,
  _debug: () => ({ currentStage, targetStage, bgmDucked, currentTree, treeCue, activeCount: activeNodes.length, muted })
 }
})()

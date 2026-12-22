// 三款圣诞树奇观（极光巨树 / 水晶霓裳 / 极光冰殿）与抵达冰晶雪花转场模块
(() => {
 const { sin, cos, PI, abs, min, max, sqrt, exp, hypot } = Math
 const tau = PI * 2
 const clamp = x => min(1, max(0, x))
 const ease = x => { const u = clamp(x); return u * u * (3 - 2 * u) }
 const easeOut = x => { const u = clamp(x); return 1 - (1 - u) ** 3 }
 const easeBack = x => { const u = clamp(x); const c = 1.45; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2 }

 // 指针视差（极光巨树与水晶霓裳轻度跟随视角呼吸）
 let mouseX = 0, mouseY = 0, smoothX = 0, smoothY = 0
 window.addEventListener('pointermove', e => {
  if (!innerWidth || !innerHeight) return
  mouseX = (e.clientX / innerWidth - .5) * 2
  mouseY = (e.clientY / innerHeight - .5) * 2
 }, { passive: true })

 // 离屏临时合成画布（只扩不缩，避免生长期间每帧重建 GPU 纹理导致手机卡顿）
 const tmp = document.createElement('canvas'), tg = tmp.getContext('2d')
 function ensureTmp(w, h) {
  const rw = Math.max(1, Math.ceil(w)), rh = Math.max(1, Math.ceil(h))
  if (tmp.width < rw || tmp.height < rh) {
   tmp.width = Math.max(tmp.width, rw)
   tmp.height = Math.max(tmp.height, rh)
  }
  tg.setTransform(1, 0, 0, 1, 0, 0)
  tg.globalCompositeOperation = 'source-over'
  tg.globalAlpha = 1
  tg.clearRect(0, 0, rw + 4, rh + 4)
 }

 // 共享光晕精灵表
 const palette = [
  '#fff8df', // 0 暖白金
  '#ffc857', // 1 香槟金
  '#6af2ff', // 2 冰晶青
  '#36e8b8', // 3 极光翡翠
  '#c488ff', // 4 棱镜紫罗兰
  '#ffffff', // 5 冰霜纯白
  '#4c88ff'  // 6 极光蔚蓝
 ]
 const glowSprites = palette.map(hex => {
  const b = document.createElement('canvas'); b.width = b.height = 64
  const g = b.getContext('2d'), f = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  f.addColorStop(0, '#ffffff')
  f.addColorStop(.16, hex + 'ff')
  f.addColorStop(.38, hex + '88')
  f.addColorStop(.70, hex + '1f')
  f.addColorStop(1, hex + '00')
  g.fillStyle = f; g.fillRect(0, 0, 64, 64); return b
 })

 // 全羽化极光羽片（横向与纵向双向羽化，杜绝任何几何硬边）
 const makePlume = stops => {
  const p = document.createElement('canvas'), g = p.getContext('2d')
  p.width = 128; p.height = 256
  const v = g.createLinearGradient(0, 0, 0, 256)
  stops.forEach(([a, c]) => v.addColorStop(a, c))
  g.fillStyle = v; g.fillRect(0, 0, 128, 256)
  g.globalCompositeOperation = 'destination-in'
  const hz = g.createLinearGradient(0, 0, 128, 0)
  hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(.5, 'rgba(0,0,0,1)'); hz.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = hz; g.fillRect(0, 0, 128, 256)
  return p
 }
 const auroraSideA = makePlume([[0, 'rgba(0,0,0,0)'], [.3, '#58e8c8'], [.7, '#2c94d8'], [1, 'rgba(0,0,0,0)']])
 const auroraSideB = makePlume([[0, 'rgba(0,0,0,0)'], [.3, '#8e7cff'], [.7, '#3eb4e8'], [1, 'rgba(0,0,0,0)']])
 const palacePlumes = [
  makePlume([[0, 'rgba(0,0,0,0)'], [.28, '#8af6e2'], [.70, '#48c6ff'], [.88, '#22f0c4'], [1, 'rgba(0,0,0,0)']]),
  makePlume([[0, 'rgba(0,0,0,0)'], [.28, '#e396ff'], [.70, '#ad78ff'], [.88, '#5e92ff'], [1, 'rgba(0,0,0,0)']])
 ]

 // 确定性随机种子（保证画面稳定无逐帧闪烁）
 let seed = 8817
 const rnd = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296)
 const makeSeeds = n => Array.from({ length: n }, () => [rnd(), rnd(), rnd(), rnd()])
 const pts = makeSeeds(520)
 const bursts = makeSeeds(125)
 const bokeh = makeSeeds(16)
 const blizzard = makeSeeds(620)
 const iceCurtain = makeSeeds(2200)
 const crystalPetals = []
 for (let tier = 0; tier < 16; tier++) {
  const h = .06 + (tier / 15) ** .94 * .90
  const petals = 6 + (tier % 2) * 6
  const r = .055 + .39 * (h ** .88)
  for (let i = 0; i < petals; i++) crystalPetals.push([i / petals * tau + tier * .26, r, h, tier % 3 === 0 ? 4 : 2, rnd()])
 }

 function dot(ctx, x, y, r, c = 0, a = 1) {
  if (a <= .004 || r <= .1) return
  ctx.globalAlpha = min(1, a)
  ctx.drawImage(glowSprites[c], x - r, y - r, r * 2, r * 2)
 }

 function starJewel(ctx, x, y, r, cCore, cArm, a = 1, rot = 0) {
  if (a <= .01 || r <= .2) return
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalCompositeOperation = 'lighter'
  dot(ctx, 0, 0, r * 1.85, cArm, .28 * a)
  dot(ctx, 0, 0, r * .65, cCore, .52 * a)
  const ray = (ang, len, w, hex, op) => {
   ctx.save(); ctx.rotate(ang)
   const rg = ctx.createLinearGradient(0, -len, 0, len)
   rg.addColorStop(0, 'rgba(255,255,255,0)')
   rg.addColorStop(.5, hex)
   rg.addColorStop(1, 'rgba(255,255,255,0)')
   ctx.fillStyle = rg; ctx.globalAlpha = op * a
   ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(w, 0); ctx.lineTo(0, len); ctx.lineTo(-w, 0); ctx.closePath(); ctx.fill()
   ctx.restore()
  }
  ray(0, r * 1.65, r * .085, palette[cCore], .98)
  ray(PI / 2, r * 1.38, r * .075, palette[cCore], .94)
  ray(PI / 4, r * .78, r * .052, palette[cArm], .85)
  ray(-PI / 4, r * .78, r * .052, palette[cArm], .85)
  ctx.restore()
  dot(ctx, x, y, r * .20, 5, .96 * a)
 }

 // 素材预处理：去黑底转 alpha + 边缘羽化
 const assets = { aurora: null, crystal: null }
 const aspects = { aurora: .69, crystal: .80 }
 let preloaded = false

 function alphaFromBlack(img, low, high) {
  const w = img.naturalWidth, h = img.naturalHeight
  const off = document.createElement('canvas'); off.width = w; off.height = h
  const g = off.getContext('2d'); g.drawImage(img, 0, 0)
  const id = g.getImageData(0, 0, w, h), d = id.data
  for (let i = 0; i < d.length; i += 4) {
   const r = d[i], gr = d[i + 1], b = d[i + 2], lum = max(r, gr, b)
   const t = clamp((lum - low) / (high - low)), a = t * t * (3 - 2 * t)
   d[i + 3] = Math.round(a * 255)
   if (a > .02 && a < .95) {
    const boost = min(2.2, 1 / max(.38, a))
    d[i] = min(255, Math.round(r * boost))
    d[i + 1] = min(255, Math.round(gr * boost))
    d[i + 2] = min(255, Math.round(b * boost))
   }
  }
  g.putImageData(id, 0, 0)
  return off
 }

 function preload() {
  if (preloaded || !window.TREE_ASSETS) return
  preloaded = true
  const loadOne = (key, src) => {
   if (!src) return
   const img = new Image()
   img.onload = () => {
    const w = img.naturalWidth, h = img.naturalHeight
    aspects[key] = w / h
    if (key === 'crystal') {
     const clean = alphaFromBlack(img, 14, 92)
     const g = clean.getContext('2d')
     g.globalCompositeOperation = 'destination-in'
     const gx = g.createLinearGradient(0, 0, w, 0)
     gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(.06, 'rgba(0,0,0,1)')
     gx.addColorStop(.94, 'rgba(0,0,0,1)'); gx.addColorStop(1, 'rgba(0,0,0,0)')
     g.fillStyle = gx; g.fillRect(0, 0, w, h)
     assets.crystal = clean
    } else {
     const off = document.createElement('canvas'); off.width = w; off.height = h
     const g = off.getContext('2d'); g.drawImage(img, 0, 0)
     g.globalCompositeOperation = 'destination-in'
     const gx = g.createLinearGradient(0, 0, w, 0)
     gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(.28, 'rgba(0,0,0,1)')
     gx.addColorStop(.72, 'rgba(0,0,0,1)'); gx.addColorStop(1, 'rgba(0,0,0,0)')
     g.fillStyle = gx; g.fillRect(0, 0, w, h)
     const gy = g.createLinearGradient(0, 0, 0, h)
     gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(.14, 'rgba(0,0,0,1)')
     gy.addColorStop(.97, 'rgba(0,0,0,1)'); gy.addColorStop(1, 'rgba(0,0,0,0)')
     g.fillStyle = gy; g.fillRect(0, 0, w, h)
     assets.aurora = off
    }
   }
   img.src = src
  }
  loadOne('aurora', window.TREE_ASSETS.aurora)
  loadOne('crystal', window.TREE_ASSETS.crystal)
 }

 function drawFireworks(ctx, t, cx, W, H, T, c1, c2, isLetter) {
  if (t <= 0) return
  const portrait = H > W, mob = W < 800
  const span = isLetter ? W * .20 : portrait ? W * .34 : W * .30
  const spots = isLetter ? [[-.82, -.24], [.78, -.20], [-.55, -.36], [.62, -.34]] : portrait ? [[-.92, -.26], [.92, -.22], [-.62, -.35], [.68, -.32]] : [[-1.02, -.25], [1.02, -.20], [-.78, -.37], [.82, -.34]]
  const bStep = mob ? 2 : 1, segs = mob ? 4 : 7
  ctx.save(); ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < spots.length; i++) {
   const age = (t + 5.4 - i * .92) % 3.8
   if (age < .4 || age > 3.0) continue
   const bAge = age - .4, fade = (1 - bAge / 2.6) ** 1.38
   const x = cx + span * spots[i][0], y = H * (portrait ? .46 : .50) + H * spots[i][1]
   const radius = min(W, H) * (.17 + (i % 2) * .04) * (isLetter ? .82 : portrait ? 1.1 : 1)
   if (bAge < .24) starJewel(ctx, x, y, 18 * (1 - bAge / .24), 0, c1, 1 - bAge / .24)
   for (let bi = 0; bi < bursts.length; bi += bStep) {
    const [a, b, c, d] = bursts[bi]
    const ang = a * tau, spd = .55 + .45 * sqrt(b), col = d > .72 ? 5 : (i % 2 ? c2 : c1)
    for (let seg = 0; seg < segs; seg++) {
     const past = max(0, bAge - seg * (mob ? .07 : .05)), rr = radius * spd * (1 - exp(-past * 2.8))
     dot(ctx, x + rr * cos(ang), y + rr * sin(ang) + past * past * radius * .38, (1.8 + d * 2.0) * (1 - seg * .14), col, (1 - seg / segs) * fade * (.68 + .32 * sin(T * 9 + c * 40)))
    }
   }
  }
  ctx.restore()
 }

 function drawBokeh(ctx, W, H, T, colA, colB, alpha = 1) {
  if (alpha <= 0) return
  ctx.save(); ctx.globalCompositeOperation = 'lighter'
  for (const [a, b, c, d] of bokeh) {
   const x = ((a * W - T * (9 + c * 15) + sin(T * .4 + d * 20) * 20) % W + W) % W
   const y = ((b * H + T * (8 + d * 14)) % H + H) % H
   dot(ctx, x, y, (16 + c * c * 30) * min(1.2, W / 1000), d > .5 ? colA : colB, (.024 + .038 * c) * (.65 + .35 * sin(T + d * 18)) * alpha)
  }
  ctx.restore()
 }

 // ==================== 树 1：极光巨树破冰生长 ====================
 function renderAurora(ctx, sec, opts) {
  const { W, H, T, cx, isLetter, reducedMotion } = opts
  const settled = isLetter || reducedMotion
  const t = settled ? 10 : max(0, sec)
  const dropP = settled ? 1 : clamp(t / 1.05)
  const rippleP = settled ? 1 : clamp((t - 1.0) / 1.25)
  const growP = settled ? 1 : ease(clamp((t - 1.45) / 3.15))
  const starP = settled ? 1 : easeBack(clamp((t - 4.45) / .75))

  // 1. 极地夜空
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#030c1c')
  bg.addColorStop(.52, growP > .1 ? '#072034' : '#041322')
  bg.addColorStop(.84, '#0a283c')
  bg.addColorStop(1, '#03101d')
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H)

  // 繁星与两侧翻涌极光
  const mob = W < 800
  ctx.save(); ctx.globalCompositeOperation = 'lighter'
  const starN = mob ? 95 : 200
  for (let i = 0; i < starN; i++) {
   const [a, b, c, d] = pts[i]
   if (b > .85) continue
   dot(ctx, a * W, b * H, .7 + c * c * 2.2, d > .8 ? 0 : 5, .16 + .46 * (.5 + .5 * sin(T * 1.5 + d * 50)))
  }
  if (growP > .05) {
   const pN = mob ? 14 : 26
   for (const side of [-1, 1]) {
    for (let i = 0; i < pN; i++) {
     const u = i / (pN - 1), x = cx + side * (W * .16 + u * W * .42)
     const y = H * (.22 + .36 * (1 - u * .72) + .05 * sin(u * 4.5 + T * .35 * side))
     const w = W * .14, h = H * (.34 + .10 * sin(u * 6 - T * .4)) * growP
     ctx.globalAlpha = (.08 + .06 * sin(PI * u)) * growP
     ctx.drawImage(i % 2 ? auroraSideA : auroraSideB, x - w * .5, y - h * .4, w, h)
    }
   }
  }
  ctx.restore()

  // 极地雪丘与冰湖（竖屏适配上下留白）
  const portrait = H > W
  const lakeY = H * (portrait ? .775 : isLetter ? .86 : .875)
  ctx.save(); ctx.globalCompositeOperation = 'source-over'
  for (const side of [-1, 1]) {
   const mg = ctx.createLinearGradient(0, lakeY - H * .048, 0, lakeY)
   mg.addColorStop(0, 'rgba(170,210,235,.65)'); mg.addColorStop(1, 'rgba(36,72,98,.92)')
   ctx.fillStyle = mg; ctx.beginPath(); ctx.moveTo(side < 0 ? 0 : W, lakeY)
   for (let i = 0; i <= 14; i++) {
    const f = i / 14, x = side < 0 ? (f * W * .40) : (W - f * W * .40)
    ctx.lineTo(x, lakeY - (1 - f) * H * .046 * (.55 + .45 * sin(f * 11 + side * 2)))
   }
   ctx.lineTo(side < 0 ? W * .40 : W * .60, lakeY); ctx.closePath(); ctx.fill()
  }
  const iceG = ctx.createLinearGradient(0, lakeY, 0, H)
  iceG.addColorStop(0, '#3e708c'); iceG.addColorStop(.22, '#1d4a66'); iceG.addColorStop(1, '#071b2d')
  ctx.fillStyle = iceG; ctx.fillRect(0, lakeY, W, H - lakeY); ctx.restore()

  // 阶段 1：翡翠流星坠湖
  if (dropP < 1) {
   const sy = -30 + ease(dropP) * (lakeY + 30)
   ctx.save(); ctx.globalCompositeOperation = 'lighter'
   for (let k = 1; k <= 16; k++) {
    const q = max(0, dropP - k * .025), ty = -30 + ease(q) * (lakeY + 30)
    dot(ctx, cx, ty, 2.2 + (1 - k / 17) * 5.5, k < 5 ? 5 : 3, (1 - k / 17) * .92)
   }
   starJewel(ctx, cx, sy, 24, 5, 3, 1)
   ctx.restore()
  }

  // 阶段 2：破冰双层冲击波 + 双层全羽化极光神柱
  if (!settled && rippleP > 0 && rippleP < 1) {
   ctx.save(); ctx.globalCompositeOperation = 'lighter'
   const r1 = easeOut(rippleP) * W * .44, r2 = easeOut(clamp((rippleP - .18) / .82)) * W * .30
   for (let i = 0; i < 90; i++) {
    const ang = i / 90 * tau
    dot(ctx, cx + cos(ang) * r1, lakeY + sin(ang) * r1 * .14, 2.8, 3, (1 - rippleP) * .92)
    if (r2 > 4) dot(ctx, cx + cos(ang) * r2, lakeY + sin(ang) * r2 * .14, 2.2, 5, (1 - rippleP) * .72)
   }
   const beamH = easeOut(clamp(rippleP * 1.25)) * H * .78
   const topY = lakeY - beamH, bw = W * (.09 - .025 * rippleP)
   ctx.globalAlpha = .72 * (1 - rippleP * .62)
   ctx.drawImage(auroraSideA, cx - bw, topY - beamH * .08, bw * 2, beamH * 1.12)
   ctx.globalAlpha = .55 * (1 - rippleP * .55)
   ctx.drawImage(auroraSideA, cx - bw * .45, topY - beamH * .04, bw * .9, beamH * 1.06)
   dot(ctx, cx, lakeY, W * .07 * (1 - rippleP * .3), 3, .52 * (1 - rippleP * .65))
   starJewel(ctx, cx, topY + beamH * .10, 24 * (1 - rippleP * .5), 5, 3, 1 - rippleP * .6)
   ctx.restore()
  }

  // 阶段 3：极光巨树破冰拔高 + 水波倒影（竖屏按宽约束防裁切与遮挡标题）
  const img = assets.aurora
  const fullH = portrait ? min(H * .68, (W * 1.12) / aspects.aurora) : H * (isLetter ? .88 : 1.00)
  const fullW = fullH * aspects.aurora
  const splitV = .88
  const dxBase = cx - fullW * .5 + smoothX * (isLetter || portrait ? 6 : 10)
  const dyBase = lakeY - fullH * splitV + smoothY * (isLetter || portrait ? 4 : 6)

  if (img && growP > .01) {
   const pad = 24, sw = img.width, sh = img.height
   const curScaleY = .22 + .78 * growP, curScaleX = .58 + .42 * easeOut(growP)
   const dw = fullW * curScaleX, dh = fullH
   const dx = cx - dw * .5 + smoothX * (isLetter ? 6 : 10)
   const tw = Math.ceil(dw + pad * 2), th = Math.ceil(dh + pad * 2)
   ensureTmp(tw, th)

   const skySrcH = Math.floor(sh * splitV), skyDstH = Math.floor(dh * splitV)
   const bands = mob ? 38 : 96
   let minCurY = skyDstH
   for (let b = 0; b < bands; b++) {
    const fromBottom = 1 - (b + .5) / bands
    const bandGrow = easeOut(clamp((growP * 1.22 - fromBottom) / .32))
    if (bandGrow <= .004) continue
    const sy0 = Math.floor(b * skySrcH / bands), sy1 = Math.floor((b + 1) * skySrcH / bands)
    const targetY0 = Math.floor(b * skyDstH / bands), targetY1 = Math.floor((b + 1) * skyDstH / bands)
    const curY0 = Math.floor(skyDstH - (skyDstH - targetY0) * curScaleY)
    const curY1 = Math.floor(skyDstH - (skyDstH - targetY1) * curScaleY)
    if (curY1 <= curY0 || sy1 <= sy0) continue
    if (curY0 < minCurY) minCurY = curY0
    const wExpand = .52 + .48 * bandGrow
    const curW = dw * wExpand, curX = pad + (dw - curW) * .5 + sin(T * 1.6 + b * .18) * 1.8
    tg.drawImage(img, 0, sy0, sw, sy1 - sy0, curX, pad + curY0, curW, curY1 - curY0)
   }
   // 精确锁死在当前树顶 minCurY 处的超柔极光羽化前沿
   if (growP < .99 && minCurY < skyDstH) {
    const grownH = skyDstH - minCurY
    const feather = min(grownH * .72, skyDstH * .26)
    tg.globalCompositeOperation = 'destination-in'
    const mg = tg.createLinearGradient(0, pad + minCurY, 0, pad + minCurY + feather)
    mg.addColorStop(0, 'rgba(0,0,0,0)'); mg.addColorStop(.55, 'rgba(0,0,0,.68)'); mg.addColorStop(1, 'rgba(0,0,0,1)')
    tg.fillStyle = mg; tg.fillRect(0, 0, tw, pad + skyDstH)
    tg.globalCompositeOperation = 'source-over'
   }
   // 冰湖极光水波倒影
   const rows = mob ? 18 : 40, lakeSrcH = sh - skySrcH, lakeDstH = Math.floor(dh) - skyDstH
   tg.globalAlpha = ease(growP * 1.4)
   for (let j = 0; j < rows; j++) {
    const f = j / rows, rip = (sin(T * 3.4 - f * 26) * 4.5 + cos(T * 2.1 + f * 42) * 2.0) * f
    const sy0 = skySrcH + Math.floor(j * lakeSrcH / rows), sy1 = skySrcH + Math.floor((j + 1) * lakeSrcH / rows)
    const dy0 = skyDstH + Math.floor(j * lakeDstH / rows), dy1 = skyDstH + Math.floor((j + 1) * lakeDstH / rows)
    if (dy1 <= dy0 || sy1 <= sy0) continue
    tg.drawImage(img, 0, sy0, sw, sy1 - sy0, pad + rip, pad + dy0, dw, dy1 - dy0)
   }
   ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = min(1, .88 + .14 * sin(T * 1.6))
   ctx.drawImage(tmp, 0, 0, tw, th, dx - pad, dyBase - pad, tw, th)
   ctx.restore()

   // 紧贴树顶 minCurY 升腾的全羽化极光光雾与星尘流
   if (growP < .98 && minCurY < skyDstH) {
    const tipY = dyBase + minCurY
    const spireH = H * (.18 + .12 * (1 - growP))
    const spW = dw * (.34 - .16 * growP)
    ctx.save(); ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = .46 * (1 - growP * .45)
    ctx.drawImage(auroraSideA, cx - spW, tipY - spireH * .85, spW * 2, spireH * 1.35)
    ctx.globalAlpha = .34 * (1 - growP * .45)
    ctx.drawImage(auroraSideB, cx - spW * .55 + sin(T * 2) * 6, tipY - spireH, spW * 1.1, spireH * 1.4)
    for (let i = 0; i < 56; i++) {
     const [a, b, c, d] = pts[i]
     const liftF = (b + T * (.55 + .35 * c)) % 1
     const spread = (a - .5) * dw * (.44 * (1 - liftF * .72)) * (1 - growP * .35)
     const px = cx + spread + sin(T * 2.4 + d * 20) * 8
     const py = tipY + spireH * .35 - liftF * spireH * 1.35
     dot(ctx, px, py, 1.4 + c * 3.2, d > .65 ? 5 : 3, sin(liftF * PI) * (1 - growP * .45) * .78)
    }
    ctx.restore()
   }
  }

  // 阶段 4：树顶圣星 + 极地细雪 + 极光冷焰火
  const starX = dxBase + fullW * .492, starY = dyBase + fullH * .128
  if (starP > 0) {
   starJewel(ctx, starX, starY, fullH * (isLetter ? .058 : .062) * starP * (.93 + .08 * sin(T * 2.4)), 0, 3, clamp(starP))
   if (!settled) {
    const blast = clamp((t - 4.45) / 1.1)
    if (blast > 0 && blast < 1) {
     ctx.save(); ctx.globalCompositeOperation = 'lighter'
     const rr = easeOut(blast) * min(W, H) * .48
     for (let i = 0; i < 64; i++) { const ang = i / 64 * tau; dot(ctx, starX + cos(ang) * rr, starY + sin(ang) * rr, 2.4, 3, (1 - blast) * .88) }
     ctx.restore()
    }
   }
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'
  const snowN = mob ? 80 : 180
  for (let i = 0; i < snowN; i++) {
   const [a, b, c, d] = pts[i]
   dot(ctx, ((a * W - T * (14 + c * 24) + sin(T * .8 + d * 30) * 18) % W + W) % W, ((b * H + T * (22 + c * 46)) % H + H) % H, .9 + c * c * 3.0, d > .82 ? 3 : 5, (.16 + .48 * c) * (.4 + .6 * growP))
  }
  ctx.restore()
  if (settled || t > 4.45) drawFireworks(ctx, settled ? T : t - 4.45, cx, W, H, T, 3, 2, isLetter)
  drawBokeh(ctx, W, H, T, 3, 2, isLetter ? .55 : .85)
 }

 // ==================== 树 2：水晶霓裳金丝绽放 ====================
 function renderCrystal(ctx, sec, opts) {
  const { W, H, T, cx, isLetter, reducedMotion } = opts
  const settled = isLetter || reducedMotion
  const t = settled ? 10 : max(0, sec)
  const ribbonP = settled ? 1 : ease(clamp(t / 4.3))
  const growP = settled ? 1 : ease(clamp((t - .65) / 3.85))
  const starP = settled ? 1 : easeBack(clamp((t - 4.35) / .75))

  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
  const bg = ctx.createRadialGradient(cx, H * .50, 0, cx, H * .50, max(W, H) * .72)
  bg.addColorStop(0, '#090e18'); bg.addColorStop(.46, '#020408'); bg.addColorStop(1, '#000001')
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H)

  // 纯净星空微星
  ctx.save(); ctx.globalCompositeOperation = 'lighter'
  for (let i = 160; i < 320; i++) {
   const [a, b, c, d] = pts[i]
   dot(ctx, ((a * W + sin(T * .35 + d * 30) * 8) % W + W) % W, ((b * H + T * (8 + c * 14)) % H + H) % H, .75 + c * c * 2.4, d > .65 ? 0 : 5, .18 + .48 * (.5 + .5 * sin(T * 1.8 + d * 50)))
  }
  ctx.restore()

  const img = assets.crystal
  const portrait = H > W, mob = W < 800
  const dh = portrait ? min(H * .64, (W * .96) / aspects.crystal) : H * (isLetter ? .84 : .94)
  const dw = dh * aspects.crystal
  const dx = cx - dw * .5 + smoothX * (isLetter || portrait ? 8 : 18)
  const dy = H * (portrait ? .49 : .50) - dh * .5 + smoothY * (isLetter || portrait ? 5 : 10)

  // 1. 连续丝滑绽放 + 珍珠母贝虹彩扫光
  if (img && growP > .01) {
   const pad = 22, sw = img.width, sh = img.height, tiers = mob ? 42 : 96
   const tw = Math.ceil(dw + pad * 2), th = Math.ceil(dh + pad * 2)
   ensureTmp(tw, th)
   for (let k = tiers - 1; k >= 0; k--) {
    const fromBottom = 1 - (k + .5) / tiers
    const tierP = easeOut(clamp((growP * 1.20 - fromBottom) / .30))
    if (tierP <= .005) continue
    const sy0 = Math.floor(k * sh / tiers), sy1 = Math.floor((k + 1) * sh / tiers)
    const dy0 = Math.floor(k * dh / tiers), dy1 = Math.floor((k + 1) * dh / tiers)
    if (dy1 <= dy0 || sy1 <= sy0) continue
    const scaleW = .48 + .52 * tierP
    const curW = dw * scaleW, curX = pad + (dw - curW) * .5 + sin(T * 1.4 + k * .14) * 1.2
    tg.drawImage(img, 0, sy0, sw, sy1 - sy0, curX, pad + dy0, curW, dy1 - dy0)
   }
   if (growP < .99) {
    const edgeY = pad + dh * (.92 - growP * .72), feather = dh * .22
    tg.globalCompositeOperation = 'destination-in'
    const mg = tg.createLinearGradient(0, edgeY - feather * .45, 0, edgeY + feather * .85)
    mg.addColorStop(0, 'rgba(0,0,0,0)'); mg.addColorStop(1, 'rgba(0,0,0,1)')
    tg.fillStyle = mg; tg.fillRect(0, 0, tw, th)
   }
   const sweep = ((T * .24 + smoothX * .18) % 1.6 + 1.6) % 1.6 - .3
   tg.globalCompositeOperation = 'source-atop'; tg.globalAlpha = 1
   const sx = tw * sweep, sy = th * sweep
   const sg = tg.createLinearGradient(sx - tw * .26, sy - th * .22, sx + tw * .26, sy + th * .22)
   sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.35, 'rgba(165,226,255,.28)')
   sg.addColorStop(.5, 'rgba(255,250,255,.40)'); sg.addColorStop(.65, 'rgba(255,205,230,.26)'); sg.addColorStop(1, 'rgba(255,255,255,0)')
   tg.fillStyle = sg; tg.fillRect(0, 0, tw, th)

   ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 1
   ctx.drawImage(tmp, 0, 0, tw, th, dx - pad, dy - pad, tw, th)
   ctx.restore()
  }

  // 2. 3D 螺旋香槟金星丝领舞
  ctx.save(); ctx.globalCompositeOperation = 'lighter'
  const ribbonSteps = mob ? 120 : 220
  for (let i = 0; i < ribbonSteps; i++) {
   const u = i / ribbonSteps
   if (u > ribbonP) break
   const h = 1 - u
   const ang = h * 22 - T * 1.5, cz = cos(ang), rad = .028 + .39 * (h ** .88)
   const x = dx + dw * (.495 + sin(ang) * rad), y = dy + dh * (.24 + h * .66 + cz * .025)
   const depth = .28 + .72 * (cz * .5 + .5)
   const headGlow = settled ? 0 : clamp(1 - (ribbonP - u) * 8)
   dot(ctx, x, y, (2.2 + headGlow * 4.2) * (.7 + .4 * depth), headGlow > .3 ? 5 : 0, depth * (.55 + .45 * headGlow))
   if (i % 2 === 0) {
    const [a, b, c] = pts[i]
    dot(ctx, x + (a - .5) * 24, y + (b - .5) * 16, 1.1 + c * 2.6, c > .4 ? 0 : 1, depth * (.35 + .55 * c))
   }
  }
  if (!settled && ribbonP > 0 && ribbonP < .99) {
   const h = 1 - ribbonP, ang = h * 22 - T * 1.5, cz = cos(ang), rad = .028 + .39 * (h ** .88)
   starJewel(ctx, dx + dw * (.495 + sin(ang) * rad), dy + dh * (.24 + h * .66 + cz * .025), 22, 5, 0, 1)
  }
  ctx.restore()

  // 3. 八芒白金星冠 + 暖金冷焰火
  const starX = dx + dw * .495, starY = dy + dh * .235
  if (starP > 0) {
   starJewel(ctx, starX, starY, dh * .066 * starP * (.93 + .08 * sin(T * 2.4)), 5, 0, clamp(starP), T * .12)
   if (!settled) {
    const ringP = clamp((t - 4.35) / 1.0)
    if (ringP > 0 && ringP < 1) {
     ctx.save(); ctx.globalCompositeOperation = 'lighter'
     const rr = easeOut(ringP) * min(W, H) * .42
     for (let i = 0; i < 60; i++) { const ang = i / 60 * tau; dot(ctx, starX + cos(ang) * rr, starY + sin(ang) * rr, 2.2, 0, (1 - ringP) * .9) }
     ctx.restore()
    }
   }
  }
  if (settled || t > 4.2) drawFireworks(ctx, settled ? T : t - 4.2, cx, W, H, T, 1, 0, isLetter)
  drawBokeh(ctx, W, H, T, 0, 5, isLetter ? .50 : .80)
 }

 // ==================== 树 3：极光冰殿巨塔（纯程序 3D 可拖动旋转） ====================
 function renderIcePalace(ctx, sec, opts) {
  const { W, H, T, cx, turn, isLetter, reducedMotion } = opts
  const settled = isLetter || reducedMotion
  const t = settled ? 10 : max(0, sec)
  const p = settled ? 1 : ease(t / 2.8)
  const portrait = H > W, mob = W < 800
  const lakeY = H * (portrait ? .72 : isLetter ? .82 : .84)
  const treeH = portrait ? min(H * .47, W * .94) : H * (isLetter ? .58 : .63)
  const top = lakeY - treeH, fov = treeH * 2.8, theta = T * .28 + turn

  // 1. 极夜星空背景
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
  const g = ctx.createRadialGradient(cx, H * .45, 0, cx, H * .45, max(W, H) * .76)
  g.addColorStop(0, '#082438'); g.addColorStop(.48, '#031224'); g.addColorStop(1, '#010612')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)

  ctx.save(); ctx.globalCompositeOperation = 'lighter'
  const pStarStep = mob ? 3 : 1
  for (let pi = 0; pi < pts.length; pi += pStarStep) {
   const [a, b, c, d] = pts[pi]
   const x = ((a * W - T * 10 * c + sin(T * .5 + d * 32) * 14) % W + W) % W
   const y = ((b + T * .042 * (.35 + c)) % 1) * H
   dot(ctx, x, y, .85 + c * c * 3.2, d > .75 ? 2 : 5, .12 + .44 * (.5 + .5 * sin(T * 1.6 + d * 50)))
  }

  // 2. 双极光幕与冲天极光神柱
  const plumeN = mob ? 24 : 54
  palacePlumes.forEach((plume, band) => {
   const w = W * .12, drift = T * (.22 + band * .08)
   for (let i = 0; i <= plumeN; i++) {
    const u = i / plumeN, x = u * W, fold = sin(u * 4.5 + drift + band * 2) + .4 * sin(u * 9 - drift)
    const base = H * (.26 + .06 * fold + .03 * band), high = H * (.32 + .08 * sin(u * 6 + drift))
    ctx.globalAlpha = (band === 0 ? .14 : .10) * sin(PI * u) * (.4 + .6 * p)
    ctx.drawImage(plume, x - w * .5, base - high, w, high)
   }
  })
  const pillarW = treeH * .24, pg = ctx.createLinearGradient(cx - pillarW, 0, cx + pillarW, 0)
  pg.addColorStop(0, 'rgba(102,240,255,0)'); pg.addColorStop(.5, `rgba(190,248,255,${.24 * p})`); pg.addColorStop(1, 'rgba(102,240,255,0)')
  ctx.fillStyle = pg; ctx.fillRect(cx - pillarW, 0, pillarW * 2, lakeY)
  ctx.restore()

  // 3. 镜面冰湖与旋转六角雪花法阵
  ctx.save(); ctx.globalCompositeOperation = 'source-over'
  const wg = ctx.createLinearGradient(0, lakeY - 16, 0, H)
  wg.addColorStop(0, 'rgba(2,10,22,0)'); wg.addColorStop(.14, 'rgba(2,12,24,.72)'); wg.addColorStop(1, 'rgba(1,5,14,.98)')
  ctx.fillStyle = wg; ctx.fillRect(0, lakeY - 16, W, H - lakeY + 16)
  ctx.globalCompositeOperation = 'lighter'
  ctx.save(); ctx.translate(cx, lakeY + 4); ctx.scale(1, .19)
  dot(ctx, 0, 0, min(W * .38, H * .56), 6, .26 * (.6 + .4 * p))
  dot(ctx, 0, 0, min(W * .24, H * .36), 2, .36 * (.6 + .4 * p))
  ctx.restore()
  for (let i = 0; i < 150; i++) {
   const [a, b, c, d] = pts[i + 150], z = b * b, y = lakeY + 4 + z * (H - lakeY - 6)
   const x = ((a * W + sin(a * 20 + T * 2 + d * 12) * 10) % W + W) % W
   const near = exp(-(((x - cx) / (W * .30)) ** 2)), len = (8 + z * 32) * (.45 + near)
   ctx.fillStyle = near > .4 ? palette[2] : palette[6]
   ctx.globalAlpha = (.05 + .22 * near) * (.4 + .6 * z) * (.55 + .45 * sin(T * 2.5 + c * 30)) * (.6 + .4 * p)
   ctx.fillRect(x - len * .5, y, len, .9 + z * 1.2)
  }
  ctx.restore()

  ctx.save(); ctx.translate(cx, lakeY + 4); ctx.scale(1, .22); ctx.rotate(theta * .6); ctx.globalCompositeOperation = 'lighter'
  const sigilR = treeH * .56 * p
  ctx.strokeStyle = 'rgba(155,244,255,.55)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, 0, sigilR, 0, tau); ctx.stroke()
  ctx.strokeStyle = 'rgba(197,120,255,.42)'; ctx.beginPath(); ctx.arc(0, 0, sigilR * .72, 0, tau); ctx.stroke()
  for (let arm = 0; arm < 6; arm++) {
   const a = arm * PI / 3
   ctx.strokeStyle = 'rgba(220,252,255,.72)'; ctx.lineWidth = 2
   ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cos(a) * sigilR, sin(a) * sigilR); ctx.stroke()
   for (const frac of [.45, .72]) {
    const bx = cos(a) * sigilR * frac, by = sin(a) * sigilR * frac, len = sigilR * .24
    for (const s of [-1, 1]) {
     ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + cos(a + s * .9) * len, by + sin(a + s * .9) * len); ctx.stroke()
    }
   }
  }
  ctx.restore()

  // 4. 16 层立体折射冰晶瓣（按深度排序）
  const petals = crystalPetals.filter(([, , h]) => 1 - h <= p).map(([ang, r, h, col, s]) => {
   const a = ang + theta; return { a, sx: sin(a), cz: cos(a), r, h, col, s }
  }).sort((a, b) => a.cz - b.cz)

  ctx.save(); ctx.globalCompositeOperation = 'lighter'
  for (const pt of petals) {
   const r = pt.r * treeH, h = pt.h * treeH, tipX = pt.sx * r, tipZ = pt.cz * r
   const pTip = fov / (fov - tipZ), tx = cx + tipX * pTip, ty = top + (h + treeH * .055 + tipZ * .09) * pTip
   const lx = cx + sin(pt.a - .28) * r * .58 * (fov / (fov - cos(pt.a - .28) * r * .58))
   const rx = cx + sin(pt.a + .28) * r * .58 * (fov / (fov - cos(pt.a + .28) * r * .58))
   const midY = top + h - treeH * .015, topY = top + h - treeH * .075, depth = .32 + .68 * (pt.cz * .5 + .5)
   const grad = ctx.createLinearGradient(cx, topY, tx, ty)
   grad.addColorStop(0, `rgba(235,252,255,${.48 * depth})`)
   grad.addColorStop(.55, pt.col === 4 ? `rgba(182,126,255,${.28 * depth})` : `rgba(72,222,255,${.34 * depth})`)
   grad.addColorStop(1, `rgba(255,255,255,${.12 * depth})`)
   ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(cx, topY); ctx.lineTo(lx, midY); ctx.lineTo(tx, ty); ctx.lineTo(rx, midY); ctx.closePath(); ctx.fill()
   ctx.strokeStyle = `rgba(230,252,255,${.72 * depth})`; ctx.lineWidth = 1.2; ctx.stroke()
   dot(ctx, tx, ty, 4.5 * pTip, pt.col, .85 * depth)
  }

  // 内部冰晶粒子幕与双股逆旋极光光带
  const icStep = mob ? 3 : 1
  for (let ii = 0; ii < iceCurtain.length; ii += icStep) {
   const [a, b, c, d] = iceCurtain[ii]
   const h = sqrt(a); if (1 - h > p) continue
   const ang = b * tau + theta, r = (.03 + .38 * (h ** .88)) * sqrt(c) * treeH
   const cz = cos(ang), x3 = sin(ang) * r, z3 = cz * r, persp = fov / (fov - z3)
   dot(ctx, cx + x3 * persp, top + (h * treeH + z3 * .09) * persp, (1 + d * 2) * persp * (mob ? 1.15 : 1), d > .82 ? 4 : d > .4 ? 2 : 5, .26 + .52 * (cz * .5 + .5))
  }
  const ribN = mob ? 240 : 640
  for (let band = 0; band < 2; band++) {
   for (let i = 0; i < ribN; i++) {
    const h = i / ribN; if (1 - h > p) continue
    const ang = h * 22 - theta * 1.2 + band * PI, r = (.05 + .43 * (h ** .88)) * treeH
    const cz = cos(ang), x3 = sin(ang) * r, z3 = cz * r, persp = fov / (fov - z3)
    dot(ctx, cx + x3 * persp, top + (h * treeH + z3 * .09) * persp, 3.2 * persp, band === 0 ? 2 : 4, (.3 + .7 * (cz * .5 + .5)) * .92)
   }
  }
  if (p > .88) starJewel(ctx, cx, top, treeH * .11 * ease((p - .88) / .12), 5, 2, 1, T * .2)
  ctx.restore()

  if (settled || t > 1.8) drawFireworks(ctx, settled ? T : t - 1.8, cx, W, H, T, 2, 4, isLetter)
  drawBokeh(ctx, W, H, T, 2, 4, isLetter ? .58 : .90)
 }

 // ==================== 抵达冰晶雪花遮罩转场 ====================
 function drawCrystalSnowflake(ctx, cx, cy, radius, rot, alpha) {
  if (alpha <= .01 || radius <= 1) return
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.globalCompositeOperation = 'lighter'
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 1.08)
  halo.addColorStop(0, `rgba(248,253,255,${min(1, alpha * 1.05)})`)
  halo.addColorStop(.42, `rgba(182,236,255,${alpha * .76})`)
  halo.addColorStop(.78, `rgba(96,198,242,${alpha * .34})`)
  halo.addColorStop(1, 'rgba(60,160,220,0)')
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, radius * 1.08, 0, tau); ctx.fill()

  const drawBlade = (x1, y1, x2, y2, w) => {
   const dx = x2 - x1, dy = y2 - y1, len = hypot(dx, dy)
   if (len < 1) return
   const nx = -dy / len * w, ny = dx / len * w, mx = x1 + dx * .38, my = y1 + dy * .38
   const g = ctx.createLinearGradient(x1, y1, x2, y2)
   g.addColorStop(0, `rgba(255,255,255,${alpha * .85})`)
   g.addColorStop(.65, `rgba(165,235,255,${alpha * .62})`)
   g.addColorStop(1, `rgba(255,255,255,${alpha * .15})`)
   ctx.fillStyle = g
   ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(mx + nx, my + ny); ctx.lineTo(x2, y2); ctx.lineTo(mx - nx, my - ny); ctx.closePath(); ctx.fill()
   ctx.strokeStyle = `rgba(245,253,255,${alpha * .88})`; ctx.lineWidth = max(.8, w * .26)
   ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke()
  }

  for (let arm = 0; arm < 6; arm++) {
   ctx.save(); ctx.rotate(arm * PI / 3)
   drawBlade(0, 0, 0, -radius, radius * .042)
   for (const [pos, len, bw] of [[.32, .26, .024], [.56, .34, .026], [.78, .19, .018]]) {
    const y = -radius * pos, l = radius * len
    for (const s of [-1, 1]) {
     drawBlade(0, y, s * l * .84, y - l * .54, radius * bw)
     if (pos < .65) drawBlade(s * l * .44, y - l * .28, s * l * .54, y - l * .62, radius * .014)
    }
   }
   ctx.restore()
  }
  starJewel(ctx, 0, 0, radius * .14, 5, 2, alpha)
  ctx.restore()
 }

 function renderSnowTransition(ctx, elapsed, opts) {
  const { W, H, T, drawBox } = opts
  const t = clamp(elapsed / 6) * 6
  const storm = ease(t / 2.6) * (1 - ease((t - 3.8) / 1.4))
  const reveal = ease((t - 3.45) / 1.1)

  // 1. 抵达流星尾迹（暴风雪掩盖前划过极夜天际）
  if (t < 3.5) {
   const f = ease(t / 2.7), sx = W * (.12 + .84 * f), sy = H * (.58 - .28 * f + sin(f * PI) * -.08)
   ctx.save(); ctx.globalCompositeOperation = 'lighter'
   for (let i = 0; i < 140; i++) {
    const [a, b, c, d] = pts[i], lag = a * .36, q = max(0, f - lag)
    dot(ctx, W * (.12 + .84 * q) + (b - .5) * 46 * a, H * (.58 - .28 * q + sin(q * PI) * -.08) + (c - .5) * 32 * a, (1.5 + d * 3.4) * (1 - a * .5), d > .4 ? 1 : 2, (1 - a) * (1 - ease((t - 2.5) / .8)) * .9)
   }
   starJewel(ctx, sx, sy, 22 * (1 - f * .35), 0, 1, 1 - ease((t - 2.6) / .7))
   ctx.restore()
  }

  // 2. 雪花碎散后现出镜面冰湖与 3D 旋转水晶星盒
  if (reveal > 0 && typeof drawBox === 'function') drawBox(reveal)

  // 3. 渐密暴风雪粒子
  const mob = W < 800
  ctx.save(); ctx.globalCompositeOperation = 'lighter'
  const count = Math.round((mob ? 70 : 140) + storm * (mob ? 180 : 480))
  for (let i = 0; i < count; i++) {
   const [a, b, c, d] = blizzard[i]
   const x = ((a * W - T * W * (.06 + storm * .45 * (.3 + c)) + sin(T * 2 + d * 25) * 28) % W + W) % W
   const y = ((b * H + T * H * (.08 + storm * .58 * (.4 + c))) % H + H) % H
   dot(ctx, x, y, 1.2 + c * c * (3.5 + storm * 14), d > .82 ? 2 : 5, (.18 + .62 * c) * (.45 + .55 * storm))
  }
  ctx.restore()

  // 4. 巨型六角冰晶雪花高速旋向镜头全屏遮罩 -> 碎散消融
  const grow = ease((t - 2.05) / 1.35)
  const shatter = ease((t - 3.45) / .95)
  if (grow > 0 && shatter < 1) {
   drawCrystalSnowflake(ctx, W * .5, H * .5, hypot(W, H) * .66 * (.06 + grow * 1.05 + shatter * .28), grow * 1.55 + shatter * .8, ease(grow * 2.2) * (1 - shatter))
   const peak = sin(PI * ease((t - 2.95) / .9))
   if (peak > .02) {
    ctx.save(); ctx.globalCompositeOperation = 'screen'
    const fg = ctx.createRadialGradient(W * .5, H * .5, 0, W * .5, H * .5, max(W, H) * .78)
    fg.addColorStop(0, `rgba(240,250,255,${peak * .92})`)
    fg.addColorStop(.7, `rgba(185,235,255,${peak * .75})`)
    fg.addColorStop(1, `rgba(120,205,240,${peak * .45})`)
    ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H); ctx.restore()
   }
  }
  if (shatter > 0 && shatter < 1) {
   ctx.save(); ctx.globalCompositeOperation = 'lighter'
   for (let i = 0; i < 180; i++) {
    const [a, b, c, d] = pts[i], ang = a * tau + shatter * .7
    const dist = (.1 + b * .85) * max(W, H) * .65 * ease(shatter)
    dot(ctx, W * .5 + cos(ang) * dist, H * .5 + sin(ang) * dist, 2 + c * 5, d > .3 ? 5 : 2, (1 - shatter) * .92)
   }
   ctx.restore()
  }
 }

 function renderTree(ctx, style, sec, opts) {
  smoothX += (mouseX - smoothX) * .08
  smoothY += (mouseY - smoothY) * .08
  if (style === 1) renderCrystal(ctx, sec, opts)
  else if (style === 2) renderIcePalace(ctx, sec, opts)
  else renderAurora(ctx, sec, opts)
 }

 window.TreeStage = {
  preload,
  ready: () => Boolean(assets.aurora && assets.crystal),
  renderTree,
  renderSnowTransition
 }
})()

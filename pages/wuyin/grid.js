// 谱板：洞洞板、积木、小球都画在一张 canvas 上。

const ROWS = 13
const MELODY = 10
const STEPS = 32 // 与 engine 的总步数一致，只用于给动画弹簧做唯一 key
const FONT = '"Yuanti SC","YouYuan","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif'
const INK = '#2B2D42'
const HOLE = '#E9DFCE'

// 高八度 5 + 低八度 5（略淡）+ 鼓 3（底鼓橙 / 军鼓洋红 / 踩镲青）
const COLORS = [
  { c: '#9B6BF2', d: '#7447D1', t: '#7447D1' },
  { c: '#4C8DF6', d: '#2A6AD0', t: '#2A6AD0' },
  { c: '#2FC48D', d: '#159A6A', t: '#159A6A' },
  { c: '#FFC233', d: '#D99A00', t: '#C98A00' },
  { c: '#FF6B5E', d: '#D9483C', t: '#D9483C' },
  { c: '#B8A0E8', d: '#8B6BC4', t: '#8B6BC4' },
  { c: '#8AAEF0', d: '#5A88D4', t: '#5A88D4' },
  { c: '#7DC4A8', d: '#4A9A7A', t: '#4A9A7A' },
  { c: '#E8C878', d: '#C4A040', t: '#B09030' },
  { c: '#E8A098', d: '#C47068', t: '#C47068' },
  { c: '#FF8A3D', d: '#DB6420', t: '#C25512' },
  { c: '#F0619E', d: '#C93A78', t: '#B22F6B' },
  { c: '#2AC6DD', d: '#0FA0B6', t: '#0B8CA0' }
]

// 鼓点关掉时整片鼓行用这套灰：跟按钮的「关」样式同一个灰度，一眼看出是「有、但没响」
const MUTED = { c: '#D9D0BE', d: '#BCB19B', t: '#B5ADA0' }

// 鼓面的脉冲：比积木的弹簧快、更阻尼，敲一下就收，不拖泥带水
const PULSE_K = 300
const PULSE_C = 15
// 敲一下给的速度：峰值约 +12%，在手机上看得清又不会跳格子
const PULSE_V = 4.6
// 波纹从圆心扩散出去的时间，超过就删掉
const RING_MS = 260

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2))
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

// 把 #RRGGBB 调成半透明：键帽的浅底和描边都靠它，避免给每种颜色再手写一遍 rgba
function fade(hex, alpha) {
  const n = parseInt(hex.slice(1), 16)
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + alpha + ')'
}

// 一块积木：正面 + 底部厚度 + 一点投影
function drawBlock(ctx, x, bottom, w, h, r, color, sx, sy) {
  const radius = Math.max(2, Math.min(6, w * 0.22))
  ctx.save()
  if (sx !== 1 || sy !== 1) {
    ctx.translate(x, bottom)
    ctx.scale(sx, sy)
    ctx.translate(-x, -bottom)
  }
  ctx.fillStyle = 'rgba(43,45,66,.10)'
  roundRect(ctx, x - w / 2, bottom - h + 5, w, h, radius)
  ctx.fill()
  ctx.fillStyle = color.d
  roundRect(ctx, x - w / 2, bottom - h + 3, w, h, radius)
  ctx.fill()
  ctx.fillStyle = color.c
  roundRect(ctx, x - w / 2, bottom - h, w, h, radius)
  ctx.fill()
  ctx.restore()
}

// 鼓：画成「鼓面」圆片，跟旋律的方块积木在轮廓上就分开，颜色只负责区分是哪一种鼓。
// 缩放从圆心出发：敲一下鼓皮是整片涨缩，而不是像积木那样踩在底边上跳。
function drawDisc(ctx, x, cy, r, color, scale) {
  ctx.save()
  if (scale !== 1) {
    ctx.translate(x, cy)
    ctx.scale(scale, scale)
    ctx.translate(-x, -cy)
  }
  ctx.beginPath()
  ctx.arc(x, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = color.c
  ctx.fill()
  ctx.lineWidth = 2
  ctx.strokeStyle = color.d
  ctx.stroke()
  // 中间一圈浅色，像鼓皮
  ctx.beginPath()
  ctx.arc(x, cy, r * 0.42, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255,255,255,.55)'
  ctx.fill()
  ctx.restore()
}

function createBoard(ctx) {
  let W = 0
  let H = 0
  let steps = 8
  let page = 0
  let notes = null
  let labels = []
  let playing = false
  let paused = false
  let head = 0
  let pressKey = -1
  let labelRow = -1 // 按住的行名；-1 表示没按
  let lastT = 0
  let clock = 0
  let animating = false
  let drumMuted = false
  const springs = {} // 积木：底边锚点的挤压拉伸
  const pulses = {} // 鼓面：中心缩放的脉冲（p 为缩放增量）
  const rings = {} // 鼓面：敲下去向外扩散的波纹

  function metrics() {
    const padL = 48
    const padR = 10
    const padT = 22
    const padB = 12
    const gap = 8
    const rowH = (H - padT - padB - gap) / ROWS
    const colW = (W - padL - padR) / steps
    return { padL: padL, padR: padR, padT: padT, padB: padB, gap: gap, rowH: rowH, colW: colW }
  }

  function rowY(m, r) {
    return m.padT + r * m.rowH + (r >= MELODY ? m.gap : 0) + m.rowH / 2
  }

  function colX(m, c) {
    return m.padL + c * m.colW + m.colW / 2
  }

  function keyOf(r, c) {
    return r * STEPS + c
  }

  function stepSprings(dt) {
    let active = false
    for (const key in springs) {
      const s = springs[key]
      const ax = -240 * (s.sx - 1) - 11 * s.vx
      const ay = -240 * (s.sy - 1) - 11 * s.vy
      s.vx += ax * dt
      s.vy += ay * dt
      s.sx += s.vx * dt
      s.sy += s.vy * dt
      if (Math.abs(s.sx - 1) < 0.004 && Math.abs(s.sy - 1) < 0.004 && Math.abs(s.vx) < 0.06 && Math.abs(s.vy) < 0.06) delete springs[key]
      else active = true
    }
    return active
  }

  // 鼓面脉冲：一维弹簧，值就是「比 1 大多少」
  function stepPulses(dt) {
    let active = false
    for (const key in pulses) {
      const p = pulses[key]
      const acc = -PULSE_K * p.p - PULSE_C * p.v
      p.v += acc * dt
      p.p += p.v * dt
      if (Math.abs(p.p) < 0.002 && Math.abs(p.v) < 0.02) delete pulses[key]
      else active = true
    }
    return active
  }

  // 清掉过期的波纹；返回是否还有在扩散的
  function stepRings(nowMs) {
    let live = false
    for (const key in rings) {
      if (nowMs - rings[key].t0 >= RING_MS) delete rings[key]
      else live = true
    }
    return live
  }

  function draw(nowMs) {
    if (!W || !H) return
    const dt = Math.min(0.033, Math.max(0, (nowMs - lastT) / 1000))
    lastT = nowMs
    clock = nowMs
    const rippling = stepRings(nowMs)
    animating = stepSprings(dt) || stepPulses(dt) || rippling || playing
    const m = metrics()
    ctx.clearRect(0, 0, W, H)

    // 小球轨道
    const trackY = 13
    for (let c = 0; c < steps; c++) {
      const beat = c % 4 === 0
      ctx.fillStyle = beat ? '#D8CCB8' : HOLE
      ctx.beginPath()
      ctx.arc(colX(m, c), trackY, beat ? 3 : 2, 0, Math.PI * 2)
      ctx.fill()
    }

    // 播放头所在列：暂停时也留着，好让人看清停在哪。
    // 暂停期间翻到别的页时 head 会落在本页之外，这时不画，免得小球飞到谱板外面。
    const inView = head >= 0 && head < steps
    if ((playing || paused) && inView) {
      const col = Math.max(0, Math.min(steps - 1, Math.floor(head)))
      ctx.fillStyle = 'rgba(43,45,66,.045)'
      roundRect(ctx, m.padL + col * m.colW + 2, m.padT - 6, m.colW - 4, H - m.padT - m.padB + 10, 8)
      ctx.fill()
    }

    // 行名：低八度在文字下方点一个小点，跟简谱的八度记号一致。
    // 左边这一列是可以按下去试听的，所以画成「键帽」——浅色底 + 同色描边 +
    // 底边一道深色，看起来就是个能按的实体按钮，而不是一行印刷文字。
    // 按住时整块填实、下沉 1px，和页面里其它 neo-brutal 按钮的按下反馈一致。
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '800 11px ' + FONT
    const capX = 3
    const capW = m.padL - 9
    // 键帽高度跟着行高走。行高被压到 12px 以下（极矮的画布）时不再画键帽，
    // 退回成纯文字——否则 11px 的字根本塞不进 9px 的框，还会互相压住。
    const capped = m.rowH >= 13
    const capH = capped ? Math.min(24, m.rowH - 3.5) : 0
    const capR = Math.min(6, capH / 2)
    const labelX = capX + capW / 2
    const dotR = Math.max(1, Math.min(1.6, (capped ? capH : m.rowH) * 0.075))
    for (let r = 0; r < ROWS; r++) {
      const label = labels[r]
      const text = label && label.text !== undefined ? label.text : (label || '')
      const c = r >= MELODY && drumMuted ? MUTED : COLORS[r]
      const pressed = capped && labelRow === r
      const y = rowY(m, r)
      const top = y - capH / 2 + (pressed ? 1 : 0)
      if (capped) {
        ctx.fillStyle = pressed ? c.c : fade(c.c, 0.14)
        roundRect(ctx, capX, top, capW, capH, capR)
        ctx.fill()
        ctx.lineWidth = 1.4
        ctx.strokeStyle = pressed ? c.d : fade(c.d, 0.5)
        ctx.stroke()
        // 底边那道深色只在没按下时画：键帽被按下去，厚度就没了
        if (!pressed && capH >= 14) {
          ctx.fillStyle = fade(c.d, 0.42)
          roundRect(ctx, capX + 2, top + capH - 3, capW - 4, 2, 1)
          ctx.fill()
        }
      }
      // 低八度的点挤在文字下方，键帽矮的时候（横屏）就省掉，免得压到边框
      const low = label && label.low
      const shift = low && capH >= 16 ? -2.4 : 0
      // 按下时文字用墨色而不是白字：黄、青、浅灰这几档颜色上白字根本看不清，
      // 墨色在全部 13 种颜色上都够对比度，也和页面里其它按钮的文字一致。
      ctx.fillStyle = pressed ? INK : c.t
      ctx.fillText(text, labelX, y + 0.5 + shift)
      if (low && (!capped || capH >= 16)) {
        ctx.beginPath()
        ctx.arc(labelX, y + 0.5 + shift + dotR * 2 + 3.4, dotR, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // 洞洞、积木（旋律）和鼓面圆片（鼓）
    const bw = Math.max(7, Math.min(m.colW - 4, m.rowH * 1.25))
    const bh = Math.max(7, m.rowH * 0.78)
    // 鼓面直径跟积木同高，保证两种块的视觉重量接近
    const drumR = Math.max(6, Math.min(bw, bh) * 0.52)
    for (let r = 0; r < ROWS; r++) {
      const y = rowY(m, r)
      const drum = r >= MELODY
      for (let c = 0; c < steps; c++) {
        const x = colX(m, c)
        if (!notes || !notes[r][page * steps + c]) {
          ctx.fillStyle = HOLE
          ctx.beginPath()
          ctx.arc(x, y, 2.2, 0, Math.PI * 2)
          ctx.fill()
          continue
        }
        const key = keyOf(r, c)
        const color = drum && drumMuted ? MUTED : COLORS[r]
        if (drum) {
          // 鼓面：圆形从圆心涨缩，按住时略微收紧（像指头按在鼓皮上）
          const p = pulses[key]
          let scale = 1 + (p ? p.p : 0)
          if (pressKey === key) scale *= 0.9
          drawDisc(ctx, x, y, drumR, color, scale)
          continue
        }
        let sx = 1
        let sy = 1
        let bottom = y + bh / 2
        const s = springs[key]
        if (s) {
          sx = s.sx
          sy = s.sy
        }
        if (pressKey === key) {
          sx *= 1.05
          sy *= 0.9
          bottom += 2.5
        }
        drawBlock(ctx, x, bottom, bw, bh, 6, color, sx, sy)
      }
    }

    // 敲鼓的波纹：画在圆片上面一圈，扩出去同时淡掉
    for (const key in rings) {
      const t = (nowMs - rings[key].t0) / RING_MS
      if (t < 0 || t >= 1) continue
      const r = Math.floor(key / STEPS)
      const c = key - r * STEPS
      ctx.save()
      ctx.globalAlpha = 0.45 * (1 - t) * (1 - t)
      ctx.strokeStyle = r >= MELODY && drumMuted ? MUTED.d : COLORS[r].d
      ctx.lineWidth = 2.6 - 2 * t
      ctx.beginPath()
      ctx.arc(colX(m, c), rowY(m, r), drumR * (1 + 0.6 * t), 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()
    }

    // 小球：播放时在上面弹，暂停时停在半空不动
    if ((playing || paused) && inView) {
      const frac = head - Math.floor(head)
      const x = m.padL + head * m.colW + m.colW / 2
      const y = trackY - Math.sin(Math.PI * frac) * 8
      ctx.fillStyle = INK
      ctx.beginPath()
      ctx.arc(x, y, 5.5, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  return {
    setSize(w, h) {
      W = w
      H = h
    },
    setSteps(n) {
      steps = n || 8
    },
    setPage(p) {
      page = p || 0
      pressKey = -1
      // 翻页后同名的格子是别的音符了，进行中的形变/波纹必须清掉，否则会画在错的位置
      for (const key in springs) delete springs[key]
      for (const key in pulses) delete pulses[key]
      for (const key in rings) delete rings[key]
    },
    setNotes(next) {
      notes = next
    },
    // 鼓点关掉时把鼓行画成灰的，音符不隐藏：能看见自己的鼓点，随时可以再打开
    setDrumMuted(on) {
      drumMuted = !!on
    },
    setLabels(next) {
      labels = next || []
    },
    setPlayhead(p, on) {
      playing = !!on
      paused = false
      head = on ? p - page * steps : 0
    },
    // 暂停：画面定在当前步，不跑动画
    setPaused(p) {
      playing = false
      paused = true
      head = p - page * steps
    },
    get animating() {
      return animating
    },
    // 触摸坐标 → 行列；点在行与行之间时取最近的一行
    cellAt(x, y) {
      const m = metrics()
      const c = Math.floor((x - m.padL) / m.colW)
      if (c < 0 || c >= steps) return null
      for (let r = 0; r < ROWS; r++) {
        if (Math.abs(y - rowY(m, r)) <= m.rowH / 2) return { r: r, c: c }
      }
      return null
    },
    // 触摸坐标 → 行名（谱板左侧那一列）；不在行名区返回 -1
    labelAt(x, y) {
      const m = metrics()
      if (x < 0 || x > m.padL - 4) return -1
      for (let r = 0; r < ROWS; r++) {
        if (Math.abs(y - rowY(m, r)) <= m.rowH / 2) return r
      }
      return -1
    },
    setLabelRow(r) {
      if (labelRow === r) return
      labelRow = r
      // 播放时主循环自己在跑；没在播放就手动补一帧，高亮才马上出现/消失
      if (!animating && ctx && W && H) draw(clock)
    },
    press(r, c) {
      pressKey = keyOf(r, c)
    },
    release() {
      pressKey = -1
      labelRow = -1
    },
    born(r, c) {
      const key = keyOf(r, c)
      if (r >= MELODY) {
        // 鼓：从中心胀出来一点点，像刚放上去被「放」进格子
        pulses[key] = { p: 0.18, v: 0 }
        return
      }
      springs[key] = { sx: 1.35, sy: 0.25, vx: 0, vy: 0 }
    },
    hit(r, c) {
      const key = keyOf(r, c)
      if (r >= MELODY) {
        // 鼓：整片涨一下 + 一圈波纹，比底边弹跳更像敲鼓皮
        const p = pulses[key]
        if (p) p.v += PULSE_V
        else pulses[key] = { p: 0, v: PULSE_V }
        rings[key] = { t0: clock }
        return
      }
      const s = springs[key]
      if (s) {
        s.vx += 1.3
        s.vy -= 2.6
      } else {
        springs[key] = { sx: 1, sy: 1, vx: 1.3, vy: -2.6 }
      }
    },
    draw: draw
  }
}

module.exports = {
  COLORS,
  MUTED,
  FONT,
  createBoard,
  roundRect
}

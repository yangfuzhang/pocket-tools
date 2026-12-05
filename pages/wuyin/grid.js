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
  let lastT = 0
  let animating = false
  const springs = {}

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

  function draw(nowMs) {
    if (!W || !H) return
    const dt = Math.min(0.033, Math.max(0, (nowMs - lastT) / 1000))
    lastT = nowMs
    animating = stepSprings(dt) || playing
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

    // 行名：低八度在文字下方点一个小点，跟简谱的八度记号一致
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '800 11px ' + FONT
    const labelX = m.padL * 0.5
    const dotR = Math.max(1, Math.min(1.6, m.rowH * 0.055))
    const dotY = Math.min(7.2, m.rowH * 0.33)
    for (let r = 0; r < ROWS; r++) {
      const label = labels[r]
      const text = label && label.text !== undefined ? label.text : (label || '')
      const y = rowY(m, r) + 0.5
      ctx.fillStyle = COLORS[r].t
      ctx.fillText(text, labelX, y)
      if (label && label.low) {
        ctx.beginPath()
        ctx.arc(labelX, y + dotY, dotR, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // 洞洞和积木
    const bw = Math.max(7, Math.min(m.colW - 4, m.rowH * 1.25))
    const bh = Math.max(7, m.rowH * 0.78)
    for (let r = 0; r < ROWS; r++) {
      const y = rowY(m, r)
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
        drawBlock(ctx, x, bottom, bw, bh, 6, COLORS[r], sx, sy)
      }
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
    },
    setNotes(next) {
      notes = next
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
    press(r, c) {
      pressKey = keyOf(r, c)
    },
    release() {
      pressKey = -1
    },
    born(r, c) {
      springs[keyOf(r, c)] = { sx: 1.35, sy: 0.25, vx: 0, vy: 0 }
    },
    hit(r, c) {
      const key = keyOf(r, c)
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
  FONT,
  createBoard,
  roundRect
}

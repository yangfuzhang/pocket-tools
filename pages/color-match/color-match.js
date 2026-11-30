const TOTAL = 5
const BEST_KEY = 'pocket-tools-color-best'

function hueDiff(a, b) {
  const d = Math.abs(a - b) % 360
  return d > 180 ? 360 - d : d
}

function scoreOf(diff) {
  const d = Math.round(diff)
  if (d <= 1) return 100
  if (d >= 36) return 0
  return Math.round(100 * (1 - (d - 1) / 35))
}

function colorOf(h, s, l) {
  const sn = s / 100
  const ln = l / 100
  const c = (1 - Math.abs(2 * ln - 1)) * sn
  const hp = (((h % 360) + 360) % 360) / 60
  const x = c * (1 - Math.abs(hp % 2 - 1))
  let r = 0
  let g = 0
  let b = 0
  if (hp < 1) {
    r = c
    g = x
  } else if (hp < 2) {
    r = x
    g = c
  } else if (hp < 3) {
    g = c
    b = x
  } else if (hp < 4) {
    g = x
    b = c
  } else if (hp < 5) {
    r = x
    b = c
  } else {
    r = c
    b = x
  }
  const m = ln - c / 2
  return 'rgb(' + Math.round((r + m) * 255) + ', ' + Math.round((g + m) * 255) + ', ' + Math.round((b + m) * 255) + ')'
}

function summaryOf(average) {
  if (average >= 90) return '很准'
  if (average >= 75) return '不错'
  if (average >= 60) return '还行'
  return '再练练'
}

function readBest() {
  try {
    const value = wx.getStorageSync(BEST_KEY)
    return typeof value === 'number' ? value : 0
  } catch (err) {
    return 0
  }
}

function remember(average) {
  const prev = readBest()
  const best = Math.max(prev, average)
  if (best > prev) wx.setStorageSync(BEST_KEY, best)
  return best
}

function makeRound() {
  const target = Math.random() * 360
  const sat = 70 + Math.floor(Math.random() * 20)
  const light = 44 + Math.floor(Math.random() * 14)
  let yours = Math.random() * 360
  let guard = 0
  while (hueDiff(yours, target) < 55 && guard < 12) {
    yours = Math.random() * 360
    guard += 1
  }
  return {
    target,
    yours,
    sat,
    light,
    targetColor: colorOf(target, sat, light),
    yoursColor: colorOf(yours, sat, light)
  }
}

Page({
  data: {
    phase: 'play',
    index: 0,
    total: TOTAL,
    target: 0,
    yours: 0,
    sat: 80,
    light: 50,
    locked: false,
    diff: 0,
    score: 0,
    rounds: [],
    average: 0,
    summary: '',
    bestText: '',
    actionText: '确定',
    targetColor: 'hsl(0, 80%, 50%)',
    yoursColor: 'hsl(180, 80%, 50%)',
    wheelSize: 280
  },

  onLoad() {
    const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    const width = info.windowWidth || 375
    const height = info.windowHeight || 667
    const wheelSize = Math.max(200, Math.min(width - 64, height - 300, 340))
    this.scores = []
    this.setData(Object.assign({ wheelSize }, this.fresh(0)))
  },

  onReady() {
    this.mountWheel()
  },

  fresh(index) {
    const round = makeRound()
    this.hue = round.yours
    return Object.assign({
      phase: 'play',
      index,
      locked: false,
      diff: 0,
      score: 0,
      actionText: '确定'
    }, round)
  },

  mountWheel(attempt) {
    wx.createSelectorQuery()
      .select('#wheel')
      .fields({ node: true, size: true })
      .exec((res) => {
        const info = res && res[0]
        if (!info || !info.node || !info.width) {
          if (!attempt) setTimeout(() => this.mountWheel(1), 80)
          return
        }
        const canvas = info.node
        const ctx = canvas.getContext('2d')
        const dpr = (wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : 2) || 2
        canvas.width = info.width * dpr
        canvas.height = info.height * dpr
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        this.canvas = canvas
        this.ctx = ctx
        this.dpr = dpr
        this.ring = null
        this.box = { width: info.width, height: info.height }
        this.paint()
        this.cacheRect()
      })
  },

  cacheRect() {
    wx.createSelectorQuery()
      .select('.wheel-wrap')
      .boundingClientRect((rect) => {
        this.rect = rect
      })
      .exec()
  },

  paint() {
    if (!this.ctx || !this.box) return
    this.ring = null
    this.drawRing()
    this.captureRing()
    this.drawHandles()
  },

  paintFrame() {
    if (!this.ctx || !this.box) return
    if (!this.ring) {
      this.paint()
      return
    }
    this.ctx.setTransform(1, 0, 0, 1, 0, 0)
    this.ctx.putImageData(this.ring, 0, 0)
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    this.drawHandles()
  },

  drawRing() {
    const ctx = this.ctx
    const width = this.box.width
    const height = this.box.height
    const sat = this.data.sat
    const light = this.data.light
    ctx.clearRect(0, 0, width, height)
    const cx = width / 2
    const cy = height / 2
    const outer = width * 0.48
    const inner = width * 0.31
    const mid = (outer + inner) / 2
    ctx.lineWidth = outer - inner
    for (let deg = 0; deg < 360; deg += 1) {
      ctx.beginPath()
      ctx.arc(cx, cy, mid, (deg - 0.8) * Math.PI / 180, (deg + 1.4) * Math.PI / 180)
      ctx.strokeStyle = colorOf(deg, sat, light)
      ctx.stroke()
    }
  },

  captureRing() {
    try {
      this.ring = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height)
    } catch (err) {
      this.ring = null
    }
  },

  drawHandles() {
    this.drawHandle(this.data.yours, '#ffffff', '#000000')
    if (this.data.locked) this.drawHandle(this.data.target, '#111111', '#ffffff')
  },

  drawHandle(hue, fill, stroke) {
    const ctx = this.ctx
    const width = this.box.width
    const cx = width / 2
    const cy = this.box.height / 2
    const ang = hue * Math.PI / 180
    const cos = Math.cos(ang)
    const sin = Math.sin(ang)
    const inner = width * 0.33
    const mid = width * 0.395
    const x0 = cx + cos * inner
    const y0 = cy + sin * inner
    const x1 = cx + cos * mid
    const y1 = cy + sin * mid
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x0, y0)
    ctx.lineTo(x1, y1)
    ctx.lineWidth = 8
    ctx.strokeStyle = stroke
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x0, y0)
    ctx.lineTo(x1, y1)
    ctx.lineWidth = 4
    ctx.strokeStyle = fill
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(x1, y1, 12, 0, Math.PI * 2)
    ctx.fillStyle = fill
    ctx.fill()
    ctx.lineWidth = 3
    ctx.strokeStyle = stroke
    ctx.stroke()
  },

  onTouchStart(event) {
    if (this.data.phase !== 'play' || this.data.locked) return
    const point = this.pointOf(event)
    if (!point) return
    if (point.dist < point.radius * 0.42 || point.dist > point.radius * 1.08) return
    this.dragging = true
    this.applyHue(point.dx, point.dy)
  },

  onTouchMove(event) {
    if (!this.dragging) return
    const point = this.pointOf(event)
    if (!point) return
    this.applyHue(point.dx, point.dy)
  },

  onTouchEnd() {
    this.dragging = false
  },

  pointOf(event) {
    const touch = (event.touches && event.touches[0]) || (event.changedTouches && event.changedTouches[0])
    const rect = this.rect
    if (!touch || !rect || !rect.width) return null
    const x = touch.clientX - rect.left
    const y = touch.clientY - rect.top
    const dx = x - rect.width / 2
    const dy = y - rect.height / 2
    return {
      dx,
      dy,
      dist: Math.sqrt(dx * dx + dy * dy),
      radius: rect.width / 2
    }
  },

  applyHue(dx, dy) {
    let hue = Math.atan2(dy, dx) * 180 / Math.PI
    if (hue < 0) hue += 360
    if (Math.abs(hue - this.hue) < 0.35) return
    this.hue = hue
    this.setData({
      yours: hue,
      yoursColor: colorOf(hue, this.data.sat, this.data.light)
    })
    this.paintFrame()
  },

  onAction() {
    if (this.data.phase === 'result') {
      this.scores = []
      this.setData(Object.assign({ rounds: [] }, this.fresh(0)), () => this.mountWheel())
      return
    }
    if (!this.data.locked) {
      this.lock()
      return
    }
    if (this.data.index + 1 >= TOTAL) {
      this.showResult()
      return
    }
    const index = this.data.index + 1
    this.setData(this.fresh(index), () => this.paint())
  },

  lock() {
    const diff = hueDiff(this.data.yours, this.data.target)
    const score = scoreOf(diff)
    const rounds = this.scores.concat([{
      n: this.scores.length + 1,
      diff: Math.round(diff),
      score
    }])
    this.scores = rounds
    const last = this.data.index + 1 >= TOTAL
    this.dragging = false
    this.setData({
      locked: true,
      diff: Math.round(diff),
      score,
      rounds,
      actionText: last ? '看结果' : '下一题'
    }, () => this.paintFrame())
    wx.vibrateShort()
  },

  showResult() {
    const rounds = this.scores
    const average = Math.round(rounds.reduce((sum, item) => sum + item.score, 0) / rounds.length)
    const best = remember(average)
    this.dragging = false
    this.setData({
      phase: 'result',
      rounds,
      average,
      summary: summaryOf(average),
      bestText: best ? String(best) : '',
      actionText: '再来一局'
    })
  }
})

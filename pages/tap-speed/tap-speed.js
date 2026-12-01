const DURATIONS = [
  { label: '5秒', sec: 5 },
  { label: '10秒', sec: 10 },
  { label: '15秒', sec: 15 },
  { label: '30秒', sec: 30 }
]

const BEST_KEY = 'pocket-tools-tap-best'
const SOUND_KEY = 'pocket-tools-tap-sound'
const STAMP_KEY = 'pocket-tools-tap-stamps'
const CLICK_SRC = '/assets/tap/click.mp3'
const CLICK_POOL = 4
const DEFAULT_SEC = 10

const RANK_LADDER = [
  { text: '手和脑子在开会', min: 0 },
  { text: '正常人类的极限', min: 4 },
  { text: '手比嘴快', min: 6 },
  { text: '办公室第一快', min: 8 },
  { text: '建议去电竞队报到', min: 10 },
  { text: '检测到非人类', min: 12 }
]

function readBests() {
  try {
    const data = wx.getStorageSync(BEST_KEY)
    if (data && typeof data === 'object') return data
  } catch (err) {}
  return {}
}

function bestOf(sec) {
  const value = readBests()[sec]
  return typeof value === 'number' && value > 0 ? value : 0
}

function bestTextOf(sec) {
  const best = bestOf(sec)
  return best ? best.toFixed(1) : ''
}

function rankOf(cps) {
  if (cps >= 12) return '检测到非人类'
  if (cps >= 10) return '建议去电竞队报到'
  if (cps >= 8) return '办公室第一快'
  if (cps >= 6) return '手比嘴快'
  if (cps >= 4) return '正常人类的极限'
  return '手和脑子在开会'
}

function knownRank(text) {
  for (let i = 0; i < RANK_LADDER.length; i++) {
    if (RANK_LADDER[i].text === text) return true
  }
  return false
}

function readStamps() {
  try {
    const data = wx.getStorageSync(STAMP_KEY)
    if (!Array.isArray(data)) return []
    const out = []
    const seen = Object.create(null)
    for (let i = 0; i < data.length; i++) {
      const text = data[i]
      if (!knownRank(text) || seen[text]) continue
      seen[text] = true
      out.push(text)
    }
    return out
  } catch (err) {
    return []
  }
}

function unlockStamps(cps) {
  const prev = readStamps()
  const have = Object.create(null)
  for (let i = 0; i < prev.length; i++) have[prev[i]] = true
  const next = prev.slice()
  let topFresh = ''
  for (let i = 0; i < RANK_LADDER.length; i++) {
    const item = RANK_LADDER[i]
    if (cps < item.min || have[item.text]) continue
    have[item.text] = true
    topFresh = item.text
    next.push(item.text)
  }
  const fresh = Object.create(null)
  if (topFresh) fresh[topFresh] = true
  if (next.length !== prev.length) {
    try {
      wx.setStorageSync(STAMP_KEY, next)
    } catch (err) {}
  }
  return { fresh: fresh, unlocked: next }
}

function stampBoard(unlocked, fresh) {
  const have = Object.create(null)
  for (let i = 0; i < unlocked.length; i++) have[unlocked[i]] = true
  const board = []
  for (let i = 0; i < RANK_LADDER.length; i++) {
    const text = RANK_LADDER[i].text
    board.push({
      text: text,
      unlocked: !!have[text],
      fresh: !!(fresh && fresh[text])
    })
  }
  return board
}

function ghostTapsFor(bestCps, sec) {
  const tenths = Math.round(bestCps * 10)
  if (!(tenths > 0) || !(sec > 0)) return 0
  return Math.max(0, Math.round((tenths * sec) / 10))
}

function ghostVerdict(taps, ghostN) {
  if (!(ghostN > 0)) return ''
  if (taps > ghostN) return '超过自己的最好成绩了'
  if (taps === ghostN) return '刚好追平最好成绩'
  return '还没超过最好成绩'
}

function touchKey(touch) {
  return String(touch.identifier)
}

function fingersAlreadyDown(event) {
  const changed = Object.create(null)
  const incoming = event.changedTouches || []
  for (let i = 0; i < incoming.length; i++) changed[touchKey(incoming[i])] = true
  const prior = []
  const touches = event.touches || []
  for (let i = 0; i < touches.length; i++) {
    const key = touchKey(touches[i])
    if (!changed[key]) prior.push(key)
  }
  return prior
}

function remember(sec, cps) {
  const all = readBests()
  const prev = typeof all[sec] === 'number' ? all[sec] : 0
  const best = Math.round(Math.max(prev, cps) * 10) / 10
  if (best > prev) {
    all[sec] = best
    wx.setStorageSync(BEST_KEY, all)
  }
  return best
}

Page({
  data: {
    durations: DURATIONS,
    sec: DEFAULT_SEC,
    phase: 'idle',
    countNum: 3,
    taps: 0,
    remainText: DEFAULT_SEC.toFixed(1),
    cpsText: '0.0',
    rank: '',
    bestText: '',
    soundOn: true,
    pressing: false,
    fx: '',
    rippleX: 0,
    rippleY: 0,
    ghostOn: false,
    ghostTarget: 0,
    ghostNote: '',
    stamps: []
  },

  onLoad() {
    this.taps = 0
    this.pressing = false
    this.fx = ''
    this.padRect = null
    this.rippleAt = null
    this.ghostN = 0
    this.resetPointers()
    this.clickPool = []
    this.clickIndex = 0
    let soundOn = true
    try {
      const saved = wx.getStorageSync(SOUND_KEY)
      if (saved === false || saved === true) soundOn = saved
    } catch (err) {}
    this.soundEnabled = soundOn
    this.setData({
      bestText: bestTextOf(DEFAULT_SEC),
      soundOn
    })
    if (soundOn) this.ensureClickPool()
  },

  onHide() {
    if (this.data.phase === 'count' || this.data.phase === 'run') this.abort()
  },

  onUnload() {
    this.clearTimers()
    this.destroyClickPool()
    wx.setKeepScreenOn({ keepScreenOn: false })
  },

  ensureClickPool() {
    if (this.clickPool && this.clickPool.length) return
    this.clickPool = []
    for (let i = 0; i < CLICK_POOL; i++) {
      const audio = wx.createInnerAudioContext()
      audio.src = CLICK_SRC
      audio.obeyMuteSwitch = false
      this.clickPool.push(audio)
    }
    this.clickIndex = 0
  },

  destroyClickPool() {
    if (!this.clickPool) return
    for (let i = 0; i < this.clickPool.length; i++) {
      this.clickPool[i].stop()
      this.clickPool[i].destroy()
    }
    this.clickPool = []
  },

  playClick() {
    if (!this.soundEnabled) return
    this.ensureClickPool()
    if (!this.clickPool.length) return
    const audio = this.clickPool[this.clickIndex]
    this.clickIndex = (this.clickIndex + 1) % this.clickPool.length
    try {
      audio.stop()
      audio.seek(0)
      audio.play()
    } catch (err) {}
  },

  onToggleSound() {
    const soundOn = !this.soundEnabled
    this.soundEnabled = soundOn
    this.setData({ soundOn })
    try {
      wx.setStorageSync(SOUND_KEY, soundOn)
    } catch (err) {}
    if (soundOn) {
      this.ensureClickPool()
      this.playClick()
    } else {
      this.destroyClickPool()
    }
  },

  clearTimers() {
    clearTimeout(this.countTimer)
    clearInterval(this.timer)
    clearTimeout(this.endTimer)
    this.countTimer = null
    this.timer = null
    this.endTimer = null
  },

  resetPointers() {
    this.downIds = Object.create(null)
    this.activeId = null
  },

  abort() {
    this.clearTimers()
    wx.setKeepScreenOn({ keepScreenOn: false })
    this.taps = 0
    this.pressing = false
    this.ghostN = 0
    this.resetPointers()
    this.setData({ phase: 'idle', taps: 0, pressing: false, ghostOn: false, ghostTarget: 0, ghostNote: '' })
  },

  onPick(event) {
    if (this.data.phase === 'count' || this.data.phase === 'run') return
    const sec = Number(event.currentTarget.dataset.sec)
    if (!sec || sec === this.data.sec) return
    this.clearTimers()
    this.taps = 0
    this.resetPointers()
    this.setData({
      sec,
      phase: 'idle',
      taps: 0,
      remainText: sec.toFixed(1),
      bestText: bestTextOf(sec)
    })
  },

  onStart() {
    if (this.data.phase === 'count' || this.data.phase === 'run') return
    this.beginCount(3)
  },

  beginCount(num) {
    this.clearTimers()
    wx.setKeepScreenOn({ keepScreenOn: true })
    this.taps = 0
    this.setData({ phase: 'count', countNum: num, taps: 0 })
    this.countTimer = setTimeout(() => {
      if (num > 1) this.beginCount(num - 1)
      else this.beginRun()
    }, 1000)
  },

  beginRun() {
    const ms = this.data.sec * 1000
    const bestCps = bestOf(this.data.sec)
    // Fixed before the first tap, so a record written at the buzzer cannot become this round's shadow.
    this.ghostN = bestCps > 0 ? ghostTapsFor(bestCps, this.data.sec) : 0
    if (!(this.ghostN > 0)) this.ghostN = 0
    this.pressing = false
    this.fx = ''
    this.padRect = null
    this.rippleAt = null
    this.endAt = Date.now() + ms
    this.taps = 0
    this.resetPointers()
    this.setData({
      phase: 'run',
      taps: 0,
      remainText: this.data.sec.toFixed(1),
      pressing: false,
      fx: '',
      ghostOn: this.ghostN > 0,
      ghostTarget: this.ghostN,
      ghostNote: ''
    }, () => this.measurePad())
    this.timer = setInterval(() => this.tick(), 100)
    this.endTimer = setTimeout(() => this.finish(), ms)
  },

  measurePad() {
    wx.createSelectorQuery()
      .select('.pad.run')
      .boundingClientRect((rect) => {
        if (rect) this.padRect = rect
      })
      .exec()
  },

  pointInPad(touch) {
    if (!touch || !this.padRect) return null
    const cx = touch.clientX != null ? touch.clientX : touch.x
    const cy = touch.clientY != null ? touch.clientY : touch.y
    if (typeof cx !== 'number' || typeof cy !== 'number') return null
    return {
      x: Math.round(cx - this.padRect.left),
      y: Math.round(cy - this.padRect.top)
    }
  },

  tick() {
    if (this.data.phase !== 'run') return
    const left = this.endAt - Date.now()
    if (left <= 0) {
      this.finish()
      return
    }
    const remainText = (left / 1000).toFixed(1)
    if (remainText !== this.data.remainText) this.setData({ remainText })
  },

  // One score: the first finger to land on an empty pad, counted once when that finger lifts.
  // Extra fingers add nothing, and a finger that stays down does not repeat.
  onPointerDown(event) {
    if (this.data.phase !== 'run') return
    if (Date.now() >= this.endAt) {
      this.finish()
      return
    }
    if (!this.downIds) this.resetPointers()
    const changed = event.changedTouches || []
    const occupied = Object.keys(this.downIds).length > 0 || fingersAlreadyDown(event).length > 0
    let claimed = false
    if (this.activeId == null && !occupied && changed.length) {
      this.activeId = touchKey(changed[0])
      this.rippleAt = this.pointInPad(changed[0])
      claimed = true
    }
    for (let i = 0; i < changed.length; i++) this.downIds[touchKey(changed[i])] = true
    if (!claimed) return
    this.pressing = true
    this.setData({ pressing: true })
    if (!this.padRect) this.measurePad()
  },

  onPointerUp(event) {
    if (!this.downIds) this.resetPointers()
    const changed = event.changedTouches || []
    let released = false
    let releasedTouch = null
    for (let i = 0; i < changed.length; i++) {
      const key = touchKey(changed[i])
      delete this.downIds[key]
      if (this.activeId != null && key === this.activeId) {
        this.activeId = null
        released = true
        releasedTouch = changed[i]
      }
    }
    if (!released) return
    const wasDown = this.pressing
    this.pressing = false
    if (this.data.phase !== 'run') {
      if (wasDown) this.setData({ pressing: false })
      return
    }
    if (Date.now() >= this.endAt) {
      this.finish()
      return
    }
    const point = this.rippleAt || this.pointInPad(releasedTouch)
    this.rippleAt = null
    this.taps += 1
    this.fx = this.fx === 'a' ? 'b' : 'a'
    const patch = {
      taps: this.taps,
      pressing: false,
      fx: this.fx
    }
    if (point) {
      patch.rippleX = point.x
      patch.rippleY = point.y
    }
    this.setData(patch)
    this.playClick()
  },

  onPointerCancel(event) {
    if (!this.downIds) this.resetPointers()
    const changed = event.changedTouches || []
    let dropped = false
    for (let i = 0; i < changed.length; i++) {
      const key = touchKey(changed[i])
      delete this.downIds[key]
      if (this.activeId != null && key === this.activeId) {
        this.activeId = null
        dropped = true
      }
    }
    if (!dropped) return
    this.pressing = false
    this.setData({ pressing: false })
  },

  finish() {
    if (this.data.phase === 'done') return
    this.clearTimers()
    wx.setKeepScreenOn({ keepScreenOn: false })
    this.resetPointers()
    this.pressing = false
    this.fx = ''
    const taps = this.taps
    const cps = taps / this.data.sec
    const ghostN = this.ghostN || 0
    const ghostNote = ghostVerdict(taps, ghostN)
    const best = remember(this.data.sec, cps)
    const gained = unlockStamps(cps)
    this.setData({
      phase: 'done',
      taps,
      cpsText: cps.toFixed(1),
      rank: rankOf(cps),
      bestText: best ? best.toFixed(1) : '',
      pressing: false,
      fx: '',
      ghostNote,
      stamps: stampBoard(gained.unlocked, gained.fresh)
    })
    wx.vibrateShort()
  }
})

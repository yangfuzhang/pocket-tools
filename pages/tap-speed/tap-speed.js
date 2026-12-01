const DURATIONS = [
  { label: '5秒', sec: 5 },
  { label: '10秒', sec: 10 },
  { label: '15秒', sec: 15 },
  { label: '30秒', sec: 30 }
]

const BEST_KEY = 'pocket-tools-tap-best'
const SOUND_KEY = 'pocket-tools-tap-sound'
const CLICK_SRC = '/assets/tap/click.mp3'
const CLICK_POOL = 4
const DEFAULT_SEC = 10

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
    soundOn: true
  },

  onLoad() {
    this.taps = 0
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
    this.resetPointers()
    this.setData({ phase: 'idle', taps: 0 })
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
    this.endAt = Date.now() + ms
    this.taps = 0
    this.resetPointers()
    this.setData({
      phase: 'run',
      taps: 0,
      remainText: this.data.sec.toFixed(1)
    })
    this.timer = setInterval(() => this.tick(), 100)
    this.endTimer = setTimeout(() => this.finish(), ms)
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
    if (this.activeId == null && !occupied && changed.length) {
      this.activeId = touchKey(changed[0])
    }
    for (let i = 0; i < changed.length; i++) this.downIds[touchKey(changed[i])] = true
  },

  onPointerUp(event) {
    if (!this.downIds) this.resetPointers()
    const changed = event.changedTouches || []
    let released = false
    for (let i = 0; i < changed.length; i++) {
      const key = touchKey(changed[i])
      delete this.downIds[key]
      if (this.activeId != null && key === this.activeId) {
        this.activeId = null
        released = true
      }
    }
    if (!released || this.data.phase !== 'run') return
    if (Date.now() >= this.endAt) {
      this.finish()
      return
    }
    this.taps += 1
    this.setData({ taps: this.taps })
    this.playClick()
  },

  onPointerCancel(event) {
    if (!this.downIds) this.resetPointers()
    const changed = event.changedTouches || []
    for (let i = 0; i < changed.length; i++) {
      const key = touchKey(changed[i])
      delete this.downIds[key]
      if (this.activeId != null && key === this.activeId) this.activeId = null
    }
  },

  finish() {
    if (this.data.phase === 'done') return
    this.clearTimers()
    wx.setKeepScreenOn({ keepScreenOn: false })
    this.resetPointers()
    const taps = this.taps
    const cps = taps / this.data.sec
    const best = remember(this.data.sec, cps)
    this.setData({
      phase: 'done',
      taps,
      cpsText: cps.toFixed(1),
      rank: rankOf(cps),
      bestText: best ? best.toFixed(1) : ''
    })
    wx.vibrateShort()
  }
})

const PRESETS = [
  { label: '1分钟', ms: 60 * 1000 },
  { label: '5分钟', ms: 5 * 60 * 1000 },
  { label: '10分钟', ms: 10 * 60 * 1000 },
  { label: '25分钟', ms: 25 * 60 * 1000 },
  { label: '1小时', ms: 60 * 60 * 1000 },
  { label: '2小时', ms: 2 * 60 * 60 * 1000 },
  { label: '4小时', ms: 4 * 60 * 60 * 1000 },
  { label: '8小时', ms: 8 * 60 * 60 * 1000 }
]

const DEFAULT_MS = 25 * 60 * 1000
const FLIP_MS = 560

function range(length) {
  const list = []
  for (let i = 0; i < length; i++) list.push(i < 10 ? '0' + i : '' + i)
  return list
}

function secondsOf(ms) {
  return ms <= 0 ? 0 : Math.ceil(ms / 1000)
}

function pad(value) {
  return (value < 10 ? '0' : '') + value
}

function clockLabel(ms) {
  const total = Math.floor(ms / 1000)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  return pad(hours) + ':' + pad(minutes) + ':' + pad(seconds)
}

function pickerValueOf(ms) {
  const total = Math.floor(ms / 1000)
  return [
    Math.min(23, Math.floor(total / 3600)),
    Math.floor((total % 3600) / 60),
    total % 60
  ]
}

function splitDigits(ms, forceHours) {
  const total = secondsOf(ms)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const showHours = forceHours || hours > 0
  const text = (showHours ? pad(hours) : '') + pad(minutes) + pad(seconds)
  const keys = showHours
    ? ['h0', 'h1', 'm0', 'm1', 's0', 's1']
    : ['m0', 'm1', 's0', 's1']
  return text.split('').map((value, index) => ({ key: keys[index], value }))
}

function toGroups(digits) {
  const groups = []
  for (let i = 0; i < digits.length; i += 2) {
    groups.push({
      key: digits[i].key,
      digits: [digits[i], digits[i + 1]]
    })
  }
  return groups
}

function settle(list) {
  return list.map((item) => ({
    key: item.key,
    curr: item.curr,
    prev: item.curr,
    flip: false
  }))
}

Page({
  data: {
    presets: PRESETS,
    pickerRange: [range(24), range(60), range(60)],
    pickerValue: pickerValueOf(DEFAULT_MS),
    duration: DEFAULT_MS,
    remaining: DEFAULT_MS,
    digits: [],
    groups: [],
    showHours: false,
    running: false,
    finished: false,
    full: false,
    showExit: false,
    customOn: false,
    customLabel: clockLabel(DEFAULT_MS),
    actionText: '开始',
    showAd: true,
    statusBarHeight: 20,
    navBarHeight: 44
  },

  onLoad() {
    const windowInfo = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    const menu = wx.getMenuButtonBoundingClientRect()
    const statusBarHeight = windowInfo.statusBarHeight || 20
    let navBarHeight = (menu.top - statusBarHeight) * 2 + menu.height
    if (!navBarHeight || navBarHeight < 32) navBarHeight = 44
    this.shownSecond = secondsOf(DEFAULT_MS)
    this.setData({ statusBarHeight, navBarHeight })
    this.updateClock(DEFAULT_MS, false)
  },

  onShow() {
    if (this.data.full) this.setOrientation('landscape')
    if (!this.data.running || !this.endAt) return
    this.tick()
    if (this.data.running) this.arm()
  },

  onHide() {
    this.clearTick()
    this.settleDigits()
  },

  onUnload() {
    this.clearTick()
    this.settleDigits()
    this.setOrientation('portrait')
    wx.setKeepScreenOn({ keepScreenOn: false })
  },

  setOrientation(orientation) {
    if (!wx.setPageOrientation) return
    wx.setPageOrientation({ orientation })
  },

  sync(patch, animate) {
    const remaining = patch.remaining != null ? patch.remaining : this.data.remaining
    const duration = patch.duration != null ? patch.duration : this.data.duration
    const running = patch.running != null ? patch.running : this.data.running
    const finished = patch.finished != null ? patch.finished : this.data.finished
    let actionText = '开始'
    if (finished) actionText = '再来一次'
    else if (!running && remaining < duration) actionText = '继续'

    this.setData(Object.assign({}, patch, {
      actionText,
      customOn: !PRESETS.some((item) => item.ms === duration),
      customLabel: clockLabel(duration),
      pickerValue: pickerValueOf(duration)
    }))
    this.updateClock(remaining, !!animate)
  },

  updateClock(ms, animate) {
    const next = splitDigits(ms, this.data.full)
    const prev = this.data.digits
    const second = secondsOf(ms)
    const sameShape = prev.length === next.length && prev.every((item, index) => item.key === next[index].key)

    if (!animate || !sameShape) {
      const digits = next.map((item) => ({
        key: item.key,
        curr: item.value,
        prev: item.value,
        flip: false
      }))
      this.shownSecond = second
      this.setData({
        digits,
        groups: toGroups(digits),
        showHours: next.length > 4
      })
      return
    }

    if (second === this.shownSecond) return
    this.shownSecond = second

    const digits = next.map((item, index) => {
      const old = prev[index]
      if (old.curr === item.value) {
        return { key: item.key, curr: item.value, prev: old.curr, flip: false }
      }
      return { key: item.key, curr: item.value, prev: old.curr, flip: true }
    })
    this.setData({
      digits,
      groups: toGroups(digits),
      showHours: next.length > 4
    })
    clearTimeout(this.flipTimer)
    this.flipTimer = setTimeout(() => this.settleDigits(), FLIP_MS)
  },

  settleDigits() {
    clearTimeout(this.flipTimer)
    if (!this.data.digits.some((item) => item.flip)) return
    const digits = settle(this.data.digits)
    this.setData({
      digits,
      groups: toGroups(digits)
    })
  },

  arm() {
    this.clearTick()
    this.timer = setInterval(() => this.tick(), 200)
    wx.setKeepScreenOn({ keepScreenOn: true })
  },

  clearTick() {
    if (!this.timer) return
    clearInterval(this.timer)
    this.timer = null
  },

  releaseScreen() {
    if (this.data.full) return
    wx.setKeepScreenOn({ keepScreenOn: false })
  },

  tick() {
    const remaining = Math.max(0, this.endAt - Date.now())
    if (remaining > 0) {
      if (secondsOf(remaining) !== this.shownSecond) {
        this.sync({ remaining, running: true, finished: false }, true)
      }
      return
    }
    this.clearTick()
    this.endAt = 0
    this.sync({ remaining: 0, running: false, finished: true }, true)
    this.releaseScreen()
    wx.vibrateLong()
  },

  applyDuration(ms) {
    this.clearTick()
    this.endAt = 0
    this.sync({
      duration: ms,
      remaining: ms,
      running: false,
      finished: false
    }, true)
    this.releaseScreen()
  },

  onPick(event) {
    const ms = Number(event.currentTarget.dataset.ms)
    if (!ms) return
    this.applyDuration(ms)
  },

  onCustom(event) {
    const values = event.detail.value.map(Number)
    const ms = ((values[0] * 3600) + (values[1] * 60) + values[2]) * 1000
    if (!ms) {
      wx.showToast({ title: '时间要大于 0', icon: 'none' })
      return
    }
    this.applyDuration(ms)
  },

  onStart() {
    const remaining = this.data.remaining > 0 ? this.data.remaining : this.data.duration
    this.endAt = Date.now() + remaining
    this.sync({ remaining, running: true, finished: false }, true)
    this.arm()
  },

  onPause() {
    this.clearTick()
    const remaining = Math.max(0, this.endAt - Date.now())
    this.sync({ remaining, running: false, finished: false }, true)
    this.releaseScreen()
  },

  onReset() {
    this.clearTick()
    this.endAt = 0
    this.sync({
      remaining: this.data.duration,
      running: false,
      finished: false
    }, true)
    this.releaseScreen()
  },

  paintChrome(full) {
    const background = full ? '#FFFFFF' : '#FAF8F2'
    wx.setNavigationBarColor({
      frontColor: '#000000',
      backgroundColor: background
    })
    wx.setBackgroundColor({
      backgroundColor: background,
      backgroundColorTop: background,
      backgroundColorBottom: background
    })
  },

  onStageTap() {
    if (!this.data.full) return
    this.setData({ showExit: !this.data.showExit })
  },

  onFull() {
    this.setData({ full: true, showExit: false })
    this.paintChrome(true)
    this.setOrientation('landscape')
    this.updateClock(this.data.remaining, false)
    wx.setKeepScreenOn({ keepScreenOn: true })
  },

  onExitFull() {
    this.setData({ full: false, showExit: false })
    this.paintChrome(false)
    this.setOrientation('portrait')
    this.updateClock(this.data.remaining, false)
    if (!this.data.running) wx.setKeepScreenOn({ keepScreenOn: false })
  },

  onBack() {
    wx.navigateBack({
      fail() {
        wx.switchTab({ url: '/pages/index/index' })
      }
    })
  },

  adLoad() {
    console.log('Banner 广告加载成功')
  },

  adError(err) {
    console.error('Banner 广告加载失败', err)
    this.setData({ showAd: false })
  },

  adClose() {
    console.log('Banner 广告关闭')
    this.setData({ showAd: false })
  }
})

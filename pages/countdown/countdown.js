const PRESETS = [
  { label: '1分钟', ms: 60 * 1000 },
  { label: '5分钟', ms: 5 * 60 * 1000 },
  { label: '10分钟', ms: 10 * 60 * 1000 },
  { label: '30分钟', ms: 30 * 60 * 1000 },
  { label: '1小时', ms: 60 * 60 * 1000 },
  { label: '2小时', ms: 2 * 60 * 60 * 1000 },
  { label: '4小时', ms: 4 * 60 * 60 * 1000 },
  { label: '8小时', ms: 8 * 60 * 60 * 1000 }
]

const THEMES = [
  { id: 'ink', name: '墨色', bg: '#1A1A1A', fg: '#FAF8F2' },
  { id: 'cream', name: '奶油', bg: '#FAF8F2', fg: '#1A1A1A' },
  { id: 'amber', name: '黄标', bg: '#FEBF03', fg: '#1A1A1A' },
  { id: 'paper', name: '纸白', bg: '#FFFFFF', fg: '#1A1A1A' },
  { id: 'navy', name: '深蓝', bg: '#1B3A4B', fg: '#FAF8F2' },
  { id: 'pine', name: '松绿', bg: '#1F3D2B', fg: '#FAF8F2' }
]

const BG_COLORS = [
  '#1A1A1A',
  '#1F2A44',
  '#1B3A4B',
  '#1F3D2B',
  '#3D2B1F',
  '#FFFFFF',
  '#FAF8F2',
  '#FEBF03'
]

const FG_COLORS = [
  '#1A1A1A',
  '#1F2A44',
  '#3D2B1F',
  '#FAF8F2',
  '#FFFFFF',
  '#FEBF03'
]

const FG_FOR_LIGHT_BG = ['#1A1A1A', '#1F2A44', '#3D2B1F', '#FAF8F2', '#FFFFFF', '#FEBF03']
const FG_FOR_DARK_BG = ['#FAF8F2', '#FFFFFF', '#FEBF03', '#1A1A1A', '#1F2A44', '#3D2B1F']
const BG_FOR_DARK_FG = ['#FAF8F2', '#FFFFFF', '#FEBF03', '#1A1A1A', '#1F2A44', '#1B3A4B', '#1F3D2B', '#3D2B1F']
const BG_FOR_LIGHT_FG = ['#1A1A1A', '#1F2A44', '#1B3A4B', '#1F3D2B', '#3D2B1F', '#FFFFFF', '#FAF8F2', '#FEBF03']

const DEFAULT_MS = 30 * 60 * 1000
const FLIP_MS = 560
const THEME_KEY = 'pocket-tools-countdown-theme'
const LEGACY_COLOR_KEY = 'pocket-tools-countdown-digit-bg'
const DEFAULT_BG = '#1A1A1A'
const DEFAULT_FG = '#FAF8F2'
const MIN_CONTRAST = 4.5
const PAGE_BG = '#FAF8F2'
const FULL_BG = '#FFFFFF'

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

function parseHex(hex) {
  const value = hex.replace('#', '')
  const full = value.length === 3
    ? value.split('').map((ch) => ch + ch).join('')
    : value
  const num = parseInt(full, 16)
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  }
}

function toHex(r, g, b) {
  const part = (n) => {
    const text = Math.max(0, Math.min(255, Math.round(n))).toString(16)
    return text.length === 1 ? '0' + text : text
  }
  return '#' + part(r) + part(g) + part(b)
}

function normalize(hex) {
  if (typeof hex !== 'string') return ''
  let value = hex.trim().toUpperCase()
  if (!value) return ''
  if (value.charAt(0) !== '#') value = '#' + value
  if (/^#[0-9A-F]{3}$/.test(value)) {
    value = '#' + value.charAt(1) + value.charAt(1) + value.charAt(2) + value.charAt(2) + value.charAt(3) + value.charAt(3)
  }
  if (!/^#[0-9A-F]{6}$/.test(value)) return ''
  return value
}

function channel(c) {
  const s = c / 255
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}

function luminance(hex) {
  const { r, g, b } = parseHex(hex)
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function contrast(a, b) {
  const left = luminance(a)
  const right = luminance(b)
  const lighter = left > right ? left : right
  const darker = left > right ? right : left
  return (lighter + 0.05) / (darker + 0.05)
}

function bottomOf(hex) {
  const { r, g, b } = parseHex(hex)
  return toHex(r * 0.82, g * 0.82, b * 0.82)
}

function readable(fg, bg) {
  if (!fg || !bg) return false
  return contrast(fg, bg) >= MIN_CONTRAST && contrast(fg, bottomOf(bg)) >= MIN_CONTRAST
}

function hingeOf(fg) {
  const { r, g, b } = parseHex(fg)
  return 'rgba(' + r + ',' + g + ',' + b + ',0.72)'
}

function inkOn(bg) {
  if (contrast('#1A1A1A', bg) >= MIN_CONTRAST) return '#1A1A1A'
  return '#FAF8F2'
}

function pairFg(bg) {
  const order = luminance(bg) >= 0.4 ? FG_FOR_LIGHT_BG : FG_FOR_DARK_BG
  for (let i = 0; i < order.length; i++) {
    if (readable(order[i], bg)) return order[i]
  }
  let pick = FG_COLORS[0]
  let score = -1
  for (let i = 0; i < FG_COLORS.length; i++) {
    const ratio = Math.min(contrast(FG_COLORS[i], bg), contrast(FG_COLORS[i], bottomOf(bg)))
    if (ratio > score) {
      score = ratio
      pick = FG_COLORS[i]
    }
  }
  return pick
}

function pairBg(fg) {
  const order = luminance(fg) >= 0.4 ? BG_FOR_LIGHT_FG : BG_FOR_DARK_FG
  for (let i = 0; i < order.length; i++) {
    if (readable(fg, order[i])) return order[i]
  }
  let pick = BG_COLORS[0]
  let score = -1
  for (let i = 0; i < BG_COLORS.length; i++) {
    const ratio = Math.min(contrast(fg, BG_COLORS[i]), contrast(fg, bottomOf(BG_COLORS[i])))
    if (ratio > score) {
      score = ratio
      pick = BG_COLORS[i]
    }
  }
  return pick
}

function buildTheme(bg, fg) {
  const { r, g, b } = parseHex(bg)
  let activeTheme = ''
  for (let i = 0; i < THEMES.length; i++) {
    if (THEMES[i].bg === bg && THEMES[i].fg === fg) {
      activeTheme = THEMES[i].id
      break
    }
  }
  return {
    digitTopBg: bg,
    digitBottomBg: toHex(r * 0.82, g * 0.82, b * 0.82),
    digitFg: fg,
    activeTheme,
    hingeColor: hingeOf(fg),
    stageInk: inkOn(FULL_BG),
    pageInk: inkOn(PAGE_BG)
  }
}

function resolveTheme(bg, fg) {
  const top = normalize(bg) || DEFAULT_BG
  const ink = normalize(fg)
  if (ink && readable(ink, top)) return buildTheme(top, ink)
  return buildTheme(top, pairFg(top))
}

function readSavedTheme() {
  const saved = wx.getStorageSync(THEME_KEY)
  if (saved && typeof saved === 'object' && saved.bg) {
    return { bg: saved.bg, fg: saved.fg || '' }
  }
  const legacy = wx.getStorageSync(LEGACY_COLOR_KEY)
  if (typeof legacy === 'string' && legacy) return { bg: legacy, fg: '' }
  return null
}

function textChoices() {
  const list = []
  for (let i = 0; i < FG_COLORS.length; i++) {
    const value = FG_COLORS[i]
    list.push({
      value,
      plate: readable(value, PAGE_BG) ? PAGE_BG : DEFAULT_BG
    })
  }
  return list
}

function bgChoices() {
  const list = []
  for (let i = 0; i < BG_COLORS.length; i++) list.push({ value: BG_COLORS[i] })
  return list
}

Page({
  data: {
    presets: PRESETS,
    themes: THEMES,
    bgColors: bgChoices(),
    fgColors: textChoices(),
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
    showThemePanel: false,
    digitTopBg: DEFAULT_BG,
    digitBottomBg: '#151515',
    digitFg: DEFAULT_FG,
    activeTheme: 'ink',
    hingeColor: 'rgba(250,248,242,0.72)',
    stageInk: '#1A1A1A',
    pageInk: '#1A1A1A',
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
    const saved = readSavedTheme()
    const theme = saved ? resolveTheme(saved.bg, saved.fg) : resolveTheme(DEFAULT_BG, DEFAULT_FG)
    this.setData(Object.assign({ statusBarHeight, navBarHeight }, theme))
    this.persistTheme(theme)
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
    const background = full ? FULL_BG : PAGE_BG
    const ink = inkOn(background)
    wx.setNavigationBarColor({
      frontColor: ink === '#1A1A1A' ? '#000000' : '#ffffff',
      backgroundColor: background
    })
    wx.setBackgroundColor({
      backgroundColor: background,
      backgroundColorTop: background,
      backgroundColorBottom: background
    })
  },

  persistTheme(theme) {
    const next = {
      bg: theme.digitTopBg,
      fg: theme.digitFg
    }
    const stored = wx.getStorageSync(THEME_KEY)
    if (stored && stored.bg === next.bg && stored.fg === next.fg) return
    wx.setStorageSync(THEME_KEY, next)
  },

  applyTheme(bg, fg) {
    const theme = resolveTheme(bg, fg)
    this.setData(theme)
    this.persistTheme(theme)
  },

  onStageTap() {
    if (!this.data.full) return
    if (this.data.showExit) {
      this.setData({ showExit: false, showThemePanel: false })
      return
    }
    this.setData({ showExit: true })
  },

  onHoldBar() {},

  onToggleTheme() {
    this.setData({ showThemePanel: !this.data.showThemePanel })
  },

  onPickTheme(event) {
    const id = event.currentTarget.dataset.id
    for (let i = 0; i < THEMES.length; i++) {
      if (THEMES[i].id !== id) continue
      this.applyTheme(THEMES[i].bg, THEMES[i].fg)
      return
    }
  },

  onPickBg(event) {
    const bg = normalize(event.currentTarget.dataset.value)
    if (!bg) return
    const fg = readable(this.data.digitFg, bg) ? this.data.digitFg : ''
    this.applyTheme(bg, fg)
  },

  onPickFg(event) {
    const fg = normalize(event.currentTarget.dataset.value)
    if (!fg) return
    const bg = readable(fg, this.data.digitTopBg) ? this.data.digitTopBg : pairBg(fg)
    this.applyTheme(bg, fg)
  },

  onFull() {
    this.setData({ full: true, showExit: false, showThemePanel: false })
    this.paintChrome(true)
    this.setOrientation('landscape')
    this.updateClock(this.data.remaining, false)
    wx.setKeepScreenOn({ keepScreenOn: true })
  },

  onExitFull() {
    this.setData({ full: false, showExit: false, showThemePanel: false })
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

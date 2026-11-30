const KEYS = [
  { d: '1', s: '' },
  { d: '2', s: 'ABC' },
  { d: '3', s: 'DEF' },
  { d: '4', s: 'GHI' },
  { d: '5', s: 'JKL' },
  { d: '6', s: 'MNO' },
  { d: '7', s: 'PQRS' },
  { d: '8', s: 'TUV' },
  { d: '9', s: 'WXYZ' },
  { d: '*', s: '' },
  { d: '0', s: '+' },
  { d: '#', s: '' }
]

const RING_MS = 2600

function formatNumber(raw) {
  const text = String(raw || '').trim()
  const digits = text.replace(/\D/g, '')
  if (digits.length === 11 && digits.charAt(0) === '1') {
    return digits.slice(0, 3) + ' ' + digits.slice(3, 7) + ' ' + digits.slice(7)
  }
  return text
}

function formatDuration(ms) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  const pad = (value) => (value < 10 ? '0' : '') + value
  return pad(minutes) + ':' + pad(seconds)
}

function firstChar(text) {
  const list = Array.from(text)
  return list.length ? list[0] : ''
}

Page({
  data: {
    keys: KEYS,
    name: '王经理',
    number: '13800138000',
    place: '上海 移动',
    calling: false,
    stage: 'ring',
    callName: '',
    callNumber: '',
    callPlace: '',
    initial: '',
    muted: false,
    speaker: false,
    keypadOn: false,
    dialed: '',
    timerText: '00:00',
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
    this.setData({ statusBarHeight, navBarHeight })
    wx.getScreenBrightness({
      success: (res) => {
        this.originBrightness = res.value
      }
    })
  },

  onHide() {
    if (this.data.calling) this.endCall()
  },

  onUnload() {
    this.stopRing()
    clearInterval(this.timer)
    this.timer = null
    wx.setKeepScreenOn({ keepScreenOn: false })
    this.restoreBrightness()
  },

  onName(event) {
    this.setData({ name: event.detail.value })
  },

  onNumber(event) {
    this.setData({ number: event.detail.value })
  },

  onPlace(event) {
    this.setData({ place: event.detail.value })
  },

  onStart() {
    const name = this.data.name.trim()
    const number = formatNumber(this.data.number)
    const place = this.data.place.trim()
    if (!name && !number) {
      wx.showToast({ title: '填写姓名或号码', icon: 'none' })
      return
    }
    this.setData({
      calling: true,
      stage: 'ring',
      callName: name || number,
      callNumber: name ? number : '',
      callPlace: place || '来电',
      initial: firstChar(name),
      muted: false,
      speaker: false,
      keypadOn: false,
      dialed: '',
      timerText: '00:00'
    })
    this.paintChrome(true)
    this.raiseBrightness()
    wx.setKeepScreenOn({ keepScreenOn: true })
    try {
      this.startRing()
    } catch (err) {}
  },

  onAnswer() {
    this.stopRing()
    this.answeredAt = Date.now()
    this.setData({ stage: 'talk', timerText: '00:00' })
    clearInterval(this.timer)
    this.timer = setInterval(() => {
      this.setData({ timerText: formatDuration(Date.now() - this.answeredAt) })
    }, 250)
  },

  onDecline() {
    this.endCall()
  },

  onHangup() {
    this.endCall()
  },

  onMute() {
    this.setData({ muted: !this.data.muted })
  },

  onSpeaker() {
    this.setData({ speaker: !this.data.speaker })
  },

  onKeypad() {
    this.setData({ keypadOn: !this.data.keypadOn })
  },

  onKey(event) {
    const key = event.currentTarget.dataset.key
    if (!key || this.data.dialed.length >= 18) return
    this.setData({ dialed: this.data.dialed + key })
    wx.vibrateShort({ type: 'light' })
  },

  endCall() {
    this.stopRing()
    clearInterval(this.timer)
    this.timer = null
    wx.setKeepScreenOn({ keepScreenOn: false })
    this.restoreBrightness()
    if (!this.data.calling) return
    this.paintChrome(false)
    this.setData({
      calling: false,
      stage: 'ring',
      keypadOn: false,
      dialed: ''
    })
  },

  startRing() {
    this.stopRing()
    const audio = wx.createInnerAudioContext()
    audio.src = '/assets/call/ring.wav'
    audio.loop = true
    audio.obeyMuteSwitch = false
    audio.play()
    this.audio = audio
    const pulse = () => wx.vibrateLong()
    pulse()
    this.vibrateTimer = setInterval(pulse, RING_MS)
  },

  stopRing() {
    if (this.audio) {
      this.audio.stop()
      this.audio.destroy()
      this.audio = null
    }
    clearInterval(this.vibrateTimer)
    this.vibrateTimer = null
  },

  raiseBrightness() {
    const apply = () => wx.setScreenBrightness({ value: 1 })
    if (typeof this.originBrightness === 'number') {
      apply()
      return
    }
    wx.getScreenBrightness({
      success: (res) => {
        this.originBrightness = res.value
        apply()
      },
      fail: apply
    })
  },

  restoreBrightness() {
    if (typeof this.originBrightness !== 'number') return
    wx.setScreenBrightness({ value: this.originBrightness })
  },

  paintChrome(calling) {
    const background = calling ? '#000000' : '#FAF8F2'
    wx.setNavigationBarColor({
      frontColor: calling ? '#ffffff' : '#000000',
      backgroundColor: background
    })
    wx.setBackgroundColor({
      backgroundColor: background,
      backgroundColorTop: background,
      backgroundColorBottom: background
    })
  },

  onBack() {
    if (this.data.calling) {
      this.endCall()
      return
    }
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

const HEX = '0123456789abcdef'
const TICK = 90
const WARN_KEY = 'pocket-tools-hacker-warning'

function hex(length) {
  let text = ''
  for (let i = 0; i < length; i++) text += HEX[Math.floor(Math.random() * 16)]
  return text
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)]
}

function makeLine() {
  const roll = Math.floor(Math.random() * 8)
  if (roll === 0) return '0x' + hex(8) + '  ' + hex(24)
  if (roll === 1) return '> SYNC ' + hex(4) + ' ........ OK'
  if (roll === 2) return 'NODE ' + hex(2) + ':' + hex(4) + '  CHANNEL STABLE'
  if (roll === 3) return 'DECODE ' + (10 + Math.floor(Math.random() * 90)) + '%  ' + hex(12)
  if (roll === 4) return 'HASH ' + hex(16) + '  MATCH'
  if (roll === 5) return 'ROUTE ' + Math.floor(Math.random() * 240) + '.' + Math.floor(Math.random() * 240) + '  ACK'
  if (roll === 6) return pick(['ACCESS GRANTED', 'ROOT SHELL READY', 'UPLINK LOCKED', 'TRACE CLEAN'])
  return 'SYS ' + hex(6) + '::' + hex(6) + '  ' + hex(8)
}

Page({
  data: {
    lines: [],
    blink: true,
    showExit: false,
    warning: false,
    statusBarHeight: 20
  },

  onLoad() {
    const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    const height = info.windowHeight || 667
    this.limit = Math.max(14, Math.floor((height - 36) / 22))
    this.seq = 0
    const lines = []
    for (let i = 0; i < this.limit; i++) lines.push(this.nextLine())
    let warning = false
    try {
      warning = !!wx.getStorageSync(WARN_KEY)
    } catch (err) {}
    this.setData({
      lines,
      warning,
      statusBarHeight: info.statusBarHeight || 20
    })
    wx.setNavigationBarColor({
      frontColor: '#ffffff',
      backgroundColor: '#000000'
    })
    wx.setBackgroundColor({
      backgroundColor: '#000000',
      backgroundColorTop: '#000000',
      backgroundColorBottom: '#000000'
    })
    wx.setKeepScreenOn({ keepScreenOn: true })
    this.start()
  },

  onShow() {
    this.start()
    if (this.data.warning) this.startAlarm()
  },

  onHide() {
    this.stop()
    this.stopAlarm()
  },

  onUnload() {
    this.stop()
    this.stopAlarm()
    wx.setKeepScreenOn({ keepScreenOn: false })
  },

  nextLine() {
    this.seq += 1
    return { id: this.seq, text: makeLine() }
  },

  start() {
    if (this.timer) return
    this.ticks = 0
    this.timer = setInterval(() => {
      const lines = this.data.lines.concat(this.nextLine())
      if (lines.length > this.limit) lines.splice(0, lines.length - this.limit)
      this.ticks += 1
      const patch = { lines }
      if (this.ticks % 5 === 0) patch.blink = !this.data.blink
      this.setData(patch)
    }, TICK)
  },

  stop() {
    if (!this.timer) return
    clearInterval(this.timer)
    this.timer = null
  },

  onToggle() {
    this.setData({ showExit: !this.data.showExit })
  },

  onWarning() {
    const warning = !this.data.warning
    this.setData({ warning })
    try {
      wx.setStorageSync(WARN_KEY, warning ? 1 : 0)
    } catch (err) {}
    if (warning) this.startAlarm()
    else this.stopAlarm()
  },

  startAlarm() {
    this.stopAlarm()
    const audio = wx.createInnerAudioContext()
    audio.src = '/assets/hacker/alarm.wav'
    audio.loop = true
    audio.obeyMuteSwitch = false
    audio.play()
    this.alarm = audio
  },

  stopAlarm() {
    if (!this.alarm) return
    this.alarm.stop()
    this.alarm.destroy()
    this.alarm = null
  },

  onHold() {},

  onBack() {
    wx.navigateBack({
      fail() {
        wx.switchTab({ url: '/pages/index/index' })
      }
    })
  }
})

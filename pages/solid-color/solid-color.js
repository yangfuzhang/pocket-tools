const COLORS = [
  { name: '白', value: '#FFFFFF' },
  { name: '黑', value: '#000000' },
  { name: '红', value: '#FF0000' },
  { name: '绿', value: '#00FF00' },
  { name: '蓝', value: '#0000FF' },
  { name: '黄', value: '#FFFF00' },
  { name: '橙', value: '#FF7F00' },
  { name: '粉', value: '#FF69B4' },
  { name: '灰', value: '#808080' }
]

function isLight(hex) {
  const value = parseInt(hex.slice(1), 16)
  const red = (value >> 16) & 255
  const green = (value >> 8) & 255
  const blue = value & 255
  return (red * 299 + green * 587 + blue * 114) / 1000 > 150
}

Page({
  data: {
    colors: COLORS,
    color: '#FFFFFF',
    showControls: true,
    statusBarHeight: 20
  },

  onLoad() {
    const windowInfo = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    this.setData({
      statusBarHeight: windowInfo.statusBarHeight || 20
    })
    wx.getScreenBrightness({
      success: (res) => {
        this.originBrightness = res.value
      }
    })
    this.applyColor('#FFFFFF')
  },

  onShow() {
    wx.setKeepScreenOn({ keepScreenOn: true })
    wx.setScreenBrightness({ value: 1 })
  },

  onHide() {
    this.restoreScreen()
  },

  onUnload() {
    this.restoreScreen()
  },

  applyColor(color) {
    const light = isLight(color)
    this.setData({ color })
    wx.setNavigationBarColor({
      frontColor: light ? '#000000' : '#ffffff',
      backgroundColor: color
    })
    wx.setBackgroundColor({
      backgroundColor: color,
      backgroundColorTop: color,
      backgroundColorBottom: color
    })
  },

  restoreScreen() {
    wx.setKeepScreenOn({ keepScreenOn: false })
    if (typeof this.originBrightness === 'number') {
      wx.setScreenBrightness({ value: this.originBrightness })
    }
  },

  onToggle() {
    this.setData({
      showControls: !this.data.showControls
    })
  },

  onHold() {},

  onPick(event) {
    const color = event.currentTarget.dataset.value
    if (!color || color === this.data.color) return
    this.applyColor(color)
  },

  onBack() {
    wx.navigateBack({
      fail() {
        wx.switchTab({ url: '/pages/index/index' })
      }
    })
  }
})

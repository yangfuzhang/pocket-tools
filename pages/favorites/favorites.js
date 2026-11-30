const favorites = require('../../utils/favorites')

Page({
  data: {
    tools: []
  },

  onShow() {
    this.setData({
      tools: favorites.list()
    })
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 })
    }
  },

  onOpen(event) {
    const url = event.detail.url
    if (!url) return
    wx.navigateTo({ url })
  }
})

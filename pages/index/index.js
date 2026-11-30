const { getSections } = require('../../data/catalog')

Page({
  data: {
    sections: [],
    showAd: true
  },

  onLoad() {
    this.loadSections()
  },

  onShow() {
    this.loadSections()
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0 })
    }
  },

  loadSections() {
    this.setData({ sections: getSections() })
  },

  onOpen(event) {
    const url = event.detail.url
    if (!url) return
    wx.navigateTo({ url })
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

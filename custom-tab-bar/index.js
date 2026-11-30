Component({
  data: {
    selected: 0,
    list: [
      { pagePath: '/pages/index/index', text: '全部' },
      { pagePath: '/pages/favorites/favorites', text: '收藏' }
    ]
  },

  lifetimes: {
    attached() {
      this.sync()
    }
  },

  pageLifetimes: {
    show() {
      this.sync()
    }
  },

  methods: {
    sync() {
      const pages = getCurrentPages()
      const current = pages[pages.length - 1]
      if (!current) return
      const selected = this.data.list.findIndex((item) => item.pagePath.slice(1) === current.route)
      if (selected >= 0 && selected !== this.data.selected) {
        this.setData({ selected })
      }
    },

    onSwitch(event) {
      const index = Number(event.currentTarget.dataset.index)
      const item = this.data.list[index]
      if (!item || index === this.data.selected) return
      wx.switchTab({ url: item.pagePath })
    }
  }
})

const favorites = require('../../utils/favorites')

Component({
  properties: {
    toolId: {
      type: String,
      value: ''
    },
    // 紧凑版：与页面里 36px 高的一排小按钮对齐
    compact: {
      type: Boolean,
      value: false
    }
  },

  data: {
    active: false
  },

  observers: {
    toolId() {
      this.sync()
    }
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
      const id = this.properties.toolId
      this.setData({
        active: id ? favorites.has(id) : false
      })
    },

    onToggle() {
      const id = this.properties.toolId
      if (!id) return
      this.setData({
        active: favorites.toggle(id)
      })
    }
  }
})

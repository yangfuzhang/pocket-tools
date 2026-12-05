const ICON_SRC = {
  tool: '/assets/icons/tool.png',
  clock: '/assets/icons/clock.png',
  screen: '/assets/icons/screen.png',
  tap: '/assets/icons/tap.png',
  hue: '/assets/icons/hue.png',
  phone: '/assets/icons/phone.png',
  term: '/assets/icons/term.png',
  pour: '/assets/icons/pour.png',
  wuyin: '/assets/icons/wuyin.png'
}

Component({
  properties: {
    tools: {
      type: Array,
      value: []
    }
  },

  data: {
    items: []
  },

  observers: {
    tools() {
      this.normalize()
    }
  },

  lifetimes: {
    attached() {
      this.normalize()
    }
  },

  methods: {
    normalize() {
      const items = (this.data.tools || []).map((tool) => ({
        id: tool.id,
        name: tool.name,
        url: tool.url,
        iconSrc: ICON_SRC[tool.icon] || ICON_SRC.tool
      }))
      this.setData({ items })
    },

    onTap(event) {
      this.triggerEvent('open', {
        url: event.currentTarget.dataset.url
      })
    }
  }
})

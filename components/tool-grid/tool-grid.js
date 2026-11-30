const ICONS = ['tool', 'clock', 'screen', 'tap', 'hue', 'phone', 'term']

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
        icon: ICONS.indexOf(tool.icon) >= 0 ? tool.icon : 'tool'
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

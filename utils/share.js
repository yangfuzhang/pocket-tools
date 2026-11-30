const { getSections } = require('../data/catalog')

const SHARE_IMAGE = '/assets/share/cover.png'
const COVER_ROUTES = {
  'pages/index/index': true,
  'pages/favorites/favorites': true
}

function titleFor(route) {
  const path = '/' + route
  let name = ''
  getSections().forEach((section) => {
    section.tools.forEach((tool) => {
      if (tool.url === path) name = tool.name
    })
  })
  if (name) return name
  if (route === 'pages/favorites/favorites') return '收藏'
  return '我的口袋工具盒'
}

function withCover(route, payload) {
  if (COVER_ROUTES[route]) payload.imageUrl = SHARE_IMAGE
  return payload
}

function currentRoute() {
  const pages = getCurrentPages()
  const current = pages[pages.length - 1]
  return (current && current.route) || 'pages/index/index'
}

function install() {
  if (Page.__pocketShare) return
  const originPage = Page
  Page = function (options) {
    const userOnShow = options.onShow
    options.onShow = function () {
      wx.showShareMenu({
        menus: ['shareAppMessage', 'shareTimeline']
      })
      if (typeof userOnShow === 'function') userOnShow.apply(this, arguments)
    }
    if (typeof options.onShareAppMessage !== 'function') {
      options.onShareAppMessage = function () {
        const route = currentRoute()
        return withCover(route, {
          title: titleFor(route),
          path: '/' + route
        })
      }
    }
    if (typeof options.onShareTimeline !== 'function') {
      options.onShareTimeline = function () {
        const route = currentRoute()
        return withCover(route, {
          title: titleFor(route)
        })
      }
    }
    return originPage(options)
  }
  Page.__pocketShare = true
}

module.exports = {
  install
}

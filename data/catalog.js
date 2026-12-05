// 新增工具：建页面并写入 app.json 的 pages（不要放进 tabBar），
// 再登记到对应分类的 tools，页面顶部放 <favorite-button tool-id="工具 id" />
// icon 可选：tool、clock、screen、tap、hue、phone、term、pour、wuyin
const catalog = [
  {
    id: 'efficiency',
    name: '效率工具',
    tools: [
      { id: 'solid-color', name: '纯色背景', url: '/pages/solid-color/solid-color', icon: 'screen' },
      { id: 'countdown', name: '倒计时', url: '/pages/countdown/countdown', icon: 'clock' }
    ]
  },
  {
    id: 'leisure',
    name: '休闲工具',
    tools: [
      { id: 'incoming-call', name: '模拟来电', url: '/pages/incoming-call/incoming-call', icon: 'phone' },
      { id: 'tap-speed', name: '测手速', url: '/pages/tap-speed/tap-speed', icon: 'tap' },
      { id: 'color-match', name: '颜色匹配', url: '/pages/color-match/color-match', icon: 'hue' },
      { id: 'hacker-screen', name: '黑客屏幕', url: '/pages/hacker-screen/hacker-screen', icon: 'term' },
      { id: 'pour-line', name: '倒水挑战', url: '/pages/pour-line/pour-line', icon: 'pour' },
      { id: 'wuyin', name: '五音工坊', url: '/pages/wuyin/wuyin', icon: 'wuyin' }
    ]
  },
  {
    id: 'design',
    name: '设计工具',
    tools: []
  }
]

function getSections() {
  return catalog
    .filter((section) => section && section.id && section.name)
    .map((section) => ({
      id: section.id,
      name: section.name,
      tools: (section.tools || []).filter((tool) => tool && tool.id && tool.name && tool.url)
    }))
}

function getToolsByIds(ids) {
  const map = {}
  getSections().forEach((section) => {
    section.tools.forEach((tool) => {
      map[tool.id] = tool
    })
  })
  return (ids || []).map((id) => map[id]).filter(Boolean)
}

module.exports = {
  getSections,
  getToolsByIds
}

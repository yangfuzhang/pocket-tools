const { getToolsByIds } = require('../data/catalog')

const KEY = 'pocket-tools-favorites'

function readIds() {
  const stored = wx.getStorageSync(KEY)
  if (!Array.isArray(stored)) return []
  return stored.filter((id) => typeof id === 'string' && id)
}

function has(id) {
  return readIds().indexOf(id) >= 0
}

function toggle(id) {
  const ids = readIds()
  const index = ids.indexOf(id)
  if (index >= 0) {
    ids.splice(index, 1)
    wx.setStorageSync(KEY, ids)
    return false
  }
  ids.unshift(id)
  wx.setStorageSync(KEY, ids)
  return true
}

function list() {
  const ids = readIds()
  const tools = getToolsByIds(ids)
  const validIds = tools.map((tool) => tool.id)
  if (validIds.length !== ids.length) {
    wx.setStorageSync(KEY, validIds)
  }
  return tools
}

module.exports = {
  has,
  toggle,
  list
}

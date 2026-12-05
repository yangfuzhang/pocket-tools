const engine = require('./engine')
const { createSynth } = require('./synth')
const { createBoard, COLORS, MUTED } = require('./grid')

// 行数从 14 改成 13，旧的 80 字符草稿解不出来，换个 key 免得反复读旧值。
// v7：曲库里的《小星星》改过两轮旋律，旧草稿会一直盖住曲库（打开页面读的是草稿，
// 不点曲库就看不到新数据），换 key 让这份过时的草稿失效一次。
// v8：同样的原因，《茉莉花》改成徵调式并按原谱重排过。
const DRAFT_KEY = 'pocket-tools-wuyin-draft-v8'
const PANEL_TITLES = { settings: '设置', lib: '曲库' }
const synth = createSynth()

function windowInfo() {
  return wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
}

// 页面自带原生导航栏：顶部安全区已经包含在导航栏里，不能再加 padding-top。
// 底部用 screenHeight 算，避免 windowHeight 少了导航栏高度导致算成 0。
function pagePads() {
  const info = windowInfo()
  const ww = info.windowWidth || 375
  const sh = info.screenHeight || info.windowHeight || 375
  const sa = info.safeArea || {}
  const insets = info.safeAreaInsets || {}
  let left = Math.max(insets.left || 0, typeof sa.left === 'number' ? sa.left : 0)
  let right = Math.max(insets.right || 0, typeof sa.right === 'number' ? Math.max(0, ww - sa.right) : 0)
  let bottom = insets.bottom || 0
  if (!bottom && typeof sa.bottom === 'number') bottom = Math.max(0, sh - sa.bottom)
  return {
    padL: left + 12,
    padR: right + 12,
    padT: 10,
    padB: bottom + 12
  }
}

Page({
  data: {
    landscape: false,
    padL: 12,
    padR: 12,
    padT: 8,
    padB: 12,
    steps: 8,
    page: 0,
    tabs: [0, 1, 2, 3],
    miniDots: [],
    miniLeft: 0,
    miniWidth: 25,
    playing: false,
    paused: false,
    panel: '',
    panelTitle: '',
    clearAsk: false,
    instruments: engine.INSTRUMENTS,
    examples: engine.EXAMPLES,
    modes: engine.MODES,
    keys: engine.KEYS,
    inst: 0,
    drumOn: false,
    mode: 0,
    key: 0,
    bpm: engine.DEFAULT_BPM,
    bpmMin: engine.BPM_MIN,
    bpmMax: engine.BPM_MAX,
    bpmStep: engine.BPM_STEP,
    canDec: true,
    canInc: true
  },

  onLoad(options) {
    this.alive = true
    this.playing = false
    this.paused = false
    this.frameId = 0
    this.labelRow = -1
    this.steps = engine.PAGE_STEPS
    this.loopBound = (time) => this.loop(time)
    this.setData(pagePads())

    let song = null
    if (options && options.s) song = engine.decode(options.s)
    if (!song) {
      let stored = null
      try { stored = wx.getStorageSync(DRAFT_KEY) } catch (error) {}
      if (typeof stored === 'string') song = engine.decode(stored)
      else if (stored) song = engine.sanitize(stored)
    }
    if (!song) {
      song = engine.createSong()
      engine.applyKit(song, 0)
      engine.loadExample(song, 0)
    }
    this.song = song
    // 记住最近用过的鼓点音型：鼓行被清空后再打开开关，用它补回来
    this.drumKit = song.kit === engine.kitIndexById('off') ? 0 : song.kit
    synth.setInstrument(song.inst)
    this.syncData()
  },

  onReady() {
    this.mount()
  },

  onResize() {
    this.setData(pagePads(), () => {
      if (this.board) this.measure()
    })
  },

  onHide() {
    this.pendingPlay = false
    // 切后台已经停过一次，回来时关面板不该再自动开播
    this.resumeState = null
    this.stopBpmHold()
    this.stop()
    this.flushDraft()
  },

  onUnload() {
    this.alive = false
    this.pendingPlay = false
    this.resumeState = null
    this.stopBpmHold()
    this.stop()
    this.flushDraft()
    if (this.saveTimer) clearTimeout(this.saveTimer)
    synth.close()
  },

  // ---------- 画布 ----------
  mount(attempt) {
    wx.createSelectorQuery()
      .select('#board')
      .fields({ node: true, size: true })
      .exec((res) => {
        const b = res && res[0]
        if (!b || !b.node || !b.width) {
          if (!attempt) setTimeout(() => this.mount(1), 80)
          return
        }
        const dpr = (windowInfo().pixelRatio) || 2
        this.dpr = dpr
        this.canvas = b.node
        this.board = createBoard(this.fit(this.canvas, b.width, b.height))
        this.layout(b.width, b.height)
        // 「随机旋律」如果是在面板里点的，等这里挂载完再开播
        if (this.pendingPlay) {
          this.pendingPlay = false
          this.start()
        } else if (this.resumeState) {
          // 打开面板前在播/暂停过：挂载完把状态接回去
          this.carryOn(this.resumeState)
        }
        this.resumeState = null
      })
  },

  // 按设备像素比设置画布的实际像素，返回已缩放的绘图上下文
  fit(canvas, w, h) {
    canvas.width = Math.round(w * this.dpr)
    canvas.height = Math.round(h * this.dpr)
    const ctx = canvas.getContext('2d')
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    return ctx
  },

  measure() {
    wx.createSelectorQuery()
      .select('#board')
      .fields({ size: true })
      .exec((res) => {
        const b = res && res[0]
        if (!b || !b.width || !b.height) return
        this.fit(this.canvas, b.width, b.height)
        this.layout(b.width, b.height)
      })
  },

  layout(w, h) {
    const landscape = w > h
    // 横屏够宽，一页放一整小节；竖屏一页半小节
    const steps = landscape ? engine.STEPS_PER_BAR : engine.PAGE_STEPS
    const pages = engine.STEPS / steps
    const tabs = []
    for (let i = 0; i < pages; i++) tabs.push(i)
    // 换页宽时保持当前位置，不要跳回第一页
    const prev = (this.data.page || 0) * (this.steps || steps)
    this.steps = steps
    this.board.setSize(w, h)
    this.board.setSteps(steps)
    const page = Math.max(0, Math.min(pages - 1, Math.floor(prev / steps)))
    this.setData({
      landscape: landscape,
      steps: steps,
      tabs: tabs,
      page: page
    })
    this.refresh()
  },

  refresh() {
    this.syncMini()
    if (!this.board) return
    this.board.setPage(this.data.page)
    this.board.setNotes(this.song.notes)
    this.board.setLabels(engine.rowLabels(this.song))
    this.board.setDrumMuted(!engine.drumsOn(this.song))
    // 暂停中翻页/换布局，播放头要跟着重新落到当前这一页
    if (this.paused) this.board.setPaused(this.pos % engine.STEPS)
    this.queue()
  },

  // ---------- 小地图 ----------
  // 整首曲子缩成一条：每行用自己的颜色点一个点，鼓点关掉时同样变灰，黄块标出当前页
  syncMini() {
    if (!this.song) return
    const total = engine.STEPS
    const muted = !engine.drumsOn(this.song)
    const dots = []
    for (let r = 0; r < engine.ROWS; r++) {
      const row = this.song.notes[r]
      const drum = r >= engine.MELODY_ROWS
      const color = drum && muted ? MUTED.c : COLORS[r].c
      for (let s = 0; s < total; s++) {
        if (!row[s]) continue
        dots.push({
          id: r * total + s,
          x: (((s + 0.5) / total) * 100).toFixed(2),
          y: (((r + 0.5) / engine.ROWS) * 100).toFixed(2),
          drum: drum,
          c: color
        })
      }
    }
    this.setData({
      miniDots: dots,
      miniLeft: +((this.data.page * this.data.steps / total) * 100).toFixed(2),
      miniWidth: +((this.data.steps / total) * 100).toFixed(2)
    })
  },

  // 播放自动翻页时只更新窗口，不重算点阵
  syncMiniWindow(page) {
    const total = engine.STEPS
    this.setData({
      miniLeft: +((page * this.data.steps / total) * 100).toFixed(2),
      miniWidth: +((this.data.steps / total) * 100).toFixed(2)
    })
  },

  onMiniTap(event) {
    wx.createSelectorQuery()
      .select('#mini')
      .boundingClientRect((box) => {
        if (!box || !box.width) return
        const rel = Math.min(0.999, Math.max(0, (event.detail.x - box.left) / box.width))
        const pages = Math.max(1, Math.round(engine.STEPS / this.data.steps))
        const page = Math.min(pages - 1, Math.floor(rel * pages))
        if (page === this.data.page) return
        this.setData({ page: page })
        this.refresh()
      })
      .exec()
  },

  queue() {
    if (!this.alive || !this.canvas || this.frameId) return
    const raf = this.canvas.requestAnimationFrame
    this.frameId = raf ? raf.call(this.canvas, this.loopBound) : setTimeout(() => this.loopBound(Date.now()), 16)
  },

  cancelFrame() {
    if (!this.frameId) return
    const caf = this.canvas && this.canvas.cancelAnimationFrame
    if (caf) caf.call(this.canvas, this.frameId)
    else clearTimeout(this.frameId)
    this.frameId = 0
  },

  loop(time) {
    this.frameId = 0
    if (!this.alive || !this.board) return
    if (this.playing) this.advance()
    this.board.draw(time)
    if (this.playing || this.board.animating) this.queue()
  },

  // ---------- 播放 ----------
  // 三态：空闲 / 播放中 / 暂停。中间的圆钮在播放和暂停之间切换，
  // 停止和「回到开头」交给两侧的小圆钮。
  onPlay() {
    if (this.playing) this.pause()
    else if (this.paused) this.resume()
    else this.start()
  },

  start(from, limit) {
    if (this.playing || !this.board) return
    synth.ensure()
    synth.setInstrument(this.song.inst)
    this.playing = true
    this.paused = false
    // 位置按「步」积分，而不是挂在一条固定时间轴上：改速度时位置连续，不会跳步
    this.pos = from || 0
    // sched 必须是整数步号，schedule() 拿它当下标去查音符
    this.sched = Math.floor(this.pos)
    // 有 limit 就播到那一步为止（听本页），没有就整首循环
    this.limit = limit || 0
    this.lastStep = -1
    this.lastNow = synth.now()
    this.setData({ playing: true, paused: false })
    this.queue()
  },

  // 暂停：立刻静音（已排进去的音由 synth.abort 掐掉），位置留在原地
  pause() {
    if (!this.playing) return
    this.playing = false
    this.paused = true
    synth.abort()
    if (this.board) this.board.setPaused(this.pos % engine.STEPS)
    this.setData({ playing: false, paused: true })
    this.queue()
  },

  // 继续：从暂停的那一步接着走，当前拍会立刻响一下当反馈
  resume() {
    if (!this.paused || !this.board) return
    synth.ensure()
    synth.setInstrument(this.song.inst)
    this.paused = false
    this.playing = true
    this.sched = Math.floor(this.pos)
    this.lastStep = -1
    this.lastNow = synth.now()
    this.board.setPlayhead(this.pos % engine.STEPS, true)
    this.setData({ playing: true, paused: false })
    this.queue()
  },

  stop() {
    if (!this.playing && !this.paused) return
    this.playing = false
    this.paused = false
    this.pos = 0
    this.limit = 0
    synth.abort()
    if (this.board) this.board.setPlayhead(0, false)
    this.setData({ playing: false, paused: false })
    this.queue()
  },

  // 回到开头重播：正在播/暂停就从头开始，空闲时等于「从第一拍播」
  onRestart() {
    if (!this.board) return
    this.stop()
    if (this.data.page !== 0) {
      this.setData({ page: 0 })
      this.syncMiniWindow(0)
      this.board.setPage(0)
    }
    this.start(0)
  },

  // 停止：静音并回到开头，播放头收起来
  onStop() {
    this.stop()
  },

  // 只听当前页：从这一页的第一步弹到页尾就停，不翻页
  onListenPage() {
    if (this.playing || this.paused || !this.board) return
    const start = this.data.page * this.steps
    this.start(start, start + this.steps)
  },

  advance() {
    const now = synth.now()
    let dt = now - this.lastNow
    this.lastNow = now
    // 掉帧、切前后台回来时不要一次冲出几十步
    if (!(dt > 0)) dt = 0
    else if (dt > 0.25) dt = 0.25

    // 每步一个十六分音符：每秒走 bpm/60*4 步
    this.pos += dt * this.song.bpm / 15
    const dur = 15 / this.song.bpm
    const step = Math.floor(this.pos)

    // 听本页：走到页尾就收，播放头隐藏
    if (this.limit && this.pos >= this.limit) {
      this.stop()
      return
    }

    if (synth.ready) {
      // 有 limit 时不要把下一页的音提前排进去
      const horizon = this.limit ? Math.min(step + 4, this.limit - 1) : step + 4
      // 真落后太多就丢掉追不回来的步骤，避免一次性爆音
      if (this.sched < step - 6) this.sched = step - 6
      while (this.sched <= horizon) {
        const when = now + (this.sched - this.pos) * dur
        this.schedule(this.sched % engine.STEPS, Math.max(when, now), dur)
        this.sched++
      }
    }

    if (step !== this.lastStep) {
      this.lastStep = step
      const s = step % engine.STEPS
      const page = Math.floor(s / this.steps)
      if (page !== this.data.page) {
        this.setData({ page: page })
        this.syncMiniWindow(page)
        this.board.setPage(page)
      }
      // 静音的鼓行不闪：灰着不动，才像「这条轨没在播」
      const drums = engine.drumsOn(this.song)
      for (let r = 0; r < engine.ROWS; r++) {
        if (!this.song.notes[r][s]) continue
        if (r >= engine.MELODY_ROWS && !drums) continue
        this.board.hit(r, s - page * this.steps)
      }
    }
    // 播放头取循环内的位置，否则走满一圈会飞出谱板
    this.board.setPlayhead(this.pos % engine.STEPS, true)
  },

  schedule(step, when, dur) {
    const hz = engine.scale(this.song.mode, this.song.key).hz
    // 鼓点关掉时只是不发声，音符还在，谱板上显示为灰
    const drums = engine.drumsOn(this.song)
    // 同一步上常常叠着和弦：最上面那个音是旋律，其余的和声压低，
    // 否则 4 个拨弦一起响会盖住旋律，还可能削波
    let top = -1
    for (let r = 0; r < engine.MELODY_ROWS; r++) if (this.song.notes[r][step]) top = r
    for (let r = 0; r < engine.ROWS; r++) {
      if (!this.song.notes[r][step]) continue
      if (r >= engine.MELODY_ROWS) {
        if (drums) synth.playDrum(r - engine.MELODY_ROWS, when)
      } else {
        synth.playNote(r, hz[r], when, dur * 1.7, r === top ? 1 : 0.5)
      }
    }
  },

  // 手点鼓行时照常发声：鼓点关着也能听见自己放了什么。
  // 点左侧行名也走这里，dur 给长一点，像试音而不是点一下格子。
  preview(row, dur) {
    if (!synth.ready) return
    const when = synth.now() + 0.005
    if (row >= engine.MELODY_ROWS) synth.playDrum(row - engine.MELODY_ROWS, when)
    else synth.playNote(row, engine.scale(this.song.mode, this.song.key).hz[row], when, dur || 0.3)
  },

  // ---------- 触摸 ----------
  onBoardDown(event) {
    if (!this.board) return
    synth.ensure()
    const touch = event.touches && event.touches[0]
    if (!touch) return
    // 左侧行名：试听这一行，不落音
    const label = this.board.labelAt(touch.x, touch.y)
    if (label >= 0) {
      this.stroke = null
      this.labelRow = label
      this.board.setLabelRow(label)
      this.preview(label, 0.7)
      return
    }
    this.labelRow = -1
    const cell = this.board.cellAt(touch.x, touch.y)
    if (!cell) return
    const step = this.data.page * this.steps + cell.c
    this.stroke = { paint: !this.song.notes[cell.r][step], last: -1 }
    this.applyCell(cell.r, cell.c, this.stroke.paint)
    this.board.press(cell.r, cell.c)
    this.queue()
  },

  onBoardMove(event) {
    if (!this.board) return
    const touch = event.touches && event.touches[0]
    if (!touch) return
    // 按着行名上下滑：滑到哪一行就试听哪一行
    if (this.labelRow >= 0) {
      const row = this.board.labelAt(touch.x, touch.y)
      if (row >= 0 && row !== this.labelRow) {
        this.labelRow = row
        this.board.setLabelRow(row)
        this.preview(row, 0.7)
      }
      return
    }
    if (!this.stroke) return
    const cell = this.board.cellAt(touch.x, touch.y)
    if (!cell) return
    if (cell.r * engine.STEPS + cell.c === this.stroke.last) return
    this.applyCell(cell.r, cell.c, this.stroke.paint)
    this.board.press(cell.r, cell.c)
    this.queue()
  },

  onBoardUp() {
    if (this.labelRow >= 0) {
      this.labelRow = -1
      if (this.board) this.board.release()
      this.queue()
      return
    }
    if (!this.stroke) return
    this.stroke = null
    if (this.board) this.board.release()
    this.afterEdit()
    this.queue()
  },

  applyCell(r, c, on) {
    const step = this.data.page * this.steps + c
    if (this.song.notes[r][step] === on) return
    this.song.notes[r][step] = on
    this.stroke.last = r * engine.STEPS + c
    if (on) {
      this.board.born(r, c)
      this.preview(r)
    }
  },

  // ---------- 编辑 ----------
  afterEdit() {
    this.syncData()
    this.syncMini()
    this.saveDraft()
  },

  saveDraft() {
    if (this.saveTimer) clearTimeout(this.saveTimer)
    this.saveTimer = setTimeout(() => this.flushDraft(), 400)
  },

  flushDraft() {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer)
      this.saveTimer = 0
    }
    if (!this.song) return
    try { wx.setStorageSync(DRAFT_KEY, engine.encode(this.song)) } catch (error) {}
  },

  syncData() {
    const song = this.song
    this.setData({
      inst: song.inst,
      drumOn: engine.drumsOn(song),
      mode: song.mode,
      key: song.key,
      bpm: song.bpm,
      canDec: song.bpm > engine.BPM_MIN,
      canInc: song.bpm < engine.BPM_MAX
    })
  },

  onPage(event) {
    const page = Number(event.currentTarget.dataset.page)
    if (page === this.data.page) return
    this.setData({ page: page })
    this.refresh()
  },

  // ---------- 面板 ----------
  openPanel(event) {
    const panel = event.currentTarget.dataset.panel
    if (!PANEL_TITLES[panel]) return
    synth.ensure()
    // 面板会把谱板（原生 canvas）卸掉，播放必须先停才不会只剩调度没有画面。
    // 但停在哪、当时是不是在播要记下来，关掉面板后照原样接上。
    this.resumeState = this.playing || this.paused
      ? { playing: this.playing, paused: this.paused, pos: this.pos, limit: this.limit }
      : null
    this.stop()
    this.cancelFrame()
    // 卸掉原生 canvas，避免穿出弹窗
    this.board = null
    this.canvas = null
    this.setData({
      panel: panel,
      panelTitle: PANEL_TITLES[panel]
    })
  },

  closePanel() {
    this.stopBpmHold()
    // 面板本来就没开（比如从顶栏点「随机」），不用重挂 canvas
    if (!this.data.panel) return
    this.setData({ panel: '' }, () => {
      // canvas 被 wx:if 重建，重新挂载
      this.mount()
    })
  },

  // 关掉面板后把播放状态接回去：位置、页面、是否在播都要跟打开面板前一致。
  // 在播的从原来那一步接着播；暂停的仍停在那一步；本来没播的什么都不用做。
  carryOn(state) {
    const pos = state.pos || 0
    const pages = Math.max(1, Math.round(engine.STEPS / this.steps))
    const page = Math.floor((pos % engine.STEPS) / this.steps) % pages
    if (page !== this.data.page) {
      this.setData({ page: page })
      this.syncMiniWindow(page)
    }
    this.board.setPage(page)
    if (state.playing) {
      this.start(pos, state.limit)
      return
    }
    // 打开面板前是按了暂停的：关掉后仍停在原地，等用户按播放
    this.pos = pos
    this.playing = false
    this.paused = true
    this.limit = 0
    this.board.setPaused(pos % engine.STEPS)
    this.setData({ playing: false, paused: true })
    this.queue()
  },

  noop() {},

  onInst(event) {
    const index = Number(event.currentTarget.dataset.index)
    this.song.inst = index
    synth.setInstrument(index)
    this.syncData()
    this.saveDraft()
    this.preview(engine.MELODY_ROWS - 1)
  },

  onMode(event) {
    this.song.mode = Number(event.currentTarget.dataset.index)
    this.syncData()
    this.refresh()
    this.saveDraft()
    this.preview(engine.MELODY_ROWS - 1)
  },

  onKey(event) {
    this.song.key = Number(event.currentTarget.dataset.index)
    this.syncData()
    this.refresh()
    this.saveDraft()
    this.preview(engine.MELODY_ROWS - 1)
  },

  // 鼓点一键开关：关掉只是静音，音符留在谱板上变灰；再按一下就原样响回来
  onDrumToggle() {
    if (engine.drumsOn(this.song)) {
      this.song.drums = false
      if (this.song.kit !== engine.kitIndexById('off')) this.drumKit = this.song.kit
    } else {
      this.song.drums = true
      // 鼓行被清空过就补一个音型，否则直接开声
      if (!engine.hasDrums(this.song)) engine.applyKit(this.song, this.drumKit)
    }
    this.syncData()
    this.refresh()
    this.afterEdit()
  },

  // 速度：60~180，每次 5；按住可连续调整
  stepBpm(delta) {
    if (!delta || !this.song) return false
    const bpm = Math.max(engine.BPM_MIN, Math.min(engine.BPM_MAX, this.song.bpm + delta))
    if (bpm === this.song.bpm) return false
    // 位置是按步积分出来的，改速度不需要重新对齐时间轴，也不会重放已经排好的音
    this.song.bpm = bpm
    this.syncData()
    this.saveDraft()
    return true
  },

  onBpmDown(event) {
    const delta = Number(event.currentTarget.dataset.delta)
    if (!delta || !this.song) return
    this.stopBpmHold()
    this.stepBpm(delta)
    this.bpmTimer = setTimeout(() => {
      const tick = () => {
        if (!this.stepBpm(delta)) {
          this.stopBpmHold()
          return
        }
        this.bpmTimer = setTimeout(tick, 70)
      }
      tick()
    }, 380)
  },

  onBpmUp() {
    this.stopBpmHold()
  },

  stopBpmHold() {
    if (this.bpmTimer) {
      clearTimeout(this.bpmTimer)
      this.bpmTimer = 0
    }
  },

  onExample(event) {
    const index = Number(event.currentTarget.dataset.index)
    engine.loadExample(this.song, index)
    this.freshSong()
  },

  onRandom() {
    engine.randomMelody(this.song)
    // 速度也一起换了，但面板会关掉、曲谱上又看不到速度，
    // 顺手报一下这次的值，免得以为速度没跟着变
    const bpm = this.song.bpm
    this.freshSong()
    if (typeof wx !== 'undefined' && wx.showToast) {
      wx.showToast({ title: '速度 ' + bpm, icon: 'none', duration: 900 })
    }
  },

  // 换了一首新曲子之后：停掉旧播放 → 回到第一页 → 刷新 → 关面板 → 自动开播
  freshSong() {
    // 播放中换曲会串音，先停
    this.stop()
    // 换了曲子就不该再接着上一首的进度，面板关掉后直接从头播新曲子
    this.resumeState = null
    this.syncData()
    if (this.data.page !== 0) this.setData({ page: 0 })
    this.refresh()
    this.afterEdit()
    this.closePanel()
    // 面板场景下 canvas 还在重建，等 mount 挂载完成再播
    if (this.board) this.start()
    else this.pendingPlay = true
  },

  onMask() {
    if (this.data.clearAsk) this.closeClearAsk()
    else this.closePanel()
  },

  onClear() {
    this.stop()
    // 清空后的谱板不该承接打开面板前的进度
    this.resumeState = null
    this.cancelFrame()
    this.board = null
    this.canvas = null
    this.setData({ clearAsk: true })
  },

  closeClearAsk() {
    this.setData({ clearAsk: false }, () => {
      this.mount()
    })
  },

  confirmClear() {
    engine.clearAll(this.song)
    this.setData({ clearAsk: false }, () => {
      this.mount()
      this.afterEdit()
    })
  }
})

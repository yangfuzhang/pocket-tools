const engine = require('./engine')
const ads = require('../../utils/ads')

const KEY = 'pocket-tools-pour-point'

function loadStore() {
  const saved = wx.getStorageSync(KEY)
  return saved && typeof saved === 'object' ? saved : {}
}

function saveStore(store) {
  wx.setStorageSync(KEY, store)
}

function pad(value) {
  return (value < 10 ? '0' : '') + value
}

Page({
  data: {
    view: 'home',
    played: false,
    dailyTotal: 0,
    dailyDrops: [],
    streak: 0,
    countdown: '--:--:--',
    endlessBest: 0,
    dateText: '',
    score: 0,
    scoreCap: true,
    roundlbl: '',
    hudPhase: 'ready',
    hintLead: '',
    hintVessel: '',
    hintTip: '',
    errorPx: 0,
    errorLabel: '',
    lastScore: 0,
    spilled: false,
    foamy: false,
    dots: [],
    liqName: '',
    liqColor: '#5cb8dd',
    endlessHud: false,
    spills: 0,
    pours: 0,
    muted: false,
    grade: '',
    finalScore: 0,
    finalNote: '',
    resultDrops: [],
    roundRows: [],
    bullseyes: 0,
    resultSpills: 0,
    showCardBtn: false,
    cw: 0,
    ch: 0
  },

  onLoad() {
    this.alive = true
    this.playing = false
    this.audio = null
    this.game = engine.createGame({
      audio: {
        unlock: () => this.ensureAudio(),
        pourStart: (liquid) => this.pourStart(liquid),
        pourOver: (amount) => this.pourOver(amount),
        pourStop: () => this.pourStop(),
        pop: () => this.foamPop(),
        spill: () => this.fail(),
        fail: () => this.fail(),
        score: (good) => {
          if (good) {
            this.blip(880, 0.1, 'sine', 0.12)
            const audio = this.audio
            if (audio) this.blip(1320, 0.16, 'sine', 0.12, audio.ctx.currentTime + 0.09)
          } else {
            this.blip(240, 0.2, 'triangle', 0.14)
          }
        }
      },
      onHud: (hud) => this.onHud(hud),
      onOver: (info) => this.onOver(info)
    })
    this.refreshHome()
    this.ensureRewardAd()
  },

  onShow() {
    this.armCountdown()
  },

  onShareAppMessage() {
    if (this.data.view === 'result' && !this.data.showCardBtn) {
      return {
        title: '无尽模式我倒了 ' + this.data.finalScore + ' 分，来挑战',
        path: '/pages/pour-line/pour-line'
      }
    }
    if (
      (this.data.view === 'result' && this.data.showCardBtn) ||
      (this.data.view === 'home' && this.data.played)
    ) {
      const score = this.data.view === 'result' ? this.data.finalScore : this.data.dailyTotal
      return {
        title: '今日十次我倒了 ' + score + ' / 1000，来挑战',
        path: '/pages/pour-line/pour-line'
      }
    }
    return {
      title: '倒水挑战',
      path: '/pages/pour-line/pour-line'
    }
  },

  onHide() {
    this.clearCountdown()
    this.pourStop()
  },

  onUnload() {
    this.alive = false
    this.playing = false
    this.clearCountdown()
    this.stopAudio()
    this.cancelFrame()
    this.destroyRewardAd()
  },

  refreshHome() {
    const store = loadStore()
    const todayKey = engine.utcKey()
    const today = store.daily && store.daily[todayKey]
    const streak = store.streak && store.streak.last === todayKey ? store.streak.n : 0
    this.setData({
      played: !!today,
      dailyTotal: today ? today.total : 0,
      dailyDrops: today ? (today.scores || []).map(engine.dropColor) : [],
      streak,
      endlessBest: (store.best && store.best.endless) || 0,
      dateText: engine.dateLabel(todayKey)
    })
    this.armCountdown()
  },

  armCountdown() {
    this.clearCountdown()
    if (this.data.view !== 'home' || !this.data.played) return
    const tick = () => {
      const ms = Math.max(0, engine.msToUtcMidnight())
      const h = Math.floor(ms / 3600000)
      const m = Math.floor((ms % 3600000) / 60000)
      const s = Math.floor((ms % 60000) / 1000)
      this.setData({ countdown: pad(h) + ':' + pad(m) + ':' + pad(s) })
    }
    tick()
    this.clock = setInterval(tick, 1000)
  },

  clearCountdown() {
    if (!this.clock) return
    clearInterval(this.clock)
    this.clock = null
  },

  onDaily() {
    if (this.data.played) {
      const store = loadStore()
      const today = store.daily && store.daily[engine.utcKey()]
      const rounds = engine.decorateRounds((today && today.rounds) || engine.roundsFromScores(today && today.scores))
      this.setData({
        view: 'result',
        grade: engine.gradeOf(today.total),
        finalScore: today.total,
        resultDrops: (today.scores || []).map(engine.dropColor),
        roundRows: rounds,
        bullseyes: rounds.filter((row) => row.score >= 100).length,
        resultSpills: today.spills || 0,
        showCardBtn: true,
        streak: this.data.streak || 1
      })
      return
    }
    this.startRun('daily')
  },

  onEndless() {
    this.startRun('endless')
  },

  ensureRewardAd() {
    if (this.rewardAd) return this.rewardAd
    if (!wx.createRewardedVideoAd) return null
    const videoAd = wx.createRewardedVideoAd({
      adUnitId: ads.reward
    })
    videoAd.onLoad(() => {})
    videoAd.onError((err) => {
      console.error('激励视频广告加载失败', err)
    })
    videoAd.onClose((res) => {
      this._rewardBusy = false
      const ok = this._rewardOk
      this._rewardOk = null
      if (res && res.isEnded) {
        if (ok) ok()
        return
      }
      wx.showToast({ title: '看完广告才能重新挑战', icon: 'none' })
    })
    this.rewardAd = videoAd
    return videoAd
  },

  destroyRewardAd() {
    if (!this.rewardAd) return
    if (this.rewardAd.destroy) this.rewardAd.destroy()
    this.rewardAd = null
    this._rewardOk = null
    this._rewardBusy = false
  },

  onRetryDaily() {
    if (this._rewardBusy) return
    const videoAd = this.ensureRewardAd()
    if (!videoAd) {
      wx.showToast({ title: '广告暂不可用', icon: 'none' })
      return
    }
    this._rewardBusy = true
    this._rewardOk = () => this.startRun('daily')
    videoAd.show().catch(() => {
      videoAd.load()
        .then(() => videoAd.show())
        .catch((err) => {
          this._rewardBusy = false
          this._rewardOk = null
          console.error('激励视频 广告显示失败', err)
          wx.showToast({ title: '广告加载失败', icon: 'none' })
        })
    })
  },

  startRun(mode) {
    this.mode = mode
    this.clearCountdown()
    this.setData({ view: 'play', score: 0, roundlbl: mode === 'daily' ? '第 1 / 10 次' : '第 1 次 · 溢出 0/3' }, () => {
      this.mount()
    })
  },

  mount(attempt) {
    wx.createSelectorQuery()
      .select('#pour')
      .fields({ node: true, size: true })
      .exec((res) => {
        const info = res && res[0]
        if (!info || !info.node || !info.width) {
          if (!attempt) setTimeout(() => this.mount(1), 80)
          return
        }
        const canvas = info.node
        const ctx = canvas.getContext('2d')
        const dpr = (wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : 2) || 2
        canvas.width = info.width * dpr
        canvas.height = info.height * dpr
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        this.canvas = canvas
        this.game.attach(ctx)
        this.game.resize(info.width, info.height)
        this.game.begin(this.mode)
        this.playing = true
        this.last = 0
        this.loopBound = (time) => this.frame(time)
        this.queue()
      })
  },

  queue() {
    if (!this.canvas || !this.alive || !this.playing) return
    const canvas = this.canvas
    const raf = canvas.requestAnimationFrame
      ? canvas.requestAnimationFrame.bind(canvas)
      : (fn) => setTimeout(() => fn(Date.now()), 16)
    this.frameId = raf(this.loopBound)
  },

  cancelFrame() {
    if (this.frameId == null || !this.canvas) return
    const cancel = this.canvas.cancelAnimationFrame
    if (cancel) cancel.call(this.canvas, this.frameId)
    else clearTimeout(this.frameId)
    this.frameId = null
  },

  frame(time) {
    if (!this.alive || !this.playing) return
    const dt = this.last ? (time - this.last) / 1000 : 0.016
    this.last = time
    this.game.tick(dt)
    this.queue()
  },

  onHud(hud) {
    if (!this.alive || this.data.view !== 'play') return
    this.setData({
      score: hud.score,
      scoreCap: hud.scoreCap,
      roundlbl: hud.roundlbl,
      hudPhase: hud.phase,
      hintLead: hud.hintLead,
      hintVessel: hud.hintVessel,
      hintTip: hud.hintTip,
      errorPx: hud.errorPx,
      errorLabel: hud.errorLabel,
      lastScore: hud.lastScore,
      spilled: hud.spilled,
      foamy: hud.foamy,
      dots: hud.dots,
      liqName: hud.liqName,
      liqColor: hud.liqColor,
      endlessHud: hud.endlessHud,
      spills: hud.spills,
      pours: hud.pours
    })
  },

  onOver(info) {
    this.playing = false
    this.cancelFrame()
    this.pourStop()
    const store = loadStore()
    const todayKey = engine.utcKey()
    if (info.mode === 'daily') {
      store.daily = store.daily || {}
      const hadToday = !!(store.daily[todayKey])
      if (!hadToday) {
        const y = new Date(Date.now() - 86400000)
        const yKey = engine.utcKey(y)
        const prev = store.streak || { n: 0, last: null }
        store.streak = { n: prev.last === yKey ? prev.n + 1 : 1, last: todayKey }
      }
      const rounds = engine.decorateRounds(info.rounds || engine.roundsFromScores(info.scores))
      store.daily[todayKey] = {
        scores: info.scores,
        total: info.total,
        rounds,
        spills: info.spillCount || 0,
        at: Date.now()
      }
      saveStore(store)
      const streak = (store.streak && store.streak.n) || this.data.streak || 1
      this.setData({
        view: 'result',
        grade: engine.gradeOf(info.total),
        finalScore: info.total,
        finalNote: '连续 ' + streak + ' 天 · 明天早上 8 点刷新',
        resultDrops: info.scores.slice(0, 10).map(engine.dropColor),
        roundRows: rounds,
        bullseyes: rounds.filter((row) => row.score >= 100).length,
        resultSpills: info.spillCount || 0,
        showCardBtn: true,
        streak
      })
    } else {
      store.best = store.best || {}
      if (!store.best.endless || info.total > store.best.endless) store.best.endless = info.total
      saveStore(store)
      const rounds = engine.decorateRounds(info.rounds || [])
      this.setData({
        view: 'result',
        grade: '三次溢出，到此为止',
        finalScore: info.total,
        pours: info.scores.length,
        roundRows: rounds,
        bullseyes: rounds.filter((row) => row.score >= 100).length,
        resultSpills: info.spillCount || 0,
        showCardBtn: false,
        endlessBest: store.best.endless
      })
    }
  },

  onCatch() {},

  onDown() {
    if (this.data.view !== 'play') return
    this.game.down()
  },

  onUp() {
    if (this.data.view !== 'play') return
    this.game.up()
  },

  onMute() {
    const muted = !this.data.muted
    if (muted) this.pourStop()
    this.setData({ muted })
  },

  onHome() {
    this.playing = false
    this.cancelFrame()
    this.pourStop()
    this.setData({ view: 'home' })
    this.refreshHome()
  },

  onCardTap() {},

  onOpenCard() {
    const store = loadStore()
    const today = store.daily && store.daily[engine.utcKey()]
    const scores = today ? today.scores : []
    const total = today ? today.total : this.data.finalScore
    const streak = store.streak && store.streak.last === engine.utcKey() ? store.streak.n : 1
    const rounds = today && today.rounds && today.rounds.length
      ? engine.decorateRounds(today.rounds)
      : engine.roundsFromScores(scores)
    this.openCard(total, scores, streak, rounds, today && today.total != null ? (today.spills || this.data.resultSpills) : this.data.resultSpills)
  },

  openCard(total, scores, streak, rounds, spills) {
    const rows = rounds && rounds.length ? engine.decorateRounds(rounds) : engine.roundsFromScores(scores)
    this.cardFrom = this.data.view === 'result' ? 'result' : 'home'
    this.cardInfo = {
      total,
      scores: scores || [],
      rounds: rows,
      streak,
      bullseyes: rows.filter((row) => row.score >= 100).length,
      spills: spills || 0,
      grade: engine.gradeOf(total),
      date: engine.dateLabel(engine.utcKey())
    }
    this.setData({ view: 'card' }, () => this.mountCard())
  },

  mountCard(attempt) {
    wx.createSelectorQuery()
      .select('#card')
      .fields({ node: true, size: true })
      .exec((res) => {
        const info = res && res[0]
        if (!info || !info.node) {
          if (!attempt) setTimeout(() => this.mountCard(1), 80)
          return
        }
        const canvas = info.node
        const ctx = canvas.getContext('2d')
        canvas.width = 900
        canvas.height = 1480
        engine.drawCard(ctx, this.cardInfo)
        this.cardCanvas = canvas
      })
  },

  onSaveCard() {
    if (!this.cardCanvas) return
    wx.canvasToTempFilePath({
      canvas: this.cardCanvas,
      success: (res) => {
        wx.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: () => wx.showToast({ title: '已保存', icon: 'none' }),
          fail: () => wx.showToast({ title: '未能保存', icon: 'none' })
        })
      },
      fail: () => wx.showToast({ title: '未能保存', icon: 'none' })
    })
  },

  onCloseCard() {
    const view = this.cardFrom === 'result' ? 'result' : 'home'
    this.setData({ view }, () => {
      if (view === 'home') this.refreshHome()
    })
  },

  ensureAudio() {
    if (this.data.muted) return null
    if (this.audio) {
      if (this.audio.ctx.state === 'suspended' && this.audio.ctx.resume) this.audio.ctx.resume()
      return this.audio
    }
    if (!wx.createWebAudioContext) return null
    try {
      const ctx = wx.createWebAudioContext()
      const master = ctx.createGain()
      master.gain.value = 0.7
      master.connect(ctx.destination)
      const duration = Math.max(1, Math.floor(ctx.sampleRate * 2))
      const buffer = ctx.createBuffer(1, duration, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < duration; i++) data[i] = Math.random() * 2 - 1
      this.audio = { ctx, master, buffer, pour: null, fizz: null }
      return this.audio
    } catch (error) {
      this.audio = null
      return null
    }
  },

  pourStart(liquid) {
    if (this.data.muted) return
    const audio = this.ensureAudio()
    if (!audio) return
    this.pourStop()
    this.warnNext = 0
    const src = audio.ctx.createBufferSource()
    src.buffer = audio.buffer
    src.loop = true
    const gain = audio.ctx.createGain()
    gain.gain.value = 0
    let bp = null
    let lp = null
    if (audio.ctx.createBiquadFilter) {
      const hp = audio.ctx.createBiquadFilter()
      hp.type = 'highpass'
      hp.frequency.value = 200
      bp = audio.ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = liquid.pourFreq
      bp.Q.value = 0.6
      lp = audio.ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 2400
      lp.Q.value = 0.2
      src.connect(hp)
      hp.connect(bp)
      bp.connect(lp)
      lp.connect(gain)
    } else {
      src.connect(gain)
    }
    gain.connect(audio.master)
    src.start()
    const now = audio.ctx.currentTime
    if (gain.gain.linearRampToValueAtTime) gain.gain.linearRampToValueAtTime(liquid.pourGain, now + 0.08)
    else gain.gain.value = liquid.pourGain
    audio.pour = { src, gain, bp, lp, baseFreq: liquid.pourFreq, baseGain: liquid.pourGain, over: 0 }
    if (liquid.fizz > 0) {
      const fizz = audio.ctx.createBufferSource()
      fizz.buffer = audio.buffer
      fizz.loop = true
      const fizzGain = audio.ctx.createGain()
      fizzGain.gain.value = liquid.fizz * 0.05
      fizz.connect(fizzGain)
      fizzGain.connect(audio.master)
      fizz.start()
      audio.fizz = { src: fizz, gain: fizzGain }
    } else {
      const edge = audio.ctx.createBufferSource()
      edge.buffer = audio.buffer
      edge.loop = true
      const edgeGain = audio.ctx.createGain()
      edgeGain.gain.value = 0.07
      if (audio.ctx.createBiquadFilter) {
        const edgeHp = audio.ctx.createBiquadFilter()
        edgeHp.type = 'highpass'
        edgeHp.frequency.value = 1200
        edge.connect(edgeHp)
        edgeHp.connect(edgeGain)
      } else {
        edge.connect(edgeGain)
      }
      edgeGain.connect(audio.master)
      edge.start()
      audio.fizz = { src: edge, gain: edgeGain }
    }
  },

  pourOver(amount) {
    if (this.data.muted) return
    const audio = this.audio
    const pour = audio && audio.pour
    if (!pour) return
    const over = Math.max(0, Math.min(1, amount))
    pour.over = over
    const duck = pour.baseGain * (1 - over * 0.2)
    const now = audio.ctx.currentTime
    if (pour.gain.gain.linearRampToValueAtTime) pour.gain.gain.linearRampToValueAtTime(duck, now + 0.08)
    else pour.gain.gain.value = duck
    if (over <= 0.02) {
      this.warnNext = 0
      return
    }
    const gap = 780 - over * 520
    const t = Date.now()
    if (this.warnNext && t < this.warnNext) return
    this.warnNext = t + gap
    this.warnPulse(over)
  },

  warnPulse(over) {
    const audio = this.ensureAudio()
    if (!audio) return
    const start = audio.ctx.currentTime
    const vol = 0.06 + over * 0.045
    this.softTone(466, start, 0.08, vol)
    this.softTone(349, start + 0.09, 0.11, vol * 0.85)
  },

  softTone(freq, start, dur, vol) {
    const audio = this.audio
    if (!audio) return
    try {
      const osc = audio.ctx.createOscillator()
      const gain = audio.ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.linearRampToValueAtTime(vol, start + 0.014)
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur)
      osc.connect(gain)
      gain.connect(audio.master)
      osc.start(start)
      osc.stop(start + dur + 0.03)
    } catch (error) {}
  },

  pourStop() {
    this.warnNext = 0
    const audio = this.audio
    if (!audio) return
    const now = audio.ctx.currentTime
    if (audio.pour) {
      const pour = audio.pour
      if (pour.gain.gain.linearRampToValueAtTime) pour.gain.gain.linearRampToValueAtTime(0, now + 0.12)
      else pour.gain.gain.value = 0
      setTimeout(() => {
        try { pour.src.stop() } catch (error) {}
      }, 220)
      audio.pour = null
    }
    if (audio.fizz) {
      const fizz = audio.fizz
      if (fizz.gain.gain.linearRampToValueAtTime) fizz.gain.gain.linearRampToValueAtTime(0, now + 0.2)
      else fizz.gain.gain.value = 0
      setTimeout(() => {
        try { fizz.src.stop() } catch (error) {}
      }, 260)
      audio.fizz = null
    }
  },

  foamPop() {
    if (this.data.muted) return
    const audio = this.ensureAudio()
    if (!audio) return
    const now = audio.ctx.currentTime
    const n = 2 + Math.floor(Math.random() * 3)
    for (let i = 0; i < n; i++) {
      this.sizzleBurst(now + i * (0.016 + Math.random() * 0.024), 0.045 + Math.random() * 0.05)
    }
  },

  sizzleBurst(start, dur) {
    const audio = this.audio
    if (!audio) return
    try {
      const ctx = audio.ctx
      const src = ctx.createBufferSource()
      src.buffer = audio.buffer
      if (src.playbackRate) src.playbackRate.value = 0.85 + Math.random() * 0.7
      const gain = ctx.createGain()
      const vol = 0.04 + Math.random() * 0.03
      if (ctx.createBiquadFilter) {
        const hp = ctx.createBiquadFilter()
        hp.type = 'highpass'
        hp.frequency.value = 2200 + Math.random() * 1800
        const bp = ctx.createBiquadFilter()
        bp.type = 'bandpass'
        bp.frequency.value = 4200 + Math.random() * 2800
        bp.Q.value = 0.55
        src.connect(hp)
        hp.connect(bp)
        bp.connect(gain)
      } else {
        src.connect(gain)
      }
      gain.connect(audio.master)
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.linearRampToValueAtTime(vol, start + 0.005)
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur)
      src.start(start)
      src.stop(start + dur + 0.02)
    } catch (error) {}
  },

  fail() {
    if (this.data.muted) return
    const audio = this.ensureAudio()
    if (!audio) return
    const t = audio.ctx.currentTime
    this.blip(392, 0.11, 'square', 0.16, t)
    this.blip(277, 0.13, 'square', 0.15, t + 0.1)
    this.blip(165, 0.28, 'sawtooth', 0.18, t + 0.22)
  },

  blip(freq, dur, type, vol, when) {
    if (this.data.muted) return
    const audio = this.ensureAudio()
    if (!audio) return
    const ctx = audio.ctx
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type || 'sine'
    osc.frequency.value = freq
    const start = when || ctx.currentTime
    gain.gain.setValueAtTime(vol || 0.12, start)
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur)
    osc.connect(gain)
    gain.connect(audio.master)
    osc.start(start)
    osc.stop(start + dur + 0.02)
  },

  stopAudio() {
    this.pourStop()
    if (!this.audio) return
    try { this.audio.ctx.close() } catch (error) {}
    this.audio = null
  }
})

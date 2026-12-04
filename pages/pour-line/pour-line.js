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

// 倒水声的调音参数
const POUR = {
  level: 1.3, // 主体音量 = pourGain × level
  air: 0.06, // 空气感那一层的音量
  fizz: 0.04, // 汽水泡沫的音量（再乘 liquid.fizz）
  pitchLo: 0.82, // 空容器时的音高系数
  pitchHi: 0.55, // 液面升到满时再升高 55%
  tick: 0.06 // 逐帧回调的最小间隔（秒）
}

function rampTo(param, value, now, dur) {
  if (param.linearRampToValueAtTime) param.linearRampToValueAtTime(value, now + dur)
  else param.value = value
}

function glideTo(param, value, now, tc) {
  if (param.setTargetAtTime) param.setTargetAtTime(value, now, tc)
  else param.value = value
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
    hintCap: '',
    hintHazard: '',
    hazardKind: '',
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
      hintCap: hud.hintCap,
      hintHazard: hud.hintHazard,
      hazardKind: hud.hazardKind,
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
      this.audio = { ctx, master, buffer, pour: null }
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
    const ctx = audio.ctx
    const now = ctx.currentTime
    const level = liquid.pourGain * POUR.level
    const nodes = []
    const src = ctx.createBufferSource()
    src.buffer = audio.buffer
    src.loop = true
    const gain = ctx.createGain()
    gain.gain.value = 0
    let bp = null
    let airBp = null
    let airGain = null
    let fizzGain = null
    if (ctx.createBiquadFilter) {
      // 主体：带通加低通，3kHz 以上的嘶声滤掉
      const hp = ctx.createBiquadFilter()
      hp.type = 'highpass'
      hp.frequency.value = 180
      bp = ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = liquid.pourFreq
      bp.Q.value = 1
      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 3200
      lp.Q.value = 0
      src.connect(hp)
      hp.connect(bp)
      bp.connect(lp)
      lp.connect(gain)
      // 空气感：同一段噪声放慢播放（错开相位），只留两倍频附近并封顶，不再是整段白噪声
      const air = ctx.createBufferSource()
      air.buffer = audio.buffer
      air.loop = true
      if (air.playbackRate) air.playbackRate.value = 0.71
      airBp = ctx.createBiquadFilter()
      airBp.type = 'bandpass'
      airBp.frequency.value = liquid.pourFreq * 2.3
      airBp.Q.value = 0.9
      const airLp = ctx.createBiquadFilter()
      airLp.type = 'lowpass'
      airLp.frequency.value = 5200
      airLp.Q.value = 0
      airGain = ctx.createGain()
      airGain.gain.value = 0
      air.connect(airBp)
      airBp.connect(airLp)
      airLp.connect(airGain)
      airGain.connect(audio.master)
      air.start()
      nodes.push(air)
    } else {
      src.connect(gain)
    }
    gain.connect(audio.master)
    src.start()
    nodes.push(src)
    if (liquid.fizz > 0) {
      // 汽水泡沫：3k～9kHz 的窄带嘶声
      const fizz = ctx.createBufferSource()
      fizz.buffer = audio.buffer
      fizz.loop = true
      if (fizz.playbackRate) fizz.playbackRate.value = 1.37
      fizzGain = ctx.createGain()
      fizzGain.gain.value = 0
      if (ctx.createBiquadFilter) {
        const fhp = ctx.createBiquadFilter()
        fhp.type = 'highpass'
        fhp.frequency.value = 3000
        const flp = ctx.createBiquadFilter()
        flp.type = 'lowpass'
        flp.frequency.value = 9000
        flp.Q.value = 0
        fizz.connect(fhp)
        fhp.connect(flp)
        flp.connect(fizzGain)
      } else {
        fizz.connect(fizzGain)
      }
      fizzGain.connect(audio.master)
      fizz.start()
      nodes.push(fizz)
    }
    rampTo(gain.gain, level, now, 0.06)
    if (airGain) rampTo(airGain.gain, POUR.air, now, 0.08)
    if (fizzGain) rampTo(fizzGain.gain, liquid.fizz * POUR.fizz, now, 0.12)
    audio.pour = {
      nodes: nodes,
      gain: gain,
      bp: bp,
      airBp: airBp,
      airGain: airGain,
      fizzGain: fizzGain,
      baseFreq: liquid.pourFreq,
      baseGain: level,
      wob: 1,
      t0: now,
      lastT: 0
    }
  },

  pourOver(amount) {
    if (this.data.muted) return
    const audio = this.audio
    const pour = audio && audio.pour
    if (!pour) return
    const now = audio.ctx.currentTime
    if (now - pour.t0 < 0.08 || now - pour.lastT < POUR.tick) return
    pour.lastT = now
    const G = this.game && this.game.G
    const fill = G ? Math.max(0, Math.min(1, G.fill)) : 0.3
    const over = Math.max(0, Math.min(1, amount))
    // 液面越高声音越亮：空容器时低沉，快满时升高
    const freq = pour.baseFreq * (POUR.pitchLo + POUR.pitchHi * fill)
    if (pour.bp) glideTo(pour.bp.frequency, freq, now, 0.06)
    if (pour.airBp) glideTo(pour.airBp.frequency, freq * 2.3, now, 0.06)
    // 响度轻微起伏，越过目标线后略收
    pour.wob = Math.max(0.84, Math.min(1.16, pour.wob + (Math.random() - 0.5) * 0.14))
    glideTo(pour.gain.gain, pour.baseGain * pour.wob * (1 - over * 0.2), now, 0.05)
  },

  pourStop() {
    const audio = this.audio
    const pour = audio && audio.pour
    if (!pour) return
    audio.pour = null
    const now = audio.ctx.currentTime
    glideTo(pour.gain.gain, 0, now, 0.035)
    if (pour.airGain) glideTo(pour.airGain.gain, 0, now, 0.05)
    if (pour.fizzGain) glideTo(pour.fizzGain.gain, 0, now, 0.06)
    setTimeout(() => {
      for (let i = 0; i < pour.nodes.length; i++) {
        try { pour.nodes[i].stop() } catch (error) {}
      }
    }, 360)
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

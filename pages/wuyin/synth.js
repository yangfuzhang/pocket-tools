// 五音工坊的声音：全部用 Web Audio 合成，不带音频文件。
// 乐器：古筝（拨弦）、钢琴（谐波衰减）、编钟（钟声）；鼓：底鼓、军鼓、踩镲。

function createSynth() {
  let ctx = null
  let master = null
  // 所有音先汇到 bus 再进 master：暂停/停止时换掉 bus，已排进音频图的音就哑掉了
  let bus = null
  let noise = null
  let inst = 0
  const pluckCache = {}

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume()
      return ctx
    }
    if (typeof wx === 'undefined' || !wx.createWebAudioContext) return null
    try {
      ctx = wx.createWebAudioContext()
      master = ctx.createGain()
      master.gain.value = 0.45
      master.connect(ctx.destination)
      try {
        // 一点空间感：短延迟加反馈
        const delay = ctx.createDelay(0.5)
        delay.delayTime.value = 0.19
        const feedback = ctx.createGain()
        feedback.gain.value = 0.2
        const wet = ctx.createGain()
        wet.gain.value = 0.22
        master.connect(delay)
        delay.connect(feedback)
        feedback.connect(delay)
        delay.connect(wet)
        wet.connect(ctx.destination)
      } catch (error) {}
      bus = ctx.createGain()
      bus.gain.value = 1
      bus.connect(master)
      const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      noise = buffer
      return ctx
    } catch (error) {
      ctx = null
      return null
    }
  }

  function now() {
    return ctx ? ctx.currentTime : Date.now() / 1000
  }

  // 立刻让「已经排进音频图」的音全部哑掉：换一条新总线，旧总线快速衰减后断开。
  // 只是停止调度不够——调度器总提前排几个十六分音符，那些音还会继续响。
  function abort() {
    if (!ctx || !bus) return
    const old = bus
    bus = ctx.createGain()
    bus.gain.value = 1
    bus.connect(master)
    try {
      old.gain.setTargetAtTime(0, ctx.currentTime, 0.006)
    } catch (error) {
      try { old.gain.value = 0 } catch (error2) {}
    }
    setTimeout(() => {
      try { old.disconnect() } catch (error) {}
    }, 260)
  }

  // Karplus-Strong 拨弦，预先算进 buffer
  function pluckBuffer(hz) {
    const key = Math.round(hz * 10)
    if (pluckCache[key]) return pluckCache[key]
    const sr = ctx.sampleRate
    const len = Math.floor(sr * 1.7)
    const buffer = ctx.createBuffer(1, len, sr)
    const out = buffer.getChannelData(0)
    const period = Math.max(2, Math.round(sr / hz))
    const ring = new Float32Array(period)
    for (let i = 0; i < period; i++) ring[i] = Math.random() * 2 - 1
    for (let k = 0; k < 4; k++) for (let j = 1; j < period; j++) ring[j] = (ring[j] + ring[j - 1]) * 0.5
    let idx = 0
    for (let t = 0; t < len; t++) {
      const a = ring[idx]
      const b = ring[(idx + 1) % period]
      out[t] = a
      ring[idx] = (a + b) * 0.5 * 0.9965
      idx = (idx + 1) % period
    }
    pluckCache[key] = buffer
    return buffer
  }

  function playPluck(hz, when, vel) {
    const src = ctx.createBufferSource()
    src.buffer = pluckBuffer(hz)
    const gain = ctx.createGain()
    gain.gain.value = 0.55 * (vel === undefined ? 1 : vel)
    src.connect(gain)
    gain.connect(bus)
    src.start(when)
  }

  // 简易钢琴：多谐波 + 快起慢落，略带键击噪声
  function playPiano(hz, when, dur, vel) {
    const v = vel === undefined ? 1 : vel
    const hold = Math.max(0.55, Math.min(1.8, dur * 1.15))
    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, when)
    env.gain.linearRampToValueAtTime(0.9 * v, when + 0.01)
    env.gain.exponentialRampToValueAtTime(0.28, when + 0.18)
    env.gain.exponentialRampToValueAtTime(0.0001, when + hold)
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(Math.min(6200, hz * 18), when)
    filter.frequency.exponentialRampToValueAtTime(Math.min(2800, hz * 8), when + 0.35)
    filter.Q.value = 0.7
    env.connect(filter)
    filter.connect(bus)

    const partials = [
      { r: 1, a: 0.46 },
      { r: 2, a: 0.22 },
      { r: 3, a: 0.1 },
      { r: 4.05, a: 0.05 },
      { r: 5.15, a: 0.03 }
    ]
    const end = when + hold + 0.05
    for (let i = 0; i < partials.length; i++) {
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = hz * partials[i].r
      const g = ctx.createGain()
      g.gain.value = partials[i].a
      osc.connect(g)
      g.connect(env)
      osc.start(when)
      osc.stop(end)
    }

    if (noise) {
      const hammer = ctx.createBufferSource()
      hammer.buffer = noise
      const hp = ctx.createBiquadFilter()
      hp.type = 'bandpass'
      hp.frequency.value = Math.min(4500, hz * 10)
      hp.Q.value = 1.4
      const hg = ctx.createGain()
      hg.gain.setValueAtTime(0.045 * v, when)
      hg.gain.exponentialRampToValueAtTime(0.001, when + 0.04)
      hammer.connect(hp)
      hp.connect(hg)
      hg.connect(bus)
      hammer.start(when)
      hammer.stop(when + 0.05)
    }
  }

  function playBell(hz, when, vel) {
    const v = vel === undefined ? 1 : vel
    const ratios = [1, 2.76, 5.4, 8.93]
    const amps = [0.42, 0.2, 0.1, 0.05]
    const decs = [1.5, 0.8, 0.45, 0.28]
    for (let i = 0; i < ratios.length; i++) {
      const osc = ctx.createOscillator()
      osc.frequency.value = hz * ratios[i]
      const gain = ctx.createGain()
      gain.gain.setValueAtTime(amps[i] * v, when)
      gain.gain.exponentialRampToValueAtTime(0.0001, when + decs[i])
      osc.connect(gain)
      gain.connect(bus)
      osc.start(when)
      osc.stop(when + decs[i] + 0.05)
    }
  }

  function noiseBurst(when, dur, vol, type, freq, q) {
    const src = ctx.createBufferSource()
    src.buffer = noise
    const filter = ctx.createBiquadFilter()
    filter.type = type
    filter.frequency.value = freq
    if (q) filter.Q.value = q
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(vol, when)
    gain.gain.exponentialRampToValueAtTime(0.001, when + dur)
    src.connect(filter)
    filter.connect(gain)
    gain.connect(bus)
    src.start(when)
    src.stop(when + dur + 0.02)
  }

  // 手机扬声器 200Hz 以下基本不出声，单靠低频正弦会「有时听得见有时听不见」（取决于是不是放在桌面上）。
  // 所以底鼓拆成三层：低频主体给大喇叭，二倍泛音 + 鼓槌噪音给小喇叭出音头。
  function playKick(when) {
    const body = ctx.createOscillator()
    body.type = 'sine'
    body.frequency.setValueAtTime(190, when)
    body.frequency.exponentialRampToValueAtTime(58, when + 0.09)
    const bodyGain = ctx.createGain()
    bodyGain.gain.setValueAtTime(0.0001, when)
    bodyGain.gain.linearRampToValueAtTime(0.95, when + 0.004)
    bodyGain.gain.exponentialRampToValueAtTime(0.001, when + 0.26)
    body.connect(bodyGain)
    bodyGain.connect(bus)
    body.start(when)
    body.stop(when + 0.3)

    // 三角波泛音：小喇叭上真正能听见的那一层
    const tone = ctx.createOscillator()
    tone.type = 'triangle'
    tone.frequency.setValueAtTime(380, when)
    tone.frequency.exponentialRampToValueAtTime(120, when + 0.07)
    const toneGain = ctx.createGain()
    toneGain.gain.setValueAtTime(0.0001, when)
    toneGain.gain.linearRampToValueAtTime(0.26, when + 0.003)
    toneGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.11)
    tone.connect(toneGain)
    toneGain.connect(bus)
    tone.start(when)
    tone.stop(when + 0.13)

    // 鼓槌「啪」：宽频短噪音，手机上主要靠它定位拍点
    noiseBurst(when, 0.022, 0.16, 'bandpass', 2400, 0.9)
  }

  function playDrum(kind, when) {
    if (kind === 0) {
      playKick(when)
    } else if (kind === 1) {
      noiseBurst(when, 0.16, 0.4, 'bandpass', 1900, 0.7)
      const osc = ctx.createOscillator()
      osc.frequency.setValueAtTime(215, when)
      osc.frequency.exponentialRampToValueAtTime(165, when + 0.06)
      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.3, when)
      gain.gain.exponentialRampToValueAtTime(0.001, when + 0.1)
      osc.connect(gain)
      gain.connect(bus)
      osc.start(when)
      osc.stop(when + 0.12)
    } else {
      // 踩镲：手机扬声器在 6~8kHz 有抬升，用通带收窄 + 缩短时值，避免刺耳
      noiseBurst(when, 0.032, 0.16, 'bandpass', 9500, 0.8)
    }
  }

  return {
    ensure: ensure,
    now: now,
    abort: abort,
    get ready() { return !!ctx },
    setInstrument(index) { inst = index },
    playNote(row, hz, when, dur, vel) {
      if (!ctx) return
      const v = vel === undefined ? 1 : vel
      if (inst === 1) playPiano(hz, when, dur, v)
      else if (inst === 2) playBell(hz, when, v)
      else playPluck(hz, when, v)
    },
    playDrum: playDrum,
    close() {
      if (!ctx) return
      try { ctx.close() } catch (error) {}
      ctx = null
      master = null
      bus = null
      noise = null
    }
  }
}

module.exports = { createSynth }

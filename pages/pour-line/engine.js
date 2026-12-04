const LIQUIDS = {
  water: { name: '水', colors: ['#c8ecf8', '#63bfe2', '#2a86ad'], surface: '#eaf8fd', damp: 1.9, kSpr: 19, rate: 0.26, visc: 0, foam: 0, fizz: 0, pourFreq: 1080, pourGain: 0.26, splash: '#8fd3ec', tip: '最普通，也最容易失手。' },
  milk: { name: '牛奶', colors: ['#ffffff', '#f4f0e7', '#dcd5c6'], surface: '#ffffff', damp: 2.3, kSpr: 21, rate: 0.22, visc: 0.3, foam: 0.05, fizz: 0, pourFreq: 920, pourGain: 0.24, splash: '#f6f2ea', tip: '比水稠一点，晃得没那么疯。' },
  soymilk: { name: '豆浆', colors: ['#fffaea', '#f0e4c8', '#d8c8a2'], surface: '#fff6dd', damp: 3.6, kSpr: 30, rate: 0.185, visc: 0.6, foam: 0.1, fizz: 0, pourFreq: 840, pourGain: 0.32, splash: '#f2e6c8', tip: '黏，倒得慢，水花少。' },
  honey: { name: '蜂蜜', colors: ['#ffdd8f', '#e8a33d', '#a8651a'], surface: '#ffe7a6', damp: 9.4, kSpr: 52, rate: 0.185, visc: 1, foam: 0.02, fizz: 0, pourFreq: 760, pourGain: 0.28, splash: '#e6a63f', tip: '几乎不晃，但流速极慢，很容易倒过头。' },
  beer: { name: '啤酒', colors: ['#f8dd96', '#e3ab45', '#b4761e'], surface: '#fff0c4', damp: 2.05, kSpr: 20, rate: 0.24, visc: 0.1, foam: 1, fizz: 0.7, pourFreq: 1150, pourGain: 0.14, splash: '#edb45a', tip: '泡沫不算数——要等它散尽才结算。' },
  coffee: { name: '咖啡', colors: ['#b07a4e', '#6f3f22', '#341b0d'], surface: '#c08a5c', damp: 2.15, kSpr: 20, rate: 0.24, visc: 0.2, foam: 0.16, fizz: 0.1, pourFreq: 880, pourGain: 0.24, splash: '#7a4a2a', tip: '薄薄一层咖啡沫，很快破。' },
  oil: { name: '食用油', colors: ['#ffeeb0', '#f0c24b', '#b0851c'], surface: '#fff3c4', damp: 3.1, kSpr: 25, rate: 0.20, visc: 0.7, foam: 0.04, fizz: 0, pourFreq: 800, pourGain: 0.26, splash: '#f2c95c', tip: '稠、滑，表面张力大，晃起来很慢。' },
  wine: { name: '红酒', colors: ['#b8435c', '#8a2338', '#4a0f1e'], surface: '#d4738a', damp: 3.6, kSpr: 11, rate: 0.25, visc: 0.18, foam: 0, fizz: 0, pourFreq: 960, pourGain: 0.24, splash: '#8a2338', legs: 1, tip: '酒泪会顺着杯壁滑下来。' },
  soda: { name: '汽水', colors: ['#ffe9a3', '#f5c33d', '#e08914'], surface: '#fff4c8', damp: 1.6, kSpr: 15, rate: 0.31, visc: 0, foam: 0.45, fizz: 1, pourFreq: 1300, pourGain: 0.15, splash: '#f0c24a', tip: '气泡一直在顶，水面很难真正平静。' }
}

const VESSELS = {
  glass: { name: '水杯', aspect: 0.54, start: 0.34, target: [0.42, 0.82], kind: 'glass', capacity: 300, pourK: 1, profile: [[0, 0.68], [0.1, 0.76], [0.55, 0.9], [1, 1]] },
  mug: { name: '马克杯', aspect: 0.78, start: 0.28, target: [0.42, 0.82], kind: 'mug', capacity: 400, pourK: 1, profile: [[0, 0.84], [0.08, 0.92], [0.9, 1], [1, 0.97]] },
  jar: { name: '水壶', aspect: 0.9, start: 0.22, target: [0.42, 0.8], kind: 'pitcher', capacity: 1500, pourK: 1.04, profile: [[0, 0.5], [0.05, 0.64], [0.12, 0.84], [0.22, 0.97], [0.34, 1], [0.5, 0.97], [0.64, 0.86], [0.76, 0.7], [0.88, 0.54], [0.94, 0.52], [1, 0.58]] },
  beaker: { name: '量杯', aspect: 0.66, start: 0.3, target: [0.42, 0.82], kind: 'beaker', capacity: 500, pourK: 1, profile: [[0, 0.56], [0.1, 0.6], [1, 1]] },
  snifter: { name: '白兰地杯', aspect: 0.96, start: 0.22, target: [0.42, 0.8], kind: 'snifter', capacity: 400, pourK: 1, profile: [[0, 0.055], [0.05, 0.28], [0.12, 0.58], [0.22, 0.82], [0.34, 0.96], [0.46, 1], [0.6, 0.96], [0.74, 0.84], [0.88, 0.68], [1, 0.58]] },
  gourd: { name: '葫芦瓶', aspect: 0.58, start: 0.2, target: [0.42, 0.8], kind: 'gourd', capacity: 800, pourK: 1.06, profile: [[0, 0]] },
  bucket: { name: '水桶', aspect: 1.05, start: 0.18, target: [0.4, 0.8], kind: 'bucket', capacity: 10000, pourK: 1.1, straight: true, profile: [[0, 0.7], [1, 1]] },
  sink: { name: '水槽', aspect: 1.52, start: 0.14, target: [0.4, 0.8], kind: 'sink', pourX: 0.38, capacity: 20000, pourK: 1.22, profile: [[0, 0.88], [0.06, 0.98], [0.14, 1], [0.86, 1], [0.94, 0.98], [1, 0.88]] },
  tub: { name: '浴缸', aspect: 2.02, start: 0.12, target: [0.4, 0.8], kind: 'tub', pourX: 0.4, capacity: 180000, pourK: 1.32, profile: [[0, 0.72], [0.07, 0.86], [0.16, 0.96], [0.3, 1], [1, 1]] },
  pond: { name: '池塘', aspect: 2.45, start: 0.1, target: [0.4, 0.8], kind: 'pond', capacity: 500000, pourK: 1.4, profile: [[0, 0.5], [0.05, 0.7], [0.12, 0.88], [0.22, 0.97], [0.4, 1], [0.62, 1], [0.8, 0.96], [0.92, 0.9], [1, 0.84]] },
  pool: { name: '泳池', aspect: 2.72, start: 0.08, target: [0.4, 0.8], kind: 'pool', capacity: 2000000, pourK: 1.48, straight: true, profile: [[0, 0.94], [1, 1]] }
}

const SOURCES = {
  water: 'bottle',
  milk: 'carton',
  soymilk: 'cup',
  honey: 'jar',
  beer: 'beer_can',
  coffee: 'machine',
  oil: 'jug',
  wine: 'winebottle',
  soda: 'cola_can'
}

const WAVES = 160
const SPILL_PX = 4
// 略带俯视的画法：杯口椭圆的短半轴 = 半宽 × RIM_TILT，所有容器统一
const RIM_TILT = 0.1
const DAILY_LEN = 10
const DAILY_VESSEL_TIERS = [
  ['glass', 'mug', 'beaker'],
  ['jar', 'bucket'],
  ['sink', 'tub'],
  ['pond', 'pool'],
  ['snifter', 'gourd']
]
const DAILY_SLOT_TIERS = [0, 0, 0, 1, 1, 2, 2, 3, 4, 4]

function dropColor(score) {
  if (score >= 85) return '#2fae63'
  if (score >= 60) return '#e3a33d'
  if (score >= 35) return '#e07a3f'
  return '#c94a3f'
}

function utcKey(date) {
  return (date || new Date()).toISOString().slice(0, 10)
}

function hashSeed(str) {
  let h = 2166136261 >>> 0
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function mulberry32(seed) {
  let a = seed >>> 0
  return function rand() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function planDaily(dateKey) {
  const rand = mulberry32(hashSeed((dateKey || utcKey()) + ':daily:'))
  function pick(arr) {
    return arr[Math.floor(rand() * arr.length)]
  }
  const liquids = Object.keys(LIQUIDS)
  const bag = liquids.slice()
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    const tmp = bag[i]
    bag[i] = bag[j]
    bag[j] = tmp
  }
  const extraPool = liquids.filter((id) => id !== bag[bag.length - 1])
  bag.push(pick(extraPool.length ? extraPool : liquids))
  const plan = []
  let prevV = ''
  for (let i = 0; i < DAILY_LEN; i++) {
    const tier = DAILY_VESSEL_TIERS[DAILY_SLOT_TIERS[i]]
    let pool = tier.filter((id) => id !== prevV)
    if (!pool.length) pool = tier.slice()
    const vessel = pick(pool)
    const v = VESSELS[vessel] || VESSELS.glass
    const span = v.target || [0.42, 0.8]
    const kind = v.kind
    const canLeak = kind !== 'pond' && kind !== 'pool'
    let shake = false
    let leak = false
    if (i >= 3) {
      const roll = rand()
      if (i < 6) {
        if (roll < 0.28) shake = true
        else if (roll < 0.52) {
          if (canLeak) leak = true
          else shake = true
        }
      } else if (roll < 0.22) {
        shake = true
      } else if (roll < 0.44) {
        if (canLeak) leak = true
        else shake = true
      } else if (roll < 0.62) {
        shake = true
        if (canLeak) leak = true
      }
    }
    plan.push({
      liquid: bag[i],
      vessel: vessel,
      target: span[0] + rand() * (span[1] - span[0]),
      shake: shake,
      leak: leak
    })
    prevV = vessel
  }
  if (!plan.some((row) => row.shake)) {
    plan[6 + Math.floor(rand() * 4)].shake = true
  }
  if (!plan.some((row) => row.leak)) {
    const leakable = []
    for (let i = 3; i < plan.length; i++) {
      const kind = (VESSELS[plan[i].vessel] || VESSELS.glass).kind
      if (kind !== 'pond' && kind !== 'pool') leakable.push(i)
    }
    if (leakable.length) plan[leakable[Math.floor(rand() * leakable.length)]].leak = true
  }
  return plan
}

function dateLabel(key) {
  const parts = key.split('-').map(Number)
  return parts[0] + '年' + parts[1] + '月' + parts[2] + '日'
}

function msToUtcMidnight() {
  const now = new Date()
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0, 0)
  return next - now.getTime()
}

function gradeOf(total) {
  if (total >= 950) return '神之倒水'
  if (total >= 850) return '稳得像机器'
  if (total >= 700) return '有天赋'
  if (total >= 500) return '还行'
  if (total >= 300) return '再练练'
  return '水花四溅'
}

function formatVolError(ml) {
  if (ml < 0.5) return '不到 1 毫升'
  if (ml < 10) return (Math.round(ml * 10) / 10) + ' 毫升'
  if (ml < 1000) return Math.round(ml) + ' 毫升'
  const liters = ml / 1000
  if (liters < 10) return (Math.round(liters * 10) / 10) + ' 升'
  return Math.round(liters) + ' 升'
}

function formatCapacity(ml) {
  if (!ml) return ''
  if (ml < 1000) return Math.round(ml) + ' 毫升'
  const liters = ml / 1000
  if (liters < 10 && liters !== Math.round(liters)) return (Math.round(liters * 10) / 10) + ' 升'
  return Math.round(liters) + ' 升'
}

function describeRound(row) {
  if (!row) return ''
  if (row.dir === 'hit' || row.score >= 100) return '正好压线'
  const vol = formatVolError(row.errorMl || 0)
  if (row.dir === 'over') return '超出 ' + vol
  if (row.dir === 'under') return '不够 ' + vol
  return vol
}

function roundPairName(liquidId, vesselId) {
  const L = LIQUIDS[liquidId] || LIQUIDS.water
  const V = VESSELS[vesselId] || VESSELS.glass
  if (L.name === '水') return V.name
  return L.name + V.name
}

function decorateRounds(rounds) {
  return (rounds || []).map((row) => ({
    score: row.score || 0,
    name: row.name || roundPairName(row.liquid, row.vessel),
    color: row.color || dropColor(row.score || 0),
    note: row.note || describeRound(row),
    dir: row.dir || '',
    spilled: !!row.spilled,
    errorMl: row.errorMl || 0
  }))
}

function roundsFromScores(scores, dateKey) {
  const plan = planDaily(dateKey)
  return (scores || []).map((score, i) => {
    const spec = plan[Math.min(i, plan.length - 1)]
    return decorateRounds([{ score: score || 0, liquid: spec.liquid, vessel: spec.vessel }])[0]
  })
}

function createGame(hooks) {
  const audio = (hooks && hooks.audio) || {}
  let ctx = null
  let W = 0
  let H = 0
  let rng = Math.random
  let hudKey = ''
  let dailyPlan = null
  const G = {
    round: 0,
    rounds: 10,
    scores: [],
    roundLog: [],
    mode: 'daily',
    spillCount: 0,
    spillActive: false,
    spillCool: 0,
    endlessRound: 0,
    vesselScale: 1,
    phase: 'ready',
    liquid: 'water',
    vessel: 'glass',
    fill: 0,
    startFill: 0,
    target: 0.5,
    foam: 0,
    tilt: 0,
    sourceTilt: 0.16,
    wave: new Float32Array(WAVES),
    vel: new Float32Array(WAVES),
    waveTmp: new Float32Array(WAVES),
    pourT: 0,
    stillT: 0,
    waitT: 0,
    settleT: 0,
    errorPx: 0,
    errorLabel: '',
    lastScore: 0,
    flash: 0,
    shake: 0,
    spill: 0,
    puddle: 0,
    spillFlash: 0,
    spillFlow: 0,
    spillBurstT: 0,
    endAfterScore: false,
    cracks: null,
    splash: [],
    bubbles: [],
    legs: [],
    box: { x: 0, y: 0, w: 0, h: 0 },
    muted: false,
    shakeAmt: 0,
    endDelay: 0,
    surfaceFlat: false,
    hazardShake: false,
    hazardLeak: false,
    wobble: 0,
    wobbleT: 0
  }

  function sfx(name) {
    const fn = audio[name]
    if (!fn) return
    const args = Array.prototype.slice.call(arguments, 1)
    fn.apply(audio, args)
  }

  function liquid() {
    return LIQUIDS[G.liquid] || LIQUIDS.water
  }

  function vessel() {
    return VESSELS[G.vessel] || VESSELS.glass
  }

  function vesselClearance(v) {
    const kind = (v || vessel()).kind
    if (kind === 'sink') return 100
    if (kind === 'tub') return 64
    if (kind === 'bucket') return 44
    if (kind === 'pond' || kind === 'pool') return 40
    if (kind === 'snifter') return 36
    return 28
  }

  function seedFrom(str) {
    rng = mulberry32(hashSeed(str))
  }

  function sourceType() {
    return SOURCES[G.liquid] || 'bottle'
  }

  function sourceSlotH() {
    const type = sourceType()
    if (type === 'machine') return 148
    if (type === 'winebottle') return 128
    if (type === 'cup' || type === 'jar') return 76
    return 112
  }

  function vesselExtras(v, w) {
    const kind = v.kind
    let L = 0
    let R = 0
    let T = 0
    if (kind === 'mug') R = w * 0.36 + 8
    if (kind === 'pitcher') {
      L = w * 0.36 + 8
      R = 42
      T = 14
    }
    if (kind === 'beaker') R = 16
    if (kind === 'bucket') T = 36
    if (kind === 'sink') {
      L = 22
      R = 22
      // 台面和水龙头要高出盆口后沿，盆口越宽抬得越多
      T = Math.ceil(70 + Math.max(13, w / 2 * RIM_TILT))
    }
    if (kind === 'tub') T = 56
    if (kind === 'pool') {
      L = 10
      R = 10
      T = 26
    }
    if (kind === 'snifter') T = 12
    const B = kind === 'snifter' ? 76 : (kind === 'tub' ? 18 : 0)
    return { L, R, T, B }
  }

  function layout() {
    const v = vessel()
    const aspect = Math.max(0.45, Math.min(4.2, v.aspect))
    const machine = sourceType() === 'machine'
    const machineNeed = machine ? 94 : 0
    const slot = sourceSlotH()
    const gap = machine ? 38 : vesselClearance(v)
    const margin = 16
    let maxW = Math.min(W * 0.72, 820)
    // T、B 与宽度无关，先按 0 宽取一次：容器上方的水龙头、提手和下方的杯脚都要算进可用高度
    const pad = vesselExtras(v, 0)
    let maxH = Math.min(H - margin * 2 - slot - gap - pad.T - pad.B, v.kind === 'snifter' ? H * 0.38 : H * 0.64, 560)
    maxW = Math.max(72, maxW)
    maxH = Math.max(64, maxH)
    let h = Math.min(maxH, maxW / aspect)
    let w = h * aspect
    if (w > maxW) {
      w = maxW
      h = w / aspect
    }
    // 水槽的台面高度随盆口宽度变化，所以宽度和高度要一起迭代到都放得下
    for (let i = 0; i < 6; i++) {
      const extra = vesselExtras(v, w)
      const side = (W - w) / 2
      const needL = Math.max(margin, extra.L, machineNeed)
      const needR = Math.max(margin, extra.R)
      const fitW = W - needL - needR
      const fitH = H - margin * 2 - slot - gap - extra.T - extra.B
      if (w <= fitW && h <= fitH) break
      if (w > fitW) {
        w = Math.max(64, Math.min(w, fitW))
        h = w / aspect
      }
      if (h > fitH) {
        h = Math.max(64, fitH)
        w = h * aspect
      }
    }
    const extra = vesselExtras(v, w)
    const groupH = slot + gap + extra.T + h + extra.B
    const groupY = Math.max(4, (H - groupH) * 0.12)
    const x = (W - w) / 2
    let y = groupY + slot + gap + extra.T
    y = Math.max(slot + gap + extra.T + 6, Math.min(y, H - h - Math.max(24, extra.B)))
    G.box = { x: x, y: y, w: w, h: h }
  }

  function buildHud() {
    const total = G.scores.reduce((sum, n) => sum + n, 0)
    let roundlbl = ''
    if (G.mode === 'endless') {
      roundlbl = G.phase === 'scored'
        ? '本次 ' + G.lastScore + ' 分'
        : '第 ' + G.endlessRound + ' 次'
    } else if (G.phase === 'scored') {
      roundlbl = '本次 ' + G.lastScore + ' 分'
    } else {
      roundlbl = '第 ' + Math.min(G.round + 1, G.rounds) + ' / ' + G.rounds + ' 次'
    }
    const dots = []
    if (G.mode === 'endless') {
      for (let i = 0; i < 3; i++) dots.push({ on: i < G.spillCount, now: false, spill: i < G.spillCount })
    } else {
      for (let i = 0; i < G.rounds; i++) {
        dots.push({
          on: i < G.scores.length,
          now: i === G.round && G.phase !== 'over',
          spill: false
        })
      }
    }
    const L = liquid()
    const V = vessel()
    let hintHazard = ''
    let hazardKind = ''
    if (G.hazardShake && G.hazardLeak) {
      hintHazard = '又晃又漏'
      hazardKind = 'both'
    } else if (G.hazardShake) {
      hintHazard = '会晃'
      hazardKind = 'shake'
    } else if (G.hazardLeak) {
      hintHazard = '在漏'
      hazardKind = 'leak'
    }
    return {
      score: total,
      scoreCap: G.mode === 'daily',
      roundlbl,
      phase: G.phase,
      hintLead: L.name,
      hintVessel: V.name,
      hintCap: formatCapacity(V.capacity),
      hintHazard: hintHazard,
      hazardKind: hazardKind,
      hintTip: G.hazardShake && G.hazardLeak
        ? '杯子又晃又漏，得边倒边看水位。'
        : G.hazardShake
          ? '这只杯子会自己晃。'
          : G.hazardLeak
            ? '这只杯子在漏，倒完还会往下掉。'
            : L.tip,
      errorPx: Math.round(G.errorPx),
      errorLabel: G.errorLabel || formatVolError(0),
      lastScore: G.lastScore,
      spilled: G.spill * (G.box.h * 0.9) > SPILL_PX,
      foamy: G.foam > 0.03,
      dots,
      liqName: L.name,
      liqColor: L.colors[1],
      endlessHud: G.mode === 'endless',
      spills: G.spillCount,
      pours: G.endlessRound
    }
  }

  function updateHud() {
    const hud = buildHud()
    const key = JSON.stringify(hud)
    if (key === hudKey) return
    hudKey = key
    if (hooks && hooks.onHud) hooks.onHud(hud)
  }

  function pickEndlessVessel(round) {
    const tiers = [
      ['glass', 'mug', 'beaker'],
      ['jar', 'bucket'],
      ['sink', 'tub'],
      ['pond', 'pool'],
      ['snifter', 'gourd']
    ]
    let max = 0
    if (round >= 4) max = 1
    if (round >= 7) max = 2
    if (round >= 11) max = 3
    if (round >= 16) max = 4
    const weighted = []
    for (let i = 0; i <= max; i++) {
      const copies = i === max ? 4 : 1
      for (let c = 0; c < copies; c++) {
        for (let j = 0; j < tiers[i].length; j++) weighted.push(tiers[i][j])
      }
    }
    let pool = weighted.filter((id) => id !== G.vessel)
    if (!pool.length) pool = weighted.slice()
    return pool[Math.floor(rng() * pool.length)]
  }

  function pickEndlessHazards(round, kind) {
    G.hazardShake = false
    G.hazardLeak = false
    if (round < 8) return
    const canLeak = kind !== 'pond' && kind !== 'pool'
    const roll = rng()
    if (round >= 16) {
      if (roll < 0.28) G.hazardShake = true
      else if (roll < 0.56 && canLeak) G.hazardLeak = true
      else if (roll < 0.78) {
        G.hazardShake = true
        if (canLeak) G.hazardLeak = true
      }
    } else if (round >= 12) {
      if (roll < 0.38) G.hazardShake = true
      else if (roll < 0.7 && canLeak) G.hazardLeak = true
    } else {
      if (roll < 0.32) G.hazardShake = true
      else if (roll < 0.55 && canLeak) G.hazardLeak = true
    }
  }

  function startRound() {
    if (G.mode === 'endless') {
      G.endlessRound++
      const liqPool = Object.keys(LIQUIDS).filter((id) => id !== G.liquid)
      const liquids = liqPool.length ? liqPool : Object.keys(LIQUIDS)
      G.liquid = liquids[Math.floor(rng() * liquids.length)]
      G.vessel = pickEndlessVessel(G.endlessRound)
      G.vesselScale = 1
    } else {
      const spec = (dailyPlan && dailyPlan[G.round]) || { liquid: 'water', vessel: 'glass' }
      G.liquid = spec.liquid
      G.vessel = spec.vessel
      G.vesselScale = 1
    }
    const v = vessel()
    if (G.mode === 'endless') pickEndlessHazards(G.endlessRound, v.kind)
    else {
      const spec = dailyPlan && dailyPlan[G.round]
      G.hazardShake = !!(spec && spec.shake)
      G.hazardLeak = !!(spec && spec.leak)
    }
    G.wobble = 0
    G.wobbleT = 0
    G.phase = 'ready'
    G.fill = Math.min(0.5, v.start * (G.mode === 'endless' ? 0.75 + rng() * 0.5 : 1))
    const span = v.target || [0.42, 0.8]
    if (G.mode === 'daily' && dailyPlan && dailyPlan[G.round]) {
      G.target = dailyPlan[G.round].target
    } else {
      G.target = span[0] + Math.random() * (span[1] - span[0])
    }
    G.fill = Math.min(G.fill, Math.max(0.04, G.target - 0.2))
    G.startFill = G.fill
    G.foam = 0
    G.tilt = 0
    G.sourceTilt = 0.16
    G.spill = 0
    G.spillActive = false
    G.puddle = 0
    G.spillFlash = 0
    G.spillFlow = 0
    G.spillBurstT = 0
    G.endAfterScore = false
    G.cracks = null
    G.wave.fill(0)
    G.vel.fill(0)
    G.splash = []
    G.bubbles = []
    G.legs = []
    G.stillT = 0
    G.waitT = 0
    G.pourT = 0
    G.surfaceFlat = false
    G.settleT = 0
    G.endDelay = 0
    layout()
    updateHud()
  }

  function beginPour() {
    if (G.phase !== 'ready') return
    G.phase = 'pouring'
    G.pourT = 0
    sfx('pourStart', liquid())
    updateHud()
  }

  function endPour() {
    if (G.phase !== 'pouring') return
    G.phase = 'settling'
    G.stillT = 0
    G.settleT = 0
    G.surfaceFlat = false
    sfx('pourStop')
    const L = liquid()
    const box = G.box
    const innerH = box.h * 0.9
    if (L.legs) {
      const baseY = box.y + box.h - G.fill * innerH
      for (let i = 0; i < 7; i++) {
        G.legs.push({
          x: box.x + box.w * (0.1 + Math.random() * 0.8),
          y: baseY - 6 - Math.random() * 10,
          v: 8 + Math.random() * 22,
          w: 1.3 + Math.random() * 2.4,
          life: 1
        })
      }
    }
    const viscMul = Math.max(0.2, 1 - L.visc * 0.55)
    const sign = Math.random() < 0.5 ? -1 : 1
    if (wineSurface()) {
      applyWineTilt((2.6 + Math.random() * 1.1) * sign, 0)
    } else {
      const glassy = glassySurface()
      const modes = L.visc >= 0.95
        ? [{ k: 1, a: (1.4 + Math.random() * 0.9) * sign, ph: 0 }]
        : glassy
          ? [
              { k: 1, a: viscMul * (1.2 + Math.random() * 0.8) * sign, ph: 0 },
              { k: 2, a: viscMul * (0.28 + Math.random() * 0.22) * (Math.random() < 0.5 ? -1 : 1), ph: Math.random() * 0.8 }
            ]
          : [
              { k: 1, a: viscMul * (1.3 + Math.random() * 1.0) * (Math.random() < 0.5 ? -1 : 1), ph: Math.random() * 0.6 },
              { k: 2, a: viscMul * (0.55 + Math.random() * 0.55) * (Math.random() < 0.5 ? -1 : 1), ph: Math.random() * 1.2 },
              { k: 3, a: viscMul * (0.18 + Math.random() * 0.28) * (Math.random() < 0.5 ? -1 : 1), ph: Math.random() * 1.8 }
            ]
      for (let i = 0; i < WAVES; i++) {
        const t = i / (WAVES - 1)
        let delta = 0
        for (let m = 0; m < modes.length; m++) {
          const mode = modes[m]
          delta += mode.a * Math.sin(Math.PI * mode.k * t + mode.ph) * (mode.k === 1 ? 1 : 0.8)
        }
        G.wave[i] += delta
      }
    }
    updateHud()
  }

  function surfaceY(i) {
    const box = G.box
    const inner = box.h * 0.9
    const base = box.y + box.h - G.fill * inner
    const i0 = Math.max(0, Math.min(WAVES - 1, Math.floor(i)))
    const i1 = Math.min(WAVES - 1, i0 + 1)
    const f = Math.max(0, Math.min(1, i - i0))
    return base - (G.wave[i0] * (1 - f) + G.wave[i1] * f)
  }

  function recenterWave() {
    let sum = 0
    for (let i = 0; i < WAVES; i++) sum += G.wave[i]
    const mean = sum / WAVES
    if (Math.abs(mean) < 1e-6) return
    for (let i = 0; i < WAVES; i++) G.wave[i] -= mean
  }

  function glassySurface() {
    return G.liquid === 'water' || G.liquid === 'coffee'
  }

  function wineSurface() {
    return G.liquid === 'wine'
  }

  function wineTiltFit() {
    let num = 0
    let vnum = 0
    let den = 0
    for (let i = 0; i < WAVES; i++) {
      const x = (i / (WAVES - 1)) * 2 - 1
      num += G.wave[i] * x
      vnum += G.vel[i] * x
      den += x * x
    }
    return {
      a: den > 1e-6 ? num / den : 0,
      va: den > 1e-6 ? vnum / den : 0
    }
  }

  function applyWineTilt(a, va) {
    for (let i = 0; i < WAVES; i++) {
      const x = (i / (WAVES - 1)) * 2 - 1
      G.wave[i] = a * x
      G.vel[i] = va * x
    }
  }

  function blurField(arr, passes) {
    const tmp = G.waveTmp
    for (let p = 0; p < passes; p++) {
      tmp.set(arr)
      arr[1] = tmp[1] * 0.5 + tmp[0] * 0.25 + tmp[2] * 0.25
      arr[WAVES - 2] = tmp[WAVES - 2] * 0.5 + tmp[WAVES - 3] * 0.25 + tmp[WAVES - 1] * 0.25
      for (let i = 2; i < WAVES - 2; i++) {
        arr[i] = (tmp[i - 2] + tmp[i - 1] * 4 + tmp[i] * 6 + tmp[i + 1] * 4 + tmp[i + 2]) / 16
      }
    }
  }

  function lowCorner() {
    const box = G.box
    const leftY = surfaceY(Math.round(WAVES * 0.02))
    const rightY = surfaceY(Math.round(WAVES * 0.98))
    if (leftY < rightY) return { x: box.x, y: box.y }
    return { x: box.x + box.w, y: box.y }
  }

  function targetLineY() {
    return G.box.y + G.box.h - G.target * G.box.h * 0.9
  }

  function leakSide() {
    return vessel().kind === 'mug' ? -1 : 1
  }

  function leakPoint() {
    const box = G.box
    const inner = box.h * 0.9
    const targetY = targetLineY()
    const floorY = box.y + box.h
    const startY = box.y + box.h - Math.max(0.02, G.startFill) * inner
    const prefer = targetY + Math.max(12, floorY - targetY) * 0.5
    const lo = targetY + Math.max(8, box.h * 0.03)
    const hi = startY - Math.max(6, box.h * 0.02)
    const y = lo > hi ? (targetY + startY) * 0.5 : Math.max(lo, Math.min(hi, prefer))
    const side = leakSide()
    const wall = wallAtY(y, side)
    return { x: wall.x, y: y, side: side }
  }

  function wallAtY(y, side) {
    const box = G.box
    const t = Math.max(0, Math.min(1, (box.y + box.h - y) / Math.max(1, box.h)))
    const hw = profileHalf(vessel(), t) * (box.w / 2)
    return { x: box.x + box.w / 2 + side * hw, t: t }
  }

  function makeCracks() {
    if (G.cracks) return
    const span = []
    const n = 8
    const u0 = 0.62
    for (let i = 0; i <= n; i++) {
      const k = i / n
      const u = u0 + k * (1 - u0)
      span.push({
        u: u,
        dy: Math.sin(u * 14.2 + 0.7) * 2.3 + Math.cos(u * 6.6) * 1.2 + (Math.random() - 0.5) * 1.7
      })
    }
    const specs = [{ side: 1, u0: 0.9 + Math.random() * 0.07 }]
    if (Math.random() > 0.4) specs.push({ side: 1, u0: 0.74 + Math.random() * 0.1 })
    const branches = []
    for (let i = 0; i < specs.length; i++) {
      const spec = specs[i]
      const segs = []
      let dx = 0
      let dy = 0
      const steps = 4 + Math.floor(Math.random() * 3)
      for (let s = 0; s < steps; s++) {
        dx += spec.side * (1.1 + Math.random() * 3.2) + (Math.random() - 0.5) * 4.2
        dy += 3.4 + Math.random() * 6.2
        segs.push([dx, dy])
      }
      const fork = []
      if (Math.random() > 0.22 && segs.length > 1) {
        let fx = segs[1][0]
        let fy = segs[1][1]
        for (let s = 0; s < 3; s++) {
          fx += -spec.side * (2 + Math.random() * 5) + (Math.random() - 0.5) * 3
          fy += 2.2 + Math.random() * 5
          fork.push([fx, fy])
        }
      }
      branches.push({
        side: spec.side,
        u0: spec.u0,
        segs: segs,
        fork: fork,
        leak: spec.u0 > 0.84
      })
    }
    G.cracks = { span: span, branches: branches }
  }

  function scoreNow() {
    const box = G.box
    const inner = box.h * 0.9
    let sum = 0
    let n = 0
    for (let i = Math.floor(WAVES * 0.34); i <= Math.floor(WAVES * 0.66); i++) {
      sum += surfaceY(i)
      n++
    }
    const surf = sum / n
    const targetY = box.y + box.h - G.target * inner
    const err = Math.abs(surf - targetY)
    G.errorPx = err
    const cap = vessel().capacity || 300
    const errorMl = cap * err / Math.max(1, inner)
    const bullseye = 2
    const spilled = G.spill * inner > SPILL_PX
    const dir = spilled ? 'over' : (err <= bullseye ? 'hit' : (surf > targetY ? 'under' : 'over'))
    const tol = box.h * 0.12
    const raw = Math.max(0, 1 - err / tol)
    let pts = Math.round(100 * Math.pow(raw, 1.08))
    if (!spilled && err <= bullseye) pts = 100
    if (spilled) pts = 0
    G.errorLabel = describeRound({ dir, errorMl, score: pts, spilled: spilled })
    G.lastScore = pts
    G.scores.push(pts)
    const L = liquid()
    const V = vessel()
    G.roundLog.push({
      score: pts,
      liquid: G.liquid,
      vessel: G.vessel,
      name: L.name === '水' ? V.name : L.name + V.name,
      errorMl,
      dir,
      spilled: spilled,
      color: dropColor(pts)
    })
    G.phase = 'scored'
    G.waitT = 0
    G.flash = 1
    G.shake = 0
    if (!spilled) sfx('score', pts >= 85)
    for (let i = 0; i < 10; i++) {
      G.splash.push({
        x: box.x + box.w * (0.2 + Math.random() * 0.6),
        y: surf,
        vx: (Math.random() - 0.5) * 90,
        vy: -Math.random() * 140,
        life: 1,
        r: 1 + Math.random() * 2.2
      })
    }
    updateHud()
  }

  function finish(reason) {
    if (G.phase === 'over') return
    sfx('pourStop')
    G.phase = 'over'
    const total = G.scores.reduce((sum, n) => sum + n, 0)
    updateHud()
    if (hooks && hooks.onOver) {
      hooks.onOver({
        mode: G.mode,
        total,
        scores: G.scores.slice(),
        rounds: (G.roundLog || []).slice(),
        spillCount: G.spillCount,
        reason: reason || 'done'
      })
    }
  }

  function nextRound() {
    G.round++
    if (G.round >= G.rounds) {
      finish('done')
      return
    }
    startRound()
  }

  function physics(dt) {
    const box = G.box
    const inner = box.h * 0.9
    const L = liquid()
    const sourceGoal = G.phase === 'pouring' ? 1.85 : 0.16
    G.sourceTilt += (sourceGoal - G.sourceTilt) * Math.min(1, dt * 8)

    if (G.phase === 'pouring') {
      G.pourT += dt
      const pourK = vessel().pourK || 1
      G.fill = Math.min(1.02, G.fill + L.rate * 1.12 * pourK * fillWidthK() * dt)
      sfx('pourOver', Math.min(1, Math.max(0, G.fill - G.target) / 0.2))
      const pourIdx = Math.floor(WAVES * ((vessel().pourX == null ? 0.5 : vessel().pourX)))
      const glassy = glassySurface()
      const wine = wineSurface()
      const kick = (32 + 48 * (1 - L.visc)) * (G.shakeAmt > 0.2 ? 1.35 : 1)
      const dip = wine ? 0.7 : 1.15 + 1.7 * (1 - L.visc)
      const span = wine ? 18 : glassy ? 14 : 9
      const jitter = glassy || wine ? (Math.random() - 0.5) * kick * (wine ? 0.012 : 0.03) : 0
      for (let k = -span; k <= span; k++) {
        const i = pourIdx + k
        if (i < 0 || i >= WAVES) continue
        const w = Math.exp(-(k * k) / (wine ? 56 : glassy ? 38 : 18))
        G.wave[i] -= dip * w
        G.vel[i] += glassy || wine ? jitter * w : (Math.random() - 0.5) * kick * w * 0.12
      }
      recenterWave()
      if (Math.random() < (wine ? 0.16 : 0.55)) {
        G.splash.push({
          x: box.x + box.w * (vessel().pourX == null ? 0.5 : vessel().pourX) + (Math.random() - 0.5) * 10,
          y: surfaceY(pourIdx),
          vx: (Math.random() - 0.5) * 70,
          vy: -40 - Math.random() * 90,
          life: 1,
          r: 1 + Math.random() * 1.8 * (1 - L.visc * 0.6)
        })
      }
      if (L.foam > 0) {
        const grow = (L.foam === 1 ? 0.3 : L.foam * 0.5) * dt * (1 - G.fill * 0.3)
        G.foam = Math.min(0.22, G.foam + grow)
      }
      if (G.hazardShake) {
        G.wobbleT += dt
        const sway = Math.sin(G.wobbleT * 4.6) * 0.72 + Math.sin(G.wobbleT * 2.3) * 0.28
        G.wobble = sway * 5.5
        const kickS = 48 * (1 - L.visc * 0.55)
        for (let i = 0; i < WAVES; i++) {
          const x = (i / (WAVES - 1)) * 2 - 1
          G.vel[i] += sway * kickS * x * dt
        }
      }
    } else {
      G.wobble *= Math.max(0, 1 - dt * 4.5)
    }

    if (G.hazardLeak && (G.phase === 'pouring' || G.phase === 'settling') && G.fill > 0.03) {
      const hole = leakPoint()
      const surf = box.y + box.h - G.fill * inner
      if (surf < hole.y - 1) {
        const head = Math.min(0.55, (hole.y - surf) / Math.max(24, inner))
        const viscMul = 1 - L.visc * 0.5
        const drain = (0.035 + head * 0.08) * viscMul * dt
        G.fill = Math.max(0.02, G.fill - drain)
        G.puddle = Math.min(1, G.puddle + drain * 1.35)
      }
    }

    if (G.fill > 0.985 && G.phase === 'pouring') {
      const over = Math.min(0.006, G.fill - 0.985)
      G.fill -= over
      G.puddle = Math.min(1, G.puddle + over * 3.2)
      if (Math.random() < 0.25) {
        const corner = lowCorner()
        G.splash.push({
          x: corner.x + (Math.random() - 0.5) * 8,
          y: corner.y + 6,
          vx: (Math.random() - 0.5) * 50,
          vy: 30 + Math.random() * 60,
          life: 1,
          r: 1.4 + Math.random() * 2
        })
      }
    }

    if (G.foam > 0 && G.phase !== 'scored' && G.phase !== 'over') {
      const popRate = 0.055 + G.shakeAmt * 0.12 + (L.fizz ? 0.02 : 0) + (G.phase === 'settling' ? 0.28 : 0)
      const before = G.foam
      G.foam = Math.max(0, G.foam - popRate * dt)
      if (before > 0.02 && Math.random() < (before - G.foam) * 25) sfx('pop')
    }

    if (L.fizz > 0.5 && G.phase !== 'over') {
      if (Math.random() < 0.55) {
        G.bubbles.push({
          x: box.x + 8 + Math.random() * (box.w - 16),
          y: box.y + box.h - 4,
          vy: -30 - Math.random() * 70,
          r: 0.8 + Math.random() * 1.8,
          life: 1
        })
      }
      if (G.phase === 'pouring' && Math.random() < 0.08) {
        G.vel[Math.floor(Math.random() * WAVES)] += (Math.random() - 0.5) * 4
      }
    }
    for (let i = 0; i < G.bubbles.length; i++) {
      const bubble = G.bubbles[i]
      bubble.y += bubble.vy * dt
      bubble.x += Math.sin((bubble.y + bubble.r) * 0.05) * 6 * dt
      bubble.vy *= 0.995
      if (bubble.y < surfaceY(Math.floor(WAVES / 2)) - 2) bubble.life = 0
    }
    if (G.bubbles.length > 120) G.bubbles = G.bubbles.filter((item) => item.life > 0).slice(-120)
    else G.bubbles = G.bubbles.filter((item) => item.life > 0)

    if (G.shakeAmt > 0.05) {
      const i0 = Math.floor(WAVES * 0.5)
      for (let k = -10; k <= 10; k++) {
        const i = i0 + k
        if (i >= 0 && i < WAVES) G.vel[i] += (Math.random() - 0.5) * G.shakeAmt * 40 * (1 - Math.abs(k) / 11)
      }
    }

    const thick = L.visc >= 0.95
    const wine = wineSurface()
    if (G.phase === 'scored' || G.phase === 'over' || G.surfaceFlat) {
      G.vel.fill(0)
      if (G.surfaceFlat) G.wave.fill(0)
    } else if (wine && G.phase === 'settling') {
      const tilt = wineTiltFit()
      let a = tilt.a
      let va = tilt.va
      va += (-24 * a - 6.4 * va) * dt
      a += va * dt
      a *= Math.exp(-dt / 0.72)
      va *= Math.exp(-dt / 0.72)
      applyWineTilt(a, va)
      recenterWave()
    } else {
    const dx = box.w / (WAVES - 1)
    const speed = wine ? 140 : 250 * (1 - L.visc * 0.48)
    const couple = (speed * speed) / (dx * dx)
    const kRest = G.phase === 'settling' ? (thick ? 4.2 : 16) : 2.5
    let dampW = L.damp * 0.85
    if (G.phase === 'settling') {
      if (thick) {
        dampW *= 1.2
      } else {
        dampW *= 6.4
        if (G.settleT > 0.22) dampW *= 2.8
        if (G.settleT > 0.55) dampW *= 2.2
      }
    }
    let peakV = 0
    for (let i = 0; i < WAVES; i++) peakV = Math.max(peakV, Math.abs(G.vel[i]))
    if (peakV > 1500) {
      G.vel.fill(0)
      for (let pass = 0; pass < 6; pass++) {
        for (let i = 1; i < WAVES - 1; i++) {
          G.wave[i] = (G.wave[i - 1] + G.wave[i] * 2 + G.wave[i + 1]) * 0.25
        }
      }
    }
    const hMax = (0.7 * dx) / Math.max(speed, 40)
    const steps = Math.max(8, Math.ceil(dt / hMax))
    const hSub = dt / steps
    const lim = inner * 0.08
    for (let s = 0; s < steps; s++) {
      for (let i = 0; i < WAVES; i++) {
        const left = i > 0 ? G.wave[i - 1] : G.wave[i]
        const right = i < WAVES - 1 ? G.wave[i + 1] : G.wave[i]
        const acc = couple * (left + right - 2 * G.wave[i]) - kRest * G.wave[i] - dampW * G.vel[i]
        G.vel[i] += acc * hSub
      }
      for (let i = 0; i < WAVES; i++) {
        G.wave[i] += G.vel[i] * hSub
        if (G.wave[i] > lim) {
          G.wave[i] = lim
          if (G.vel[i] > 0) G.vel[i] = 0
        } else if (G.wave[i] < -lim) {
          G.wave[i] = -lim
          if (G.vel[i] < 0) G.vel[i] = 0
        }
      }
    }
    blurField(G.wave, wine ? 4 : glassySurface() ? 3 : 1)
    if (glassySurface() || wine) blurField(G.vel, 2)
    if (G.phase === 'settling') {
      if (thick) {
        const k = 1 - Math.exp(-dt / 0.34)
        for (let i = 0; i < WAVES; i++) {
          G.wave[i] *= 1 - k
          G.vel[i] *= 1 - k
        }
        blurField(G.wave, 1)
      } else {
        blurField(G.wave, glassySurface() ? 2 : 1)
      }
      recenterWave()
    }

    recenterWave()
    }

    let maxV = 0
    let maxW = 0
    let loW = Infinity
    let hiW = -Infinity
    for (let i = 0; i < WAVES; i++) {
      maxV = Math.max(maxV, Math.abs(G.vel[i]))
      maxW = Math.max(maxW, Math.abs(G.wave[i]))
      loW = Math.min(loW, G.wave[i])
      hiW = Math.max(hiW, G.wave[i])
    }
    const span = hiW - loW
    if (G.phase === 'settling') {
      G.settleT += dt
      if (!G.surfaceFlat) {
        const quiet = thick
          ? span < 0.7 && maxV < 4 && G.settleT > 0.42
          : wine
            ? span < 0.85 && maxV < 3.5 && G.settleT > 0.52
            : span < 2.4 && maxV < 9 && G.foam < 0.06 && G.settleT > 0.16
        const timeout = G.settleT > (thick ? 0.88 : wine ? 1.05 : 0.7)
        if (quiet || timeout) {
          G.wave.fill(0)
          G.vel.fill(0)
          G.foam = Math.min(G.foam, 0.02)
          G.surfaceFlat = true
          G.stillT = 0
        }
      } else {
        G.wave.fill(0)
        G.vel.fill(0)
        G.stillT += dt
      }
    }
    const settled = G.phase === 'settling' && G.surfaceFlat && G.stillT > (G.hazardLeak ? 0.32 : 0.12)

    G.spillFlow = 0
    const overTarget = G.fill - G.target
    const overPx = overTarget * inner
    if (settled && overPx > SPILL_PX) {
      G.spill = Math.max(G.spill, overTarget)
      G.spillFlow = Math.max(G.spillFlow, Math.min(0.05, (overPx - SPILL_PX) / Math.max(1, inner) + 0.012))
      G.spillFlash = 1
      G.puddle = Math.min(1, G.puddle + Math.min(0.03, overTarget) * dt * 0.9)
      makeCracks()
      if (Math.random() < 0.28) {
        const side = 1
        const land = wallAtY(box.y + box.h, side)
        G.splash.push({
          x: land.x + side * 10 + (Math.random() - 0.5) * 8,
          y: groundY() + 14,
          vx: side * (12 + Math.random() * 28) + (Math.random() - 0.5) * 16,
          vy: 18 + Math.random() * 40,
          life: 1,
          r: 1.2 + Math.random() * 2
        })
      }
    }
    const rimY = box.y
    const leftY = surfaceY(Math.round(WAVES * 0.02))
    const rightY = surfaceY(Math.round(WAVES * 0.98))
    const surfLow = Math.min(leftY, rightY)
    if (G.phase === 'pouring' && surfLow < rimY - 1 && G.fill > 0.05) {
      const excess = Math.min(0.03, (rimY - surfLow) / inner)
      G.fill = Math.max(0, G.fill - excess * 0.35)
      G.puddle = Math.min(1, G.puddle + excess * 2.2)
      if (G.cracks && Math.random() < 0.5) {
        G.splash.push({
          x: leftY < rightY ? box.x + box.w * 0.02 : box.x + box.w * 0.98,
          y: rimY,
          vx: (Math.random() - 0.5) * 40,
          vy: 20 + Math.random() * 40,
          life: 1,
          r: 1.5 + Math.random() * 2.2
        })
      }
    }

    if (G.spillFlow > 0.0008) {
      if (!G.spillActive) {
        G.spillActive = true
        G.spillCount++
        sfx('spill')
        updateHud()
        if (G.mode === 'endless' && G.spillCount >= 3) G.endAfterScore = true
      }
    }

    if (G.phase === 'settling') {
      if (settled) {
        if (G.cracks && G.spillBurstT < 0.32) {
          G.spillBurstT += dt
          updateHud()
        } else {
          scoreNow()
        }
      } else {
        updateHud()
      }
    }

    if (G.phase === 'scored') {
      G.waitT += dt
      if (G.waitT > 0.55) {
        if (G.endAfterScore) finish('spill')
        else nextRound()
      }
    }

    for (let i = 0; i < G.splash.length; i++) {
      const p = G.splash[i]
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 520 * dt
      p.life -= dt * 1.5
    }
    G.splash = G.splash.filter((p) => p.life > 0)
    for (let i = 0; i < G.legs.length; i++) {
      G.legs[i].y += G.legs[i].v * dt
      G.legs[i].life -= dt * 0.22
    }
    G.legs = G.legs.filter((leg) => leg.life > 0)
    G.shakeAmt = Math.max(0, G.shakeAmt - dt * 1.8)
    if (G.flash > 0) G.flash = Math.max(0, G.flash - dt * 2.2)
    if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 22)
    if (G.spillFlash > 0) G.spillFlash = Math.max(0, G.spillFlash - dt * 2)
  }

  function roundRectPath(x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2)
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.arcTo(x + w, y, x + w, y + h, radius)
    ctx.arcTo(x + w, y + h, x, y + h, radius)
    ctx.arcTo(x, y + h, x, y, radius)
    ctx.arcTo(x, y, x + w, y, radius)
    ctx.closePath()
  }

  function oval(x, y, rx, ry) {
    ctx.beginPath()
    if (ctx.ellipse) ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2)
    else ctx.arc(x, y, Math.max(0.1, rx), 0, Math.PI * 2)
    ctx.closePath()
  }

  function gourdGeom() {
    const box = G.box
    const w = box.w
    const h = box.h
    const top = box.y
    const bot = top + h
    const cx = box.x + w / 2
    const r1 = w * 0.5
    const r2 = r1 * 0.62
    const d = 0.88 * (r1 + r2)
    const neck = Math.max(14, h * 0.11)
    const need = r1 + d + r2 + neck
    const s = need > h - 2 ? (h - 2) / need : 1
    const R1 = r1 * s
    const R2 = r2 * s
    const D = d * s
    const neckH = neck * s
    const c1y = bot - R1
    const c2y = c1y - D
    const aa = (R1 * R1 - R2 * R2 + D * D) / (2 * D)
    const hh = Math.sqrt(Math.max(0.0001, R1 * R1 - aa * aa))
    const wy = c1y - aa
    const neckR = Math.max(6, R2 * 0.34)
    const mouthR = Math.max(7, R2 * 0.4)
    const alpha = Math.asin(Math.min(0.92, neckR / Math.max(R2, 1)))
    const neckRightA = -Math.PI / 2 + alpha
    const neckLeftA = -Math.PI / 2 - alpha
    const neckY = c2y + R2 * Math.sin(neckRightA)
    return {
      cx: cx,
      top: top,
      bot: bot,
      w: w,
      h: h,
      R1: R1,
      R2: R2,
      c1y: c1y,
      c2y: c2y,
      aa: aa,
      hh: hh,
      wy: wy,
      neckH: neckH,
      neckR: neckR,
      mouthR: mouthR,
      neckY: neckY,
      neckRightA: neckRightA,
      neckLeftA: neckLeftA,
      leftA1: Math.atan2(-aa, -hh),
      rightA1: Math.atan2(-aa, hh),
      leftA2: Math.atan2(D - aa, -hh),
      rightA2: Math.atan2(D - aa, hh)
    }
  }

  function addGourdArc(cx, cy, r, a0, a1, ccw, n) {
    let delta = a1 - a0
    if (ccw) {
      while (delta >= 0) delta -= Math.PI * 2
      if (Math.abs(delta) < 1e-4) delta = -Math.PI * 2
    } else {
      while (delta <= 0) delta += Math.PI * 2
      if (Math.abs(delta) < 1e-4) delta = Math.PI * 2
    }
    for (let i = 0; i <= n; i++) {
      const a = a0 + delta * (i / n)
      ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a))
    }
  }

  // 单调三次插值（Fritsch–Carlson）：profile 里的折线变成圆滑曲线，且不会过冲
  function profileSlope(p, i) {
    const n = p.length
    if (i <= 0) return (p[1][1] - p[0][1]) / (p[1][0] - p[0][0])
    if (i >= n - 1) return (p[n - 1][1] - p[n - 2][1]) / (p[n - 1][0] - p[n - 2][0])
    const h0 = p[i][0] - p[i - 1][0]
    const h1 = p[i + 1][0] - p[i][0]
    const d0 = (p[i][1] - p[i - 1][1]) / h0
    const d1 = (p[i + 1][1] - p[i][1]) / h1
    if (d0 * d1 <= 0) return 0
    const w1 = 2 * h1 + h0
    const w2 = h1 + 2 * h0
    return (w1 + w2) / (w1 / d0 + w2 / d1)
  }

  function profileAt(p, t) {
    const n = p.length
    if (t <= p[0][0]) return p[0][1]
    if (t >= p[n - 1][0]) return p[n - 1][1]
    let i = 1
    while (t > p[i][0]) i++
    const h = p[i][0] - p[i - 1][0]
    const s = (t - p[i - 1][0]) / h
    const s2 = s * s
    const s3 = s2 * s
    return (2 * s3 - 3 * s2 + 1) * p[i - 1][1] + (s3 - 2 * s2 + s) * h * profileSlope(p, i - 1) +
      (3 * s2 - 2 * s3) * p[i][1] + (s3 - s2) * h * profileSlope(p, i)
  }

  function profileHalf(v, t) {
    if (v.kind === 'gourd') {
      const g = gourdGeom()
      const y = g.bot - Math.max(0, Math.min(1, t)) * g.h
      if (y >= g.wy - 0.5) {
        const x2 = g.R1 * g.R1 - (y - g.c1y) * (y - g.c1y)
        return x2 > 0 ? Math.sqrt(x2) / (g.w / 2) : 0
      }
      if (y >= g.neckY) {
        const x2 = g.R2 * g.R2 - (y - g.c2y) * (y - g.c2y)
        return x2 > 0 ? Math.sqrt(x2) / (g.w / 2) : g.neckR / (g.w / 2)
      }
      const u = (g.neckY - y) / Math.max(1, g.neckY - g.top)
      const r = g.neckR + (g.mouthR - g.neckR) * Math.max(0, Math.min(1, u))
      return r / (g.w / 2)
    }
    return profileAt(v.profile, t)
  }

  function fillWidthK() {
    const t = Math.max(0.02, Math.min(0.98, G.fill * 0.9))
    const half = Math.max(0.2, profileHalf(vessel(), t))
    return Math.max(0.48, Math.min(2.3, 0.62 / (half * half)))
  }

  function gourdPath() {
    const g = gourdGeom()
    const x0 = g.cx + g.R1 * Math.cos(g.leftA1)
    const y0 = g.c1y + g.R1 * Math.sin(g.leftA1)
    const nxL = g.cx + g.R2 * Math.cos(g.neckLeftA)
    const ny = g.c2y + g.R2 * Math.sin(g.neckRightA)
    const midY = (ny + g.top) * 0.5 + 1
    ctx.beginPath()
    ctx.moveTo(x0, y0)
    addGourdArc(g.cx, g.c1y, g.R1, g.leftA1, g.rightA1, true, 36)
    addGourdArc(g.cx, g.c2y, g.R2, g.rightA2, g.neckRightA, true, 18)
    ctx.quadraticCurveTo(g.cx + g.neckR, midY, g.cx + g.mouthR, g.top + 2)
    ctx.lineTo(g.cx - g.mouthR, g.top + 2)
    ctx.quadraticCurveTo(g.cx - g.neckR, midY, nxL, ny)
    addGourdArc(g.cx, g.c2y, g.R2, g.neckLeftA, g.leftA2, true, 18)
    ctx.closePath()
  }

  function vesselPath() {
    const box = G.box
    const v = vessel()
    if (v.kind === 'gourd') {
      gourdPath()
      return
    }
    const maxHalf = box.w / 2
    const n = 64
    const cx = box.x + box.w / 2
    const cy = box.y + box.h
    const pts = []
    for (let i = 0; i <= n; i++) {
      const t = i / n
      const hw = profileHalf(v, t) * maxHalf
      pts.push([cx - hw, cy - t * box.h])
    }
    for (let i = n; i >= 0; i--) {
      const t = i / n
      const hw = profileHalf(v, t) * maxHalf
      pts.push([cx + hw, cy - t * box.h])
    }
    ctx.beginPath()
    ctx.moveTo(pts[0][0], pts[0][1])
    if (v.straight) {
      ctx.lineTo(pts[n][0], pts[n][1])
      ctx.lineTo(pts[n + 1][0], pts[n + 1][1])
      ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1])
    } else {
      for (let i = 1; i < pts.length - 1; i++) {
        const xc = (pts[i][0] + pts[i + 1][0]) / 2
        const yc = (pts[i][1] + pts[i + 1][1]) / 2
        ctx.quadraticCurveTo(pts[i][0], pts[i][1], xc, yc)
      }
      ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1])
    }
    ctx.closePath()
  }

  function hexMix(a, b, t) {
    const pa = parseInt(a.slice(1), 16)
    const pb = parseInt(b.slice(1), 16)
    const r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t)
    const g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t)
    const bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t)
    return 'rgb(' + r + ',' + g + ',' + bl + ')'
  }

  function drawBackground() {
    const g = ctx.createLinearGradient(0, 0, 0, H)
    g.addColorStop(0, '#f8f3e9')
    g.addColorStop(1, '#eee7d8')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
    ctx.save()
    ctx.globalAlpha = 0.045
    ctx.fillStyle = '#6b5d49'
    for (let i = 0; i < 90; i++) ctx.fillRect((i * 97.3) % W, (i * 61.7) % H, 1.4, 1.4)
    ctx.restore()
    const box = G.box
    const floorY = groundY() + 18
    if (G.puddle > 0.01) {
      ctx.save()
      const pw = box.w * (0.55 + Math.min(0.7, G.puddle * 0.8))
      let px = box.x + box.w / 2
      if (G.hazardLeak) {
        const hole = leakPoint()
        px = hole.x + hole.side * 12
      }
      ctx.globalAlpha = 0.3 + Math.min(0.4, G.puddle)
      ctx.fillStyle = liquid().colors[1]
      oval(px, floorY + 6, pw * 0.5, Math.min(26, 8 + G.puddle * 22))
      ctx.fill()
      ctx.restore()
    }
  }

  function drawTargetLine() {
    const box = G.box
    const y = box.y + box.h - G.target * box.h * 0.9
    const pad = box.w * 0.1
    ctx.save()
    ctx.setLineDash([7, 7])
    ctx.lineWidth = 1.6
    ctx.strokeStyle = 'rgba(196,85,47,.9)'
    ctx.beginPath()
    ctx.moveTo(box.x - pad * 0.35, y)
    ctx.lineTo(box.x + box.w + pad * 0.35, y)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(box.x - 3, y - 4)
    ctx.lineTo(box.x - 3, y + 4)
    ctx.moveTo(box.x + box.w + 3, y - 4)
    ctx.lineTo(box.x + box.w + 3, y + 4)
    ctx.stroke()
    ctx.font = '700 16px sans-serif'
    ctx.fillStyle = 'rgba(196,85,47,.95)'
    ctx.textBaseline = 'middle'
    const lx = box.x + box.w + pad * 0.35 + 10
    if (lx + 44 > W - 12) {
      // 右侧放不下：挪到虚线上方，右对齐到虚线末端，不压住虚线
      ctx.textAlign = 'right'
      ctx.fillText('目标', box.x + box.w + pad * 0.35, y - 13)
    } else {
      ctx.textAlign = 'left'
      ctx.fillText('目标', lx, y)
    }
    ctx.restore()
  }

  function vesselShell() {
    const kind = vessel().kind
    if (kind === 'mug') return '#f3e8d4'
    if (kind === 'pitcher') return '#f4eee2'
    if (kind === 'bucket') return '#b4bec6'
    if (kind === 'sink') return '#e4eaee'
    if (kind === 'tub') return '#f7f2eb'
    if (kind === 'gourd') return '#e4b45c'
    if (kind === 'pond') return 'rgba(78, 112, 86, 0.55)'
    if (kind === 'pool') return '#7ec8d4'
    return 'rgba(232, 242, 246, 0.55)'
  }

  function vesselPaint() {
    const box = G.box
    const kind = vessel().kind
    const g = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y)
    if (kind === 'mug') {
      g.addColorStop(0, '#e2ccaa')
      g.addColorStop(0.42, '#f7ead4')
      g.addColorStop(1, '#d7c09a')
    } else if (kind === 'pitcher') {
      g.addColorStop(0, '#e8dcc6')
      g.addColorStop(0.5, '#f8f2e6')
      g.addColorStop(1, '#dccfb8')
    } else if (kind === 'bucket') {
      g.addColorStop(0, '#8f9aa4')
      g.addColorStop(0.28, '#c9d2d8')
      g.addColorStop(0.62, '#a8b3bc')
      g.addColorStop(1, '#7e8a94')
    } else if (kind === 'sink') {
      g.addColorStop(0, '#9aa4ae')
      g.addColorStop(0.22, '#d5dde4')
      g.addColorStop(0.5, '#f4f7fa')
      g.addColorStop(0.78, '#c8d0d8')
      g.addColorStop(1, '#8e98a2')
    } else if (kind === 'tub') {
      g.addColorStop(0, '#cfc6bc')
      g.addColorStop(0.22, '#f3ece4')
      g.addColorStop(0.52, '#fffdf9')
      g.addColorStop(0.8, '#ebe3d8')
      g.addColorStop(1, '#c8bfb4')
    } else if (kind === 'gourd') {
      g.addColorStop(0, '#9a5c1c')
      g.addColorStop(0.28, '#e0a43a')
      g.addColorStop(0.52, '#f3d27a')
      g.addColorStop(0.78, '#d49234')
      g.addColorStop(1, '#8a4e16')
    } else if (kind === 'pond') {
      g.addColorStop(0, '#3f6848')
      g.addColorStop(0.5, '#5a8760')
      g.addColorStop(1, '#355840')
    } else if (kind === 'pool') {
      g.addColorStop(0, '#2f8fa3')
      g.addColorStop(0.28, '#5eb9c8')
      g.addColorStop(0.58, '#8ed4de')
      g.addColorStop(0.82, '#4eafbe')
      g.addColorStop(1, '#2a8496')
    } else {
      g.addColorStop(0, 'rgba(186, 214, 222, 0.55)')
      g.addColorStop(0.4, 'rgba(255, 255, 255, 0.22)')
      g.addColorStop(1, 'rgba(168, 198, 208, 0.5)')
    }
    return g
  }

  function shadeVessel() {
    const box = G.box
    const kind = vessel().kind
    ctx.save()
    vesselPath()
    ctx.clip()
    const side = ctx.createLinearGradient(box.x, 0, box.x + box.w, 0)
    side.addColorStop(0, 'rgba(40, 30, 20, 0.2)')
    side.addColorStop(0.16, 'rgba(40, 30, 20, 0)')
    side.addColorStop(0.84, 'rgba(40, 30, 20, 0)')
    side.addColorStop(1, 'rgba(40, 30, 20, 0.18)')
    ctx.fillStyle = side
    ctx.fillRect(box.x - 4, box.y - 4, box.w + 8, box.h + 8)
    const floor = ctx.createLinearGradient(0, box.y + box.h * 0.72, 0, box.y + box.h)
    floor.addColorStop(0, 'rgba(40, 30, 20, 0)')
    floor.addColorStop(1, kind === 'bucket' ? 'rgba(30, 36, 42, 0.22)' : 'rgba(40, 30, 20, 0.12)')
    ctx.fillStyle = floor
    ctx.fillRect(box.x - 4, box.y, box.w + 8, box.h + 4)
    const cx = box.x + box.w / 2
    const hw = profileHalf(vessel(), 0.04) * box.w / 2
    if (kind !== 'gourd' && kind !== 'snifter' && kind !== 'pool') {
      ctx.fillStyle = 'rgba(32, 26, 20, 0.1)'
      oval(cx, box.y + box.h - 7, hw * 0.9, Math.max(4, box.w * 0.035))
      ctx.fill()
    }
    if (kind === 'glass' || kind === 'beaker') {
      ctx.fillStyle = 'rgba(120, 160, 176, 0.28)'
      ctx.fillRect(box.x, box.y + box.h * 0.9, box.w, box.h * 0.12)
    }
    ctx.restore()
  }

  function shineVessel() {
    if (vessel().kind === 'pond' || vessel().kind === 'pool') return
    const box = G.box
    ctx.save()
    vesselPath()
    ctx.clip()
    const a = ctx.createLinearGradient(box.x, 0, box.x + box.w * 0.38, 0)
    a.addColorStop(0, 'rgba(255,255,255,0)')
    a.addColorStop(0.45, 'rgba(255,255,255,.5)')
    a.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = a
    ctx.fillRect(box.x, box.y, box.w * 0.4, box.h)
    const b = ctx.createLinearGradient(box.x + box.w * 0.72, 0, box.x + box.w, 0)
    b.addColorStop(0, 'rgba(255,255,255,0)')
    b.addColorStop(0.7, 'rgba(255,255,255,.16)')
    b.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = b
    ctx.fillRect(box.x + box.w * 0.7, box.y, box.w * 0.32, box.h)
    ctx.restore()
  }

  function drawRim() {
    if (vessel().kind === 'pond' || vessel().kind === 'gourd' || vessel().kind === 'pool') return
    const box = G.box
    const v = vessel()
    const kind = v.kind
    const cx = box.x + box.w / 2
    const hw = profileHalf(v, 1) * box.w / 2
    const ry = Math.max(4, hw * RIM_TILT)
    ctx.save()
    ctx.fillStyle = kind === 'tub'
      ? 'rgba(255, 252, 248, 0.96)'
      : kind === 'sink'
        ? 'rgba(236, 240, 243, 0.96)'
        : 'rgba(255, 255, 255, 0.78)'
    oval(cx, box.y + 1.5, hw, ry)
    ctx.fill()
    ctx.strokeStyle = 'rgba(43, 40, 35, 0.48)'
    ctx.lineWidth = 1.7
    ctx.stroke()
    let inner = 'rgba(210, 224, 228, 0.35)'
    if (kind === 'mug') inner = 'rgba(214, 196, 168, 0.92)'
    if (kind === 'pitcher') inner = 'rgba(226, 214, 192, 0.9)'
    if (kind === 'bucket') inner = 'rgba(118, 128, 136, 0.7)'
    if (kind === 'tub') inner = 'rgba(228, 220, 210, 0.8)'
    if (kind === 'sink') inner = 'rgba(150, 160, 168, 0.8)'
    ctx.fillStyle = inner
    oval(cx, box.y + 3, hw * 0.86, ry * 0.62)
    ctx.fill()
    ctx.restore()
  }

  function snifterStemH(box) {
    return Math.max(28, box.h * 0.34)
  }

  function tubFootH(box) {
    return Math.max(12, Math.min(18, box.h * 0.14))
  }

  function groundY() {
    const box = G.box
    const kind = vessel().kind
    if (kind === 'snifter') return box.y + box.h + snifterStemH(box)
    if (kind === 'tub') return box.y + box.h + tubFootH(box)
    return box.y + box.h
  }

  function drawVessel() {
    const box = G.box
    const snifter = vessel().kind === 'snifter'
    const stemH = snifter ? snifterStemH(box) : 0
    ctx.save()
    ctx.globalAlpha = 0.13
    ctx.fillStyle = '#000'
    if (snifter) {
      oval(box.x + box.w / 2, box.y + box.h + stemH + 12, Math.max(22, box.w * 0.38), 12)
    } else if (vessel().kind === 'tub') {
      oval(box.x + box.w / 2, box.y + box.h + tubFootH(box) + 6, box.w * 0.44, 10)
    } else if (vessel().kind === 'pool') {
      oval(box.x + box.w / 2, box.y + box.h + 12, box.w * 0.46, 10)
    } else {
      oval(box.x + box.w / 2, box.y + box.h + 14, box.w * 0.48, 13)
    }
    ctx.fill()
    ctx.restore()
    drawVesselBehind()
    ctx.save()
    vesselPath()
    ctx.fillStyle = vesselPaint()
    ctx.fill()
    ctx.restore()
    shadeVessel()
    drawLiquid()
    shineVessel()
    ctx.save()
    vesselPath()
    ctx.lineWidth = 2.3
    ctx.strokeStyle = 'rgba(43,40,35,.66)'
    ctx.stroke()
    ctx.restore()
    drawRim()
    drawVesselExtras()
  }

  function drawVesselBehind() {
    const box = G.box
    const kind = vessel().kind
    const cx = box.x + box.w / 2
    if (kind === 'sink') {
      const fx = box.x + box.w * 0.76
      // 盆口越宽，后沿越高：台面和水龙头跟着抬高，别被盆口挡住
      const rise = Math.max(0, Math.max(4, box.w / 2 * RIM_TILT) - 13)
      const deckY = box.y - 8 - rise
      ctx.save()
      const deck = ctx.createLinearGradient(0, box.y - 22 - rise, 0, box.y + 6)
      deck.addColorStop(0, '#f6f1e7')
      deck.addColorStop(0.7, '#e6dfd2')
      deck.addColorStop(1, '#d2cbbd')
      ctx.fillStyle = deck
      ctx.strokeStyle = 'rgba(43,40,35,.48)'
      ctx.lineWidth = 1.8
      roundRectPath(box.x - 18, box.y - 20 - rise, box.w + 36, 26, 7)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = 'rgba(255,255,255,.28)'
      roundRectPath(box.x - 12, box.y - 17 - rise, box.w + 24, 6, 3)
      ctx.fill()
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.fillStyle = '#c5ced6'
      ctx.strokeStyle = 'rgba(43,40,35,.5)'
      ctx.lineWidth = 1.5
      oval(fx, deckY, 12, 5.5)
      ctx.fill()
      ctx.stroke()
      roundRectPath(fx - 6.5, deckY - 16, 13, 16, 4)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = 'rgba(255,255,255,.4)'
      roundRectPath(fx - 3.5, deckY - 14, 3.5, 12, 1.5)
      ctx.fill()
      const spout = function (width, color) {
        ctx.strokeStyle = color
        ctx.lineWidth = width
        ctx.beginPath()
        ctx.moveTo(fx, deckY - 14)
        ctx.lineTo(fx, deckY - 46)
        ctx.bezierCurveTo(fx - 1, deckY - 68, fx - 34, deckY - 70, fx - 48, deckY - 42)
        ctx.quadraticCurveTo(fx - 54, deckY - 28, fx - 52, deckY - 8)
        ctx.stroke()
      }
      spout(10, '#7d868f')
      spout(6.2, '#cfd7de')
      ctx.strokeStyle = 'rgba(255,255,255,.5)'
      ctx.lineWidth = 1.7
      ctx.beginPath()
      ctx.moveTo(fx - 2.2, deckY - 14)
      ctx.lineTo(fx - 2.2, deckY - 46)
      ctx.bezierCurveTo(fx - 3, deckY - 64, fx - 32, deckY - 68, fx - 46, deckY - 42)
      ctx.stroke()
      ctx.fillStyle = '#5c646c'
      oval(fx - 52, deckY - 8, 7, 4.6)
      ctx.fill()
      ctx.strokeStyle = 'rgba(43,40,35,.45)'
      ctx.lineWidth = 1.2
      ctx.stroke()
      ctx.fillStyle = '#2f3438'
      oval(fx - 52, deckY - 6.5, 3.8, 2.2)
      ctx.fill()
      ctx.strokeStyle = '#7d868f'
      ctx.lineWidth = 4.2
      ctx.beginPath()
      ctx.moveTo(fx + 6, deckY - 10)
      ctx.lineTo(fx + 20, deckY - 24)
      ctx.stroke()
      ctx.strokeStyle = '#d5dde4'
      ctx.lineWidth = 2.2
      ctx.beginPath()
      ctx.moveTo(fx + 6, deckY - 10)
      ctx.lineTo(fx + 20, deckY - 24)
      ctx.stroke()
      ctx.fillStyle = '#d5dde4'
      oval(fx + 21, deckY - 25, 5.4, 4.4)
      ctx.fill()
      ctx.strokeStyle = 'rgba(43,40,35,.48)'
      ctx.lineWidth = 1.3
      ctx.stroke()
      ctx.fillStyle = 'rgba(255,255,255,.45)'
      oval(fx + 20, deckY - 26, 2, 1.4)
      ctx.fill()
      ctx.restore()
    }
    if (kind === 'tub') {
      const foot = tubFootH(box)
      ctx.save()
      ctx.strokeStyle = 'rgba(43,40,35,.42)'
      ctx.lineWidth = 1.4
      ctx.fillStyle = '#d8cfc4'
      const feet = [box.x + box.w * 0.18, box.x + box.w * 0.82]
      for (let i = 0; i < feet.length; i++) {
        const x = feet[i]
        ctx.beginPath()
        ctx.moveTo(x - 6, box.y + box.h - 3)
        ctx.lineTo(x + 6, box.y + box.h - 3)
        ctx.lineTo(x + 4.5, box.y + box.h + foot - 2)
        ctx.quadraticCurveTo(x, box.y + box.h + foot + 3, x - 4.5, box.y + box.h + foot - 2)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = '#b7aa9c'
        oval(x, box.y + box.h + foot, 8, 3)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = '#d8cfc4'
      }
      ctx.restore()
    }
    if (kind === 'pool') {
      ctx.save()
      ctx.fillStyle = '#e6dfd2'
      ctx.strokeStyle = 'rgba(43,40,35,.42)'
      ctx.lineWidth = 1.6
      roundRectPath(box.x - 12, box.y - 16, box.w + 24, 22, 6)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#efe8dc'
      vesselPath()
      ctx.lineWidth = 14
      ctx.strokeStyle = '#efe8dc'
      ctx.stroke()
      ctx.restore()
    }
    if (kind === 'pond') {
      ctx.save()
      ctx.fillStyle = '#7a9a4e'
      oval(cx, box.y + box.h * 0.58, box.w * 0.62, box.h * 0.62)
      ctx.fill()
      ctx.fillStyle = '#5f7e38'
      oval(cx, box.y + box.h * 0.6, box.w * 0.54, box.h * 0.52)
      ctx.fill()
      ctx.fillStyle = '#8aad58'
      oval(cx - box.w * 0.22, box.y + box.h * 0.78, box.w * 0.18, box.h * 0.12)
      ctx.fill()
      oval(cx + box.w * 0.26, box.y + box.h * 0.74, box.w * 0.16, box.h * 0.1)
      ctx.fill()
      ctx.restore()
    }
  }

  function drawHandleStroke(x1, y1, c1x, c1y, c2x, c2y, x2, y2, width, outer, inner) {
    ctx.save()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = outer
    ctx.lineWidth = width + 3.2
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.bezierCurveTo(c1x, c1y, c2x, c2y, x2, y2)
    ctx.stroke()
    ctx.strokeStyle = inner
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.bezierCurveTo(c1x, c1y, c2x, c2y, x2, y2)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(255,255,255,.35)'
    ctx.lineWidth = Math.max(1.4, width * 0.22)
    ctx.beginPath()
    ctx.moveTo(x1, y1 - 1)
    ctx.bezierCurveTo(c1x - 1, c1y - 2, c2x - 1, c2y - 2, x2, y2 - 1)
    ctx.stroke()
    ctx.restore()
  }

  function drawLily(x, y, rx, ry, rot) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rot)
    ctx.beginPath()
    ctx.moveTo(rx * 0.15, 0)
    ctx.arc(0, 0, rx, 0.42, Math.PI * 2 - 0.42)
    ctx.closePath()
    ctx.fillStyle = '#5c8c3a'
    ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,.18)'
    oval(-rx * 0.22, -ry * 0.18, rx * 0.32, ry * 0.16)
    ctx.fill()
    ctx.restore()
  }

  function drawVesselExtras() {
    const box = G.box
    const v = vessel()
    const kind = v.kind || 'glass'
    const cx = box.x + box.w / 2
    const top = box.y
    if (kind === 'mug') {
      const y1 = box.y + box.h * 0.26
      const y2 = box.y + box.h * 0.68
      const x1 = cx + profileHalf(v, 1 - 0.26) * box.w / 2
      const x2 = cx + profileHalf(v, 1 - 0.68) * box.w / 2
      const strokeW = Math.max(8, box.w * 0.09)
      const reach = Math.min(Math.max(18, box.w * 0.3), W - 8 - strokeW / 2 - Math.max(x1, x2))
      drawHandleStroke(x1 - 2, y1, x1 + reach, y1 - 6, x2 + reach, y2 + 6, x2 - 2, y2, strokeW, '#8a7354', '#ead7b6')
      ctx.save()
      vesselPath()
      ctx.clip()
      ctx.fillStyle = 'rgba(90, 70, 48, 0.07)'
      for (let i = 0; i < 18; i++) {
        oval(box.x + ((i * 37) % (box.w - 8)) + 4, box.y + ((i * 53) % (box.h - 10)) + 6, 1.1, 0.8)
        ctx.fill()
      }
      ctx.restore()
    }
    if (kind === 'pitcher') {
      const y1 = box.y + box.h * 0.32
      const y2 = box.y + box.h * 0.62
      const x1 = cx - profileHalf(v, 1 - 0.32) * box.w / 2
      const x2 = cx - profileHalf(v, 1 - 0.62) * box.w / 2
      const strokeW = Math.max(8, box.w * 0.09)
      const reach = Math.min(Math.max(18, box.w * 0.32), Math.min(x1, x2) - 8 - strokeW / 2)
      drawHandleStroke(x1 + 1, y1, x1 - reach, y1 + 4, x2 - reach, y2 - 4, x2 + 1, y2, strokeW, '#8a3a22', '#d2653a')
      const tS = 0.74
      const sx = cx + profileHalf(v, tS) * box.w / 2
      const sy = box.y + box.h * (1 - tS)
      ctx.save()
      ctx.fillStyle = vesselShell()
      ctx.strokeStyle = 'rgba(43,40,35,.62)'
      ctx.lineWidth = 2.2
      ctx.beginPath()
      ctx.moveTo(sx - 2, sy + 10)
      ctx.quadraticCurveTo(sx + 22, sy + 2, sx + 34, sy - 16)
      ctx.quadraticCurveTo(sx + 38, sy - 22, sx + 30, sy - 24)
      ctx.quadraticCurveTo(sx + 16, sy - 8, sx - 4, sy - 6)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = 'rgba(40, 30, 20, 0.28)'
      oval(sx + 18, sy - 8, 4.5, 3)
      ctx.fill()
      ctx.restore()
    }
    if (kind === 'snifter') {
      const botY = box.y + box.h
      const stemH = snifterStemH(box)
      const joinW = Math.max(4, profileHalf(v, 0) * box.w * 0.55)
      const stemW = Math.max(3.2, box.w * 0.034)
      const footR = Math.max(18, box.w * 0.3)
      // 杯脚从杯底外沿起笔，不压进杯底
      const stemTop = botY + 1
      ctx.save()
      ctx.fillStyle = 'rgba(232, 242, 246, 0.92)'
      ctx.strokeStyle = 'rgba(43,40,35,.48)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(cx - joinW, stemTop)
      ctx.lineTo(cx + joinW, stemTop)
      ctx.lineTo(cx + stemW * 0.5, botY + stemH)
      ctx.lineTo(cx - stemW * 0.5, botY + stemH)
      ctx.closePath()
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(cx - joinW, stemTop)
      ctx.lineTo(cx - stemW * 0.5, botY + stemH)
      ctx.moveTo(cx + joinW, stemTop)
      ctx.lineTo(cx + stemW * 0.5, botY + stemH)
      ctx.stroke()
      oval(cx, botY + stemH + 1, footR, Math.max(4.8, box.w * 0.048))
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = 'rgba(255,255,255,0.4)'
      oval(cx, botY + stemH - 1.5, footR * 0.7, 3.2)
      ctx.fill()
      ctx.restore()
    }
    if (kind === 'gourd') {
      const g = gourdGeom()
      ctx.save()
      // 瓶口和其他容器一样略带俯视：只露出一点内壁，不能看到整个脖子截面
      const ry = Math.max(2.4, g.mouthR * RIM_TILT)
      ctx.fillStyle = '#c48a30'
      oval(g.cx, g.top + 1.5, g.mouthR + 1.2, ry)
      ctx.fill()
      ctx.strokeStyle = 'rgba(43,40,35,.55)'
      ctx.lineWidth = 1.6
      ctx.stroke()
      ctx.fillStyle = 'rgba(72, 38, 10, 0.72)'
      oval(g.cx, g.top + 2.2, g.mouthR * 0.7, ry * 0.55)
      ctx.fill()
      ctx.restore()
    }
    if (kind === 'beaker') {
      ctx.save()
      vesselPath()
      ctx.clip()
      ctx.strokeStyle = 'rgba(43,40,35,.42)'
      ctx.lineWidth = 1.6
      ctx.lineCap = 'butt'
      ctx.font = '700 11px sans-serif'
      ctx.fillStyle = 'rgba(43,40,35,.4)'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      for (let i = 1; i <= 5; i++) {
        const fromBottom = i / 6
        const y = box.y + box.h * (1 - fromBottom)
        const wallX = cx - profileHalf(v, fromBottom) * (box.w / 2)
        const major = i === 3
        ctx.beginPath()
        ctx.moveTo(wallX + 5, y)
        ctx.lineTo(wallX + (major ? 26 : 14), y)
        ctx.stroke()
        if (major) ctx.fillText('ml', wallX + 30, y)
      }
      ctx.restore()
    }
    if (kind === 'bucket') {
      // 提手从桶口两侧的耳扣拱起，弧顶高出桶口后沿，不再横在桶口里
      const left = box.x + 3
      const right = box.x + box.w - 3
      const base = top + 2
      const lift = Math.max(16, Math.min(30, box.w * 0.1))
      const ctrl = base - lift * 2
      ctx.save()
      ctx.strokeStyle = '#5c656d'
      ctx.lineWidth = Math.max(5, box.w * 0.034)
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(left, base)
      ctx.quadraticCurveTo(cx, ctrl, right, base)
      ctx.stroke()
      ctx.strokeStyle = '#c5ced4'
      ctx.lineWidth = Math.max(2, box.w * 0.014)
      ctx.beginPath()
      ctx.moveTo(left, base - 1)
      ctx.quadraticCurveTo(cx, ctrl - 2, right, base - 1)
      ctx.stroke()
      ctx.fillStyle = '#7a848c'
      oval(left, base + 1, 5, 4)
      ctx.fill()
      oval(right, base + 1, 5, 4)
      ctx.fill()
      ctx.fillStyle = '#d2d8de'
      oval(left - 1, base, 1.6, 1.2)
      ctx.fill()
      oval(right - 1, base, 1.6, 1.2)
      ctx.fill()
      ctx.restore()
    }
    if (kind === 'tub') {
      ctx.save()
      // 水龙头立在缸口后沿上（画在缸口之后），红蓝旋钮才看得见
      const fx = box.x + box.w * 0.78
      const fy = box.y + 1.5 - Math.max(4, box.w / 2 * RIM_TILT) * 0.72
      ctx.fillStyle = '#c8c3ba'
      ctx.strokeStyle = 'rgba(43,40,35,.5)'
      ctx.lineWidth = 1.6
      oval(fx, fy, 15, 6.5)
      ctx.fill()
      ctx.stroke()
      ctx.strokeStyle = '#8f8a82'
      ctx.lineWidth = 7
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(fx, fy - 4)
      ctx.bezierCurveTo(fx + 1, fy - 32, fx - 26, fy - 38, fx - 38, fy + 6)
      ctx.stroke()
      ctx.strokeStyle = '#d4cfc6'
      ctx.lineWidth = 3.2
      ctx.beginPath()
      ctx.moveTo(fx, fy - 4)
      ctx.bezierCurveTo(fx + 1, fy - 32, fx - 26, fy - 38, fx - 38, fy + 6)
      ctx.stroke()
      ctx.fillStyle = '#6a655e'
      oval(fx - 38, fy + 7, 6.2, 4.4)
      ctx.fill()
      ctx.fillStyle = '#c4552f'
      oval(fx - 11, fy - 1, 5.2, 5.2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(43,40,35,.45)'
      ctx.lineWidth = 1.2
      ctx.stroke()
      ctx.fillStyle = '#5cb8dd'
      oval(fx + 11, fy - 1, 5.2, 5.2)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#c2bbb2'
      ctx.strokeStyle = 'rgba(43,40,35,.42)'
      ctx.lineWidth = 1.3
      oval(box.x + box.w * 0.86, box.y + box.h * 0.22, 6.5, 7.5)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#6e6860'
      oval(box.x + box.w * 0.86, box.y + box.h * 0.22, 2.6, 3.2)
      ctx.fill()
      ctx.fillStyle = 'rgba(255,255,255,.4)'
      oval(box.x + box.w * 0.85, box.y + box.h * 0.205, 2.2, 1.6)
      ctx.fill()
      ctx.restore()
    }
    if (kind === 'sink') {
      ctx.save()
      // 只画溢水口，在盆口内圈（后壁）上。出水口在盆底，盆壁不透明、略带俯视也看不到，不画
      const oy = box.y + 3 - Math.max(4, box.w / 2 * RIM_TILT) * 0.62 * 0.3
      const ox = box.x + box.w * 0.86
      ctx.fillStyle = '#c5ced4'
      ctx.strokeStyle = 'rgba(43,40,35,.4)'
      ctx.lineWidth = 1.3
      oval(ox, oy, 4.6, 3.4)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#5c646c'
      oval(ox, oy, 2, 1.5)
      ctx.fill()
      ctx.restore()
    }
    if (kind === 'pond') {
      ctx.save()
      vesselPath()
      ctx.strokeStyle = '#5e7838'
      ctx.lineWidth = Math.max(14, box.w * 0.055)
      ctx.stroke()
      ctx.strokeStyle = '#8eaa56'
      ctx.lineWidth = Math.max(6, box.w * 0.022)
      ctx.stroke()
      const stones = [
        [0.88, -1, 12, 8],
        [0.7, -1, 8, 5],
        [0.95, 1, 11, 7],
        [0.55, 1, 9, 6],
        [0.18, -1, 13, 8],
        [0.12, 1, 8, 5]
      ]
      for (let i = 0; i < stones.length; i++) {
        const t = stones[i][0]
        const side = stones[i][1]
        const y = box.y + box.h * (1 - t)
        const x = cx + side * profileHalf(v, t) * box.w / 2
        ctx.fillStyle = i % 2 ? '#8b8374' : '#c2b8a4'
        oval(x, y, stones[i][2], stones[i][3])
        ctx.fill()
        ctx.fillStyle = 'rgba(255,255,255,.2)'
        oval(x - 2, y - 1.5, stones[i][2] * 0.35, stones[i][3] * 0.28)
        ctx.fill()
      }
      ctx.strokeStyle = '#3f5c28'
      ctx.lineWidth = 2.4
      ctx.lineCap = 'round'
      const reeds = [
        [box.x + box.w * 0.08, box.y + box.h * 0.82],
        [box.x + box.w * 0.14, box.y + box.h * 0.88],
        [box.x + box.w * 0.86, box.y + box.h * 0.84],
        [box.x + box.w * 0.92, box.y + box.h * 0.78]
      ]
      for (let i = 0; i < reeds.length; i++) {
        const dir = i < 2 ? 1 : -1
        ctx.beginPath()
        ctx.moveTo(reeds[i][0], reeds[i][1])
        ctx.quadraticCurveTo(reeds[i][0] + dir * 6, reeds[i][1] - 24, reeds[i][0] + dir * 2, reeds[i][1] - 42)
        ctx.stroke()
        ctx.fillStyle = '#4a6e30'
        oval(reeds[i][0] + dir * 2, reeds[i][1] - 44, 2.2, 5)
        ctx.fill()
      }
      drawLily(box.x + box.w * 0.32, box.y + box.h * 0.74, 13, 7, -0.4)
      drawLily(box.x + box.w * 0.68, box.y + box.h * 0.66, 10, 6, 0.6)
      ctx.restore()
    }
    if (kind === 'pool') {
      ctx.save()
      vesselPath()
      ctx.clip()
      ctx.strokeStyle = 'rgba(255,255,255,.2)'
      ctx.lineWidth = 1
      const tile = Math.max(11, box.w * 0.055)
      for (let x = box.x + tile; x < box.x + box.w; x += tile) {
        ctx.beginPath()
        ctx.moveTo(x, box.y)
        ctx.lineTo(x, box.y + box.h)
        ctx.stroke()
      }
      for (let y = box.y + tile * 0.7; y < box.y + box.h; y += tile * 0.65) {
        ctx.beginPath()
        ctx.moveTo(box.x, y)
        ctx.lineTo(box.x + box.w, y)
        ctx.stroke()
      }
      ctx.strokeStyle = 'rgba(255,255,255,.88)'
      ctx.lineWidth = 2.5
      ctx.setLineDash([9, 7])
      const lanes = 3
      for (let i = 1; i <= lanes; i++) {
        const x = box.x + box.w * (i / (lanes + 1))
        ctx.beginPath()
        ctx.moveTo(x, box.y + 16)
        ctx.lineTo(x, box.y + box.h - 10)
        ctx.stroke()
      }
      ctx.setLineDash([])
      ctx.lineWidth = 3
      for (let i = 1; i <= lanes; i++) {
        const x = box.x + box.w * (i / (lanes + 1))
        ctx.beginPath()
        ctx.moveTo(x - 9, box.y + box.h - 16)
        ctx.lineTo(x + 9, box.y + box.h - 16)
        ctx.stroke()
      }
      const mw = Math.max(7, box.w * 0.032)
      const mosaics = ['#f7f1e4', '#e8d59a', '#f7f1e4', '#dcc57a']
      const count = Math.floor((box.w - 10) / mw)
      for (let i = 0; i < count; i++) {
        ctx.fillStyle = mosaics[i % mosaics.length]
        ctx.fillRect(box.x + 6 + i * mw, box.y + 7, mw - 1.4, 9)
      }
      ctx.fillStyle = 'rgba(255,255,255,.8)'
      ctx.font = '700 12px sans-serif'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      // 放在左下角：目标线只会落在 28%～64% 高度之间，不会压到标注
      ctx.fillText('1.4m', box.x + 12, box.y + box.h * 0.86)
      ctx.restore()
      ctx.save()
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      const lx = box.x + box.w * 0.9
      ctx.strokeStyle = '#8b939c'
      ctx.lineWidth = 4.2
      ctx.beginPath()
      ctx.moveTo(lx, box.y + 2)
      ctx.lineTo(lx, box.y + box.h * 0.56)
      ctx.moveTo(lx - 13, box.y + 2)
      ctx.lineTo(lx - 13, box.y + box.h * 0.56)
      ctx.stroke()
      ctx.strokeStyle = '#e8eef2'
      ctx.lineWidth = 2.2
      ctx.beginPath()
      ctx.moveTo(lx, box.y + 2)
      ctx.lineTo(lx, box.y + box.h * 0.56)
      ctx.moveTo(lx - 13, box.y + 2)
      ctx.lineTo(lx - 13, box.y + box.h * 0.56)
      ctx.stroke()
      ctx.strokeStyle = '#c5ced4'
      ctx.lineWidth = 2.4
      for (let r = 0; r < 4; r++) {
        const y = box.y + 14 + r * Math.max(11, box.h * 0.1)
        ctx.beginPath()
        ctx.moveTo(lx - 13, y)
        ctx.lineTo(lx, y)
        ctx.stroke()
      }
      ctx.strokeStyle = '#8b939c'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(lx, box.y + 2)
      ctx.quadraticCurveTo(lx + 1, box.y - 16, lx - 8, box.y - 18)
      ctx.moveTo(lx - 13, box.y + 2)
      ctx.quadraticCurveTo(lx - 14, box.y - 16, lx - 20, box.y - 18)
      ctx.stroke()
      ctx.strokeStyle = '#e8eef2'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(lx, box.y + 2)
      ctx.quadraticCurveTo(lx + 1, box.y - 16, lx - 8, box.y - 18)
      ctx.moveTo(lx - 13, box.y + 2)
      ctx.quadraticCurveTo(lx - 14, box.y - 16, lx - 20, box.y - 18)
      ctx.stroke()
      ctx.fillStyle = '#f4efe4'
      ctx.strokeStyle = 'rgba(43,40,35,.5)'
      ctx.lineWidth = 1.5
      roundRectPath(box.x + 12, box.y - 20, 26, 16, 3)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#febf03'
      roundRectPath(box.x + 15, box.y - 18, 20, 6, 2)
      ctx.fill()
      ctx.restore()
    }
    if (G.hazardLeak) {
      const hole = leakPoint()
      const inner = box.h * 0.9
      const wet = box.y + box.h - G.fill * inner < hole.y - 1
      ctx.save()
      ctx.fillStyle = 'rgba(28, 22, 16, 0.88)'
      oval(hole.x, hole.y, 4.4, 5.6)
      ctx.fill()
      if (wet) {
        ctx.fillStyle = liquid().colors[1]
        oval(hole.x + 0.4, hole.y + 0.6, 2.4, 3)
        ctx.fill()
      } else {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'
        oval(hole.x - 0.8, hole.y - 0.6, 2.2, 2.8)
        ctx.fill()
      }
      ctx.strokeStyle = 'rgba(43, 40, 35, 0.55)'
      ctx.lineWidth = 1.3
      oval(hole.x, hole.y, 4.4, 5.6)
      ctx.stroke()
      ctx.restore()
    }
  }

  function drawLiquid() {
    const box = G.box
    const L = liquid()
    if (G.fill <= 0.002) return
    ctx.save()
    vesselPath()
    ctx.clip()
    const pad = box.w * 0.9 + 40
    const x0 = box.x - pad
    const x1 = box.x + box.w + pad
    const n = wineSurface() ? 28 : glassySurface() ? 36 : 80
    const pts = []
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1)
      pts.push([box.x + t * box.w, surfaceY(t * (WAVES - 1))])
    }
    pts.unshift([x0, pts[0][1]])
    pts.push([x1, pts[pts.length - 1][1]])
    ctx.beginPath()
    ctx.moveTo(pts[0][0], pts[0][1])
    for (let i = 1; i < pts.length - 1; i++) {
      const xc = (pts[i][0] + pts[i + 1][0]) / 2
      const yc = (pts[i][1] + pts[i + 1][1]) / 2
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], xc, yc)
    }
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1])
    ctx.lineTo(x1, box.y + box.h + 200)
    ctx.lineTo(x0, box.y + box.h + 200)
    ctx.closePath()
    const wg = ctx.createLinearGradient(0, box.y, 0, box.y + box.h)
    wg.addColorStop(0, L.colors[0])
    wg.addColorStop(0.55, L.colors[1])
    wg.addColorStop(1, L.colors[2])
    ctx.fillStyle = wg
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(pts[0][0], pts[0][1])
    for (let i = 1; i < pts.length - 1; i++) {
      const xc = (pts[i][0] + pts[i + 1][0]) / 2
      const yc = (pts[i][1] + pts[i + 1][1]) / 2
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], xc, yc)
    }
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1])
    ctx.strokeStyle = L.surface
    ctx.globalAlpha = 0.85 - L.visc * 0.4
    ctx.lineWidth = 2
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.stroke()
    ctx.globalAlpha = 1
    if (G.legs.length) {
      for (let i = 0; i < G.legs.length; i++) {
        const leg = G.legs[i]
        ctx.fillStyle = 'rgba(214,140,160,' + (0.22 * Math.max(0, leg.life)) + ')'
        ctx.fillRect(leg.x, leg.y - 26, leg.w, 26)
      }
    }
    if (G.bubbles.length) {
      ctx.strokeStyle = 'rgba(255,255,255,.9)'
      ctx.lineWidth = 1
      for (let i = 0; i < G.bubbles.length; i++) {
        const bubble = G.bubbles[i]
        ctx.globalAlpha = 0.55
        ctx.beginPath()
        ctx.arc(bubble.x, bubble.y, bubble.r, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
    }
    ctx.restore()
    drawFoam()
  }

  function drawFoam() {
    if (G.foam <= 0.004) return
    const box = G.box
    const L = liquid()
    const inner = box.h * 0.9
    const baseTop = box.y + box.h - G.fill * inner
    const fh = G.foam * inner
    const t = Date.now() / 1000
    ctx.save()
    vesselPath()
    ctx.clip()
    ctx.beginPath()
    const n = 24
    for (let i = 0; i <= n; i++) {
      const x = box.x + (i / n) * box.w
      const yTop = baseTop - fh + Math.sin(i * 0.9 + t * 1.6) * 1.6 + Math.sin(i * 0.37 - t * 0.9) * 2.2
      if (i === 0) ctx.moveTo(x, yTop)
      else ctx.lineTo(x, yTop)
    }
    ctx.lineTo(box.x + box.w, baseTop + 2)
    ctx.lineTo(box.x, baseTop + 2)
    ctx.closePath()
    const grd = ctx.createLinearGradient(0, baseTop - fh, 0, baseTop)
    grd.addColorStop(0, 'rgba(255,253,246,.97)')
    grd.addColorStop(1, hexMix('#ffffff', L.colors[1], 0.22))
    ctx.fillStyle = grd
    ctx.fill()
    const count = Math.max(10, Math.floor(fh * 1.1))
    for (let i = 0; i < count; i++) {
      const seed = i * 127.31
      const x = box.x + 6 + ((seed * 1.7) % (box.w - 12))
      const y = baseTop - fh * (((seed * 0.37) % 1) * 0.92 + 0.04)
      const r = 1.1 + ((seed * 3.1) % 1) * 2.1
      ctx.globalAlpha = 0.35 + ((seed * 5.3) % 1) * 0.45
      ctx.fillStyle = i % 4 === 0 ? 'rgba(255,255,255,.98)' : hexMix('#ffffff', L.colors[1], 0.22)
      ctx.beginPath()
      ctx.arc(x + Math.sin(t * 2 + i) * 0.6, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  function sourceBounds(cx, cy, t, scl, sz, height) {
    const hw = (sz.w || 40) / 2
    const pts = [
      [-hw, 0],
      [hw, 0],
      [-hw, -height * 0.7],
      [hw, -height * 0.7],
      [-hw * 0.28, -height],
      [hw * 0.28, -height]
    ]
    const c = Math.cos(t)
    const s = Math.sin(t)
    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    for (let i = 0; i < pts.length; i++) {
      const x = cx + scl * (pts[i][0] * c - pts[i][1] * s)
      const y = cy + scl * (pts[i][0] * s + pts[i][1] * c)
      minX = Math.min(minX, x)
      maxX = Math.max(maxX, x)
      minY = Math.min(minY, y)
      maxY = Math.max(maxY, y)
    }
    return { minX, maxX, minY, maxY }
  }

  function sourceGeom() {
    const t = G.sourceTilt
    const box = G.box
    const px = box.x + box.w * (vessel().pourX == null ? 0.5 : vessel().pourX)
    const type = SOURCES[G.liquid] || 'bottle'
    const sizes = {
      bottle: { w: 46, h: 96, neck: 24, cap: 11 },
      winebottle: { w: 34, h: 108, neck: 44, cap: 14 },
      cup: { w: 58, h: 54, neck: 0, cap: 0 },
      jar: { w: 52, h: 58, neck: 6, cap: 12 },
      jug: { w: 50, h: 82, neck: 22, cap: 8 },
      beer_can: { w: 40, h: 76, neck: 8, cap: 0 },
      cola_can: { w: 40, h: 76, neck: 8, cap: 0 },
      carton: { w: 50, h: 86, neck: 10, cap: 8 },
      machine: { w: 0, h: 0, neck: 0 }
    }
    const sz = sizes[type] || sizes.bottle
    const height = sz.h + (sz.neck || 0) + (sz.cap || 0)
    const mouthH = sz.h + (sz.neck || 0)
    const gap = vesselClearance()
    const ceiling = 10
    const floor = box.y - gap
    const diag = Math.sqrt(sz.w * sz.w + height * height)
    let scl = Math.max(0.38, Math.min(1, (floor - ceiling) * 0.88 / Math.max(48, diag)))
    const mouthY = Math.min(box.y - gap - 16, floor - 10)
    function place(scale) {
      const x = px - Math.sin(t) * mouthH * scale
      const y = mouthY + Math.cos(t) * mouthH * scale
      return { x, y, b: sourceBounds(x, y, t, scale, sz, height) }
    }
    let pos = place(scl)
    if (pos.b.maxY > floor) {
      pos.y -= pos.b.maxY - floor
      pos.b = sourceBounds(pos.x, pos.y, t, scl, sz, height)
    }
    if (pos.b.minY < ceiling) {
      pos.y += ceiling - pos.b.minY
      pos.b = sourceBounds(pos.x, pos.y, t, scl, sz, height)
    }
    if (pos.b.maxY > floor) {
      const span = Math.max(24, pos.b.maxY - pos.b.minY)
      scl = Math.max(0.38, scl * (span - (pos.b.maxY - floor)) / span)
      pos = place(scl)
      if (pos.b.maxY > floor) {
        pos.y -= pos.b.maxY - floor
        pos.b = sourceBounds(pos.x, pos.y, t, scl, sz, height)
      }
    }
    if (pos.b.minX < 6) pos.x += 6 - pos.b.minX
    const cx = pos.x
    const cy = pos.y
    return {
      type,
      t,
      px,
      cx,
      cy,
      H: height,
      mouthH,
      scl,
      sz
    }
  }

  function sourceInk() {
    ctx.strokeStyle = 'rgba(43, 40, 35, 0.78)'
    ctx.lineWidth = 2
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
  }

  function sourceFillLevel() {
    if (G.phase === 'pouring' || G.phase === 'settling' || G.phase === 'scored') {
      return Math.max(0.2, 0.84 - G.pourT * 0.1)
    }
    return 0.84
  }

  function sourceOpen() {
    return G.phase === 'pouring' || G.phase === 'settling' || G.phase === 'scored'
  }

  function paintHeldLiquid(clipPath, xPad, yBottom, yTop) {
    const L = liquid()
    const fill = sourceFillLevel()
    const pourK = Math.max(0, Math.min(1, (G.sourceTilt - 0.7) / 1.0))
    const amt = Math.abs(yTop - yBottom) * fill
    ctx.save()
    clipPath()
    ctx.clip()
    let yA
    let yB
    if (pourK < 0.4) {
      yA = yBottom + fill * (yTop - yBottom)
      yB = yBottom
    } else {
      const depth = amt * 0.5
      yA = yTop
      yB = yTop + depth
    }
    const top = Math.min(yA, yB)
    const bot = Math.max(yA, yB)
    const grd = ctx.createLinearGradient(0, top, 0, bot)
    grd.addColorStop(0, L.colors[0])
    grd.addColorStop(0.55, L.colors[1])
    grd.addColorStop(1, L.colors[2])
    ctx.fillStyle = grd
    ctx.fillRect(-xPad, top, xPad * 2, bot - top + 4)
    ctx.fillStyle = L.surface
    ctx.globalAlpha = 0.55
    ctx.fillRect(-xPad, pourK < 0.4 ? top : bot - 2.2, xPad * 2, 2.2)
    ctx.restore()
  }

  function glassStreak(x, y0, y1, w) {
    ctx.save()
    ctx.globalAlpha = 0.4
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.moveTo(x, y0)
    ctx.quadraticCurveTo(x + w, (y0 + y1) / 2, x + w * 0.35, y1)
    ctx.lineTo(x - 1.2, y1)
    ctx.quadraticCurveTo(x + w * 0.35, (y0 + y1) / 2, x - 1, y0)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  function drawPetBottle(g) {
    const w = g.sz.w
    const h = g.sz.h
    const neck = g.sz.neck || 24
    const cap = g.sz.cap || 11
    const hw = w / 2
    const nw = hw * 0.3
    function bodyPath() {
      ctx.beginPath()
      ctx.moveTo(-hw + 7, -1)
      ctx.quadraticCurveTo(0, 5, hw - 7, -1)
      ctx.quadraticCurveTo(hw, -1, hw, -10)
      ctx.bezierCurveTo(hw, -h * 0.22, hw * 0.84, -h * 0.34, hw * 0.9, -h * 0.48)
      ctx.bezierCurveTo(hw * 1.02, -h * 0.66, hw, -h * 0.8, hw * 0.7, -h * 0.9)
      ctx.quadraticCurveTo(hw * 0.36, -h - 1, nw, -h - neck * 0.2)
      ctx.lineTo(nw, -h - neck)
      ctx.lineTo(-nw, -h - neck)
      ctx.lineTo(-nw, -h - neck * 0.2)
      ctx.quadraticCurveTo(-hw * 0.36, -h - 1, -hw * 0.7, -h * 0.9)
      ctx.bezierCurveTo(-hw, -h * 0.8, -hw * 1.02, -h * 0.66, -hw * 0.9, -h * 0.48)
      ctx.bezierCurveTo(-hw * 0.84, -h * 0.34, -hw, -h * 0.22, -hw, -10)
      ctx.quadraticCurveTo(-hw, -1, -hw + 7, -1)
      ctx.closePath()
    }
    bodyPath()
    ctx.fillStyle = 'rgba(186, 222, 236, 0.32)'
    ctx.fill()
    paintHeldLiquid(bodyPath, hw + 6, -6, -h - neck * 0.45)
    bodyPath()
    sourceInk()
    ctx.stroke()
    glassStreak(-hw * 0.52, -h * 0.14, -h * 0.78, 4.5)
    ctx.save()
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)'
    ctx.strokeStyle = 'rgba(43, 40, 35, 0.28)'
    ctx.lineWidth = 1
    roundRectPath(-hw * 0.72, -h * 0.62, w * 0.72, h * 0.22, 3)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = 'rgba(70, 140, 178, 0.8)'
    ctx.fillRect(-hw * 0.72, -h * 0.5, w * 0.72, 4)
    ctx.restore()
    ctx.save()
    sourceInk()
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(-nw * 1.05, -h - neck * 0.42)
    ctx.lineTo(nw * 1.05, -h - neck * 0.42)
    ctx.moveTo(-nw * 1.05, -h - neck * 0.58)
    ctx.lineTo(nw * 1.05, -h - neck * 0.58)
    ctx.stroke()
    ctx.restore()
    if (sourceOpen()) {
      ctx.fillStyle = 'rgba(40, 36, 32, 0.28)'
      oval(0, -h - neck, nw, 3.4)
      ctx.fill()
    } else {
      ctx.fillStyle = '#2f74b0'
      roundRectPath(-nw * 1.28, -h - neck - cap, nw * 2.56, cap, 3)
      ctx.fill()
      sourceInk()
      ctx.stroke()
      ctx.save()
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
      ctx.lineWidth = 1
      for (let i = -2; i <= 2; i++) {
        const x = i * nw * 0.42
        ctx.beginPath()
        ctx.moveTo(x, -h - neck - cap + 2)
        ctx.lineTo(x, -h - neck - 2)
        ctx.stroke()
      }
      ctx.restore()
    }
  }

  function drawWineBottle(g) {
    const w = g.sz.w
    const h = g.sz.h
    const neck = g.sz.neck || 44
    const cap = g.sz.cap || 14
    const hw = w / 2
    const nw = hw * 0.28
    function bodyPath() {
      ctx.beginPath()
      ctx.moveTo(-hw + 4, -2)
      ctx.quadraticCurveTo(0, 3, hw - 4, -2)
      ctx.quadraticCurveTo(hw, -2, hw, -10)
      ctx.lineTo(hw, -h * 0.62)
      ctx.bezierCurveTo(hw, -h * 0.78, hw * 0.55, -h * 0.9, nw, -h - 2)
      ctx.lineTo(nw, -h - neck)
      ctx.lineTo(-nw, -h - neck)
      ctx.lineTo(-nw, -h - 2)
      ctx.bezierCurveTo(-hw * 0.55, -h * 0.9, -hw, -h * 0.78, -hw, -h * 0.62)
      ctx.lineTo(-hw, -10)
      ctx.quadraticCurveTo(-hw, -2, -hw + 4, -2)
      ctx.closePath()
    }
    bodyPath()
    ctx.fillStyle = '#2a1218'
    ctx.fill()
    ctx.save()
    bodyPath()
    ctx.clip()
    ctx.globalAlpha = 0.22
    ctx.fillStyle = liquid().colors[1]
    ctx.fillRect(-hw, -h * 0.08, w, -h)
    ctx.restore()
    bodyPath()
    sourceInk()
    ctx.stroke()
    glassStreak(-hw * 0.48, -h * 0.12, -h * 0.58, 3.2)
    ctx.fillStyle = '#6c1424'
    roundRectPath(-nw * 1.35, -h - neck, nw * 2.7, neck * 0.62 + cap, 2)
    ctx.fill()
    ctx.fillStyle = '#c8b48a'
    ctx.fillRect(-nw * 1.35, -h - neck + neck * 0.62 - 2, nw * 2.7, 3)
    ctx.fillStyle = '#e8d9b0'
    roundRectPath(-hw * 0.78, -h * 0.5, w * 0.78, h * 0.24, 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(90, 60, 40, 0.45)'
    ctx.lineWidth = 1
    ctx.stroke()
    if (sourceOpen()) {
      ctx.fillStyle = 'rgba(20, 8, 10, 0.55)'
      oval(0, -h - neck, nw, 3)
      ctx.fill()
    } else {
      ctx.fillStyle = '#8a1d32'
      roundRectPath(-nw * 1.2, -h - neck - 2, nw * 2.4, cap, 2)
      ctx.fill()
    }
  }

  function drawPourCup(g) {
    const w = g.sz.w
    const h = g.sz.h
    const top = w / 2
    const bot = w * 0.36
    function bodyPath() {
      ctx.beginPath()
      ctx.moveTo(-bot, 0)
      ctx.quadraticCurveTo(0, 5, bot, 0)
      ctx.lineTo(top, -h)
      ctx.lineTo(-top, -h)
      ctx.closePath()
    }
    ctx.save()
    ctx.strokeStyle = 'rgba(43, 40, 35, 0.72)'
    ctx.lineWidth = 3.2
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(-top - 2, -h * 0.52, h * 0.28, 0.55, Math.PI * 1.55)
    ctx.stroke()
    ctx.restore()
    bodyPath()
    ctx.fillStyle = '#f4eee2'
    ctx.fill()
    paintHeldLiquid(bodyPath, top + 4, -4, -h + 6)
    bodyPath()
    sourceInk()
    ctx.stroke()
    ctx.fillStyle = '#efe6d4'
    oval(0, -h, top, 5)
    ctx.fill()
    sourceInk()
    ctx.stroke()
    ctx.fillStyle = liquid().colors[0]
    oval(0, -h + 1.2, top * 0.78, 3.2)
    ctx.fill()
  }

  function drawHoneyJar(g) {
    const w = g.sz.w
    const h = g.sz.h
    const neck = g.sz.neck || 6
    const cap = g.sz.cap || 12
    const hw = w / 2
    const nw = hw * 0.72
    function bodyPath() {
      ctx.beginPath()
      ctx.moveTo(-hw + 6, -1)
      ctx.quadraticCurveTo(0, 5, hw - 6, -1)
      ctx.quadraticCurveTo(hw, -1, hw, -10)
      ctx.bezierCurveTo(hw * 1.04, -h * 0.45, hw * 0.98, -h * 0.78, nw, -h)
      ctx.lineTo(nw, -h - neck)
      ctx.lineTo(-nw, -h - neck)
      ctx.lineTo(-nw, -h)
      ctx.bezierCurveTo(-hw * 0.98, -h * 0.78, -hw * 1.04, -h * 0.45, -hw, -10)
      ctx.quadraticCurveTo(-hw, -1, -hw + 6, -1)
      ctx.closePath()
    }
    bodyPath()
    ctx.fillStyle = 'rgba(210, 228, 214, 0.28)'
    ctx.fill()
    paintHeldLiquid(bodyPath, hw + 6, -6, -h + 4)
    bodyPath()
    sourceInk()
    ctx.stroke()
    glassStreak(-hw * 0.5, -h * 0.12, -h * 0.7, 4)
    ctx.fillStyle = 'rgba(255, 248, 220, 0.75)'
    roundRectPath(-hw * 0.7, -h * 0.58, w * 0.7, h * 0.2, 3)
    ctx.fill()
    ctx.fillStyle = '#c9a227'
    ctx.fillRect(-hw * 0.7, -h * 0.48, w * 0.7, 3)
    ctx.fillStyle = '#d7b25a'
    roundRectPath(-nw * 1.12, -h - neck - cap, nw * 2.24, cap + 3, 4)
    ctx.fill()
    sourceInk()
    ctx.stroke()
    ctx.save()
    ctx.strokeStyle = 'rgba(90, 70, 30, 0.35)'
    ctx.lineWidth = 1.2
    for (let i = 1; i <= 2; i++) {
      ctx.beginPath()
      ctx.moveTo(-nw * 1.05, -h - neck - cap + 3 + i * 3.4)
      ctx.lineTo(nw * 1.05, -h - neck - cap + 3 + i * 3.4)
      ctx.stroke()
    }
    ctx.restore()
  }

  function drawOilJug(g) {
    const w = g.sz.w
    const h = g.sz.h
    const neck = g.sz.neck || 22
    const cap = g.sz.cap || 8
    const hw = w / 2
    function bodyPath() {
      ctx.beginPath()
      ctx.moveTo(-hw + 8, 0)
      ctx.quadraticCurveTo(0, 5, hw - 6, 0)
      ctx.quadraticCurveTo(hw + 2, -h * 0.18, hw * 0.92, -h * 0.55)
      ctx.quadraticCurveTo(hw * 0.7, -h * 0.92, hw * 0.22, -h)
      ctx.lineTo(hw * 0.42, -h - neck)
      ctx.lineTo(hw * 0.08, -h - neck - 4)
      ctx.lineTo(-hw * 0.18, -h)
      ctx.quadraticCurveTo(-hw * 0.92, -h * 0.72, -hw, -h * 0.28)
      ctx.quadraticCurveTo(-hw, -6, -hw + 8, 0)
      ctx.closePath()
    }
    bodyPath()
    ctx.fillStyle = 'rgba(232, 224, 176, 0.55)'
    ctx.fill()
    paintHeldLiquid(bodyPath, hw + 8, -5, -h * 0.82)
    bodyPath()
    sourceInk()
    ctx.stroke()
    glassStreak(-hw * 0.42, -h * 0.12, -h * 0.62, 4)
    ctx.save()
    sourceInk()
    ctx.lineWidth = 3.4
    ctx.beginPath()
    ctx.arc(-hw - 2, -h * 0.42, hw * 0.42, 0.9, Math.PI * 1.65)
    ctx.stroke()
    ctx.restore()
    if (sourceOpen()) {
      ctx.fillStyle = 'rgba(40, 36, 32, 0.28)'
      oval(hw * 0.25, -h - neck - 2, hw * 0.18, 3)
      ctx.fill()
    } else {
      ctx.fillStyle = '#3d6a8a'
      roundRectPath(hw * 0.08 - 6, -h - neck - cap, 16, cap, 3)
      ctx.fill()
      sourceInk()
      ctx.stroke()
    }
  }

  function drawCan(g, kind) {
    const w = g.sz.w
    const h = g.sz.h
    const neck = g.sz.neck || 8
    const hw = w / 2
    const tw = hw * 0.72
    const cola = kind === 'cola'
    function bodyPath() {
      ctx.beginPath()
      ctx.moveTo(-hw + 3, -1)
      ctx.quadraticCurveTo(0, 3, hw - 3, -1)
      ctx.quadraticCurveTo(hw, -1, hw, -7)
      ctx.lineTo(hw, -h + neck)
      ctx.quadraticCurveTo(hw, -h + 3, tw, -h)
      ctx.lineTo(-tw, -h)
      ctx.quadraticCurveTo(-hw, -h + 3, -hw, -h + neck)
      ctx.lineTo(-hw, -7)
      ctx.quadraticCurveTo(-hw, -1, -hw + 3, -1)
      ctx.closePath()
    }
    bodyPath()
    ctx.fillStyle = cola ? '#f2a21c' : '#cfd5db'
    ctx.fill()
    ctx.save()
    bodyPath()
    ctx.clip()
    if (cola) {
      ctx.fillStyle = '#fff3c4'
      ctx.beginPath()
      ctx.moveTo(-hw, -h * 0.42)
      ctx.quadraticCurveTo(0, -h * 0.52, hw, -h * 0.34)
      ctx.lineTo(hw, -h * 0.22)
      ctx.quadraticCurveTo(0, -h * 0.4, -hw, -h * 0.3)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = 'rgba(255, 255, 255, 0.32)'
      ctx.fillRect(-hw, -h * 0.92, w, h * 0.16)
    } else {
      ctx.fillStyle = '#3f6b45'
      ctx.fillRect(-hw, -h * 0.72, w, h * 0.38)
      ctx.fillStyle = '#d4b24a'
      oval(0, -h * 0.53, hw * 0.42, h * 0.12)
      ctx.fill()
      ctx.fillStyle = '#3f6b45'
      oval(0, -h * 0.53, hw * 0.22, h * 0.06)
      ctx.fill()
    }
    ctx.restore()
    bodyPath()
    sourceInk()
    ctx.stroke()
    ctx.fillStyle = '#d9dee4'
    oval(0, -h, tw, 4.2)
    ctx.fill()
    sourceInk()
    ctx.stroke()
    ctx.fillStyle = 'rgba(43, 40, 35, 0.35)'
    oval(hw * 0.12, -h, 5.5, 3.2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(43, 40, 35, 0.55)'
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.arc(-hw * 0.08, -h - 3.5, 4.2, Math.PI * 0.15, Math.PI * 1.65)
    ctx.stroke()
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)'
    ctx.fillRect(-hw + 3, -h * 0.82, 3.2, h * 0.55)
  }

  function drawMilkCarton(g) {
    const w = g.sz.w
    const h = g.sz.h
    const neck = g.sz.neck || 10
    const capH = g.sz.cap || 8
    const hw = w / 2
    const side = w * 0.22
    const topY = -h
    const mouthY = -h - neck
    ctx.beginPath()
    ctx.moveTo(hw, -2)
    ctx.lineTo(hw + side, -8)
    ctx.lineTo(hw + side, topY - 6)
    ctx.lineTo(hw, topY)
    ctx.closePath()
    ctx.fillStyle = '#e2d2b4'
    ctx.fill()
    sourceInk()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(-hw, topY)
    ctx.lineTo(hw, topY)
    ctx.lineTo(hw + side, topY - 6)
    ctx.lineTo(-hw + side * 0.4, topY - 6)
    ctx.closePath()
    ctx.fillStyle = '#efe4cc'
    ctx.fill()
    sourceInk()
    ctx.stroke()
    roundRectPath(-hw, topY, w, h - 1, 4)
    ctx.fillStyle = '#f7f0e2'
    ctx.fill()
    sourceInk()
    ctx.stroke()
    ctx.save()
    roundRectPath(-hw, topY, w, h - 1, 4)
    ctx.clip()
    ctx.fillStyle = '#3a7fc4'
    ctx.fillRect(-hw - 2, -h * 0.62, w + 6, h * 0.22)
    ctx.fillStyle = '#fff'
    ctx.fillRect(-hw - 2, -h * 0.48, w + 6, 5)
    ctx.fillStyle = '#2f6eae'
    ctx.beginPath()
    ctx.moveTo(0, -h * 0.58)
    ctx.quadraticCurveTo(hw * 0.24, -h * 0.49, 0, -h * 0.43)
    ctx.quadraticCurveTo(-hw * 0.24, -h * 0.49, 0, -h * 0.58)
    ctx.fill()
    ctx.restore()
    ctx.strokeStyle = 'rgba(43, 40, 35, 0.22)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(-hw + 5, topY + 8)
    ctx.lineTo(-hw + 5, -6)
    ctx.moveTo(hw - 5, topY + 8)
    ctx.lineTo(hw - 5, -6)
    ctx.stroke()
    const sw = 7
    ctx.fillStyle = '#d9d3c6'
    roundRectPath(-sw, mouthY + 2, sw * 2, neck, 3)
    ctx.fill()
    sourceInk()
    ctx.stroke()
    if (sourceOpen()) {
      ctx.fillStyle = 'rgba(40, 36, 32, 0.4)'
      oval(0, mouthY + 2, sw * 0.85, 3)
      ctx.fill()
    } else {
      ctx.fillStyle = '#3a7fc4'
      roundRectPath(-sw * 1.1, mouthY - capH + 2, sw * 2.2, capH, 3)
      ctx.fill()
      sourceInk()
      ctx.stroke()
      ctx.fillStyle = 'rgba(255,255,255,.4)'
      oval(-1.2, mouthY - capH + 4, 2, 1.2)
      ctx.fill()
    }
  }

  function drawSourceBody(g) {
    const type = g.type
    if (type === 'winebottle') drawWineBottle(g)
    else if (type === 'cup') drawPourCup(g)
    else if (type === 'jar') drawHoneyJar(g)
    else if (type === 'jug') drawOilJug(g)
    else if (type === 'beer_can') drawCan(g, 'beer')
    else if (type === 'cola_can') drawCan(g, 'cola')
    else if (type === 'carton') drawMilkCarton(g)
    else drawPetBottle(g)
  }

  function drawStream(from, surfY) {
    const L = liquid()
    const len = Math.max(0, surfY - from.y)
    if (len < 4) return
    const t = Date.now() / 1000
    const live = Math.max(0.25, 1 - L.visc * 0.7)
    const wTop = Math.max(5.5, 11.5 * (1 - L.visc * 0.28))
    const wMid = wTop * 0.62
    const wBot = Math.max(2.2, 4.4 * (1 - L.visc * 0.2))
    const amp = Math.min(6.5, 2.4 + len * 0.016) * live
    const midX = from.x + Math.sin(t * 3.6) * amp + Math.sin(t * 5.8 + 1.1) * amp * 0.32
    const botX = from.x + Math.sin(t * 3.6 + 0.55) * amp * 0.42 + Math.sin(t * 6.4) * amp * 0.16
    const y1 = from.y + len * 0.22
    const y2 = from.y + len * 0.58
    const y3 = from.y + len
    ctx.save()
    const grd = ctx.createLinearGradient(0, from.y, 0, y3)
    grd.addColorStop(0, L.colors[0])
    grd.addColorStop(0.45, L.colors[1])
    grd.addColorStop(1, L.colors[2])
    ctx.fillStyle = grd
    ctx.globalAlpha = 0.92
    ctx.beginPath()
    ctx.moveTo(from.x - wTop / 2, from.y)
    ctx.bezierCurveTo(from.x - wTop / 2, y1, midX - wMid / 2, y2 - len * 0.08, botX - wBot / 2, y3)
    ctx.lineTo(botX + wBot / 2, y3)
    ctx.bezierCurveTo(midX + wMid / 2, y2 - len * 0.08, from.x + wTop / 2, y1, from.x + wTop / 2, from.y)
    ctx.closePath()
    ctx.fill()
    ctx.globalAlpha = 0.38
    ctx.fillStyle = L.surface || L.colors[0]
    ctx.beginPath()
    ctx.moveTo(from.x - wTop * 0.18, from.y + 1)
    ctx.bezierCurveTo(from.x - wTop * 0.12, y1, midX - wMid * 0.12, y2, botX - wBot * 0.08, y3 - 2)
    ctx.lineTo(botX + wBot * 0.06, y3 - 2)
    ctx.bezierCurveTo(midX, y2, from.x + wTop * 0.08, y1, from.x + wTop * 0.16, from.y + 1)
    ctx.closePath()
    ctx.fill()
    ctx.globalAlpha = 0.45
    ctx.fillStyle = L.splash || L.colors[1]
    oval(botX, y3 + 1, Math.max(5, wBot * 1.6), 2.4)
    ctx.fill()
    ctx.restore()
  }

  function drawSource() {
    const g = sourceGeom()
    const box = G.box
    if (g.type === 'machine') {
      const v = vessel()
      const mouthX = box.x + box.w * (v.pourX == null ? 0.5 : v.pourX)
      const bw = 72
      const bh = 86
      const gapAbove = 42
      const bx = Math.max(8, Math.min(box.x, W * 0.08))
      const by = Math.max(6, box.y - gapAbove - bh)
      const px = mouthX
      const armY = by + bh - 20
      // 水桶的提手拱在桶口正中，出水口要再高一点，别顶在提手上
      const spoutY = box.y - 24 - (v.kind === 'bucket' ? 20 : 0)
      ctx.save()
      ctx.fillStyle = '#d8d0c4'
      roundRectPath(bx, by + bh - 14, bw + 12, 16, 5)
      ctx.fill()
      sourceInk()
      ctx.stroke()
      ctx.fillStyle = '#ece6da'
      roundRectPath(bx, by, bw, bh - 12, 8)
      ctx.fill()
      sourceInk()
      ctx.stroke()
      ctx.fillStyle = 'rgba(120, 150, 168, 0.35)'
      roundRectPath(bx + 8, by + 28, 16, bh * 0.38, 3)
      ctx.fill()
      sourceInk()
      ctx.stroke()
      ctx.fillStyle = '#3f3a34'
      const armW = Math.max(24, px - (bx + bw) + 18)
      roundRectPath(bx + bw - 14, armY, armW, 14, 7)
      ctx.fill()
      ctx.fillStyle = '#2a2622'
      roundRectPath(px - 6, armY + 8, 12, Math.max(8, spoutY - armY - 2), 4)
      ctx.fill()
      oval(px, spoutY + 2, 10, 5)
      ctx.fill()
      ctx.fillStyle = '#4a4540'
      roundRectPath(px - 7, spoutY, 14, 10, 3)
      ctx.fill()
      ctx.fillStyle = '#c9c1b2'
      oval(bx + bw * 0.42, by + 16, 7, 7)
      ctx.fill()
      sourceInk()
      ctx.stroke()
      ctx.fillStyle = '#b7b0a4'
      oval(bx + bw * 0.62, by + 16, 5, 5)
      ctx.fill()
      ctx.restore()
      if (G.phase === 'pouring') {
        drawStream({ x: px, y: spoutY + 10 }, surfaceY(Math.floor(WAVES * 0.5)))
      }
      return
    }
    const scl = g.scl == null ? 1 : g.scl
    ctx.save()
    ctx.translate(g.cx, g.cy)
    ctx.rotate(g.t)
    ctx.scale(scl, scl)
    drawSourceBody(g)
    ctx.restore()
    if (G.phase === 'pouring') {
      const mouth = (g.mouthH || g.H) * scl
      drawStream(
        { x: g.cx + Math.sin(g.t) * mouth, y: g.cy - Math.cos(g.t) * mouth },
        surfaceY(Math.floor(WAVES * 0.5))
      )
    }
  }

  function drawHazardLeak() {
    if (!G.hazardLeak || G.fill <= 0.03) return
    const box = G.box
    const hole = leakPoint()
    const inner = box.h * 0.9
    const surf = box.y + box.h - G.fill * inner
    if (surf > hole.y - 1) return
    const L = liquid()
    const floorY = groundY() + 16
    const now = Date.now() / 1000
    const n = 18
    const pts = []
    for (let k = 0; k <= n; k++) {
      const u = k / n
      const y = hole.y + (floorY - hole.y) * u
      const wob = Math.sin(now * 7.5 + k * 0.42) * (0.5 + u * 1.6)
      const out = 3.2 + u * 9
      pts.push([hole.x + hole.side * (out + wob), y])
    }
    const wTop = 4.4
    ctx.save()
    const grd = ctx.createLinearGradient(0, hole.y, 0, floorY)
    grd.addColorStop(0, L.colors[0])
    grd.addColorStop(0.5, L.colors[1])
    grd.addColorStop(1, L.colors[2])
    ctx.fillStyle = grd
    ctx.globalAlpha = 0.9
    ctx.beginPath()
    ctx.moveTo(pts[0][0] - wTop * 0.45, pts[0][1])
    for (let k = 1; k < pts.length; k++) {
      const u = k / (pts.length - 1)
      const ww = wTop * (1 - u * 0.42)
      ctx.lineTo(pts[k][0] + ww * 0.18, pts[k][1])
    }
    for (let k = pts.length - 1; k >= 0; k--) {
      const u = k / (pts.length - 1)
      const ww = wTop * (1 - u * 0.42)
      ctx.lineTo(pts[k][0] - ww, pts[k][1])
    }
    ctx.closePath()
    ctx.fill()
    ctx.globalAlpha = 0.38
    ctx.fillStyle = L.surface || L.colors[0]
    ctx.beginPath()
    ctx.moveTo(pts[0][0] - 0.8, pts[0][1])
    for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0] - 1.1, pts[k][1])
    ctx.lineTo(pts[pts.length - 1][0] + 0.4, pts[pts.length - 1][1])
    for (let k = pts.length - 2; k >= 0; k--) ctx.lineTo(pts[k][0] + 0.6, pts[k][1])
    ctx.closePath()
    ctx.fill()
    ctx.globalAlpha = 0.5
    ctx.fillStyle = L.splash || L.colors[1]
    oval(pts[pts.length - 1][0], floorY + 2, 9, 2.8)
    ctx.fill()
    ctx.restore()
  }

  function drawSpill() {
    const leaking = G.spillFlow > 0.0004 || G.spillFlash > 0.08 || G.spill > 0.02
    if (!leaking && !G.cracks) return
    if (leaking) makeCracks()
    if (!G.cracks) return
    const box = G.box
    const L = liquid()
    const ty = targetLineY()
    const floorY = groundY() + 18
    const x0 = box.x + box.w * 0.02
    const x1 = box.x + box.w * 0.98
    const flow = Math.max(
      G.spillFlow,
      G.spillFlash * 0.006,
      G.spill > 0.02 && G.fill > G.target ? 0.005 : 0
    )
    const now = Date.now() / 1000
    const cracks = G.cracks
    ctx.save()
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.save()
    vesselPath()
    ctx.clip()
    ctx.beginPath()
    for (let i = 0; i < cracks.span.length; i++) {
      const p = cracks.span[i]
      const x = x0 + p.u * (x1 - x0)
      const y = ty + p.dy
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.strokeStyle = 'rgba(36,28,22,.86)'
    ctx.lineWidth = 1.75
    ctx.stroke()
    ctx.strokeStyle = 'rgba(255,255,255,.32)'
    ctx.lineWidth = 0.7
    ctx.stroke()
    for (let i = 0; i < cracks.branches.length; i++) {
      const br = cracks.branches[i]
      const ox = x0 + br.u0 * (x1 - x0)
      const mid = cracks.span[Math.round(br.u0 * (cracks.span.length - 1))] || { dy: 0 }
      const oy = ty + mid.dy
      ctx.beginPath()
      ctx.moveTo(ox, oy)
      for (let s = 0; s < br.segs.length; s++) ctx.lineTo(ox + br.segs[s][0], oy + br.segs[s][1])
      ctx.strokeStyle = 'rgba(36,28,22,.8)'
      ctx.lineWidth = 1.4
      ctx.stroke()
      if (br.fork.length) {
        ctx.beginPath()
        ctx.moveTo(ox + br.segs[1][0], oy + br.segs[1][1])
        for (let s = 0; s < br.fork.length; s++) ctx.lineTo(ox + br.fork[s][0], oy + br.fork[s][1])
        ctx.stroke()
      }
    }
    ctx.restore()
    for (let i = 0; i < cracks.branches.length; i++) {
      const br = cracks.branches[i]
      if (!br.leak) continue
      const wall = wallAtY(ty, br.side)
      ctx.strokeStyle = 'rgba(36,28,22,.78)'
      ctx.lineWidth = 1.15
      ctx.beginPath()
      for (let k = 0; k < 5; k++) {
        const a = -0.95 + k * 0.48
        ctx.moveTo(wall.x, ty)
        ctx.lineTo(wall.x + Math.cos(a) * (3.5 + k) * br.side, ty + Math.sin(a) * 5.2)
      }
      ctx.stroke()
    }
    if (flow > 0.0002) {
      const wTop = Math.min(6.5, 1.5 + flow * 85)
      for (let i = 0; i < cracks.branches.length; i++) {
        const br = cracks.branches[i]
        if (!br.leak) continue
        const pts = []
        const n = 20
        const botY = box.y + box.h
        for (let k = 0; k <= n; k++) {
          const u = k / n
          const y = ty + (botY - ty) * u
          const wall = wallAtY(y, br.side)
          const wob = Math.sin(now * 7 + k * 0.45 + br.u0 * 8) * (1 + u * 1.5)
          pts.push([wall.x + br.side * (2.1 + u * 1.8) + wob * 0.35, y])
        }
        const landX = pts[pts.length - 1][0] + br.side * 10
        pts.push([landX + Math.sin(now * 5 + br.u0) * 3, floorY + 5])
        const g = ctx.createLinearGradient(0, ty, 0, floorY)
        g.addColorStop(0, L.colors[0])
        g.addColorStop(0.55, L.colors[1])
        g.addColorStop(1, L.colors[2])
        ctx.fillStyle = g
        ctx.globalAlpha = 0.84
        ctx.beginPath()
        ctx.moveTo(pts[0][0], pts[0][1])
        for (let k = 1; k < pts.length; k++) {
          const u = k / (pts.length - 1)
          const ww = wTop * (1 - u * 0.52) + 0.75
          ctx.lineTo(pts[k][0] + br.side * ww * 0.12, pts[k][1])
        }
        for (let k = pts.length - 1; k >= 0; k--) {
          const u = k / (pts.length - 1)
          const ww = wTop * (1 - u * 0.52) + 0.75
          ctx.lineTo(pts[k][0] - br.side * ww, pts[k][1])
        }
        ctx.closePath()
        ctx.fill()
        ctx.globalAlpha = 0.78
        ctx.fillStyle = L.colors[0]
        for (let d = 0; d < 4; d++) {
          const u = (now * (0.32 + br.u0 * 0.18) + d * 0.24) % 1
          const idx = Math.min(pts.length - 1, Math.floor(u * (pts.length - 1)))
          const p = pts[idx]
          ctx.beginPath()
          ctx.arc(p[0], p[1], 1.3 + (1 - u) * 1.5, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
    }
    ctx.restore()
  }

  function drawParticles() {
    ctx.save()
    for (let i = 0; i < G.splash.length; i++) {
      const p = G.splash[i]
      ctx.globalAlpha = Math.max(0, p.life) * 0.9
      ctx.fillStyle = liquid().splash
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r * (0.8 + p.life * 0.6), 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  function drawScorePop() {
    if (G.phase !== 'scored' || G.flash <= 0) return
    const box = G.box
    const good = G.lastScore >= 85
    ctx.save()
    ctx.globalAlpha = Math.min(1, G.flash * 1.6)
    ctx.textAlign = 'center'
    ctx.fillStyle = good ? '#2f7d54' : 'rgba(36,31,26,.9)'
    ctx.font = '800 ' + Math.round(Math.min(62, W * 0.068)) + 'px sans-serif'
    ctx.fillText('+' + G.lastScore, box.x + box.w / 2, box.y + box.h * 0.28 - (1 - G.flash) * 30)
    if (good) {
      ctx.font = '700 16px sans-serif'
      ctx.fillStyle = '#c4552f'
      ctx.fillText('PERFECT', box.x + box.w / 2, box.y + box.h * 0.28 + 22 - (1 - G.flash) * 30)
    }
    ctx.restore()
  }

  function draw() {
    if (!ctx || !W || !H) return
    ctx.save()
    if (G.shake > 0.1) ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake)
    if (Math.abs(G.wobble) > 0.15) ctx.translate(G.wobble, Math.sin(G.wobbleT * 9) * 0.6)
    drawBackground()
    drawVessel()
    drawTargetLine()
    drawHazardLeak()
    drawSpill()
    drawSource()
    drawParticles()
    drawScorePop()
    ctx.restore()
  }

  function begin(mode) {
    seedFrom(utcKey() + ':' + mode + ':' + (mode === 'endless' ? Date.now() : ''))
    G.mode = mode
    G.round = 0
    G.scores = []
    G.roundLog = []
    G.spillCount = 0
    G.spillActive = false
    G.spillCool = 0
    G.endlessRound = 0
    G.vesselScale = 1
    G.rounds = mode === 'daily' ? DAILY_LEN : Infinity
    G.endDelay = 0
    hudKey = ''
    dailyPlan = mode === 'daily' ? planDaily(utcKey()) : null
    startRound()
  }

  return {
    G,
    attach(context) {
      ctx = context
    },
    resize(w, h) {
      W = w
      H = h
      layout()
    },
    begin,
    down() {
      sfx('unlock')
      if (G.phase === 'ready') beginPour()
    },
    up() {
      if (G.phase === 'pouring') endPour()
    },
    tick(dt) {
      if (G.phase === 'over' || !W) return
      physics(Math.max(0, Math.min(0.033, dt)))
      if (G.phase !== 'over') draw()
    },
    redraw() {
      draw()
    }
  }
}

function drawCard(ctx, info) {
  const W = 900
  const H = 1480
  const total = info.total || 0
  const scores = info.scores || []
  const streak = info.streak || 1
  const grade = info.grade || gradeOf(total)
  const rows = decorateRounds(info.rounds && info.rounds.length ? info.rounds : roundsFromScores(scores))
  const bullseyes = info.bullseyes != null ? info.bullseyes : rows.filter((row) => row.score >= 100).length
  const spills = info.spills != null ? info.spills : rows.filter((row) => row.spilled).length
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.fillStyle = '#fffdf8'
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = '#2b2a28'
  ctx.lineWidth = 8
  ctx.strokeRect(18, 18, W - 36, H - 36)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#241f1a'
  ctx.font = '800 64px sans-serif'
  ctx.fillText(grade, 450, 110)
  ctx.fillStyle = '#8a8072'
  ctx.font = '500 28px sans-serif'
  ctx.fillText('今天 ' + total + ' / 1000', 450, 154)
  const stats = [
    [String(total), '总分'],
    [String(bullseyes), '满分'],
    [String(spills), '溢出'],
    [String(streak), '连续']
  ]
  for (let i = 0; i < stats.length; i++) {
    const x = 112 + i * 226
    ctx.fillStyle = '#241f1a'
    ctx.font = '800 48px sans-serif'
    ctx.fillText(stats[i][0], x, 230)
    ctx.fillStyle = '#8a8072'
    ctx.font = '600 20px sans-serif'
    ctx.fillText(stats[i][1], x, 262)
  }
  const n = Math.max(rows.length, 10)
  const gap = 46
  const x0 = 450 - (Math.min(n, 10) - 1) * gap / 2
  for (let i = 0; i < Math.min(n, 10); i++) {
    ctx.fillStyle = (rows[i] && rows[i].color) || dropColor(scores[i] || 0)
    ctx.beginPath()
    if (ctx.ellipse) ctx.ellipse(x0 + i * gap, 318, 11, 15, 0, 0, Math.PI * 2)
    else ctx.arc(x0 + i * gap, 318, 11, 0, Math.PI * 2)
    ctx.fill()
  }
  const listX = 56
  const listW = 788
  let y = 360
  for (let i = 0; i < 10; i++) {
    const row = rows[i] || { name: '—', note: '', score: 0, color: '#d9cfbe' }
    ctx.fillStyle = '#f6f0e4'
    ctx.fillRect(listX, y, listW, 82)
    ctx.fillStyle = row.color || '#d9cfbe'
    ctx.beginPath()
    ctx.arc(listX + 34, y + 41, 9, 0, Math.PI * 2)
    ctx.fill()
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#241f1a'
    ctx.font = '700 28px sans-serif'
    const name = String(row.name || '—')
    ctx.fillText(name, listX + 56, y + 41)
    ctx.textAlign = 'right'
    ctx.fillStyle = '#8a8072'
    ctx.font = '500 24px sans-serif'
    ctx.fillText(String(row.note || ''), listX + listW - 100, y + 41)
    ctx.fillStyle = '#241f1a'
    ctx.font = '800 32px sans-serif'
    ctx.fillText(String(row.score == null ? 0 : row.score), listX + listW - 28, y + 41)
    y += 92
  }
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#8a8072'
  ctx.font = '500 22px sans-serif'
  ctx.fillText((info.date || '') + '  ·  全网同一套题', 450, 1418)
}

module.exports = {
  createGame,
  drawCard,
  dropColor,
  utcKey,
  dateLabel,
  msToUtcMidnight,
  gradeOf,
  decorateRounds,
  roundsFromScores
}

// 五音工坊的纯逻辑：音阶、曲目、鼓点、随机旋律、编解码。不依赖小程序 API，可在 Node 里直接测。

const STEPS = 32 // 2 小节 × 16 个十六分音符
const PAGE_STEPS = 8 // 竖屏一页 8 步（半小节），横屏一页 16 步
const BARS = 2
const STEPS_PER_BAR = 16
const DEGREE_ROWS = 5 // 五声
const MELODY_ROWS = 10 // 高八度 5 + 低八度 5
const DRUM_ROWS = 3
const ROWS = MELODY_ROWS + DRUM_ROWS // 0~9 旋律，10~12 鼓点
const MODES = ['宫', '商', '角', '徵', '羽']
const KEYS = ['C', 'D', 'E', 'F', 'G', 'A']
const NAMES = ['宫', '商', '角', '徵', '羽']
const DRUMS = ['底鼓', '军鼓', '踩镲']
const TONIC = [0, 2, 4, 7, 9] // 宫商角徵羽相对宫的半音数
const PENTA = [0, 2, 4, 7, 9] // 五声音阶内的音程
const KEY_SEMITONE = [0, 2, 4, 5, 7, 9]
const DEFAULT_BPM = 120
const BPM_MIN = 60
const BPM_MAX = 180
const BPM_STEP = 5

const INSTRUMENTS = [
  { id: 'zheng', name: '古筝', tip: '拨弦，余音长' },
  { id: 'piano', name: '钢琴', tip: '键击，层次清晰' },
  { id: 'zhong', name: '编钟', tip: '钟声，清亮' }
]

// 鼓点：每行 32 步（两小节，每小节 16 个十六分音符），x 表示敲一下
const KITS = [
  { id: 'pop', name: '流行', rows: [
    'x.....x.x.......x.....x.x.....x.',
    '....x.......x.......x.......x...',
    'x.x.x.x.x.x.x.xxx.x.x.x.x.x.x.x.'
  ] },
  { id: 'four', name: '四拍', rows: [
    'x.......x.......x.......x.......',
    '....x.......x.......x.......x...',
    'x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.'
  ] },
  { id: 'rock', name: '摇滚', rows: [
    'x..x..x.x..x..x.x..x..x.x..x..x.',
    '....x.......x.......x.......x...',
    'x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.'
  ] },
  { id: 'slow', name: '慢板', rows: [
    'x.......x.......x.......x.......',
    '........x...............x.......',
    'x...x...x...x...x...x...x...x...'
  ] },
  { id: 'off', name: '关', rows: [
    '................................',
    '................................',
    '................................'
  ] }
]

// 曲库：音符 = [音级 0宫..4羽, 八度 1高/0低, 第几步]（每小节 16 个十六分音符）
// 行号 = (1 - 八度) * 5 + (4 - 音级)，高八度在谱板上半部分
// 每首都排满 32 步（2 小节 4/4，或 4 小节 2/4），取最有辨识度的一段。
// 上面的简谱是原曲记法：1宫 2商 3角 5徵 6羽 —— 五声没有 4（fa）和 7（si）。
// 32 步只放得下一个八度，原曲里的高音 1̇ 一律落在高八度的宫上。
const EXAMPLES = [
  // 一闪一闪亮晶晶，满天都是小星星 —— 1 1 5 5 6 6 5 | 3 3 2 2 1
  // 原曲第二句是 4 4 3 3 2 2 1，4（fa）不在五声里，通行改编是去掉这两个 fa，
  // 后半句作 3 3 2 2 1，末音宫停在第 29 步上收住。
  // 32 步只有两小节，四分音符放不下两句，所以整首用八分音符排（每 2 步一个音）；
  // 速度取 60，一个音 0.5 秒，正好是常见的四分音符 120 拍。
  { id: 'star', name: '小星星', tip: '五声改编', kit: 'four', bpm: 60,
    notes: [
      [0, 1, 0], [0, 1, 2], [3, 1, 4], [3, 1, 6],
      [4, 1, 8], [4, 1, 10], [3, 1, 12],
      [2, 1, 16], [2, 1, 18], [1, 1, 20], [1, 1, 22],
      [0, 1, 24], [0, 1, 28]
    ] },
  // 好一朵美丽的茉莉花 —— 江苏民歌，五声徵调式（简谱 3 35 6 1̇ 1̇ 6 5 5 6 5）
  // 2/4 四小节正好 32 步，一小节一页，长短音按原谱落位：
  //   第1页 好(3 四分) 一(3 八分) 朵(5 八分)
  //   第2页 美(6) 丽(1̇) 的(1̇) 各八分，末尾再落一个 6
  //   第3页 茉(5 四分) 莉(5 挑到 6 的经过音，落在 6 上)
  //   第4页 花(5 二分，收在徵上；剩下的空拍就是原谱的休止)
  // 徵调式下音级要相对主音数：徵=0 羽=1 宫=2 商=3 角=4。
  // 宫调式下谱板最高只到羽，1̇（高音宫）会被压到低八度的宫，所以这首必须用徵调式。
  { id: 'moli', name: '茉莉花', tip: '江苏民歌 · 徵调式', kit: 'slow', bpm: 90, mode: 3,
    notes: [
      // 好：3（角），四分音符占 4 步
      [4, 0, 0],
      // 一 朵：3 5，各八分
      [4, 0, 4], [0, 1, 6],
      // 美 丽 的：6 1̇ 1̇，各八分
      [1, 1, 8], [2, 1, 10], [2, 1, 12],
      // 第15步：6（高音羽），把 1̇ 1̇ 接回 5 的那个下行经过音
      [1, 1, 14],
      // 茉 莉：5 挑到 6
      [0, 1, 16], [1, 1, 20],
      // 花：5，二分音符
      [0, 1, 24]
    ] },
  // 紫竹调 —— 6 1 5 3 | 6 1 5 3 | 2 3 5 6 | 5 6 5
  { id: 'zizhu', name: '紫竹调', tip: '江南小调', kit: 'pop', bpm: 112,
    notes: [
      [4, 1, 0], [0, 1, 3], [3, 1, 4], [2, 1, 6],
      [4, 1, 8], [0, 1, 11], [3, 1, 12], [2, 1, 14],
      [1, 1, 16], [2, 1, 19], [3, 1, 20], [4, 1, 21],
      [3, 1, 22], [4, 1, 23], [3, 1, 24]
    ] },
  // 龙船调 —— 3 1 1 1 3 | 1 2 1 2 | 3 2 1 2 1 6 | 6
  { id: 'longchuan', name: '龙船调', tip: '湖北灯歌', kit: 'pop', bpm: 120,
    notes: [
      [2, 1, 0], [0, 1, 2], [0, 1, 3], [0, 1, 4], [2, 1, 6],
      [0, 1, 8], [1, 1, 10], [0, 1, 12], [1, 1, 14],
      [2, 1, 16], [1, 1, 19], [0, 1, 20], [1, 1, 21],
      [0, 1, 22], [4, 1, 23], [4, 1, 24]
    ] }
]

function emptyNotes() {
  const notes = []
  for (let r = 0; r < ROWS; r++) {
    const row = []
    for (let s = 0; s < STEPS; s++) row.push(false)
    notes.push(row)
  }
  return notes
}

function createSong() {
  return { v: 1, inst: 0, kit: 0, drums: true, mode: 0, key: 0, bpm: DEFAULT_BPM, notes: emptyNotes() }
}

function cloneSong(song) {
  return {
    v: 1,
    inst: song.inst,
    kit: song.kit,
    drums: song.drums !== false,
    mode: song.mode,
    key: song.key,
    bpm: song.bpm,
    notes: song.notes.map((row) => row.slice())
  }
}

function clampInt(value, min, max, fallback) {
  const n = Math.round(Number(value))
  if (!isFinite(n)) return fallback
  return Math.max(min, Math.min(max, n))
}

// 把任意来源的数据整理成合法的曲子；不合法时返回 null
function sanitize(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.notes) || raw.notes.length !== ROWS) return null
  const song = createSong()
  song.inst = clampInt(raw.inst, 0, INSTRUMENTS.length - 1, 0)
  song.kit = clampInt(raw.kit, 0, KITS.length - 1, 0)
  // 鼓点开关只记「想不想听」，音符留着：关掉时谱板上还能看见自己的鼓点
  song.drums = raw.drums !== false
  // 旧版把「关」当成一种空音型存，这里还原成静音
  if (song.kit === kitIndexById('off')) song.drums = false
  song.mode = clampInt(raw.mode, 0, MODES.length - 1, 0)
  song.key = clampInt(raw.key, 0, KEYS.length - 1, 0)
  song.bpm = clampInt(raw.bpm, BPM_MIN, BPM_MAX, DEFAULT_BPM)
  for (let r = 0; r < ROWS; r++) {
    const src = raw.notes[r]
    if (!Array.isArray(src)) return null
    for (let s = 0; s < STEPS; s++) song.notes[r][s] = !!src[s]
  }
  return song
}

// 调式只决定「哪个音级当主音」，音高始终按宫系统排：
// 徵调式的五个音级是 徵 羽 宫 商 角（G A C D E），相对主音是 0 2 5 7 9，
// 而不是把徵当成新的宫再往上叠 0 2 4 7 9（那样宫会算成 B、商调式的徵会算成 F#）。
// i 是相对主音的音级序号（0 主音、1 上邻、…），先换到宫系统里的位置再取半径。
function degreeSemitone(mode, i) {
  return (PENTA[(mode + i) % 5] - PENTA[mode] + 12) % 12
}

// 调式 + 宫音 → 高八度 + 低八度（自上而下，高音在上）
function scale(mode, key) {
  const tonic = (KEY_SEMITONE[key] + TONIC[mode]) % 12
  let base = 440 * Math.pow(2, (tonic - 9) / 12)
  if (base >= 440) base /= 2
  const names = []
  const hz = []
  const lows = []
  for (let oct = 1; oct >= 0; oct--) {
    const mul = oct ? 1 : 0.5
    for (let i = DEGREE_ROWS - 1; i >= 0; i--) {
      names.push(NAMES[(mode + i) % 5])
      hz.push(base * Math.pow(2, degreeSemitone(mode, i) / 12) * mul)
      // 低八度不再拼「·」，由谱板在文字下方单独画点
      lows.push(oct === 0)
    }
  }
  return { names: names, hz: hz, lows: lows }
}

// 标签是 { text, low }：low 表示低八度，谱板会在文字下面点一个点
function rowLabels(song) {
  const sc = scale(song.mode, song.key)
  const labels = []
  for (let i = 0; i < MELODY_ROWS; i++) labels.push({ text: sc.names[i], low: sc.lows[i] })
  for (let i = 0; i < DRUMS.length; i++) labels.push({ text: DRUMS[i], low: false })
  return labels
}

function applyKit(song, kitIndex) {
  const kit = KITS[clampInt(kitIndex, 0, KITS.length - 1, 0)]
  song.kit = KITS.indexOf(kit)
  // 换音型＝想听鼓，顺手把鼓点打开
  song.drums = kit.id !== 'off'
  for (let i = 0; i < DRUMS.length; i++) {
    const pattern = kit.rows[i]
    for (let s = 0; s < STEPS; s++) song.notes[MELODY_ROWS + i][s] = pattern.charAt(s) === 'x'
  }
  return song
}

function clearMelody(song) {
  for (let r = 0; r < MELODY_ROWS; r++) for (let s = 0; s < STEPS; s++) song.notes[r][s] = false
  return song
}

function clearAll(song) {
  for (let r = 0; r < ROWS; r++) for (let s = 0; s < STEPS; s++) song.notes[r][s] = false
  song.drums = false
  return song
}

// 曲库音符 → 谱板行号：高八度在上半部分，低八度在下半部分
function noteRow(deg, oct) {
  return (1 - clampInt(oct, 0, 1, 1)) * DEGREE_ROWS + (DEGREE_ROWS - 1 - clampInt(deg, 0, DEGREE_ROWS - 1, 0))
}

function kitIndexById(id) {
  for (let i = 0; i < KITS.length; i++) if (KITS[i].id === id) return i
  return 0
}

// 鼓点开关只看鼓点行里有没有音：手绘鼓点、换音型都能正确反映到按钮上
function hasDrums(song) {
  for (let r = MELODY_ROWS; r < ROWS; r++) {
    for (let s = 0; s < STEPS; s++) if (song.notes[r][s]) return true
  }
  return false
}

// 鼓点「响不响」：既要开着，也得真的有音符，否则按钮亮着却没声音
function drumsOn(song) {
  return song.drums !== false && hasDrums(song)
}

function loadExample(song, exampleIndex) {
  const example = EXAMPLES[clampInt(exampleIndex, 0, EXAMPLES.length - 1, 0)]
  clearMelody(song)
  for (let i = 0; i < example.notes.length; i++) {
    const note = example.notes[i]
    const row = noteRow(note[0], note[1])
    const step = note[2]
    if (row < 0 || row >= MELODY_ROWS || step < 0 || step >= STEPS) continue
    song.notes[row][step] = true
    // 只有标了 repeat 的一小节动机才复制到第二小节
    if (example.repeat && step + STEPS_PER_BAR < STEPS) song.notes[row][step + STEPS_PER_BAR] = true
  }
  if (example.bpm) song.bpm = example.bpm
  // 每首曲子自带调式：曲库存的是「相对主音的音级」，换了调式音高窗口会整个挪走。
  // 缺省回到宫调式，免得上一首是徵调式时，这首的音全被抬高一个纯四度。
  song.mode = example.mode || 0
  applyKit(song, kitIndexById(example.kit))
  return song
}

// 随机鼓点：底鼓落在正拍上，军鼓固定 2、4 拍，踩镲走八分，保证随便生成也能听
function randomKit(song, rand) {
  const rnd = rand || Math.random
  for (let r = MELODY_ROWS; r < ROWS; r++) for (let s = 0; s < STEPS; s++) song.notes[r][s] = false
  const kicks = [
    [0, 4, 8, 12],
    [0, 8],
    [0, 6, 8],
    [0, 4, 8, 11],
    [0, 3, 8, 12]
  ]
  const kick = song.notes[MELODY_ROWS]
  const snare = song.notes[MELODY_ROWS + 1]
  const hat = song.notes[MELODY_ROWS + 2]
  const cell = kicks[Math.floor(rnd() * kicks.length)]
  for (let bar = 0; bar < BARS; bar++) {
    const base = bar * STEPS_PER_BAR
    for (let i = 0; i < cell.length; i++) kick[base + cell[i]] = true
    snare[base + 4] = true
    snare[base + 12] = true
    for (let s = 0; s < STEPS_PER_BAR; s += 2) hat[base + s] = rnd() < 0.86
  }
  song.kit = kitIndexById('pop')
  song.drums = true
  return song
}

// 一小节用的节奏型（十六分音符位置）。每型都落在第 4 拍（第 12 步）上，
// 收句才立得住；两小节复用同一个，听感上就有了重复的「拍子」。
// 每型 5~7 个音：太疏没有旋律内容，太密（十六分）拨弦的余音会糊成一片。
const RHYTHM_CELLS = [
  [0, 2, 4, 6, 8, 10, 12], // 0 八分走满，最密
  [0, 2, 4, 6, 8, 12], // 1 前密后疏
  [0, 2, 4, 8, 10, 12], // 2
  [0, 4, 6, 8, 10, 12], // 3
  [0, 2, 6, 8, 10, 12], // 4 句首留白
  [0, 3, 6, 8, 10, 12], // 5 切分感
  [0, 2, 4, 8, 12], // 6 疏
  [0, 4, 6, 8, 12], // 7 疏
  [0, 2, 4, 6, 8, 10, 12], // 8 同 0，让 0 的权重翻倍
  [0, 1, 2, 4, 8, 10, 12] // 9 句首十六分加花
]

// ---------- 五声阶梯 ----------
// 音高用「阶梯号」k 表示，k 越大音越高，相邻两个 k 正好是五声音阶的一级
// （大二度或小三度），所以 k 上的级进就等于唱名上的级进：
//   k=0 主音(低) 1 商 2 角 3 徵 4 羽 | 5 主音(高) 6 商 7 角 8 徵 9 羽
// 谱板行号自上而下是降序，行号 = 9 - k。
// 注意主音就是当前调式的主音（行 4），所以宫/商/角/徵/羽调式都不用额外处理。
const K_TONIC = 5 // 高八度主音
const K_DOM = 8 // 徵，属音 —— 半终止最常落的位置
const K_SUP = 6 // 商，上主音 —— 半终止的另一选择
const K_SUB = 9 // 羽，下中音 —— 半终止的第三种落法

function rowOfLadder(k) {
  return clampInt(9 - k, 0, MELODY_ROWS - 1, 5)
}

// ---------- 生成风格 ----------
// 同一套句法（起—承—转—合），风格只调几个旋钮：
//   ancient 古风：起调毕曲（首尾都落主音）、半终止落徵/羽、五度跳进多、节奏疏、有留白
//   pop     流行：级进为主、半终止落商、同头换尾多、句尾留白
//   hook    记忆点：音域收窄、同音重复多、七成同头换尾
// steps 是 |音程| = 1/2/3/4 级的权重（五声里 1 级=二度或小三度，3 级≈纯五度）。
const MELODY_STYLES = {
  ancient: {
    steps: [0.33, 0.115, 0.05, 0.015],
    keep: 0.07,
    leapCap: 3,
    startTonic: 0.62,
    halfs: [[K_DOM, 0.5], [K_SUB, 0.3], [K_SUP, 0.2]],
    sameHead: 0.4,
    sequence: 0.26,
    lo: 4,
    hi: 9,
    cells: [0, 2, 3, 6],
    breath: 0.2,
    peakUp: 1
  },
  pop: {
    steps: [0.42, 0.09, 0.015, 0.003],
    keep: 0.12,
    leapCap: 2,
    startTonic: 0.4,
    halfs: [[K_SUP, 0.45], [K_DOM, 0.35], [K_SUB, 0.2]],
    sameHead: 0.46,
    sequence: 0.2,
    lo: 4,
    hi: 9,
    cells: [0, 1, 2, 3],
    breath: 0.35,
    peakUp: 0
  },
  hook: {
    steps: [0.48, 0.05, 0.008, 0],
    keep: 0.2,
    leapCap: 2,
    startTonic: 0.75,
    halfs: [[K_DOM, 0.6], [K_SUP, 0.4]],
    sameHead: 0.7,
    sequence: 0.12,
    lo: 4,
    hi: 9,
    cells: [1, 2, 4, 5],
    breath: 0.2,
    peakUp: 0
  }
}

const MELODY_STYLE = 'ancient'
// 随机旋律的速度区间：快慢都由它兜住，具体值每次随机后再对齐到 BPM_STEP
const RANDOM_BPM = [90, 120]

function pickWeighted(pairs, rnd) {
  let sum = 0
  for (let i = 0; i < pairs.length; i++) sum += pairs[i][1]
  let r = rnd() * sum
  for (let i = 0; i < pairs.length; i++) {
    r -= pairs[i][1]
    if (r <= 0) return pairs[i][0]
  }
  return pairs[pairs.length - 1][0]
}

// 五声的音程语汇：级进为主，三/四度跳进为辅，五度跳进看风格。
// 按旋律学处理两件事：大跳之后要反向级进解决；同向连走不超过三级（否则成了爬音阶）。
function pickStep(cur, lastStep, run, goal, rnd, st) {
  const w = []
  let sum = 0
  for (let d = -4; d <= 4; d++) {
    let wt = 0
    const nk = cur + d
    if (nk >= st.lo && nk <= st.hi) {
      const a = Math.abs(d)
      wt = a === 0 ? st.keep : st.steps[a - 1] || 0
      // 大跳后反向级进解决
      if (Math.abs(lastStep) >= 2) {
        if (d === -Math.sign(lastStep)) wt *= 2.8
        else if (Math.sign(d) === Math.sign(lastStep)) wt *= 0.1
      }
      // 同向连走三级以上就压住，让线条拐弯
      if (run >= 3 && Math.sign(d) === Math.sign(lastStep)) wt *= 0.12
      // 不连续重复同一个音
      if (d === 0 && lastStep === 0) wt = 0
      // 朝本句的目标音走
      const gap = goal - cur
      if (gap !== 0) {
        if (Math.sign(d) === Math.sign(gap) && Math.abs(d) <= 2) wt *= 1.45
        if (Math.sign(d) === -Math.sign(gap) && Math.abs(d) >= 2) wt *= 0.45
      }
    }
    w.push(wt)
    sum += wt
  }
  if (sum <= 0) return 0
  let r = rnd() * sum
  for (let i = 0; i < w.length; i++) {
    r -= w[i]
    if (r <= 0) return i - 4
  }
  return 0
}

// 终止式：用目标音的邻音「级进」落下去（商→宫、羽→徵 都顺）。
// 邻音取离前一个音更近的那个，这样不会为了收句把前面的旋律往回拽 ——
// 「同头换尾」能保住句头不变，靠的就是这里不动已有音符。
function cadenceTail(head, target, st) {
  const seq = head.slice()
  const before = seq[seq.length - 1]
  const up = target + 1
  const down = target - 1
  const canUp = up <= st.hi
  const canDown = down >= st.lo
  let pen
  if (canUp && canDown) pen = Math.abs(up - before) <= Math.abs(down - before) ? up : down
  else if (canUp) pen = up
  else pen = down
  // 别在终止音前面原地不动：换另一个邻音；实在只有一个，就让它越过一点音域
  if (pen === before) {
    if (canUp && canDown) pen = pen === up ? down : up
    else if (pen === up) pen = Math.max(0, down)
    else pen = Math.min(9, up)
  }
  seq.push(pen)
  seq.push(target)
  return seq
}

// 生成一个乐句：音高自由走，末尾交给终止式。
function makePhrase(start, count, target, peak, rnd, st) {
  const head = [start]
  let cur = start
  let lastStep = 0
  let run = 0
  // 旋律高点放在句子 50%~75% 处，上行—转折—下行
  const peakAt = Math.max(1, Math.round(count * (0.5 + rnd() * 0.25)))
  const free = Math.max(0, count - 2)
  for (let i = 1; i < free; i++) {
    const goal = i < peakAt ? peak : target
    const d = pickStep(cur, lastStep, run, goal, rnd, st)
    cur += d
    head.push(cur)
    run = d === 0 ? 0 : Math.sign(d) === Math.sign(lastStep) ? run + 1 : 1
    lastStep = d
  }
  return cadenceTail(head, target, st)
}

// ---------- 和声 ----------
// 五声和声以纯五度、纯四度最协和（五度相生），大小三度次之，
// 大二度、小七度、增四度同时响会打架，直接排除。
// 注意两点：
//   1) 五声音阶里「音级差」对应的实际音程是浮动的，所以按半音数算，不能一律叠三度；
//   2) 音程按「音级类」算（大二度和小七度是同一个音级类，都要避）。
//      但隔开一个八度以上的大二度（九度）没那么刺，给一点点权重。
// CONSONANCE 按音级类 0~6 给权重，键不存在的（1、2、6）就是禁用的。
const CONSONANCE = {
  0: 0.45, // 同音 / 八度
  3: 0.72, // 小三度 / 大六度
  4: 0.8, // 大三度 / 小六度
  5: 1 // 纯四度 / 纯五度
}

// 阶梯号 → 相对低八度宫的半音数，用来算音程
function semitone(k) {
  return Math.floor(k / DEGREE_ROWS) * 12 + PENTA[k % DEGREE_ROWS]
}

function intervalWeight(a, b) {
  const d = Math.abs(semitone(a) - semitone(b))
  const pc = d % 12
  const ic = Math.min(pc, 12 - pc)
  const w = CONSONANCE[ic]
  if (w !== undefined) return w
  // 九度（隔八度的大二度）可以用，大二度本身不行
  if (ic === 2 && d >= 12) return 0.15
  return 0
}

// 两个音同时响会不会打架
function clash(a, b) {
  return a !== b && intervalWeight(a, b) === 0
}

function soundingAt(song, step) {
  const out = []
  for (let r = 0; r < MELODY_ROWS; r++) if (song.notes[r][step]) out.push(9 - r)
  return out
}

// 在旋律下方挑一个和声音。候选必须和「已在响的所有音」都不打架，
// 再按协和度加权抽一个 —— 所以同一条旋律每次配的和声不会完全一样。
function pickHarmony(k, taken, rnd) {
  const list = []
  let sum = 0
  for (let c = k - 1; c >= 0 && c >= k - 7; c--) {
    let w = 1
    for (let i = 0; i < taken.length; i++) {
      const iw = intervalWeight(taken[i], c)
      if (iw <= 0) { w = 0; break }
      w *= iw
    }
    if (w <= 0) continue
    // 与旋律的关系最重要，再乘一次
    w *= intervalWeight(k, c)
    // 低音区叠太厚容易糊，稍降权
    if (c < DEGREE_ROWS) w *= 0.8
    list.push([c, w])
    sum += w
  }
  if (!list.length) return null
  let r = rnd() * sum
  for (let i = 0; i < list.length; i++) {
    r -= list[i][1]
    if (r <= 0) return list[i][0]
  }
  return list[list.length - 1][0]
}

// 填经过音：相邻两音隔得远时补一个中间音，让线条接得上。
// 补的只能是「经过音」（两音之间）或「邻音」（重复音旁边），所以不会破坏旋律逻辑；
// 落点取离中点最近的八分音符位置，节奏仍然稳。
function fillGaps(notes, st, rnd) {
  const out = []
  for (let i = 0; i < notes.length; i++) {
    out.push(notes[i])
    const next = notes[i + 1]
    if (!next) continue
    const gap = next.step - notes[i].step
    if (gap < 4) continue
    // 取中点最近的偶数位（八分音符），这样四分、附点、二分音符的空隙都能补
    const half = Math.floor(gap / 2)
    const at = notes[i].step + (half % 2 === 0 ? half : half + 1)
    if (at >= next.step) continue
    const d = next.k - notes[i].k
    let k = null
    if (Math.abs(d) === 2 || Math.abs(d) === 3) {
      // 经过音：只补一半，别把每个大跳都磨平
      if (rnd() < 0.7) k = notes[i].k + Math.sign(d) * Math.floor(Math.abs(d) / 2)
    } else if (d === 0 && gap >= 6) {
      // 长音上挂一个邻音，像揉弦回音
      if (rnd() < 0.35) k = notes[i].k + (rnd() < 0.5 ? 1 : -1)
    }
    if (k === null) continue
    k = clampInt(k, st.lo, st.hi, notes[i].k)
    if (k === notes[i].k || k === next.k) continue
    out.push({ step: at, k })
  }
  return out
}

// 低音：小节起拍垫一个低八度的宫，半终止落徵时第二小节换成徵，
// 就是五声伴奏最基础的「宫—徵」五度低音。
function addBass(song, half, rnd) {
  for (let bar = 0; bar < BARS; bar++) {
    if (rnd() >= 0.7) continue
    const root = bar === 1 && half === K_DOM && rnd() < 0.55 ? 3 : 0
    const step = bar * STEPS_PER_BAR
    if (soundingAt(song, step).some((t) => clash(t, root))) continue
    song.notes[rowOfLadder(root)][step] = true
  }
}

// 和声层：在拍点上给旋律配五声和弦。
// 强拍（一、三拍）几乎都配，弱拍少配；两个音的和弦只留给强拍。
// 配的音一定在旋律下方，这样「最上面那个音是旋律」这条规律不会被打破。
function addHarmony(song, entries, rnd) {
  for (let i = 0; i < entries.length; i++) {
    const n = entries[i]
    const beat = n.step % STEPS_PER_BAR
    const strong = beat % 8 === 0
    const mid = beat % 4 === 0
    const last = i === entries.length - 1
    const p = strong ? 0.95 : mid ? 0.68 : 0
    if (!last && rnd() >= p) continue
    const taken = soundingAt(song, n.step)
    const want = strong && rnd() < 0.45 ? 2 : 1
    for (let j = 0; j < want; j++) {
      const c = pickHarmony(n.k, taken, rnd)
      if (c === null) break
      taken.push(c)
      song.notes[rowOfLadder(c)][n.step] = true
    }
  }
}

// 随机旋律。按五声调式的句法来写，而不是掷骰子：
//   1) 节奏：两小节共用一个节奏型（节奏呼应），每型都停在第四拍上；
//   2) 句法：上句 + 下句，上句半终止在徵(属音)/商/羽，下句全终止在主音；
//   3) 句法手法：同头换尾 / 严格模进 / 对句，三选一，保证两小节是「一句话的两半」；
//   4) 音高：级进优先，大跳反向解决，同向不超过三级，音域按风格锁定；
//   5) 调式：主音取当前调式的主音（行 4），宫/徵偏明亮、商/角/羽偏暗淡由音阶本身决定；
//   6) 织体：旋律 + 经过音 + 五声和弦 + 五度低音，四层叠起来才是「有伴奏的旋律」。
function randomMelody(song, rand, styleId) {
  const rnd = rand || Math.random
  const st = MELODY_STYLES[styleId || MELODY_STYLE] || MELODY_STYLES.ancient
  clearAll(song)

  // 节奏：从风格偏好的节奏型里挑，偶尔在句中留一个空拍
  let cell = RHYTHM_CELLS[st.cells[Math.floor(rnd() * st.cells.length)]].slice()
  if (cell.length >= 6 && rnd() < st.breath) {
    cell.splice(1 + Math.floor(rnd() * (cell.length - 2)), 1)
  }
  const nBar = cell.length
  const onsets = []
  for (let bar = 0; bar < BARS; bar++) {
    for (let i = 0; i < nBar; i++) onsets.push(bar * STEPS_PER_BAR + cell[i])
  }

  // 上句：半终止按风格落徵（属音）/商/羽
  const half = pickWeighted(st.halfs, rnd)
  // 起句：古风讲究「起调」，起手多用主音
  const startA = rnd() < st.startTonic
    ? K_TONIC
    : clampInt(K_TONIC + (rnd() < 0.5 ? 1 : -1), st.lo, st.hi, K_TONIC)
  const peak = Math.min(st.hi, Math.max(startA, half) + (rnd() < 0.55 ? 0 : st.peakUp))
  const A = makePhrase(startA, nBar, half, peak, rnd, st)

  // 下句三选一
  let B
  const style = rnd()
  const head = A.slice(0, nBar - 2) // 同头：保留前 n-2 个音，只换句尾
  if (style < st.sameHead) {
    // 同头换尾：最上口，第二小节只改句尾
    B = cadenceTail(head, K_TONIC, st)
  } else if (style < st.sameHead + st.sequence) {
    // 严格模进：上句整体下移一两个音级，再收到主音
    let drop = rnd() < 0.6 ? 2 : 1
    if (Math.min.apply(null, A) - drop < st.lo) drop = 1
    if (Math.min.apply(null, A) - drop >= st.lo) {
      B = cadenceTail(A.map((k) => k - drop).slice(0, nBar - 2), K_TONIC, st)
    } else {
      B = cadenceTail(head, K_TONIC, st)
    }
  } else {
    // 对句：另起一句，音区比上句低，落回主音
    const seam = A[nBar - 1]
    const startB = clampInt(seam + Math.floor(rnd() * 5) - 2, st.lo, st.hi, K_TONIC)
    const peakB = Math.max(K_TONIC, Math.min(peak - 1, st.hi))
    B = makePhrase(startB, nBar, K_TONIC, peakB, rnd, st)
  }

  const ks = A.concat(B)
  // 收尾整句：句内超过风格允许的跳进一律压回去。
  // 小节交界（i = nBar）是乐句呼吸处，允许跳；最后一个音是终止音，不动它。
  for (let i = 1; i < ks.length; i++) {
    if (i === nBar) continue
    const d = ks[i] - ks[i - 1]
    if (Math.abs(d) > st.leapCap) {
      if (i < ks.length - 1) ks[i] = ks[i - 1] + Math.sign(d) * st.leapCap
      else ks[i - 1] = ks[i] - Math.sign(d) * st.leapCap
    }
  }


  let entries = onsets.map((step, i) => ({ step, k: ks[i] }))
  entries = fillGaps(entries, st, rnd)

  for (let i = 0; i < entries.length; i++) {
    song.notes[rowOfLadder(entries[i].k)][entries[i].step] = true
  }
  // 先铺低音，再叠和弦：和弦会避开低音，不会撞出大二度
  addBass(song, half, rnd)
  addHarmony(song, entries, rnd)

  randomKit(song, rnd)
  // 速度也跟着换：只在快慢上做文章，调式和宫音留给用户，不擅自改。
  // 先把区间里所有 5 的倍数列出来，再排除当前速度——否则范围窄的时候
  // 很容易随机回同一个值，看起来就像「速度没变」。
  const lo = Math.max(BPM_MIN, RANDOM_BPM[0])
  const hi = Math.min(BPM_MAX, RANDOM_BPM[1])
  const picks = []
  for (let v = Math.ceil(lo / BPM_STEP) * BPM_STEP; v <= hi; v += BPM_STEP) {
    if (v !== song.bpm) picks.push(v)
  }
  if (picks.length) song.bpm = picks[Math.floor(rnd() * picks.length)]
  return song
}

function countNotes(song) {
  let n = 0
  for (let r = 0; r < ROWS; r++) for (let s = 0; s < STEPS; s++) if (song.notes[r][s]) n++
  return n
}

// ---------- 编解码：4 字节头 + 整张谱板，压成 URL 安全的字符串 ----------
const HEADER_BYTES = 4
const SONG_BYTES = HEADER_BYTES + (ROWS * STEPS) / 8
// 少一个字节要补几个字符，跟 toBase64 的分组方式对齐
const CODE_LEN = Math.ceil((SONG_BYTES * 8) / 6)
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'

function toBase64(bytes) {
  let out = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i]
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0
    out += B64.charAt(b0 >> 2)
    out += B64.charAt(((b0 & 3) << 4) | (b1 >> 4))
    if (i + 1 < bytes.length) out += B64.charAt(((b1 & 15) << 2) | (b2 >> 6))
    if (i + 2 < bytes.length) out += B64.charAt(b2 & 63)
  }
  return out
}

function fromBase64(text) {
  const bytes = []
  let buffer = 0
  let bits = 0
  for (let i = 0; i < text.length; i++) {
    const v = B64.indexOf(text.charAt(i))
    if (v < 0) return null
    buffer = (buffer << 6) | v
    bits += 6
    if (bits >= 8) {
      bits -= 8
      bytes.push((buffer >> bits) & 255)
    }
  }
  return bytes
}

function encode(song) {
  const bytes = [
    1 | ((song.inst & 15) << 4),
    (song.kit & 15) | ((song.mode & 15) << 4),
    // 高半字节第 4 位：1 = 鼓点静音（旧代码这一位是 0，正好解成「开着」）
    (song.key & 15) | (song.drums === false ? 16 : 0),
    song.bpm & 255
  ]
  let acc = 0
  let count = 0
  for (let r = 0; r < ROWS; r++) {
    for (let s = 0; s < STEPS; s++) {
      acc = (acc << 1) | (song.notes[r][s] ? 1 : 0)
      count++
      if (count === 8) {
        bytes.push(acc)
        acc = 0
        count = 0
      }
    }
  }
  return toBase64(bytes)
}

function decode(code) {
  // 长度由行数算出来：换成 13 行后是 75 个字符，旧版 14 行的 80 字符会被这里挡掉
  if (typeof code !== 'string' || code.length !== CODE_LEN) return null
  const bytes = fromBase64(code)
  if (!bytes || bytes.length !== SONG_BYTES) return null
  if ((bytes[0] & 15) !== 1) return null
  const raw = {
    inst: bytes[0] >> 4,
    kit: bytes[1] & 15,
    mode: bytes[1] >> 4,
    key: bytes[2] & 15,
    drums: (bytes[2] & 16) === 0,
    bpm: bytes[3],
    notes: emptyNotes()
  }
  let bit = 0
  for (let r = 0; r < ROWS; r++) {
    for (let s = 0; s < STEPS; s++) {
      const byte = bytes[HEADER_BYTES + (bit >> 3)]
      raw.notes[r][s] = ((byte >> (7 - (bit & 7))) & 1) === 1
      bit++
    }
  }
  return sanitize(raw)
}

module.exports = {
  STEPS,
  STEPS_PER_BAR,
  BARS,
  PAGE_STEPS,
  ROWS,
  MELODY_ROWS,
  MODES,
  KEYS,
  NAMES,
  DRUMS,
  INSTRUMENTS,
  KITS,
  EXAMPLES,
  DEFAULT_BPM,
  BPM_MIN,
  BPM_MAX,
  BPM_STEP,
  createSong,
  cloneSong,
  sanitize,
  scale,
  rowLabels,
  applyKit,
  hasDrums,
  drumsOn,
  kitIndexById,
  clearMelody,
  clearAll,
  loadExample,
  randomMelody,
  MELODY_STYLES,
  MELODY_STYLE,
  countNotes,
  encode,
  decode
}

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
// repeat: true 表示这是一小节的动机，第二小节原样重复；其余曲子都写满两小节
const EXAMPLES = [
  { id: 'wusheng', name: '五声动机', tip: '一动机反复', kit: 'pop', bpm: 108, repeat: true,
    notes: [[0, 1, 0], [2, 1, 2], [1, 1, 4], [4, 0, 6], [3, 0, 8], [4, 0, 10], [2, 0, 12], [3, 0, 14], [0, 1, 3], [2, 1, 7]] },
  // 一闪一闪亮晶晶，满天都是小星星
  // 原曲第二句是 4 4 3 3 2 2 1，五声音阶没有 4（fa），按惯例把 4 换成 3
  { id: 'star', name: '小星星', tip: '五声改编', kit: 'four', bpm: 108,
    notes: [
      [0, 1, 0], [0, 1, 2], [3, 1, 4], [3, 1, 6], [4, 1, 8], [4, 1, 10], [3, 1, 12],
      [2, 1, 16], [2, 1, 18], [1, 1, 20], [1, 1, 22], [0, 1, 24], [0, 1, 28]
    ] },
  { id: 'tiger', name: '两只老虎', tip: '五声改编', kit: 'pop', bpm: 84,
    notes: [
      [0, 1, 0], [1, 1, 1], [2, 1, 2], [0, 1, 3],
      [0, 1, 4], [1, 1, 5], [2, 1, 6], [0, 1, 7],
      [2, 1, 8], [2, 1, 9], [3, 1, 10],
      [2, 1, 11], [2, 1, 12], [3, 1, 13],
      [3, 1, 14], [4, 1, 15], [3, 1, 16], [2, 1, 17], [2, 1, 18], [0, 1, 19],
      [3, 1, 20], [4, 1, 21], [3, 1, 22], [2, 1, 23], [2, 1, 24], [0, 1, 25],
      [0, 1, 26], [3, 1, 27], [0, 1, 28],
      [0, 1, 29], [3, 1, 30], [0, 1, 31]
    ] },
  // 渭城朝雨浥轻尘 / 客舍青青柳色新 —— 清代《琴学入门》(1864) 传谱，古曲，公有领域
  // 首句 6̣ 1 3 2 1 2 2，次句 5̣ 6 5 3 5 3 2，落在商音上半终止
  { id: 'yangguan', name: '阳关三叠', tip: '古曲 · 琴歌', kit: 'slow', bpm: 76,
    notes: [
      [4, 0, 0], [0, 1, 2], [2, 1, 4], [1, 1, 6], [0, 1, 8], [1, 1, 10], [1, 1, 12],
      [3, 0, 16], [4, 1, 18], [3, 1, 20], [2, 1, 22], [3, 1, 24], [2, 1, 26], [1, 1, 28]
    ] },
  { id: 'moli', name: '茉莉花', tip: '副歌', kit: 'slow', bpm: 104,
    notes: [
      [2, 1, 0], [2, 1, 2], [3, 1, 4], [4, 1, 6], [0, 1, 8], [0, 1, 10], [4, 1, 12],
      [3, 1, 14], [3, 1, 16], [4, 1, 18], [3, 1, 20],
      [2, 1, 22], [1, 1, 24], [2, 1, 26], [1, 1, 28], [0, 1, 30]
    ] },
  { id: 'kangding', name: '康定情歌', tip: '副歌', kit: 'pop', bpm: 112,
    notes: [
      [2, 1, 0], [3, 1, 2], [4, 1, 4], [4, 1, 6], [3, 1, 8],
      [4, 1, 10], [2, 1, 12], [1, 1, 14], [3, 1, 16], [2, 1, 18], [1, 1, 20],
      [2, 1, 22], [1, 1, 24], [0, 1, 26], [1, 1, 28], [0, 1, 30]
    ] },
  { id: 'auld', name: '友谊地久天长', tip: '副歌', kit: 'four', bpm: 96,
    notes: [
      [3, 0, 0], [0, 1, 2], [2, 1, 4], [0, 1, 6], [3, 0, 8], [4, 0, 10], [3, 0, 12],
      [2, 1, 14], [3, 0, 16], [4, 0, 18], [3, 0, 20], [2, 1, 22],
      [0, 1, 24], [1, 1, 26], [2, 1, 28], [3, 1, 30]
    ] },
  { id: 'grace', name: '奇异恩典', tip: '主题', kit: 'slow', bpm: 92,
    notes: [[3, 0, 0], [0, 1, 3], [2, 1, 6], [0, 1, 9], [3, 0, 12], [0, 1, 15], [2, 1, 18], [1, 1, 21], [0, 1, 24], [4, 0, 28], [3, 0, 31]] }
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
      hz.push(base * Math.pow(2, PENTA[i] / 12) * mul)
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
  applyKit(song, kitIndexById(example.kit))
  return song
}

// 随机鼓点：底鼓、军鼓落在正拍上，踩镲走八分，保证随便生成也能听
function randomKit(song, rand) {
  const rnd = rand || Math.random
  for (let r = MELODY_ROWS; r < ROWS; r++) for (let s = 0; s < STEPS; s++) song.notes[r][s] = false
  const beat = STEPS_PER_BAR / 4 // 4 步一拍
  const kick = song.notes[MELODY_ROWS]
  const snare = song.notes[MELODY_ROWS + 1]
  const hat = song.notes[MELODY_ROWS + 2]
  for (let bar = 0; bar < BARS; bar++) {
    const base = bar * STEPS_PER_BAR
    if (rnd() < 0.5) {
      // 四拍通底鼓
      for (let i = 0; i < 4; i++) kick[base + i * beat] = true
    } else {
      kick[base] = true
      kick[base + Math.round(beat * 1.5)] = true
      kick[base + beat * 2] = true
    }
    if (rnd() < 0.35) kick[base + Math.floor(rnd() * STEPS_PER_BAR)] = true
    snare[base + beat] = true
    snare[base + beat * 3] = true
    for (let s = 0; s < STEPS_PER_BAR; s += 2) hat[base + s] = rnd() < 0.85
  }
  song.kit = kitIndexById('pop')
  song.drums = true
  return song
}

// 随机旋律：随机游走 + 偶尔叠一个低五度的陪衬音，再配一套随机鼓点
function randomMelody(song, rand) {
  const rnd = rand || Math.random
  clearAll(song)
  let row = 3 + Math.floor(rnd() * 2) // 从中间偏上起手
  let count = 0
  for (let s = 0; s < STEPS; s++) {
    if (rnd() >= 0.52) continue
    row = Math.max(0, Math.min(MELODY_ROWS - 1, row + Math.floor(rnd() * 5) - 2))
    song.notes[row][s] = true
    count++
    // 偶尔同一个位置叠一个更低的音，变成两音和弦
    if (rnd() < 0.14 && row + 2 < MELODY_ROWS) song.notes[row + 2][s] = true
  }
  if (count < 4) {
    for (let s = 0; s < STEPS; s += 4) song.notes[DEGREE_ROWS - 1][s] = true
  }
  randomKit(song, rnd)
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
  countNotes,
  encode,
  decode
}

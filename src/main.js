import './styles/main.css'
import { CHAPTERS, TOTAL, getChapter } from './data/chapters.js'
import { THEMES } from './data/themes.js'
import { createBackground } from './gl/background.js'
import { createReader, cnNum } from './ui/reader.js'
import { createToc } from './ui/toc.js'
import { attachControls } from './ui/controls.js'

const $ = (id) => document.getElementById(id)

// ---- 状态 ----
const state = {
  n: 0, // 当前章号，0 = 尚在入口页
  settings: { mode: 'vertical', size: 'm' },
}

// ---- 设置 ----
const SETTINGS_KEY = 'tao:settings'

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY))
    if (saved && (saved.mode === 'vertical' || saved.mode === 'horizontal')) state.settings.mode = saved.mode
    if (saved && ['s', 'm', 'l'].includes(saved.size)) state.settings.size = saved.size
  } catch { /* 忽略损坏的存储 */ }
}

function applySettings() {
  const { mode, size } = state.settings
  document.body.classList.remove('mode-vertical', 'mode-horizontal', 'size-s', 'size-m', 'size-l')
  document.body.classList.add(`mode-${mode}`, `size-${size}`)
  document.querySelectorAll('.settings-opts').forEach((group) => {
    const key = group.dataset.key
    group.querySelectorAll('.opt-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.value === state.settings[key])
    })
  })
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings))
}

// ---- 模块初始化 ----
loadSettings()
applySettings()

const bg = createBackground($('bg'))

const reader = createReader({
  chapterEl: $('chapter'),
  transPanel: $('trans-panel'),
  transTitle: $('trans-title'),
  transBody: $('trans-body'),
})

const toc = createToc({ tocEl: $('toc'), tocBody: $('toc-body') }, (n) => goTo(n))

// ---- 主题字水印 ----
const glyphEl = $('glyph')
let glyphToken = 0

function setGlyph(char, immediate = false) {
  const token = ++glyphToken
  if (immediate || !glyphEl.textContent) {
    glyphEl.textContent = char
    glyphEl.classList.add('show')
    return
  }
  if (glyphEl.textContent === char) return
  glyphEl.classList.remove('show')
  setTimeout(() => {
    if (token !== glyphToken) return
    glyphEl.textContent = char
    glyphEl.classList.add('show')
  }, 900)
}

// ---- 章节跳转 ----
// 背景噪声域的漂移量：每次翻章推进一步，使同主题章节间背景也有可见流变
let bgSeed = 0

function goTo(n, immediate = false) {
  n = Math.max(1, Math.min(TOTAL, n))
  if (n === state.n) return
  bgSeed += n > state.n ? 0.7 : -0.7
  state.n = n
  const ch = getChapter(n)
  const theme = THEMES[ch.theme]

  reader.render(ch, immediate)
  reader.syncTrans()
  bg.setTheme({ ...theme, seed: bgSeed }, immediate)
  setGlyph(ch.glyph, immediate)
  document.documentElement.style.setProperty('--accent', theme.accent)

  $('progress-fill').style.width = `${(n / TOTAL) * 100}%`
  $('chap-indicator').textContent = `${cnNum(n)} / ${cnNum(TOTAL)}`
  document.title = `第${cnNum(n)}章 · 道德經`

  const hash = `#${n}`
  if (location.hash !== hash) history.replaceState(null, '', hash)
}

function parseHash() {
  const n = parseInt(location.hash.slice(1), 10)
  return n >= 1 && n <= TOTAL ? n : null
}

window.addEventListener('hashchange', () => {
  const n = parseHash()
  if (n && n !== state.n) goTo(n)
})

// ---- 入口页 ----
const landing = $('landing')

function enterReader(startN, fromLanding) {
  $('topbar').classList.remove('hidden')
  $('reader').classList.remove('hidden')
  $('bottombar').classList.remove('hidden')
  if (fromLanding) {
    bg.surge()
    landing.classList.add('fade-out')
    setTimeout(() => landing.classList.add('hidden'), 1500)
  } else {
    landing.classList.add('hidden')
  }
  goTo(startN, !fromLanding)
}

const hashN = parseHash()
if (hashN) {
  // 带章节链接直达，跳过入口页
  enterReader(hashN, false)
} else {
  bg.setTheme(THEMES.xuan, true)
  $('btn-enter').addEventListener('click', () => enterReader(1, true), { once: true })
}

// ---- 设置面板 ----
const settingsEl = $('settings')

function openSettings() {
  settingsEl.hidden = false
  requestAnimationFrame(() => settingsEl.classList.add('open'))
  $('btn-settings').classList.add('active')
}

function closeSettings() {
  settingsEl.classList.remove('open')
  $('btn-settings').classList.remove('active')
  setTimeout(() => { settingsEl.hidden = true }, 350)
}

function isSettingsOpen() {
  return settingsEl.classList.contains('open')
}

$('btn-settings').addEventListener('click', (e) => {
  e.stopPropagation()
  isSettingsOpen() ? closeSettings() : openSettings()
})

settingsEl.addEventListener('click', (e) => {
  e.stopPropagation()
  const btn = e.target.closest('.opt-btn')
  if (!btn) return
  const key = btn.closest('.settings-opts').dataset.key
  state.settings[key] = btn.dataset.value
  applySettings()
  reader.refreshOverflow()
})

window.addEventListener('resize', () => reader.refreshOverflow())

document.addEventListener('click', (e) => {
  if (isSettingsOpen() && !e.target.closest('.settings, #btn-settings')) closeSettings()
})

// ---- 目录 / 译文 按钮 ----
$('btn-toc').addEventListener('click', () => toc.open(state.n))
$('btn-toc-close').addEventListener('click', () => toc.close())
$('toc').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) toc.close()
})

$('btn-trans').addEventListener('click', () => reader.toggleTrans())
$('btn-trans-close').addEventListener('click', () => reader.closeTrans())

$('nav-prev').addEventListener('click', () => goTo(state.n - 1))
$('nav-next').addEventListener('click', () => goTo(state.n + 1))

// ---- Esc 关闭浮层 ----
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return
  if (toc.isOpen()) toc.close()
  else if (isSettingsOpen()) closeSettings()
  else if (reader.isTransOpen()) reader.closeTrans()
})

// ---- 翻页输入 ----
attachControls({
  next: () => goTo(state.n + 1),
  prev: () => goTo(state.n - 1),
  first: () => goTo(1),
  last: () => goTo(TOTAL),
  isLocked: () => state.n === 0 || toc.isOpen() || isSettingsOpen(),
  isVertical: () => state.settings.mode === 'vertical',
})

// 章节渲染：竖排/横排正文、逐列浮现动画、译文面板

const CN = '一二三四五六七八九'

// 1-99 转中文数字
export function cnNum(n) {
  if (n <= 9) return CN[n - 1]
  if (n === 10) return '十'
  if (n < 20) return '十' + CN[(n % 10) - 1]
  const tens = Math.floor(n / 10)
  const ones = n % 10
  return CN[tens - 1] + '十' + (ones ? CN[ones - 1] : '')
}

const LEAVE_MS = 420

export function createReader(els) {
  const { chapterEl, transPanel, transTitle, transBody } = els
  let currentCh = null
  let renderToken = 0

  function build(ch) {
    const chars = ch.text.join('').length
    chapterEl.classList.remove('leave', 'long', 'xlong', 'scrollable')
    if (chars > 210) chapterEl.classList.add('xlong')
    else if (chars > 130) chapterEl.classList.add('long')

    const no = document.createElement('div')
    no.className = 'chapter-no'
    no.textContent = `第${cnNum(ch.n)}章`

    const body = document.createElement('div')
    body.className = 'chapter-body'
    ch.text.forEach((line, i) => {
      const p = document.createElement('p')
      p.textContent = line
      p.style.setProperty('--i', i)
      body.appendChild(p)
    })

    chapterEl.replaceChildren(no, body)
    requestAnimationFrame(refreshOverflow)
  }

  // 正文溢出时标记，用于滚动提示遮罩；排版/字号/窗口变化后需重算
  function refreshOverflow() {
    const body = chapterEl.querySelector('.chapter-body')
    if (!body) return
    const overflow = body.scrollWidth - body.clientWidth > 1 || body.scrollHeight - body.clientHeight > 1
    chapterEl.classList.toggle('scrollable', overflow)
  }

  function render(ch, immediate = false) {
    currentCh = ch
    const token = ++renderToken
    if (immediate || !chapterEl.hasChildNodes()) {
      build(ch)
      return
    }
    chapterEl.classList.add('leave')
    setTimeout(() => {
      if (token !== renderToken) return
      build(ch)
    }, LEAVE_MS)
  }

  // ---- 译文面板 ----
  function openTrans() {
    if (!currentCh) return
    transTitle.textContent = `第${cnNum(currentCh.n)}章 · 白话`
    transBody.textContent = currentCh.trans
    transPanel.hidden = false
    requestAnimationFrame(() => transPanel.classList.add('open'))
  }

  function closeTrans() {
    transPanel.classList.remove('open')
    setTimeout(() => { transPanel.hidden = true }, 600)
  }

  function isTransOpen() {
    return transPanel.classList.contains('open')
  }

  function toggleTrans() {
    isTransOpen() ? closeTrans() : openTrans()
  }

  // 切章时若译文开着，同步刷新内容
  function syncTrans() {
    if (isTransOpen() && currentCh) {
      transTitle.textContent = `第${cnNum(currentCh.n)}章 · 白话`
      transBody.textContent = currentCh.trans
    }
  }

  return { render, openTrans, closeTrans, toggleTrans, isTransOpen, syncTrans, refreshOverflow }
}

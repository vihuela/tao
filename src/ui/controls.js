// 导航：滚轮 / 键盘 / 触摸滑动切章
// isLocked() 返回 true 时（目录/设置打开）忽略翻页输入

const WHEEL_THRESHOLD = 60
const COOLDOWN_MS = 1000

export function attachControls({ next, prev, first, last, isLocked, isVertical }) {
  let wheelAcc = 0
  let lastFlip = 0
  let lastBodyScroll = 0

  function flip(fn) {
    const now = Date.now()
    if (now - lastFlip < COOLDOWN_MS) return
    lastFlip = now
    wheelAcc = 0
    fn()
  }

  // 长章节正文自身可滚动时，滚轮优先滚动正文，滚到尽头后再翻页
  function bodyCanScroll(el, delta) {
    const maxY = el.scrollHeight - el.clientHeight
    if (maxY > 1) {
      const y = el.scrollTop
      return delta > 0 ? y < maxY - 1 : y > 1
    }
    const maxX = el.scrollWidth - el.clientWidth
    if (maxX > 1) {
      // vertical-rl 下块轴为横向，滚动量取绝对值以兼容正负两种约定
      const x = Math.abs(el.scrollLeft)
      return delta > 0 ? x < maxX - 1 : x > 1
    }
    return false
  }

  // 捕获正文自身的滚动，滚动后的惯性事件不触发翻页
  window.addEventListener('scroll', (e) => {
    if (e.target instanceof Element && e.target.closest('.chapter-body')) {
      lastBodyScroll = Date.now()
    }
  }, { capture: true, passive: true })

  // 非 passive：确保在浏览器执行滚动之前读取正文的滚动位置
  window.addEventListener('wheel', (e) => {
    if (isLocked()) return
    // 面板内滚动不翻页
    if (e.target.closest('.trans-panel, .toc, .settings')) return
    const body = e.target.closest('.chapter-body')
    const now = Date.now()
    if (body && bodyCanScroll(body, e.deltaY)) {
      lastBodyScroll = now
      wheelAcc = 0
      return
    }
    // 正文刚滚到尽头时稍作停顿，避免惯性滚动直接翻页
    if (now - lastBodyScroll < 500) { wheelAcc = 0; return }
    if (now - lastFlip < COOLDOWN_MS) { wheelAcc = 0; return }
    wheelAcc += e.deltaY
    if (wheelAcc > WHEEL_THRESHOLD) flip(next)
    else if (wheelAcc < -WHEEL_THRESHOLD) flip(prev)
  }, { passive: false })

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (isLocked()) return
    switch (e.key) {
      case 'ArrowDown':
      case 'PageDown':
      case ' ':
        e.preventDefault(); flip(next); break
      case 'ArrowUp':
      case 'PageUp':
        e.preventDefault(); flip(prev); break
      case 'ArrowLeft':
        // 竖排从右往左读：左 = 下一章
        e.preventDefault(); flip(isVertical() ? next : prev); break
      case 'ArrowRight':
        e.preventDefault(); flip(isVertical() ? prev : next); break
      case 'Home':
        e.preventDefault(); flip(first); break
      case 'End':
        e.preventDefault(); flip(last); break
    }
  })

  // 触摸滑动
  let touchX = 0
  let touchY = 0
  window.addEventListener('touchstart', (e) => {
    touchX = e.touches[0].clientX
    touchY = e.touches[0].clientY
  }, { passive: true })

  window.addEventListener('touchend', (e) => {
    if (isLocked()) return
    if (e.target.closest('.trans-panel, .toc, .settings, button')) return
    const dx = e.changedTouches[0].clientX - touchX
    const dy = e.changedTouches[0].clientY - touchY
    const ax = Math.abs(dx)
    const ay = Math.abs(dy)
    if (Math.max(ax, ay) < 50) return
    // 正文可滚动且滑动方向与其滚动轴一致时，交给原生滚动
    const body = e.target.closest('.chapter-body')
    if (body) {
      const scrollsY = body.scrollHeight - body.clientHeight > 1
      const scrollsX = body.scrollWidth - body.clientWidth > 1
      if ((scrollsY && ay >= ax) || (scrollsX && ax >= ay)) return
    }
    if (ax > ay) {
      // 左滑 = 下一章（内容从左边来），右滑 = 上一章
      flip(dx < 0 ? next : prev)
    } else {
      flip(dy < 0 ? next : prev)
    }
  }, { passive: true })
}

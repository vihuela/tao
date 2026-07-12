// 目录：道经 / 德经 两篇，81 章网格
import { CHAPTERS } from '../data/chapters.js'
import { cnNum } from './reader.js'

export function createToc(els, onSelect) {
  const { tocEl, tocBody } = els
  let built = false

  function build() {
    const frag = document.createDocumentFragment()
    const sections = [
      { title: '道經 · 上篇', from: 1, to: 37 },
      { title: '德經 · 下篇', from: 38, to: 81 },
    ]
    for (const sec of sections) {
      const h = document.createElement('div')
      h.className = 'toc-section'
      h.textContent = sec.title
      frag.appendChild(h)

      const grid = document.createElement('div')
      grid.className = 'toc-grid'
      for (let n = sec.from; n <= sec.to; n++) {
        const ch = CHAPTERS[n - 1]
        const item = document.createElement('button')
        item.className = 'toc-item'
        item.dataset.n = n
        const no = document.createElement('span')
        no.className = 'no'
        no.textContent = cnNum(n)
        const snippet = document.createElement('span')
        snippet.className = 'snippet'
        snippet.textContent = ch.text[0].replace(/[，。；：？！]$/, '')
        item.append(no, snippet)
        item.addEventListener('click', () => {
          close()
          onSelect(n)
        })
        grid.appendChild(item)
      }
      frag.appendChild(grid)
    }
    tocBody.appendChild(frag)
    built = true
  }

  function open(currentN) {
    if (!built) build()
    tocBody.querySelectorAll('.toc-item').forEach((el) => {
      el.classList.toggle('current', Number(el.dataset.n) === currentN)
    })
    tocEl.hidden = false
    requestAnimationFrame(() => tocEl.classList.add('open'))
    const cur = tocBody.querySelector('.toc-item.current')
    if (cur) cur.scrollIntoView({ block: 'center' })
  }

  function close() {
    tocEl.classList.remove('open')
    setTimeout(() => { tocEl.hidden = true }, 500)
  }

  function isOpen() {
    return tocEl.classList.contains('open')
  }

  return { open, close, isOpen }
}

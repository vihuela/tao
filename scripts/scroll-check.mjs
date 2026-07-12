// 验证：长章节滚轮先滚正文、到底后再翻页
import { chromium } from 'playwright'

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))

// 横排 + 大字号 + 第 38 章（最长），必然溢出
await page.goto('http://localhost:4488/#38')
await page.waitForTimeout(2500)
await page.click('#btn-settings')
await page.click('.opt-btn[data-value="horizontal"]')
await page.click('.opt-btn[data-value="l"]')
await page.keyboard.press('Escape')
await page.waitForTimeout(600)

const info = await page.evaluate(() => {
  const b = document.querySelector('.chapter-body')
  return { maxScroll: b.scrollHeight - b.clientHeight, scrollable: document.querySelector('.chapter').classList.contains('scrollable') }
})
console.log('ch38 horizontal-L overflow:', info)

// 滚轮悬停正文上滚动：应滚动正文而非翻页
await page.mouse.move(720, 450)
await page.mouse.wheel(0, 300)
await page.waitForTimeout(400)
let st = await page.evaluate(() => ({
  scrollTop: document.querySelector('.chapter-body').scrollTop,
  n: location.hash,
}))
console.log('after wheel over body:', st)

// 滚到最底后继续滚：先有 500ms 停顿，再滚才翻页
await page.evaluate(() => { const b = document.querySelector('.chapter-body'); b.scrollTop = b.scrollHeight })
await page.mouse.wheel(0, 200)
await page.waitForTimeout(200)
let n1 = await page.evaluate(() => location.hash)
await page.waitForTimeout(700)
await page.mouse.wheel(0, 200)
await page.waitForTimeout(600)
let n2 = await page.evaluate(() => location.hash)
console.log('immediately after bottom:', n1, '| after pause + wheel:', n2)

// 截图确认淡出遮罩
await page.screenshot({ path: '/tmp/tao-shots/10-scrollable-mask.png' })

// 竖排模式下第 38 章
await page.click('#btn-settings')
await page.click('.opt-btn[data-value="vertical"]')
await page.click('.opt-btn[data-value="m"]')
await page.keyboard.press('Escape')
await page.waitForTimeout(600)
await page.screenshot({ path: '/tmp/tao-shots/11-ch38-vertical.png' })

await browser.close()
console.log(errors.length ? 'ERRORS: ' + errors.join('; ') : 'no page errors')

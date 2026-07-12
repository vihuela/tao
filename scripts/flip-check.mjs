import { chromium } from 'playwright'
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.goto('http://localhost:4488/')
await page.waitForTimeout(2500)
await page.click('#btn-enter')
await page.waitForTimeout(4000)

// 翻到第二章，采样 .chapter 容器透明度，验证离场/入场动画是否发生
await page.keyboard.press('ArrowDown')
const samples = []
for (let i = 0; i < 14; i++) {
  const o = await page.evaluate(() => getComputedStyle(document.querySelector('#chapter')).opacity)
  samples.push(Number(o).toFixed(2))
  await page.waitForTimeout(100)
}
console.log('ch1->ch2 chapter opacity over 1.4s:', samples.join(' '))
console.log('now at:', await page.textContent('#chap-indicator'))
await browser.close()

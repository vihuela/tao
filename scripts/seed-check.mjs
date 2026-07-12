import { chromium } from 'playwright'
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.goto('http://localhost:4488/#1')
await page.waitForTimeout(3000)
await page.screenshot({ path: '/tmp/tao-shots/14-ch1-before.png' })
await page.keyboard.press('ArrowDown')
await page.waitForTimeout(1100) // 过渡中途
await page.screenshot({ path: '/tmp/tao-shots/15-flip-mid.png' })
await page.waitForTimeout(1800) // 过渡完成
await page.screenshot({ path: '/tmp/tao-shots/16-ch2-after.png' })
console.log('at:', await page.textContent('#chap-indicator'))
await browser.close()

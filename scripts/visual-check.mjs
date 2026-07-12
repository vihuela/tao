// 视觉走查脚本：用系统 Chrome 截取关键页面状态
import { chromium } from 'playwright'

const BASE = 'http://localhost:4488'
const OUT = '/tmp/tao-shots'
const errors = []

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message))
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()) })

// 1. 入口页
await page.goto(BASE + '/')
await page.waitForTimeout(3500)
await page.screenshot({ path: OUT + '/01-landing.png' })

// 2. 点击「入」进入第一章
await page.click('#btn-enter')
await page.waitForTimeout(3500)
await page.screenshot({ path: OUT + '/02-ch1-xuan.png' })

// 3. 第八章 · 水（目录跳转）
await page.click('#btn-toc')
await page.waitForTimeout(800)
await page.screenshot({ path: OUT + '/03-toc.png' })
await page.click('.toc-item[data-n="8"]')
await page.waitForTimeout(3200)
await page.screenshot({ path: OUT + '/04-ch8-water.png' })

// 4. 译文面板
await page.click('#btn-trans')
await page.waitForTimeout(1000)
await page.screenshot({ path: OUT + '/05-trans.png' })
await page.click('#btn-trans-close')
await page.waitForTimeout(800)

// 5. 第三十一章 · 兵（hash 跳转 + 过渡完成后）
await page.evaluate(() => { location.hash = '#31' })
await page.waitForTimeout(3200)
await page.screenshot({ path: OUT + '/06-ch31-war.png' })

// 6. 横排 + 大字号
await page.click('#btn-settings')
await page.waitForTimeout(500)
await page.click('.opt-btn[data-value="horizontal"]')
await page.click('.opt-btn[data-value="l"]')
await page.waitForTimeout(500)
await page.screenshot({ path: OUT + '/07-settings-horizontal.png' })
await page.keyboard.press('Escape')

// 7. 长章节竖排（第六十四章）
await page.click('.opt-btn[data-value="vertical"]').catch(() => {})
await page.evaluate(() => { location.hash = '#64' })
await page.waitForTimeout(3200)
await page.screenshot({ path: OUT + '/08-ch64-long.png' })

// 8. 移动端视口 第一章
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } })
await mobile.goto(BASE + '/#1')
await mobile.waitForTimeout(3000)
await mobile.screenshot({ path: OUT + '/09-mobile-ch1.png' })

// 9. 键盘翻页三次，确认切章与进度
await page.keyboard.press('ArrowDown')
await page.waitForTimeout(1200)
await page.keyboard.press('ArrowDown')
await page.waitForTimeout(2500)
const indicator = await page.textContent('#chap-indicator')
console.log('after 2x ArrowDown from #64, indicator =', indicator)

await browser.close()
console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors')

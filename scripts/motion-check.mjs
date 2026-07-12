import { chromium } from 'playwright'
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
await page.goto('http://localhost:4488/#1')
await page.waitForTimeout(3000)
await page.screenshot({ path: '/tmp/tao-shots/12-motion-t0.png' })
await page.waitForTimeout(7000)
await page.screenshot({ path: '/tmp/tao-shots/13-motion-t7.png' })
await browser.close()
console.log(errors.length ? 'ERRORS: ' + errors.join('; ') : 'no page errors')

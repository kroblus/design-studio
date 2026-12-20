import { base, localFiles } from './fixture.mjs'
import { chromium } from 'playwright'
import { existsSync, mkdirSync } from 'node:fs'
const directory = process.env.OUT || 'tests/results'
mkdirSync(directory, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
})
const page = await browser.newPage()
await localFiles(page)
page.on('pageerror', (e) => console.log(e.message))
page.on('console', (msg) => {
  if (msg.type() === 'error') console.log(msg.text().slice(0, 400))
})
for (let arg of process.argv.slice(2)) {
  const [route, w = '1440', h = '940', zoom = 100, full] = arg.split(':')
  await page.setViewportSize({ width: +w, height: +h })
  await page.goto(base + '#/' + route)
  await page.waitForTimeout(400)
  await page.evaluate((z) => (document.documentElement.style.fontSize = z + '%'), zoom)
  console.log(arg, await page.title(), await page.evaluate(() => document.documentElement.scrollWidth))
  await page.screenshot({ path: directory + '/' + route.replace('/', '-') + w + '.png', fullPage: !!full })
}
await browser.close()

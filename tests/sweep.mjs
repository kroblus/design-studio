// Responsive production bundle checks, using local dist files in Chromium.
// Optional FILTER (RegExp) and FAST=1 are for debugging a subset of pages.
import { chromium } from 'playwright'
import { mkdirSync, existsSync, writeFileSync } from 'node:fs'
import { base, localFiles } from './fixture.mjs'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
})
const out = process.env.OUT || 'tests/results'
mkdirSync(out, { recursive: true })
const range = (n, start = 1) => Array.from({ length: n }, (_, i) => i + start)
const products = ['care', 'reader', 'shop', 'tool', 'desk', 'social']
const routes = [
  'paths',
  ...['first', 'price', 'promise', 'reading', 'shop', 'system', 'desk', 'social'].map((id) => 'paths/' + id),
  'study/19?via=price.2',
  'lab/list?via=price.3',
  'practice/care-2?via=first.5',
  ...range(60).map((i) => 'study/' + i),
  'concepts',
  'concepts?q=太乱',
  'lab',
  'practice',
  'review',
  'mine',
  ...['skills', 'notes', 'storage', 'marks'].map((t) => 'mine?tab=' + t),
  ...products.flatMap((p) => [
    'practice?product=' + p,
    ...[1, 2, 3, 4, 5, 'p1', 'p2'].map((i) => 'practice/' + p + '-' + i),
  ]),
  'lab/list',
  'lab/mood',
  ...range(12).map((i) => 'lab/audit?item=' + i),
  ...range(10).map((i) => 'lab/research?item=' + i),
  ...range(18, 0).map((i) => 'lab/' + i),
  'lab/style',
  'lab/measure',
  'mine/legacy',
  'practice/quick',
  ...range(4, 0).map((i) => 'practice/' + i),
  ...range(18, 0).map((i) => 'lesson/' + i),
  ...range(6, 0).map((i) => 'chapter/' + i),
].filter((r) => !process.env.FILTER || new RegExp(process.env.FILTER).test(r))
const widths = process.env.FAST
  ? [
      [320, 100],
      [1280, 200],
      [390, 150],
      [320, 200],
      [1366, 100],
    ]
  : [
      [320, 100],
      [390, 100],
      [430, 100],
      [768, 100],
      [896, 100],
      [1024, 100],
      [1280, 100],
      [1440, 100],
      [1920, 100],
      [1024, 125],
      [390, 150],
      [1280, 200],
      [320, 200],
    ]
const findings = [],
  fail = [],
  unhandled = [],
  external = []
let checks = 0,
  n = 0
const inspect = (z) => {
  document.documentElement.style.fontSize = z + '%'
  const root = document.documentElement
  const hidden = (e) =>
    e.hidden || e.closest('dialog:not([open])') || (e.closest('details:not([open])') && !e.closest('summary'))
  const label = (e) => (e.className && typeof e.className === 'string' ? e.className : e.tagName)
  const off = []
  for (const e of document.querySelectorAll('header *,main *,.ds-mobile *')) {
    if (
      !(e instanceof HTMLElement) ||
      !e.clientWidth ||
      hidden(e) ||
      e.matches('input,select,textarea,progress,[aria-hidden=true],.skip,.sr-only,.cx-hidden')
    )
      continue
    const box = e.getBoundingClientRect()
    const extra = e.scrollWidth - e.clientWidth
    if (extra <= 2 && box.right <= innerWidth + 1 && box.left >= -1) continue
    off.push([
      label(e),
      label(e.parentNode),
      Math.round(box.left),
      Math.round(box.right),
      extra,
      e.innerText?.trim().slice(0, 27),
    ])
  }
  return {
    width: root.scrollWidth,
    off: off.slice(-12),
    navHeight: Math.round(document.querySelector('header').getBoundingClientRect().height),
  }
}
async function worker(id) {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  page.setDefaultTimeout(5000)
  await localFiles(page)
  page.on('pageerror', (e) => unhandled.push([page.url(), e.message]))
  page.on('request', (r) => {
    if (!r.url().startsWith(base) && !r.url().match(/^(data:|blob:)/)) external.push(r.url())
  })
  for (let i = id; i < routes.length; i += 2) {
    const route = routes[i]
    try {
      await page.goto(base + '#/' + route)
      await page.waitForTimeout(64)
      await page.locator('main h1').first().waitFor()
      if (route === 'review') await page.waitForSelector('.rv-start')
      if (route.startsWith('study/')) {
        await page.waitForSelector('.ds-panel-sim > :not(.ds-placeholder)')
        await page
          .locator('.ds-canvas .ds-canvas-top .ds-segment button')
          .last()
          .evaluate((b) => b.click())
        await page.waitForSelector('.ds-stress')
        const analyze = page.locator('.ds-insight button.primary')
        if ((await analyze.getAttribute('aria-expanded')) !== 'true') await analyze.evaluate((b) => b.click())
        await page.waitForSelector('.ds-reveal-box')
        await page
          .locator('.ds-stance button')
          .last()
          .evaluate((b) => {
            if (b.getAttribute('aria-pressed') !== 'true') b.click()
          })
        await page.waitForSelector('.ds-starting-point')
      }
      for (const [w, z] of widths) {
        await page.setViewportSize({ width: w, height: w < 360 ? 690 : w < 500 ? 844 : 930 })
        await page.evaluate((z) => {
          document.documentElement.style.fontSize = z + '%'
        }, z)
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
        const res = await page.evaluate(inspect, z)
        checks++
        if (res.width > w + 1) {
          fail.push({ route, w, z, ...res })
        }
        if (res.off.length || res.navHeight > 70) findings.push({ route, w, z, ...res })
      }
      n++
      if (n % 20 === 0) console.log('Checked', n, checks, 'document overflow', fail.length)
    } catch (e) {
      unhandled.push([route, e.message.slice(0, 340)])
    }
  }
  await ctx.close()
}
try {
  await Promise.all([worker(0), worker(1)])
} finally {
  await browser.close()
}
const log = { routes: routes.length, loaded: n, widths, checks, fail, findings, unhandled, external }
writeFileSync(out + '/sweep.json', JSON.stringify(log, null, 2))
console.log({
  routes: routes.length,
  loaded: n,
  checks,
  overflows: fail.length,
  inspect: findings.length,
  unhandled: unhandled.slice(0, 4),
  external,
})
if (
  fail.length ||
  findings.length ||
  unhandled.length ||
  external.length ||
  n !== routes.length ||
  checks !== widths.length * routes.length
)
  process.exitCode = 1

import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { base, localFiles } from './fixture.mjs'
export async function session(config = {}) {
  const out = process.env.OUT || 'tests/results'
  mkdirSync(out, { recursive: true })
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  })
  const errors = [],
    requests = []
  const context = await browser.newContext({
    viewport: { width: 1440, height: 966 },
    permissions: ['clipboard-read', 'clipboard-write'],
    acceptDownloads: true,
    reducedMotion: 'reduce',
    ...config,
  })
  const page = await context.newPage()
  await localFiles(page)
  page.setDefaultTimeout(6000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 260))
  })
  page.on('request', (r) => {
    if (!r.url().startsWith(base) && !/^(blob:|data:)/.test(r.url())) requests.push(r.url())
  })
  const btn = (s, exact = true) => page.getByRole('button', { name: s, exact })
  const link = (s, exact = true) => page.getByRole('link', { name: s, exact }).first()
  const pick = (s) => page.locator(s)
  const text = (s) => page.getByText(s, { exact: true }).first()
  const frames = () =>
    page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  const into = async (path = '', sel = 'main h1') => {
    await page.goto(base + (path ? '#/' + path : ''))
    await frames()
    await page.waitForSelector(sel)
    if (path)
      await page.waitForFunction((p) => decodeURIComponent(location.hash) === '#/' + p, path, {
        timeout: 3000,
      })
  }
  const fit = async () =>
    assert(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      'overflow ' + page.url()
    )
  const size = async (width = 1440, height = 966) => {
    await page.setViewportSize({ width, height })
    await frames()
    await fit()
  }
  const snap = async (name, fullPage = false) => {
    if (fullPage) await page.evaluate(() => window.scrollTo(0, 0))
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].filter((i) => i.src).map((i) => i.decode().catch(() => {})))
    })
    await page.waitForTimeout(140)
    await fit()
    await page.screenshot({ path: join(out, name + '.png'), fullPage, animations: 'disabled' })
  }
  const fill = (k, v) => pick('#rv-' + k).fill(v)
  const read = () => page.evaluate(() => navigator.clipboard.readText())
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('studio.study.3')))
  const assertClean = () => {
    assert.deepEqual(errors, [])
    assert.deepEqual(requests, [])
  }
  const fail = async (err, name = 'failed') => {
    console.log({ errors, requests, url: page.url() })
    await page.screenshot({ path: join(out, name + '.png') })
    throw err
  }
  return {
    page,
    browser,
    base,
    context,
    requests,
    errors,
    btn,
    link,
    pick,
    text,
    frames,
    into,
    fit,
    size,
    snap,
    fill,
    read,
    state,
    assertClean,
    fail,
    out,
  }
}

import { session } from './tools.mjs'
import { readdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { join } from 'node:path'
const lessons = []
const props = {}
for (const file of readdirSync('src/academy/units').filter((s) => s.endsWith('.ts')))
  lessons.push(...(await import('../src/academy/units/' + file)).default)
for (const file of readdirSync('src/academy/contexts').filter((s) => s.endsWith('.ts')))
  Object.assign(props, (await import('../src/academy/contexts/' + file)).default)
const all = lessons.sort((a, b) => a.id - b.id).flatMap((l) => l.concepts.map((c) => ({ ...c, id: l.id })))
const { page, browser, pick, btn, into, frames, fit, size, assertClean, fail, out } = await session()
const failures = []
const dialog = pick('dialog[open]')
const press = (el) => el.evaluate((b) => b.click())
const layout = async (label) => {
  const data = await dialog.evaluate((root) =>
    [root, ...root.querySelectorAll('*')]
      .filter(
        (el) =>
          el instanceof HTMLElement &&
          !!el.clientWidth &&
          el.scrollWidth - el.clientWidth > 2 &&
          !el.matches('input,textarea')
      )
      .map((el) => [el.className || el.tagName, el.scrollWidth - el.clientWidth, el.textContent.slice(0, 32)])
  )
  if (data.length) failures.push({ label, data })
}
let analyzed = 0,
  passages = 0
try {
  await into('concepts', '.ds-dictionary .ds-word')
  assert.equal(await pick('.ds-word').count(), 150)
  await size(320, 720)
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  for (let i = 0; i < all.length; i++) {
    const t = all[i]
    await press(pick('.ds-word').nth(i))
    await dialog.locator('.ds-quote').nth(1).waitFor()
    assert.equal(await dialog.locator('.ds-term-top > div').innerText(), t.cn)
    const quotes = dialog.locator('.ds-quote')
    assert.equal(await quotes.nth(0).textContent(), t.paragraph)
    for (const [n, [where, p]] of props[t.cn].entries()) {
      const context = dialog.locator('[aria-label="更多语境"] button').nth(n)
      assert.equal(await context.innerText(), where)
      await press(context)
      assert.equal(await quotes.nth(1).textContent(), p)
      assert((await quotes.nth(1).locator('mark').allTextContents()).every((s) => s === t.cn))
      await layout(t.cn + ' / ' + where)
    }
    passages += 3
    const addr = await dialog.locator('a.ds-unit-link').first().getAttribute('href')
    assert.equal(addr.split('?')[0], '#/study/' + t.id)
    if (i % 5 === 0) {
      await press(dialog.locator('.ds-segment').first().locator('button').nth(1))
      await dialog.locator('textarea').waitFor()
      await layout(t.cn + ' / 互译')
    }
    await press(dialog.locator('.ds-dhead button').last())
    await dialog.waitFor({ state: 'hidden' })
    analyzed++
  }
  assertClean()
  await fit()
  console.log({ analyzed, passages, overflows: failures.length, inspect: failures.slice(0, 2) })
  assert.equal(failures.length, 0)
} catch (e) {
  await fail(e, 'failed-terms')
} finally {
  writeFileSync(join(out, 'term-checks.json'), JSON.stringify({ analyzed, passages, failures }, null, 2))
  await browser.close()
}

import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { session } from './tools.mjs'
import audits from '../src/academy/labs/audits.ts'
import systems from '../src/academy/labs/studies.ts'
import { tracks } from '../src/academy/tracks.ts'

const { page, browser, pick, into, btn, state, fit, frames, size, assertClean, snap, fail, out } =
  await session()
const results = []
const activations = []
const see = (p) => p.waitFor({ state: 'visible' })
const mark = async (scope) => {
  const name = await scope.evaluate((root) => {
    const el = [...root.querySelectorAll('button,input:not([type=text]),summary,select')].find(
      (e) =>
        e.clientWidth > 0 &&
        !e.disabled &&
        e.tagName !== 'SELECT' &&
        e.getAttribute('aria-disabled') !== 'true'
    )
    if (!el) return null
    const s = el.getAttribute('aria-label') || el.innerText || el.type
    el.click()
    return s
  })
  if (name) activations.push(name)
}
const slides = pick('.ds-panel-sim')
async function capture(scope) {
  await scope.evaluate(async (el) => {
    await Promise.all([...el.querySelectorAll('img')].map((i) => i.decode()))
  })
  return scope.screenshot({ animations: 'disabled', timeout: 5000 })
}
const press = async (el) => {
  await el.evaluate((b) => b.click())
  await frames()
}
try {
  for (let id = 1; id <= 60; id++) {
    if (process.env.FILTER && !new RegExp(process.env.FILTER).test(id.toString())) continue
    await size(1440, 966)
    await into('study/' + id, '.ds-panel-sim > :not(.ds-placeholder)')
    await page.waitForTimeout(120)
    const title = await pick('.ds-lesson h1').innerText()
    for (const s of await slides.all()) assert((await s.innerText()).trim().length > 0, title)
    assert.equal(await slides.count(), 2)
    const a = await capture(slides.first()),
      b = await capture(slides.last())
    const visualDiff = !a.equals(b)
    if ([6, 11, 15, 16, 21, 22, 25, 27, 33, 36, 41, 43, 47, 51, 54, 58, 60].includes(id))
      await snap('study-' + id + '-scene')
    const before = activations.length
    await mark(slides.first())
    await mark(slides.last())
    await frames()
    await btn('边界情境').click()
    await see(pick('.ds-stress'))
    const sa = await capture(slides.first()),
      sb = await capture(slides.last())
    const stressDiff = !(a.equals(sa) && b.equals(sb))
    await mark(slides.first())
    await mark(slides.last())
    await press(btn('显示批注'))
    assert.equal(await pick('.ds-annotation').count(), 2)
    assert.equal(await pick('.ds-reveal-box').count(), 1)
    assert((await pick('.ds-code code').innerText()).length > 5)
    const terms = pick('.ds-language .ds-tags.tabs button')
    for (const x of await terms.all()) {
      const label = await x.innerText()
      await press(x)
      const content = await pick('.ds-language .ds-quote').innerText()
      assert(content.includes(label), title + ' ' + label)
    }
    const available = await pick('#part-more a[href^="#/practice/"]').count()
    assert(available > 0)
    const links = await pick('#part-implement a,#part-more a').evaluateAll((els) => els.map((e) => e.hash))
    for (const [type, data] of [
      ['audit', audits],
      ['research', systems],
    ]) {
      data.forEach((item, n) => {
        if (item.related.includes(id))
          assert(links.includes('#/lab/' + type + '?item=' + (n + 1)), type + ' ' + id)
      })
    }
    for (const t of tracks)
      if (t.steps.some(([p]) => p === '/study/' + id)) assert(links.includes('#/paths/' + t.id))
    await size(320, 708)
    await press(btn('方案 B'))
    assert((await slides.last().isVisible()) && !(await slides.first().isVisible()))
    await press(btn('方案 A'))
    assert(!(await slides.last().isVisible()) && (await slides.first().isVisible()))
    await fit()
    await press(pick('.ds-reset'))
    assert(!(await state()).course[id].stress)
    results.push({
      id,
      title,
      visualDiff,
      stressDiff,
      activated: activations.slice(before),
      terms: await terms.count(),
      cases: available,
    })
    if (results.length % 10 === 0) console.log('Reviewed', results.length, 'visual cases')
  }
  assertClean()
  const termCount = results.reduce((n, x) => n + x.terms, 0)
  const repeat = results.filter((r) => !r.visualDiff || !r.stressDiff)
  console.log({ cases: results.length, termCount, interactiveClicks: activations.length, inspect: repeat })
  assert.deepEqual(repeat, [])
  if (!process.env.FILTER) {
    assert.equal(termCount, 150)
    assert.equal(results.length, 60)
  }
} catch (err) {
  await fail(err, 'failed-catalog')
} finally {
  writeFileSync(join(out, 'catalog.json'), JSON.stringify(results, null, 2))
  await browser.close()
}

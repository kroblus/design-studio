import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { session } from './tools.mjs'
const { page, browser, pick, into, btn, state, fit, frames, assertClean, snap, fail, out } = await session()
const briefs = [],
  projects = []
for (const p of ['care', 'reader', 'shop', 'tool', 'desk', 'social']) {
  const library = await import('../src/academy/cases/' + p + '.ts')
  briefs.push(...library[p + 'Briefs'])
  projects.push(...library[p + 'Projects'])
}
const findings = []
let complete = 0,
  views = 0,
  widthChecks = 0
const set = async (w, font) => {
  await page.setViewportSize({ width: w, height: w < 720 ? 770 : 980 })
  await page.evaluate((f) => (document.documentElement.style.fontSize = f + '%'), font)
  await frames()
  await fit()
}
const assess = async (id, scope) => {
  const result = await page.evaluate(
    ({ id, scope }) => {
      const off = []
      const elements = [...document.querySelectorAll(scope + ' *')]
      for (const el of elements) {
        if (!el.clientWidth || !(el instanceof HTMLElement) || el.matches('input,textarea,select')) continue
        const rect = el.getBoundingClientRect()
        if (
          (rect.right > innerWidth + 1 || rect.left < -1 || el.scrollWidth > el.clientWidth + 2) &&
          el.offsetHeight
        )
          off.push([
            el.className,
            Math.round(rect.left),
            Math.round(rect.right),
            el.scrollWidth - el.clientWidth,
            el.innerText?.slice(0, 50),
          ])
      }
      return { id, w: innerWidth, scale: document.documentElement.style.fontSize, off: off.slice(-12) }
    },
    { id, scope }
  )
  if (result.off.length) findings.push(result)
  widthChecks++
}
const field = async (k, s) => pick('#tr-' + k).fill(s)
const clickStep = async (label) => {
  await pick('.tr-assignment .tr-control button.primary')
    .filter({ hasText: label })
    .evaluate((b) => b.click())
  await frames()
}
try {
  for (const task of [...briefs, ...projects]) {
    if (process.env.FILTER && !new RegExp(process.env.FILTER).test(task.id)) continue
    const proj = !!task.inspect
    await set(1440, 100)
    await into('practice/' + task.id, '.tr-assignment #tr-evidence')
    assert.equal(await pick('.rx-study').count(), 0)
    if (proj) {
      await field('goal', task.task)
      for (const [i, id] of task.inspect.entries()) {
        await pick('.tr-stage .tr-tabs button').nth(i).click()
        await pick('.tr-stage .ds-prior summary').click()
        const prior = await pick('.tr-stage .ds-prior').innerText()
        if (!process.env.FILTER) assert(prior.includes(briefs.find((t) => t.id === id).evidence[0]), id)
      }
    }
    await field('evidence', proj ? task.constraints[0] : task.evidence[0])
    await field('hypothesis', proj ? task.constraints[1] : task.hypothesis)
    await clickStep('对照参考并继续')
    if (proj) {
      for (const [i, k] of ['proposal', 'rollout', 'action'].entries()) await field(k, task.handoff[i])
    } else {
      assert((await pick('.tr-evidence').first().innerText()).includes(task.evidence[0]))
      await btn('对照两种改稿').click()
      await pick('dialog .tr-duel-pair').waitFor()
      const screens = pick('dialog .rx-study')
      assert.equal(await screens.count(), 2)
      for (const i of [0, 1]) {
        assert((await screens.nth(i).innerText()).length > 10, task.id + ' screen ' + i)
        assert((await pick('dialog .tr-duel-pair section>p').nth(i).innerText()).includes(task.proposals[i]))
      }
      await assess(task.id, 'dialog .tr-duel')
      if (['care-1', 'care-4', 'care-5', 'desk-2', 'reader-2', 'shop-1'].includes(task.id))
        await snap('paired-' + task.id)
      await set(390, 100)
      await pick('dialog .tr-duel-swap button').last().click()
      assert.equal(await screens.nth(1).isVisible(), true)
      await assess(task.id + '-B', 'dialog .tr-duel')
      await set(320, 200)
      await assess(task.id + '-B', 'dialog .tr-duel')
      await pick('dialog .tr-duel-swap button').first().click()
      assert.equal(await screens.nth(0).isVisible(), true)
      await assess(task.id + '-A', 'dialog .tr-duel')
      await set(390, 100)
      await assess(task.id + '-A', 'dialog .tr-duel')
      await page.keyboard.press('Escape')
      await set(1440, 100)
      assert.equal((await state()).tasks[task.id].selected, undefined)
      for (const i of [0, 1]) {
        await pick('.tr-choices button').nth(i).click()
        assert.equal(
          await pick('.tr-stage .rx-study').getAttribute('aria-label'),
          '初版改稿 ' + (i ? 'B' : 'A')
        )
        await assess(task.id + '-' + i, '.tr-plate-in')
        views++
      }
      await pick('.tr-stage .tr-view-change button').first().click()
      assert.equal(await pick('.tr-stage .rx-study').count(), 0)
      assert.equal((await state()).tasks[task.id].selected, 1)
      await field('reason', task.proposals[1])
      await field('keep', task.constraints[0])
    }
    await clickStep('带入新约束')
    assert((await pick('.tr-assignment .ds-prompt').innerText()).includes(task.surprise || task.conflict))
    await field('revised', task.response || task.sample)
    await field('risk', task.surprise || task.conflict)
    await clickStep('制定验收方法')
    for (const [i, k] of ['measure', 'judge', 'research'].entries())
      await field(k, (task.verify || task.acceptance)[i])
    await clickStep('提交并复盘')
    await pick('.tr-done').waitFor()
    assert.equal((await state()).tasks[task.id].history.length, 1)
    await pick('.tr-assignment details.ds-prior')
      .filter({ hasText: '预览发给 Codex 的需求' })
      .locator('summary')
      .click()
    const md = await pick('.tr-assignment .tr-export-text').first().innerText()
    assert(
      md.includes(task.role || task.task) &&
        md.includes(task.sample || task.response) &&
        !md.includes('undefined') &&
        !md.includes('待补充'),
      task.id
    )
    await set(320, 150)
    await assess(task.id + '-report', '.tr-assignment')
    complete++
    if (complete % 5 === 0)
      console.log('Completed', complete, 'Revisions', views, 'findings', findings.length)
  }
  assertClean()
  console.log({ complete, views, widthChecks, findings: findings.length })
  if (findings.length) process.exitCode = 1
} catch (err) {
  await fail(err, 'failed-projects')
} finally {
  writeFileSync(
    join(out, 'projects.json'),
    JSON.stringify({ complete, views, widthChecks, findings }, null, 2)
  )
  await browser.close()
}

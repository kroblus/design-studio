import { tracks, linkFor, activeTrack } from '../src/academy/tracks.ts'
import { session } from './tools.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const { page, browser, pick, btn, link, into, state, fit, frames, assertClean, snap, fail, size } =
  await session({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
const first = '只保留同房型月费的直接比较。单位和所有附加条件跟随金额，其他周期单列。'
const test = async (n) => {
  await page.waitForSelector('.pt-tool')
  const url = new URL(page.url()).hash.slice(1)
  const [r, p] = url.split('?')
  const node = activeTrack(r, p)
  assert(node, url)
  assert.equal(node.at, n)
  const question = node.track.steps[n][2]
  await page.waitForFunction((q) => document.querySelector('.pt-ribbon > div>p')?.innerText === q, question)
  assert.equal(await pick('.pt-ribbon > div>p').first().innerText(), question)
  await fit()
}
try {
  await into()
  await btn('打开课程目录').tap()
  await link('项目路线').tap()
  await pick('.pt-picker select').selectOption('price')
  await pick('.pt-detail h2').filter({ hasText: '比较养老机构' }).waitFor()
  assert.equal(await pick('.pt-route li').count(), 8)
  await pick('.pt-advance .primary').tap()
  await test(0)
  await btn('写路线笔记').first().tap()
  await pick('dialog textarea').fill(first)
  await pick('dialog .pt-note .primary').tap()
  await test(1)
  await btn('写路线笔记').first().tap()
  await pick('dialog .pt-copy summary').first().tap()
  assert.equal(await pick('dialog .pt-copy p').first().innerText(), first)
  await pick('dialog textarea').fill('不同位数的金额沿小数点对齐。')
  await page.keyboard.press('Escape')
  await page.reload()
  await pick('.pt-tool').first().waitFor()
  assert.equal((await state()).labs['trail-price-0'].draft, first)
  assert(!(await state()).course['4'].passed)
  await pick('.pt-tool a').first().tap()
  await btn('导出决策记录').waitFor()
  const [md] = await Promise.all([page.waitForEvent('download'), btn('导出决策记录').tap()])
  assert(readFileSync(await md.path(), 'utf8').includes(first))
  await size(1440, 966)
  await snap('paths')
  await into('mine?tab=storage', '.nb-storage')
  const [json] = await Promise.all([page.waitForEvent('download'), btn('导出学习档案').click()])
  const archive = readFileSync(await json.path(), 'utf8')
  await page.evaluate(() => localStorage.removeItem('studio.study.3'))
  await page.reload()
  await pick('input[aria-label="学习档案 JSON"]').setInputFiles({
    name: '档案.json',
    mimeType: 'application/json',
    buffer: Buffer.from(archive),
  })
  await btn('确认合并').click()
  await page.waitForFunction(() =>
    document.querySelector('.nb-storage .ds-info')?.innerText.includes('已合并')
  )
  assert.equal((await state()).labs['trail-price-0'].draft, first)
  await into('paths', '.pt-detail')
  assert.match(await pick('.pt-detail h2').innerText(), /机构/)
  for (const t of tracks) {
    await into('paths/' + t.id, '.pt-route')
    await pick('.pt-detail h2').filter({ hasText: t.title }).waitFor()
    const actual = await pick('.pt-route li>a').evaluateAll((x) => x.map((a) => a.hash.slice(1)))
    for (const [n, s] of t.steps.entries()) {
      assert.equal(actual[n], linkFor(t, n))
      await into(actual[n].slice(1))
      await test(n)
      assert.equal(
        await pick('.pt-tool').first().locator('a').last().getAttribute('href'),
        '#' + (n === 7 ? '/paths/' + t.id : linkFor(t, n + 1))
      )
    }
  }
  assertClean()
  console.log(
    'PASS 8 tracks, 64 direction links, phone chooser, carryover, export, study backup restored, no phantom completions'
  )
} catch (err) {
  await fail(err, 'failed-paths')
} finally {
  await browser.close()
}

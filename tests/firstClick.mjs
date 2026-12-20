import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  stats,
  within,
  rate,
  rectangle,
  archive,
  printTrials,
  newRound,
} from '../src/academy/trialRecords.ts'
import { session } from './tools.mjs'

const area = rectangle({ x: 50, y: 90 }, { x: 10, y: 30 })
assert(within([area], { x: 10, y: 90 }))
assert(!within([area], { x: 50.01, y: 44 }))
const model = newRound()
model.question = '实际任务'
model.original.areas.push(area)
model.original.trials = [{ x: 20, y: 40 }, null, { x: 80, y: 90 }, { x: 50, y: 85 }, null].map(
  (point, i) => ({ point, milliseconds: [1200, 2000, 1700, 1500, 500][i], invited: i === 4 })
)
assert.deepEqual(stats(model.original, false), { clicks: 3, noClick: 1, total: 4, hit: 2, median: '1.5 秒' })
assert.deepEqual(stats(model.original, true), { clicks: 0, noClick: 1, total: 1, hit: 0, median: '无点击' })
assert.match(rate(2, 3), /66.7%/)
assert(!rate(0, 0).includes('0%'))
assert(!printTrials(archive(model)))
assert(printTrials(archive(model), true).includes(model.question))
assert.deepEqual(archive(model, true).original, model.original)

const { page, browser, btn, into, pick, link, frames, size, fit, snap, read, fill, assertClean, fail } =
  await session({ hasTouch: true, isMobile: true })
const dialog = pick('.fc-dialog')
const choose = async (x, y) => {
  const surface = dialog.locator('.fc-surface')
  const pos = await surface.boundingBox()
  await surface.tap({ position: { x: pos.width * x, y: pos.height * y } })
}
const version = (i) => dialog.getByRole('group', { name: '设置测试版本' }).locator('button').nth(i)
async function validateWidth(w, scale = 100) {
  await size(w, w < 420 ? 720 : 970)
  await page.evaluate((z) => (document.documentElement.style.fontSize = z + '%'), scale)
  await frames()
  await fit()
  const bad = await dialog.evaluate((root) =>
    [root, ...root.querySelectorAll('*')]
      .filter(
        (e) =>
          e instanceof HTMLElement &&
          e.clientWidth > 0 &&
          !e.matches('input,textarea,.sr-only,.fc-image') &&
          e.scrollWidth - e.clientWidth > 2
      )
      .map((e) => [e.className, e.scrollWidth - e.clientWidth, e.outerHTML.slice(0, 56)])
  )
  assert.deepEqual(bad, [])
}
const open = async () => {
  await btn('首点测试').tap()
  await dialog.locator('.fc-tools').waitFor()
  await dialog.locator('.fc-image img').evaluate((e) => e.decode())
  await frames()
}
const task = '你准备周六陪家人到这家机构实地看看。你会先点哪里？'
const trial = async (kind, x, y, invited = false) => {
  await btn('进入准备页').tap()
  assert.equal(await dialog.locator('.fc-rect').count(), 0)
  assert(!(await dialog.innerText()).includes('有效区域'))
  await btn(invited ? '同意并开始' : '开始演练').tap()
  const target = dialog.locator('.fc-surface')
  await target.waitFor()
  assert.equal(await dialog.locator('.fc-rect,.fc-dot').count(), 0)
  assert((await dialog.innerText()).includes(task))
  if (kind === 'click') await choose(x, y)
  if (kind === 'key') {
    await target.press('Shift+ArrowLeft')
    await target.press('Enter')
  }
  if (kind === 'giveup') await btn('没找到，结束本次').tap()
  await btn('主持人查看记录').tap()
  await dialog.locator('.fc-stat').first().waitFor()
}
try {
  await into('study/1', '.fn-cta')
  const plate = pick('.ds-panel-sim')
  const target = await plate.first().evaluate((el) => {
    const frame = el.getBoundingClientRect()
    const b = el.querySelector('.fn-cta button').getBoundingClientRect()
    return [
      (b.left - frame.left) / frame.width,
      (b.top - frame.top) / frame.height,
      (b.right - frame.left) / frame.width,
      (b.bottom - frame.top) / frame.height,
    ]
  })
  const a = await plate.first().screenshot(),
    b = await plate.last().screenshot()
  const [x0, y0, x1, y1] = target
  const mark = async () => {
    await choose(x0, y0)
    await choose(x1, y1)
    await dialog.locator('.fc-rect').waitFor()
  }
  await into('review', '.rv-start')
  await pick('.rv-drop input').setInputFiles({ name: '参观页面.png', mimeType: 'image/png', buffer: a })
  await open()
  assert(await btn('进入准备页').isDisabled())
  await dialog.locator('textarea').fill(task)
  await dialog.locator('.fc-surface').press('Enter')
  await dialog.locator('.fc-surface').press('Enter')
  await dialog.locator('[role=alert]').waitFor()
  await btn('取消选点').tap()
  await mark()
  await snap('first-click-plan')
  await validateWidth(320, 200)
  await validateWidth(390)
  await trial('click', (x1 + x0) / 2, (y1 + y0) / 2)
  assert.match(await dialog.locator('.fc-stat').innerText(), /1 \/ 1/)
  await btn('再测一次').tap()
  assert((await dialog.locator('textarea').getAttribute('readonly')) !== null)
  await trial('giveup')
  assert.match(await dialog.locator('.fc-stat').innerText(), /1 \/ 2/)
  assert.match(await dialog.locator('.fc-stat').innerText(), /1 \/ 1/)
  await btn('再测一次').tap()
  await btn('受邀测试').tap()
  await trial('key', null, null, true)
  assert.equal(await dialog.locator('.fc-stat').count(), 2)
  assert.match(await dialog.locator('.fc-list').innerText(), /键盘/)
  await validateWidth(320, 200)
  await validateWidth(1440)
  await btn('撤销本版最后一次').click()
  await btn('确认撤销').click()
  await dialog.locator('.fc-stat').waitFor()
  assert.equal(await dialog.locator('.fc-stat').count(), 1)
  await page.reload()
  await open()
  assert.equal(await dialog.locator('textarea').inputValue(), task)
  await dialog.locator('.fc-first .ds-segment button').nth(1).click()
  assert.equal(await dialog.locator('.fc-list li').count(), 2)
  await btn('关闭').click()
  await fill('users', '初次预约的家属')
  await fill('task', '申请参观')
  await fill('keep', '保留价格信息')
  await btn('开始标注').click()
  await fill('location', '下方操作栏')
  await fill('evidence', '价格为橙色，预约为描边按钮。')
  await pick('#rv-terms').selectOption('视觉层级')
  await fill('aim', '找到参观入口')
  await fill('change', '仅增强描边按钮的填充色，降低价格色彩对比。')
  await fill('tests', '观察入口是否可见')
  await btn('生成需求').click()
  assert(!(await pick('.rv-output').inputValue()).includes(task))
  await btn('含复核记录').click()
  assert((await pick('.rv-output').inputValue()).includes(task))
  await pick('input[aria-label=修改后截图文件]').setInputFiles({
    name: '新版.png',
    mimeType: 'image/png',
    buffer: b,
  })
  await btn('替换修改后截图').waitFor()
  await open()
  await version(1).click()
  await frames()
  await mark()
  await trial('click', (x1 + x0) / 2, (y1 + y0) / 2)
  assert.equal(await dialog.locator('.fc-stat').count(), 2)
  await snap('first-click-results')
  await btn('复制测试记录').click()
  const copied = await read()
  assert(copied.includes('### 修改后') && copied.includes('### 修改前') && copied.includes(task))
  const [download] = await Promise.all([page.waitForEvent('download'), btn('导出首点记录').click()])
  assert.equal(readFileSync(await download.path(), 'utf8'), copied)
  await btn('关闭').click()
  await btn('移除新版').click()
  await btn('确认移除').click()
  await btn('导入修改后截图').waitFor()
  await open()
  await dialog.locator('.fc-first .ds-segment button').nth(1).click()
  assert.equal(await dialog.locator('.fc-stat').count(), 1)
  assert.match(await dialog.locator('.ds-prior').innerText(), /已归档/)
  await btn('另开一轮').click()
  await btn('归档并新建').click()
  assert.equal(await dialog.locator('textarea').inputValue(), '')
  await dialog.locator('.fc-first .ds-segment button').nth(1).click()
  await dialog.locator('.ds-prior summary').click()
  assert.equal(await dialog.locator('.fc-text').count(), 2)
  await btn('关闭').click()
  await open()
  await dialog.getByRole('link').click()
  await pick('.ds-lesson h1').waitFor()
  assert(page.url().includes('/study/54'))
  await link('返回项目评审').click()
  await pick('.rv-output').waitFor()
  assertClean()
  console.log(
    'PASS anonymous local first click, keyboard and touch, area selection, refused and missed clicks, separation, denominators, revision archive, report, export, 320 at 200%, persistence and related lesson'
  )
} catch (e) {
  await fail(e, 'failed-first-click')
} finally {
  await browser.close()
}

import assert from 'node:assert/strict'
import { session } from './tools.mjs'
const { browser, page, pick, btn, text, link, into, snap, size, frames, fit, assertClean, fail, state } =
  await session()
const option = (group, value) =>
  page.getByRole('group', { name: group, exact: true }).getByRole('button', { name: value, exact: true })
const courseCard = pick('.lc-card').first()
const saved = async (n) => (await state()).labs[n]
try {
  await into('lab', '.lb-grid')
  assert.equal(await pick('.lb-row').count(), 18)
  await btn('课内对照 · 60').click()
  assert.equal(await pick('.lb-row').count(), 60)
  await pick('[aria-label="筛选课程模块"]').selectOption('4')
  assert.equal(await pick('.lb-row').count(), 5)
  await pick('.lb-row').first().click()
  await pick('.ds-panel-sim').first().waitFor()
  assert.match(page.url(), /study\/21/)
  await into('lab/list', '.lc-card')
  await snap('lab-desktop')
  assert.equal(await pick('.lc-card').count(), 10)
  await btn('存为基准').click()
  await btn('紧凑核对').click()
  assert.equal(await pick('.lc-thumb').count(), 0)
  await btn('基准 A').click()
  assert.equal(await pick('.lc-thumb').count(), 10)
  await btn('当前 B').click()
  await option('现在由谁使用', '顾问查床位').click()
  await btn('字段与重点').click()
  await btn('上移数据来源').click()
  await page.getByRole('checkbox', { name: '基础费用' }).check()
  assert((await saved('list')).order.startsWith('fe'))
  await option('主要操作', '查看详情').click()
  await courseCard.locator('.lc-primary').click()
  await pick('dialog .lc-details').waitFor()
  await btn('关闭').click()
  await pick('.lc-secondary').first().click()
  await pick('.lc-secondary').nth(1).click()
  await btn('并排核对').click()
  assert.equal(await pick('dialog .lc-details').count(), 2)
  await btn('关闭').click()
  await btn('清空').click()
  await btn('压力测试').click()
  await btn('全部叠加').click()
  await btn('320 px').click()
  await btn('200%').click()
  await frames()
  assert.match(await courseCard.innerText(), /费用待核实/)
  assert.match(await courseCard.innerText(), /暂无床位/)
  assert.equal(await pick('.lc-screen').evaluate((e) => e.offsetWidth), 320)
  assert.equal(await pick('.lc-screen').evaluate((e) => e.scrollWidth <= e.clientWidth + 1), true)
  await page.reload()
  await pick('.lc-card').first().waitFor()
  assert.match(await courseCard.innerText(), /费用待核实/)
  await btn('实现与验收').click()
  assert.match(await pick('.ds-code').innerText(), /WXSS/)
  await pick('.lb-reflect textarea').first().fill('顾问来电时要看清余位，在同一区域给出更新时间。')
  await pick('.lb-reflect textarea').last().fill('测试空值、离线和长名称，找顾问确认未报和满床有无混淆。')
  await btn('存为实验版本').click()
  await pick('.lb-reflect .ds-prior').waitFor()
  assert.equal((await saved('list')).history.length, 1)
  await size(320, 725)
  await btn('压力测试').click()
  await btn('430 px').click()
  await frames()
  await fit()
  await btn('还原初始参数').click()
  await btn('固定预览').click()
  await pick('.lb-visual.pinned').waitFor()
  await btn('取消固定预览').click()
  console.log(
    'PASS list, 10 mock providers, role, presaved layout, visibility, order, compare, data stress, controls, code and version'
  )
  await size(1440, 965)
  await into('lab/mood', '.md-window')
  await btn('并排看').click()
  assert.equal(await pick('dialog .md-profile').count(), 2)
  await snap('lab-compare')
  await btn('关闭').click()
  await btn('模拟收藏机构').click()
  await btn('申请参观').click()
  await btn('周日下午').click()
  await btn('模拟提交申请').click()
  await text('周日下午 · 意向时段').waitFor()
  await btn('重新体验').click()
  const skins = page.getByRole('group', { name: '用在 B 的表达' }).locator('button')
  const images = new Set()
  for (let i = 0; i < 7; i++) {
    await skins.nth(i).click()
    images.add(await pick('.md-window img').getAttribute('src'))
    await fit()
  }
  assert(images.size >= 5)
  await btn('隔离变量').click()
  await btn('照片').click()
  const title = () => pick('.md-profile .md-name b').evaluate((e) => getComputedStyle(e).color)
  const b = await title()
  await btn('方案 A').click()
  assert.equal(b, await title())
  await btn('配色').click()
  assert.notEqual(await title(), b)
  await btn('费用缺失').click()
  assert.match(await pick('.md-window').innerText(), /待核实/)
  await btn('盲看记录').click()
  await btn('抽取一版并隐藏名称').click()
  await pick('.md-lab textarea').fill('低对比底与密集文字让我先想核对。')
  await btn('揭晓并对照解读').click()
  await pick('.lb-explain').waitFor()
  await btn('写成需求').click()
  await pick('.lb-reflect textarea').first().fill('保持时间和申请状态不同。')
  await pick('.lb-reflect textarea').last().fill('请家属复述到访条件。')
  await btn('存为实验版本').click()
  await page.reload()
  await btn('写成需求').click()
  await pick('.lb-reflect .ds-prior').waitFor()
  console.log(
    'PASS seven art directions, isolating photo and color, missing data, blind observation, local trial, transfer'
  )
  for (let n = 1; n <= 10; n++) {
    await into('lab/research?item=' + n, '.sy-play')
    await page.waitForFunction(
      (i) => document.querySelectorAll('.cb-index a')[i].ariaCurrent === 'page',
      n - 1
    )
    const host = pick('.sy-play')
    if (n === 1) await host.getByText('200%').click()
    if (n === 2) {
      await host.locator('input').check()
      assert.match(await host.innerText(), /未达到/)
    }
    if (n === 3) {
      await host.locator('input').first().check()
      await btn('预览批量转派').click()
      assert.match(await host.innerText(), /拟转派/)
      await btn('取消').click()
    }
    if (n === 4) {
      await btn('按业务区分').click()
      await btn('核对原始字段').click()
      await host.locator('.ds-code').waitFor()
    }
    if (n === 5) {
      await btn('青绿品牌').click()
      await host.locator('input').check()
    }
    if (n === 6) {
      await host.locator('input').check()
      await btn('按语义分开').click()
      assert.match(await host.innerText(), /--selected-bg/)
    }
    if (n === 7) {
      await btn('模拟提交').click()
      await pick('.sy-errors').waitFor()
      await page.waitForFunction(() => document.activeElement.matches('.sy-errors'))
      await btn('请填写联系人称呼').click()
      assert(
        await host
          .locator('input')
          .first()
          .evaluate((e) => e === document.activeElement)
      )
      await host.locator('input').first().fill('测试用户')
      await host.locator('input').last().fill('下午')
      await btn('模拟提交').click()
      await text('两项都已填写。演示结束，没有发送数据。').waitFor()
    }
    if (n === 8) {
      await host.locator('input').check()
      await btn('按阶段').click()
    }
    if (n === 9) await btn('全量同步失败').click()
    if (n === 10) {
      await host.locator('input').nth(2).check()
      assert.match(await host.innerText(), /unknown/)
      await btn('恢复未答').click()
    }
    await pick('.cb-worksheet>summary').click()
    await pick('.lb-hint summary').click()
    assert.equal(await pick('.ds-verify>div').count(), 3)
    await fit()
  }
  console.log(
    'PASS 10 system studies: variant interactions, conflict and acceptance coverage including keyboard focus'
  )
  for (let n = 1; n <= 12; n++) {
    await into('lab/audit?item=' + n, '.au-article')
    await page.waitForFunction(
      (i) => document.querySelectorAll('.cb-index a')[i].ariaCurrent === 'page',
      n - 1
    )
    const original = await pick('.au-snapshot').innerHTML()
    await pick('.au-edge input').check()
    const wrong = await pick('.au-snapshot').innerHTML()
    assert.notEqual(original, wrong, 'test condition ' + n)
    await btn('修订举例').click()
    assert.notEqual(wrong, await pick('.au-snapshot').innerHTML(), 'improved ' + n)
    await btn('对照评审思路').click()
    await pick('.au-guidance').waitFor()
    if (n === 4) await snap('engineering')
    await pick('.cb-worksheet>summary').click()
    await pick('.lb-hint summary').click()
    assert.equal(await pick('.ds-verify>div').count(), 3)
    await fit()
  }
  console.log(
    'PASS 12 AI review samples, boundary cases, code changes, counterarguments and three-part criteria'
  )
  assertClean()
} catch (err) {
  await fail(err, 'failed-labs')
} finally {
  await browser.close()
}

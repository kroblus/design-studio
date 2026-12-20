import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { session } from './tools.mjs'
const {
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
} = await session()
try {
  for (let i = 0; i < 18; i++) {
    await into('lesson/' + i)
    await btn('选择方案 A').click()
    await btn('选择方案 B').click()
    await pick('.reveal').waitFor()
    await btn('动手实验').last().click()
    const controls = pick('.t-control')
    assert(await controls.count())
    for (const control of await controls.all()) {
      const range = control.locator('input')
      if (await range.count()) {
        await range.press('Home')
        await range.press('End')
      } else {
        await control.locator('button').last().click()
        await control.locator('button').first().click()
      }
    }
    await btn('还原 B').click()
    await pick('.implementation summary').click()
    await pick('.implementation code').waitFor()
    await fit()
    await pick('.implementation summary').click()
    if (i === 4) {
      await pick('input[type=range]').press('Home')
      assert.match(await pick('.t-feedback').innerText(), /21.00/)
    }
    if (i === 10) {
      await btn('按需展开').click()
      await btn('服务偏好（选填）').click()
      await text('饮食偏好（选填）').waitFor()
    }
    if (i === 13) {
      await btn('13').click()
      await text('选中 5 月 13 日').waitFor()
    }
    await btn('练习表达').click()
    await btn('看看参考写法与验收方法').click()
    await text('用户验证').waitFor()
    await fit()
  }
  console.log('PASS all 18 comparison, manipulation and writing flows')
  await into('lab/style')
  await pick('.st-pair').waitFor()
  await size(1440, 984)
  await snap('legacy-style')
  for (const feeling of await pick('.st-words button').all()) {
    await feeling.click()
    for (const reason of await pick('.st-paths button').all()) {
      await reason.click()
      assert((await pick('.st-why .ds-link').innerText()).includes('研读'))
    }
  }
  await pick('.st-words button').first().click()
  await pick('.st-why .ds-link').click()
  await pick('dialog .ds-quote').first().waitFor()
  await btn('关闭').click()
  await btn('深色沉浸').click()
  await btn('圆角').click()
  await btn('活动信息').click()
  await pick('.st-comment').waitFor()
  await pick('.st-notes textarea').fill('请在日期旁说明开放条件。')
  await page.reload()
  assert.match(await pick('.st-notes textarea').inputValue(), /日期/)
  await btn('对照参考写法').click()
  await pick('.st-answer').waitFor()
  await size(320, 730)
  await pick('.st-switch button').first().click()
  await size(1280, 960)
  console.log('PASS style, filters, variables, recall')
  for (let i = 0; i < 4; i++) {
    await into('practice/' + i)
    await btn('查看反馈').click()
    await pick('.dx-error').waitFor()
    await pick('.dx-zone').nth(1).click()
    await pick('#dx-note').fill('标记只用了不同颜色。')
    await pick('.dx-reasons input').nth(0).check()
    await pick('.dx-reasons input').nth(1).check()
    await btn('查看反馈').click()
    await btn('方案 B').click()
    if (!i) await snap('legacy-practice', true)
    await btn('按方案 B 写需求').click()
    await btn('完成练习').click()
    await pick('.dx-error').waitFor()
    await pick('#dx-text').fill('请保留原操作步骤，为不同状态增加文字提示。检查点击后文字是否同步更新。')
    await btn('完成练习').click()
    await page.reload()
    await pick('.dx-completed').waitFor()
    await fit()
  }
  console.log('PASS 4 diagnoses with validation, multi-select, proposal comparison and restoration')
  await into('lesson/5')
  await pick('.steps button').first().click()
  await pick('.steps button').first().waitFor()
  await size(390, 844)
  await btn('查看 B').click()
  await btn('选择方案 B').click()
  await btn('动手实验').last().click()
  await btn('开启').last().click()
  await fit()
  await size(390, 844)
  await snap('08-mobile-lab', true)
  await size(1366, 940)
  await into('lab/4')
  await pick('input[type=range]').fill('112')
  await snap('10-contrast', true)
  await size(390, 844)
  console.log('PASS narrow viewport A/B')
  await into('lab/measure')
  await btn('开始第一轮').click()
  await pick('.price-table button').filter({ hasText: '4150' }).click()
  await text('还不是最低价，再找找。已误选 1 次。').waitFor()
  await pick('.price-table button').filter({ hasText: '3590' }).click()
  await btn('开始第二轮').click()
  await btn('放弃本轮').click()
  await text('未选择').waitFor()
  await fit()
  await page.reload()
  await text('查看已完成的记录（1 组）').waitFor()
  console.log('PASS behavior measurement and storage')
  assert.deepEqual(errors, [])
  assert.deepEqual(requests, [])
  console.log('PASS no unexpected requests and no browser errors')
} catch (err) {
  console.log({ errors, requests, url: page.url() })
  await page.screenshot({ path: join(out, 'failed.png') })
  throw err
} finally {
  await browser.close()
}

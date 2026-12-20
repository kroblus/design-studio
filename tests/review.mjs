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
} = await session({ deviceScaleFactor: 2 })
try {
  await into('study/6')
  await pick('.ds-panel-sim').first().waitFor()
  const fixture = await pick('.ds-panel-sim').nth(0).screenshot()
  const fixed = await pick('.ds-panel-sim').nth(1).screenshot()
  const newFile = { name: '修改版.png', mimeType: 'image/png', buffer: fixed }
  await into('review')
  const file = pick('.review input[type=file]')
  await file.setInputFiles({ name: 'not-image.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') })
  await pick('.rv-error').waitFor()
  await file.setInputFiles({ name: 'broken.png', mimeType: 'image/png', buffer: Buffer.from('123') })
  assert.match(await pick('.rv-error').innerText(), /损坏/)
  await file.setInputFiles({ name: '评估报告.png', mimeType: 'image/png', buffer: fixture })
  await btn('开始标注').click()
  await pick('[aria-invalid=true]').waitFor()
  await fill('title', '照护评估结果页')
  await fill('task', '看懂照护结论，咨询合适的照护方案。')
  await fill('users', '第一次使用小程序的长者家属')
  await fill('keep', '保留全部评估明细和原有咨询路径。')
  await fill('constraints', '教学模拟，业务数据均为虚构。微信小程序，保留原有事件上报。')
  await btn('开始标注').click()
  await btn('生成需求').click()
  await pick('[aria-invalid=true]').waitFor()
  await btn('放大截图').click()
  await btn('缩小截图').click()
  await btn('全屏查看截图').click()
  await pick('dialog .rv-pin-target').click()
  await btn('关闭').click()
  await pick('.rv-pin-target').click({ position: { x: 110, y: 108 } })
  await fill('location', '评估标题下方的状态与照护建议')
  await fill(
    'evidence',
    '绿色「评估已完成」位于上方且带勾图标。「建议日间照料」排在下一行，字号比完成状态小。'
  )
  await fill('feeling', '先看到评估结束，没留意到建议。')
  await btn('有点乱').click()
  await pick('.rv-suggest .rv-chips button').first().waitFor()
  await page.getByRole('searchbox', { name: '查找设计概念' }).fill('hierarchy')
  await pick('#rv-terms').selectOption('视觉层级')
  await pick('.rv-concept .ds-quote mark').first().waitFor()
  await btn('逐句拆解与互译').click()
  await pick('dialog .ds-quote').first().waitFor()
  await pick('dialog .ds-unit-link').first().click()
  await pick('.ds-lesson h1').waitFor()
  await link('返回项目评审').click()
  await pick('.rv-concept').waitFor()
  await fill('alternative', '先检查用户理解。也可能是「日间照料」的含义不够明确，放大文字无法解决这种困惑。')
  await fill('tradeoff', '原入口保留。加大结论会占用窄屏空间，需要给长建议留足换行高度。')
  await fill('aim', '让家属先读到日间照料的建议，再了解建议的依据。')
  await fill(
    'change',
    '在结果组件中把建议单独设为主标题，字号试用 26px。保留完成状态、问卷依据、参考范围、日期和咨询入口，第一版只调整结论字号。'
  )
  await fill('tests', '请两名未参与改版的同事分别复述首屏主要信息，记录是否仍把完成状态当成结论。')
  await btn('客观测量').click()
  await fill(
    'tests',
    '在 320 CSS px 宽度和文字放大 200% 时分别检查长建议、日期与按钮，无截断、遮挡或页面横向滚动。'
  )
  await btn('用户测试').click()
  await fill(
    'tests',
    '请首次使用的家属分别看两版，交替展示顺序，记录第一眼复述的建议和人数。若能找到建议却解释不清，下一轮改写说明。'
  )
  await page.reload()
  await pick('.rv-pin').waitFor()
  await snap('review-form', true)
  await btn('添加问题').click()
  await fill('location', '咨询入口')
  await fill('evidence', '按钮只有「咨询服务」四个字，周围没有渠道说明。')
  await pick('#rv-terms').selectOption('心智模型')
  await fill('aim', '让家属知道点击后是打开在线对话还是拨号。')
  await fill(
    'change',
    '先核实已有跳转。若进入聊天，写「在线咨询照护方案」。若打开拨号，写「电话咨询」。保持原路径与上报。'
  )
  await fill('tests', '将入口文字和实际跳转逐一对照，确认咨询对象与联系方式相符。')
  await btn('生成需求').click()
  const report = await pick('.rv-output').inputValue()
  for (const s of [
    '照护评估结果页',
    '目标用户',
    '页面任务',
    '必须保留',
    '微信小程序',
    '先检查用户理解',
    '原入口保留',
    '截图定位',
    '视觉层级',
    '心智模型',
    '改进目标',
    '修改建议',
    '客观测量',
    '人工判断',
    '用户测试',
    '## 2. 咨询入口',
  ])
    assert(report.includes(s), s)
  await btn('复制需求').click()
  assert.equal(await read(), report)
  const [attachment] = await Promise.all([page.waitForEvent('download'), btn('导出 Markdown').click()])
  assert.equal(readFileSync(await attachment.path(), 'utf8'), report)
  await attachment.saveAs(join(out, 'sample.md'))
  await pick('.rv-verify input').first().check()
  await page.reload()
  await pick('.rv-output').waitFor()
  assert(await pick('.rv-verify input').first().isChecked())
  const input = pick('input[aria-label="修改后截图文件"]')
  await input.setInputFiles({ name: '坏文件.png', mimeType: 'image/png', buffer: Buffer.from('broken') })
  await pick('.rv-revision .rv-error').waitFor()
  await input.setInputFiles(newFile)
  await btn('确认使用').click()
  await pick('.rv-images.side-by-side img').last().waitFor()
  assert.equal(await pick('.rv-images img').count(), 2)
  assert(!(await pick('.rv-verify input').first().isChecked()))
  await btn('修改前').click()
  assert.equal(await pick('.rv-images img').count(), 1)
  await btn('修改后').click()
  await pick('img[alt="修改后的界面"]').waitFor()
  assert.equal(await pick('.rv-pin').count(), 0)
  await btn('并排对照').click()
  await btn('全屏查看截图').click()
  await btn('放大截图').click()
  await btn('缩小截图').click()
  await btn('暂时隐藏标注').click()
  assert.equal(await pick('.rv-pin').count(), 0)
  await pick('.toast').filter({ hasText: /./ }).waitFor({ state: 'hidden' })
  await snap('review-pair')
  await btn('显示标注').click()
  assert.equal(await pick('.rv-pin').count(), 1)
  await btn('关闭').click()
  await fill('verify-0', '对照后建议已经更大，咨询文案尚未调整，真机操作仍需核对。')
  await btn('含复核记录').click()
  const feedback = await pick('.rv-output').inputValue()
  assert(feedback.includes('真机操作仍需核对') && feedback.includes('待复核'))
  await btn('复制复核记录').click()
  assert.equal(await read(), feedback)
  await page.reload()
  await pick('.rv-images.side-by-side').waitFor()
  assert.equal(await pick('.rv-output').inputValue(), report)
  assert.match(await pick('#rv-verify-0').inputValue(), /真机/)
  await snap('review-report')
  await btn('备份项目').click()
  assert.match(await pick('.rv-transfer-summary').innerText(), /2 个问题/)
  const [projectDownload] = await Promise.all([page.waitForEvent('download'), btn('下载备份').click()])
  await projectDownload.saveAs(join(out, 'sample.dsreview'))
  await size(320, 700)
  await btn('全屏查看截图').click()
  await btn('修改后').click()
  await btn('关闭').click()
  await btn('全部评审').click()
  await btn('用示例截图练习').click()
  await btn('开始标注').click()
  await pick('.rv-pin-target').click()
  await fit()
  await btn('全部评审').click()
  await pick('.rv-open').last().click()
  assert.equal(await pick('.rv-output').inputValue(), report)
  await btn('移除新版').click()
  await btn('确认移除').click()
  await btn('导入修改后截图').waitFor()
  await page.reload()
  await btn('导入修改后截图').waitFor()
  assert.equal(await pick('.rv-pin').count(), 1)
  await input.setInputFiles(newFile)
  await btn('替换修改后截图').waitFor()
  await btn('全部评审').click()
  await btn('删除评审 照护评估结果页').click()
  await btn('确认删除').click()
  await page.waitForFunction(() => document.querySelectorAll('.rv-open').length === 1)
  await page.reload()
  await pick('.rv-open').first().waitFor()
  assert.equal(await pick('.rv-open').count(), 1)
  const remaining = await page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open('keyval-store')
        req.onsuccess = () => {
          const db = req.result
          const keys = db.transaction('keyval').objectStore('keyval').getAllKeys()
          keys.onsuccess = () => {
            resolve(keys.result)
            db.close()
          }
          keys.onerror = () => reject(keys.error)
        }
        req.onerror = () => reject(req.error)
      })
  )
  assert.equal(remaining.filter((k) => k.startsWith('design-revision:')).length, 0)
  assert.equal(remaining.filter((k) => k.startsWith('design-screenshot:')).length, 1)
  assert.equal(remaining.filter((k) => k.startsWith('design-review:')).length, 1)
  console.log(
    'PASS screenshot lifecycle, invalid files, pin/zoom, concepts, return link, two issues, all acceptance methods, clipboard, Markdown, verification, after revision and deletion'
  )
  assertClean()
} catch (err) {
  await fail(err, 'failed-review')
} finally {
  await browser.close()
}

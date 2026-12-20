import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { session } from './tools.mjs'
import { localFiles } from './fixture.mjs'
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
  read,
  state,
  assertClean,
  fail,
  out,
} = await session()
const lesson = (id) => into('study/' + id, '.ds-panel-sim > :not(.ds-placeholder)')
async function getDownload(button) {
  const [d] = await Promise.all([page.waitForEvent('download'), button.click()])
  return readFileSync(await d.path(), 'utf8')
}
const first = '价格和预约按钮分到不同的强调方式，家属眼下要预约。'
const note = '区分价格的视觉显著性与寻找预约时的选择性注意。'
const requirement = '请保留月费、计费条件和预约入口。列表突出月费，预约改用描边按钮，详情页仍让预约最醒目。'
const tests = '在 320 CSS px 和文字放大后，确认报价、单位与入口完整。请家属决定下一步。'
const t1 = '筛选条件仍在请求中，折叠后看不到其影响。'
try {
  await into()
  assert.equal(await pick('.ds-lesson h1').innerText(), '视觉显著性与注意力')
  await snap('course-desktop')
  await size(390, 844)
  await snap('course-mobile')
  await size()
  await btn('研习指南').first().click()
  await pick('dialog .ds-guide').waitFor()
  await page.keyboard.press('Escape')
  await btn('阅读设置').click()
  await btn('125%').click()
  await btn('紧凑').click()
  await btn('关闭').click()
  assert.equal(
    await pick('.ds-section')
      .first()
      .evaluate((el) => getComputedStyle(el).fontSize),
    '20px'
  )
  await page.reload()
  await pick('.ds-lesson').waitFor()
  assert.equal((await state()).settings.scale, 125)
  assert.equal((await state()).settings.density, 'compact')
  await btn('阅读设置').click()
  await btn('100%').click()
  await btn('标准').click()
  await btn('关闭').click()
  await btn('专注阅读').click()
  assert.equal(await pick('.ds-sidebar').isVisible(), false)
  await page.keyboard.press('Escape')
  await btn('课堂笔记').first().click()
  await pick('dialog textarea').fill(note)
  await btn('关闭').click()
  await pick('.ds-lesson-tools .save-btn').click()
  await btn('模拟收藏机构').first().click()
  assert.equal(await btn('模拟收藏机构').first().getAttribute('aria-pressed'), 'true')
  await btn('预约参观').nth(1).click()
  await pick('.fn-feedback').waitFor()
  await btn('重置').click()
  assert.equal(await pick('.fn-feedback').count(), 0)
  await btn('倾向 B').click()
  await pick('#ds-first').fill(first)
  await btn('查看设计分析').click()
  await pick('.ds-voted').waitFor()
  await btn('边界情境').click()
  assert.match(await pick('.fn-cta').first().innerText(), /7,800/)
  await btn('放大对照').click()
  await btn('显示批注').last().click()
  await pick('dialog .ds-annotation').first().waitFor()
  await btn('关闭').click()
  await page.reload()
  await pick('.ds-stress').waitFor()
  assert.equal(await pick('#ds-first').inputValue(), first)
  assert.equal(await btn('倾向 B').getAttribute('aria-pressed'), 'true')
  assert.equal((await state()).course[1].note, note)
  await btn('常规').click()
  await btn('术语与语境').click()
  await pick('.ds-language').waitFor()
  assert.match(await pick('.ds-language .ds-quote').first().innerText(), /视觉显著性/)
  await pick('.ds-language .ds-tags button').nth(1).click()
  assert.match(await pick('.ds-language .ds-quote').first().innerText(), /选择性注意/)
  await btn('更多产品语境与互译练习').click()
  const dialog = pick('dialog[open]')
  const quotes = dialog.locator('.ds-quote')
  await quotes.last().waitFor()
  await dialog.locator('[aria-label="更多语境"]').waitFor()
  await snap('vocabulary')
  assert.equal(await quotes.count(), 2)
  const para = await quotes.last().innerText()
  await dialog.getByRole('group', { name: '更多语境' }).locator('button').nth(1).click()
  assert.notEqual(await quotes.last().innerText(), para)
  await dialog.locator('.save-btn').click()
  await snap('concept-in-context')
  await btn('表达互译').click()
  await dialog.locator('textarea').fill('人带着不同目标看页面，会先找不同内容。')
  await btn('对照参考').click()
  await text('参考表达').waitFor()
  await btn('日常话写成评审').click()
  await dialog.locator('textarea').fill(note)
  await btn('对照参考').click()
  await btn('笔记').click()
  await dialog.locator('textarea').fill('对照工作台中的异常状态。')
  await btn('关闭').click()
  await btn('工程实现').click()
  await btn('复制代码').click()
  assert.equal(await read(), await pick('.ds-code code').textContent())
  await btn('迁移练习').click()
  await btn('保存练习并完成本课').click()
  await pick('.ds-error').waitFor()
  assert.equal(await pick('#out-evidence').evaluate((el) => document.activeElement === el), true)
  assert.equal(await pick('.ds-starting-point p').innerText(), first)
  await pick('#out-evidence').fill(
    '比价时，橙色价格比灰色价格更容易被我发现。能否选到 4,000 元以内的机构还需验证。'
  )
  assert.equal(await pick('#ds-first').inputValue(), first)
  await btn('保存练习并完成本课').click()
  assert.equal(await pick('#out-draft').evaluate((el) => document.activeElement === el), true)
  await pick('#out-draft').fill(requirement)
  await pick('#out-measure').fill(tests)
  await btn('保存练习并完成本课').click()
  await pick('.ds-self-review').waitFor()
  await pick('.ds-self-review textarea').fill('替换为顾问连续比价时，价格需要更高的权重。')
  await btn('保存本次修订').click()
  assert.equal((await state()).course[1].history.length, 2)
  await btn('复制需求').click()
  assert((await read()).includes(requirement))
  const md = await getDownload(btn('导出 Markdown'))
  assert(md.includes(tests))
  await pick('.ds-next').click()
  await pick('.fn-ticket').first().waitFor()
  await pick('.fn-ticket').nth(3).click()
  assert.match(await pick('.fn-dim').first().innerText(), /满足/)
  await page.reload()
  await pick('.fn-ticket').first().waitFor()
  assert.equal((await state()).last, 2)
  console.log(
    'PASS course entry, preferences, focus, A/B, annotations, saved choice, glossary contexts, notes, two revisions, export, refresh'
  )
  await page.keyboard.press('Control+k')
  for (const [q, href] of [
    ['WeUI', '#/lab/research?item=10'],
    ['首点测试', '#/review'],
    ['AI 改稿', '#/lab/audit'],
    ['机构列表', '#/lab/list'],
  ]) {
    await dialog.locator('input').fill(q)
    await dialog
      .locator('a[href="' + href + '"]')
      .first()
      .waitFor()
  }
  await dialog.locator('input').fill('这个页面太乱了')
  assert((await dialog.locator('.ds-topic a').count()) >= 5)
  await dialog.locator('input').fill('visual hierarchy')
  await dialog.locator('.ds-word').filter({ hasText: '视觉层级' }).first().click()
  await dialog.locator('.ds-quote').first().waitFor()
  await btn('回到搜索结果').click()
  await btn('关闭').click()
  await link('概念索引').click()
  await pick('#ds-query').waitFor()
  assert.equal(await pick('.ds-word').count(), 150)
  await btn('只看收藏').click()
  assert.equal(await pick('.ds-word').count(), 1)
  await btn('已收藏').click()
  await btn('太乱').click()
  await pick('.ds-topic').waitFor()
  await snap('diagnose-by-feeling')
  await pick('#ds-query').fill('完全没有这个名词abc')
  await pick('.ds-empty').waitFor()
  await pick('#ds-query').clear()
  await pick('select[aria-label="按模块查看"]').selectOption('11')
  assert((await pick('.ds-word').count()) >= 10)
  await link('我的学习').click()
  await link('我的收藏').click()
  await pick('.nb-filter').waitFor()
  assert.equal(await pick('.nb-row').count(), 2)
  await link('笔记与作答').click()
  await pick('.nb-row-details').first().waitFor()
  await pick('input[type=search]').fill('选择性注意')
  assert.equal(await pick('.nb-row').count(), 2)
  const notes = await getDownload(btn('导出所列笔记'))
  assert(notes.includes(note))
  await link('能力复盘').click()
  await pick('.nb-rubric input').nth(2).check()
  await pick('.nb-skills textarea').fill('可以主动找出价格和操作之间的关系，还要在其他场景验证。')
  await btn('保存这次复盘').click()
  await page.reload()
  await pick('.nb-skills .ds-prior').waitFor()
  assert(await pick('.nb-rubric input').nth(2).isChecked())
  console.log(
    'PASS search, multiple possible diagnoses, filters, bookmarks, learning notes and evidence-based reflection'
  )

  await into('practice')
  await link('数据工作台', false).click()
  await pick('.tr-content h2').filter({ hasText: '远桥' }).waitFor()
  assert.equal(await pick('.tr-row').count(), 7)
  await link('养老服务', false).click()
  await pick('.tr-content h2').filter({ hasText: '颐邻' }).waitFor()
  await pick('.tr-row').first().locator('a').click()
  await pick('.tr-pinboard').click({ position: { x: 88, y: 86 } })
  await pick('.tr-pinboard').press('ArrowRight')
  assert((await state()).tasks['care-1'].pinX > 0)
  await btn('对照参考并继续').click()
  await pick('.tr-assignment .ds-error').waitFor()
  await pick('#tr-evidence').fill('机构库、精选机构与综合测评同时出现，不知道从照护需求开始的用户应点哪个。')
  await pick('#tr-hypothesis').fill('入口依内部服务分类。回访者也可能已经知道具体名称。')
  await btn('对照参考并继续').click()
  await pick('.tr-choices').waitFor()
  await page.reload()
  await pick('.tr-choices button').nth(1).click()
  await pick('#tr-reason').fill('保留名称搜索，为不确定去哪一家的家属提供按需入口。')
  await pick('#tr-keep').fill('沿用原有搜索参数和机构库，把整理需求入口放在搜索下。')
  await snap('case-feedback')
  await btn('带入新约束').click()
  await pick('#tr-revised').fill('保留顶部直接搜索并兼顾首次到访者的按需入口。')
  await pick('#tr-risk').fill('既有搜索日志未覆盖从未尝试搜索的家庭。')
  await btn('制定验收方法').click()
  await pick('#tr-measure').fill(tests)
  await pick('#tr-judge').fill('入口文案能复述预期结果。')
  await pick('#tr-research').fill('分别给初访和回访家属找日间照料与指定机构任务。')
  await btn('提交并复盘').click()
  await pick('.tr-done').waitFor()
  await pick('.tr-assignment textarea').fill('下次加入无网络的测试。')
  await btn('保存复盘版本').click()
  assert.equal((await state()).tasks['care-1'].history.length, 2)
  assert((await getDownload(btn('导出 Markdown'))).includes('下次加入无网络'))
  await into('practice/care-p1', '.tr-tabs')
  await pick('.tr-stage .ds-prior summary').click()
  assert.match(await pick('.tr-stage .ds-prior').innerText(), /三个|综合测评/)
  await pick('.tr-stage .tr-tabs button').nth(1).click()
  await pick('.tr-stage .tr-tabs button').nth(2).click()
  await pick('#tr-goal').fill('家属与长辈共同确定要继续咨询什么。')
  await pick('#tr-evidence').fill(t1)
  await pick('#tr-hypothesis').fill('不能让服务问卷看上去像疾病诊断。')
  await btn('对照参考并继续').click()
  await pick('#tr-proposal').fill('入口→服务问卷→照护建议→返回修订')
  await pick('#tr-rollout').fill('未选 null，主动未知 unknown，所有其余值按原字段保存。')
  await pick('#tr-action').fill('日间照料可作为咨询方向。请家属复述含义。')
  await btn('带入新约束').click()
  await pick('#tr-revised').fill('缩短引导，但不强制家属填写问卷，保留原直达机构入口。')
  await pick('#tr-risk').fill('若目标过于倾向完成率，关注长辈是否能读懂。')
  await btn('制定验收方法').click()
  await pick('#tr-measure').fill('覆盖首次和续填流程')
  await pick('#tr-judge').fill('服务名称准确')
  await pick('#tr-research').fill('两人复述任务')
  await btn('提交并复盘').click()
  assert((await getDownload(btn('导出 Markdown'))).includes('未选 null'))
  await page.reload()
  await pick('.tr-done').waitFor()
  await btn('重新训练').click()
  await btn('清空草稿重练').click()
  assert.equal(await pick('#tr-goal').inputValue(), '')
  assert.equal((await state()).tasks['care-p1'].history.length, 1)
  await page.reload()
  assert.equal((await state()).tasks['care-p1'].step, 0)
  await pick('.tr-history summary').first().click()
  await pick('.tr-history details summary').click()
  assert.match(await pick('.tr-history p').innerText(), /直达机构入口/)
  console.log(
    'PASS independent diagnosis, pin, branching constraint, revision, verification, linked report, capstone rehearsal and retake'
  )

  await into('mine?tab=storage')
  const raw = await getDownload(btn('导出学习档案'))
  const payload = JSON.parse(raw)
  assert.equal(payload.format, 'design-studio/study/v3')
  assert.equal(payload.tasks['care-1'].step, 4)
  assert(!raw.includes('image/png'))
  const file = pick('input[aria-label="学习档案 JSON"]')
  await file.setInputFiles({ name: 'broken.json', mimeType: 'application/json', buffer: Buffer.from('{') })
  await pick('.nb-storage .ds-info').waitFor()
  assert.match(await pick('.nb-storage .ds-info').innerText(), /无法导入/)
  payload.course[1].note = '另一台设备的新观察'
  await file.setInputFiles({
    name: 'test.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(payload)),
  })
  await btn('取消').click()
  assert.equal((await state()).course[1].note, note)
  for (let i = 0; i < 2; i++) {
    await file.setInputFiles({
      name: 'test.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(payload)),
    })
    await btn('确认合并').click()
    await text('已合并到本机。可以在学习记录中查看。').waitFor()
  }
  assert.equal((await state()).course[1].note, note + '\n\n另一份记录\n另一台设备的新观察')
  assert.equal((await state()).course[1].history.length, 2)
  const tab = await context.newPage()
  await localFiles(tab)
  await tab.goto(base)
  await tab.waitForSelector('main h1')
  assert.equal(await tab.locator('main h1').innerText(), '视觉搜索与前注意特征')
  await tab.close()
  console.log('PASS local backup export, invalid input, confirmation, repeat merge, second tab restoration')
  assertClean()
} catch (err) {
  await fail(err, 'failed-browser')
} finally {
  await browser.close()
}

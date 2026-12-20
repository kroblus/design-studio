import assert from 'node:assert/strict'
import { session } from './tools.mjs'
const {
  page,
  browser,
  base,
  pick,
  btn,
  link,
  text,
  fit,
  snap,
  size,
  fill,
  frames,
  assertClean,
  fail,
  state,
  into,
} = await session({
  viewport: { width: 320, height: 712 },
  hasTouch: true,
  isMobile: true,
  deviceScaleFactor: 2,
})
const b = (name) => btn(name).last()
const go = async (path) => {
  await page.goto(base + '#/' + path)
  await frames()
  await page.waitForSelector('main h1')
  await fit()
}
async function zoom(scale) {
  await page.evaluate((v) => (document.documentElement.style.fontSize = v + '%'), scale)
  await frames()
  await fit()
  const result = await page.evaluate(() =>
    [
      ...document.querySelectorAll(
        'dialog[open],dialog[open] .ds-dbody, .ds-canvas, .rv-preview, .rv-panel, .ds-shell, .ds-dhead'
      ),
    ]
      .filter((n) => n.clientWidth > 0 && n.scrollWidth > n.clientWidth + 2)
      .map((n) => n.className)
  )
  assert.deepEqual(result, [], 'panel overflow at scale ' + scale + ' on ' + page.url() + ' ' + result)
}
try {
  await into()
  await b('打开课程目录').tap()
  await pick('dialog .ds-ch-head').nth(9).tap()
  await pick('dialog .ds-ch-list a[href="#/study/47"]').tap()
  await pick('.ds-panel-sim > :not(.ds-placeholder)').first().waitFor()
  await b('边界情境').tap()
  await b('方案 B').tap()
  await zoom(200)
  await zoom(100)
  await b('放大对照').tap()
  await pick('dialog .ds-state-switch button').first().tap()
  await zoom(150)
  await zoom(100)
  await b('关闭').tap()
  await b('术语与语境').tap()
  await pick('.ds-language .ds-tags button').last().tap()
  await b('更多产品语境与互译练习').tap()
  await zoom(200)
  await zoom(100)
  await b('笔记').tap()
  await pick('dialog textarea').fill('在手机上对照费用与单位。')
  await b('关闭').tap()
  await b('课堂笔记').tap()
  await pick('dialog textarea').fill('对比两栏和多行。')
  await b('关闭').tap()
  await page.reload()
  await pick('.ds-lesson').waitFor()
  assert.equal((await state()).course['47'].note, '对比两栏和多行。')
  await link('项目评审').tap()
  await b('用示例截图练习').tap()
  await b('开始标注').waitFor()
  await zoom(200)
  await zoom(100)
  await b('开始标注').tap()
  await b('全屏查看截图').tap()
  await b('放大截图').tap()
  await pick('dialog .rv-pin-target').tap()
  await pick('dialog .rv-pin').waitFor()
  await b('关闭').tap()
  await fit()
  await fill('location', '底部按钮')
  await fill('evidence', '协助结论和一般信息使用相近字号。')
  await b('自己填写').tap()
  await page.getByLabel('自定义术语').fill('按钮优先级')
  await b('添加术语').tap()
  await fill('aim', '区分主操作及次操作。')
  await fill('change', '区分预约与其余两个动作，保留全部入口。')
  await fill('tests', '把截图缩小，观察是否能定位到预约按钮。')
  await zoom(200)
  await zoom(100)
  await b('生成需求').tap()
  assert.match(await pick('.rv-output').inputValue(), /按钮优先级/)
  await zoom(200)
  await zoom(100)
  await b('全部评审').tap()
  await b('删除评审 照护需求评估结果页').tap()
  await b('确认删除').tap()
  await pick('.rv-project').waitFor({ state: 'detached' })
  await page.reload()
  await pick('.rv-start').waitFor()
  assert.equal(await pick('.rv-project').count(), 0)
  console.log(
    'PASS 320px touch lesson, glossary, full-screen, 150% and 200%, notes, review import, point, generation and delete'
  )
  await size(390, 844)
  await go('study/1')
  await snap('phone-course')
  await b('方案 B').tap()
  await b('预约参观').tap()
  await pick('.fn-feedback').waitFor()
  await b('倾向 B').tap()
  await pick('#ds-first').fill('用实心强调当前操作。')
  await b('查看设计分析').tap()
  await b('迁移练习').tap()
  await pick('#out-evidence').fill('同一条记录中套餐单价与附加条件分开。')
  await pick('#out-draft').fill('在预算对比里保持计价口径相邻。')
  await pick('#out-measure').fill('对照缩放后字号和用户复述的结果。')
  await b('保存练习并完成本课').tap()
  await pick('.ds-next').tap()
  await pick('.fn-ticket').first().waitFor()
  await link('概念索引').tap()
  await b('不够高级').tap()
  await pick('.ds-topic a').first().tap()
  await pick('.ds-lesson').waitFor()
  await link('设计实验室').tap()
  await pick('a[href="#/lab/list"]').first().tap()
  await b('长辈找服务').tap()
  await b('字段与重点').tap()
  await b('上移服务标签').tap()
  await b('压力测试').tap()
  await b('超长名称').tap()
  await b('200%').tap()
  await fit()
  await snap('phone-lab')
  await go('lab/research')
  await pick('.cb-mobile-chooser select').selectOption({ index: 9 })
  await pick('.sy-play input[type=radio]').last().tap()
  await text('unknown').waitFor()
  await link('案例训练').tap()
  await pick('.tr-row a').nth(3).tap()
  await pick('.tr-pinboard').tap()
  await pick('#tr-evidence').fill('价格单位不同。')
  await pick('#tr-hypothesis').fill('缺少统一口径。')
  await b('对照参考并继续').tap()
  await b('随时回看快照').tap()
  await pick('dialog .cx-exhibit').waitFor()
  await b('关闭').tap()
  await b('关联课程').tap()
  await pick('dialog .tr-clues summary').tap()
  await pick('dialog .ds-term-link').first().tap()
  await pick('dialog .ds-quote').first().waitFor()
  await b('关闭').tap()
  await b('关闭').tap()
  await pick('.tr-choices button').first().tap()
  await page.reload()
  await pick('.tr-choices button').first().waitFor()
  assert.equal((await state()).tasks['care-4'].selected, 0)
  await go('practice/care-p1')
  await pick('.tr-stage .tr-tabs button').last().tap()
  await snap('phone-case')
  await fit()
  console.log(
    'PASS 390px navigation, task, feedback, version, list stress, WeUI sample, diagnosis, modal and restoration'
  )
  for (const path of [
    'lesson/constructor',
    'lesson/length',
    'chapter/values',
    'study/invalid',
    'study/0',
    'study/8e0',
    'lab/length',
    'lab/oops',
    'practice/nothing',
    'unknown',
  ]) {
    await go(path)
    const expected = path.startsWith('lab/')
      ? '.lb-library'
      : path.startsWith('practice/')
        ? '.tr-row'
        : '.ds-lesson'
    await page.waitForSelector(expected)
  }
  await size(844, 390)
  await b('阅读设置').tap()
  await zoom(150)
  await b('关闭').tap()
  await zoom(100)
  await fit()
  console.log('PASS invalid route handling and landscape navigation')
  assertClean()
} catch (err) {
  await fail(err, 'failed-touch')
} finally {
  await browser.close()
}

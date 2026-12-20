import { AxeBuilder } from '@axe-core/playwright'
import { session } from './tools.mjs'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
const { page, browser, into, size, frames, btn, pick, assertClean, out } = await session()
const issues = [],
  summary = {},
  checks = []
const allUnits = Boolean(process.env.ALL) || process.argv.includes('--all')
const routeSet = allUnits
  ? Array.from({ length: 60 }, (_, i) => 'study/' + (i + 1))
  : [
      'study/1',
      'study/47',
      'study/60',
      'paths/first',
      'study/19?via=price.2',
      'concepts',
      'lab',
      'lab/list',
      'lab/mood',
      'lab/research',
      'lab/audit',
      'practice',
      'practice/care-1',
      'practice/desk-p2',
      'mine',
      'mine?tab=skills',
      'review',
    ]
const pages = process.argv.length > 2 && !allUnits ? process.argv.slice(2) : routeSet
async function scan(id) {
  await frames()
  const run = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  const lines = []
  for (const v of run.violations) {
    for (const match of v.nodes) {
      const problem = match.failureSummary
      issues.push({
        id,
        rule: v.id,
        impact: v.impact,
        target: match.target,
        html: match.html.slice(0, 250),
        problem,
      })
      lines.push(v.id)
      summary[v.id] = (summary[v.id] || 0) + 1
    }
  }
  checks.push({
    id,
    rulesPassed: run.passes.length,
    issues: lines.length,
    incomplete: run.incomplete.map((i) => i.id),
  })
  console.log(id, lines.length, [...new Set(lines)].join(','))
}
try {
  for (const route of pages) {
    await into(route)
    if (route.startsWith('study/')) await pick('.ds-panel-sim > :not(.ds-placeholder)').first().waitFor()
    if (route.startsWith('practice/')) await pick('.cx-exhibit').first().waitFor()
    await scan(route)
    if (route === 'study/1') {
      await pick('.ds-aside-term').first().click()
      await pick('dialog .ds-quote').first().waitFor()
      await scan('term')
      await page.keyboard.press('Escape')
    }
    if (route === 'review') {
      await btn('导入评审备份').click()
      await scan('review-import-dialog')
      await page.keyboard.press('Escape')
      await btn('用示例截图练习').click()
      await btn('备份项目').click()
      await scan('review-export-dialog')
      await page.keyboard.press('Escape')
      await btn('开始标注').click()
      await pick('.rv-pin-target').waitFor()
      await scan('review-image')
      await btn('截图取样').click()
      await pick('.ip-photo:enabled').waitFor()
      await scan('review-probe')
      await page.keyboard.press('Escape')
      await btn('首点测试').click()
      await pick('.fc-surface').waitFor()
      await scan('first-click-plan')
      await pick('.fc-body textarea').fill('想继续了解评估的理由，请指出第一步。')
      await pick('.fc-surface').press('Enter')
      await pick('.fc-surface').press('Shift+ArrowRight')
      await pick('.fc-surface').press('Shift+ArrowUp')
      await pick('.fc-surface').press('Enter')
      await btn('进入准备页').click()
      await btn('开始演练').click()
      await pick('.fc-surface').waitFor()
      await scan('first-click-test')
      await pick('.fc-surface').click()
      await btn('主持人查看记录').click()
      await scan('first-click-result')
      await page.keyboard.press('Escape')
    }
  }
  if (!allUnits && process.argv.length <= 2) {
    await size(390, 844)
    for (const route of ['study/1', 'paths/price', 'lab/list', 'practice/care-1', 'mine', 'concepts']) {
      await into(route)
      await scan(route + '-phone')
      if (route === 'study/1') {
        await btn('打开课程目录').click()
        await pick('dialog .ds-ch-head').first().waitFor()
        await scan('catalog-phone')
        await page.keyboard.press('Escape')
      }
    }
  }
  assertClean()
} finally {
  console.log('Automated checks', checks.length, 'Issues', summary)
  writeFileSync(
    join(out, 'axe' + (allUnits ? '-all' : '') + '.json'),
    JSON.stringify({ checks, issues }, null, 2)
  )
  await browser.close()
}
// Keep this deliberate counterexample in the report. It is repeated in readable
// text under the specimen with its measured contrast, and never required for input.
const unexpected = issues.filter(
  (v) =>
    !(
      v.id === 'study/25' &&
      v.rule === 'color-contrast' &&
      v.html.includes('查看冲突') &&
      v.target.join(' ').includes('方案 A') &&
      v.target.join(' ').includes('.ldc-u25')
    )
)
if (unexpected.length) process.exitCode = 1
if (issues.length !== unexpected.length)
  console.log(
    'Reported intentional low-contrast example in lesson 25, A. Additional issues:',
    unexpected.length
  )

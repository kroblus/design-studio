import assert from 'node:assert/strict'
import { session } from './tools.mjs'
const { page, browser, pick, btn, into, fill, read, frames, fit, assertClean, snap, fail, size } =
  await session()
const sample = async (x, y) => {
  const p = pick('.ip-photo')
  const box = await p.boundingBox()
  await p.click({ position: { x: box.width * x, y: box.height * y } })
}
const ratio = () => pick('.ip-readout').innerText()
const insert = () => pick('dialog .ip-controls .ds-btn.primary').click()
const alpha = async (w) => {
  await size(w, 740)
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
  await frames()
  await fit()
  const bad = await page.evaluate(() =>
    [...document.querySelectorAll('.ip-dialog *')]
      .filter(
        (e) =>
          e instanceof HTMLElement &&
          !e.matches('input,.ip-board') &&
          e.clientWidth &&
          e.scrollWidth - e.clientWidth > 2
      )
      .map((e) => e.className)
  )
  assert.deepEqual(bad, [])
  await page.evaluate(() => (document.documentElement.style.fontSize = '100%'))
}
try {
  await into('review', '.rv-start')
  const body = await page.evaluate(() => {
    const c = document.createElement('canvas')
    c.width = 800
    c.height = 400
    const ctx = c.getContext('2d')
    ctx.fillStyle = 'black'
    ctx.fillRect(0, 0, 400, 400)
    ctx.fillStyle = 'white'
    ctx.fillRect(400, 0, 400, 400)
    ctx.clearRect(650, 340, 150, 60)
    return c.toDataURL().split(',')[1]
  })
  const img = { name: '色块.png', mimeType: 'image/png', buffer: Buffer.from(body, 'base64') }
  await pick('.rv-drop input').setInputFiles(img)
  await fill('users', '本地测试人员')
  await fill('task', '读出说明')
  await fill('keep', '原有对照与核对按钮')
  await btn('开始标注').click()
  await fill('location', '两处取样点')
  await fill('evidence', '原记录。')
  await btn('截图取样').click()
  await pick('.ip-photo:enabled').waitFor()
  await sample(0.2, 0.5)
  await sample(0.7, 0.5)
  const values = await pick('.ip-result b').allTextContents()
  const [a, b] = values.map((v) => v.match(/[0-9]+/g).map(Number))
  assert(Math.abs(b[0] - a[0] - 400) < 3)
  assert.equal(b[1], a[1])
  await pick('.ip-photo').press('Shift+ArrowUp')
  await pick('.ip-photo').press('ArrowLeft')
  assert((await ratio()).includes('10'))
  await pick('.ip-calibrate input').fill('-1')
  assert(await pick('.ip-controls .ds-btn.primary').isDisabled())
  await pick('.ip-calibrate input').fill('400')
  assert((await pick('.ip-css').innerText()).includes((b[0] - a[0] - 1) / 2 + ''))
  assert((await pick('.ip-css').innerText()).includes('垂直 5'))
  await btn('复制测量记录').click()
  assert.equal(await read(), await pick('.ip-log').innerText())
  await insert()
  const observed = await pick('#rv-evidence').inputValue()
  assert(observed.startsWith('原记录。') && observed.includes('完整视口宽度 400 CSS px'))
  await btn('截图取样').click()
  await pick('.ip-photo:enabled').waitFor()
  await btn('颜色对比').click()
  await sample(0.2, 0.5)
  await sample(0.94, 0.93)
  assert((await ratio()).includes('透明'))
  assert(await pick('.ip-controls .ds-btn.primary').isDisabled())
  await sample(0.73, 0.5)
  assert((await ratio()).includes('21.00'))
  await alpha(320)
  await alpha(390)
  await insert()
  const combined = await pick('#rv-evidence').inputValue()
  assert(combined.includes('#000000 与 #FFFFFF') && combined.includes('21.00') && combined.includes(observed))
  await pick('#rv-terms').selectOption({ index: 1 })
  await fill('aim', '校验读数')
  await fill('change', '按原色核对')
  await fill('tests', '黑白色块应为 21∶1')
  await btn('生成需求').click()
  const file = pick('input[aria-label="修改后截图文件"]')
  await file.setInputFiles(img)
  await pick('.rv-swap').waitFor()
  await btn('修改后').click()
  await btn('截图取样').click()
  await pick('.ip-photo:enabled').waitFor()
  await sample(0.1, 0.1)
  await sample(0.62, 0.6)
  await insert()
  assert((await pick('#rv-verify-0').inputValue()).includes('修改后截图'))
  await page.reload()
  await pick('.rv-output').waitFor()
  assert((await pick('.rv-output').inputValue()).includes('#000000 与 #FFFFFF'))
  await btn('全部评审').click()
  await btn('用示例截图练习').click()
  await btn('开始标注').click()
  await size(1420, 980)
  await btn('截图取样').click()
  await pick('.ip-photo:enabled').waitFor()
  await btn('颜色对比').click()
  await sample(0.14, 0.17)
  await sample(0.7, 0.185)
  assert((await pick('.ip-log').innerText()).includes('#287864 与 #DCEFE6'))
  const current = await pick('.ip-result b').first().innerText()
  await pick('.ip-loupe')
    .first()
    .click({ position: { x: 47, y: 37 } })
  assert.notEqual(await pick('.ip-result b').first().innerText(), current)
  await snap('sample-inspect')
  await btn('重新取点').click()
  await page.keyboard.press('Escape')
  assert.equal(await pick('#rv-evidence').inputValue(), '')
  assertClean()
  console.log(
    'PASS opaque and transparent samples, 21:1, calibration, keyboard, 200% text at 320/390, append observations and compare revisions'
  )
} catch (err) {
  await fail(err, 'failed-pixels')
} finally {
  await browser.close()
}

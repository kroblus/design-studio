import { session } from './tools.mjs'
import { saveReview, readReview, trialCount } from '../src/academy/reviewArchive.ts'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const phone = await session({
  hasTouch: true,
  isMobile: true,
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
})
const desktop = await session()
const file = (buffer, name = '项目.dsreview', mimeType = 'application/octet-stream') => ({
  name,
  mimeType,
  buffer,
})
const archiveInput = (s) => s.pick('input[aria-label="评审备份文件"]')
const asBlob = (bytes) => new Blob([bytes], { type: 'application/octet-stream' })
const noExample = () => {
  throw Error('unexpected template')
}
const adjust = async (s, z = 100) => {
  await s.page.evaluate((p) => {
    document.documentElement.style.fontSize = p + '%'
  }, z)
  await s.frames()
  await s.fit()
  assert.deepEqual(
    await s
      .pick('dialog[open]')
      .evaluate((d) =>
        [d, ...d.querySelectorAll('*')]
          .filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 2)
          .map((e) => e.className)
      ),
    []
  )
}
const download = async (s) => {
  const [handle] = await Promise.all([s.page.waitForEvent('download'), s.btn('下载备份').click()])
  assert.match(handle.suggestedFilename(), /^评审备份-\d{4}-\d{2}-\d{2}\.dsreview$/)
  return readFileSync(await handle.path())
}
const images = (s) =>
  s.pick('.rv-images img').evaluateAll(async (all) =>
    Promise.all(
      all.map(async (i) => {
        const blob = await (await fetch(i.src)).blob()
        return [blob.type, blob.size, i.naturalWidth, i.naturalHeight]
      })
    )
  )
const showPreview = async (s, bytes) => {
  await s.btn('导入评审备份').click()
  await archiveInput(s).setInputFiles(file(bytes))
  await s.pick('.rv-transfer-summary').waitFor()
}
const fromProject = async (s) => {
  await s.btn('备份项目').click()
  await s.pick('.rv-transfer-summary').waitFor()
  return download(s)
}
try {
  const { btn, pick, fill } = phone
  await phone.into('study/1', '.fn-cta')
  const before = await pick('.ds-panel-sim:visible').first().screenshot()
  await phone.into('review', '.rv-start')
  await pick('.rv-drop input').setInputFiles(file(before, '教学模拟.png', 'image/png'))
  await fill('users', '初次预约的家属')
  await fill('task', '预约周末参观')
  await fill('keep', '保留原有导航及状态')
  await btn('开始标注').tap()
  await pick('.rv-pin-target').tap({ position: { x: 116, y: 67 } })
  await fill('location', '操作区')
  await fill('evidence', '单价对比最高，预约按钮是描边。')
  await pick('#rv-terms').selectOption('视觉层级')
  await fill('alternative', '也可能尚未明确开放时间。')
  await fill('aim', '识别预约入口')
  await fill('change', '调整预约按钮视觉权重，补充可约时间。')
  await fill('tests', '邀请家属说明预约的第一步，记录分歧。')
  await btn('生成需求').tap()
  await desktop.into('study/1', '.fn-cta')
  const jpg = await desktop.pick('.ds-panel-sim').last().screenshot({ type: 'jpeg' })
  await pick('input[aria-label="修改后截图文件"]').setInputFiles(file(jpg, '另一版.jpg', 'image/jpeg'))
  await btn('替换修改后截图').waitFor()
  await pick('.rv-verify input').first().check()
  await fill('verify-0', '仅核对示例界面。')
  await btn('首点测试').tap()
  await pick('.fc-body textarea').fill('要预约周末参观，你会先点哪里？')
  await pick('.fc-surface').press('Enter')
  await pick('.fc-surface').press('Shift+ArrowRight')
  await pick('.fc-surface').press('Shift+ArrowUp')
  await pick('.fc-surface').press('Enter')
  await btn('进入准备页').tap()
  await btn('开始演练').tap()
  await pick('.fc-surface').tap()
  await btn('主持人查看记录').tap()
  await pick('.fc-stat').waitFor()
  await btn('关闭').tap()
  await btn('含复核记录').tap()
  const originalReport = await pick('.rv-output').inputValue()
  assert.match(originalReport, /已勾选完成/)
  assert.match(originalReport, /当前|首点/)
  await btn('备份项目').tap()
  assert.match(await pick('.rv-transfer-summary').innerText(), /首点记录 1 次/)
  await phone.size(320, 720)
  await adjust(phone, 200)
  await adjust(phone)
  await phone.snap('review-save-phone')
  const bytes = await download(phone)
  const record = await readReview(asBlob(bytes), noExample)
  assert(!('id' in record.project))
  assert(!('updated' in record.project))
  assert.equal(trialCount(record.project.clickTest), 1)
  assert.deepEqual(Buffer.from(await record.original.arrayBuffer()), before)
  assert.deepEqual(Buffer.from(await record.revision.arrayBuffer()), jpg)
  // Decode malformed or unrelated attachments without importing anything.
  const modified = (patch) => {
    const length = bytes.readUInt32BE(4)
    const data = JSON.parse(bytes.subarray(8, length + 8).toString('utf8'))
    patch(data)
    const text = Buffer.from(JSON.stringify(data))
    const header = Buffer.from(bytes.subarray(0, 8))
    header.writeUInt32BE(text.length, 4)
    return Buffer.concat([header, text, bytes.subarray(length + 8)])
  }
  for (const bad of [
    bytes.subarray(0, 7),
    bytes.subarray(0, -7),
    Buffer.concat([bytes, Buffer.from('extra')]),
    modified((d) => (d.original.type = 'image/svg+xml')),
    modified((d) => (d.project.issues[0].pin.x = -1)),
    modified((d) => (d.project.step = 3)),
    modified((d) => (d.project.clickTest.original.areas[0].right = 999)),
    modified((d) => d.project.issues[0].tests.splice(1, 1)),
  ]) {
    await assert.rejects(readReview(asBlob(bad), noExample))
  }
  const copies = modified((d) => {
    d.project.storageKey = 'do-not-copy'
    d.project.id = 'untrusted'
    d.project.settings = {}
  })
  const filtered = await readReview(asBlob(copies), noExample)
  assert.deepEqual(filtered.project, record.project)
  const restoredFile = saveReview(filtered.project, filtered.original, filtered.revision)
  assert.deepEqual(Buffer.from(await restoredFile.arrayBuffer()), bytes)
  await desktop.into('review', '.rv-start')
  await desktop.btn('导入评审备份').click()
  await archiveInput(desktop).setInputFiles(file(bytes.subarray(0, -10)))
  await desktop.pick('.rv-transfer [role=alert]').waitFor()
  assert.equal(await desktop.btn('导入为新项目').count(), 0)
  await archiveInput(desktop).setInputFiles(file(bytes))
  await desktop.pick('.rv-transfer-summary').waitFor()
  await desktop.btn('取消').click()
  assert.equal(await desktop.pick('.rv-open').count(), 0)
  await showPreview(desktop, bytes)
  await desktop.snap('review-restore-desktop')
  await desktop.btn('导入为新项目').click()
  await desktop.pick('.rv-output').waitFor()
  await desktop.page.reload()
  await desktop.pick('.rv-images.side-by-side img').last().waitFor()
  await desktop.btn('含复核记录').click()
  assert.equal(await desktop.pick('.rv-output').inputValue(), originalReport)
  const pics = await images(desktop)
  assert.deepEqual(
    pics.map((v) => v.slice(0, 2)),
    [
      ['image/png', before.length],
      ['image/jpeg', jpg.length],
    ]
  )
  assert.deepEqual(await fromProject(desktop), bytes)
  await desktop.btn('全部评审').click()
  await showPreview(desktop, bytes)
  await desktop.btn('导入为新项目').click()
  await desktop.btn('全部评审').click()
  assert.equal(await desktop.pick('.rv-open').count(), 2)
  await desktop.btn('用示例截图练习').click()
  const builtIn = await fromProject(desktop)
  assert(!builtIn.includes('<svg'))
  await btn('全部评审').tap()
  await showPreview(phone, builtIn)
  await adjust(phone, 200)
  await adjust(phone)
  await btn('导入为新项目').tap()
  await pick('#rv-title').waitFor()
  assert.equal(await pick('#rv-title').inputValue(), '照护需求评估结果页')
  await pick('.rv-images img')
    .first()
    .evaluate((e) => e.decode())
  await btn('全部评审').tap()
  const sample = join(phone.out, 'sample.dsreview')
  if (existsSync(sample)) {
    await showPreview(phone, readFileSync(sample))
    await btn('导入为新项目').tap()
    await pick('.rv-output').waitFor()
    assert.equal(await pick('.rv-output').inputValue(), readFileSync(join(phone.out, 'sample.md'), 'utf-8'))
    assert.match(await pick('#rv-verify-0').inputValue(), /真机/)
  }
  phone.assertClean()
  desktop.assertClean()
  console.log(
    'PASS independent phone / desktop review archives, confirmation, removal of untrusted keys, corrupt files, immutable copies, image bytes, first clicks, notes, sample, 320px at 200%'
  )
} catch (e) {
  await phone.fail(e, 'failed-transfer-phone')
} finally {
  await phone.browser.close()
  await desktop.browser.close()
}

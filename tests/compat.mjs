import { session } from './tools.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const { browser, base, page, pick, into, btn, state, fill, fit, assertClean, fail } = await session()
const courseV2 = {
  completed: [0, 1],
  stars: [0, 3],
  notes: { 0: '原有笔记 · 先看标题' },
  practice: {},
  choices: { 0: 0 },
  step: { 0: 2 },
  last: 0,
  lab: 1,
}
const name = '旧版机构详情测试'
const original = {
  id: 'old-fixture',
  example: false,
  title: name,
  step: 2,
  index: 0,
  users: '新用户',
  task: '查看机构',
  keep: '地址和联系方式',
  updated: 10,
  issues: [
    {
      location: '首屏',
      evidence: '所有入口都是绿色',
      terms: ['视觉层级'],
      mood: '有点乱',
      aim: '明确参观入口',
      change: '保留一个实心按钮',
      tests: ['', '确认联系方式可见', ''],
      method: 1,
      pin: { x: 15, y: 22 },
      checked: true,
    },
  ],
}
const reviewKey = 'design-review:v1:old-fixture'
const protectedKey = 'studio.study.3'
async function dispatch(type) {
  const file = type + '.png'
  await page.evaluate(
    async ({ type, file }) => {
      const canvas = document.createElement('canvas')
      canvas.width = 350
      canvas.height = 440
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#fbfafa'
      ctx.fillRect(0, 0, 350, 440)
      ctx.fillStyle = '#222'
      ctx.font = '20px sans-serif'
      ctx.fillText('离线导入测试 · ' + type, 24, 70)
      const transfer = new DataTransfer()
      transfer.items.add(new File([await new Promise((r) => canvas.toBlob(r))], file, { type: 'image/png' }))
      if (type === 'paste')
        window.dispatchEvent(new ClipboardEvent('paste', { clipboardData: transfer, cancelable: true }))
      else
        document
          .querySelector('.rv-drop')
          .dispatchEvent(new DragEvent('drop', { dataTransfer: transfer, bubbles: true, cancelable: true }))
    },
    { type, file }
  )
  await btn('开始标注').waitFor()
  assert.equal(await pick('#rv-title').inputValue(), type)
}
try {
  await into('review', '.rv-start')
  await page.evaluate(
    async ({ courseV2, original, reviewKey, protectedKey }) => {
      localStorage.removeItem(protectedKey)
      localStorage.setItem('studio.progress.1', JSON.stringify(courseV2))
      const db = await new Promise((resolve, reject) => {
        const r = indexedDB.open('keyval-store')
        r.onsuccess = () => resolve(r.result)
        r.onerror = () => reject(r.error)
      })
      const body = await (await fetch('./media/court.jpg')).blob()
      await new Promise((resolve, reject) => {
        const t = db.transaction('keyval', 'readwrite')
        const store = t.objectStore('keyval')
        store.put(original, reviewKey)
        store.put(body, 'design-screenshot:v1:old-fixture')
        t.oncomplete = () => resolve()
        t.onerror = () => reject(t.error)
      })
      db.close()
      sessionStorage.setItem('design-review-open', original.id)
      localStorage.setItem(
        'design-review-pending:' + original.id,
        JSON.stringify({ ...original, updated: 11, task: '按新草稿查看机构' })
      )
    },
    { courseV2, original, reviewKey, protectedKey }
  )
  await page.reload()
  await pick('.rv-output').waitFor()
  const result = await pick('.rv-output').inputValue()
  for (const text of [name, '原点', '视觉层级', '按新草稿查看机构', '确认联系方式可见'])
    assert(result.includes(text), text)
  assert(!/null|undefined/.test(result))
  assert(await pick('.rv-verify input').first().isChecked())
  assert.equal(await page.evaluate(() => localStorage.getItem('design-review-pending:old-fixture')), null)
  await btn('编辑').click()
  await pick('.rv-pin-target').focus()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Shift+ArrowRight')
  await page.waitForFunction(() => document.querySelector('.rv-pin')?.style.left === '20%')
  assert.equal(await pick('.rv-pin').evaluate((n) => n.style.top), '23%')
  await btn('生成需求').click()
  assert.equal(await pick('.rv-verify input').first().isChecked(), false)
  await btn('全部评审').click()
  for (const launch of ['drop', 'paste']) {
    await dispatch(launch)
    await fill('users', '无个人数据')
    await btn('全部评审').click()
  }
  assert.equal(await pick('.rv-open').count(), 3)
  await page.goto(base)
  await page.waitForSelector('.ds-migrated')
  assert.equal(new URL(page.url()).hash, '#/study/6')
  assert.equal((await state()).course[6].mark, true)
  assert.equal((await state()).course[23].mark, true)
  assert.equal((await state()).course[6].passed, undefined)
  await pick('.ds-migrated summary').click()
  assert.equal(await pick('.ds-migrated p').innerText(), courseV2.notes[0])
  const raw = await page.evaluate(() => JSON.parse(localStorage.getItem('studio.progress.1')))
  assert.deepEqual(raw, courseV2)
  await into('mine?tab=storage')
  const [download] = await Promise.all([page.waitForEvent('download'), btn('导出学习档案').click()])
  const saved = readFileSync(await download.path(), 'utf8')
  assert(
    !saved.includes(name) &&
      !saved.includes('所有入口都是绿色') &&
      !saved.includes('无个人数据') &&
      !saved.includes('原有笔记')
  )
  console.log(
    'PASS original V2 profile, bookmarks, independent course progress, review recovery, keyboard image pin, paste & drop, no private project data in study archive'
  )
  await page.evaluate(() => {
    localStorage.setItem('studio.study.3', 'broken-json')
    localStorage.setItem('studio.progress.1', 'broken-old')
  })
  await page.reload()
  await pick('.nb-storage').waitFor()
  assert.equal(await pick('.storage-warning').count(), 2)
  assert.equal(await page.evaluate(() => localStorage.getItem('studio.study.3')), 'broken-json')
  await pick('input[aria-label="学习档案 JSON"]').setInputFiles({
    name: 'ok.json',
    mimeType: 'application/json',
    buffer: Buffer.from(saved),
  })
  await btn('确认合并').click()
  await page.waitForFunction(() => document.querySelectorAll('.storage-warning').length === 1)
  const spare = await page.evaluate(() =>
    localStorage.getItem(
      Object.keys(localStorage).find((key) => key.startsWith('studio.study.3.unreadable.'))
    )
  )
  assert.equal(spare, 'broken-json')
  assert.equal((await state()).course[6].mark, true)
  assert.equal(await page.evaluate(() => localStorage.getItem('studio.progress.1')), 'broken-old')
  await into('study/1')
  await page.addInitScript(() => {
    for (const name of ['localStorage', 'sessionStorage', 'indexedDB']) {
      Object.defineProperty(window, name, {
        configurable: true,
        get() {
          throw new DOMException('blocked', 'SecurityError')
        },
      })
    }
    Object.defineProperty(navigator, 'clipboard', { value: undefined })
  })
  await page.reload()
  await pick('.ds-lesson').waitFor()
  assert.equal(await pick('.storage-warning').count(), 2)
  await pick('#ds-first').fill('临时记录 · 无存储权限')
  await pick('.ds-language .ds-quiet').last().click()
  await pick('dialog[aria-label=手动复制]').waitFor()
  assert((await pick('dialog textarea').inputValue()).length > 10)
  await page.keyboard.press('Escape')
  await into('review', '.rv-start')
  await pick('.rv-error').waitFor()
  await btn('用示例截图练习').click()
  await btn('开始标注').click()
  await pick('.rv-pin-target').click()
  await pick('.rv-pin').waitFor()
  await fit()
  console.log(
    'PASS corrupt data preserved and restored with explicit approval, denied storage and clipboard fallback'
  )
  assertClean()
} catch (err) {
  await fail(err, 'failed-compat')
} finally {
  await browser.close()
}

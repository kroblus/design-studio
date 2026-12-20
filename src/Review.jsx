import { Link } from 'react-router-dom'
import React, { useEffect, useRef, useState } from 'react'
import { delMany, get, getMany, keys, set, setMany } from 'idb-keyval'
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  LockKeyhole,
  MapPin,
  Maximize2,
  MousePointerClick,
  PencilLine,
  Plus,
  Trash2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
  Eye,
  EyeOff,
} from 'lucide-react'
import { Info, ScanLine, ChevronRight, BookOpen } from 'lucide-react'
import { Dialog, Segments, Quote, TermButton } from './academy/UIKit'
import { useStudy } from './academy/state'
import { unitById, lessonUrl, topicFor, termMatch, terms as vocabulary } from './academy/data'
import './Review.css'
import { Ruler } from 'lucide-react'
import Inspect from './academy/Inspect'
import { printTrials, archive as archiveClicks } from './academy/trialRecords'
import FirstClick from './academy/FirstClick'
import { readReview } from './academy/reviewArchive'
import { SaveProject, LoadProject } from './academy/ReviewTransfer'

// Keep the original image separate so editing one sentence never rewrites a file.
const metadataKey = 'design-review:v1:'
const afterKey = 'design-revision:v1:'
const imageKey = 'design-screenshot:v1:'
const currentKey = 'design-review-open'
// A page can be refreshed before the IndexedDB transaction finishes. Only stage
// the pending text change here, never the picture, and clear it after commit.
const pendingKey = 'design-review-pending:'
function stageEdit(project) {
  const key = pendingKey + project.id
  const json = JSON.stringify(project)
  try {
    localStorage.setItem(key, json)
  } catch {
    /* IndexedDB can still work */
  }
  return () => {
    try {
      if (localStorage.getItem(key) === json) localStorage.removeItem(key)
    } catch {
      /* No available write-ahead storage */
    }
  }
}
async function recover(project) {
  let draft
  try {
    draft = JSON.parse(localStorage.getItem(pendingKey + project.id))
  } catch {
    return project
  }
  if (draft?.id !== project.id || !draft.issues?.length || draft.updated < project.updated) return project
  const clear = stageEdit(draft)
  await set(metadataKey + project.id, draft)
  clear()
  return draft
}
const steps = ['页面任务', '标注问题', '整改需求']
const methods = [
  [
    '客观测量',
    '写清视口、测量对象、比较条件或数值来源。',
    '例如，在 320 CSS px 宽的视口检查正文和操作区，无横向滚动，按钮文案完整可见。',
  ],
  [
    '人工判断',
    '说明谁在什么情境下检查，以及什么算达标。',
    '例如，让未看过方案的同事看首屏，先说出照护结论，再指出预约入口。记录分歧。',
  ],
  [
    '用户测试',
    '列出目标用户、任务和记录方式，约定如何比较。',
    '例如，请首次使用的家属独立预约。记录首次点击位置与完成时间，同旧版作对照，检查误触是否减少。',
  ],
]
const moods = [
  [
    '有点乱',
    /层级|焦点|权重|分组|接近|密度|对齐|噪声|架构/,
    '先看最醒目的内容，再看距离。是几处都在抢注意力，还是看不清哪些内容属于一组？',
  ],
  ['看不清', /对比|阅读|字|可读|行高|排版|色彩/, '分别查字号、字与背景的明暗差距，以及段落是否容易串行。'],
  [
    '不够精致',
    /一致|网格|对齐|节奏|留白|系统|令牌|Token|比例/i,
    '沿同一条边检查标题和正文，再比较相同功能的控件是否使用同一套尺寸、颜色和圆角。',
  ],
  [
    '太生硬',
    /情感|情绪|亲和|温暖|品牌|文案|风格|信任|反馈|语调/,
    '读出提示语。它能帮用户理解下一步吗？再考虑颜色、线条与语气是否一致。',
  ],
  [
    '不好操作',
    /可见|反馈|恢复|错误|操作|示能|供性|触控|目标|交互|状态|费茨/,
    '区分找不到入口、点不中、点完没回应。截图只能提示部分线索，还要在真机验证。',
  ],
]

const newIssue = () => ({
  location: '',
  evidence: '',
  terms: [],
  mood: '',
  feeling: '',
  tradeoff: '',
  verifyNote: '',
  alternative: '',
  aim: '',
  change: '',
  method: 1,
  tests: ['', '', ''],
  pin: null,
  checked: false,
})

function exampleImage() {
  // Fixed teaching fixture. No user data is inserted in this SVG.
  const svg = `<svg width="390" height="650" viewBox="0 0 390 650" xmlns="http://www.w3.org/2000/svg">
    <rect width="390" height="650" fill="#f1f5f4"/>
    <rect width="390" height="60" fill="white"/>
    <path d="M26 21L17 30L26 39" fill="none" stroke="#243b35" stroke-width="2"/>
    <g font-family="sans-serif" fill="#263c35">
    <text x="195" y="37" font-size="17" font-weight="bold" text-anchor="middle">照护需求评估</text>
    <circle cx="343" cy="29" r="2"/><circle cx="350" cy="29" r="2"/><circle cx="357" cy="29" r="2"/>
    <rect x="16" y="76" width="358" height="92" rx="14" fill="#dcefe6"/>
    <circle cx="57" cy="122" r="20" fill="#287864"/>
    <path d="M48 122l6 6 11-12" stroke="white" stroke-width="3" stroke-linecap="round" fill="none"/>
    <text x="94" y="118" font-size="18" font-weight="bold">评估已完成</text>
    <text x="94" y="143" font-size="13" fill="#447263">感谢您填写照护问卷</text>
    <rect x="16" y="182" width="358" height="210" rx="14" fill="white"/>
    <text x="34" y="217" font-size="16" font-weight="bold">评估详情</text>
    ${[
      ['评估时间', '今天  10:24'],
      ['填写人', '子女'],
      ['照护建议', '日间照料'],
      ['推荐机构', '附近 8 家'],
    ]
      .map(
        ([k, v], i) =>
          `<text x="34" y="${255 + i * 37}" font-size="15" fill="#65746e">${k}</text>
       <text x="354" y="${255 + i * 37}" font-size="15" text-anchor="end">${v}</text>`
      )
      .join('')}
    <rect x="16" y="406" width="358" height="100" rx="14" fill="white"/>
    <text x="34" y="438" font-size="16" font-weight="bold">下一步</text>
    <text x="34" y="465" font-size="14" fill="#536960">您可以先了解附近的日间照料中心，</text>
    <text x="34" y="487" font-size="14" fill="#536960">也可以预约咨询，进一步了解服务内容。</text>
    ${['保存结果', '查看机构', '预约咨询']
      .map(
        (v, i) =>
          `<rect x="${16 + i * 122}" y="530" width="114" height="48" rx="10" fill="#277867"/>
       <text x="${73 + i * 122}" y="560" font-size="15" text-anchor="middle" fill="white">${v}</text>`
      )
      .join('')}
    <text x="195" y="620" font-size="12" text-anchor="middle" fill="#65746e">教学模拟 · 业务数据均为虚构</text>
    </g></svg>`
  return new Blob([svg], { type: 'image/svg+xml' })
}

function reportText(project, review = false) {
  const lines = [
    '# ' + project.title.trim() + ' · 界面整改需求',
    '',
    ...(project.example ? ['> 教学模拟，业务数据均为虚构。', ''] : []),
    '请根据以下人工评审修改界面。先确认涉及的页面与组件，再逐项实施。如有约束冲突，请说明取舍。',
    '',
    ...(project.constraints?.trim() ? ['- 平台、场景与限制　' + project.constraints.trim()] : []),
    '- 目标用户：' + project.users.trim(),
    '- 页面任务：' + project.task.trim(),
    '- 必须保留：' + project.keep.trim(),
  ]
  project.issues.forEach((item, i) => {
    const { pin } = item
    lines.push(
      '',
      '## ' + (i + 1) + '. ' + item.location.trim(),
      '',
      ...(pin ? [`- 截图定位：以左上角为原点，向右 ${pin.x.toFixed(1)}%，向下 ${pin.y.toFixed(1)}%。`] : []),
      ...(item.feeling?.trim() ? ['- 最初感受（待解释）　' + item.feeling.trim()] : []),
      '- 问题与观察依据：' + item.evidence.trim(),
      '- 涉及概念　' +
        item.terms
          .map((n) => {
            const t = vocabulary.find((term) => term.cn === n)
            return t ? n + ' (' + t.en + ')' : n
          })
          .join('、'),
      ...(item.alternative?.trim() ? ['- 其他解释与需核实的假设　' + item.alternative.trim()] : []),
      '- 改进目标：' + item.aim.trim(),
      '- 修改建议：' + item.change.trim(),
      ...(item.tradeoff?.trim() ? ['- 方案取舍与风险　' + item.tradeoff.trim()] : []),
      '- 验收条件',
      ...item.tests.flatMap((t, j) => (t.trim() ? ['  - ' + methods[j][0] + '：' + t.trim()] : []))
    )
    if (review) {
      lines.push('', '### 人工复核　' + (item.checked ? '已勾选完成' : '待复核'))
      lines.push(item.verifyNote?.trim() || '尚未填写复核依据。')
    }
  })
  return [
    ...lines,
    ...(review && printTrials(project.clickTest) ? ['', printTrials(project.clickTest)] : []),
    '',
    review
      ? '上述复核状态由评审人填写，截图与标记保存在本地。'
      : '请逐项说明改动与验证结果，附上修改前后的对照截图。将尚未完成的人工评审或用户测试单独列出。',
  ].join('\n')
}

function missing(project) {
  for (const name of ['title', 'users', 'task', 'keep']) {
    if (!project[name].trim()) return { step: 0, field: name }
  }
  for (let i = 0; i < project.issues.length; i++) {
    const issue = project.issues[i]
    for (const name of ['location', 'evidence', 'terms', 'aim', 'change', 'tests']) {
      const value = issue[name]
      if (Array.isArray(value) ? !value.some((v) => v.trim()) : !value.trim()) {
        return { step: 1, index: i, field: name }
      }
    }
  }
}

function Field({ name, label, value, onChange, hint, placeholder, invalid, rows, children }) {
  const Tag = rows ? 'textarea' : 'input'
  return (
    <div className="rv-field">
      <label htmlFor={'rv-' + name}>{label}</label>
      {hint && <p className="rv-help">{hint}</p>}
      {children || (
        <Tag
          id={'rv-' + name}
          rows={rows}
          placeholder={placeholder}
          aria-invalid={invalid}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {invalid && (
        <p role="alert" className="rv-error">
          {name === 'terms' ? '请至少选一个概念，或添加自己的术语。' : '请补充这一项，再继续。'}
        </p>
      )}
    </div>
  )
}

function ImportScreen({ projects, create, remove, open, busy }) {
  const [drag, setDrag] = useState(false)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState('')
  const fileRef = useRef(null)
  const [incoming, setIncoming] = useState(null)
  const ticket = useRef(0)
  const close = () => {
    if (!busy) {
      ticket.current++
      setIncoming(null)
    }
  }
  async function preview(file) {
    const current = ++ticket.current
    setError('')
    setIncoming({ reading: true })
    try {
      const data = await readReview(file, exampleImage)
      await inspectFile(data.original, data.template)
      if (data.revision) await inspectFile(data.revision)
      if (current === ticket.current) setIncoming({ ...data, size: file.size })
    } catch (error) {
      if (current === ticket.current) setIncoming({ error: error.message })
    }
  }
  async function read(file, example = false) {
    if (busy || incoming) return
    if (file?.name?.toLowerCase().endsWith('.dsreview')) return preview(file)
    setError('')
    try {
      await inspectFile(file, example)
      await create(file, example)
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    const paste = (event) => {
      const files = event.clipboardData?.files
      if (!files?.length) return
      event.preventDefault()
      read(files[0])
    }
    window.addEventListener('paste', paste)
    return () => window.removeEventListener('paste', paste)
  })

  return (
    <>
      <div className="rv-heading">
        <div className="rv-row">
          <h1>项目评审</h1>
          <LoadProject
            busy={busy}
            incoming={incoming}
            start={() => setIncoming({})}
            close={close}
            read={preview}
            restore={(data) => create(data.original, data.project.example, data)}
          />
        </div>
        <p>带着自己的界面来练习，把观察到的问题写成 Codex 能执行的修改需求。</p>
      </div>
      <section className="rv-start">
        <div
          className={'rv-drop' + (drag ? ' rv-drag' : '')}
          onDragOver={(e) => {
            e.preventDefault()
            setDrag(true)
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setDrag(false)
          }}
          onDrop={(e) => {
            e.preventDefault()
            setDrag(false)
            read(e.dataTransfer.files[0])
          }}
        >
          <span className="rv-upload-icon">
            <ScanLine size={38} />
          </span>
          <h2>{drag ? '松开即可导入' : '拖入或粘贴一张截图'}</h2>
          <p className="rv-help">PNG、JPG 或 WebP，单张最多 20 MB、4,800 万像素</p>
          <input
            hidden
            ref={fileRef}
            aria-label="上传截图"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => {
              if (e.target.files[0]) read(e.target.files[0])
              e.target.value = ''
            }}
          />
          <div className="rv-actions">
            <button className="btn primary" disabled={busy} onClick={() => fileRef.current.click()}>
              <Upload size={18} />
              选择截图
            </button>
            <button className="rv-link" disabled={busy} onClick={() => read(exampleImage(), true)}>
              用示例截图练习
            </button>
          </div>
          {error && (
            <p role="alert" className="rv-error">
              {error}
            </p>
          )}
        </div>
        <div className="rv-explain">
          <h2>从截图到可执行的需求</h2>
          <ol>
            {[
              ['明确任务', '谁会使用这个页面？最需要完成什么？'],
              ['定位问题', '点选截图，记录证据，用设计概念解释原因。'],
              ['写出需求', '提出改法和验收条件，导出后交给 Codex。'],
              ['验证改动', '试一轮首点测试，再带回修改后的截图，逐项复核。'],
            ].map(([title, desc]) => (
              <li key={title}>
                <b>{title}</b>
                <p>{desc}</p>
              </li>
            ))}
          </ol>
          <p className="rv-privacy">
            <LockKeyhole size={16} />
            这里辅助人工评审，不会自动识图。截图和记录仅保存在当前浏览器，清除网站数据会删除记录。
          </p>
        </div>
      </section>
      {projects.length > 0 && (
        <section className="rv-projects">
          <h2>
            我的评审 <small>{projects.length}</small>
          </h2>
          {projects.map((p) => (
            <div className="rv-project" key={p.id}>
              {deleting === p.id ? (
                <>
                  <p>要删除「{p.title || '未命名页面'}」和对应截图吗？删除后无法恢复。</p>
                  <button className="rv-link" onClick={() => setDeleting('')}>
                    取消
                  </button>
                  <button
                    className="rv-link rv-danger"
                    onClick={() => {
                      remove(p.id)
                      setDeleting('')
                    }}
                  >
                    确认删除
                  </button>
                </>
              ) : (
                <>
                  <button className="rv-open" onClick={() => open(p)} disabled={busy}>
                    <FileText size={23} />
                    <span>
                      <b>{p.title || '未命名页面'}</b>
                      <span className="rv-help">
                        {new Date(p.updated).toLocaleString('zh-CN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        · {p.example && '教学模拟 · '}
                        {missing(p) ? '草稿' : p.issues.length + ' 个问题'}
                      </span>
                    </span>
                  </button>
                  <button
                    className="rv-icon"
                    aria-label={'删除评审 ' + p.title}
                    onClick={() => setDeleting(p.id)}
                  >
                    <Trash2 size={18} />
                  </button>
                </>
              )}
            </div>
          ))}
        </section>
      )}
    </>
  )
}

async function inspectFile(file, example = false) {
  if (!file || (!example && !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)))
    throw Error('无法识别这张图，请选择 PNG、JPG 或 WebP 截图。')
  if (file.size > 20 * 1024 * 1024) throw Error('文件超过 20 MB，请先压缩或分段截取页面。')
  const image = new Image()
  image.src = URL.createObjectURL(file)
  try {
    try {
      await image.decode()
    } catch {
      throw Error('没有成功读取图片。请检查文件是否损坏，重新截图后再试。')
    }
    if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 48_000_000)
      throw Error('截图尺寸过大，请分段截取页面。')
    return image.naturalWidth + ' × ' + image.naturalHeight + ' px'
  } finally {
    URL.revokeObjectURL(image.src)
  }
}
function useLocalUrl(blob) {
  const [url, show] = useState('')
  useEffect(() => {
    if (!blob) {
      show('')
      return
    }
    const value = URL.createObjectURL(blob)
    show(value)
    return () => URL.revokeObjectURL(value)
  }, [blob])
  return url
}
function ImageRevision({ after, attach, project, busy }) {
  const input = useRef(null)
  const [error, say] = useState('')
  const [pending, pick] = useState(null)
  async function choose(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || busy) return
    say('')
    try {
      const size = await inspectFile(file)
      if (after || project.issues.some((item) => item.checked)) pick({ file, size })
      else await attach(file)
    } catch (err) {
      say(err.message)
    }
  }
  return (
    <div className="rv-revision">
      <p className="rv-help">
        可导入同一页面的修改后截图。请尽量保持数据、设备与截取范围一致，按原问题逐条人工复核。
      </p>
      <input
        type="file"
        aria-label="修改后截图文件"
        accept="image/png,image/jpeg,image/webp"
        onChange={choose}
        ref={input}
        hidden
      />
      <div className="ds-actions">
        <button type="button" disabled={busy} className="ds-btn" onClick={() => input.current.click()}>
          <Upload size={16} />
          {after ? '替换修改后截图' : '导入修改后截图'}
        </button>
        {after && (
          <button type="button" className="ds-quiet" onClick={() => pick({ file: null })} disabled={busy}>
            <Trash2 size={16} />
            移除新版
          </button>
        )}
      </div>
      {after && (
        <p className="rv-help" role="status">
          已载入新版，可在截图区切换查看或全屏并排对照。原有点位只属于原图。
        </p>
      )}
      {error && (
        <p className="rv-error" role="alert">
          {error}
        </p>
      )}
      {pending && (
        <Dialog
          title={pending.file ? '用这张图片复核？' : '移除修改后截图？'}
          close={() => pick(null)}
          mode="popup"
        >
          <div className="ds-prose">
            <p>
              {pending.file ? '将使用 ' + pending.size + ' 的图片，' : '将移除新版图片，'}
              原图、点位、文字和复核笔记会保留。已勾选的复核状态将重置。
              {project.clickTest?.revision.trials.length > 0 ? '之前修改稿的首点记录会单独归档。' : ''}
            </p>
            <div className="ds-actions rv-revision-confirm">
              <button className="ds-btn" onClick={() => pick(null)}>
                取消
              </button>
              <button
                type="button"
                className="ds-btn primary"
                disabled={busy}
                onClick={() => {
                  const f = pending.file
                  pick(null)
                  attach(f)
                }}
              >
                {pending.file ? '确认使用' : '确认移除'}
              </button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  )
}
function Screenshot({ image, after, project, step, index, selectIssue, edit, mode, changeMode }) {
  const url = useLocalUrl(image),
    revised = useLocalUrl(after)
  const [zoom, scale] = useState(1)
  const [full, expand] = useState(false)
  const [probe, probeOpen] = useState(false)
  const [hidePins, setHidePins] = useState(false)
  const { notify } = useStudy()
  const [offScreen, setOffScreen] = useState(false)
  const [sizes, size] = useState({})
  const side = useRef(null),
    content = useRef(null)
  const editing = step === 1
  const comparison = step === 2 && !!after
  const view = comparison ? mode : 0
  const issue = project.issues[index]
  useEffect(() => {
    if (!side.current || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(
      ([entry]) => setOffScreen(!entry.isIntersecting && entry.boundingClientRect.bottom < 60),
      { rootMargin: '-60px 0px 0px 0px' }
    )
    observer.observe(side.current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    scale(1)
    setHidePins(false)
  }, [step, after])
  function place(e) {
    setHidePins(false)
    const rect = e.currentTarget.getBoundingClientRect()
    const percent = (n) => Math.min(100, Math.max(0, n * 100))
    const x = e.detail ? percent((e.clientX - rect.left) / rect.width) : 50
    const y = e.detail ? percent((e.clientY - rect.top) / rect.height) : 50
    edit({ pin: { x, y } })
  }
  function move(e) {
    const xy = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (!xy) return
    e.preventDefault()
    setHidePins(false)
    const offset = e.shiftKey ? 5 : 1
    const clamp = (n) => Math.min(100, Math.max(0, n))
    edit({
      pin: {
        x: clamp((issue.pin?.x ?? 50) + xy[0] * offset),
        y: clamp((issue.pin?.y ?? 50) + xy[1] * offset),
      },
    })
  }
  function zoomBy(delta) {
    const el = content.current
    if (!el) return
    const left = (el.scrollLeft + el.clientWidth / 2) / zoom,
      top = (el.scrollTop + el.clientHeight / 2) / zoom
    scale(zoom + delta)
    requestAnimationFrame(() => {
      el.scrollLeft = left * (zoom + delta) - el.clientWidth / 2
      el.scrollTop = top * (zoom + delta) - el.clientHeight / 2
    })
  }
  function shot(isAfter) {
    const src = isAfter ? revised : url
    const key = isAfter ? 'new' : 'old'
    const img = src ? (
      <img
        draggable={false}
        alt={isAfter ? '修改后的界面' : '待评审的界面'}
        src={src}
        onLoad={(e) => {
          const v = e.currentTarget.naturalWidth + ' × ' + e.currentTarget.naturalHeight + ' px'
          size((s) => (s[key] === v ? s : { ...s, [key]: v }))
        }}
      />
    ) : null
    return (
      <div key={key} className="rv-one-shot">
        {comparison && (
          <p className="rv-version-name">
            {isAfter ? '修改后' : '修改前'}　{sizes[key]}
          </p>
        )}
        {src ? (
          <div className="rv-canvas">
            {editing ? (
              <button
                className="rv-pin-target"
                onClick={place}
                onKeyDown={move}
                aria-label={'点击截图或用方向键标注问题 ' + (index + 1) + '，也可在表单填写位置'}
              >
                {img}
              </button>
            ) : (
              img
            )}
            {!isAfter &&
              !hidePins &&
              step > 0 &&
              project.issues.map(
                (item, i) =>
                  item.pin && (
                    <button
                      key={i}
                      className={'rv-pin' + (editing && i === index ? ' rv-current' : '')}
                      style={{ left: item.pin.x + '%', top: item.pin.y + '%' }}
                      aria-label={'编辑问题 ' + (i + 1) + ' ' + item.location}
                      onClick={() => {
                        expand(false)
                        selectIssue(i)
                      }}
                    >
                      {i + 1}
                    </button>
                  )
              )}
          </div>
        ) : (
          <p className="rv-note">未找到图片，文字记录依然可用。</p>
        )}
      </div>
    )
  }
  function renderImage(expanded) {
    return (
      <>
        <div className="rv-image-tools">
          <b>{comparison ? '前后复核' : project.example ? '示例截图' : '页面截图'}</b>
          {step > 0 && url && !expanded && (
            <button
              type="button"
              className="rv-link ip-launch"
              title="测量距离与颜色对比度"
              onClick={() => probeOpen(true)}
            >
              <Ruler size={17} />
              截图取样
            </button>
          )}
          {step > 0 && view !== 1 && project.issues.some((p) => p.pin) && (
            <button
              type="button"
              className="rv-icon"
              aria-label={hidePins ? '显示标注' : '暂时隐藏标注'}
              title={hidePins ? '显示标注' : '暂时隐藏标注'}
              onClick={() => setHidePins((h) => !h)}
            >
              {hidePins ? <Eye size={17} /> : <EyeOff size={17} />}
            </button>
          )}
          <button className="rv-icon" disabled={zoom <= 1} aria-label="缩小截图" onClick={() => zoomBy(-0.5)}>
            <ZoomOut size={18} />
          </button>
          <span>{zoom * 100}%</span>
          <button className="rv-icon" disabled={zoom >= 3} aria-label="放大截图" onClick={() => zoomBy(0.5)}>
            <ZoomIn size={18} />
          </button>
          {!expanded && (
            <button className="rv-icon" aria-label="全屏查看截图" onClick={() => expand(true)}>
              <Maximize2 size={17} />
            </button>
          )}
        </div>
        {comparison && (
          <Segments
            labels={['修改前', '修改后', '并排对照']}
            value={view}
            choose={(v) => {
              changeMode(v)
              scale(1)
            }}
            className="rv-swap"
            aria="选择查看的截图"
          />
        )}
        <div className="rv-scroll" ref={content} tabIndex={0} aria-label="截图查看区">
          <div
            className={'rv-images' + (view === 2 ? ' side-by-side' : '')}
            style={{ width: zoom * 100 + '%' }}
          >
            {view !== 1 && shot(false)}
            {view !== 0 && shot(true)}
          </div>
        </div>
        {comparison && sizes.new && sizes.old && sizes.new !== sizes.old && (
          <div className="rv-pin-help">
            <Info size={16} />
            原图尺寸不同，已按列宽展示。请勿据此比较绝对像素值。
          </div>
        )}
        {editing && image && (
          <div className="rv-pin-help">
            <MousePointerClick size={17} />
            <span>
              {issue.pin
                ? '问题 ' +
                  (index + 1) +
                  '　X ' +
                  issue.pin.x.toFixed(1) +
                  '% · Y ' +
                  issue.pin.y.toFixed(1) +
                  '%'
                : '点图或用方向键标注问题 ' + (index + 1) + '，也可只填文字。'}
            </span>
            {issue.pin && (
              <button className="rv-link" onClick={() => edit({ pin: null })}>
                移除点位
              </button>
            )}
          </div>
        )}
      </>
    )
  }
  return (
    <aside className="rv-preview" ref={side}>
      {image && offScreen && !full && (
        <button className="rv-inspect" onClick={() => expand(true)}>
          <Maximize2 size={16} />
          {comparison ? '前后对照' : '查看截图'}
        </button>
      )}
      {!full && renderImage(false)}
      {probe && url && (
        <Inspect
          src={url}
          after={comparison ? revised : null}
          preferAfter={view === 1}
          close={() => probeOpen(false)}
          caption={'问题 ' + (index + 1) + (editing ? ' 的依据' : ' 的复核')}
          onInsert={(row) => {
            const key = editing ? 'evidence' : 'verifyNote'
            const prior = issue[key] || ''
            if (prior.includes(row)) {
              notify('这条测量记录已存在。')
              return
            }
            edit({ [key]: prior ? prior + '\n' + row : row })
            notify(editing ? '已写入观察依据，记得补充区域和任务。' : '已写入复核说明，请重新确认验收条件。')
          }}
        />
      )}
      {full && (
        <Dialog
          title={comparison ? '前后截图对照' : '查看截图'}
          close={() => expand(false)}
          mode="wide"
          className="rv-full"
        >
          {renderImage(true)}
        </Dialog>
      )}
    </aside>
  )
}

function ConceptPicker({ issue, edit, terms, invalid }) {
  const { from } = useStudy()
  const [filter, query] = useState('')
  const [custom, setCustom] = useState('')
  const [writing, setWriting] = useState(false)
  const suggestions = moods.find((m) => m[0] === issue.mood)
  const topic = topicFor(issue.feeling || '')
  const names = topic?.[2].flatMap(([uid]) => unitById(uid).concepts.map((t) => t.cn)) || []
  const matches = suggestions
    ? terms.filter((t) => suggestions[1].test(t.cn + ' ' + t.en))
    : terms.filter((t) => names.includes(t.cn))
  const visible = terms.filter((t) => !issue.terms.includes(t.cn) && termMatch(t, filter))
  const selected = issue.terms.map((cn) => terms.find((t) => t.cn === cn) || { cn })
  const add = (str) => {
    if (str.trim()) edit({ terms: [...new Set([...issue.terms, str.trim()])] })
    setCustom('')
    query('')
    setWriting(false)
  }
  return (
    <Field name="terms" label="可能涉及哪些设计概念？" invalid={invalid}>
      <div className="rv-chips">
        {moods.map(([mood]) => (
          <button
            key={mood}
            aria-pressed={issue.mood === mood}
            onClick={() => edit({ mood: issue.mood === mood ? '' : mood })}
          >
            {mood}
          </button>
        ))}
      </div>
      {suggestions || topic ? (
        <div className="rv-suggest">
          <p>
            {suggestions?.[2] ||
              '根据你写的感受，可以先查几处。' +
                topic?.[2]
                  ?.slice(0, 2)
                  .map(([, why]) => why)
                  .join('')}
          </p>
          <div className="rv-chips">
            {matches
              .filter((t) => !issue.terms.includes(t.cn))
              .slice(0, 5)
              .map((t) => (
                <button key={t.cn} onClick={() => add(t.cn)}>
                  <Plus size={14} />
                  {t.cn}
                </button>
              ))}
          </div>
        </div>
      ) : (
        <p className="rv-help">选一种感受找线索，或直接选择术语。可以有多个原因。</p>
      )}
      <input
        type="search"
        placeholder="按中文、英文或意思缩小范围"
        aria-label="查找设计概念"
        value={filter}
        onChange={(e) => query(e.target.value)}
      />
      <div className="rv-combo">
        <select id="rv-terms" aria-invalid={invalid} value="" onChange={(e) => add(e.target.value)}>
          <option value="" disabled>
            {visible.length ? '选择设计术语 · ' + visible.length : '无匹配，可自行添加'}
          </option>
          {visible.map((t) => (
            <option key={t.cn} value={t.cn}>
              {t.cn} · {t.en}
            </option>
          ))}
        </select>
        <button className="rv-link" aria-expanded={writing} onClick={() => setWriting(!writing)}>
          {writing ? '取消' : '自己填写'}
        </button>
      </div>
      {writing && (
        <div className="rv-combo">
          <input
            aria-label="自定义术语"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="输入术语"
            onKeyDown={(e) => {
              if (!e.nativeEvent.isComposing && e.key === 'Enter') add(custom)
            }}
          />
          <button className="rv-link" disabled={!custom.trim()} onClick={() => add(custom)}>
            添加术语
          </button>
        </div>
      )}
      {selected.map((t) => (
        <div className="rv-concept" key={t.cn}>
          <div>
            <b>{t.cn}</b> <small>{t.en}</small>
            <button
              className="rv-icon"
              aria-label={'移除' + t.cn}
              onClick={() => edit({ terms: issue.terms.filter((v) => v !== t.cn) })}
            >
              <X size={16} />
            </button>
          </div>
          {t.definition && <p>{t.definition}</p>}
          {t.uid ? (
            <>
              <Quote term={t} />
              <div className="ds-actions">
                <TermButton name={t.cn} className="rv-link">
                  <BookOpen size={15} />
                  逐句拆解与互译
                </TermButton>
                <Link
                  className="rv-link"
                  onClick={() => {
                    try {
                      sessionStorage.setItem('studio.review.resume', 'terms')
                    } catch {}
                    from({ to: '/review', name: '返回项目评审' })
                  }}
                  to={lessonUrl(t.uid)}
                >
                  第 {t.uid} 课 · 现场对照
                  <ChevronRight size={15} />
                </Link>
              </div>
            </>
          ) : (
            t.tip && <p>{t.tip}</p>
          )}
          {t.id != null && (
            <Link to={'/lesson/' + t.id} className="rv-link">
              回看这节课 <ExternalLink size={13} />
            </Link>
          )}
        </div>
      ))}
    </Field>
  )
}

function IssueForm({ project, index, edit, invalid, update, selectIssue, terms, next }) {
  const [confirm, setConfirm] = useState(false)
  const issue = project.issues[index]
  const { method } = issue
  const add = () => {
    update({ issues: [...project.issues, newIssue()], index: project.issues.length })
    window.scrollTo(0, 0)
  }
  const field = (name) => ({
    name,
    value: issue[name] || '',
    invalid: invalid === name,
    onChange: (value) => edit({ [name]: value }),
  })
  return (
    <>
      <div className="rv-row">
        <h2>记录问题</h2>
        <button className="rv-link" onClick={add}>
          <Plus size={16} />
          添加问题
        </button>
      </div>
      <div className="rv-chips rv-issue-nav">
        {project.issues.map((item, i) => (
          <button key={i} aria-pressed={i === index} onClick={() => selectIssue(i)}>
            问题 {i + 1}
          </button>
        ))}
        {project.issues.length > 1 && (
          <button className="rv-icon" aria-label="删除当前问题" onClick={() => setConfirm(true)}>
            <Trash2 size={16} />
          </button>
        )}
      </div>
      {confirm && (
        <div className="rv-row rv-note">
          <span>删除问题 {index + 1}？</span>
          <button className="rv-link" onClick={() => setConfirm(false)}>
            取消
          </button>
          <button
            className="rv-link rv-danger"
            onClick={() => {
              update({ issues: project.issues.filter((_, i) => i !== index), index: Math.max(0, index - 1) })
              setConfirm(false)
            }}
          >
            确认删除
          </button>
        </div>
      )}
      <Field
        {...field('feeling')}
        label="最初的感受（可选）"
        hint="用自己的话记录直觉。关键词会关联可能的概念，需自行判断。"
        placeholder="例如，信息很多，但看不出重点。"
      />
      <Field {...field('location')} label="问题出在哪里？" placeholder="例如，评估结果页底部的操作区" />
      <Field
        {...field('evidence')}
        label="你看到了什么问题？"
        rows={3}
        hint="写下能在截图上指认的事实。若推测会影响用户，请标明还需验证。"
        placeholder="例如，三个按钮都是同样的深绿色、同样大，预约入口和保存结果一样显眼。"
      />
      <ConceptPicker issue={issue} edit={edit} terms={terms} invalid={invalid === 'terms'} />
      <Field
        {...field('alternative')}
        label="还有其他解释吗？（可选）"
        rows={2}
        placeholder="例如，可能是入口不显眼，也可能是首次使用者不理解服务名称。需要分别验证。"
      />
      <Field
        {...field('aim')}
        label="希望用户更容易做到什么？"
        placeholder="例如，让初次来访的家属一眼找到预约入口。"
      />
      <Field
        {...field('change')}
        label="你建议怎样改？"
        rows={3}
        placeholder="例如，保留预约的实心底色，查看机构换成描边按钮，保存结果改为带图标的文字按钮。"
      />
      <Field
        {...field('tradeoff')}
        rows={2}
        label="方案代价与保留条件（可选）"
        placeholder="例如，弱化次操作可能影响回访者。保留原入口，用回访任务验证。"
      />
      <Field name="tests" label="改完如何验收？" invalid={invalid === 'tests'}>
        <p className="rv-help">至少写一类。切换方式会保留已填内容，导出时一并收录。</p>
        <div className="rv-chips rv-methods">
          {methods.map(([label], j) => (
            <button key={label} aria-pressed={method === j} onClick={() => edit({ method: j })}>
              {issue.tests[j].trim() && <Check size={14} />}
              {label}
            </button>
          ))}
        </div>
        <p className="rv-help">{methods[method][1]}</p>
        <textarea
          rows={3}
          id="rv-tests"
          aria-invalid={invalid === 'tests'}
          value={issue.tests[method]}
          placeholder={methods[method][2]}
          onChange={(e) => edit({ tests: issue.tests.map((v, i) => (i === method ? e.target.value : v)) })}
        />
      </Field>
      <div className="rv-end">
        <button className="btn outline" onClick={add}>
          <Plus size={17} />
          再记一个问题
        </button>
        <button className="btn primary" onClick={next}>
          生成需求
        </button>
      </div>
    </>
  )
}

function Report({ project, update, selectIssue, notify, after, attach, busy }) {
  const [review, mode] = useState(0)
  const value = reportText(project, review === 1)
  const report = useRef(null)
  const [copied, setCopied] = useState(false)
  useEffect(() => setCopied(false), [value])
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      report.current.focus()
      report.current.select()
      try {
        if (!document.execCommand('copy')) throw new Error()
      } catch {
        notify('已选中全文，请手动复制。')
        return
      }
    }
    setCopied(true)
    notify(review ? '已复制包含人工复核的记录。' : '已复制需求，可以粘贴到 Codex。')
    setTimeout(() => setCopied(false), 2000)
  }
  function download() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([value], { type: 'text/markdown;charset=utf-8' }))
    a.download =
      project.title
        .replace(/[\\/:*?"<>|]/g, '-')
        .trim()
        .slice(0, 80) + (review ? '-复核记录.md' : '-整改需求.md')
    a.click()
    notify('已发起 Markdown 下载')
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
  }
  return (
    <>
      <h2>{review ? '人工复核记录' : '交给 Codex 的整改需求'}</h2>
      <Segments
        labels={['整改需求', '含复核记录']}
        value={review}
        choose={mode}
        aria="导出范围"
        className="rv-export-mode"
      />
      <p className="rv-help">仅导出文字。请确认已隐去敏感信息，再自行发送。</p>
      <textarea ref={report} className="rv-output" aria-label="生成的整改需求" value={value} readOnly />
      <div className="rv-actions">
        <button className="btn primary" onClick={copy}>
          {copied ? <Check size={18} /> : <Copy size={18} />}
          {copied ? '已复制' : review ? '复制复核记录' : '复制需求'}
        </button>
        <button className="btn outline" onClick={download}>
          <Download size={18} />
          导出 Markdown
        </button>
      </div>
      <section className="rv-verification">
        <h3>改完回来复核</h3>
        <ImageRevision after={after} attach={attach} busy={busy} project={project} />
        <p className="rv-help">
          确认实际验收条件再勾选。截图能辅助判断视觉变化，操作、接口和用户行为请分别实测。需要导出时选择「含复核记录」。
        </p>
        {project.issues.map((item, i) => (
          <div className="rv-verify" key={i}>
            <div className="rv-row">
              <label>
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={(e) =>
                    update({
                      issues: project.issues.map((p, j) =>
                        i === j ? { ...p, checked: e.target.checked } : p
                      ),
                    })
                  }
                />
                <b>
                  {i + 1}. {item.location}
                </b>
              </label>
              <button className="rv-link" onClick={() => selectIssue(i)}>
                <PencilLine size={15} />
                编辑
              </button>
            </div>
            {item.tests.map(
              (t, j) =>
                t.trim() && (
                  <p key={j}>
                    {methods[j][0]} · {t}
                  </p>
                )
            )}
            <Field
              name={'verify-' + i}
              label="复核依据与待办"
              rows={2}
              placeholder="观察到哪些变化？标出仍需实测的部分。"
              value={item.verifyNote || ''}
              onChange={(v) =>
                update({ issues: project.issues.map((p, j) => (i === j ? { ...p, verifyNote: v } : p)) })
              }
            />
          </div>
        ))}
      </section>
    </>
  )
}

function remember(id) {
  try {
    if (id) sessionStorage.setItem(currentKey, id)
    else sessionStorage.removeItem(currentKey)
  } catch {
    /* IndexedDB and session storage can have separate permissions. */
  }
}

export default function Review({ terms = [], notify }) {
  const [projects, setProjects] = useState([])
  const [active, setActive] = useState('')
  const [image, setImage] = useState(null)
  const [after, setAfter] = useState(null)
  const [mode, changeMode] = useState(0)
  const afterMemory = useRef(new Map())
  const [invalid, setInvalid] = useState('')
  const [busy, setBusy] = useState(true)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  const filesInMemory = useRef(new Map())
  const revision = useRef(0)
  const [testing, setTesting] = useState(false)
  const beforeUrl = useLocalUrl(testing ? image : null)
  const afterUrl = useLocalUrl(testing ? after : null)
  const project = projects.find((p) => p.id === active)
  const { step, index } = project || {}
  React.useLayoutEffect(() => {
    if (!invalid) return
    const field = document.getElementById('rv-' + invalid)
    field?.focus({ preventScroll: true })
    field?.scrollIntoView({ block: 'center' })
  }, [invalid, step, index])

  useEffect(() => {
    let cancelled = false
    async function restore() {
      try {
        const ids = (await keys()).filter((k) => typeof k === 'string' && k.startsWith(metadataKey))
        const saved = (
          await Promise.all((await getMany(ids)).filter((p) => p?.id && p.issues?.length).map(recover))
        ).sort((a, b) => b.updated - a.updated)
        if (cancelled) return
        setProjects(saved)
        let current
        try {
          current = sessionStorage.getItem(currentKey)
        } catch {
          return
        }
        if (saved.some((p) => p.id === current)) {
          const [file, afterFile] = await getMany([imageKey + current, afterKey + current])
          if (cancelled) return
          setImage(file)
          setAfter(afterFile || null)
          changeMode(afterFile ? 2 : 0)
          setActive(current)
        }
      } catch {
        if (!cancelled) setUnavailable(true)
      } finally {
        if (!cancelled) {
          setBusy(false)
          setLoading(false)
        }
      }
    }
    restore()
    return () => {
      cancelled = true
    }
  }, [])

  async function open(p) {
    setBusy(true)
    try {
      const original = filesInMemory.current.get(p.id) || (await get(imageKey + p.id))
      const other =
        afterMemory.current.get(p.id) ||
        (!filesInMemory.current.has(p.id) ? await get(afterKey + p.id) : null)
      setAfter(other || null)
      changeMode(other ? 2 : 0)
      setImage(original)
      setActive(p.id)
      remember(p.id)
      setInvalid('')
      window.scrollTo(0, 0)
    } catch {
      notify('浏览器无法读取这份评审，请检查存储权限后重试。')
    } finally {
      setBusy(false)
    }
  }

  async function remove(id) {
    try {
      if (!filesInMemory.current.has(id)) await delMany([metadataKey + id, imageKey + id, afterKey + id])
      try {
        localStorage.removeItem(pendingKey + id)
      } catch {
        /* Unavailable */
      }
      filesInMemory.current.delete(id)
      afterMemory.current.delete(id)
      setProjects((prev) => prev.filter((p) => p.id !== id))
      notify('已删除评审和截图。')
    } catch {
      notify('暂时无法删除，请检查浏览器存储权限。')
    }
  }

  async function create(file, example, fromBackup) {
    setBusy(true)
    const id = Date.now() + '-' + Math.random().toString(36).slice(2)
    const other = fromBackup?.revision || null
    const p = fromBackup
      ? { ...fromBackup.project, id, updated: Date.now() }
      : {
          id,
          example,
          updated: Date.now(),
          step: 0,
          index: 0,
          issues: [newIssue()],
          title: example ? '照护需求评估结果页' : file.name.replace(/\.[^.]+$/, ''),
          users: example ? '第一次为长辈找照护服务的家属' : '',
          task: example ? '读懂照护建议，并预约进一步咨询。' : '',
          keep: example ? '保留评估信息、保存结果、查看机构及预约咨询的功能和原有路径。' : '',
        }
    const firstGap = fromBackup && missing(p)
    if (firstGap && firstGap.step < p.step) {
      p.step = firstGap.step
      p.index = firstGap.index ?? 0
    }
    try {
      await setMany([
        [metadataKey + id, p],
        [imageKey + id, file],
        ...(other ? [[afterKey + id, other]] : []),
      ])
    } catch {
      filesInMemory.current.set(id, file)
      if (other) afterMemory.current.set(id, other)
      setUnavailable(true)
    }
    setProjects((prev) => [p, ...prev])
    setActive(id)
    setImage(file)
    setAfter(other)
    changeMode(other ? 2 : 0)
    if (fromBackup) notify('已打开独立副本，原有项目已保留。')
    setInvalid('')
    remember(id)
    setBusy(false)
    window.scrollTo(0, 0)
  }

  React.useLayoutEffect(() => {
    if (!project || step !== 1) return
    try {
      if (sessionStorage.getItem('studio.review.resume') === 'terms') {
        sessionStorage.removeItem('studio.review.resume')
        requestAnimationFrame(() => document.getElementById('rv-terms')?.scrollIntoView({ block: 'center' }))
      }
    } catch {}
  }, [active, step])
  async function attach(file) {
    if (busy) return
    setBusy(true)
    const next = {
      ...project,
      updated: Date.now(),
      clickTest: archiveClicks(project.clickTest, true),
      issues: project.issues.map((x) => ({ ...x, checked: false })),
    }
    try {
      const key = afterKey + project.id
      if (filesInMemory.current.has(project.id)) {
        if (file) afterMemory.current.set(project.id, file)
        else afterMemory.current.delete(project.id)
      } else {
        if (file)
          await setMany([
            [key, file],
            [metadataKey + project.id, next],
          ])
        else {
          await set(metadataKey + project.id, next)
          await delMany([key])
        }
      }
      setAfter(file)
      changeMode(file ? 2 : 0)
      setProjects((prev) => [next, ...prev.filter((p) => p.id !== next.id)])
      notify(file ? '已载入新版，原图和标注已保留。' : '已移除新版，复核状态已重置。')
      if (file)
        requestAnimationFrame(() => document.querySelector('.rv-preview')?.scrollIntoView({ block: 'start' }))
    } catch {
      notify('无法保存新版截图。请检查浏览器空间，原记录已保留。')
    } finally {
      setBusy(false)
    }
  }
  function update(patch) {
    setInvalid('')
    const p = { ...project, ...patch, updated: Date.now() }
    setProjects((prev) => [p, ...prev.filter((item) => item.id !== p.id)])
    if (filesInMemory.current.has(p.id)) return
    const version = ++revision.current
    setSaving(true)
    const clearStaged = stageEdit(p)
    set(metadataKey + p.id, p)
      .then(clearStaged)
      .catch(() => setUnavailable(true))
      .finally(() => {
        if (version === revision.current) setSaving(false)
      })
  }

  function edit(patch) {
    const changed = Object.keys(patch).some((k) => k !== 'method' && k !== 'mood')
    update({
      issues: project.issues.map((item, i) =>
        i === index ? { ...item, ...patch, checked: changed ? false : item.checked } : item
      ),
    })
  }

  function jump(to, selected = index) {
    const problem = missing(project)
    if (problem && problem.step < to) {
      update({ step: problem.step, index: problem.index ?? index })
      setInvalid(problem.field)

      return
    }
    update({ step: to, index: selected })
    window.scrollTo(0, 0)
  }

  function selectIssue(i) {
    if (step !== 1) jump(1, i)
    else update({ index: i })
  }

  function basics(name, label, placeholder, rows) {
    return (
      <Field
        {...{ name, label, rows, placeholder }}
        invalid={name === invalid}
        value={project[name] || ''}
        onChange={(value) =>
          update({
            [name]: value,
            issues: project.issues.map((item) => ({ ...item, checked: false })),
          })
        }
      />
    )
  }

  return (
    <div className="wrap review">
      {unavailable && (
        <p role="alert" className="rv-error rv-note">
          浏览器存储不可用或空间不足，可能无法保存改动。请在离开前备份项目，或复制文字需求。
        </p>
      )}
      {loading ? (
        <p role="status">正在读取本地评审…</p>
      ) : !project ? (
        <ImportScreen {...{ projects, create, remove, open, busy }} />
      ) : (
        <>
          <div className="rv-row rv-back">
            <button
              className="rv-link"
              disabled={busy}
              onClick={() => {
                setActive('')
                remember('')
                setImage(null)
                setAfter(null)
                changeMode(0)
                window.scrollTo(0, 0)
              }}
            >
              全部评审
            </button>
            <button
              type="button"
              className="rv-link"
              onClick={() => setTesting(true)}
              disabled={busy || !image}
            >
              <MousePointerClick size={16} />
              首点测试
            </button>
            <SaveProject {...{ project, image, after, busy, notify }} />
            <span>
              <LockKeyhole size={14} />
              {unavailable ? '保存受限' : saving ? '本地保存中…' : '已保存到本地'}
            </span>
          </div>
          {testing && beforeUrl && (!after || afterUrl) && (
            <FirstClick
              original={beforeUrl}
              revision={afterUrl}
              project={project}
              update={update}
              close={() => setTesting(false)}
            />
          )}
          <div className="rv-heading rv-row">
            <h1>{project.title || '未命名页面'}</h1>
            <nav aria-label="评审步骤" className="rv-steps">
              {steps.map((label, i) => (
                <button
                  key={i}
                  disabled={busy}
                  onClick={() => jump(i)}
                  aria-current={step === i ? 'step' : undefined}
                >
                  <span>{i < step ? <Check size={15} /> : i + 1}</span>
                  {label}
                </button>
              ))}
            </nav>
          </div>
          <div className="rv-work" inert={busy || undefined}>
            <Screenshot {...{ image, project, step, index, selectIssue, edit, after, mode, changeMode }} />
            <section className="rv-panel">
              {step === 0 && (
                <>
                  <h2>先说清页面要解决什么</h2>
                  <p className="rv-help">
                    {project.example
                      ? '教学模拟 · 业务数据为虚构，可调整预填的场景。'
                      : '请按实际产品填写。这里辅助人工评审，不会自动分析截图。'}
                  </p>
                  {basics('title', '页面名称', '例如，机构详情页')}
                  {basics('users', '谁在使用？', '例如，第一次为老人寻找照护机构的家属')}
                  {basics('task', '最重要的页面任务是什么？', '例如，确认服务是否合适，再预约参观。', 2)}
                  {basics(
                    'keep',
                    '哪些内容和功能必须保留？',
                    '例如，保留完整的费用说明、机构地址和咨询入口，不改变预约流程。',
                    3
                  )}
                  {basics(
                    'constraints',
                    '平台和工程限制（可选）',
                    '例如，微信小程序，需支持大字号，保持现有 API 与埋点。',
                    2
                  )}
                  <div className="rv-end">
                    <button className="btn primary" onClick={() => jump(1)}>
                      开始标注 <MapPin size={17} />
                    </button>
                  </div>
                </>
              )}
              {step === 1 && (
                <IssueForm
                  key={index}
                  {...{ project, index, edit, invalid, update, selectIssue, terms }}
                  next={() => jump(2)}
                />
              )}
              {step === 2 && <Report {...{ project, update, selectIssue, notify, after, attach, busy }} />}
            </section>
          </div>
        </>
      )}
    </div>
  )
}

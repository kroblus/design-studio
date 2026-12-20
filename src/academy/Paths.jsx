import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  FlaskConical,
  Route,
  NotebookPen,
  ClipboardList,
  Download,
  ScanEye,
  Check,
  CornerDownRight,
  PenLine,
} from 'lucide-react'
import { pad, unitById } from './data'
import { briefs, projects } from './cases'
import { labKey, tracks, trackFor, activeTrack, linkFor } from './tracks'
import { useRecord, useStudy, saveText } from './state'
import { Dialog, FieldFor, Intro, Copy } from './UIKit'
import './paths.css'

const pageName = (p) => '/paths/' + p.id
const noteAt = (study, track, i) => study.labs[labKey(track.id, i)]?.draft?.trim() || ''
function activity(step) {
  const [section, slug] = step[0].split('/').slice(1)
  if (section === 'study') return [BookOpen, '第 ' + pad(slug) + ' 课', unitById(+slug).title]
  if (section === 'practice') {
    const b = [...briefs, ...projects].find((v) => v.id === slug)
    return [ClipboardList, b.inspect ? '综合项目' : '独立诊断', b.title]
  }
  const [lab, ch] = slug.split('?item=')
  return [
    FlaskConical,
    lab === 'list'
      ? '列表实验'
      : lab === 'mood'
        ? '风格实验'
        : lab === 'audit'
          ? '代码评审 ' + pad(ch)
          : '设计体系 ' + pad(ch),
    step[1],
  ]
}
function exportNotes(study, track) {
  return [
    '# ' + track.title,
    '个人设计决策记录 · 教学情境，业务数据为虚构',
    track.brief,
    '## 交付目标',
    track.output,
    ...track.steps.flatMap(([path, name, question], i) => {
      const [, kind, page] = activity(track.steps[i])
      return [
        '## ' + pad(i + 1) + ' ' + name,
        kind + ' · ' + page,
        question,
        noteAt(study, track, i) || '待补充',
      ]
    }),
    '复核提醒　单独核实哪些结论是界面观察，哪些仍需程序测试或用户参与。',
  ].join('\n\n')
}
function resume(study) {
  const recent = Object.entries(study.labs)
    .filter(([id, v]) => id.startsWith('trail-') && v.draft?.trim())
    .sort((a, b) => b[1].when - a[1].when)
  return trackFor(recent[0]?.[0]?.split('-')[1]) || tracks[0]
}
function Note({ track, at, inline = false }) {
  const { study } = useStudy()
  const [entry, write] = useRecord('labs', labKey(track.id, at))
  const previous = at ? noteAt(study, track, at - 1) : ''
  const [path, step, question] = track.steps[at]
  const next = track.steps[at + 1]
  const original = path.startsWith('/study/')
    ? study.course[path.slice(7)]
    : path.startsWith('/practice/')
      ? study.tasks[path.slice(10)]
      : null
  const extract = original?.revised || original?.draft || original?.observed
  return (
    <div className="pt-note ds-prose">
      <p className="pt-id">
        {track.short}　{pad(at + 1)} / {track.steps.length}
      </p>
      <h3>{step}</h3>
      {previous && (
        <details className="pt-copy">
          <summary>上一步的判断 · {track.steps[at - 1][1]}</summary>
          <p>{previous}</p>
        </details>
      )}
      <p>{question}</p>
      {extract && (
        <details className="pt-copy">
          <summary>回看这项练习里写过的内容</summary>
          <p>{extract}</p>
        </details>
      )}
      <FieldFor
        entry={entry}
        write={write}
        name="draft"
        title="我的决定和依据"
        rows={5}
        placeholder="用两三句话写下准备采用的做法、保留的约束与还需验证的假设。"
      />
      <p className="ds-small ds-muted">自动保存在本机。八步记录可在路线页一起导出。</p>
      <div className="ds-actions">
        {inline && (
          <Link className="ds-btn" to={linkFor(track, at)}>
            进入这一步
          </Link>
        )}
        <Link className="ds-btn primary" to={next ? linkFor(track, at + 1) : pageName(track)}>
          {next ? '下一步 · ' + next[1] : '回看并导出整条路线'}
          <ArrowRight size={16} />
        </Link>
        {!inline && next && (
          <Link className="ds-link" to={pageName(track)}>
            路线总览
          </Link>
        )}
      </div>
    </div>
  )
}
function openLink(track, n) {
  return n < track.steps.length ? linkFor(track, n) : pageName(track)
}
export function TrailRibbon({ bottom = false }) {
  const { pathname, search } = useLocation()
  const { study } = useStudy()
  const current = activeTrack(pathname, search)
  const [editing, open] = useState(false)
  if (!current) return null
  const { track, at } = current
  const [, name, question] = track.steps[at]
  const next = track.steps[at + 1]
  const saved = !!noteAt(study, track, at)
  return (
    <aside
      className={'pt-ribbon' + (bottom ? ' pt-bottom' : '')}
      aria-label={bottom ? '路线复盘' : '项目路线'}
    >
      <div>
        <div className="pt-tool">
          <Link to={pageName(track)}>
            <Route size={17} />
            {track.short}
          </Link>
          <ChevronRight size={14} />
          <b>
            {at + 1} / {track.steps.length}　{name}
          </b>
          <button className="ds-link" type="button" onClick={() => open(true)}>
            <NotebookPen size={16} />
            {saved ? '回看路线笔记' : '写路线笔记'}
          </button>
          <Link className="ds-quiet" to={openLink(track, at + 1)}>
            {next ? '路线下一步' : '导出整条路线'}
            <ArrowRight size={15} />
          </Link>
        </div>
        <p>{question}</p>
      </div>
      {editing && (
        <Dialog title="路线笔记" close={() => open(false)}>
          <Note track={track} at={at} />
        </Dialog>
      )}
    </aside>
  )
}

function MapDetail({ track }) {
  const { study } = useStudy()
  const [memo, show] = useState(null)
  const filled = track.steps.map((_, i) => !!noteAt(study, track, i))
  const n = filled.filter(Boolean).length
  const start = filled.indexOf(false)
  const document = exportNotes(study, track)
  return (
    <article className="pt-detail">
      <div className="pt-context">
        <h2>{track.title}</h2>
        <p>{track.brief}</p>
        <div>
          <CornerDownRight size={16} />
          <p>
            <b>预期交付　</b>
            {track.output}
          </p>
        </div>
      </div>
      <div className="ds-between pt-advance">
        {start >= 0 ? (
          <Link to={linkFor(track, start)} className="ds-btn primary">
            {n ? '继续 · ' : '从这里开始 · '}
            {track.steps[start][1]}
            <ArrowRight size={16} />
          </Link>
        ) : (
          <span className="ds-actions">
            <Check size={17} />
            八步均有决策记录
          </span>
        )}
        <div className="ds-actions">
          <span>{n} / 8 条笔记</span>
          <button
            type="button"
            className="ds-link"
            disabled={!n}
            onClick={() => saveText(document, track.short + '-决策记录.md')}
          >
            <Download size={16} />
            导出决策记录
          </button>
        </div>
      </div>
      <ol className="pt-route">
        {track.steps.map((stage, i) => {
          const [Icon, label, original] = activity(stage)
          const note = noteAt(study, track, i)
          return (
            <li key={i}>
              <Link to={linkFor(track, i)}>
                <span className={'pt-digit ' + (note ? 'pt-done' : '')}>
                  {note ? <Check size={17} /> : pad(i + 1)}
                </span>
                <div>
                  <div className="pt-title">
                    <h3>{stage[1]}</h3>
                    <span>
                      <Icon size={15} />
                      {label}
                    </span>
                  </div>
                  <p>{stage[2]}</p>
                  {original !== stage[1] && <small>到《{original}》中验证</small>}
                </div>
                <ChevronRight size={18} />
              </Link>
              <div className="pt-response">
                <button type="button" className="ds-quiet" onClick={() => show(i)}>
                  <PenLine size={15} />
                  {note ? '编辑判断' : '记录判断'}
                </button>
                {note && <p>{note}</p>}
              </div>
            </li>
          )
        })}
      </ol>
      <div className="ds-between pt-finish">
        <Link className="ds-btn primary" to="/review">
          <ScanEye size={17} />
          用自己的截图复核
        </Link>
        {!!n && <Copy value={document} label="复制整份决策记录" />}
      </div>
      <p className="ds-small ds-muted">
        路线统计已填写的判断，不会自动完成课程或训练，也不会复制你的项目评审资料。
      </p>
      {memo != null && (
        <Dialog title="路线笔记" close={() => show(null)}>
          <Note track={track} at={memo} inline />
        </Dialog>
      )}
    </article>
  )
}
export default function Paths({ param }) {
  const { study } = useStudy()
  const navigate = useNavigate()
  const active = trackFor(param) || resume(study)
  return (
    <div className="ds-page pt-page">
      <Intro
        title="项目研习路线"
        extra={
          <Link className="ds-quiet" to={'/study/' + study.last}>
            <BookOpen size={17} />
            回到课程
          </Link>
        }
      >
        带着一次具体改版去学。每一步都给下一步提供一个决定，最后带走一份能复查的设计记录。
      </Intro>
      <div className="pt-grid">
        <label className="pt-picker">
          <span>选择开发任务</span>
          <select
            className="ds-select"
            value={active.id}
            onChange={(e) => navigate('/paths/' + e.target.value)}
          >
            {tracks.map((t, i) => (
              <option value={t.id} key={t.id}>
                {pad(i + 1)}　{t.short}
              </option>
            ))}
          </select>
        </label>
        <nav aria-label="按任务选择路线">
          {tracks.map((track, i) => (
            <Link
              key={track.id}
              to={pageName(track)}
              aria-current={active.id === track.id ? 'page' : undefined}
            >
              <span>{pad(i + 1)}</span>
              {track.short}
              <ChevronRight size={15} />
            </Link>
          ))}
        </nav>
        <MapDetail track={active} key={active.id} />
      </div>
    </div>
  )
}

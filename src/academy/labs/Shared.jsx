import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, Pin, PinOff, RotateCcw, Check } from 'lucide-react'
import { Save, IconButton, CheckList, ExportBar, UnitLink, FieldFor } from '../UIKit'
import { useStudy } from '../state'
export function LabTitle({ title, children, store }) {
  return (
    <>
      <div className="ds-between lb-crumb">
        <Link className="ds-quiet" to="/lab">
          <ChevronLeft size={16} />
          设计实验室
        </Link>
        {store && <Save area="labs" id={store} />}
      </div>
      <h1>{title}</h1>
      <p className="lb-lead">{children}</p>
    </>
  )
}
export function Board({ preview, toolbar, foot, tabs, tab, choose, children, reset }) {
  const [pin, lock] = useState(false)
  return (
    <div className="lb-bench">
      <div className={'lb-visual' + (pin ? ' pinned' : '')}>
        <div className="ds-between lb-tools">
          {toolbar}
          <div className="ds-actions lb-quick-actions">
            <IconButton label="还原初始参数" onClick={reset}>
              <RotateCcw size={16} />
            </IconButton>
            <IconButton
              className="lb-pin"
              label={pin ? '取消固定预览' : '固定预览'}
              aria-pressed={pin}
              onClick={() => lock(!pin)}
            >
              {pin ? <PinOff size={16} /> : <Pin size={16} />}
            </IconButton>
          </div>
        </div>
        {preview}
        <div className="lb-foot">{foot}</div>
      </div>
      <div className="lb-settings">
        <nav aria-label="设置分区" className="lb-tabs">
          {tabs.map((t, i) => (
            <button key={t} type="button" aria-pressed={tab === i} onClick={() => choose(i)}>
              {t}
            </button>
          ))}
        </nav>
        {children}
      </div>
    </div>
  )
}
export function Options({ label, options, value, onChange, help }) {
  return (
    <div className="lb-options">
      <div className="lb-option-label">{label}</div>
      <div className="ds-tags" role="group" aria-label={label}>
        {options.map((s, i) => (
          <button key={s} type="button" aria-pressed={value === i} onClick={() => onChange(i)}>
            {s}
          </button>
        ))}
      </div>
      {help && <p>{help}</p>}
    </div>
  )
}
export function Range({ label, min, max, step = 1, unit = 'px', value, set }) {
  return (
    <label className="lb-range">
      <span className="ds-between">
        {label}
        <output>
          {value} {unit}
        </output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        aria-label={label}
        value={value}
        onChange={(e) => set(+e.target.value)}
      />
    </label>
  )
}
export function LabReflection({ entry, write, title, question, detail, checks, units, extra }) {
  const { notify } = useStudy()
  const report = [
    '# ' + title,
    question,
    '## 本次选择',
    detail,
    '## 选择理由与取舍',
    entry.draft || '待补充',
    '## 我的验收要求',
    entry.note || '待补充',
    '## 参考检查（教学建议，实施前核实场景）',
    checks.join('\n\n'),
  ].join('\n\n')
  function save() {
    const history = entry.history || []
    if (history[0]?.snapshot !== report)
      write({ passed: true, history: [{ snapshot: report, when: Date.now() }, ...history].slice(0, 25) })
    notify('已保存本次实验记录')
  }
  return (
    <div className="ds-prose lb-reflect">
      <p className="ds-prompt">{question}</p>
      <FieldFor
        entry={entry}
        write={write}
        name="draft"
        title="你的判断与取舍"
        placeholder="写出目标、依据、改动范围和代价。"
      />
      <FieldFor
        entry={entry}
        write={write}
        name="note"
        title="如何检验"
        placeholder="把可以测量的条件、评审依据和需要观察的行为分开写。"
      />
      <details className="lb-hint">
        <summary>对照验证建议</summary>
        <CheckList items={checks} heading="三类验证各自说明什么" />
      </details>
      <div className="ds-actions lb-store">
        <button
          type="button"
          className="ds-btn"
          disabled={!entry.draft?.trim() || !entry.note?.trim()}
          onClick={save}
        >
          <Check size={16} />
          存为实验版本
        </button>
        <ExportBar value={report} name={title} />
      </div>
      {entry.history?.length > 0 && (
        <details className="ds-prior">
          <summary>历史实验 · {entry.history.length} 份</summary>
          {entry.history.map((h, i) => (
            <details key={h.when}>
              <summary>{new Date(h.when).toLocaleString('zh-CN')}</summary>
              <p className="lb-record">{h.snapshot}</p>
              <ExportBar value={h.snapshot} name={title + '-' + (entry.history.length - i)} />
            </details>
          ))}
        </details>
      )}
      <h3>继续追问</h3>
      {units.map((id) => (
        <UnitLink key={id} id={id} />
      ))}
      {extra}
    </div>
  )
}

import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bookmark,
  Check,
  Copy as CopyIcon,
  Download,
  X,
  ExternalLink,
  ClipboardCheck,
  UsersRound,
  ScanEye,
  Ruler,
  BookOpenText,
  Info,
} from 'lucide-react'
import { getTerm, terms, unitById, lessonUrl, pad, checkNames } from './data'
import { useStudy, saveText } from './state'

export function Dialog({ title, children, close, mode = 'drawer', head, autoFocus, className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    el.showModal()
    if (autoFocus) el.querySelector(autoFocus)?.focus()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className={'ds-dialog ds-' + mode + ' ' + className}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="ds-dialog-in">
        <div className="ds-dhead">
          <h2>{title}</h2>
          <div>
            {head}
            <IconButton label="关闭" onClick={close}>
              <X size={20} />
            </IconButton>
          </div>
        </div>
        <div className="ds-dbody">{children}</div>
      </div>
    </dialog>
  )
}
export function IconButton({ label, children, className = '', ...props }) {
  return (
    <button type="button" className={'ds-icon ' + className} aria-label={label} title={label} {...props}>
      {children}
    </button>
  )
}
export function Save({ area, id, short = false }) {
  const { mark, study } = useStudy()
  const on = !!study[area]?.[id]?.mark
  return (
    <button
      className={'ds-quiet save-btn' + (short ? ' ds-icon' : '')}
      type="button"
      title={on ? '取消收藏' : '收藏'}
      aria-label={on ? '取消收藏' : '收藏'}
      aria-pressed={on}
      onClick={() => mark(area, id)}
    >
      <Bookmark size={18} fill={on ? 'currentColor' : 'none'} />
      {!short && <span>{on ? '取消收藏' : '收藏'}</span>}
    </button>
  )
}
export function CheckList({ items, heading = '怎样验收' }) {
  return (
    <div className="ds-verify">
      <h3>
        <ClipboardCheck size={18} />
        {heading}
      </h3>
      {items.map((v, i) => {
        const Icon = [Ruler, ScanEye, UsersRound][i]
        return (
          <div key={i}>
            <b>
              <Icon size={16} />
              {checkNames[i]}
            </b>
            <p>{v}</p>
          </div>
        )
      })}
    </div>
  )
}
export function Copy({ value, label = '复制', className = 'ds-quiet' }) {
  const { notify } = useStudy()
  const [copied, set] = useState(false),
    [manual, show] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      set(true)
      notify('已复制到剪贴板')
      setTimeout(() => set(false), 1800)
    } catch {
      show(true)
    }
  }
  return (
    <>
      <button type="button" className={className} disabled={!value?.trim()} onClick={copy}>
        {copied ? <Check size={16} /> : <CopyIcon size={16} />}
        {copied ? '已复制' : label}
      </button>
      {manual && (
        <Dialog title="手动复制" mode="popup" close={() => show(false)}>
          <p>浏览器限制了直接写入剪贴板，选中下方内容即可复制。</p>
          <textarea
            className="ds-input"
            readOnly
            rows={8}
            autoFocus
            onFocus={(e) => e.target.select()}
            value={value}
            aria-label="待复制的文本"
          />
        </Dialog>
      )}
    </>
  )
}
export function ExportBar({ value, name = '评审记录' }) {
  const { notify } = useStudy()
  return (
    <div className="ds-actions">
      <Copy className="ds-btn primary" label="复制需求" value={value} />
      <button
        className="ds-btn"
        onClick={() => {
          saveText(value, name + '.md')
          notify('已发起 Markdown 下载')
        }}
      >
        <Download size={17} />
        导出 Markdown
      </button>
    </div>
  )
}
export function Field({ title, help, rows = 3, value = '', set, placeholder = '', className = '', ...rest }) {
  return (
    <label className={'ds-field ' + className}>
      <span>{title}</span>
      {help && <small>{help}</small>}
      <textarea
        className="ds-input"
        rows={rows}
        value={value}
        onChange={(e) => set(e.target.value)}
        placeholder={placeholder}
        {...rest}
      />
    </label>
  )
}
export function FieldFor({ entry, write, name, ...rest }) {
  return <Field value={entry[name] || ''} set={(v) => write({ [name]: v })} {...rest} />
}
export function TermButton({ name, context, children, className = 'ds-term-link' }) {
  const { open } = useStudy()
  if (!getTerm(name)) return children || name
  return (
    <button type="button" className={className} onClick={() => open({ type: 'term', name, context })}>
      {children || name}
    </button>
  )
}
const rx = new RegExp(
  '(' +
    terms
      .filter((t) => !['重复', '排序', '对比', '断点', '字号', '导航', '操作成本'].includes(t.cn))
      .map((t) => t.cn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .sort((a, b) => b.length - a.length)
      .join('|') +
    ')',
  'g'
)
export function Gloss({ children, except }) {
  if (typeof children !== 'string') return children
  const seen = new Set()
  return children.split(rx).map((x, i) => {
    if (i % 2 === 0 || seen.has(x) || x === except) return x
    seen.add(x)
    return <TermButton key={i} name={x} />
  })
}
export function Quote({ term }) {
  return (
    <blockquote className="ds-quote">
      {term.paragraph.split(term.cn).map((s, i) => (
        <React.Fragment key={i}>
          {i > 0 && <mark>{term.cn}</mark>}
          {s}
        </React.Fragment>
      ))}
    </blockquote>
  )
}
export function TermFull({ term }) {
  return (
    <>
      <p className="ds-term-plain">{term.plain}</p>
      <h4>在评审里怎么说</h4>
      <Quote term={term} />
      <h4>逐句拆解</h4>
      <dl className="ds-parse">
        {term.unpack.map(([q, meaning], i) => (
          <div key={i}>
            <dt>{q}</dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
      <div className="ds-info">
        <Info size={17} />
        <p>
          <Gloss except={term.cn}>{term.distinguish}</Gloss>
        </p>
      </div>
      <div className="ds-between">
        <h4>写给开发者</h4>
        <Copy value={term.request} />
      </div>
      <p>{term.request}</p>
    </>
  )
}
export function UnitLink({ id, why, onClick, className = '', short = false, part }) {
  const u = unitById(id)
  if (!u) return null
  return (
    <Link className={'ds-unit-link ' + className} onClick={onClick} to={lessonUrl(id, part)}>
      <span className="ds-num">{pad(id)}</span>
      <div>
        <b>{u.title}</b>
        {why && <p>{why}</p>}
      </div>
      {!short && <BookOpenText size={16} />}
    </Link>
  )
}
export function Intro({ title, children, extra }) {
  return (
    <div className="ds-intro">
      <div>
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
      {extra}
    </div>
  )
}
export function Segments({ labels, value, choose, aria = '切换方案', className = '' }) {
  return (
    <div className={'ds-segment ' + className} role="group" aria-label={aria}>
      {labels.map((s, i) => (
        <button key={i} type="button" aria-pressed={value === i} onClick={() => choose(i)}>
          {s}
        </button>
      ))}
    </div>
  )
}
export function SimNote({ children }) {
  return <p className="ds-simnote">{children || '教学模拟 · 业务数据均为虚构'}</p>
}
export function CodeBlock({ code, title = '实现示例' }) {
  return (
    <div className="ds-code">
      <div className="ds-between">
        <span>{title}</span>
        <Copy label="复制代码" value={code} />
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  )
}
export function External({ href, children }) {
  return (
    <a className="ds-ext" href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <ExternalLink size={14} />
    </a>
  )
}

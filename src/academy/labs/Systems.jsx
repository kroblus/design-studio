import { contrast } from '../colorMath'
import React, { useId, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, CircleCheck, Clock3, ArrowRight, CloudOff } from 'lucide-react'
import studies from './studies'
import CaseNav from './CaseNav'
import { LabTitle, LabReflection } from './Shared'
import { Segments, Save, CodeBlock, Gloss, External } from '../UIKit'

import { useRecord } from '../state'
import './casebook.css'
import './systems.css'

function PaletteStudy() {
  const [mode, set] = useState(0)
  const [broken, toggle] = useState(false)
  const bg = mode ? '#bad1ff' : '#154e9e',
    fg = mode && !broken ? '#002d5c' : '#ffffff'
  const rgb = (s) => s.match(/[a-f0-9]{2}/gi).map((x) => parseInt(x, 16))
  const ratio = contrast(rgb(fg), rgb(bg))
  return (
    <>
      <Segments labels={['浅色主题', '深色主题']} value={mode} choose={set} />
      <div className={'sy-preview sy-center' + (mode ? ' sy-dark' : '')}>
        <span aria-label="示意按钮" style={{ background: bg, color: fg }} className="sy-tag">
          申请参观
        </span>
        <p>
          primary　{bg}
          <br />
          on-primary　{fg}
        </p>
        <strong>对比度约 {ratio.toFixed(2)}∶1</strong>
      </div>
      <label className="sy-choice">
        <input
          type="checkbox"
          checked={broken}
          onChange={(e) => {
            toggle(e.target.checked)
            if (e.target.checked) set(1)
          }}
        />
        深色主题遗漏前景映射
      </label>
      <p className="lb-caption">
        按 W3C 相对亮度计算。阈值判断使用原始比值，当前颜色对{ratio < 4.5 ? '未达到' : '达到'}普通正文 4.5∶1。
        <External href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html">
          查看计算依据
        </External>
      </p>
    </>
  )
}
function Errors() {
  const [values, change] = useState(['', '']),
    [bad, warn] = useState([])
  const top = useRef(null),
    refs = useRef([])
  const labels = ['联系人称呼', '参观时段']
  const messages = ['请填写联系人称呼', '请填写一个希望参观的时段']
  const [state, set] = useState('')
  const key = useId()
  function simulate(e) {
    e.preventDefault()
    const errors = values.map((x, i) => (!x.trim() ? i : -1)).filter((i) => i >= 0)
    warn(errors)
    set(errors.length ? '' : '两项都已填写。演示结束，没有发送数据。')
    if (errors.length) requestAnimationFrame(() => top.current?.focus())
  }
  return (
    <form onSubmit={simulate}>
      <p className="lb-caption">留空提交，再尝试从错误摘要回到输入处。请用虚构内容。</p>
      {bad.length > 0 && (
        <div className="sy-errors" ref={top} role="group" tabIndex="-1" aria-label="错误摘要">
          <b>还需修改 {bad.length} 处</b>
          {bad.map((i) => (
            <button type="button" key={i} onClick={() => refs.current[i]?.focus()}>
              {messages[i]}
            </button>
          ))}
        </div>
      )}
      {labels.map((s, i) => (
        <label className="ds-field" key={s}>
          <span>{s}</span>
          <input
            ref={(el) => (refs.current[i] = el)}
            className="ds-input"
            aria-describedby={bad.includes(i) ? key + '-' + i : undefined}
            aria-invalid={bad.includes(i)}
            value={values[i]}
            onChange={(e) => {
              change(values.map((v, j) => (i === j ? e.target.value : v)))
              set('')
            }}
          />
          {bad.includes(i) && (
            <span id={key + '-' + i} className="ds-error">
              {messages[i]}
            </span>
          )}
        </label>
      ))}
      <button type="submit" className="ds-btn">
        模拟提交
      </button>
      <p role="status">{state}</p>
    </form>
  )
}
function TableStudy() {
  const [check, put] = useState([1])
  const [msg, say] = useState('')
  const labels = ['许女士 · 短期托养', '张先生 · 双人间咨询', '赵女士 · 参观预约']
  function toggle(i) {
    put(check.includes(i) ? check.filter((v) => v !== i) : [...check, i])
    say('')
  }
  return (
    <>
      <div className="sy-toolbar">
        {check.length ? (
          <>
            <b>已选 {check.length} 项</b>
            <button onClick={() => say('拟转派　' + check.map((i) => labels[i]).join('、'))}>
              预览批量转派
            </button>
            <button
              onClick={() => {
                put([])
                say('')
              }}
            >
              取消
            </button>
          </>
        ) : (
          <b>未处理咨询</b>
        )}
      </div>
      {labels.map((l, i) => (
        <div className="sy-pair" key={i}>
          <label className="sy-choice">
            <input checked={check.includes(i)} type="checkbox" onChange={() => toggle(i)} />
            {l}
          </label>
          <button className="sy-text-btn" disabled={check.length > 0} onClick={() => say('拟转派　' + l)}>
            单条转派
          </button>
        </div>
      ))}
      <p className="sy-caption" role="status">
        {msg || '勾选记录，再试着操作单行。取消选择后可恢复。'}
      </p>
    </>
  )
}
function Trial({ index }) {
  const [v, set] = useState(0)
  const [selected, check] = useState(-1)
  const [flag, change] = useState(false)
  const [open, show] = useState(false)
  const choice = (labels) => <Segments aria="切换设计条件" labels={labels} value={v} choose={set} />
  const branded = v ? '#16765a' : '#2258a8'
  const alternatives = ['独立完成', '需要协助', '还不了解']
  switch (index) {
    case 0:
      return (
        <>
          {choice(['默认字号', '150%', '200%'])}
          <div className="sy-preview" style={{ fontSize: [1, 1.5, 2][v] + 'rem' }}>
            {['松柏颐养中心', '春晖护理中心'].map((s, i) => (
              <div className={'sy-cost ' + (v ? 'stack' : '')} key={s}>
                <b>{s}</b>
                <strong>{i ? '3,800' : '3,500'} 元 / 月起</strong>
                <small>双人间，护理费需另行评估</small>
              </div>
            ))}
          </div>
          <p className="lb-caption">字号放大时，从横排改为纵排。读一遍，判断附加费用属于哪条。</p>
        </>
      )
    case 1:
      return <PaletteStudy />
    case 2:
      return <TableStudy />
    case 3:
      return (
        <>
          {choice(['统一占位', '按业务区分'])}
          <div className="sy-preview">
            <b>项目费用 · 机构报价</b>
            {['松柏 · 接送', '湖滨 · 接送', '和悦 · 接送', '溪畔 · 接送'].map((s, i) => (
              <div className="sy-pair" key={s}>
                <span>{s}</span>
                <b>{!v && i < 3 ? '–' : ['0 元', '尚未上报', '不提供此服务', '70 元 / 次'][i]}</b>
              </div>
            ))}
          </div>
          <button className="ds-link" onClick={() => show(!open)}>
            {open ? '收起原始字段' : '核对原始字段'}
          </button>
          {open && (
            <CodeBlock
              title="模拟接口，依次四行"
              code={
                '{ offered: true, cost: 0 }\n{ offered: true, cost: null }\n{ offered: false, cost: null }\n{ offered: true, cost: 70 }'
              }
            />
          )}
        </>
      )
    case 4:
      return (
        <>
          {choice(['海蓝品牌', '青绿品牌'])}
          <div className="sy-preview" style={{ filter: flag ? 'grayscale(1)' : '' }}>
            <strong style={{ color: branded }}>我的参观计划</strong>
            <div className="sy-pair">
              <span>松柏颐养中心</span>
              <b style={{ color: '#965510' }}>
                <Clock3 size={16} />
                待确认
              </b>
            </div>
            <div className="sy-pair">
              <span>春晖护理中心</span>
              <b style={{ color: '#166348' }}>
                <CircleCheck size={16} />
                已确认
              </b>
            </div>
            <span className="sy-tag" style={{ background: branded, color: '#fff' }}>
              查看进度
            </span>
          </div>
          <label className="sy-choice">
            <input type="checkbox" checked={flag} onChange={(e) => change(e.target.checked)} />
            在灰度下观察
          </label>
        </>
      )
    case 5:
      return (
        <>
          {choice(['共享一个值', '按语义分开'])}
          <label className="sy-choice">
            <input type="checkbox" checked={flag} onChange={(e) => change(e.target.checked)} />
            降低选中背景强度
          </label>
          <div className="sy-preview">
            <div
              className="sy-pair"
              style={{
                background: flag ? '#e7eefc' : '#164a93',
                color: flag ? '#154277' : 'white',
                padding: 12,
              }}
            >
              <b>
                <Check size={16} />
                松柏颐养中心
              </b>
              <span>已选</span>
            </div>
            <span style={{ textDecoration: 'underline', color: flag && !v ? '#e7eefc' : '#164a93' }}>
              查看服务说明
            </span>
          </div>
          <CodeBlock
            title="自定义属性 · 示例"
            code={
              v
                ? '--link: #164a93;\n--selected-bg: ' + (flag ? '#e7eefc' : '#164a93') + ';'
                : '--shared: ' +
                  (flag ? '#e7eefc' : '#164a93') +
                  ';\n--link: var(--shared);\n--selected-bg: var(--shared);'
            }
          />
        </>
      )
    case 6:
      return <Errors />
    case 7:
      return (
        <>
          {choice(['按题号', '按阶段'])}
          <div className="sy-preview">
            <b>{v ? '第 2 / 3 阶段 · 照护安排' : '第 4 / ' + (flag ? '8' : '6') + ' 题'}</b>
            <progress value={v ? 2 : 4} max={v ? 3 : flag ? 8 : 6} aria-label="当前进度" />
            <p>是否需要夜间照护？</p>
            <label className="sy-choice">
              <input type="checkbox" checked={flag} onChange={(e) => change(e.target.checked)} />
              需要进一步评估
            </label>
            <small>{flag ? '接下来多两题，了解照护时段与协助方式。' : '按现有信息继续。'}</small>
          </div>
          <p className="lb-caption">
            勾选后检查分母和进度条。把题数改成阶段数，什么保持稳定，又会失去哪些信息？
          </p>
        </>
      )
    case 8:
      return (
        <>
          {choice(['一项缺货', '全量同步失败'])}
          <div className="sy-preview">
            <b>今日商品</b>
            {!!v && (
              <div className="sy-error-block">
                <b>
                  <CloudOff size={16} />
                  本批库存未同步
                </b>
                <p>目前显示上次保存的数据。</p>
              </div>
            )}
            {['白瓷杯', '橡木托盘', '咖啡匙'].map((n, i) => (
              <div className="sy-pair" key={n}>
                {n}
                <span>{!v && i === 1 ? '缺货 · 请补货' : 8 - i + ' 件'}</span>
              </div>
            ))}
          </div>
          <p className="lb-caption">状态样例。注意异常放在表上方还是某一行里，以及它影响了哪些商品。</p>
        </>
      )
    default:
      return (
        <>
          <div className="sy-preview">
            <b>长辈进餐时需要协助吗？</b>
            <div role="radiogroup" aria-label="进餐协助">
              {alternatives.map((label, i) => (
                <label className="sy-pair" key={label}>
                  {label}
                  <input type="radio" name="sy-answer" checked={selected === i} onChange={() => check(i)} />
                </label>
              ))}
            </div>
            <div className="sy-answer" role="status">
              当前值　<code>{['independent', 'help', 'unknown'][selected] || 'null（未答）'}</code>
            </div>
          </div>
          <button type="button" className="ds-link" onClick={() => check(-1)}>
            恢复未答
          </button>
          <p className="lb-caption">网页模拟单选行。选择“还不了解”，再与未答对比。数值是教学接口约定。</p>
        </>
      )
  }
}
function StudyArticle({ index }) {
  const item = studies[index]
  const id = 'system-' + (index + 1)
  const [entry, write] = useRecord('labs', id)
  return (
    <article className="cb-article">
      <div className="ds-between">
        <b className="cb-kicker">
          {item.name}　/　{item.label}
        </b>
        <Save area="labs" id={id} />
      </div>
      <h2>{item.title}</h2>
      <div className="sy-grid">
        <div className="sy-play">
          <b className="cb-sample-title">教学推演 · 虚构数据</b>
          <Trial index={index} />
        </div>
        <div className="ds-prose sy-study">
          <h3>官方资料怎么说</h3>
          <p>
            <Gloss>{item.rule}</Gloss>
          </p>
          <External href={item.href}>{item.source}</External>
          <h3>迁移到自己的产品</h3>
          <p>
            <Gloss>{item.applies}</Gloss>
          </p>
          <h3>不能直接照搬的地方</h3>
          <p>{item.limit}</p>
        </div>
      </div>
      <details className="cb-worksheet">
        <summary>写一份迁移方案</summary>
        <LabReflection
          entry={entry}
          write={write}
          question={item.assignment}
          title={item.name + ' · ' + item.title}
          detail={item.applies}
          checks={item.checks}
          units={item.related}
        />
      </details>
      <Link to={'/lab/research?item=' + (index === 9 ? 1 : index + 2)} className="ds-link">
        {index === 9 ? '回到第一个体系' : '下一份研究 · ' + studies[index + 1].name}
        <ArrowRight size={16} />
      </Link>
    </article>
  )
}
export default function Systems() {
  const [params] = useSearchParams()
  const current = studies[Number(params.get('item')) - 1] ? Number(params.get('item')) - 1 : 0
  return (
    <div className="ds-page lb-page cb-page">
      <LabTitle title="设计体系研究">
        每次只看一条具体规则。读原始建议，试用独立制作的教学界面，再分析换到你的产品时会遇到什么限制。
      </LabTitle>
      <div className="cb-grid">
        <CaseNav
          name="选择设计体系"
          current={current}
          items={studies.map((s) => [s.name, s.label])}
          base="research"
        />
        <StudyArticle key={current} index={current} />
      </div>
    </div>
  )
}

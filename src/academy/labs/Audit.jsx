import React, { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  CheckCircle,
  ChevronRight,
  ScanLine,
  Clock,
  Trash2,
  Save,
  Share2,
  CloudOff,
  MessageSquareText,
  ChevronDown,
} from 'lucide-react'
import audits from './audits'
import CaseNav from './CaseNav'
import { LabTitle, LabReflection } from './Shared'
import { pad } from '../data'
import { useRecord } from '../state'
import { CodeBlock, Copy, FieldFor, Segments, Gloss } from '../UIKit'
import './casebook.css'
import './audit.css'
const line = (left, right) => (
  <div className="au-row" key={left}>
    <span>{left}</span>
    <b>{right}</b>
  </div>
)
function Sample({ index, fixed: f, edge: e }) {
  switch (index) {
    case 0:
      return (
        <>
          <b>入住费用</b>
          <div className={f ? 'au-fields' : 'au-tiles'}>
            <div>
              <small>双人间月费</small>
              <strong>¥ 3,500 / 月起</strong>
            </div>
            <div>
              {!f && <small>补充说明</small>}
              <span>含餐，护理费另计</span>
            </div>
            {e && (
              <div>
                <small>押金 · 一次性</small>
                <b>¥ 2,000</b>
              </div>
            )}
          </div>
        </>
      )
    case 1:
      return (
        <>
          <b>订单确认</b>
          {line('共两件', '¥ 128.00')}
          {e && line('满 99 减 10', '未抵扣')}
          <div className={'au-buttons' + (f ? ' fixed' : '')}>
            <span>修改地址</span>
            <span>{e ? '使用优惠券' : '选择优惠券'}</span>
            <span>{f ? '确认支付 ¥128' : '去支付'}</span>
          </div>
        </>
      )
    case 2:
      return (
        <>
          <b>照护需求问卷</b>
          <div className="au-notice">
            <CloudOff size={20} />
            <b>{f ? '网络同步失败' : '别担心，我们会一直陪伴您'}</b>
            {f && (
              <p>
                {e
                  ? '本机保存也未成功。离开后回答可能丢失，请先复制草稿。'
                  : '回答已保存在本机，联网后可重试同步。'}
              </p>
            )}
          </div>
          <div className="au-buttons">
            {e && f && <span>复制草稿</span>}
            <span>重新同步</span>
          </div>
        </>
      )
    case 3:
      return (
        <>
          <b>费用明细</b>
          {line('陪诊服务', '70 元 / 次')}
          {line('周末接送', e ? (f ? '0 元 / 次' : '请咨询机构') : '35 元 / 次')}
          {line('上门服务', f ? '待核实 · 请咨询机构' : '请咨询机构')}
          <small>返回数据　[70, {e ? '0' : '35'}, null]</small>
        </>
      )
    case 4:
      return (
        <>
          <b>机构搜索结果</b>
          {['东城分院', '湖滨分院'].map((s, i) => (
            <div key={s} className="au-branch">
              <span>
                {e ? '松柏颐养中心长者日间照护' + (f ? '' : '…') : i ? '湖滨长者之家' : '松柏颐养中心'}
                {f && <b>{s}</b>}
              </span>
              <ChevronRight size={17} />
            </div>
          ))}
          {e && <small>两条记录的名称尾部分别是东城分院、湖滨分院。</small>}
        </>
      )
    case 5:
      return (
        <>
          <b>预约页面 · 末尾区域</b>
          <p>到访前需收到机构确认。</p>
          <div className="au-footer-sim">
            <span className={e && !f ? 'au-covered' : ''}>取消期限 · 到访前一天 18 时</span>
            <div>
              {e && <p>已阅读并确认意向时段，提交后等待机构回复。</p>}
              <b>提交预约申请</b>
            </div>
          </div>
          <small>{e && !f ? '示意图中斜线表示被底栏遮挡的内容。' : '末行可见。'}</small>
        </>
      )
    case 6:
      return (
        <>
          <b>附近机构 · 东城区</b>
          <div className="au-empty">
            {e && f ? <CloudOff size={24} /> : <ScanLine size={24} />}
            <strong>{e && f ? '查询超时' : '没有符合条件的机构'}</strong>
            <p>{e && f ? '已保留条件，请重试。' : '可尝试放宽筛选条件。'}</p>
          </div>
          <small>请求记录　{e ? 'timeout' : '200 · []'}</small>
        </>
      )
    case 7:
      return (
        <>
          <b>参观申请</b>
          <div className="au-empty">
            {f && e ? <Clock size={25} /> : <CheckCircle size={25} />}
            <strong>{f && e ? '申请已收到，待确认' : '预约成功'}</strong>
            <span>{e && f ? '意向时间 · ' : ''}周六上午 10:00</span>
          </div>
          <div className="au-buttons">
            <span>{e && f ? '查看进度' : '加入到访日历'}</span>
          </div>
          <small>请求记录　200 · {e ? 'pending' : 'confirmed'}</small>
        </>
      )
    case 8:
      return (
        <>
          <b>咨询草稿</b>
          {[Save, Share2, Trash2].map((Icon, i) => (
            <div key={i} className="au-row">
              {!e && <Icon size={19} />}
              {f && !e && <span>{['保存', '分享', '删除'][i]}</span>}
              <span>
                {e
                  ? '名称　' + (f ? ['保存咨询草稿', '分享咨询草稿', '删除咨询草稿'][i] : '未命名按钮')
                  : '操作 ' + (i + 1)}
              </span>
            </div>
          ))}
          <small>抽取可访问名称的示意，并未运行屏幕阅读器。</small>
        </>
      )
    case 9:
      return (
        <>
          <b>就诊联系信息</b>
          {['联系地址', '紧急联系人', '通知偏好'].map((s, i) => (
            <div key={i} className="au-row">
              {s}
              <span
                style={{
                  color: e && (f || !i) ? '#6d38a7' : '#176854',
                  border: '1px solid currentColor',
                  borderRadius: f ? 5 : [4, 15, 7][i],
                  padding: f ? '5px 12px' : ['6px 12px', '5px 14px', '4px 9px'][i],
                }}
              >
                编辑
              </span>
            </div>
          ))}
        </>
      )
    case 10:
      return (
        <>
          <b>搜索结果 · {e ? '1' : '3'} 家</b>
          {line('高级选项', <ChevronDown size={16} />)}
          {e && f && <span className="au-pill">双人间　×</span>}
          {(e ? ['松柏颐养中心'] : ['松柏颐养中心', '栖霞长者之家', '湖畔公寓']).map((s, i) => (
            <div key={s} className="au-row">
              {s}
              <ChevronRight size={16} />
            </div>
          ))}
          <small>实际请求　room={e ? 'twin' : 'all'}</small>
        </>
      )
    default: {
      const ids = e ? ['Q23', 'Q17', 'Q04'] : ['Q17', 'Q04', 'Q23']
      const selected = f ? 'Q17' : ids[0]
      return (
        <>
          <b>咨询转派 · 已选 1 项</b>
          {ids.map((id) => (
            <div key={id} className="au-row">
              <span className={'au-checkbox' + (id === selected ? ' set' : '')}>
                {id === selected && <Check size={15} />}
              </span>
              <span>{id}</span>
              {{ Q23: '许女士', Q17: '唐先生', Q04: '张先生' }[id]}
            </div>
          ))}
          <small>原来选择 Q17。现在拟提交 {selected}。</small>
        </>
      )
    }
  }
}
function Article({ index }) {
  const id = 'audit-' + (index + 1)
  const [entry, write] = useRecord('labs', id)
  const [fixed, repair] = useState(0)
  const item = audits[index]
  const [reveal, show] = useState(!!entry.analysis)
  const expose = () => {
    show(!reveal)
    write({ analysis: !reveal })
  }
  return (
    <div className="ds-page lb-page cb-page">
      <LabTitle title="评审 AI 生成的界面" store={id}>
        从一条模糊需求追到组件代码。切换异常条件，确定可能损坏的任务，再写出范围有限的修改要求。
      </LabTitle>
      <div className="cb-grid">
        <CaseNav
          base="audit"
          name="选择代码评审"
          current={index}
          items={audits.map((a, i) => [pad(i + 1) + ' ' + a.label, a.topic])}
        />
        <article className="cb-article au-article">
          <b className="cb-kicker">
            评审 {pad(index + 1)}　/　{item.topic}
          </b>
          <h2>{item.page}</h2>
          <div className="au-prompt">
            <MessageSquareText size={17} />
            <span>原始需求　{item.instruction}</span>
          </div>
          <div className="au-grid">
            <div className="au-work">
              <div className="ds-between">
                <Segments labels={['初稿', '修订举例']} value={fixed} choose={repair} aria="实现版本" />
                <label className="au-edge">
                  <input
                    type="checkbox"
                    checked={!!entry.stress}
                    onChange={(e) => write({ stress: e.target.checked })}
                  />
                  {item.stress}
                </label>
              </div>
              <div className="au-snapshot">
                <Sample index={index} fixed={fixed} edge={entry.stress} />
              </div>
              <p className="ds-muted ds-small">静态示意，数据与生成结果均为教学模拟。</p>
            </div>
            <div className="au-code-column">
              <CodeBlock code={item.snippets[fixed]} title="可能的实现片段" />
              <p className="ds-muted ds-small">
                片段说明局部机制，省略项目依赖。切换上方条件，检查它无法处理的情境。
              </p>
              <FieldFor
                name="choiceText"
                entry={entry}
                write={write}
                title="写下复现路径与失败现象"
                placeholder="何种数据或操作，触发了哪一行逻辑？"
                rows={3}
              />
              <button className="ds-btn" aria-expanded={reveal} onClick={expose}>
                <ScanLine size={16} />
                {reveal ? '收起评审思路' : '对照评审思路'}
              </button>
            </div>
          </div>
          {reveal && (
            <div className="ds-prose au-guidance">
              <h3>从实现追到使用后果</h3>
              <p>
                <Gloss>{item.diagnose}</Gloss>
              </p>
              <h3>改动之前，还要问清什么</h3>
              <p>{item.risk}</p>
              <div className="ds-between">
                <h3>交给 Codex 的一种写法</h3>
                <Copy value={item.ask} />
              </div>
              <p>{item.ask}</p>
            </div>
          )}
          <details className="cb-worksheet">
            <summary>独立写一份修改要求，补充回归测试</summary>
            <LabReflection
              title={'代码评审 · ' + item.label}
              entry={entry}
              write={write}
              question={item.page}
              detail={['原始需求 ' + item.instruction, '边界测试 ' + item.stress, entry.choiceText]
                .filter(Boolean)
                .join('\n')}
              checks={item.checks}
              units={item.related}
            />
          </details>
          <Link className="ds-link" to={index === 11 ? '/review' : '/lab/audit?item=' + (index + 2)}>
            {index === 11 ? '迁移到自己的项目' : '下一项 · ' + audits[index + 1].label}
            <ArrowRight size={16} />
          </Link>
        </article>
      </div>
    </div>
  )
}
export default function Audit() {
  const [params] = useSearchParams()
  const i = Number(params.get('item')) - 1
  const index = audits[i] ? i : 0
  return <Article key={index} index={index} />
}

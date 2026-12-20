import { useState } from 'react'
import {
  Heart,
  MapPin,
  Check,
  Clock,
  FileText,
  CalendarDays,
  ShoppingBag,
  ListChecks,
  ClipboardCheck,
  Globe2,
  CheckCircle2,
  Tickets,
  Home,
  CircleAlert,
  Star,
  Store,
  BadgeCheck,
} from 'lucide-react'
import type { SceneProps } from '../model'
import './foundations.css'

export function Place({
  book,
  stress,
  contrast = false,
}: {
  book: boolean
  stress: boolean
  contrast?: boolean
}) {
  const [saved, toggle] = useState(false)
  const [preview, show] = useState(false)
  return (
    <div className={'fn-place' + (book ? ' fn-book' : '') + (contrast ? ' fn-mark' : '')}>
      <div className="fn-hero">
        <img src="./media/court.jpg" alt="阳光下的机构楼房与庭院" width="900" height="560" />
        <button type="button" onClick={() => toggle(!saved)} aria-label="模拟收藏机构" aria-pressed={saved}>
          <Heart size={16} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="fn-place-body">
        <div className="fn-name">
          松柏颐养中心 <BadgeCheck color="white" fill="#248473" size={19} />
        </div>
        <div className="fn-rating">
          <b>
            <Star size={14} fill="currentColor" strokeWidth={0} />
            4.8
          </b>
          <span>128 条评价</span>
          <span>
            <MapPin size={13} />
            距您 3.2 km
          </span>
        </div>
        <div className="fn-features">
          <span>医养结合</span>
          <span>康复训练</span>
          <span>认知症照护</span>
        </div>
        <div className="fn-cta">
          <div>
            <strong>
              <em>¥</em>
              {stress ? '3,500–7,800' : '3,500'}
            </strong>{' '}
            /月{!stress && '起'}
            {stress && <small>护理费另计</small>}
          </div>
          <button type="button" aria-expanded={preview} onClick={() => show(!preview)}>
            {preview ? '返回详情' : '预约参观'}
          </button>
        </div>
        {preview && (
          <div className="fn-feedback" role="status">
            你找到了预约入口。下一步将选择意向时段，本练习不会提交预约。
          </div>
        )}
      </div>
    </div>
  )
}
function Fee({ v, stress }: { v: boolean; stress: boolean }) {
  const [room, pick] = useState(0)
  return (
    <>
      <div className="fn-heading">
        <Store size={18} />
        费用试算 <small>松柏颐养中心</small>
      </div>
      {!v && (
        <div className="fn-room">
          {['双人间', '单人间'].map((n, i) => (
            <button key={n} onClick={() => pick(i)} aria-pressed={i === room}>
              {n}
            </button>
          ))}
        </div>
      )}
      <div className="fn-rows">
        {[
          ['每月费用', '双人间', '单人间'],
          ['房费', '¥ 1,800', '¥ 2,600'],
          ['餐费', '¥ 800', '¥ 800'],
          ['护理费', '¥ 1,200', '¥ 1,400'],
          ['月合计', '¥ 3,800', '¥ 4,800'],
          ...(stress ? [['一次性押金', '¥ 3,000', '¥ 5,000']] : []),
        ].map(([label, ...rest], i) => (
          <div className={'fn-fee' + (i === 4 ? ' fn-total' : '')} key={label}>
            <span>{label}</span>
            {rest.map((s, j) => (v || j === room ? <b key={j}>{s}</b> : null))}
          </div>
        ))}
      </div>
    </>
  )
}
function Queue({ v, stress }: { v: boolean; stress: boolean }) {
  const [answer, set] = useState(-1)
  return (
    <>
      <div className="fn-heading">
        <Tickets size={19} />
        当日工单 <small>点行核对状态</small>
      </div>
      {[1, 2, 3, 4, 5, 6].map((n, i) => {
        const call = stress ? [1, 2, 4, 6].includes(n) : n === 4
        const late = [3, 4].includes(n)
        return (
          <button
            type="button"
            className="fn-ticket"
            key={n}
            aria-pressed={answer === n}
            onClick={() => set(n)}
          >
            <i style={{ background: call && v ? '#2259ce' : 'transparent' }} />
            <b>QT-{7320 + i}</b>
            <span>{call ? '待回访' : i % 2 ? '已分配' : '处理中'}</span>
            <span>{late ? '已超时' : '时限内'}</span>
          </button>
        )
      })}
      <div role="status" className="fn-dim">
        {answer < 0
          ? '查找一条已超时且待回访的记录'
          : answer === 4
            ? 'QT-7323 满足两项条件。'
            : [1, 2, 6].includes(answer) && stress
              ? '这条仍在时限内。'
              : '状态不符合待回访。'}
      </div>
    </>
  )
}

export default function Foundations({ id, variant, stress }: SceneProps) {
  const v = variant === 1
  if (id === 1) return <Place book={v} stress={stress} />
  return (
    <div className={'fn-mock fn-view' + id + (v ? ' fn-b' : '')}>
      {id === 2 && <Queue key={Number(stress)} v={v} stress={stress} />}
      {id === 3 && (
        <>
          <div className="fn-heading">
            <ListChecks size={20} />
            入住材料清单
          </div>
          <div className="fn-list">
            {[
              ['本人身份证', '原件及复印件各一份'],
              [
                '体检报告',
                stress
                  ? '近三个月内有效。请一并携带原始检查单和盖章的报告页，缺页时可以联系服务台核对。'
                  : '近三个月内有效',
              ],
              ['用药记录', '列出正在服用的药物及剂量'],
            ].map(([title, note]) => (
              <div key={title}>
                <b>{title}</b>
                <span>{note}</span>
              </div>
            ))}
          </div>
        </>
      )}
      {id === 4 && <Fee v={v} stress={stress} />}
      {id === 5 && (
        <>
          <div className="fn-heading">
            <CalendarDays size={18} />
            参观申请
          </div>
          <div className="fn-status">
            <span>
              <Check size={24} />
            </span>
            <b>{v ? (stress ? '请选择新时段' : '等待机构确认') : '提交成功'}</b>
            <p>
              {v
                ? stress
                  ? '机构建议调整到周日 10:00，请在记录中确认或改选。'
                  : '收到申请，确认后再前往。机构将通过电话联系您。'
                : '您的申请已成功提交。'}
            </p>
          </div>
          <div className="fn-info">申请单号　Y0612</div>
          {v && <div className="fn-info">松柏颐养中心 · 申请周六 10:00</div>}
          {!v && stress && <div className="fn-info">您有一条新的时段通知</div>}
          <div className="fn-action">{v ? '查看申请记录' : '完成'}</div>
        </>
      )}
      {id === 6 && (
        <>
          <div className="fn-heading">
            <ClipboardCheck size={20} />
            照护评估
          </div>
          <div className="fn-done">
            <CheckCircle2 size={19} />
            评估已完成
          </div>
          <strong className="fn-conclusion">
            {stress ? '建议选择含认知训练和陪同出行的日间照料服务' : '建议日间照料'}
          </strong>
          <p className="fn-info">仅作生活照护参考</p>
          <p className="fn-desc">依据您填写的问卷，白天用餐及外出需要协助，夜间可由家人陪伴。</p>
          <p className="fn-info">评估日期　5 月 18 日</p>
          <div className="fn-action">咨询服务</div>
        </>
      )}
      {id === 7 && (
        <>
          <div className="fn-heading">
            <Home size={18} />
            松柏颐养中心
          </div>
          {(v ? [2, 3, 4, 0, 1] : [0, 1, 2, 3, 4]).map((n) => {
            const [key, val] = [
              ['机构性质', '公建民营'],
              ['建筑面积', '12,600 m²'],
              ['接收范围', stress ? '待核实' : '含失能照护'],
              ['护理费用', '月费 3,500 元起，失能照护另计'],
              ['距离', '距您 3.2 km'],
            ][n]
            return (
              <div className="fn-data" key={key}>
                <span>{key}</span>
                <b>{val}</b>
              </div>
            )
          })}
        </>
      )}
      {id === 8 && (
        <>
          <div className="fn-heading">
            <ShoppingBag size={19} />
            核对订单
          </div>
          <div className="fn-goods">
            <span>
              <MapPin size={16} />
              送至
            </span>
            春和路 16 号 · 2 幢
          </div>
          {stress && (
            <p className="fn-alert">
              <CircleAlert size={16} />
              超出配送范围，请修改地址
            </p>
          )}
          <p className="fn-desc">手冲咖啡礼盒　× 1</p>
          <div className="fn-goods">
            <span>合计</span>
            <b>¥ 128.00</b>
          </div>
          <div className="fn-actions">
            <span>改地址</span>
            <span>用券</span>
            <span style={{ opacity: stress ? 0.45 : 1 }}>提交订单</span>
          </div>
        </>
      )}
      {id === 9 && (
        <>
          <div className="fn-heading">
            <FileText size={19} />
            养老服务补贴
          </div>
          {[
            '补贴标准与适用对象',
            '首次申请的办理流程',
            ...(stress ? ['异地变更的申请流程', '本市申请的办理材料'] : []),
            '异地申请的办理材料',
          ].map((s, i) => (
            <div key={s} className="fn-reading">
              <small>第 {i + 1} 节</small>
              <b>{v ? s + ' · 养老服务补贴事项' : '养老服务补贴事项 · ' + s}</b>
            </div>
          ))}
        </>
      )}
      {id === 10 && (
        <>
          <div className="fn-heading">
            <Globe2 size={18} />
            街区活动
          </div>
          {['银龄手机课', '邻里读书会', '露台花市', '儿童戏剧', '傍晚慢跑'].map((title, i) => (
            <div className="fn-feed" key={title}>
              <span>
                <b>{title}</b>
                <small>
                  <Clock size={13} /> {stress || i === 2 ? '周日' : '今天'} {i + 13}:30
                </small>
              </span>
              <span className={v && !stress && i !== 2 ? 'fn-plain' : ''}>
                {stress || i === 2 ? '临时改期' : '可报名'}
              </span>
            </div>
          ))}
        </>
      )}
    </div>
  )
}

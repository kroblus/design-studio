import { useState, useRef } from 'react'
import type { ReactNode } from 'react'
import {
  BookOpen,
  CalendarClock,
  Check,
  ChevronDown,
  CircleAlert,
  Clock3,
  FileCheck2,
  Flag,
  Footprints,
  ListChecks,
  LockKeyhole,
  Minus,
  PackageCheck,
  Plus,
  ReceiptText,
  RefreshCw,
  Ticket,
} from 'lucide-react'
import type { SceneProps } from '../model'
import './ship.css'

type Pair = Omit<SceneProps, 'id'>
function Expand({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="shp-detail">
      <summary>
        {label}
        <ChevronDown aria-hidden size={17} />
      </summary>
      <div className="shp-expanded">{children}</div>
    </details>
  )
}

// Applications record the time a family requests and the time a centre offers
// separately. Both arrangements contain the same facts.
function Receipt({ variant, stress }: Pair) {
  const latest = stress ? '7 月 13 日 12:20' : '7 月 12 日 09:40'
  const status = stress ? '待你确认改期' : '待机构答复'
  const follow = stress ? '请在 7 月 13 日 18:00 前回应。' : '请等候 7 月 13 日 18:00 前的电话。'
  const result = stress ? '机构建议改到 7 月 17 日 14:30，尚未约定。' : '机构收到申请，尚未确认到访时间。'
  const ask = (
    <div className="shp-event">
      <time>7 月 12 日 09:38</time>
      <strong>你提交了申请</strong>
      <span>意向到访 · 7 月 16 日 10:00</span>
    </div>
  )
  const response = (
    <div className="shp-event">
      <time>{latest}</time>
      <strong>{result}</strong>
      {!variant && <span>{follow}</span>}
    </div>
  )
  return (
    <div className="shp-box shp-care">
      <div className="shp-bar">
        <span className="shp-icon">
          <CalendarClock aria-hidden size={18} />
          到访预约
        </span>
        <small>单号 YL0712</small>
      </div>
      <div className="shp-title">松柏颐养中心</div>
      {variant === 1 && (
        <div className="shp-plate">
          <strong>{status}</strong>
          <div>{follow}</div>
        </div>
      )}
      <div className="shp-log">
        {ask}
        {response}
      </div>
      <Expand label="查看原申请">
        <span>申请参观双人房，同行 2 人。原意向时间为 7 月 16 日 10:00，请在出行前核对机构确认结果。</span>
      </Expand>
    </div>
  )
}

const jobs = [
  [721, '核对账单'],
  [736, '访客登记'],
  [749, '地址变更'],
] as const
type TransferPhase = 'selected' | 'preview' | 'moved' | 'undone'
function Assign({ variant, stress }: Pair) {
  const [phase, set] = useState<TransferPhase>('selected')
  const mainAction = useRef<HTMLButtonElement>(null)
  const count = stress ? 2 : 3
  const next: Record<TransferPhase, TransferPhase> = {
    selected: variant ? 'preview' : 'moved',
    preview: 'moved',
    moved: 'undone',
    undone: 'selected',
  }
  const action: Record<TransferPhase, string> = {
    selected: variant ? '预览转派' : '直接转派',
    preview: '确认转派 ' + count + ' 单',
    moved: '撤回此次转派',
    undone: '再试一次',
  }
  const conflict = stress && phase !== 'selected'
  const moved = phase === 'moved'
  const lead =
    phase === 'selected'
      ? '转派给林工'
      : phase === 'preview'
        ? '核对接手范围'
        : moved
          ? '转派结果'
          : '已撤回本次转派'
  return (
    <div className="shp-box shp-desk">
      <div className="shp-bar">
        <span className="shp-icon">
          <ListChecks aria-hidden size={18} />
          远桥工单台
        </span>
        <small>夜班交接</small>
      </div>
      <div className="shp-title">{lead}</div>
      <div className="shp-jobs">
        {jobs.map(([id, title]) => {
          const skip = conflict && id === 736
          return (
            <div key={id} className="shp-job">
              <span className="shp-id">#{id}</span>
              <strong>{title}</strong>
              <span className={skip ? 'shp-warn' : moved ? 'shp-owner' : ''}>
                {skip ? '同事已接手' : moved ? '林工' : '我'}
              </span>
            </div>
          )
        })}
      </div>
      <div role="status" className="shp-note">
        {phase === 'selected' && (stress ? '已选 3 单 · 同事也在处理此队列' : '已选 3 单 · 当前列表快照')}
        {phase === 'preview' && '可转 ' + count + ' 单给林工。'}
        {phase === 'moved' && '已转派 ' + count + '/3 单。'}
        {phase === 'undone' && '已恢复 ' + count + ' 单归属。'}
        {conflict && <span className="shp-warn"> 736 号归属已变，未操作。</span>}
      </div>
      <div className="shp-actions">
        <button
          type="button"
          ref={mainAction}
          className={moved || phase === 'undone' ? 'shp-ghost' : 'shp-primary'}
          onClick={() => set(next[phase])}
        >
          {action[phase]}
        </button>
        {phase === 'preview' && (
          <button
            type="button"
            className="shp-ghost"
            onClick={() => {
              set('selected')
              mainAction.current?.focus()
            }}
          >
            取消预览
          </button>
        )}
      </div>
    </div>
  )
}

// Hand-drawn product thumbnails share geometry between the order and stock exercises.
function Vessel({ vase = false }: { vase?: boolean }) {
  return (
    <svg className="shp-product" viewBox="0 0 122 120" aria-hidden="true">
      <rect width={122} height={120} fill="#e8e0d2" />
      <path d="M0 0H37L114 120H0Z" fill="#e0d4c4" />
      <path d="M0 86L122 78V120H0Z" fill="#c7b49e" />
      <ellipse cx={75} cy={99} rx={46} ry={6} fill="#ae987c" />
      {vase ? (
        <g>
          <path
            d="M60 65 Q48 27 24 16 M60 63 Q80 40 87 10 M61 68 Q65 36 54 6"
            stroke="#657554"
            strokeWidth={1.5}
            fill="none"
          />
          <path
            d="M82 24Q76 5 91 5Q93 18 82 24M49 38Q20 37 25 20Q45 20 49 38M64 44Q54 40 53 19Q70 29 64 44M70 49Q73 27 103 27Q100 41 70 49"
            fill="#587054"
          />
          <path d="M48 50H73L72 61Q89 67 88 80Q89 95 76 99H44Q32 96 32 80Q32 69 50 61Z" fill="#6b372d" />
          <path d="M48 50H68L68 61Q80 69 77 85Q75 96 62 99H44Q32 96 32 80Q32 69 50 61Z" fill="#ad5a39" />
          <path d="M42 76Q37 91 50 94" stroke="#ca7c5b" strokeWidth={3} fill="none" />
          <ellipse cx={60.5} cy={49.5} rx={13} ry={2.8} fill="#422525" stroke="#b97858" strokeWidth={1.3} />
        </g>
      ) : (
        <g>
          <path d="M71 55Q107 49 101 71Q96 83 72 79" stroke="#6d644c" strokeWidth={6} fill="none" />
          <path d="M72 56Q105 51 99 69Q94 82 72 78" stroke="#e6d7b7" strokeWidth={4} fill="none" />
          <path d="M18 44H81L77 90Q75 101 50 100Q26 100 23 91Z" fill="#978970" />
          <path d="M18 44H72L69 92Q63 101 43 99Q26 99 23 91Z" fill="#f4e7cb" />
          <ellipse cx={49.5} cy={44} rx={31} ry={8.7} fill="#af9a7d" stroke="#fff5dd" strokeWidth={2} />
          <path d="M32 51L34 94M42 53L43 96M52 53V96M62 53L60 94" stroke="#dacbaa" strokeWidth={2} />
          <path d="M21 66Q52 75 80 66L78 82Q51 92 22 82Z" fill="#36625e" />
          <path d="M70 69L80 66L78 82L67 85Z" fill="#1c4340" />
        </g>
      )}
    </svg>
  )
}

function Coupon({ variant, stress }: Pair) {
  const eligible = stress ? 158 : 188
  return (
    <div className="shp-box shp-shop">
      <div className="shp-bar">
        <span className="shp-icon">
          <ReceiptText aria-hidden size={17} />
          枝物 · 确认订单
        </span>
      </div>
      <div className="shp-item">
        <Vessel />
        <div>
          <strong>半釉杯组</strong>
          <div className="shp-sub">现货 · 一组</div>
        </div>
        <b>¥{eligible}</b>
      </div>
      {stress && (
        <div className="shp-line">
          <span>杯托 · 预购</span>
          <span>¥60</span>
        </div>
      )}
      <div className="shp-line">
        <span>配送费</span>
        <span>¥12</span>
      </div>
      <div className="shp-coupon">
        <div className="shp-line">
          <strong className="shp-icon">
            <Ticket aria-hidden size={18} />满 200 减 15
          </strong>
          <span>未达门槛</span>
        </div>
        {variant === 1 && (
          <p>
            计入 ¥{eligible}，还差 ¥{200 - eligible} 现货。
          </p>
        )}
        <Expand label="使用规则">
          仅现货商品计入门槛。配送费、预购商品不参与。计入金额满 200 元时抵扣 15 元。
        </Expand>
      </div>
      <div className="shp-line shp-total">
        <span>应付金额</span>
        <b>¥{eligible + 12 + (stress ? 60 : 0)}</b>
      </div>
    </div>
  )
}

type Trial = [target: '费用明细' | '服务介绍' | '未点', end: '答对' | '求助' | '超时' | '放弃', time: number]
const samples: Trial[][] = [
  [
    ['费用明细', '答对', 19],
    ['费用明细', '答对', 24],
    ['服务介绍', '答对', 44],
    ['费用明细', '求助', 37],
    ['费用明细', '超时', 60],
  ],
  [
    ['费用明细', '答对', 22],
    ['服务介绍', '答对', 25],
    ['费用明细', '答对', 33],
    ['费用明细', '答对', 38],
    ['服务介绍', '放弃', 42],
  ],
]
function Metrics({ variant, stress }: Pair) {
  const [onlyClicks, setOnlyClicks] = useState(false)
  const trials = [...samples[variant]]
  if (stress) trials.push(['未点', '超时', 60])
  const total = onlyClicks ? trials.filter((t) => t[0] !== '未点').length : trials.length
  const first = trials.filter((t) => t[0] === '费用明细').length
  const secs = trials
    .filter((t) => t[1] === '答对')
    .map((t) => t[2])
    .sort((a, b) => a - b)
  const median = (secs[(secs.length - 1) >> 1] + secs[secs.length >> 1]) / 2
  return (
    <div className="shp-box shp-care">
      <div className="shp-bar">
        松柏颐养中心<small>机构页摘录</small>
      </div>
      <div className="shp-line shp-entrance">
        <span>服务介绍</span>
        <span className={variant ? 'shp-entrance-b' : 'shp-entrance-a'}>
          <b>费用明细</b>
          {variant === 1 && <small>床位 · 护理 · 附加费</small>}
        </span>
      </div>
      <div className="shp-meter">
        <div className="shp-meter-title">
          <strong>查询记录 · 模拟数据</strong>
          <span>每人 60 秒</span>
        </div>
        <div className="shp-stats" aria-live="polite" aria-atomic="true">
          <div>
            首点正确
            <b>
              {first}/{total}
            </b>
          </div>
          <div>
            独立完成
            <b>
              {secs.length}/{trials.length}
            </b>
          </div>
          <div>
            用时中位数<b>{median} 秒</b>
          </div>
        </div>
        <div className="shp-sub">用时只统计独立答对的人。正确结果为每晚另付 80 元。</div>
        {stress && (
          <label className="shp-denominator">
            <input type="checkbox" checked={onlyClicks} onChange={() => setOnlyClicks(!onlyClicks)} />
            首点只统计有点击的人
          </label>
        )}
        <Expand label="展开试次记录">
          <table className="shp-trials">
            <caption>每人一次，未点仍记为未完成</caption>
            <thead>
              <tr>
                <th scope="col">序号</th>
                <th scope="col">首点</th>
                <th scope="col">结果</th>
                <th scope="col">耗时</th>
              </tr>
            </thead>
            <tbody>
              {trials.map(([target, status, time], i) => (
                <tr key={i}>
                  <th scope="row">{i + 1}</th>
                  <td>{target}</td>
                  <td>{status}</td>
                  <td>{time} 秒</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Expand>
      </div>
    </div>
  )
}

function RunSignup({ variant, stress }: Pair) {
  const filled = !!variant && stress
  const submitted = variant ? (filled ? 9 : 18) : 12
  const full = filled ? 8 : 0
  const comment = variant
    ? filled
      ? '知道只有领队能看。我点提交，已经满员了。'
      : '写了只有领队看得到。这位领队以前带过我。'
    : stress
      ? '担心邻居看见号码，但我还是报了名。'
      : '我想先看看邻居能不能看到我的号码。'
  return (
    <div className="shp-box shp-social">
      <div className="shp-run">
        <Footprints aria-hidden size={28} />
        <div>
          <strong>河堤夜跑</strong>
          <div>周六 19:00 · 城西步道</div>
        </div>
      </div>
      <div className="shp-line">
        <span>联系手机</span>
        <span className="shp-sub">已填写 · 末尾 8026</span>
      </div>
      {variant === 1 && (
        <div className="shp-icon shp-private">
          <LockKeyhole aria-hidden size={14} />
          仅本次领队可见，用于活动联络。
        </div>
      )}
      <Expand label="报名须知">
        请在西门集合。联系手机仅本次领队可见，用于活动联络。满员后无法继续报名。
      </Expand>
      <div className="shp-research">
        <div className="shp-line">
          <strong>{variant ? '后一周' : '前一周'} · 模拟观察</strong>
          <span>提交 {submitted}/24</span>
        </div>
        <div className="shp-strip" aria-hidden>
          <span style={{ width: (100 * submitted) / 24 + '%' }} />
          <i style={{ width: (100 * full) / 24 + '%' }} />
        </div>
        <div className="shp-sub">
          提交 {submitted} 人 · 满员 {full} 人 · 其他未交 {24 - submitted - full} 人
        </div>
        <p>访谈节选　“{comment}”</p>
      </div>
    </div>
  )
}

function CentreArt() {
  return (
    <svg className="shp-centre" viewBox="0 0 480 135" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="480" height="135" fill="#d9edef" />
      <circle cx="386" cy="50" r="29" fill="#fffcdd" />
      <path d="M0 58Q75 30 196 66T362 66T480 46V135H0Z" fill="#a6c0a6" />
      <path d="M0 74Q175 38 278 75T480 62V135H0Z" fill="#688d7a" />
      <path d="M0 119L246 88L480 119V135H0Z" fill="#a6bb80" />
      <path d="M63 69L175 24L237 48L318 31L403 71V111L152 118L63 105Z" fill="#fff7e6" />
      <path d="M63 68L175 26V115L63 105ZM235 49L318 33V110L235 114Z" fill="#dcc6a6" />
      <path
        d="M56 71L175 23L235 47L318 29L408 69"
        stroke="#395d55"
        strokeWidth="6"
        fill="none"
        strokeLinejoin="round"
      />
      {[0, 1].map((row) => (
        <g key={row} transform={'translate(0 ' + row * 24 + ')'}>
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i} transform={'translate(' + (109 + i * 28) + ' ' + (i === 0 || i === 8 ? 64 : 55) + ')'}>
              <rect width="16" height="15" fill="#526f67" />
              <path d="M2 2H14L2 13" fill="#91b9b6" />
              <path d="M8 0V15" stroke="#e4decc" strokeWidth="1.6" />
            </g>
          ))}
        </g>
      ))}
      <path d="M171 118V84H247V116Z" fill="#356255" />
      <path d="M152 80L174 68H242L266 80V85H152Z" fill="#597468" />
      <path d="M182 86H231V115H182Z" fill="#80b5b3" />
      <path d="M205 86V115M176 85V117M240 85V117" stroke="#f5e9d1" strokeWidth="5" />
      <path d="M154 135L182 116H231L276 135Z" fill="#e7d8bd" />
      {[38, 87, 362, 411, 443].map((x, i) => (
        <g key={x} transform={'translate(' + x + ' ' + (107 + (i % 2) * 10) + ')'}>
          <path d="M0 0V-40" stroke="#6c5537" strokeWidth={5} />
          <ellipse cy="-41" rx="19" ry={22 + i * 3} fill={i % 2 ? '#6d8952' : '#33654c'} />
          <ellipse cx="4" cy="-45" rx="14" ry={16 + i * 2} fill={i % 2 ? '#8da05e' : '#507d55'} />
        </g>
      ))}
      <path d="M0 135V109Q96 96 145 135M298 135Q399 91 480 107V135" fill="#325c43" />
    </svg>
  )
}

function Summary({ variant, stress }: Pair) {
  return (
    <div className="shp-box shp-care">
      <CentreArt />
      <div className="shp-line shp-home-title">
        <strong>松柏颐养中心</strong>
        <span className="shp-sub">4.6 km</span>
      </div>
      <div className="shp-sub">双人间 · 可预约参观</div>
      <div className="shp-price">
        {stress ? (
          <b>{variant ? '床位费待咨询' : '面议'}</b>
        ) : (
          <span>
            {variant === 1 && '床位费 '}
            <b>¥3,600</b> / 月
          </span>
        )}
        {variant === 1 && <div className="shp-sub">护理、餐费另计</div>}
      </div>
      <Expand label="费用明细">
        双人间每人床位费{stress ? '暂未公开，请向机构咨询' : '为每月 3,600 元'}
        。护理和餐费根据服务方案另计，入住前还需核对月度总额。
      </Expand>
    </div>
  )
}

const tasks = ['确认日程', '核对文案', '复查排版']
function Batch({ variant, stress }: Pair) {
  const [selected, select] = useState([0, 1, 2])
  const [completed, done] = useState<number[]>([])
  const [notice, tell] = useState('')
  const canWrite = (i: number) => !(stress && i === 1)
  const writable = selected.filter(canWrite)
  const skipped = selected.length - writable.length
  const ids = skipped && !variant ? [] : writable
  const label = !selected.length
    ? '没有勾选的任务'
    : variant
      ? ids.length
        ? '完成可写的 ' + ids.length + ' 项'
        : '没有可写任务'
      : '整批完成（' + selected.length + '）'
  const reason = skipped
    ? variant
      ? '跳过 1 项只读任务'
      : '取消勾选只读项后可提交'
    : selected.length
      ? '所选均可完成'
      : '请勾选待办任务'
  function finish() {
    if (!ids.length) return
    done((old) => [...old, ...ids])
    select((old) => old.filter((i) => !ids.includes(i)))
    tell('已完成 ' + ids.length + ' 项。' + (skipped ? '只读项仍在。' : ''))
  }
  return (
    <div className="shp-box shp-tool">
      <div className="shp-bar">
        <span className="shp-icon">
          <FileCheck2 aria-hidden size={17} />
          方格 · 上线清单
        </span>
        <button
          className="shp-text"
          type="button"
          onClick={() => {
            select([0, 1, 2])
            done([])
            tell('已恢复三项初始选择。')
          }}
        >
          <RefreshCw aria-hidden size={14} />
          恢复选择
        </button>
      </div>
      <div className="shp-options">
        {tasks.map((title, i) => {
          const finished = completed.includes(i)
          return (
            <label key={title} className={finished ? 'shp-finished' : ''}>
              <input
                type="checkbox"
                checked={selected.includes(i)}
                disabled={finished}
                onChange={() => {
                  select((old) => (old.includes(i) ? old.filter((k) => k !== i) : [...old, i]))
                  tell('')
                }}
              />
              <span>{title}</span>
              {!canWrite(i) && <small className="shp-warn">只读</small>}
              {finished && (
                <small className="shp-icon">
                  <Check aria-hidden size={15} />
                  已完成
                </small>
              )}
            </label>
          )
        })}
      </div>
      <div role="status" className="shp-note">
        {notice && <div className="shp-owner">{notice}</div>}
        {completed.length === tasks.length ? (
          '清单已全部完成'
        ) : (
          <>
            已选 {selected.length} 项 · {reason}
          </>
        )}
      </div>
      <button className="shp-primary" type="button" disabled={!ids.length} onClick={finish}>
        {label}
      </button>
    </div>
  )
}

function Reading({ variant, stress }: Pair) {
  const [guides, setGuides] = useState(false)
  const ratio = variant ? 1.5 : 1.75
  return (
    <div className="shp-box shp-reader">
      <div className="shp-bar">
        <span className="shp-icon">
          <BookOpen aria-hidden size={17} />
          纸页 · 随笔
        </span>
        <small>{variant ? '候选构建' : '基准图'}</small>
      </div>
      <div className="shp-chapter">
        <div>傍晚的河岸</div>
        <p
          className={guides ? 'shp-guides' : ''}
          style={{ lineHeight: ratio, fontSize: stress ? '1.5rem' : '1rem' }}
        >
          橘色的光从桥下慢慢退去。有人沿河堤骑车，车铃响过两声。对岸的窗子亮了，一扇接着一扇。
        </p>
      </div>
      <div className="shp-line shp-controls">
        <span>行高 {ratio} 倍</span>
        <button type="button" className="shp-ghost" onClick={() => setGuides(!guides)} aria-pressed={guides}>
          {guides ? '隐藏行框' : '标出行框'}
        </button>
      </div>
    </div>
  )
}

function Stock({ variant, stress }: Pair) {
  const [qty, setQty] = useState(3)
  const [checkedQty, verify] = useState<number | null>(null)
  const available = stress ? 2 : 3
  const max = checkedQty === null ? 3 : available
  const checked = qty === checkedQty
  const tooMany = qty > max
  const over = checked && tooMany
  const ok = checked && !tooMany
  const [applied, setApplied] = useState(false)
  const [reset, setReset] = useState(false)
  function update(q: number) {
    setQty(q)
    setReset(false)
    setApplied(false)
    // A deliberate change invalidates the previous check but retains the known stock.
    if (checkedQty !== null) verify(0)
  }
  return (
    <div className="shp-box shp-shop">
      <div className="shp-bar">
        <span className="shp-icon">
          <PackageCheck aria-hidden size={18} />
          枝物 · 购物车
        </span>
        <button
          type="button"
          className="shp-text"
          onClick={() => {
            setQty(3)
            verify(null)
            setApplied(false)
            setReset(true)
          }}
        >
          <RefreshCw aria-hidden size={14} />
          重置数量
        </button>
      </div>
      <div className="shp-item">
        <Vessel vase />
        <div>
          <strong>赤陶小花器</strong>
          <div className="shp-sub">每人限购 3 件{stress && ' · 库存刚有更新'}</div>
        </div>
        <b>¥48</b>
      </div>
      <div className="shp-line">
        <div className="shp-counter">
          <button type="button" aria-label="减少一件" disabled={qty <= 1} onClick={() => update(qty - 1)}>
            <Minus aria-hidden size={15} />
          </button>
          <span>{qty} 件</span>
          <button type="button" aria-label="增加一件" disabled={qty >= max} onClick={() => update(qty + 1)}>
            <Plus aria-hidden size={15} />
          </button>
        </div>
        <span>
          小计 <b>¥{qty * 48}</b>
        </span>
      </div>
      <div role="status" className={'shp-stock ' + (over ? 'shp-alert' : ok ? 'shp-plate' : '')}>
        {over ? (
          <>
            <span className="shp-icon">
              <CircleAlert aria-hidden size={17} />
              仅剩 {available} 件，请调整数量。
            </span>
            {variant === 1 && (
              <span>
                {' '}
                改为 {available} 件后小计 ¥{available * 48}。
              </span>
            )}
          </>
        ) : ok ? (
          <span className="shp-icon">
            <Check aria-hidden size={17} />
            已核对，可购 {qty} 件。库存未锁定。
          </span>
        ) : checkedQty === null ? (
          <>
            {reset && '已恢复三件。'}
            {variant
              ? '库存待核对。余量不足时会提供新数量和小计，由你确认。'
              : '当前数量在限购范围内，库存待核对。'}
          </>
        ) : (
          <span>{applied ? '已采纳建议。' : '数量已更新。'}请重新核对库存。</span>
        )}
      </div>
      {variant === 1 && over ? (
        <button
          type="button"
          className="shp-primary"
          onClick={() => {
            update(available)
            setApplied(true)
          }}
        >
          改为 {available} 件
        </button>
      ) : (
        <button type="button" className="shp-primary" disabled={over || ok} onClick={() => verify(qty)}>
          {over ? '请先调整数量' : ok ? '库存已核对' : checkedQty === null ? '核对库存' : '再次核对'}
        </button>
      )}
    </div>
  )
}

interface Cohort {
  label: string
  n: number
  ok: number
  duplicates: number
}
function CohortReport({ group }: { group: Cohort }) {
  const { n, ok, duplicates, label } = group
  const pct = (v: number) => Number(((v / n) * 100).toFixed(1)) + '%'
  return (
    <div className="shp-cohort">
      <div className="shp-line">
        <strong>{label}</strong>
        <b>{pct(ok)}</b>
      </div>
      <div className="shp-strip" aria-hidden>
        <span style={{ width: pct(ok) }} />
        <i style={{ width: pct(duplicates) }} />
      </div>
      <div className="shp-line">
        <span>
          唯一回执 {ok}/{n.toLocaleString('en-US')}
        </span>
        <span className={duplicates ? 'shp-warn' : ''}>
          重单 {duplicates} · {pct(duplicates)}
        </span>
      </div>
    </div>
  )
}
function Release({ variant, stress }: Pair) {
  const stable: Cohort = { label: '稳定版', n: 900, ok: 846, duplicates: 0 }
  const staged: Cohort = { label: '试发版', n: 100, ok: stress ? 93 : 95, duplicates: stress ? 2 : 0 }
  const all: Cohort = {
    label: '全部版本',
    n: stable.n + staged.n,
    ok: stable.ok + staged.ok,
    duplicates: stable.duplicates + staged.duplicates,
  }
  return (
    <div className="shp-box shp-rollout">
      <div className="shp-bar">
        <span className="shp-icon">
          <Flag aria-hidden size={17} />
          颐邻 · 发布观察
        </span>
        <small>试发 10%</small>
      </div>
      <div className="shp-line shp-window">
        <span className="shp-icon">
          <Clock3 aria-hidden size={15} />
          09:00 – 10:00
        </span>
        <span>按预约意图去重</span>
      </div>
      {(variant ? [stable, staged] : [all]).map((g) => (
        <CohortReport key={g.label} group={g} />
      ))}
      <div className="shp-key">
        <span>唯一回执</span>
        <span>重单</span>
        <span>其他未完成</span>
      </div>
      <Expand label="值班记录">
        <div className="shp-timeline">
          <time>09:00</time>
          <span>开放部分预约回执，保留旧版查询。</span>
        </div>
        {stress ? (
          <>
            <div className="shp-timeline">
              <time>09:32</time>
              <span>弱网下有家庭收到两份回执。</span>
            </div>
            <div className="shp-timeline">
              <time>09:58</time>
              <span>核实两起重单，都来自试发版。请求记录显示重试时分配了新标识。</span>
            </div>
          </>
        ) : (
          <>
            <div className="shp-timeline">
              <time>09:32</time>
              <span>抽查单号与回执，尚未发现同一意图对应多份申请。</span>
            </div>
            <div className="shp-timeline">
              <time>09:58</time>
              <span>家属能否理解新回执仍待走访。</span>
            </div>
          </>
        )}
      </Expand>
    </div>
  )
}

const demos: Record<number, (props: Pair) => ReactNode> = {
  51: Receipt,
  52: Assign,
  53: Coupon,
  54: Metrics,
  55: RunSignup,
  56: Summary,
  57: Batch,
  58: Reading,
  59: Stock,
  60: Release,
}
export default function ShipScene({ id, variant, stress }: SceneProps) {
  const Demo = demos[id]
  if (!Demo) return null
  return (
    <div className="shp-canvas" key={id + '-' + variant + '-' + stress}>
      <Demo variant={variant} stress={stress} />
    </div>
  )
}

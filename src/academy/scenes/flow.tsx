import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode, MouseEvent as ReactMouseEvent } from 'react'
import {
  Archive,
  Bookmark,
  BookOpen,
  Boxes,
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  CircleAlert,
  Clock3,
  FileArchive,
  FileText,
  Flower2,
  Headphones,
  Leaf,
  MapPin,
  MessagesSquare,
  NotebookTabs,
  Package,
  Pin,
  ReceiptText,
  ShoppingBag,
  Star,
  Trash2,
  Users,
} from 'lucide-react'
import type { SceneProps } from '../model'
import './flow.css'

type Options = Pick<SceneProps, 'variant' | 'stress'>

const brands = {
  care: [Leaf, '颐邻'],
  shop: [ShoppingBag, '枝物'],
  desk: [Boxes, '远桥工单台'],
  reader: [BookOpen, '纸页'],
  tool: [NotebookTabs, '方格'],
  social: [MessagesSquare, '邻里'],
} as const

function Bar({ app, page }: { app: keyof typeof brands; page: string }) {
  const [Icon, name] = brands[app]
  return (
    <div className="fl-bar">
      <span className="fl-brand">
        <Icon size={17} strokeWidth={2.15} />
        {name}
      </span>
      <span>{page}</span>
    </div>
  )
}

function Notice({ children, important = false }: { children: ReactNode; important?: boolean }) {
  return (
    <div className={'fl-notice' + (important ? ' fl-attention' : '')} role="status">
      {important ? <CircleAlert size={16} /> : <Check size={16} />}
      <span>{children}</span>
    </div>
  )
}

const visitItems = [
  ['接待电话', '010-0000-0000（示例）'],
  ['接待时间', '工作日 9:00–17:00'],
  ['预约凭证', '接待台出示预约码 YL-082'],
  ['更改时间', '可提前一天在预约单改约'],
  ['随身材料', '请带参观人身份证原件'],
  ['无障碍入口', '东门坡道，直达接待台'],
] as const
const directories = [
  [
    ['机构信息', 0, 1],
    ['预约记录', 2, 3],
    ['到访须知', 4, 5],
  ],
  [
    ['出门准备', 4, 2],
    ['抵达院区', 5, 0],
    ['变更行程', 1, 3],
  ],
] as const

function VisitDirectory({ variant, stress }: Options) {
  const groupId = useId()
  const [active, show] = useState(-1)
  const [visited, remember] = useState<number[]>([])
  return (
    <div className="fl-scene fl-care">
      <Bar app="care" page="到访准备" />
      <div className="fl-hero">
        <small>
          <CalendarDays size={14} />
          周三 10:30 · 到院参观
        </small>
        <strong>松柏颐养中心</strong>
        <p>{stress ? '代家人改约，核对接待电话和时段。' : '明天出发，核对证件和预约码。'}</p>
      </div>
      <div className="fl-stack">
        {directories[variant].map(([title, x, y], i) => {
          const opened = active === i
          return (
            <div key={title} className="fl-divider">
              <button
                type="button"
                className="fl-disclosure"
                aria-expanded={opened}
                aria-controls={groupId + i}
                onClick={() => {
                  show(opened ? -1 : i)
                  if (!visited.includes(i)) remember([...visited, i])
                }}
              >
                {title}
                <ChevronDown size={17} />
              </button>
              <dl className="fl-kvs" id={groupId + i} hidden={!opened}>
                {[x, y].map((index) => (
                  <div key={index}>
                    <dt>{visitItems[index][0]}</dt>
                    <dd>{visitItems[index][1]}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )
        })}
      </div>
      <div className="fl-foot">
        <span aria-live="polite">已查 {visited.length} / 3 组</span>
        {visited.length > 0 && (
          <button
            type="button"
            className="fl-link"
            onClick={() => {
              show(-1)
              remember([])
            }}
          >
            重新查找
          </button>
        )}
      </div>
    </div>
  )
}

const paths = [
  ['订单信息', '账单详情', '售后服务'],
  ['配送与签收', '支付与发票', '退款与换货'],
] as const
const orderIcons = [Package, ReceiptText, Headphones] as const
function OrderHub({ variant, stress }: Options) {
  const [open, go] = useState(-1)
  const [log, track] = useState<string[]>([])
  const prev = useRef(-1)
  const heading = useRef<HTMLDivElement>(null)
  const entries = useRef<(HTMLButtonElement | null)[]>([])
  useLayoutEffect(() => {
    if (open !== -1) heading.current?.focus({ preventScroll: true })
    else if (prev.current !== -1) entries.current[prev.current]?.focus({ preventScroll: true })
    prev.current = open
  }, [open])
  const records = [
    ['物流记录', '4 月 28 日 14:20 已签收。包裹已送到指定收货点。'],
    [
      '交易明细',
      stress
        ? '¥168.00 已原路退回，收款账户为尾号 3068 的储蓄卡。'
        : '4 月 26 日支付 ¥168.00。电子发票已开具。',
    ],
    [
      '售后进度',
      stress ? '退款已完成，本次售后已结束。' : '本单可申请退货退款或换货。申请时需说明原因，附上商品照片。',
    ],
  ]
  return (
    <div className="fl-scene fl-shop">
      <Bar app="shop" page="订单 ZW-0428" />
      <div className="fl-order">
        <div className="fl-tray" aria-hidden="true">
          <div />
        </div>
        <div>
          <strong>桦木托盘</strong>
          <small>原木色 · 28 cm</small>
          <b>¥168.00</b>
        </div>
        <span className="fl-tag">{stress ? '已退款' : '已签收'}</span>
      </div>
      {open < 0 ? (
        <div>
          {paths[variant].map((name, i) => {
            const I = orderIcons[i]
            return (
              <button
                type="button"
                className="fl-route fl-divider"
                key={i}
                ref={(node) => {
                  entries.current[i] = node
                }}
                onClick={() => {
                  track([...log, name])
                  go(i)
                }}
              >
                <I size={17} />
                {name}
              </button>
            )
          })}
        </div>
      ) : (
        <div className="fl-screen">
          <div ref={heading} tabIndex={-1}>
            <strong>{records[open][0]}</strong>
            <p>{records[open][1]}</p>
          </div>
          <button type="button" className="fl-link" onClick={() => go(-1)}>
            返回此订单
          </button>
        </div>
      )}
      <div className="fl-foot">
        <span role="status">{log.length ? '第一次选了「' + log[0] + '」' : '选择入口查看记录'}</span>
        {log.length > 0 && (
          <button
            type="button"
            className="fl-link"
            onClick={() => {
              track([])
              go(-1)
            }}
          >
            重试
          </button>
        )}
      </div>
    </div>
  )
}

const preferences = ['短期入住', '双人间', '无障碍通道', '可带家具', '院内花园', '周末参观']
function PreferenceForm({ variant, stress }: Options) {
  const [picked, setPicked] = useState<number[]>(stress ? [5] : [])
  const [open, expand] = useState(false)
  const [review, show] = useState(false)
  const section = useId()
  const controls = preferences.map((name, index) => {
    const active = picked.includes(index)
    return (
      <label key={name} className={'fl-choice' + (active ? ' fl-selected' : '')}>
        <input
          type="checkbox"
          checked={active}
          onChange={() => {
            setPicked(active ? picked.filter((v) => v !== index) : [...picked, index])
            show(false)
          }}
        />
        {name}
      </label>
    )
  })
  return (
    <div className="fl-scene fl-care">
      <Bar app="care" page={stress ? '编辑上次问卷' : '照护需求问卷'} />
      <div className="fl-title">
        <strong>找机构时有哪些要求？</strong>
        <small>可多选</small>
      </div>
      <div className="fl-choices">{controls.slice(0, 3)}</div>
      {variant === 1 && (
        <button
          type="button"
          className="fl-disclosure"
          aria-expanded={open}
          aria-controls={section}
          onClick={() => expand(!open)}
        >
          <span>
            其他偏好 <small>已选 {picked.filter((i) => i >= 3).length} 项</small>
          </span>
          <ChevronDown size={17} />
        </button>
      )}
      <div id={section} hidden={variant === 1 && !open}>
        <div className="fl-choices">{controls.slice(3)}</div>
      </div>
      <button type="button" className="fl-action" onClick={() => show(true)}>
        核对条件
      </button>
      {review && (
        <Notice>
          {picked.length
            ? '生效条件为' + preferences.filter((_, i) => picked.includes(i)).join('、') + '。'
            : '未设置限制，显示全部机构。'}
        </Notice>
      )}
    </div>
  )
}

const tasks = [
  [102, '发票信息修改', false, false],
  [103, '无法进入工作区', true, false],
  [104, '同步任务暂停', true, true],
  [105, '补开收据', false, false],
] as const

function FilterQueue({ variant, stress }: Options) {
  const [free, toggleFree] = useState(true)
  const [priority, togglePriority] = useState(true)
  const queue = tasks.map(([id, name, urgent, owned]) => ({
    id,
    name,
    urgent,
    owned: owned || (stress && id === 103),
  }))
  const eligible = queue.filter((t) => !free || !t.owned)
  const items = priority
    ? variant === 0
      ? eligible.filter((t) => t.urgent)
      : [...eligible].sort((a, b) => Number(b.urgent) - Number(a.urgent))
    : eligible
  return (
    <div className="fl-scene fl-desk">
      <Bar app="desk" page="接班队列" />
      <div className="fl-facets">
        <button type="button" className="fl-option" aria-pressed={free} onClick={() => toggleFree(!free)}>
          仅未指派
        </button>
        <button
          type="button"
          className="fl-option"
          aria-pressed={priority}
          onClick={() => togglePriority(!priority)}
        >
          {variant === 0 ? '只看紧急' : '紧急优先'}
        </button>
      </div>
      <div className="fl-sub" aria-live="polite">
        显示 {items.length} 件 · 队列共 {queue.length} 件
      </div>
      <div className="fl-queue">
        {items.map((t) => (
          <div className="fl-job" key={t.id}>
            <b>#{t.id}</b>
            <div>
              <strong>{t.name}</strong>
              <small>{t.owned ? '已指派' : '未指派'}</small>
            </div>
            <span className={t.urgent ? 'fl-urgent' : 'fl-sub'}>{t.urgent ? '紧急' : '普通'}</span>
          </div>
        ))}
        {!items.length && (
          <div className="fl-zero" role="status">
            <Boxes size={24} />
            当前没有未指派的紧急工单。
          </div>
        )}
      </div>
      <small className="fl-legend">
        {priority && variant === 1 ? '同级按到达先后排列' : '按到达先后排列'}
      </small>
    </div>
  )
}

function CareQuote({ variant, stress }: Options) {
  const [days, switchDays] = useState(30)
  const [estimate, setEstimate] = useState(false)
  const quotes = [
    ['床位', '3,200 / 月', '2,900 / 月'],
    ['餐费', '600 / 月', stress ? '30 / 日' : '900 / 月'],
    ['夜间照料', '800 / 月', stress ? '待确认' : '700 / 月'],
  ]
  const names = ['松柏颐养中心', '南园长者之家']
  const subtotal = stress ? 2900 + days * 30 : 4500
  return (
    <div className="fl-scene fl-care">
      <Bar app="care" page="费用对照 · 元" />
      {variant === 0 ? (
        <div>
          {names.map((name, i) => (
            <div className="fl-quote" key={name}>
              <b>{name}</b>
              <dl className="fl-kvs">
                {quotes.map((q) => (
                  <div key={q[0]}>
                    <dt>{q[0]}</dt>
                    <dd>{q[i + 1]}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      ) : (
        <table className="fl-grid" aria-label="两家机构费用，单位元">
          <thead>
            <tr>
              <th scope="col">项目</th>
              {names.map((name) => (
                <th key={name} scope="col">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {quotes.map(([label, left, right]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{left}</td>
                <td>{right}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className="fl-estimate">
        <div className="fl-facets">
          {[30, 31].map((day) => (
            <button
              type="button"
              key={day}
              onClick={() => switchDays(day)}
              aria-pressed={days === day}
              className="fl-option"
            >
              {day} 天
            </button>
          ))}
        </div>
        <button
          type="button"
          className="fl-link"
          onClick={() => setEstimate(!estimate)}
          aria-expanded={estimate}
        >
          {estimate ? '收起试算' : '展开试算'}
        </button>
      </div>
      {estimate && (
        <Notice important={stress}>
          <b>按整月 {days} 天估算</b>
          <br />
          松柏 4,600 元，南园{stress ? '已知小计 ' : ' '}
          {subtotal.toLocaleString('en-US')} 元。
          {stress ? '南园缺夜间照料费，暂不能比较总价。' : '南园低 100 元。'}
        </Notice>
      )}
    </div>
  )
}

function Reading({ variant, stress }: Options) {
  const [saved, setSaved] = useState(false)
  const [touched, touch] = useState(false)
  const action = saved ? '移除书签' : '加书签'
  return (
    <div className="fl-scene fl-reader">
      <Bar app="reader" page={stress ? '访客试读' : '阅读中'} />
      <div className="fl-bookhead">
        <span>第 42 页</span>
        <button
          type="button"
          aria-label={action}
          disabled={stress}
          className="fl-marker"
          onClick={() => {
            setSaved(!saved)
            touch(true)
          }}
        >
          <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} />
          {variant === 1 && action}
        </button>
      </div>
      <div className="fl-prose">
        <strong>渡口的清晨</strong>
        <p>小船驶离时，渡口还拢着一层雾。对岸先亮起几扇窗，等橹声渐远，山脚下的屋檐才慢慢显出来。</p>
      </div>
      <div className="fl-read-state" role="status">
        {stress
          ? '试读期间无法保存书签，请登录后再试。'
          : touched
            ? saved
              ? '已为第 42 页添加书签。'
              : '已移除第 42 页的书签。'
            : '第三章 · 共 128 页'}
      </div>
    </div>
  )
}

type VisitPhase = 'ready' | 'waiting' | 'received' | 'unknown' | 'record'

function Appointment({ variant, stress }: Options) {
  const [phase, setPhase] = useState<VisitPhase>('ready')
  useEffect(() => {
    if (phase !== 'waiting') return
    const timer = setTimeout(() => setPhase(stress ? 'unknown' : 'received'), 1250)
    return () => clearTimeout(timer)
  }, [phase, stress])
  const labels: Record<VisitPhase, string> = {
    ready: '提交申请',
    waiting: '正在提交',
    received: '查看记录',
    unknown: '查看记录',
    record: '重新体验',
  }
  const messages: Record<VisitPhase, string> = {
    ready: '仅在此处演示，不发送真实请求。',
    waiting: variant ? '正在发送申请，请稍候。' : '处理中…',
    unknown: variant ? '连接超时，尚未核实提交结果。请查看原申请记录。' : '请求超时。',
    received: variant ? '申请已送达，等待机构确认。' : '操作成功。',
    record: '申请 YL-082 正在等待机构确认。收到到访确认后再出发。',
  }
  const next: Record<VisitPhase, VisitPhase> = {
    ready: 'waiting',
    waiting: 'waiting',
    received: 'record',
    unknown: 'record',
    record: 'ready',
  }
  return (
    <div className="fl-scene fl-care">
      <Bar app="care" page={phase === 'record' ? '我的申请' : '预约参观'} />
      <div className="fl-hero">
        <strong>松柏颐养中心</strong>
        <small>
          <CalendarDays size={15} />
          明天 10:30 · 两人到访
        </small>
        <small>
          <MapPin size={15} />
          一楼接待台
        </small>
      </div>
      <div className={'fl-status fl-' + phase} role="status">
        {phase === 'unknown' ? (
          <CircleAlert size={17} />
        ) : phase === 'received' ? (
          <Check size={17} />
        ) : (
          <Clock3 size={17} />
        )}
        {messages[phase]}
      </div>
      <button
        type="button"
        aria-disabled={phase === 'waiting'}
        className="fl-action"
        onClick={() => setPhase(next[phase])}
      >
        {labels[phase]}
      </button>
    </div>
  )
}

type TrashMode = 'ready' | 'confirm' | 'trash'
function RemoveFile({ variant, stress }: Options) {
  const [mode, changeMode] = useState<TrashMode>('ready')
  const [restored, setRestored] = useState(false)
  const [notices, setNotices] = useState(0)
  const action = useRef<HTMLButtonElement>(null)
  const after = useRef(false)
  useLayoutEffect(() => {
    if (after.current) action.current?.focus({ preventScroll: true })
    after.current = false
  }, [mode])
  function change(next: TrashMode) {
    after.current = true
    if (next === 'trash' && stress) setNotices((v) => v + 1)
    setRestored(next === 'ready' && mode === 'trash')
    changeMode(next)
  }
  const gone = mode === 'trash'
  return (
    <div className="fl-scene fl-tool">
      <Bar app="tool" page={stress ? '共享区 · 交付资料' : '个人区 · 交付资料'} />
      <div className="fl-context">
        {stress ? <Users size={17} /> : <Archive size={17} />}
        {stress ? '删除会立即通知 3 位协作者。' : '文件移入回收站后可以还原。'}
      </div>
      <div className="fl-file">
        <FileText size={19} />
        <div>
          交付说明.pdf<small>228 KB</small>
        </div>
      </div>
      {!gone && (
        <div className="fl-file">
          <FileArchive size={19} />
          <div>
            验收截图.zip<small>2.4 MB</small>
          </div>
          {mode === 'ready' && (
            <button
              type="button"
              className="fl-link fl-remove"
              ref={action}
              onClick={() => change(variant ? 'trash' : 'confirm')}
            >
              删除
            </button>
          )}
        </div>
      )}
      {mode === 'confirm' && (
        <div className="fl-confirm">
          <b>删除「验收截图.zip」？</b>
          <p>{stress ? '移入回收站后会通知 3 人，还原文件无法撤回通知。' : '移至回收站，之后可以还原。'}</p>
          <div className="fl-facets">
            <button type="button" className="fl-option" ref={action} onClick={() => change('ready')}>
              取消
            </button>
            <button type="button" className="fl-option fl-remove" onClick={() => change('trash')}>
              确认删除
            </button>
          </div>
        </div>
      )}
      {gone && (
        <div className="fl-file fl-bin">
          <Trash2 size={19} />
          <div>
            验收截图.zip<small>已移至回收站</small>
          </div>
          <button type="button" className="fl-link" ref={action} onClick={() => change('ready')}>
            还原
          </button>
        </div>
      )}
      <div className="fl-foot" role="status">
        <span>{restored ? '文件已还原' : gone ? '回收站有 1 项' : '回收站为空'}</span>
        {stress && <span>{notices ? '已通知 3 人 ' + notices + ' 次' : '尚未通知他人'}</span>}
      </div>
    </div>
  )
}

type Trial = { distance: number | null; since: number | null; misses: number; elapsed?: number | null }

function PointerTest({ variant, stress }: Options) {
  const target = useRef<HTMLButtonElement>(null)
  const start = useRef<HTMLButtonElement>(null)
  const [trial, record] = useState<Trial | null>(null)
  const running = trial !== null && trial.elapsed === undefined
  const finished = trial !== null && !running
  const size = variant === 0 ? 28 : 48
  useLayoutEffect(() => {
    if (running && trial?.since === null) target.current?.focus({ preventScroll: true })
  }, [running, trial?.since])
  function begin(e: ReactMouseEvent<HTMLButtonElement>) {
    const src = e.currentTarget.getBoundingClientRect()
    const dst = target.current?.getBoundingClientRect()
    const distance = dst
      ? Math.round(
          Math.hypot(
            dst.left + dst.width / 2 - src.left - src.width / 2,
            dst.top + dst.height / 2 - src.top - src.height / 2
          )
        )
      : null
    record({ distance, since: e.detail ? performance.now() : null, misses: 0 })
  }
  function finish(e: ReactMouseEvent<HTMLButtonElement>) {
    if (!running || !trial) return
    record({
      ...trial,
      elapsed: e.detail && trial.since !== null ? Math.round(performance.now() - trial.since) : null,
    })
    if (!e.detail) start.current?.focus({ preventScroll: true })
  }
  function miss(e: ReactMouseEvent<HTMLDivElement>) {
    if (!running || e.detail === 0) return
    if (target.current?.contains(e.target as Node) || start.current?.contains(e.target as Node)) return
    record((old) => (old ? { ...old, misses: old.misses + 1 } : old))
  }
  return (
    <div className="fl-scene fl-desk">
      <Bar app="desk" page="关注工单" />
      <div className="fl-trial" onClickCapture={miss}>
        <div className="fl-hit-row">
          <div>
            <strong>无法进入工作区</strong>
            <small>#103 · 等待跟进</small>
          </div>
          <div className="fl-slot">
            <button
              type="button"
              aria-label="关注工单 103"
              className={'fl-star' + (finished ? ' fl-reveal' : '')}
              ref={target}
              style={{ width: size, height: size }}
              onClick={finish}
              disabled={!running}
            >
              <Star size={18} fill={finished ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
        {stress && (
          <>
            <div className="fl-hit-row fl-dim">#104　同步任务暂停</div>
            <div className="fl-hit-row fl-dim">#105　补开收据</div>
          </>
        )}
        <div className="fl-hit-row">
          <span className="fl-sub">{running ? '请点上方星标' : finished ? '可再次尝试' : '从这里开始'}</span>
          <button type="button" className="fl-start" ref={start} onClick={begin}>
            {running ? '重来' : '起点'}
          </button>
        </div>
      </div>
      <div className="fl-metric" role="status">
        {finished && trial ? (
          <>
            <b>{trial.elapsed === null ? '键盘或辅助输入，不计时' : '点击间隔 ' + trial.elapsed + ' ms'}</b>
            <span>
              边长 {size} px · 中心距 {trial.distance} px
            </span>
            {trial.elapsed !== null && <span>区内额外点击 {trial.misses} 次</span>}
          </>
        ) : running ? (
          <span>区内额外点击 {trial?.misses} 次</span>
        ) : (
          <span>点「起点」后，星标可操作。</span>
        )}
      </div>
    </div>
  )
}

const communities = ['街角读书会', '园艺角', '摄影组']

function PinGroup({ variant, stress }: Options) {
  const [pinned, setPinned] = useState(-1)
  const [message, announce] = useState('每次可置顶一个小组。')
  const [reduce, setReduce] = useState(
    () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )
  const rows = useRef(new Map<number, HTMLDivElement>())
  const oldPos = useRef(new Map<number, number>())
  const focus = useRef<number | null>(null)
  const animations = useRef<Animation[]>([])
  const motion = variant === 1 && !stress && !reduce
  useEffect(() => {
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!media) return
    const changed = () => setReduce(media.matches)
    media.addEventListener?.('change', changed)
    return () => media.removeEventListener?.('change', changed)
  }, [])
  function choose(id: number, fromKeyboard: boolean) {
    focus.current = fromKeyboard ? id : null
    if (motion) rows.current.forEach((el, key) => oldPos.current.set(key, el.getBoundingClientRect().top))
    animations.current.forEach((animation) => animation.cancel())
    animations.current = []
    const next = pinned === id ? -1 : id
    setPinned(next)
    announce(
      next < 0
        ? '已取消置顶，恢复默认顺序。'
        : communities[next] + '已置顶。' + (pinned >= 0 ? communities[pinned] + '按原序排列。' : '')
    )
  }
  useLayoutEffect(() => {
    if (motion && oldPos.current.size) {
      const changes = Array.from(rows.current, ([id, el]) => {
        const old = oldPos.current.get(id)
        return { el, dy: old === undefined ? 0 : old - el.getBoundingClientRect().top }
      })
      changes.forEach(({ el, dy }) => {
        if (!dy || !el.animate) return
        animations.current.push(
          el.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'translateY(0)' }], {
            duration: 220,
            easing: 'ease-out',
          })
        )
      })
    }
    oldPos.current.clear()
    if (focus.current !== null)
      rows.current.get(focus.current)?.querySelector('button')?.focus({ preventScroll: true })
    focus.current = null
    return () => {
      animations.current.forEach((animation) => animation.cancel())
      animations.current = []
    }
  }, [motion, pinned])
  const order = communities.map((_, i) => i)
  if (pinned >= 0) order.unshift(...order.splice(pinned, 1))
  return (
    <div className="fl-scene fl-social">
      <Bar app="social" page="常看小组" />
      <div className="fl-clubs">
        {order.map((id) => {
          const Icon = [BookOpen, Flower2, Camera][id]
          const isActive = id === pinned
          return (
            <div
              key={id}
              className={'fl-club' + (isActive ? ' fl-current' : '')}
              ref={(el) => {
                if (el) rows.current.set(id, el)
                else rows.current.delete(id)
              }}
            >
              <div className={'fl-avatar fl-avatar' + id}>
                <Icon size={17} />
              </div>
              <strong>
                {communities[id]}
                {isActive && (
                  <small>
                    <Pin size={12} />
                    已置顶
                  </small>
                )}
              </strong>
              <button
                type="button"
                className="fl-link"
                onClick={(e) => choose(id, !e.detail)}
                aria-label={(isActive ? '取消置顶' : '置顶') + communities[id]}
              >
                {isActive ? '取消置顶' : '置顶'}
              </button>
            </div>
          )
        })}
      </div>
      <div className="fl-sub fl-club-message" role="status">
        {message}
      </div>
      <div className="fl-foot">
        <span>{stress || reduce ? '减少动态效果已开启' : motion ? '位移过渡 · 220 ms' : '立即重排'}</span>
      </div>
    </div>
  )
}

const examples: Record<number, (props: Options) => ReactNode> = {
  26: VisitDirectory,
  27: OrderHub,
  28: PreferenceForm,
  29: FilterQueue,
  30: CareQuote,
  31: Reading,
  32: Appointment,
  33: RemoveFile,
  34: PointerTest,
  35: PinGroup,
}
export default function Flow({ id, variant, stress }: SceneProps) {
  const Example = examples[id]
  return Example ? (
    <Example key={id + '-' + variant + '-' + stress} variant={variant} stress={stress} />
  ) : null
}

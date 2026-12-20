import { useId, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import {
  Bell,
  BookOpen,
  Bookmark,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Coffee,
  Footprints,
  Info,
  Keyboard,
  Layers,
  MapPin,
  MessagesSquare,
  MoreHorizontal,
  Palette,
  Plus,
  Quote,
  Receipt,
  Share2,
  Square,
  SquareCheck,
  Star,
  Store,
  TriangleAlert,
  UserRound,
  Users,
  Wrench,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { SceneProps } from '../model'
import './system.css'

type ExampleProps = Pick<SceneProps, 'variant' | 'stress'>
type FrameProps = { icon: LucideIcon; product: string; page: string; children: ReactNode }
function Frame({ icon: Icon, product, page, children }: FrameProps) {
  return (
    <>
      <div className="qsys-mast">
        <strong>
          <Icon size={18} aria-hidden />
          {product}
        </strong>
        <span>{page}</span>
      </div>
      {children}
    </>
  )
}

function TokenSample({ variant, stress }: ExampleProps) {
  const brand = stress ? '#a93f27' : '#3455a1'
  const code = variant ? '--success-fg' : '--action-bg'
  const variables = {
    '--brand': brand,
    '--success-fg': '#156854',
    '--action-bg': 'var(--brand)',
    '--task-result': 'var(' + code + ')',
  } as CSSProperties
  return (
    <div className="qsys-board" style={variables}>
      <Frame icon={Layers} product="方格" page={stress ? '砖红主题' : '蓝色主题'}>
        <div className="qsys-body">
          <div className="qsys-row">
            <strong className="qsys-title">发布清单</strong>
            <span className="qsys-add">
              <Plus size={15} aria-hidden />
              新建任务
            </span>
          </div>
          <div className="qsys-progress">
            <span>已完成 1 / 3</span>
            <span className="qsys-line" aria-hidden>
              <span />
            </span>
          </div>
          {['校核简体文案', '核对页面链接', '通知测试人员'].map((task, i) => (
            <div className="qsys-task" key={task}>
              <span>
                {i === 0 ? (
                  <SquareCheck className="qsys-resolved" size={18} aria-hidden />
                ) : (
                  <Square size={18} aria-hidden />
                )}
                {task}
              </span>
              {i === 0 ? (
                <strong className="qsys-resolved">已完成</strong>
              ) : (
                <span className="qsys-sub">待处理</span>
              )}
            </div>
          ))}
        </div>
        <details className="qsys-see">
          <summary>
            <Palette aria-hidden size={16} />
            追踪颜色引用
          </summary>
          <div className="qsys-inspect">
            <span>新建任务</span>
            <code>--action-bg · {brand}</code>
            <span>已完成</span>
            <code>
              {code} · {variant ? '#156854' : brand}
            </code>
          </div>
        </details>
      </Frame>
    </div>
  )
}

function Repair({ variant, stress }: ExampleProps) {
  const primary = variant && !stress ? 0 : 1
  return (
    <Frame icon={ClipboardList} product="远桥工单台" page="维修单 #0834">
      <div className="qsys-body">
        <div className="qsys-row">
          <strong className="qsys-title">走廊水管渗水</strong>
          <span className={'qsys-pill' + (stress ? ' qsys-good' : '')}>
            {stress ? '已核实解决' : '待现场处理'}
          </span>
        </div>
        <div className="qsys-location">
          <MapPin size={15} aria-hidden />
          西区 2 号楼 · 二层
        </div>
        <div className="qsys-repair">
          <Wrench size={19} aria-hidden />
          <div>
            <strong>{stress ? '现场组 · 11:20' : '值班室 · 09:40'}</strong>
            <div>
              {stress
                ? '接头已更换，现场复查无渗水。报修人确认问题已解决。'
                : '接头仍在滴水，值班员已放好提醒牌，请转交现场组。'}
            </div>
          </div>
        </div>
        <div className="qsys-pair">
          {['转交工单', '关闭工单'].map((label, i) => (
            <span key={label} className={i === primary ? 'qsys-primary' : 'qsys-outline'}>
              {label}
            </span>
          ))}
        </div>
        <div className="qsys-hint">
          <Info size={15} aria-hidden />
          关闭前需核对处理结果与理由
        </div>
      </div>
      <details className="qsys-see">
        <summary>检查按钮变体</summary>
        <div className="qsys-inspect">
          <span>{variant ? '页面根据当前工单选择' : '关闭组件始终使用实心'}</span>
          <code>{variant ? 'ticket.verified = ' + stress : "primary = 'close'"}</code>
          <span>转交工单</span>
          <code>tone="{primary === 0 ? 'solid' : 'outline'}"</code>
          <span>关闭工单</span>
          <code>tone="{primary === 1 ? 'solid' : 'outline'}"</code>
        </div>
      </details>
    </Frame>
  )
}

function Arrival({ variant, stress }: ExampleProps) {
  // Replay the same events for two different transition policies.
  const events = stress
    ? ['0 秒 · 提交申请', '7 秒 · 收到受理回执', '8 秒 · 旧计时器触发']
    : ['0 秒 · 提交申请', '8 秒 · 等待超时', '11 秒 · 收到迟来的回执']
  const [step, seek] = useState(stress ? 2 : 1)
  const phases = stress
    ? (['waiting', 'received', variant ? 'received' : 'rejected'] as const)
    : (['waiting', variant ? 'unknown' : 'rejected', 'received'] as const)
  const phase = phases[step]
  const options = {
    waiting: { label: '等待回执', note: '正在等待机构平台返回申请编号。', action: '提交中…', icon: Clock3 },
    received: {
      label: '申请已提交',
      note: '申请号 Y0241。参观时间仍需机构确认。',
      action: '查看申请',
      icon: CheckCircle2,
    },
    unknown: {
      label: '结果待核实',
      note: '暂未收到回执。请先查询进度，避免重复申请。',
      action: '查询进度',
      icon: Clock3,
    },
    rejected: {
      label: '提交失败',
      note: '网络等待超时。请再次提交申请。',
      action: '再次提交',
      icon: TriangleAlert,
    },
  }
  const { label, note, action, icon: Icon } = options[phase]
  return (
    <Frame icon={CalendarClock} product="颐邻" page="参观申请">
      <div className="qsys-body">
        <strong>松柏颐养中心</strong>
        <div className="qsys-location">意向时段 · 5 月 18 日 10:00</div>
        <div className={'qsys-arrival qsys-' + phase} aria-live="polite" aria-atomic="true">
          <strong>
            <Icon size={19} aria-hidden />
            {label}
          </strong>
          <div>{note}</div>
          <span>{action}</span>
        </div>
      </div>
      <div className="qsys-replay">
        <b>事件回放</b>
        {events.map((event, i) => (
          <button type="button" key={event} onClick={() => seek(i)} aria-pressed={i === step}>
            <span aria-hidden>{i === step ? <Check size={15} /> : i + 1}</span>
            {event}
          </button>
        ))}
      </div>
    </Frame>
  )
}

function ReturnAmount({ variant, stress }: ExampleProps) {
  const uid = useId()
  const [raw, setRaw] = useState(stress ? '2' : '4')
  // The scene starts just after the first check, using the updated allowance.
  const [checked, setChecked] = useState(true)
  const [attempts, setAttempts] = useState(0)
  function checkAmount() {
    setAttempts((count) => count + 1)
    setChecked(true)
  }
  const value = raw.trim()
  const max = stress ? 1 : 3
  const issue = !/^[1-9][0-9]*$/.test(value)
    ? '请填不带前导零的正整数，如 1'
    : Number(value) > max
      ? stress
        ? '另一笔申请已占用 2 只。现在最多可退 1 只。'
        : '本次最多可退 3 只。'
      : ''
  const problem = checked && !!issue
  return (
    <Frame icon={Store} product="枝物" page="售后申请">
      <div className="qsys-body">
        <div className="qsys-order">
          <Coffee size={30} aria-hidden />
          <div>
            <strong>细纹陶瓷杯</strong>
            <div className="qsys-sub">雾灰 · 已购 3 只</div>
          </div>
        </div>
        <label className="qsys-label" htmlFor={uid}>
          退货数量（必填）
        </label>
        <div className="qsys-sub" id={uid + '-limit'}>
          {variant ? '按整只退货，当前最多可退 ' + max + ' 只。' : '按整只退货。'}
        </div>
        <div className="qsys-input">
          <input
            id={uid}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
            value={raw}
            aria-describedby={uid + '-limit ' + uid + '-message'}
            aria-invalid={problem}
            onChange={(e) => {
              setRaw(e.target.value)
              setChecked(false)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                e.preventDefault()
                checkAmount()
              }
            }}
          />
          <span aria-hidden>只</span>
        </div>
        <div className={'qsys-message' + (problem ? ' qsys-error' : '')} role="status" id={uid + '-message'}>
          {attempts > 0 && checked ? '第 ' + attempts + ' 次复核 · ' : ''}
          {checked
            ? issue
              ? variant
                ? issue
                : '请检查退货数量。'
              : '数量检查通过，尚未提交。'
            : '改好后重新检查数量。'}
        </div>
        <button className="qsys-test" type="button" onClick={checkAmount}>
          检查数量
        </button>
        <div className="qsys-sub qsys-local">模拟检查，不会发起退货</div>
      </div>
    </Frame>
  )
}

function ReaderAudit({ variant, stress }: ExampleProps) {
  const rows = [
    { view: '阅读工具栏', label: '加书签', icon: Bookmark, destination: '书签 · 第 42 页' },
    {
      view: '搜索结果',
      label: variant ? '加书签' : '收藏',
      icon: variant ? Bookmark : Star,
      destination: '书签 · 第 42 页',
    },
    ...(stress
      ? [
          {
            view: '选中文字',
            label: variant ? '存摘录' : '收藏',
            icon: variant ? Quote : Star,
            destination: '摘录 · “夜航的船驶近码头。”',
          },
        ]
      : []),
  ]
  return (
    <Frame icon={BookOpen} product="纸页" page="同一本书 · 不同入口">
      <div className="qsys-body">
        <div className="qsys-book">
          <div className="qsys-cover" aria-hidden>
            <BookOpen size={23} />
          </div>
          <div>
            <strong className="qsys-title">潮声以北</strong>
            <div className="qsys-sub">第六章　雾港 · 第 42 页</div>
          </div>
        </div>
        {rows.map(({ view, label, icon: Icon }) => (
          <div className="qsys-entry" key={view}>
            <span>{view}</span>
            <span>
              <Icon size={17} aria-hidden />
              {label}
            </span>
          </div>
        ))}
      </div>
      <details className="qsys-see">
        <summary>核对实际保存结果</summary>
        {rows.map((r) => (
          <div key={r.view} className="qsys-inspect">
            <span>{r.view}</span>
            <strong>{r.destination}</strong>
          </div>
        ))}
      </details>
    </Frame>
  )
}

function TouchTargets({ variant, stress }: ExampleProps) {
  const [inspect, toggle] = useState(false)
  const side = variant ? 44 : 20
  const gap = stress ? 2 : 6
  const distance = side + gap
  return (
    <Frame icon={MessagesSquare} product="邻里" page="小区动态">
      <div className="qsys-body">
        <div className="qsys-social">
          <div className="qsys-avatar">
            <UserRound size={18} aria-hidden />
          </div>
          <div>
            <strong>北岸园艺组</strong>
            <div className="qsys-sub">今天 08:30</div>
          </div>
        </div>
        <div className="qsys-post">周末一起修整花圃，工具已备好。欢迎在社区活动室门口集合。</div>
        <div
          className={'qsys-targets' + (inspect ? ' qsys-trace' : '')}
          role="img"
          aria-label={'分享、收藏、更多的示意热区，边长 ' + side + '，相邻边缘间距 ' + gap + ' CSS 像素。'}
          style={{ gap }}
        >
          {[Share2, Bookmark, MoreHorizontal].map((Icon, i) => (
            <span style={{ width: side, height: side }} key={i} data-small={side < 24 || undefined}>
              <Icon size={16} aria-hidden />
            </span>
          ))}
        </div>
      </div>
      <div className="qsys-instruments">
        <button
          className="qsys-control"
          type="button"
          aria-pressed={inspect}
          onClick={() => toggle(!inspect)}
        >
          {inspect ? '隐藏热区示意' : '显示热区示意'}
        </button>
        {inspect && (
          <div className="qsys-reading" role="status">
            <span>
              方框 {side} × {side}　间距 {gap}
            </span>
            <span>中心距 {distance} CSS px</span>
            <div>
              {variant
                ? '方框已大于 24 × 24，无需借助间距例外。'
                : '虚线圆直径 24 CSS px，' + (stress ? '相邻两圆交叠。' : '相邻两圆分开。')}
            </div>
          </div>
        )}
      </div>
    </Frame>
  )
}

function Fees({ variant, stress }: ExampleProps) {
  return (
    <Frame icon={Receipt} product="颐邻" page="收费说明">
      <div className="qsys-body">
        <strong>松柏颐养中心</strong>
        <div className="qsys-location">双人间 · 基础服务</div>
        <dl className={'qsys-fees' + (variant ? ' qsys-reflow' : '') + (stress ? ' qsys-large' : '')}>
          {[
            ['双人间床位费', '3,280', '每月'],
            ['基础照护服务费', '960', '每月'],
            ['入住押金', '5,000', '一次性'],
          ].map(([item, amount, cycle]) => (
            <div key={item} className="qsys-fee">
              <dt>{item}</dt>
              <dd>
                <strong>{amount} 元</strong> <span>{cycle}</span>
              </dd>
            </div>
          ))}
          <div className="qsys-terms">
            <dt>费用说明</dt>
            <dd>餐费另计，押金可退。</dd>
          </div>
        </dl>
      </div>
    </Frame>
  )
}

const routeNames = {
  lead: '校核报价 · 负责人',
  why: '校核报价 · 转交理由',
  due: '校核报价 · 截止日',
  lead2: '核对库存 · 负责人',
  due2: '核对库存 · 截止日',
  save: '保存指派',
}
type FieldKey = keyof typeof routeNames
function KeyboardTrace({ variant, stress }: ExampleProps) {
  const [index, move] = useState(0)
  const why: FieldKey[] = stress ? ['why'] : []
  const path: FieldKey[] = variant
    ? ['lead', ...why, 'due', 'lead2', 'due2', 'save']
    : ['lead', 'lead2', 'due', 'due2', 'save', ...why]
  const current = path[index]
  function Field(id: FieldKey, value: string) {
    return (
      <div className={'qsys-path-field' + (current === id ? ' qsys-current' : '')}>
        <span>{path.indexOf(id) + 1}</span>
        <span>{value}</span>
      </div>
    )
  }
  return (
    <Frame icon={Keyboard} product="方格" page="任务指派">
      <div className="qsys-body">
        <div className="qsys-trace-grid">
          <div>
            <strong>校核报价</strong>
            {Field('lead', stress ? '负责人 · 林工（临时）' : '负责人 · 林工')}
            {stress && Field('why', '转交理由（必填）')}
            {Field('due', '截止日 · 5 月 8 日')}
          </div>
          <div>
            <strong>核对库存</strong>
            {Field('lead2', '负责人 · 周工')}
            {Field('due2', '截止日 · 5 月 9 日')}
          </div>
        </div>
        <div className="qsys-save">{Field('save', '保存指派')}</div>
      </div>
      <div className="qsys-instruments">
        <div className="qsys-trace-label" role="status">
          模拟焦点 {index + 1}/{path.length}　{routeNames[current]}
        </div>
        <div className="qsys-pair">
          <button
            className="qsys-control"
            type="button"
            onClick={() => move((index - 1 + path.length) % path.length)}
          >
            {index === 0 ? '看末项' : '上一项'}
          </button>
          <button className="qsys-control" type="button" onClick={() => move((index + 1) % path.length)}>
            {index === path.length - 1 ? '回到首项' : '下一项'}
          </button>
        </div>
      </div>
    </Frame>
  )
}

function Buttons({ variant, stress }: ExampleProps) {
  const [list, showList] = useState(true)
  const activities = [
    { name: stress ? '周末散步' : '公园慢跑', time: '周六 09:00' },
    { name: '周末散步', time: '周日 15:00' },
  ]
  return (
    <Frame icon={Users} product="邻里" page="周末活动">
      <div className="qsys-body">
        {activities.map(({ name, time }) => (
          <div key={time} className="qsys-activity">
            <div className="qsys-walk">
              <Footprints size={20} aria-hidden />
            </div>
            <div>
              <strong>{name}</strong>
              <div className="qsys-sub">{time}</div>
            </div>
            <span>报名</span>
          </div>
        ))}
      </div>
      <div className="qsys-instruments">
        <div className="qsys-pair" role="group" aria-label="阅读内容示意">
          <button className="qsys-control" type="button" aria-pressed={list} onClick={() => showList(true)}>
            只列按钮
          </button>
          <button className="qsys-control" type="button" aria-pressed={!list} onClick={() => showList(false)}>
            连续阅读
          </button>
        </div>
        <div className="qsys-names" aria-live="polite" aria-atomic="true">
          {activities.map(({ name, time }) => (
            <div key={time}>
              {!list && (
                <div>
                  {name}　{time}
                </div>
              )}
              <span>按钮</span> 报名{variant ? ' ' + name + ' ' + time : ''}
            </div>
          ))}
        </div>
        <div className="qsys-sub">文字示意，实际播报随设备和设置变化</div>
      </div>
    </Frame>
  )
}

function Recipient({ variant, stress }: ExampleProps) {
  const account = stress ? '女儿' : '本人'
  const phone = stress ? '6105' : '2078'
  const [destination, setDestination] = useState('self')
  const self = variant ? destination === 'self' : !stress
  const off = variant && destination === 'off'
  const uid = useId()
  return (
    <Frame icon={Bell} product="颐邻" page="参观提醒">
      <div className="qsys-body">
        <strong>松柏颐养中心</strong>
        <div className="qsys-location">5 月 18 日 10:00 · 来访者陈女士</div>
        <div className="qsys-owner">
          <UserRound size={16} aria-hidden />
          <span>当前账号 · {account}</span> <span>尾号 {phone}</span>
        </div>
        {variant ? (
          <fieldset className="qsys-people">
            <legend>本次提醒发给谁？</legend>
            {[
              ['self', '来访者本人 · 2078'],
              ['daughter', '女儿 · 6105'],
              ['off', '不发短信'],
            ].map(([value, label]) => (
              <label key={value}>
                <input
                  type="radio"
                  name={uid}
                  value={value}
                  checked={value === destination}
                  onChange={() => setDestination(value)}
                />
                {label}
              </label>
            ))}
            <div className="qsys-sub">仅列出已核验且获授权的号码</div>
          </fieldset>
        ) : (
          <div className="qsys-auto">
            <strong>发送到我的手机</strong>
            <div className="qsys-sub">默认使用当前账号绑定的号码</div>
          </div>
        )}
        <div className="qsys-result" role="status">
          {off
            ? '本次不发送，预约保留。'
            : '本次仅向' + (self ? '本人（2078）' : '女儿（6105）') + '发送参观时间。'}
        </div>
        <div className="qsys-sub qsys-local">教学模拟，不会发送短信</div>
      </div>
    </Frame>
  )
}

const examples: Record<number, (props: ExampleProps) => ReactNode> = {
  36: TokenSample,
  37: Repair,
  38: Arrival,
  39: ReturnAmount,
  40: ReaderAudit,
  46: TouchTargets,
  47: Fees,
  48: KeyboardTrace,
  49: Buttons,
  50: Recipient,
}
export default function SystemScene({ id, variant, stress }: SceneProps) {
  const Content = examples[id]
  if (!Content) return null
  return (
    <div className="qsys" data-scene={id}>
      <Content
        key={id === 38 || id === 39 || id === 48 || id === 50 ? [id, variant, stress].join('-') : id}
        variant={variant}
        stress={stress}
      />
    </div>
  )
}

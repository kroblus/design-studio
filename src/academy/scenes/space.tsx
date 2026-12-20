import { useEffect, useId, useRef, useState } from 'react'
import {
  BookOpenText,
  CalendarDays,
  Check,
  ClipboardCheck,
  Files,
  LayoutList,
  MapPin,
  PackageCheck,
  ReceiptText,
  Scan,
  Ticket,
} from 'lucide-react'
import type { SceneProps } from '../model'
import './space.css'

type ExampleProps = Omit<SceneProps, 'id'> & {
  inspect: boolean
  width?: number
  days: number
}

function Fees({ stress }: ExampleProps) {
  const facilities = [
    ['溪园', '3.2 km', '4,180'],
    ['松柏颐养中心', '4.6 km', '3,850'],
    [stress ? '金桂医养结合护理院湖滨分院' : '金桂护理院', '5.1 km', stress ? '待核' : '4,620'],
  ]
  return (
    <div className="spx-pane">
      <div className="spx-heading">
        <span className="spx-title">推荐机构</span>
        <span className="spx-count">双人间 · 3 家</span>
      </div>
      <p className="spx-sub">按距离排列，费用为每人每月基础费</p>
      {facilities.map(([name, distance, fee]) => (
        <div key={name} className="spx-facility">
          <div className="spx-facility-key">
            <strong>{name}</strong>
            <span className="spx-facility-distance">
              <MapPin size={14} />
              {distance}
            </span>
          </div>
          <span className="spx-fee">{fee === '待核' ? '待核' : '¥' + fee}</span>
        </div>
      ))}
    </div>
  )
}

function Questionnaire({ stress }: ExampleProps) {
  const answers = [
    ['能自己起身吗？', '能独立起身'],
    [stress ? '在平坦的道路上连续步行约五十米时，需要怎样的帮助？' : '在平地上走路呢？', '需一人搀扶'],
    ['可以独自上下楼吗？', '需要两人协助'],
  ]
  return (
    <div className="spx-pane">
      <div className="spx-ribbon">
        <ClipboardCheck size={20} />
        日常活动能力
      </div>
      <dl className="spx-pairs">
        {answers.map(([question, answer], i) => (
          <div key={i}>
            <dt>{question}</dt>
            <dd>
              <span className="spx-answer">
                <Check size={16} strokeWidth={2.5} />
                {answer}
              </span>
              {stress && i === 1 && <span className="spx-sub spx-aside">遇到台阶需另行协助</span>}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

// An original product drawing. Both examples use one undistorted square crop.
function Teapot({ pale }: { pale: boolean }) {
  return (
    <svg
      className="spx-teapot"
      viewBox="0 0 200 200"
      role="img"
      aria-label={(pale ? '象牙白' : '深绿色') + '的圆腹陶壶和弧形壶把'}
    >
      <rect width="200" height="200" fill="#efe9dd" />
      <path fill="#e4dbca" d="M0 133 200 79V200H0Z" />
      <path fill="#d2c4ad" d="M0 161q95-6 200-51v8q-84 32-200 48Z" />
      <ellipse cx="111" cy="145" rx="78" ry="14" fill="#b9ad95" />
      <ellipse cx="103" cy="148" rx="50" ry="7" fill="#645f50" />
      <path
        fill="none"
        d="M145 77q20-21 34-9 17 17-30 57"
        stroke={pale ? '#a29a88' : '#192e26'}
        strokeWidth="9"
      />
      <path fill="none" d="M145 74q21-19 37-4" stroke={pale ? '#fffdf2' : '#577161'} strokeWidth="2" />
      <path d="M57 103C41 111 28 87 22 71l11-4c9 11 15 18 34 15Z" fill={pale ? '#dbd4c5' : '#274037'} />
      <path d="M56 95C43 104 29 82 24 71" fill="none" stroke={pale ? '#fffcf3' : '#6c806e'} strokeWidth="2" />
      <ellipse
        cx="27"
        cy="69"
        rx="6"
        ry="2"
        fill={pale ? '#877967' : '#182820'}
        transform="rotate(-16 27 69)"
      />
      <path
        d="M65 68Q28 100 65 140C77 150 123 152 140 138Q177 100 138 68Z"
        fill={pale ? '#bbb4a4' : '#172e28'}
      />
      <path d="M67 69Q30 106 67 138Q106 148 124 136Q157 111 131 70Z" fill={pale ? '#f8f4eb' : '#27453a'} />
      <path
        d="M70 76q-21 21-10 42"
        fill="none"
        stroke={pale ? '#fffdf8' : '#587461'}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M84 86q27 5 49-4" fill="none" stroke={pale ? '#dad4bd' : '#78907b'} strokeWidth="1.4" />
      <path
        d="M68 68Q103 39 136 68Q104 83 68 68Z"
        fill={pale ? '#f5f3ee' : '#3d574a'}
        stroke={pale ? '#bcb197' : '#182b21'}
        strokeWidth="2"
      />
      <path d="M71 67Q104 76 135 67" fill="none" stroke={pale ? '#d3cab7' : '#809780'} strokeWidth="1.5" />
      <path d="M103 55V31" stroke={pale ? '#bdb4a0' : '#293c31'} strokeWidth="6" />
      <ellipse cx="103" cy="33" rx="10" ry="5" fill={pale ? '#bdb4a0' : '#293c31'} />
      <ellipse cx="102" cy="31" rx="7" ry="2.4" fill={pale ? '#eee4d0' : '#637463'} />
    </svg>
  )
}

function Basket({ stress, inspect }: ExampleProps) {
  return (
    <div className="spx-pane">
      <div className="spx-heading">
        <span className="spx-title">购物袋</span>
        <span className="spx-count">枝物器皿</span>
      </div>
      <div className="spx-basket">
        <Teapot pale={inspect} />
        <div className="spx-desc">
          <strong>玄釉陶壶</strong>
          <span>{inspect ? '象牙白' : '墨青'} · 320 mL</span>
          <span>{stress ? '一壶双杯礼盒装' : '单壶装'}</span>
          {stress && <span>壶底刻字「初夏」</span>}
          <div>
            <b>¥286</b>
            <span>× 1</span>
          </div>
        </div>
      </div>
      <div className="spx-shipping">
        <PackageCheck size={18} />
        <span>{stress ? '刻字商品需 7 天制备，暂不支持加急配送。' : '现货，预计明日发出'}</span>
      </div>
    </div>
  )
}

function Agenda({ stress, width }: ExampleProps) {
  const items = [
    ['收集问题清单', '时雨', '5/12'],
    [stress ? '补齐支付异常后的恢复流程说明并走查退款路径' : '走查退款流程', '叶青', '5/14'],
    ['确认发布排期', '常宁', '5/16'],
  ]
  return (
    <div className="spx-dock">
      <div className="spx-agenda" style={width === undefined ? undefined : { maxWidth: width }}>
        <div className="spx-ribbon">
          <LayoutList size={19} />
          本周交付
        </div>
        <div className="spx-agenda-list">
          {items.map(([name, person, date]) => (
            <div key={date} className="spx-task">
              <strong>{name}</strong>
              <div className="spx-owner">
                <span>{person}</span>
                <span>
                  <CalendarDays size={14} />
                  {date}
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="spx-sub">方格 · 移动端迭代</div>
      </div>
    </div>
  )
}

function Queue({ stress }: ExampleProps) {
  const tasks = [
    ['719', '北楼水压', '15:40'],
    ['718', stress ? '西门服务站 · 门禁电源接触不良' : '门禁电源', '14:05'],
    ['715', '食堂排风', '16:00'],
    ['709', stress ? '西门服务站 · 临时照明灯未亮' : '照明检修', '14:50'],
    ['704', '电梯异响', '13:35'],
  ]
  return (
    <div className="spx-pane">
      <div className="spx-heading">
        <span className="spx-title">维修队列</span>
        <span className="spx-count">待处理 5</span>
      </div>
      <div role="table" aria-label="维修工单" className="spx-queue">
        <div role="row">
          {['编号', '事项', '截止'].map((name) => (
            <span role="columnheader" key={name}>
              {name}
            </span>
          ))}
        </div>
        {tasks.map(([id, title, time]) => (
          <div key={id} role="row">
            <span role="cell">
              <Files size={15} />
              {id}
            </span>
            <span role="cell">{title}</span>
            <span role="cell">{time}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function Dates({ stress }: ExampleProps) {
  return (
    <div className="spx-pane">
      <div className="spx-ribbon">
        <Ticket size={20} />
        社区服务券
      </div>
      <div className="spx-notice">
        <strong className="spx-title">居家照护服务券申领</strong>
        <p className="spx-sub">本期服务券可在线上或街道窗口办理。</p>
      </div>
      <dl className="spx-deadlines">
        <div>
          <dt>发布</dt>
          <dd>6 月 10 日</dd>
        </div>
        <div>
          <dt>受理截止</dt>
          <dd data-kind="deadline">
            {stress ? (
              <>
                <span>线上 6 月 28 日 17:00</span>
                <span>窗口 6 月 27 日 16:30</span>
              </>
            ) : (
              '6 月 28 日 17:00'
            )}
          </dd>
        </div>
        <div>
          <dt>启用</dt>
          <dd>7 月 1 日</dd>
        </div>
      </dl>
    </div>
  )
}

function Essay() {
  return (
    <div className="spx-pane">
      <div className="spx-reading-head">
        <BookOpenText size={17} />
        河岸来信 · 第二章
      </div>
      <div className="spx-prose">
        <p>渡口只剩一间小屋。很多年前，外公就在这里给孩子们上课。河水漫上门槛时，大家便把桌椅搬到高处。</p>
        <p>如今木门关着，台阶上晒满了渔网。风吹过树梢，我听见了久违的汽笛声。</p>
      </div>
    </div>
  )
}

function EventNotice({ stress }: ExampleProps) {
  return (
    <div className="spx-pane" lang="zh-CN">
      <div className="spx-event-head">
        <div className="spx-calendar">
          周六<b>16</b>
        </div>
        <div>
          <span className="spx-sub">邻里 · 社区活动</span>
          <div className="spx-title">河畔读书会</div>
        </div>
      </div>
      <div className="spx-event-body">
        <p>这周一起读《河岸来信》的第二章，请带上你喜欢的一个段落（纸质或电子版均可）。</p>
        <p>
          下午两点，在社区中心二楼{' '}
          <span className="spx-fragment" lang="en">
            Room A3
          </span>{' '}
          集合。
        </p>
        <p>
          签到时请出示活动编号{' '}
          <span className="spx-fragment">{stress ? 'BEICHENGREADINGSUMMER2026ROOMA37B31' : 'BC2026A3'}</span>
          。
        </p>
      </div>
    </div>
  )
}

function Quote({ variant, days }: ExampleProps) {
  const list = [
    { name: '松柏颐养中心', fee: 3900, day: false },
    { name: '溪园', fee: 128, day: true },
    { name: '金桂护理院', fee: 4130, day: false },
  ]
  const format = (value: number) => value.toLocaleString('zh-CN')
  return (
    <div className="spx-pane">
      <div className="spx-ribbon">
        <ReceiptText size={19} />
        {['二月', '闰年二月', '六月', '七月'][days - 28]}费用试算 · {days} 天
      </div>
      <p className="spx-sub spx-estimate-note">单人间 · 整月入住 · 仅含基础费</p>
      <div className="spx-heading spx-sub">
        <span>机构及原价</span>
        {variant === 1 && <span>试算（元）</span>}
      </div>
      {list.map(({ name, fee, day }) => (
        <div key={name} className="spx-quote">
          <div>
            <strong>{name}</strong>
            <p className="spx-sub">
              {format(fee)} 元 / {day ? '天' : '月'}
            </p>
          </div>
          {variant === 1 && <b>{format(fee * (day ? days : 1))}</b>}
        </div>
      ))}
    </div>
  )
}

function BookContents({ stress }: ExampleProps) {
  const parts = [
    ['一', '芦苇', '12'],
    ['二', stress ? '河岸的旧渡口与港口档案 Pier No. 4' : '河岸的旧渡口', '48'],
    ['三', '来信', '76'],
    ['四', '风从海边来', '103'],
  ]
  return (
    <div className="spx-pane">
      <div className="spx-book-head">
        <svg role="img" aria-label="河岸来信封面" viewBox="0 0 70 94">
          <rect width="70" height="94" fill="#c2d6d8" />
          <circle cx="46" cy="29" r="14" fill="#ffeed3" />
          <path d="M0 29 18 39l16-6 19 10 17-6v31H0Z" fill="#68888a" />
          <path d="M0 36 20 50 44 45 70 56V80H0Z" fill="#18424a" />
          <path d="M0 61 27 56 70 60v34H0Z" fill="#558e9a" />
          <path d="M52 58Q5 69 27 75T29 94H52Q61 84 35 76T52 58Z" fill="#f5edda" />
          <rect width="4" height="94" fill="#1b2e35" opacity=".15" />
        </svg>
        <div>
          <strong>河岸来信</strong>
          <span className="spx-sub">散文集 · 目录</span>
        </div>
      </div>
      <div className="spx-chapters">
        {parts.map(([no, name, page]) => (
          <div key={no}>
            <span>
              {no}　{name}
            </span>
            <span>{page} 页</span>
          </div>
        ))}
      </div>
    </div>
  )
}

const layouts: Record<number, (props: ExampleProps) => React.ReactElement> = {
  11: Fees,
  12: Questionnaire,
  13: Basket,
  14: Agenda,
  15: Queue,
  16: Dates,
  17: Essay,
  18: EventNotice,
  19: Quote,
  20: BookContents,
}

// The first comparison stays untouched until the reader opens a local experiment.
// Closing it restores the published example. These observations aren't grades.
const actions: Record<number, string> = {
  11: '查看金额对齐线',
  12: '标出五处间隔',
  13: '换成浅色釉',
  14: '测量并调整栏宽',
  15: '隐藏重复图标',
  16: '分别调整字号和字重',
  17: '查看每一行的边界',
  18: '拆开字距和断行规则',
  19: '换一个月试算',
  20: '分开测试字体与位置',
}
const axes: Record<number, string[]> = {
  16: ['放大截止时间', '加粗截止时间'],
  18: ['恢复常规字距', '优先保留完整编号'],
  20: ['目录用系统无衬线字体', '页码靠右对齐'],
}
type Measurement = {
  message: string
  width?: number
  available?: number
}
function measure(root: HTMLElement, id: number, variant: number): Measurement {
  if (id === 11) {
    const edges = Array.from(root.querySelectorAll('.spx-fee'), (el) => el.getBoundingClientRect().right)
    if (edges.length === 3 && Math.max(...edges) > 0) {
      const diff = Math.max(...edges) - Math.min(...edges)
      return {
        message:
          '三个金额栏右边界的最大偏差约为 ' +
          Math.round(diff * 10) / 10 +
          ' CSS px。虚线对应本行右侧的公共边界。',
      }
    }
  }
  if (id === 14) {
    const panel = root.querySelector<HTMLElement>('.spx-agenda')
    if (panel && panel.offsetWidth) {
      const style = getComputedStyle(panel)
      const available = panel.parentElement!.clientWidth - 24 // 两侧各 12px
      const size =
        panel.getBoundingClientRect().width -
        [style.paddingLeft, style.paddingRight, style.borderLeftWidth, style.borderRightWidth].reduce(
          (s, x) => s + parseFloat(x),
          0
        )
      const threshold = 24 * parseFloat(style.fontSize)
      const layout = variant === 1 && size <= threshold ? '上下排列' : '横向分栏'
      return {
        message:
          '内容区约 ' +
          Math.round(size) +
          ' px，当前为' +
          layout +
          '。B 的断点为 ' +
          Math.round(threshold) +
          ' px。' +
          (available - 26 <= threshold ? '当前预览不足以跨过断点。' : ''),
        width: panel.offsetWidth,
        available,
      }
    }
  }
  if (id === 17) {
    const paragraph = root.querySelector<HTMLElement>('.spx-prose p')
    if (paragraph) {
      const style = getComputedStyle(paragraph)
      const height = parseFloat(style.lineHeight)
      if (height > 0 && paragraph.offsetHeight > 0) {
        return {
          message:
            '当前正文 ' +
            style.fontSize +
            '，计算行高约 ' +
            Math.round(height * 100) / 100 +
            ' px。第一段约 ' +
            Math.round(paragraph.offsetHeight / height) +
            ' 行。线标的是行框下沿。',
        }
      }
    }
  }
  return { message: '' }
}

function Study({ id, variant, stress }: SceneProps) {
  const Layout = layouts[id]
  const scope = useId()
  const root = useRef<HTMLDivElement>(null)
  const [inspect, toggle] = useState(false)
  const [first, changeFirst] = useState(variant === 1)
  const [second, changeSecond] = useState(variant === 1)
  const [trialDays, pick] = useState(stress ? 31 : 30)
  const [width, resize] = useState<number | undefined>(undefined)
  const [metrics, report] = useState<Measurement>({ message: '' })
  const days = inspect ? trialDays : stress ? 31 : 30
  const delta = 128 * days - 3900

  useEffect(() => {
    if (!inspect || ![11, 14, 17].includes(id)) return
    const el = root.current
    if (!el) return
    const read = () => report(measure(el, id, variant))
    read()
    if (!window.ResizeObserver) {
      window.addEventListener('resize', read)
      return () => window.removeEventListener('resize', read)
    }
    const observer = new window.ResizeObserver(read)
    for (const item of el.querySelectorAll(
      '.spx-facility,.spx-facility-key,.spx-fee,.spx-dock,.spx-agenda,.spx-prose p'
    ))
      observer.observe(item)
    return () => observer.disconnect()
  }, [inspect, id, variant, width])

  if (!Layout) return null
  return (
    <div
      ref={root}
      className={'spx spx-' + id}
      data-variant={variant}
      data-stress={stress}
      lang="zh-CN"
      data-inspect={inspect}
      data-first={inspect ? first : variant === 1}
      data-second={inspect ? second : variant === 1}
    >
      <Layout
        variant={variant}
        stress={stress}
        inspect={inspect}
        width={inspect ? width : undefined}
        days={days}
      />
      <div className="spx-lens">
        <button
          className="spx-action"
          type="button"
          aria-expanded={inspect}
          aria-controls={scope}
          onClick={() => {
            if (inspect) {
              changeFirst(variant === 1)
              changeSecond(variant === 1)
              pick(stress ? 31 : 30)
              resize(undefined)
              report({ message: '' })
            }
            toggle(!inspect)
          }}
        >
          <Scan size={17} />
          {inspect ? '结束试验并还原' : actions[id]}
        </button>
        <div id={scope} hidden={!inspect} className="spx-trial">
          {inspect && (
            <>
              {id === 11 && (
                <p>{metrics.message || '查看各个金额与右侧虚线之间的空白，哪一项离虚线最远？'}</p>
              )}
              {id === 12 && (
                <p>
                  {variant === 0 ? '每一处 14 px，共 70 px。' : '题内 3 × 6 px，题间 2 × 26 px，共 70 px。'}
                  色带只标出额外的间隔，不含行高里的空白。
                </p>
              )}
              {id === 13 && <p>图框和轮廓大小没有变。换成象牙白之后，你还能清楚看到壶把吗？</p>}
              {id === 14 && (
                <>
                  {metrics.available && metrics.available > 174 && (
                    <label>
                      <span>面板外宽 {metrics.width} px</span>
                      <input
                        type="range"
                        aria-label="面板外宽，单位 CSS 像素"
                        min={170}
                        max={metrics.available}
                        step={1}
                        value={Math.min(metrics.available, width ?? metrics.width ?? metrics.available)}
                        onChange={(event) => resize(event.currentTarget.valueAsNumber)}
                      />
                    </label>
                  )}
                  <p>{metrics.message || '注意观察标题、姓名和日期是否仍然放得下。'}</p>
                </>
              )}
              {id === 15 && <p>保持编号位置和行距，暂时去掉每行相同的标识。你用什么线索寻找目标？</p>}
              {axes[id] && (
                <div className="spx-axis">
                  <label>
                    <input
                      type="checkbox"
                      checked={first}
                      onChange={(event) => changeFirst(event.currentTarget.checked)}
                    />
                    {axes[id][0]}
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={second}
                      onChange={(event) => changeSecond(event.currentTarget.checked)}
                    />
                    {axes[id][1]}
                  </label>
                  <p>一次只改一项。记录哪处变化影响了刚才的任务。</p>
                </div>
              )}
              {id === 17 && (
                <p>{metrics.message || '横线标出每个行框的下沿。看一行正文与相邻段落之间的差异。'}</p>
              )}
              {id === 19 && (
                <>
                  <div className="spx-months">
                    {[28, 29, 30, 31].map((d) => (
                      <button key={d} type="button" aria-pressed={days === d} onClick={() => pick(d)}>
                        {d} 天
                      </button>
                    ))}
                  </div>
                  <p role="status">
                    溪园 128 × {days} = {(days * 128).toLocaleString('zh-CN')} 元，比松柏
                    {delta < 0 ? '少' : '多'} {Math.abs(delta)} 元。
                  </p>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default function SpaceScene(props: SceneProps) {
  return <Study key={[props.id, props.variant, props.stress].join('-')} {...props} />
}

import { useId, useState, useLayoutEffect, useRef } from 'react'
import {
  AlertTriangle,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleHelp,
  Clock3,
  CloudOff,
  FileText,
  Folder,
  Layers,
  ListChecks,
  MessageSquare,
  Moon,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react'
import type { SceneProps } from '../model'
import './color.css'

type Sample = Omit<SceneProps, 'id'>
import { hex, luminance, contrast, type RGB } from '../colorMath'
const white: RGB = [255, 255, 255]

// The poster renders the exact 8-bit sRGB output measured by the ratio panel.
function posterColor(h: number, s: number, l: number): RGB {
  const v = l / 100
  const a = (s / 100) * Math.min(v, 1 - v)
  return [0, 8, 4].map((n) => {
    const k = (n + h / 30) % 12
    return Math.round(255 * (v - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
  }) as RGB
}
function Probe({ fg, bg, name }: { fg: RGB; bg: RGB; name: string }) {
  const ratio = contrast(fg, bg)
  const text = luminance(fg),
    surface = luminance(bg)
  return (
    <div className="ldc-probe">
      <div className="ldc-between" aria-live="polite">
        <b>{name}对比</b>
        <b>{ratio.toFixed(2)}∶1</b>
      </div>
      <div className={'ldc-verdict ' + (ratio < 4.5 ? 'ldc-caution' : '')}>
        {ratio < 4.5 ? <AlertTriangle size={15} /> : <Check size={16} />}
        {ratio < 4.5 ? '低于' : '达到'}普通文本 AA 的 4.5∶1
      </div>
      <details className="ldc-details">
        <summary>查看计算</summary>
        <div className="ldc-values">
          <div>
            前景 {hex(fg)}　相对亮度 {text.toFixed(4)}
          </div>
          <div>
            背景 {hex(bg)}　相对亮度 {surface.toFixed(4)}
          </div>
          <div>
            （{Math.max(text, surface).toFixed(4)} + 0.05）÷（{Math.min(text, surface).toFixed(4)} + 0.05）
          </div>
          <p>仅测这组不透明 sRGB 实色。显示值取近似，判定用未舍入值。</p>
        </div>
      </details>
    </div>
  )
}

function Shorebirds() {
  return (
    <svg aria-hidden="true" className="ldc-birds" viewBox="0 0 136 118" fill="none">
      <circle cx="89" cy="35" r="26" stroke="white" strokeWidth="1.1" strokeOpacity=".7" />
      <path
        fill="#fff"
        d="M3 16C22 15 38 21 52 38C67 19 93 16 121 26C92 22 67 31 58 46L50 50C38 32 22 24 3 16Z"
      />
      <path
        fill="#fff"
        d="M59 63C75 56 83 58 91 63C99 52 111 46 129 46C108 51 99 60 96 68L91 71C82 63 75 60 59 63Z"
      />
      <path fill="#fff" opacity=".82" d="M12 59Q25 57 34 65Q44 58 56 62Q43 62 35 70Q25 62 12 59Z" />
      <g stroke="white" strokeWidth="1.3" strokeLinecap="round">
        <path d="M8 89Q32 83 54 89T99 89T133 89" />
        <path d="M30 96Q44 94 59 97T93 97T123 96" />
        <path d="M48 105Q63 108 84 105T117 104" />
        <path d="M73 112L96 111" />
      </g>
    </svg>
  )
}

function Birdwatch({ variant, stress }: Sample) {
  const [s, setS] = useState(74),
    [l, setL] = useState(42)
  const h = variant ? 42 : 216,
    bg = posterColor(h, s, l)
  return (
    <>
      <div className="ldc-appbar">
        <span>邻里 · 周末活动</span>
        <span>自然观察</span>
      </div>
      <div className="ldc-poster" style={{ background: hex(bg) }}>
        <div>
          <b>06.21</b>
          <strong>海边观鸟</strong>
        </div>
        <Shorebirds />
        {stress && <div className="ldc-wait">名额已满，可登记候补</div>}
      </div>
      <div className="ldc-poster-date">下午 4 点 · 西堤入口集合</div>
      <div className="ldc-mixer">
        <div className="ldc-between">
          <b>色相 {h}°</b>
          <span>{hex(bg)}</span>
          <button
            type="button"
            className="ldc-act"
            disabled={s === 74 && l === 42}
            onClick={() => {
              setS(74)
              setL(42)
            }}
          >
            <RotateCcw size={14} />
            复位
          </button>
        </div>
        <label>
          饱和度
          <input
            type="range"
            min="0"
            max="100"
            value={s}
            aria-label="海报饱和度"
            aria-valuetext={s + '%'}
            onChange={(e) => setS(+e.target.value)}
          />
          <span>{s}%</span>
        </label>
        <label>
          明度
          <input
            type="range"
            min="0"
            max="100"
            value={l}
            aria-label="海报明度"
            aria-valuetext={l + '%'}
            onChange={(e) => setL(+e.target.value)}
          />
          <span>{l}%</span>
        </label>
        <div className="ldc-between" aria-live="polite">
          <span>白字与底色</span>
          <b>约 {contrast(white, bg).toFixed(2)}∶1</b>
        </div>
      </div>
    </>
  )
}

function Quote({ variant, stress }: Sample) {
  const fg: RGB = variant ? [97, 97, 97] : [118, 118, 118],
    bg: RGB = stress ? [234, 242, 239] : white
  return (
    <div className="ldc-pad">
      <div className="ldc-appbar">
        <span>颐邻 · 费用试算</span>
        <span>三人间</span>
      </div>
      <div className="ldc-quote" style={{ background: hex(bg), borderColor: stress ? '#39765e' : '#d8dddd' }}>
        <div className="ldc-between">
          <strong>松柏颐养中心</strong>
          {stress && <CheckCircle2 size={17} color="#185741" aria-label="已选中" />}
        </div>
        <div className="ldc-cost">
          <strong>3,500</strong>
          <span>元/月起</span>
        </div>
        <div className="ldc-terms" style={{ color: hex(fg) }}>
          含床位和餐费。护理费另计，评估后再核算。
        </div>
      </div>
      <Probe fg={fg} bg={bg} name="说明文字" />
    </div>
  )
}

// Textile product artwork, repeated on the catalogue and the checkout.
function Linen() {
  return (
    <svg className="ldc-linen" viewBox="0 0 104 104" role="img" aria-label="靛蓝条纹的燕麦色亚麻桌旗">
      <path fill="#eae0ce" d="M0 0H104V104H0z" />
      <path fill="#ddd0bb" d="M0 100L104 48V104H0Z" />
      <g transform="rotate(-17 52 52)">
        <path fill="#726756" opacity=".45" d="M17 30H89V88H17z" />
        <path fill="#beb29a" d="M12 21H86V82H12z" />
        <path fill="#f8f1df" d="M12 20H86V76H12z" />
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} stroke="#d9cdb7" strokeWidth=".7" d={'M12 ' + (22 + 3.4 * i) + 'h74'} />
        ))}
        <path stroke="#314a65" strokeWidth="4" d="M21 20v56m55-56v56" />
        <path stroke="#314a65" strokeWidth="1.2" d="M26 20v56m45-56v56" />
        <path fill="#bcae93" d="M12 52Q42 45 86 51v8l-74 2Z" />
        <path fill="#f3ecd9" d="M12 48Q42 43 86 49v7Q54 51 12 56Z" />
        <path stroke="#314a65" strokeWidth="4" d="M21 47v8m55-7v7" />
        <path stroke="#314a65" strokeWidth="1.2" d="M26 47v8m45-7v7" />
        <rect x="41" y="39" width="18" height="24" fill="#b56936" />
        <path d="M46 47h8m-8 4h8m-6 4h4" stroke="#fff2da" strokeWidth="1.6" />
        {Array.from({ length: 19 }, (_, i) => (
          <path key={i} stroke="#eee4cf" strokeWidth="1.8" d={'M' + (13 + 4 * i) + ' 76v8'} />
        ))}
      </g>
    </svg>
  )
}

function Checkout({ variant, stress }: Sample) {
  const rows = stress ? ['店铺优惠', '会员减免', '积分抵扣'] : ['店铺优惠']
  const sums = [20, 15, 5],
    price = 269 - rows.reduce((total, _, i) => total + sums[i], 0)
  return (
    <div className="ldc-pad">
      <div className="ldc-appbar">
        <strong>确认订单</strong>
        <span>枝物</span>
      </div>
      <div className="ldc-inline ldc-bill-item">
        <Linen />
        <div>
          <strong>亚麻桌旗</strong>
          <div className="ldc-caption">燕麦白 · 1 件</div>
        </div>
        <b>¥269</b>
      </div>
      <div className="ldc-coupons">
        {rows.map((r, i) => (
          <div key={r} className={'ldc-between ldc-saving ' + (variant ? 'ldc-slim' : '')}>
            <span>{r} · 已抵扣</span>
            <strong>−¥{sums[i]}</strong>
          </div>
        ))}
      </div>
      <div className="ldc-total">
        <span>实付</span>
        <strong>¥{price}</strong>
      </div>
      <span className="ldc-pay">确认支付 ¥{price}</span>
    </div>
  )
}

function WorkQueue({ variant, stress }: Sample) {
  const [gray, setGray] = useState(false)
  const rows = [
    { name: '上门时段调整', team: '客服组', tone: 'red', status: '处理中', risk: 'blue', Icon: Clock3 },
    {
      name: '现场验收报告',
      team: '交付组',
      tone: 'blue',
      status: '已解决',
      risk: 'green',
      Icon: CheckCircle2,
    },
    {
      name: '重复扣费核对',
      team: '财务组',
      tone: 'green',
      status: '已逾期',
      risk: 'red',
      Icon: AlertTriangle,
    },
    { name: '旧订单换地址', team: '客服组', tone: 'red', status: '待核实', risk: 'gray', Icon: CircleHelp },
  ]
  return (
    <>
      <div style={{ filter: gray ? 'grayscale(100%)' : 'none' }}>
        <div className="ldc-appbar">
          <strong>值班队列</strong>
          <span>远桥工单台</span>
        </div>
        <div className="ldc-queue">
          {rows.slice(0, stress ? 4 : 3).map(({ name, team, tone, status, risk, Icon }) => (
            <div key={name} className="ldc-ticket">
              <div className="ldc-jobname">{name}</div>
              <div className="ldc-inline">
                <span className={'ldc-tag ldc-' + (variant ? 'gray' : tone)}>{team}</span>
                <span className={'ldc-tag ldc-' + risk}>
                  <Icon size={14} aria-hidden />
                  {status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <label className="ldc-option">
        <input type="checkbox" checked={gray} onChange={(e) => setGray(e.target.checked)} />
        灰度预览
      </label>
    </>
  )
}

// Oklab to linear sRGB coefficients from Björn Ottosson's 2021 matrix.
// https://bottosson.github.io/posts/oklab/
// Teaching experiment only: reduce C in .001 steps at fixed L and h. This
// intentionally avoids emulating a browser's gamut-mapping algorithm.
function srgbCandidate(light: number, chroma: number, hue: number) {
  const angle = (hue * Math.PI) / 180
  const redAxis = Math.cos(angle),
    yellowAxis = Math.sin(angle)
  for (let i = 0; i <= Math.ceil(chroma * 1000); i++) {
    const c = Math.max(0, chroma - i / 1000),
      a = c * redAxis,
      b = c * yellowAxis
    const l = (light + 0.3963377774 * a + 0.2158037573 * b) ** 3
    const m = (light - 0.1055613458 * a - 0.0638541728 * b) ** 3
    const s = (light - 0.0894841775 * a - 1.291485548 * b) ** 3
    const rgb = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ]
    // Tolerate sub-channel error from the rounded Oklab coefficients.
    if (rgb.every((x) => x >= -1e-6 && x <= 1 + 1e-6)) {
      const values = rgb.map((x) =>
        Math.max(
          0,
          Math.min(255, Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)))
        )
      ) as RGB
      return { values, c }
    }
  }
  throw Error('超出实验的明度范围')
}
function Gamut({ bg }: { bg: RGB }) {
  const [light, L] = useState(75),
    [chroma, C] = useState(18),
    [hue, H] = useState(286)
  const candidate = srgbCandidate(light / 100, chroma / 100, hue)
  const rows: [string, number, (n: number) => void, number, number, string][] = [
    ['明度 L', light, L, 5, 95, light + '%'],
    ['色度 C', chroma, C, 0, 40, (chroma / 100).toFixed(2)],
    ['色相 h', hue, H, 0, 359, hue + '°'],
  ]
  return (
    <details className="ldc-details ldc-gamut">
      <summary>试配 OKLCH 色阶</summary>
      <p>选择下方一档明度，观察色度能否原样保留。色块显示转换后的 sRGB 候选。</p>
      <div className="ldc-steps">
        {[35, 50, 65, 80, 95].map((n) => {
          const stop = srgbCandidate(n / 100, chroma / 100, hue)
          return (
            <button
              key={n}
              type="button"
              aria-pressed={n === light}
              aria-label={'选择明度 ' + n + '%'}
              onClick={() => L(n)}
            >
              <span style={{ background: hex(stop.values) }} />
              {n}%
            </button>
          )
        })}
      </div>
      <div className="ldc-mixer">
        {rows.map(([label, v, set, min, max, text]) => (
          <label key={label}>
            {label}
            <input
              type="range"
              value={v}
              min={min}
              max={max}
              aria-label={'OKLCH ' + label}
              aria-valuetext={text}
              onChange={(e) => set(+e.target.value)}
            />
            <span>{text}</span>
          </label>
        ))}
      </div>
      <div className="ldc-gamut-tile" style={{ background: hex(bg) }}>
        <span className="ldc-link" style={{ color: hex(candidate.values) }}>
          查看冲突
        </span>
      </div>
      <div className="ldc-gamut-result" aria-live="polite">
        <b>
          {hex(candidate.values)} · 约 {contrast(candidate.values, bg).toFixed(2)}∶1
        </b>
        <p>
          {candidate.c < chroma / 100
            ? '超出 sRGB 色域，色度已降到 ' + candidate.c.toFixed(3) + '。'
            : '在 sRGB 色域内，保留原色度。'}
        </p>
      </div>
      <p>本实验以 0.001 为步长降低色度，直到可显示。保持明度和色相输入，实际浏览器的映射策略可能不同。</p>
      <button
        type="button"
        className="ldc-act"
        onClick={() => {
          L(75)
          C(18)
          H(286)
        }}
        disabled={light === 75 && chroma === 18 && hue === 286}
      >
        <RotateCcw size={14} />
        恢复候选色
      </button>
    </details>
  )
}

function DarkTheme({ variant, stress }: Sample) {
  const [light, setLight] = useState(false)
  const fg: RGB = variant && !light ? [188, 178, 255] : [87, 68, 184]
  const base: RGB = light ? white : [23, 29, 45],
    bg: RGB = !stress ? base : light ? [244, 244, 250] : [57, 61, 86]
  const ink = light ? '#21253c' : '#f3f5ff',
    caption = light ? '#545a6d' : '#c6cbdb'
  return (
    <>
      <div className="ldc-night" style={{ background: hex(base), color: ink }}>
        <div className="ldc-between">
          <b>方格 · 云端同步</b>
          <span style={{ color: caption }}>{stress ? '浮层' : '页面'}</span>
        </div>
        <div className="ldc-panel" style={{ background: hex(bg) }}>
          <div className="ldc-inline">
            <FileText size={22} />
            <strong>交付清单.md</strong>
          </div>
          <div className="ldc-inline" style={{ color: caption }}>
            <CloudOff size={16} />
            存在另一份更新
          </div>
          <span className="ldc-link" style={{ color: hex(fg) }}>
            查看冲突
          </span>
        </div>
      </div>
      <label className="ldc-option">
        <input type="checkbox" checked={light} onChange={(e) => setLight(e.target.checked)} />
        <Moon size={15} />
        切回浅色参照
      </label>
      <div className="ldc-gutter">
        <Probe fg={fg} bg={bg} name="「查看冲突」文字" />
        <Gamut bg={bg} />
      </div>
    </>
  )
}
function Receipt({ variant, stress }: Sample) {
  const note = stress
    ? variant
      ? '暂时查不到申请结果。请先查看记录，避免重复提交。'
      : '有点慢，请放心，我们正在处理。'
    : variant
      ? '机构还没确认到访时间。您可以在记录中撤回申请。'
      : '请放心，我们会尽快联系您。'
  return (
    <div className="ldc-pad ldc-receipt">
      <div className="ldc-appbar">
        <span>颐邻 · 参观预约</span>
        <span>回执</span>
      </div>
      <div className="ldc-status">
        <span className="ldc-seal">{stress ? <CircleHelp size={26} /> : <Clock3 size={26} />}</span>
        <strong>{stress ? '暂未确认提交结果' : '预约申请已送达'}</strong>
        <p>{note}</p>
      </div>
      <div className="ldc-venue">
        <strong>松柏颐养中心</strong>
        <div className="ldc-inline">
          <CalendarDays size={16} />
          意向时段 · 周六 10:00
        </div>
      </div>
      <details className="ldc-details ldc-record">
        <summary>查看预约记录</summary>
        <p>{stress ? '暂时无法查询。网络恢复后请重新查看。' : '等待机构确认 · 可撤回申请'}</p>
      </details>
    </div>
  )
}

function Checklist({ variant, stress }: Sample) {
  const [guided, setGuided] = useState(false)
  const [uniform, setUniform] = useState(Boolean(variant))
  const items = [
    { name: '核对上线范围', info: '产品 · 已完成', Icon: Folder, size: 20 },
    {
      name: stress ? '检查隐私授权与数据导出权限是否符合发布约定' : '检查访问权限',
      info: stress ? '阻塞 · 导出权限缺少审核记录' : '安全 · 待复核',
      Icon: ShieldCheck,
      size: 24,
    },
    { name: '确认回滚计划', info: '研发 · 已完成', Icon: Layers, size: 28 },
  ]
  return (
    <>
      <div className="ldc-appbar">
        <span className="ldc-inline">
          <ListChecks size={18} />
          发布前检查
        </span>
        <span>方格</span>
      </div>
      <div
        className={
          'ldc-checks ' + (variant ? 'ldc-rule-list' : 'ldc-frame-list') + (guided ? ' ldc-guided' : '')
        }
      >
        {items.map(({ name, info, Icon, size }, i) => (
          <div className="ldc-check" key={i}>
            <span className="ldc-slot" style={{ width: uniform ? 24 : size }}>
              <Icon size={18} aria-hidden />
            </span>
            <div>
              <span className="ldc-taskname">{name}</span>
              <div className={'ldc-caption ' + (stress && i === 1 ? 'ldc-blocked' : '')}>{info}</div>
            </div>
          </div>
        ))}
      </div>
      {guided && (
        <p className="ldc-guide-note" aria-live="polite">
          以 24px 的图标槽为基准，三行起点分别偏移 {uniform ? '0、0、0' : '−4、0、+4'} px。
        </p>
      )}
      <div className="ldc-toggles">
        <label className="ldc-option">
          <input type="checkbox" checked={uniform} onChange={(e) => setUniform(e.target.checked)} />
          统一图标槽
        </label>
        <label className="ldc-option">
          <input type="checkbox" checked={guided} onChange={(e) => setGuided(e.target.checked)} />
          对齐线
        </label>
      </div>
    </>
  )
}

function Brand({ variant, stress }: Sample) {
  return (
    <div className="ldc-brand" style={{ filter: stress ? 'grayscale(100%)' : 'none' }}>
      <div className="ldc-caption">商品页</div>
      <div className="ldc-brand-box ldc-woven">
        <Linen />
        <div>
          {!stress && <span className="ldc-sign">枝物</span>}
          <strong>亚麻桌旗</strong>
          <div className="ldc-caption">燕麦白 · ¥269</div>
        </div>
      </div>
      <div className="ldc-caption">订单回执</div>
      <div className={'ldc-brand-box ldc-confirm ' + (variant ? 'ldc-woven' : '')}>
        {!stress && <span className="ldc-sign">枝物</span>}
        <div className="ldc-inline">
          <CheckCircle2 size={20} />
          <strong>支付成功</strong>
        </div>
        <div className="ldc-between">
          <span>亚麻桌旗</span>
          <b>¥269</b>
        </div>
        <div className="ldc-caption">订单号 ZW-0621</div>
      </div>
    </div>
  )
}

function PricingDetails({ variant, stress }: Sample) {
  return (
    <div className="ldc-pad">
      <div className="ldc-appbar">
        <span>颐邻 · 费用详情</span>
        <span>三人间</span>
      </div>
      <div className="ldc-price-box">
        <strong>松柏颐养中心</strong>
        <div className="ldc-caption">每人基础月费</div>
        <div className="ldc-cost">
          {stress ? (
            <b>基础月费待确认</b>
          ) : (
            <>
              <strong>3,500</strong>
              <span>元/月起</span>
            </>
          )}
        </div>
        {variant === 1 && (
          <>
            <p>{stress ? '床位费待确认，餐费每月 900 元。' : '含床位和餐费。'}护理费另计。</p>
            <div className="ldc-caption">机构提供 · 3 月 12 日更新</div>
          </>
        )}
        <details className="ldc-details">
          <summary>费用明细</summary>
          <div className="ldc-details-body">
            <div className="ldc-between">
              <span>床位费</span>
              <b>{stress ? '待确认' : '2,600 元/月'}</b>
            </div>
            <div className="ldc-between">
              <span>餐费</span>
              <b>900 元/月</b>
            </div>
            <div className="ldc-between">
              <span>护理费</span>
              <b>评估后另计</b>
            </div>
            {!variant && <div className="ldc-caption">机构提供 · 3 月 12 日更新</div>}
          </div>
        </details>
        <details className="ldc-details ldc-consult">
          <summary>向机构核实哪些费用？</summary>
          <p>
            {stress
              ? '请问三人间的床位费是多少？餐费还是每月 900 元吗？'
              : '请问三人间目前还有每月 3,500 元的床位和餐费组合吗？'}
            护理费按什么条件确定，还有哪些一次性费用？
          </p>
        </details>
      </div>
    </div>
  )
}

function Reader({ variant, stress }: Sample) {
  const count = stress ? 3 : 0
  const [expanded, setExpanded] = useState(stress && !variant)
  const sectionId = useId()
  const article = useRef<HTMLDivElement>(null)
  const anchor = useRef<HTMLParagraphElement>(null)
  const [position, setPosition] = useState<null | number>(null)
  useLayoutEffect(() => {
    const body = article.current,
      target = anchor.current
    if (!body || !target || typeof ResizeObserver === 'undefined') return
    const measure = () => {
      if (!body.getBoundingClientRect().width) return
      const distance = target.getBoundingClientRect().top - body.getBoundingClientRect().top
      setPosition(Math.round(distance))
    }
    const observer = new ResizeObserver(measure)
    observer.observe(body)
    measure()
    return () => observer.disconnect()
  }, [])
  const discussion = (
    <div className={'ldc-discuss ' + (expanded ? 'ldc-discuss-open' : '')}>
      <button
        type="button"
        className="ldc-discuss-toggle"
        aria-controls={sectionId}
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        <MessageSquare size={15} />
        {expanded ? '收起讨论' : '查看讨论'}（{count}）
      </button>
      <div hidden={!expanded} id={sectionId} className="ldc-conversation">
        {count ? (
          <>
            <div className="ldc-caption">最新讨论</div>
            <p>纸船 · 为什么要等到退潮再走？</p>
            <details className="ldc-details">
              <summary>早先的两条</summary>
              <p>听风 · 这里是在回忆童年吗？</p>
              <p>小禾 · 我在想那双旧鞋。</p>
            </details>
          </>
        ) : (
          <span>还没有讨论。</span>
        )}
      </div>
    </div>
  )
  return (
    <div className="ldc-reader">
      <div className="ldc-between ldc-caption">
        <span>纸页 · 海堤</span>
        <span>第三章</span>
      </div>
      <div ref={article} className="ldc-prose">
        <strong>等潮</strong>
        <p>外祖父把鞋放在石阶上。那双鞋里装着半把细沙，他说，等到退潮再走。</p>
        {!variant && discussion}
        <p ref={anchor}>潮水慢慢退去，堤岸露出一条小路。远处的船刚刚点灯。</p>
        {variant === 1 && discussion}
      </div>
      {position !== null && (
        <div className="ldc-pos" aria-live="polite">
          第二段距正文区顶部约 {position} px
        </div>
      )}
    </div>
  )
}

export default function ColorScene({ id, variant, stress }: SceneProps) {
  const sample = { variant, stress }
  return (
    <div className={'ldc-scene ldc-u' + id}>
      {id === 21 && <Birdwatch key={variant} {...sample} />}
      {id === 22 && <Quote {...sample} />}
      {id === 23 && <Checkout {...sample} />}
      {id === 24 && <WorkQueue {...sample} />}
      {id === 25 && <DarkTheme {...sample} />}
      {id === 41 && <Receipt {...sample} />}
      {id === 42 && <Checklist key={variant} {...sample} />}
      {id === 43 && <Brand {...sample} />}
      {id === 44 && <PricingDetails {...sample} />}
      {id === 45 && <Reader key={variant + '-' + stress} {...sample} />}
    </div>
  )
}

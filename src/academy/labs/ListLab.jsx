import React, { useLayoutEffect, useState, useRef, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUp,
  ArrowDown,
  ArrowRight,
  ImageOff,
  Info,
  MapPin,
  Save as SaveIcon,
  Check,
  ArrowLeftRight,
  Plus,
} from 'lucide-react'
import { useStudy, useRecord, parseStudy } from '../state'
import { CodeBlock, Dialog, Segments, IconButton, Gloss } from '../UIKit'
import { Board, LabTitle, LabReflection, Options, Range } from './Shared'
import './listlab.css'

const inventory = [
  [
    '松柏颐养中心',
    'court',
    3500,
    '月',
    '含餐，护理费另计',
    3.2,
    '双人间',
    4,
    ['医养结合', '康复训练', '日间照料'],
  ],
  [
    '栖霞长者之家',
    'lounge',
    3200,
    '月',
    '不含餐，餐费 680 元 / 月',
    2.7,
    '双人间',
    1,
    ['日间照料', '认知照护', '助浴服务'],
  ],
  ['溪畔康养院', 'room', 155, '天', '含餐，不含陪诊', 1.6, '单人间', 0, ['康复训练', '短期托养', '活动室']],
  [
    '春晖护理中心',
    'house',
    3800,
    '月',
    '含餐，护理费需评估',
    5.3,
    '双人间',
    2,
    ['医养结合', '认知照护', '助浴服务'],
  ],
  [
    '梧桐里长者照护站',
    'bed',
    null,
    '月',
    '需确认房型与照护等级',
    4.2,
    '三人间',
    null,
    ['临时托管', '康复训练', '短期托养'],
  ],
  [
    '晴川颐养公寓',
    'lobby',
    4500,
    '月',
    '含餐，单间另计',
    7.1,
    '双人间',
    3,
    ['活动室', '日间照料', '短期托养'],
  ],
  [
    '湖滨养老服务中心',
    'court',
    3650,
    '月',
    '含餐，不含耗材',
    2.9,
    '双人间',
    1,
    ['认知照护', '康复训练', '助浴服务'],
  ],
  [
    '和悦长者公寓',
    'lounge',
    4400,
    '月',
    '餐费 720 元 / 月另计',
    6.4,
    '单人间',
    5,
    ['日间照料', '康复训练', '独立卫浴'],
  ],
  [
    '青禾日间照料站',
    'room',
    110,
    '天',
    '含午餐，不提供住宿',
    1.2,
    '日间休息区',
    null,
    ['日间照料', '助浴服务', '康复训练'],
  ],
  ['云畔康养院', 'bed', 4800, '月', '含餐，陪诊另计', 8.6, '双人间', 0, ['助浴服务', '康复训练', '短期托养']],
]
const goals = [
  [
    '家属比预算',
    '每月预算 4,000 元，比较两家含餐基础支出。价格周期和未含项目应该放在哪里？',
    '报价口径、计价周期和缺价说明是选择依据。月费和日费不能直接排行。',
  ],
  [
    '长辈找服务',
    '由长辈本人找附近可做康复训练的地方，并确认是否有双人间。',
    '服务与房型比大幅环境图更直接。字体放大后，留意同一条记录是否还容易读完。',
  ],
  [
    '顾问查床位',
    '咨询人员需要快速核对十家机构的床位与更新时间，并列出两家待核实的机构。',
    '余位和数据来源要相邻。高密度的价值取决于能否一眼找到对的那一行。',
  ],
]
const presets = [
  {
    name: '图文浏览',
    order: 'cbadef',
    show: 'cba',
    size: 16,
    gap: 14,
    picture: 2,
    emphasis: 0,
    cta: 1,
    badge: 2,
  },
  {
    name: '信息比较',
    order: 'abcdfe',
    show: 'abcdf',
    size: 16,
    gap: 10,
    picture: 1,
    emphasis: 1,
    cta: 0,
    badge: 2,
  },
  {
    name: '紧凑核对',
    order: 'efbdca',
    show: 'efbd',
    size: 14,
    gap: 6,
    picture: 0,
    emphasis: 2,
    cta: 2,
    badge: 1,
  },
]
const initial = { ...presets[1], plan: 1, goal: 0, edge: 0, width: 0, zoom: 0 }
const widths = [0, 320, 390, 430]
const zooms = [1, 1.5, 2]
const variables = ['基础费用', '距离', '服务标签', '房型', '剩余床位', '数据来源']
const fields = Object.fromEntries(variables.map((v, i) => ['abcdef'[i], v]))
const pics = ['无图', '缩略图', '宽幅图']
const emphasis = ['名称', '费用', '床位']
const actions = ['查看详情', '加入比较', '展开字段']
const edges = ['原始数据', '超长名称', '费用缺失', '暂无床位', '图片失效', '长服务标签', '全部叠加']
const trial = (c, i) => i === 0 && c.edge > 0
function values(c, i) {
  let [name, img, price, cycle, coverage, distance, room, beds, tags] = inventory[i]
  const edge = (n) => trial(c, i) && (c.edge === n || c.edge === 6)
  if (edge(1)) name = '松柏颐养中心东城区康复护理与日间照料综合服务分中心'
  if (edge(2)) {
    price = null
    coverage = '未提供费用明细，请咨询机构'
  }
  if (edge(3)) beds = 0
  if (edge(4)) img = null
  if (edge(5)) tags = ['认知障碍长者日间照护', '康复训练及复诊陪同', '个性化营养配餐']
  return {
    name,
    img,
    price,
    cycle,
    coverage,
    distance,
    room,
    beds,
    tags,
    source: '机构填报 · 06/' + (18 - i) + ' 更新',
  }
}
const amount = (p) => (p == null ? '费用待核实' : '¥' + p.toLocaleString('zh-CN'))
const fieldsFor = (d) => ({
  a: amount(d.price) + (d.price == null ? '' : ' / ' + d.cycle + '起') + '，' + d.coverage,
  b: d.distance + ' km',
  c: d.tags.join('、'),
  d: d.room,
  e: d.beds == null ? '待核实' : d.beds ? '余 ' + d.beds + ' 床' : '暂无床位',
  f: d.source,
})
function Piece({ member, c, d }) {
  const m = fieldsFor(d)
  switch (member) {
    case 'a':
      return (
        <div className="lc-cost">
          <div>
            <b>{amount(d.price)}</b>
            {d.price != null && <span> / {d.cycle}起</span>}
          </div>
          <span>{d.coverage}</span>
        </div>
      )
    case 'b':
      return (
        <div className="lc-location">
          <MapPin size={14} />
          距您 {m.b}
        </div>
      )
    case 'c':
      return c.badge ? (
        <div className="lc-labels">
          {d.tags.slice(0, c.badge).map((t) => (
            <span key={t}>{t}</span>
          ))}
          {c.badge < 3 && <small>等 {d.tags.length} 项</small>}
        </div>
      ) : null
    case 'd':
      return <div>房型 · {m.d}</div>
    case 'e':
      return <div className="lc-beds">{m.e}</div>
    default:
      return <div className="lc-source">{m.f}</div>
  }
}
function Detail({ d }) {
  const m = fieldsFor(d)
  return (
    <dl className="lc-details">
      {Object.entries(m).map(([key, v]) => (
        <div key={key}>
          <dt>{fields[key]}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}
const picture = (d) =>
  d.img ? (
    <img src={'./media/' + d.img + '.jpg'} alt="机构环境示例" />
  ) : (
    <div className="lc-missing">
      <ImageOff size={24} />
      暂无图片
    </div>
  )
function Record({ c, index, open, selected, toggle }) {
  const d = values(c, index)
  const [expanded, flip] = useState(false)
  const visible = shown(c)
  const featured = c.picture === 1 ? visible.shift() : null
  function act() {
    if (c.cta === 0) open(index)
    else if (c.cta === 1) toggle(index)
    else flip(!expanded)
  }
  return (
    <div className={'lc-card lc-type' + c.picture + ' lc-weight' + c.emphasis}>
      {c.picture === 2 && <div className="lc-scene">{picture(d)}</div>}
      <div className="lc-content">
        <div className="lc-head">
          {c.picture === 1 && <div className="lc-thumb">{picture(d)}</div>}
          <div className="lc-ident">
            <b>{d.name}</b>
            {featured && <Piece member={featured} c={c} d={d} />}
          </div>
        </div>
        <div className="lc-members">
          {visible.map((k) => (
            <Piece key={k} member={k} c={c} d={d} />
          ))}
        </div>
        <div className="lc-actions">
          {c.cta !== 1 ? (
            <button className="lc-secondary" aria-pressed={selected} onClick={() => toggle(index)}>
              {selected ? <Check size={15} /> : <Plus size={15} />}
              {selected ? '移出比较' : '加入比较'}
            </button>
          ) : (
            <button className="lc-secondary" onClick={() => open(index)}>
              查看详情
            </button>
          )}
          <button
            className="lc-primary"
            onClick={act}
            aria-pressed={c.cta === 1 ? selected : undefined}
            aria-expanded={c.cta === 2 ? expanded : undefined}
          >
            {c.cta === 1 && selected ? '移出比较' : c.cta === 2 && expanded ? '收起字段' : actions[c.cta]}
          </button>
        </div>
        {c.cta === 2 && expanded && <Detail d={d} />}
      </div>
    </div>
  )
}
function Phone({ c, measure }) {
  const [dialog, open] = useState(null),
    [selected, change] = useState([])
  const [msg, tell] = useState('')
  const holder = useRef(null),
    screen = useRef(null)
  const [zoom, setZoom] = useState(1)
  const target = widths[c.width]
  function update() {
    const el = screen.current,
      box = holder.current
    if (!el || !box) return
    const scale = target ? Math.min(1, (box.clientWidth - 2) / target) : 1
    setZoom(scale)
    const cards = [...el.querySelectorAll('.lc-card')]
    const top = el.getBoundingClientRect().top,
      base = el.scrollTop * scale
    const count = cards.filter(
      (a) => a.getBoundingClientRect().bottom + base - top <= el.getBoundingClientRect().height + 1
    ).length
    const height = cards[0]?.offsetHeight || 0
    measure({ width: el.clientWidth, view: el.clientHeight, count, height, scale })
  }
  useLayoutEffect(() => {
    const el = screen.current,
      box = holder.current
    const ro = new ResizeObserver(update)
    ro.observe(el)
    ro.observe(box)
    for (const card of el.querySelectorAll('.lc-card')) ro.observe(card)
    update()
    return () => ro.disconnect()
  }, [c, zoom])
  useLayoutEffect(() => {
    screen.current.scrollTop = 0
  }, [c.width, c.zoom, c.edge, c.plan])
  const toggle = (i) => {
    if (selected.includes(i)) {
      change(selected.filter((n) => n !== i))
      tell('')
      return
    }
    if (selected.length > 1) {
      tell('已选两家，请先移出一家。')
      return
    }
    change([...selected, i])
    tell('')
  }
  return (
    <div className="lc-holder" ref={holder}>
      <div
        className="lc-screen"
        style={{
          width: target ? target + 'px' : '100%',
          zoom,
          '--lc-gap': c.gap + 'px',
          '--lc-type': c.size * zooms[c.zoom] + 'px',
        }}
        ref={screen}
        aria-label="机构推荐列表预览，可上下滚动"
        tabIndex="0"
      >
        <div className="lc-navbar">
          <b>附近机构</b>
          <span>共 10 家</span>
        </div>
        {inventory.map((d, i) => (
          <Record key={i} index={i} c={c} open={open} selected={selected.includes(i)} toggle={toggle} />
        ))}
      </div>
      {selected.length > 0 && (
        <div className="ds-between lc-compare">
          <span role="status">{msg || '已选择 ' + selected.length + ' 家'}</span>
          <div className="ds-actions">
            <button
              className="ds-quiet"
              onClick={() => {
                change([])
                tell('')
              }}
            >
              清空
            </button>
            <button className="ds-link" onClick={() => open('compare')}>
              {selected.length === 2 ? '并排核对' : '查看已选'}
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}
      {dialog !== null && (
        <Dialog
          mode="popup"
          title={dialog === 'compare' ? '比较机构' : values(c, dialog).name}
          close={() => open(null)}
        >
          {dialog !== 'compare' ? (
            <>
              <Detail d={values(c, dialog)} />
              <button
                className="ds-btn"
                onClick={() => {
                  toggle(dialog)
                  open(null)
                }}
              >
                {selected.includes(dialog) ? '移出比较' : '加入比较'}
              </button>
            </>
          ) : (
            <div className={'lc-both ' + (selected.length === 1 ? 'single' : '')}>
              {selected.map((i) => (
                <div key={i}>
                  <h3>{values(c, i).name}</h3>
                  <Detail d={values(c, i)} />
                  <button
                    className="ds-link"
                    onClick={() => {
                      toggle(i)
                      if (selected.length === 1) open(null)
                    }}
                  >
                    移出比较
                  </button>
                </div>
              ))}
            </div>
          )}
          <p className="ds-muted ds-small">教学模拟，不同计费周期与包含项不能直接相减。</p>
        </Dialog>
      )}
    </div>
  )
}
function Ranking({ c, write }) {
  function move(i, delta) {
    const arr = [...c.order]
    const dest = i + delta
    ;[arr[dest], arr[i]] = [arr[i], arr[dest]]
    write({ order: arr.join('') })
  }
  return (
    <div className="lc-ranking">
      <b>字段顺序与可见性</b>
      <p>取消勾选只从列表移除，完整信息在详情或展开区保留。</p>
      {[...c.order].map((k, i) => (
        <div className="ds-between" key={k}>
          <label>
            <input
              type="checkbox"
              checked={c.show.includes(k)}
              onChange={(e) => write({ show: e.target.checked ? c.show + k : c.show.replace(k, '') })}
            />
            {fields[k]}
          </label>
          <div className="ds-actions">
            <IconButton label={'上移' + fields[k]} disabled={i === 0} onClick={() => move(i, -1)}>
              <ArrowUp size={16} />
            </IconButton>
            <IconButton
              label={'下移' + fields[k]}
              disabled={i === c.order.length - 1}
              onClick={() => move(i, 1)}
            >
              <ArrowDown size={16} />
            </IconButton>
          </div>
        </div>
      ))}
    </div>
  )
}
const shown = (c) => [...c.order].filter((v) => c.show.includes(v) && (v !== 'c' || c.badge > 0))
function critique(c) {
  const seen = shown(c)
  const need = ['a', 'cbd', 'ef'][c.goal]
  const missing = [...need].filter((k) => !seen.includes(k))
  const issues = []
  if (missing.length)
    issues.push(
      '完成当前任务还要打开详情找「' +
        missing.map((k) => fields[k]).join('、') +
        '」。比较十家时，多出来的步骤可能反复发生。'
    )
  else if (c.goal === 1 && c.badge < 2)
    issues.push('第一家有康复训练，但它在服务标签的第二位。只显示一个标签可能让人误以为这里没有。')
  else if (c.goal === 2 && Math.abs(seen.indexOf('e') - seen.indexOf('f')) !== 1)
    issues.push('余位和更新时间被拆开。若核对很频繁，可尝试把这两行移到相邻位置。')
  else issues.push('当前任务的关键字段都已列出。再让使用者指出哪些信息仍不确定，避免把“有字段”当作“看得懂”。')
  if (c.picture === 2)
    issues.push('宽图能提供环境线索，也会把下一家推远。比较费用时可试缩略图，记录同一任务需要滚动几次。')
  if (c.picture === 0)
    issues.push('去图便于逐行核对。若问题换成“活动区是否适合助行器”，则需保留能说明动线的图片和文字。')
  if (c.emphasis && !seen.includes(c.emphasis === 1 ? 'a' : 'e'))
    issues.push('当前强调的字段没有显示在列表里。保留这个选择不会产生视觉差异。')
  if (c.goal === 1 && c.size <= 15)
    issues.push('正文偏小，试着把字号放大并逐条读完。用户偏好存在差异，字号本身无法证明适老。')
  if (c.edge === 2 || c.edge === 6)
    issues.push('缺价仍保留“待核实”。即使有价格排序，也不要将缺失值当 0 排在最前。')
  if (c.edge === 3 || c.edge === 6)
    issues.push('试查一条零床位和一条床位待核实的记录。只有前者明确没有床位，且结论有时效。')
  if (c.zoom === 2)
    issues.push(
      '这里仅把样例文字尺寸加倍，请另测浏览器缩放和微信真机字体设置，逐项排查重叠、截断与操作丢失。'
    )
  return issues
}
function implementation(c) {
  const props = {
    visibleFields: shown(c).map((k) => fields[k]),
    photo: pics[c.picture],
    emphasis: emphasis[c.emphasis],
    action: actions[c.cta],
    tagLimit: c.badge,
  }
  return [
    '/* Web 组件参数，正文按默认 16px 的根字号换算 */',
    '.facility-card {',
    '  --field-gap: ' + c.gap + 'px;',
    '  font-size: ' + c.size / 16 + 'rem;',
    '  line-height: 1.5;',
    '  overflow-wrap: anywhere;',
    '}',
    '.facility-card__fields { display: grid; gap: var(--field-gap); }',
    '',
    '// 组件配置（示意）',
    JSON.stringify(props, null, 2),
    '',
    '/* WXSS 示例，以 375px 宽设计稿为基准 */',
    '.facility-card { padding: ' + c.gap * 2 + 'rpx; }',
    '.facility-card__text { font-size: ' + c.size + 'px; line-height: 1.5; }',
  ].join('\n')
}
function freeze(c) {
  return Object.fromEntries(
    Object.keys(initial)
      .filter((k) => !['name', 'goal', 'edge', 'width', 'zoom'].includes(k))
      .map((k) => [k, c[k]])
  )
}
function thaw(snapshot) {
  if (!snapshot) return null
  try {
    const value = JSON.parse(snapshot)
    const labs = parseStudy(
      JSON.stringify({
        format: 'design-studio/study/v3',
        course: {},
        words: {},
        tasks: {},
        labs: { list: value },
        last: 1,
      })
    ).labs
    return freeze({ ...initial, ...labs.list })
  } catch {
    return null
  }
}

export default function ListLab() {
  const [entry, put] = useRecord('labs', 'list'),
    [tab, change] = useState(0)
  const [stats, measure] = useState({})
  const [a, compare] = useState(false)
  const { notify } = useStudy()
  const last = useMemo(() => thaw(entry.snapshot), [entry.snapshot])
  const c = useMemo(() => ({ ...initial, ...entry, ...(a && last ? last : {}) }), [a, entry, last])
  const fieldsText =
    shown(c)
      .map((k) => fields[k])
      .join(' → ') || '仅标题'
  const firstSize = stats.width || 375
  const checks = [
    '在 320、390、430 CSS px 分别录入超长名称、待核费用和 0 床位。检查文案无截断，所有隐藏字段仍有查看路径。再比对接口中的 null 和 0。',
    '用手指遮住图片和品牌，沿列表重复查找当前任务的关键字段，检查是否每行都要重新定位，读清数据时点与来源。',
    [
      '给家属同一预算，请其复述两家含餐支出及待核费用。记录误把日费当月费的次数与原因。',
      '让长辈独立找康复训练和双人间。观察找不到服务是因为名称、折叠还是文字太小。',
      '给顾问十条混杂记录，先找需重新确认的床位，再说明依据。记录漏项、时间和误读类型。',
    ][c.goal],
  ]
  const write = (patch) => {
    if (a) compare(false)
    put({ ...(a && last ? last : {}), ...patch })
  }
  const options = (key, label, choices, help) => (
    <Options
      value={c[key]}
      label={label}
      options={choices}
      help={help}
      onChange={(v) => write({ [key]: v })}
    />
  )
  const detail = [
    goals[c.goal][0],
    fieldsText,
    pics[c.picture] +
      '，' +
      actions[c.cta] +
      '为主要操作，强调' +
      emphasis[c.emphasis] +
      '。字号 ' +
      c.size +
      'px，字段间距 ' +
      c.gap +
      'px。',
    edges[c.edge] + '，样例文字 ' + zooms[c.zoom] * 100 + '%，预览宽度 ' + firstSize + ' CSS px。',
    implementation(c),
  ].join('\n')
  return (
    <div className="ds-page lb-page">
      <LabTitle store="list" title="机构列表设计推演">
        同样十家机构，变更任务后再调布局。所有业务数据均为虚构，照片仅作环境示意。
      </LabTitle>
      <Board
        tab={tab}
        choose={change}
        tabs={['目标与布局', '字段与重点', '压力测试', '实现与验收']}
        reset={() => {
          write(initial)
          notify('已还原参数，保留对照和作答。')
        }}
        toolbar={
          <>
            {last ? (
              <Segments
                labels={['基准 A', '当前 B']}
                aria="对照记录"
                value={a ? 0 : 1}
                choose={(i) => compare(!i)}
              />
            ) : (
              <b>实时列表</b>
            )}
            <button
              className="ds-quiet"
              onClick={() => {
                put({ snapshot: JSON.stringify(freeze(c)) })
                compare(false)
                notify('已存下这版布局。继续调整后，切换 A / B 查看差别。')
              }}
              disabled={a}
            >
              <SaveIcon size={15} />
              {last ? '更新基准' : '存为基准'}
            </button>
          </>
        }
        preview={<Phone c={c} measure={measure} />}
        foot={
          <>
            {stats.width && (
              <>
                <strong>
                  {stats.width} × {stats.view} px
                </strong>
                <span>首项高 {stats.height} px</span>
                <span>初始一屏完整 {stats.count} 家</span>
                {stats.scale < 0.99 && <span>画面按 {Math.round(stats.scale * 100)}% 缩放显示</span>}
              </>
            )}
          </>
        }
      >
        <div className="lb-work">
          {a && (
            <div className="ds-info">
              <ArrowLeftRight size={16} />
              现在是已存的 A。修改参数会基于 A 重新生成 B，测试条件和任务保持共用。
            </div>
          )}
          {tab === 0 && (
            <>
              {options(
                'goal',
                '现在由谁使用',
                goals.map((g) => g[0])
              )}
              <p className="lb-task">{goals[c.goal][1]}</p>
              <Options
                label="一键换布局"
                options={presets.map((p) => p.name)}
                value={presets.findIndex((p) => Object.keys(p).every((k) => k === 'name' || c[k] === p[k]))}
                onChange={(i) => write({ ...presets[i], plan: i })}
                help="预置同时改变多个变量。要找原因，先存为基准，再单独改一项。"
              />
              {options('picture', '图片占比', pics)}
              <div className="lc-ranges">
                <Range label="正文字号" value={c.size} min={14} max={22} set={(v) => write({ size: v })} />
                <Range
                  label="字段间距"
                  value={c.gap}
                  min={4}
                  max={24}
                  step={2}
                  set={(v) => write({ gap: v })}
                />
              </div>
            </>
          )}
          {tab === 1 && (
            <>
              <Ranking c={c} write={write} />
              {options(
                'badge',
                '服务标签上限',
                ['不展示', '1 个', '2 个', '3 个'],
                !c.show.includes('c') ? '勾选服务标签后，上限才会生效。' : ''
              )}
              {options('emphasis', '优先强调', emphasis)}
              {options('cta', '主要操作', actions, '每条机构都能查看完整字段并加入比较，最多选两家。')}
            </>
          )}
          {tab === 2 && (
            <>
              {options('edge', '第一条数据', edges, '对照其他九条，检查异常数据对布局的影响。')}
              {options(
                'width',
                '模拟列表宽度',
                ['自动', '320 px', '390 px', '430 px'],
                '目标宽度大于可用空间时会等比缩小，保持该宽度下的换行。'
              )}
              {options('zoom', '放大样例文字', ['100%', '150%', '200%'])}
              <details className="lb-hint" open>
                <summary>数字怎么读</summary>
                <p>
                  左侧或上方显示滚动容器的实际 CSS
                  像素尺寸。在初始位置从上边界到下边界，统计整张卡片都可见的机构数，另记录首项包含内边距的高度。数值随窗口与字体变化。
                </p>
                <p>一屏数量反映空间占用。找到正确报价的时间和误读率要通过任务测量，无法从数量推断。</p>
              </details>
            </>
          )}
          {tab === 3 && (
            <>
              <CodeBlock title="Web、组件参数与 WXSS" code={implementation(c)} />
              <p className="lb-caption">
                以 750 rpx 对应设计视口全宽，{c.gap * 2} rpx 在 {firstSize} px 宽度下约为{' '}
                {((c.gap * 2 * firstSize) / 750).toFixed(1)}{' '}
                px。这里只把一段内边距按比例换算。字号、触控区域和不同设备适配需单独验证。
              </p>
              <LabReflection
                entry={entry}
                write={put}
                title="机构列表方案"
                question={goals[c.goal][1]}
                detail={detail}
                checks={checks}
                units={[15, 30, 44, 47]}
                extra={
                  <Link className="ds-link" to="/practice/care-4">
                    挑战另一份报价单 <ArrowRight size={16} />
                  </Link>
                }
              />
            </>
          )}
          {tab < 3 && (
            <div className="lb-explain">
              <h3>
                <Info size={17} />
                这次取舍意味着什么
              </h3>
              <p>{goals[c.goal][2]}</p>
              <ul>
                {critique(c).map((t) => (
                  <li key={t}>
                    <Gloss>{t}</Gloss>
                  </li>
                ))}
              </ul>
              <button className="ds-link" onClick={() => change(3)}>
                查看代码与验收任务 <ArrowRight size={15} />
              </button>
            </div>
          )}
        </div>
      </Board>
    </div>
  )
}

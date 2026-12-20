import React, { useState } from 'react'
import {
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  CircleCheck,
  CalendarDays,
  RotateCcw,
  HeartHandshake,
  FileText,
  MoreHorizontal,
  House,
  ClipboardList,
  NotebookPen,
  Leaf,
  Headphones,
  LoaderCircle,
  WifiOff,
  BookOpen,
  Bookmark,
  SlidersHorizontal,
} from 'lucide-react'
import './scenes.css'
import Implementation from './Implementation'

const range = (label, min, max, unit = 'px', step = 1) => ({ label, min, max, unit, step })
const choice = (label, ...options) => ({ label, options })
const yesno = (label) => choice(label, '关闭', '开启')
const theme = choice('背景', '浅色', '深色')
const experiments = [
  [
    [16],
    [28],
    [range('结论字号', 14, 38)],
    ([s]) =>
      s <= 18
        ? '结论与标签的尺寸接近，适合等权核对。试着让结论先被看见。'
        : s < 31
          ? '字号差拉开了主次，看看你的第二眼还能不能找到明细。'
          : '结论占据了更多空间。试想内容换成更长的文字，首屏还能放下多少依据？',
  ],
  [
    [6, 24],
    [14, 14],
    [range('组内距离', 0, 32), range('组间距离', 0, 48)],
    ([i, o]) =>
      i >= o
        ? '标题和上方内容一样近，甚至更近，可能会分错组。'
        : o > 34
          ? '分组很明显，但额外的滚动成本也提高了。'
          : '组内关系更紧凑。试着只看空白的位置，判断各段的边界。',
  ],
  [
    [0],
    [1],
    [choice('金额排列', '跟随名称', '靠右对齐', '独占一行')],
    ([a]) =>
      [
        '名字长度改变，数字起点也跟着移。',
        '价格落在统一的右边界，方便比较。注意名称剩余空间。',
        '窄屏可以保留全名，但扫过同样数量的机构要走更长的路径。',
      ][a],
  ],
  [
    [3, 12, 84, 42],
    [1, 12, 84, 42],
    [
      choice('强调范围', '不强调', '只强调付款', '付款和金额', '所有重点'),
      range('色相 H', 0, 360, '°'),
      range('饱和度 S', 0, 100, '%'),
      range('明度 L', 10, 90, '%'),
    ],
    ([a, h, s, l]) =>
      (l > 58
        ? '留意白色按钮字是否还能读清。'
        : s < 20
          ? '饱和度下降，色相的差异也变得不明显。'
          : [
              '主动作与背景差异减小，可能难以发现。',
              '颜色少而集中，容易落在付款上。',
              '金额和付款同时突出，便于最终核价。',
              '强调位置越多，单个强调的作用可能越弱。',
            ][a]) + ' H 是色相环上的角度，S 表示颜色的鲜艳程度，L 调节深浅。HSL 明度不同于 WCAG 相对亮度。',
  ],
  [
    [68, 0],
    [167, 0],
    [range('文字灰度', 0, 255, ''), theme],
    ([v, d]) => {
      let r = contrast(v, d ? 24 : 255)
      return (
        '普通正文对比度 ' +
        r.toFixed(2) +
        '∶1（约），' +
        (r >= 4.5 ? '达到' : '低于') +
        ' WCAG 2.2 AA 的 4.5∶1 门槛。依据未舍入值判断；仍需检查字号和实际设备。'
      )
    },
  ],
  [
    [0, 0],
    [1, 0],
    [yesno('状态文字'), yesno('灰度预览')],
    ([t, g]) =>
      t
        ? '文字能独立说明状态。即便关闭色彩，仍能找到已确认的预约。'
        : g
          ? '灰度只是去掉颜色线索，不代表任何一种特定色觉。没有文字很难推断含义。'
          : '试着说出每个点是什么意思。有多少是你自己猜出来的？',
  ],
  [
    [1.2, 16, 0],
    [1.85, 16, 0],
    [range('行高倍数', 1, 2.6, '', 0.05), range('字号', 14, 25), range('字间距', -1, 4, 'px', 0.5)],
    ([lh, f, l]) =>
      '当前行高约 ' +
      (lh * f).toFixed(1) +
      ' px。' +
      (lh < 1.4
        ? '留意换行时上下笔画是否混在一起。'
        : lh > 2
          ? '行距接近段距，段落的边界开始模糊。'
          : '试着不借助手指跟读，观察回行是否自然。') +
      (l > 1 ? '字间距增大，词组更松散，换行也会变多。' : ''),
  ],
  [
    [700, 16],
    [400, 16],
    [choice('标题字重', 400, 700), range('标题字号', 14, 26)],
    ([w, s]) =>
      w === 400 && s <= 16
        ? '标题和正文的差别缩小了。试试只改变字重。'
        : '标题更容易被扫到。注意长标题换行时是否挤压正文。',
  ],
  [
    [0, 24],
    [1, 24],
    [choice('通知容器', '固定高度', '自适应'), range('通知字号', 14, 32)],
    ([a, f]) =>
      a
        ? '通知按内容撑高。出现滚动可以接受，前提是材料和操作都能找到。'
        : '容器固定为 110 px。' +
          (f >= 20 ? '仔细看最后一行，信息可能已经丢失。' : '现在能放下的内容，换成长地址后呢？'),
  ],
  [
    [0],
    [1],
    [choice('入口命名', '业务模块', '用户任务')],
    ([a]) =>
      a
        ? '明确动词降低了猜测的需要，但要逐个核对按钮描述与实际去向。'
        : '熟悉内部结构的人可能理解「资源」，家属却未必知道是机构还是资料。',
  ],
  [
    [0, 0],
    [1, 0],
    [choice('选填信息', '按需展开', '始终展示'), yesno('提前展示费用')],
    ([a, b]) =>
      (a
        ? '可以一眼了解所有问题，但第一步的视觉负担增加了。'
        : '选填内容保留了有意义的入口，试着展开看看。') +
      (b ? '提前告知费用，让用户在投入时间之前做决定。' : '涉及费用时，别让用户填完才看到条件。'),
  ],
  [
    [36],
    [62],
    [range('列表行高', 30, 76)],
    ([h]) =>
      '在 240 px 列表区可以完整显示 ' +
      Math.floor(240 / h) +
      ' 行。' +
      (h <= 40 ? '比较距离更短，检查相邻行误读的代价。' : '逐行定位较容易，但可能需要更多滚动。'),
  ],
  [
    [0, 9],
    [1, 9],
    [yesno('统一组件变体'), range('圆角变量', 0, 20)],
    ([a]) =>
      a
        ? '所有动作共用 --radius-action，改一处即可联动。相同交互的外观更稳定。'
        : '只有第一行引用了变量，其他行被局部样式覆盖。调节变量，找出不跟随的地方。',
  ],
  [
    [42, 0],
    [20, 0],
    [range('命中宽高', 18, 46), yesno('显示可点范围')],
    ([s]) =>
      (s < 24
        ? '目标小于 24 CSS px，还要逐项检查间距等例外才能判断是否符合标准。'
        : '尺寸达到 24 CSS px 门槛。') + '日期字形不变。尝试点数字边缘，注意选中与点空反馈。',
  ],
  [
    [2, 0],
    [2, 1],
    [choice('系统状态', '未填', '提交中', '失败', '成功'), choice('反馈方式', '概括', '具体')],
    ([s, d]) =>
      d
        ? [
            '解释下一步及用途，降低填表顾虑。',
            '说明正在执行的动作，避免重复操作。',
            '失败原因、数据去向和下一步都可见。',
            '确认结果，也给用户保留变更的途径。',
          ][s]
        : '笼统的状态容易实现，但用户可能不知道下一步会怎样。',
  ],
  [
    [1, 0],
    [0, 0],
    [choice('文案语气', '简短', '关怀'), choice('色调', '中性', '暖色', '冷色')],
    ([t, c]) =>
      (t ? '承诺有人接待，减少首次到访的不确定感。' : '短句有利于确认日程，语气可能显得疏远。') +
      '保持文案不变再切换色调，区分语言与配色带来的感受。',
  ],
  [
    [0, 0],
    [1, 0],
    [choice('摘录字体', '无衬线', '宋体'), theme],
    ([f, d]) =>
      (f
        ? '观察笔画粗细变化，检查细横画在小屏上的表现。'
        : '字形更接近界面标签，整体统一但摘录的个性变弱。') +
      (d ? '深底上细笔画与白字光晕都值得真机验证。' : '具体字形取决于设备上的可用字体。'),
  ],
  [
    [0, 0],
    [1, 0],
    [choice('费用说明', '推广语', '计价依据'), choice('信息顺序', '价格在前', '依据在前')],
    ([a, b]) =>
      (a ? '说明哪些费用尚未确定，便于追问。' : '吸引人的口号没有解决实际预算疑问。') +
      (b ? '先读依据，再对照价格，适合谨慎核实。' : '价格方便扫读，但范围可能被略过。'),
  ],
]
export function contrast(v, b) {
  const L = (x) => {
    let c = x / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return (Math.max(L(v), L(b)) + 0.05) / (Math.min(L(v), L(b)) + 0.05)
}
function Body({ id, v, live }) {
  const [a, b, c, d] = v
  const [sel, set] = useState('')
  const [open, toggle] = useState(false)
  switch (id) {
    case 0:
      return (
        <>
          <div className="sim-eval">
            <span>
              <HeartHandshake size={24} />
            </span>
            建议照护等级<strong style={{ fontSize: a }}>需要协助</strong>
          </div>
          {['日常起居', '行走能力', '饮食进餐'].map((s, i) => (
            <div className="sim-row" key={i}>
              {s}
              <b>{['部分协助', '需要陪同', '自主进食'][i]}</b>
            </div>
          ))}
          <div className="sim-cta">咨询照护方案</div>
        </>
      )
    case 1:
      return (
        <>
          <div className="sim-intro">
            <ClipboardList />
            到院前，请备好以下材料
          </div>
          {['身份材料', '健康材料', '费用材料'].map((s, i) => (
            <section key={s} style={{ marginTop: i ? b : 18 }}>
              <b>{s}</b>
              <div className="sim-muted" style={{ marginTop: a }}>
                {['身份证原件、户口簿复印件', '近期体检报告、用药清单', '医保卡、缴费凭证'][i]}
              </div>
            </section>
          ))}
        </>
      )
    case 2:
      return (
        <>
          {['松园', '青石桥颐养院', '林溪之家', '溪岸护理中心'].map((s, i) => (
            <div
              className="sim-row"
              key={s}
              style={{
                justifyContent: a === 0 ? 'flex-start' : 'space-between',
                flexDirection: a === 2 ? 'column' : 'row',
                alignItems: a === 2 ? 'start' : 'center',
                gap: 8,
              }}
            >
              <b>{s}</b>
              <span style={{ fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                ¥ {[4200, 3860, 4680, 3980][i]}/月
              </span>
            </div>
          ))}
          <div className="sim-tip">月费为参考价，按照护方案核算</div>
        </>
      )
    case 3: {
      let col = 'hsl(' + b + ' ' + c + '% ' + d + '%)'
      return (
        <>
          <div className="sim-item" style={{ color: a === 3 ? col : undefined }}>
            <span>
              <Headphones size={32} />
            </span>
            <div>
              <b>轻音 · 无线耳机</b>
              <small>雾白色　× 1</small>
            </div>
          </div>
          <div className="sim-row">
            商品金额<b>¥ 399</b>
          </div>
          <div className="sim-row">
            优惠券<b style={{ color: a === 3 ? col : undefined }}>− ¥ 60</b>
          </div>
          <div className="sim-row">
            合计<strong style={{ color: a >= 2 ? col : undefined }}>¥ 339</strong>
          </div>
          <div className="sim-cta" style={{ background: a ? col : '#545456' }}>
            确认付款
          </div>
        </>
      )
    }
    case 4:
      return (
        <>
          <div className="sim-label">服务指南　/　更新于 5 月</div>
          <h3>居家照护补贴</h3>
          <p>谁可以申请？</p>
          <p style={{ color: 'rgb(' + [a, a, a].join(',') + ')' }}>
            居住在本街道且已完成照护评估的长者，可携带本人身份证件及评估报告，前往社区服务站登记。
          </p>
          <div className="sim-tip">了解所需材料　→</div>
        </>
      )
    case 5:
      return (
        <div style={{ filter: b ? 'grayscale(1)' : 'none' }}>
          {['5 月 12 日', '5 月 16 日', '5 月 18 日'].map((s, i) => (
            <div className="sim-row" key={i}>
              <div>
                <b>{['春禾照护中心', '南山颐养院', '和风之家'][i]}</b>
                <small>{s}　上午</small>
              </div>
              <span className="sim-badge">
                <i style={{ background: ['#d48422', '#1f976b', '#de5252'][i] }} />
                {a ? ['待回复', '已确认', '已取消'][i] : ''}
              </span>
            </div>
          ))}
        </div>
      )
    case 6:
      return (
        <>
          <h3>在城里散步</h3>
          <div className="sim-label">随笔　·　第 3 章</div>
          <p style={{ fontSize: b, lineHeight: a, letterSpacing: c }}>
            雨停了，我们沿着河岸慢慢往回走。旧书店的玻璃窗上，映着对面的梧桐树。风吹过来时，树叶的影子从一排书脊上拂过，像有人伸手去挑一本合意的书。
          </p>
          <p style={{ fontSize: b, lineHeight: a, letterSpacing: c }}>
            走到路口，才发现天色已晚。街角的面包店正亮起第一盏灯。
          </p>
        </>
      )
    case 7:
      return (
        <>
          <h3>长者出行卡办理指南</h3>
          {['申请对象', '办理方式', '领取时间'].map((s, i) => (
            <section key={i} style={{ marginTop: 16 }}>
              <div style={{ fontSize: b, fontWeight: a }}>{s}</div>
              <div>
                {
                  [
                    '年满 65 周岁，居住在本区的长者。',
                    '登录社区服务平台，进入「出行服务」提交身份证明。',
                    '审核通过后，凭短信到社区服务站领取。',
                  ][i]
                }
              </div>
            </section>
          ))}
        </>
      )
    case 8:
      return (
        <>
          <div className="sim-intro">
            <CalendarDays />
            周四 · 健康检查
          </div>
          <div
            style={{
              fontSize: b,
              margin: '20px 0',
              height: a ? 'auto' : 110,
              overflow: a ? 'visible' : 'hidden',
            }}
          >
            请于明天上午九点前往社区服务中心二楼，记得带上您的身份证和医保卡。
          </div>
          <div className="sim-cta">我知道了</div>
        </>
      )
    case 9:
      return (
        <>
          <div className="sim-greet">
            <HeartHandshake size={33} />
            安心照护，陪在身边
          </div>
          {[House, ClipboardList, CalendarDays].map((I, i) => (
            <div key={i} className="sim-row">
              <span>
                <I size={19} />
                {
                  (a ? ['找养老机构', '评估照护需求', '查看我的预约'] : ['资源中心', '评测模块', '服务管理'])[
                    i
                  ]
                }
              </span>
              <ChevronRight size={16} />
            </div>
          ))}
        </>
      )
    case 10:
      return (
        <>
          <div className="sim-label">基本情况　1 / 3</div>
          <h3>日常起居需要帮助吗？</h3>
          {!!b && <small>需求登记免费，后续服务单独计费</small>}
          <div className="sim-row">
            照护程度（必填）<b>部分协助</b>
          </div>
          {!a &&
            (live ? (
              <button type="button" className="sim-row" aria-expanded={open} onClick={() => toggle(!open)}>
                服务偏好（选填）
                <ChevronDown size={16} />
              </button>
            ) : (
              <div className="sim-row">
                服务偏好（选填）
                <ChevronDown size={16} />
              </div>
            ))}
          {(!!a || open) && (
            <>
              <div className="sim-row">
                饮食偏好（选填）
                <ChevronDown size={16} />
              </div>
              <div className="sim-row">
                活动偏好（选填）
                <ChevronDown size={16} />
              </div>
            </>
          )}
          <div className="sim-cta">下一步</div>
        </>
      )
    case 11:
      return (
        <>
          <div className="sim-row sim-head">
            <b>编号</b>
            <b>项目</b>
            <b>状态</b>
          </div>
          <div style={{ height: 240, overflowY: live ? 'auto' : 'hidden' }}>
            {['排期', '核价', '复查', '退款', '发票', '备货', '调拨', '采购', '核对', '回访'].map((s, i) => (
              <div key={i} className="sim-row sim-job" style={{ height: a }}>
                <span>#{3121 + i}</span>
                <span>{s}</span>
                <b>{i % 3 === 0 ? '待办' : '完成'}</b>
              </div>
            ))}
          </div>
        </>
      )
    case 12:
      return (
        <>
          {['品牌视觉手册', '预算排期表', '团队工作流'].map((s, i) => (
            <div className="sim-row" key={i} style={{ '--radius-action': b + 'px' }}>
              <span>
                <FileText size={18} />
                {s}
              </span>
              <b
                className="sim-edit"
                style={
                  !a && i
                    ? i === 1
                      ? { background: '#525ac8', color: 'white', borderRadius: 18 }
                      : { border: '1px solid #525ac8', background: 'none', borderRadius: 3 }
                    : undefined
                }
              >
                编辑
              </b>
            </div>
          ))}
          <div className="sim-tip">上次同步　10:28</div>
        </>
      )
    case 13:
      return (
        <>
          <h3>松园 · 预约到访</h3>
          <div className="sim-label">选择日期　/　5 月</div>
          <div className="sim-dates" onClick={live ? () => set('miss') : undefined}>
            {['一', '二', '三', '四', '五'].map((s, i) => {
              const date = 11 + i,
                style = { width: a, height: a, outline: b ? '2px dashed #ec652d' : 'none' }
              return (
                <div key={s}>
                  <small>周{s}</small>
                  {live ? (
                    <button
                      className={sel === date ? 'pick' : ''}
                      style={style}
                      onClick={(e) => {
                        e.stopPropagation()
                        set(date)
                      }}
                    >
                      {date}
                    </button>
                  ) : (
                    <span style={style}>{date}</span>
                  )}
                </div>
              )
            })}
          </div>
          <div className="sim-tip" aria-live="polite">
            {sel === 'miss'
              ? '点在了目标外，再试一次。'
              : sel
                ? '选中 5 月 ' + sel + ' 日'
                : '请选择到访日期'}
          </div>
        </>
      )
    case 14: {
      const I = [NotebookPen, LoaderCircle, WifiOff, CircleCheck][a]
      return (
        <div className="sim-center">
          <I size={40} />
          <h3>
            {
              (b
                ? ['留下联系电话', '正在提交预约', '网络未连接', '预约已确认']
                : ['尚无记录', '请稍候', '提交失败', '操作成功'])[a]
            }
          </h3>
          <div className="sim-muted">
            {
              (b
                ? [
                    '接待人员将通过电话确认到访时间。',
                    '请稍候，无需重复提交。',
                    '信息已保留。连接网络后可以重试。',
                    '5 月 12 日 10:00，可在我的预约改期。',
                  ]
                : ['暂无信息', '处理中', '发生错误', '感谢使用'])[a]
            }
          </div>
          <div className="sim-cta">
            {
              (b ? ['填写电话', '提交中…', '重新提交', '查看我的预约'] : ['添加', '加载中…', '确定', '完成'])[
                a
              ]
            }
          </div>
        </div>
      )
    }
    case 15:
      return (
        <>
          <div
            className="sim-greet"
            style={{
              background: ['#efefed', '#fff0db', '#e1edff'][b],
              color: ['#393939', '#914525', '#234377'][b],
            }}
          >
            <CalendarDays />
            {a ? '期待明天见到您' : '到访通知'}
          </div>
          <h3>明天上午 10:00</h3>
          <p>{a ? '请到一楼大厅，接待员小陈会在那里等您。' : '签到地点为一楼大厅。接待人员为小陈。'}</p>
          <div className="sim-tip">需要改约？　更改到访时间 →</div>
        </>
      )
    case 16:
      return (
        <>
          <div className="sim-label">
            <BookOpen size={17} /> 山间来信　 /　07
          </div>
          <p
            style={{
              fontFamily: a ? '"Songti SC",SimSun,"Noto Serif CJK SC",serif' : 'inherit',
              fontSize: '1.32rem',
              lineHeight: 1.9,
              margin: '26px 0',
            }}
          >
            清晨，云雾从山谷里慢慢升起。我把窗推开了一点，让松林的风也翻几页书。
          </p>
          <div className="sim-row">
            <Leaf size={20} />
            <Bookmark size={20} />
          </div>
        </>
      )
    case 17: {
      const price = (
          <h3>
            ¥ 4,200 <small style={{ display: 'inline' }}>/ 月起</small>
          </h3>
        ),
        info = (
          <p>
            {a
              ? '含床位与基础照护，餐费另计。依据院方 5 月价目表，具体照护费用待评估。'
              : '品质照护，贴心守护。多种服务方案，为您和家人打造理想的生活。'}
          </p>
        )
      return (
        <>
          <div className="sim-intro">
            <House />
            春禾照护中心
          </div>
          {b ? info : price}
          {b ? price : info}
          <div className="sim-cta">咨询费用明细</div>
        </>
      )
    }
  }
}
export function Scene({ lesson: l, side = 0, values, live = false }) {
  const v = values || experiments[l.id][side]
  return (
    <div className={'simulation sim' + l.id + ([4, 16].includes(l.id) && v[1] ? ' dim' : '')}>
      <div className="sim-bar">
        <ArrowLeft size={17} />
        {l.scene.split(' · ').at(-1)}
        <MoreHorizontal size={18} />
      </div>
      <div className="sim-body">
        <Body id={l.id} v={v} live={live} />
      </div>
    </div>
  )
}
export const demoDisclaimer = '教学模拟 · 业务及数据均为虚构'
export function Tinker({ lesson: l, db, update }) {
  const [left, right, controls, feedback] = experiments[l.id]
  const saved = db.experiments?.[l.id]
  const values = Array.isArray(saved) && saved.length === right.length ? saved : right
  const set = (next) => update({ experiments: { ...db.experiments, [l.id]: next } })
  const [compare, flip] = useState(false)
  const change = (i, v) => {
    flip(false)
    set((compare ? left : values).map((x, j) => (i === j ? v : x)))
  }
  return (
    <div className="tinker">
      <div className="t-stage">
        <div className="t-meta">
          {l.scene} · {compare ? '原方案 A' : '实时预览'}
        </div>
        <Scene key={compare ? 'original' : 'live'} lesson={l} values={compare ? left : values} live />
        <small>{demoDisclaimer}</small>
      </div>
      <div className="t-settings">
        <div className="row spread">
          <h3 className="row">
            <SlidersHorizontal size={19} />
            动手试一试
          </h3>
          <button
            className="textbtn"
            onClick={() => {
              set(right)
              flip(false)
            }}
          >
            <RotateCcw size={15} />
            还原 B
          </button>
        </div>
        <p>{l.question}</p>
        {controls.map(({ label, min, max, step, unit, options }, i) => (
          <div key={label} className="t-control">
            <div className="row spread">
              <b>{label}</b>
              {!options && (
                <output>
                  {(compare ? left : values)[i]} {unit}
                </output>
              )}
            </div>
            {options ? (
              <div className="segments" role="group" aria-label={label}>
                {options.map((o, j) => {
                  const x = typeof o === 'number' ? o : j
                  return (
                    <button
                      key={o}
                      aria-pressed={(compare ? left : values)[i] === x}
                      onClick={() => change(i, x)}
                    >
                      {o}
                    </button>
                  )
                })}
              </div>
            ) : (
              <input
                type="range"
                aria-label={label}
                min={min}
                max={max}
                step={step}
                value={(compare ? left : values)[i]}
                onChange={(e) => change(i, +e.target.value)}
              />
            )}
          </div>
        ))}
        <div className="t-feedback" aria-live="polite">
          {compare ? '对照中，当前显示方案 A。切回实验查看调整后的效果。' : feedback(values)}
        </div>
        {l.id === 4 && (
          <details>
            <summary>对比度是怎么算的？</summary>
            <p>
              这里的灰色由三个相等的 sRGB 通道组成。通道值除以 255 得 c。c ≤ 0.04045 时，亮度为 c ÷
              12.92，否则为 ((c + 0.055) ÷ 1.055) 的 2.4 次方。较亮与较暗的亮度各加 0.05
              再相除，得到对比度。背景灰度分别为 255、24。
            </p>
          </details>
        )}
        <Implementation id={l.id} values={compare ? left : values} />
        <button className="btn outline" aria-pressed={compare} onClick={() => flip(!compare)}>
          {compare ? '切回我的实验' : '对照方案 A'}
        </button>
      </div>
    </div>
  )
}

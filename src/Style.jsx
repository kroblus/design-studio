import React, { useId, useState } from 'react'
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Clipboard,
  MapPin,
  NotebookPen,
  ExternalLink,
} from 'lucide-react'
import './Style.css'
import { TermButton } from './academy/UIKit'
import { getTerm } from './academy/data'

const relatedTerm = {
  数字排印: '数字排版',
  网格: '网格系统',
  色彩温度: '冷暖色',
  数据语义: '信息透明度',
  信息可信度: '可信度',
  图形对比: '非文本对比度',
  边界: '信息分组',
  视觉语言: '设计语言',
  动效反馈: '微交互',
  状态差异: '组件状态',
  具体性: '界面文案',
}

// The UI palette and cover palette are independent. Each comparison can isolate one.
const looks = [
  {
    name: '原始样稿',
    paper: '#ffffff',
    ink: '#24272e',
    sub: '#535963',
    accent: '#35455d',
    on: '#ffffff',
    image: ['#e7f2f7', '#f4ba68', '#aec8d4', '#79a1b5', '#47768c', '#335b6c', '#b5d5df', '#1d3e4b'],
    type: ['inherit', '700', '0'],
    radius: '8px',
    gap: 16,
  },
  {
    name: '自然人文',
    paper: '#fffaed',
    ink: '#263f37',
    sub: '#575b48',
    accent: '#2e604f',
    on: '#fffbed',
    image: ['#ffefd3', '#ee7143', '#dad5ac', '#9cba98', '#639c84', '#397663', '#bed7bc', '#193f37'],
    type: ['"Songti SC", "Noto Serif CJK SC", SimSun, serif', '700', '.06em'],
    radius: '3px',
    gap: 21,
    aim: '像翻开一本自然笔记，邀请人慢一点看。适合小团漫步，若要赶在放票瞬间抢位，要先保住日期与预约入口。',
    changes: [
      '米白纸面和深松绿沿用了画里的颜色。色相更接近，按钮和插画也更容易融在一起。看一眼，预约入口还够突出吗？',
      '标题换用有粗细变化的宋体，字距略放开，像书名。小字沿用黑体，避免把密集的笔画搬到时间、地址上。',
      '圆角缩到 3px，接近裁好的纸张。小弧度也可以有温度，前提是颜色和内容传递了这种感觉。',
      '上下间距从 16px 增至 21px，为标题留出停顿。代价是预约按钮下移，短屏上要检查它是否仍好找。',
      '天空染成暖黄，远山变青绿。相同构图更像清晨，橙色太阳也可能先于标题吸引视线。',
    ],
  },
  {
    name: '鲜明活泼',
    paper: '#fff6c9',
    ink: '#261e22',
    sub: '#593c36',
    accent: '#bc3421',
    on: '#fffaf0',
    image: ['#ffdd85', '#f65736', '#fcac56', '#e47e57', '#4d9888', '#216f73', '#8ed0c3', '#163845'],
    type: ['inherit', '900', '-.045em'],
    radius: '24px',
    gap: 12,
    aim: '像周末活动海报，适合希望唤起好奇的招募页。若每张列表卡都用这组颜色，很容易彼此抢戏。',
    changes: [
      '浅黄铺底，红色集中用于栏目和按钮。暖色面积扩大后显得热闹，但在退款或警告旁要避免红色含义冲突。',
      '标题加粗并收紧字距，像海报上的字块。若字体缺少 900 字重，浏览器可能沿用粗体；笔画多的字还可能挤在一起。',
      '圆角放大到 24px，按钮接近胶囊形。圆润的端点给人轻松的联想，文字离弧边太近却会显挤。',
      '上下间距从 16px 减至 12px，视线更快落到价格。它也缩短了标题与细节之间的停顿，试试快速找时间。',
      '天空、山和水分别使用黄、橙和蓝绿，让前后景的变化更明显。封面像海报，但也可能让正文显得弱。',
    ],
  },
  {
    name: '深色沉浸',
    paper: '#17243a',
    ink: '#fff6df',
    sub: '#c4d2e1',
    accent: '#f4cd82',
    on: '#242436',
    image: ['#273c60', '#ffe5a2', '#475878', '#394c72', '#2c4061', '#1b3251', '#52718a', '#0d1a34'],
    type: ['"Songti SC", "Noto Serif CJK SC", SimSun, serif', '600', '.12em'],
    radius: '12px',
    gap: 24,
    aim: '让界面退到夜景背后，适合晚间浏览或故事导览。画面像夜游，但集合在早晨，这份沉浸感会不会误导人？',
    changes: [
      '背景压暗，暖金只留给栏目和入口。暗底使明亮的按钮更显眼，也让原来明亮的封面更突兀。户外强光下要另测。',
      '宋体加大字距，拉长阅读时的停顿。大标题能承受这种节奏，小屏长标题容易提前折行。',
      '圆角只增加 4px，比大幅改变颜色更难察觉。在这里，沉浸感未必需要靠圆角制造。',
      '上下间距从 16px 增至 24px，让标题、行程和价格各自停留。空间增多也让人跨越更远的距离寻找细节。',
      '深蓝色山水包围浅黄圆月，明暗差异把注意力推向天空。请再读一遍时间，插画是否暗示了错误的时段？',
    ],
  },
  {
    name: '理性专业',
    paper: '#f0f6ff',
    ink: '#102849',
    sub: '#334d6c',
    accent: '#174ec2',
    on: '#ffffff',
    image: ['#e2f2ff', '#ffffff', '#b8d4f4', '#88b3e7', '#4d83c3', '#255593', '#a3c9f0', '#142e60'],
    type: ['inherit', '500', '.035em'],
    radius: '0px',
    gap: 10,
    aim: '像一张行程单，适合重视快速确认的预订工具。专业感还取决于费用、资质、取消规则能否核实，换蓝色无法代替这些信息。',
    changes: [
      '浅蓝底配深蓝文字，亮蓝标示入口。减少色相数量后更容易统一，却也容易与别家的预订工具相似。',
      '标题的字重降为 500，字距稍宽，减弱标题与时间的分量差。若只想让人一眼记住活动名，这可能适得其反。',
      '取消圆角，强调平直边缘。规整的轮廓容易对齐，但判断按钮能否被识别，还要看填充、位置和文案。',
      '上下间距从 16px 缩到 10px，一屏能容下更多信息。若时间和标题黏在一起，扫读反而会变慢。',
      '天空和水面改为同一蓝色家族，用明暗区分远近。减少了颜色干扰，人物和场地的生活感也可能减弱。',
    ],
  },
]
const variables = ['整体', '配色', '排版', '圆角', '间距', '插画']
const glances = [
  [
    '封面插画',
    '试着遮住封面再看。若预约入口更容易发现，可能是大面积图像抢走了注意。介绍活动时吸引人也有价值。',
  ],
  ['活动信息', '合上页面，复述集合时间和地点。能看到标题只是第一步，信息是否能记住要另做验证。'],
  ['预约按钮', '醒目对转化有利，也要检查价格是否被跳过。可以让第一次来的用户先说出费用，再找入口。'],
  ['差别不大', '这是有用的观察。先看一个变量，再恢复整体。几乎没有感知差异的改动，值得优先投入工程时间吗？'],
]

// Draw the same lake, slopes, reeds and egrets for each palette.
function Lake({ colors }) {
  const [sky, sun, far, slope, trees, shade, water, ink] = colors
  const id = useId()
  return (
    <svg className="st-cover" viewBox="0 0 420 240" aria-hidden="true">
      <defs>
        <g id={id + '-pine'}>
          <path
            d="M-1 0V-43H1V0 M-1-32L-12-39M0-26L12-34M0-18L-15-25"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path d="M-3-51q5-5 11 4l5 4-20 2-3 2-6-4 6-6zm-14 14 7-3 6 3 4 7-29 2 5-6zm17 5 7-9 5 1 6-3 10 8-15 1-5 3zm-30 12 8-8 4 1 6-2 13 10z" />
        </g>
        <g id={id + '-bird'}>
          <path d="M-11-1c5-6 10-6 12 1 1-5 5-8 12-8Q3-3 2 2L0 3Q-4-4-11-1Z" />
        </g>
      </defs>
      <path fill={sky} d="M0 0h420v240H0z" />
      <circle cx="285" cy="77" r="49" fill={sun} />
      <g fill="#fff" opacity=".54">
        <path d="M75 53q45-4 64-2c9-5 18-2 21 0l26 2zM309 72q23-3 29-2c5-6 16-4 20 0l38 2z" />
        <path d="M168 83h86l-24 2zm135 8h114l-55-3z" />
      </g>
      <path
        fill={far}
        d="M0 104Q48 27 88 66q24 10 41 38l38-29c26-23 43 27 65 28 28 2 26-20 55-2q17 6 50-16l41-27 42 15v116H0Z"
      />
      <path
        fill={slope}
        d="M0 53q21-16 54 16l31 14c37 24 33 36 78 32 19-7 35 4 50 13 41 24 95-17 108-19 34-10 59-58 99-45v118H0Z"
      />
      <path fill={trees} d="M0 74c32 7 67 22 94 47 29 25 111 1 138 29 71 0 121-59 149-52l39-14v84H0Z" />
      <g color={shade} fill={shade}>
        <use href={'#' + id + '-pine'} transform="translate(378 129)scale(.56)" />
        <use href={'#' + id + '-pine'} transform="translate(398 124)scale(.76)" />
        <use href={'#' + id + '-pine'} transform="translate(410 120)scale(.48)" />
        <path d="M0 115c59-5 84 45 186 40l37 6 97-17q44-8 64-31l36-10v83H0Z" />
      </g>
      <path fill={water} d="M0 157h420v83H0Z" />
      <path
        fill={shade}
        opacity=".55"
        d="M0 156h200l-24 4 31 1-45 3 19 3-58 4 13 3-136 4zm420 0H245l26 3-12 2 34 1-10 3 58 5-18 4 97 4Z"
      />
      <path
        fill={sun}
        opacity=".72"
        d="M247 159h76l-32 3 18 2-41 1 28 3-49 2 68 1-16 3 5 4-41 2 29 5-51-3 30-5-37-5 33-5-11-4zM244 193l60-3-22 4zM268 201l48 2-23 2z"
      />
      <path
        fill="#fff"
        opacity=".7"
        d="M174 177l52-2-18 3zM127 185h81l-60 2zm-10 17h59l-9 2zm61 16 60-2-17 3zm149-37 44 1-26 2z"
      />
      <g fill={ink}>
        <use href={'#' + id + '-bird'} transform="translate(158 41)rotate(-9)scale(.93)" />
        <use href={'#' + id + '-bird'} transform="translate(192 30)rotate(15)scale(.62)" />
        <use href={'#' + id + '-bird'} transform="translate(186 57)rotate(20)scale(.52)" />
        <path d="M0 123c55-5 66 39 145 44l-145-2zm0 61 25 6 38 31 73 19H0zm420 0c-26-4-35 9-56 13-23 13-43 17-100 25L145 240h275Z" />
      </g>
      <g color={ink} fill={ink}>
        <use href={'#' + id + '-pine'} transform="translate(22 139)scale(1.8)" />
        <use href={'#' + id + '-pine'} transform="translate(61 148)scale(.96)" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <path
            key={i}
            transform={`translate(${425 - i * 12} ${201 + i * 4})scale(${1.9 - i * 0.17})`}
            d="M-2 0Q-7-15-20-19L-5-11Q-9-26-4-32L0-10Q3-26 12-31L4-9Q14-20 20-17L5 0Z"
          />
        ))}
      </g>
      <g stroke={ink} strokeWidth="2" fill="none">
        <path d="M103 168l4 37 5 5m-4-40 14 19-2 16" />
      </g>
      <path
        fill="#fffef4"
        d="M59 184q11-9 20-20c14-15 27-2 37-15 10-13-22-29-1-44 4-4 15-4 18 3l-7 6c-20 0 13 20-1 42-6 12-16 19-29 20l-21 6 7-6z"
      />
      <path fill={far} d="M71 177q13-14 33-13l-13 9-17 8 8-7z" />
      <path fill={sun} d="M130 106l33 4-36 3z" />
      <circle cx="126" cy="108" r="1.7" fill={ink} />
    </svg>
  )
}

function Ticket({ theme = 0, focus = 0, id, visible }) {
  const pick = (n) => looks[!focus || focus === n ? theme : 0]
  const { paper, ink, sub, accent, on } = pick(1)
  const [font, weight, tracking] = pick(2).type
  return (
    <div className={'st-sample ' + (visible ? 'st-active' : '')}>
      <div className="st-caption">
        <b>{id}</b>
        {looks[theme].name}
        {focus > 0 && ' · 只改' + variables[focus]}
      </div>
      <div
        className="st-ticket"
        style={{
          '--st-ink': ink,
          '--st-sub': sub,
          '--st-accent': accent,
          '--st-on': on,
          '--st-r': pick(3).radius,
          '--st-gap': pick(4).gap + 'px',
          background: paper,
        }}
      >
        <Lake colors={pick(5).image} />
        <div className="st-info">
          <div>
            <span className="st-series">自然观察　/　08 期</span>
            <div
              className="st-event"
              style={{ fontFamily: font, fontWeight: weight, letterSpacing: tracking }}
            >
              澄湖观鸟漫步
            </div>
          </div>
          <div className="st-detail">
            <span>
              <CalendarDays />5 月 16 日　08:00 – 10:00
            </span>
            <span>
              <MapPin />
              澄湖湿地公园 · 北门
            </span>
          </div>
          <div className="st-cost">
            <span>
              <b>¥ 68</b> / 人
            </span>
            <span>
              预约参加
              <ArrowRight size={16} />
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function StyleParameters({ look, focus }) {
  const rows = [
    ['底色和强调色', (value) => value.paper + ' / ' + value.accent],
    [
      '标题字体、字重与字距',
      (value) =>
        (value.type[0] === 'inherit' ? '黑体' : '宋体') + ' · ' + value.type[1] + ' · ' + value.type[2],
    ],
    ['卡片和按钮圆角', (value) => value.radius],
    ['上下内边距和分组间距', (value) => value.gap + 'px'],
    ['插画的天空与水面', (value) => value.image[0] + ' / ' + value.image[6]],
  ]
  return (
    <details className="st-values">
      <summary>对照 A、B 参数</summary>
      {rows.map(
        ([label, read], i) =>
          (!focus || focus === i + 1) && (
            <div key={i}>
              <strong>{label}</strong>
              <span>A　{read(looks[0])}</span>
              <span>B　{read(look)}</span>
            </div>
          )
      )}
      <p>
        每项可包含一组关联设置。这些参数只描述本例，不能直接测出人的感受。字体取自设备，实际字形和字重可能不同。
      </p>
    </details>
  )
}

function StyleLab() {
  const [theme, setTheme] = useState(1)
  const [focus, setFocus] = useState(0)
  const [active, setActive] = useState('B')
  const [answer, setAnswer] = useState(null)
  const look = looks[theme]
  function change(fn, value) {
    fn(value)
    setActive('B')
    setAnswer(null)
  }
  return (
    <section className="st-lab" aria-label="预约页风格对照实验">
      <div className="st-settings">
        <h2>试一种设计方向</h2>
        <div className="st-themes" role="group" aria-label="设计方向">
          {looks.slice(1).map((entry, i) => (
            <button key={i} aria-pressed={theme === i + 1} onClick={() => change(setTheme, i + 1)}>
              <i aria-hidden="true">
                {[entry.paper, entry.image[2], entry.accent].map((color) => (
                  <span key={color} style={{ background: color }} />
                ))}
              </i>
              {entry.name}
            </button>
          ))}
        </div>
        <h3>整体或分项对比</h3>
        <div className="st-tags" role="group" aria-label="控制变量">
          {variables.map((name, i) => (
            <button key={i} onClick={() => change(setFocus, i)} aria-pressed={i === focus}>
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="st-stage">
        <div className="st-switch" role="group" aria-label="切换对照图">
          {['A', 'B'].map((v, i) => (
            <button key={v} aria-pressed={active === v} onClick={() => setActive(v)}>
              {v}　{!i ? '原始样稿' : look.name}
            </button>
          ))}
        </div>
        <div className="st-pair">
          <Ticket id="A" visible={active === 'A'} />
          <Ticket id="B" theme={theme} focus={focus} visible={active === 'B'} />
        </div>
        <div className="st-foot">
          <p>预约页模拟图 · 数据虚构，仅供观察</p>
          <StyleParameters look={look} focus={focus} />
        </div>
      </div>
      <div className="st-reaction">
        <h3>B 里，你先注意到什么？</h3>
        <div className="st-tags" role="group" aria-label="选择你的第一印象">
          {glances.map(([name], i) => (
            <button
              key={i}
              aria-pressed={answer === i}
              onClick={() => {
                setAnswer(i)
                setActive('B')
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          {answer === null ? (
            <p className="st-prompt">先凭直觉选，再看这种设计的取舍。没有标准答案。</p>
          ) : (
            <div className="st-comment">
              <p>{glances[answer][1]}</p>
              <b>{focus ? '只改' + variables[focus] : '综合来看'}</b>
              <p>{focus ? look.changes[focus - 1] : look.aim}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

// Both observations can be defensible. The chosen evidence determines the proposed change.
const path = (evidence, term, why, action, measure, judgment) => ({
  evidence,
  term,
  why,
  action,
  measure,
  judgment,
})
const scene = (word, title, goal, keep, test, ...paths) => ({ word, title, goal, keep, test, paths })
const feelings = [
  scene(
    '高级感',
    '养老机构详情页',
    '让第一次为父母选机构的家属看清服务价值',
    '原有报价、服务范围与咨询路径',
    '请家属在两版中分别指出费用包含什么，并追问哪条信息让他们信任或犹豫。',
    path(
      '每项服务都带金色印章',
      '视觉权重 Visual weight',
      '面积大、反差强的标记更容易被看见。印章同样醒目，核实过的资质就不再突出。',
      '资质区保留一处认证标记，服务名用普通列表展示。',
      '逐项清点，普通服务行不再出现认证图标。',
      '扫一眼能区分认证信息和普通描述，不靠装饰暗示资质。'
    ),
    path(
      '三张建筑照裁切比例不一',
      '构图 Composition',
      '照片边缘和主体一起形成画面秩序。统一比例有助于比较，但可能裁去无障碍设施。',
      '统一图库缩略图比例，每张分别设定保留主体的裁切中心。',
      '在窄屏和宽屏检查所有缩略图按约定的 3∶2 展示。',
      '入口、扶手等选址线索完整可见，避免只留下漂亮空景。'
    )
  ),
  scene(
    '精致感',
    '电商购物袋',
    '让买家能快速核对商品与小计',
    '原有商品、优惠计算规则与结算流程',
    '让买家找出价格有变动的商品，比较核对错误和耗时。',
    path(
      '两行金额的小数点左右跳动',
      '数字排印 Numeric typography',
      '同一位数无法纵向比较，像没有校准的标尺。重点是核对，不必把全站都设成等宽字体。',
      '给金额列用支持等宽数字的字体，统一小数位和右对齐方式。',
      '用 9.00 与 199.00 比较，同列小数点水平坐标一致。',
      '原价和实付可辨，长金额不挤压商品名称。'
    ),
    path(
      '圆形和方形图标看着忽大忽小',
      '视觉校正 Optical adjustment',
      '即使边框等宽，内侧留白和实色面积也影响大小感。微调图形时要保留原点击区。',
      '用同一图标家族，按实际墨色面积对齐，必要时单独微调内图。',
      '测量调整前后按钮的可点击边界，尺寸不缩小。',
      '连续扫过数量、删除、收藏时没有某个符号突然跳出来。'
    )
  ),
  scene(
    '简洁感',
    '合同签署',
    '让首次签署的客户理解承诺再操作',
    '完整合同、费用提示、撤回规则和确认步骤',
    '请客户解释自己同意了什么，比较漏看费用的人数。',
    path(
      '顶部同时出现三段意义接近的欢迎语',
      '信息冗余 Information redundancy',
      '重复的前言拉长了寻找条款的距离。必要的风险重复提醒仍有价值。',
      '合并欢迎语为一句，紧接需要确认的关键条款。',
      '签署页仅保留一处欢迎语，费用提示仍在确认前展示。',
      '能一眼辨出合同对象和待确认内容。'
    ),
    path(
      '正文、术语解释和举例平铺',
      '渐进式披露 Progressive disclosure',
      '次要说明和必要信息争夺空间。折起法律后果会把风险藏起来。',
      '先呈现义务和费用，仅折叠举例，用带主题的标题支持按需查看。',
      '关闭全部示例后，关键义务、费用和撤回条件仍在正文。',
      '示例入口可发现，不会被误解为另一份协议。'
    )
  ),
  scene(
    '清爽感',
    '餐饮点单页',
    '让午餐时间赶路的人迅速确认口味和价格',
    '商品、活动条件与加购功能',
    '请用户找到指定口味并报出实付价，比较漏读条件的情况。',
    path(
      '图标、底纹、标题都用鲜艳的颜色',
      '色彩层级 Color hierarchy',
      '不同颜色都在提示重要信息，视线来回跳。若过度降色，过敏提醒也可能被忽视。',
      '普通分类用中性背景，保留加购强调色，过敏原用明确文字独立标示。',
      '检查普通分类背景使用同一中性色变量。',
      '加购和安全提示都容易找到，彼此用途不同。'
    ),
    path(
      '菜名贴着上一行的价格',
      '接近性 Proximity',
      '距离近的项目容易被看作一组。增加整页行距未必能解决价格归属。',
      '保持菜名与本行价格贴近，仅拉开菜品之间的距离。',
      '量取相邻文字边缘，跨菜品空隙大于同菜品空隙。',
      '长菜名换行后仍能明确配对价格。'
    )
  ),
  scene(
    '秩序感',
    '报销审批台',
    '让财务人员连续检查多笔报销',
    '筛选、排序与审批路径',
    '让财务人员查找超出预算的记录，比较错行和遗漏次数。',
    path(
      '日期、金额和操作每行起点不同',
      '网格 Grid',
      '公共边界给视线提供了可预测的落点。在手机上照搬桌面列宽却会挤压内容。',
      '桌面采用共享列轨道，日期左对齐、金额右对齐，小屏按记录重新分组。',
      '检查同列约定对齐的边缘坐标一致，窄屏不裁切。',
      '能横向跟完一笔报销，再纵向比较金额。'
    ),
    path(
      '同一状态写成“等批”“审核中”“待审批”',
      '一致性 Consistency',
      '不同说法暗示不同流程。先确认后端状态相同，别误合并真实的子阶段。',
      '为同一状态码配置统一标签，让列表、明细与筛选项共用映射。',
      '用同一笔记录检查三处标签文本一致。',
      '不同状态仍能从文案区分。'
    )
  ),
  scene(
    '温暖感',
    '养老咨询预约成功页',
    '让等待回电的家属安心且知道下一步',
    '预约编号、回电规则和取消入口',
    '请家属描述接下来谁会联系、何时联系，再询问哪里仍感到不安。',
    path(
      '满屏冷灰，祝贺语比回电说明醒目',
      '色彩温度 Color temperature',
      '偏暖的浅背景可以减轻机械感，这种联想因人而异。大面积暖红还可能像警告。',
      '只在确认区试用暖米色底，突出回电时间并保留深色正文。',
      '核对暖色只出现在确认区，重新实测前景与背景的文字对比度。',
      '确认信息平和，关键时间不会淹没在装饰里。'
    ),
    path(
      '只有“工单已入库”，没有等待说明',
      '界面文案 Microcopy',
      '内部术语让人猜测自己是否成功。温和承诺必须有真实服务能力支撑。',
      '用“已收到预约”说明结果，显示系统返回的回电时段和未接来电后的处理方式。',
      '用有、无回电时段的两种返回值验证文案，不虚构时间。',
      '承诺可兑现，不用过度热情掩盖不确定性。'
    )
  ),
  scene(
    '亲和力',
    '问卷首页',
    '让第一次填写照护需求的长者敢于开始',
    '必填项、隐私说明与退出权利',
    '请长者自己开始填写，记录第一次停顿的位置并询问原因。',
    path(
      '第一句就要求输入 ADL 等级',
      '心智模型 Mental model',
      '人倾向于按生活经验理解选项，专业缩写让问题像考试。通俗化仍需保证评估含义。',
      '改用经业务校核的生活场景问题，专业名称放在说明里。',
      '首题无未解释的缩写，原有选项映射可逐个验证。',
      '用户能用自身经验理解选项，语气尊重。'
    ),
    path(
      '进入就看到一整屏必填警告',
      '错误预防 Error prevention',
      '红色错误在操作前出现，容易让人以为已经填错。隐藏必填条件同样会制造返工。',
      '在题目旁说明要求，仅在尝试继续且缺项时显示具体补救提示。',
      '空白首屏无报错，漏填提交后错误与对应题目关联。',
      '要求清楚，提示不责怪填写者。'
    )
  ),
  scene(
    '专业感',
    '设备运维台',
    '让值班人员判断异常的影响范围',
    '告警级别、数据来源与处置入口',
    '模拟一次掉线，记录值班人员能否区分故障和数据缺失。',
    path(
      '缺失的读数显示为零',
      '数据语义 Data semantics',
      '零和未采集对应不同事实。空白虽然干净，却可能掩盖采集异常。',
      '分开显示实际零值与“暂无读数”，给异常状态附最近一次获取时间。',
      '分别输入 0、空值和过期数据，检查三种输出。',
      '看一眼能分清零值、缺值与旧值。'
    ),
    path(
      '正常和紧急告警都用红底',
      '语义色 Semantic color',
      '同一种红色指向多个严重程度，削弱了告警作用。颜色还需要文字配合。',
      '仅紧急状态保留红底，各行补充明确的状态文字。',
      '逐个检查状态码到颜色变量和文案的映射。',
      '去掉颜色后仍能辨认严重程度。'
    )
  ),
  scene(
    '信任感',
    '养老政策科普',
    '让家属判断政策是否适用于自己',
    '原文链接、适用范围和咨询方式',
    '请读者说明自己是否适用并找到依据，记录误解条款的位置。',
    path(
      '只写“最新政策”，看不到出处',
      '信息可信度 Credibility',
      '“最新”会过期，机构标志也不能替代证据。引用出处时要区分解读与原文。',
      '标题下展示发布机构、发布日期与原文链接，解读段落标明作者身份。',
      '抽样打开链接，核对机构、日期和文号。',
      '读者能区分官方原文与平台解读。'
    ),
    path(
      '醒目补贴金额没有地区和条件',
      '信息层级 Information hierarchy',
      '数字被先看到，限制条件留到文末，容易产生错误预期。',
      '把地区、适用对象和金额放在同一段，保留详细条件入口。',
      '放大文字后检查金额附近仍有地区与对象说明。',
      '标题不会让人误认补贴无条件可领。'
    )
  ),
  scene(
    '科技感',
    '能源监控工具',
    '让管理员及时判断设备是否在线',
    '刷新机制、图表和报警入口',
    '模拟一次断网，让管理员判断最后一次有效数据的时刻并说明依据。',
    path(
      '发光曲线遮住两个交点',
      '图形对比 Graphical contrast',
      '光晕让相邻区域难区分。数据密集时，精确读图比设备感更重要。',
      '去掉模糊光晕，用清晰线型和直接标签区分曲线。',
      '断开颜色信息，用测试数据检查交点处仍能沿线追踪。',
      '深浅主题下曲线都不会和网格混淆。'
    ),
    path(
      '装饰灯一直闪，离线也像在更新',
      '系统状态可见性 Visibility of system status',
      '动效暗示系统仍在工作，误导比缺乏动效更危险。',
      '用真实连接状态驱动文字和时间戳，仅在收到新数据时短暂强调，支持减少动态效果。',
      '断网后停止更新时间，开启减少动态效果后没有非必要闪动。',
      '能辨认数据是否仍然新鲜。'
    )
  ),
  scene(
    '轻盈感',
    '待办清单',
    '让每天多次打开清单的人快速回到手头任务',
    '任务内容、完成状态与快捷操作',
    '请用户连续勾选指定任务，比较错选数和是否有寻找按钮的停顿。',
    path(
      '每一行都有厚阴影和内外双框',
      '边界 Boundary',
      '边框把每行切成独立物体，强化了彼此分离的感觉。全部去掉又可能串行。',
      '移除内框和常驻阴影，用行距和细分隔线组织内容。',
      '普通任务行不再设置阴影，只保留一处分隔。',
      '仍能看清任务和它的复选框归属。'
    ),
    path(
      '次要按钮排成和标题一样重的黑块',
      '操作层级 Action hierarchy',
      '相同强度让每个动作都像必须做。隐藏常用动作则会增加操作次数。',
      '保留直接勾选，改期和编辑换成有文字的次级样式。',
      '完成一项任务仍只需一次点击。',
      '次级动作可发现，完成操作最易识别。'
    )
  ),
  scene(
    '沉浸感',
    '长篇阅读器',
    '让读者持续阅读，也能随时调整字号',
    '目录、退出、字号和阅读进度',
    '请读者阅读一段后调大字号再返回，比较迷路次数并询问干扰感。',
    path(
      '常驻推荐条每隔几秒换一次图',
      '注意分散 Distraction',
      '突然变化的邻近内容会争夺注意。读完一节后，相关推荐却可能有价值。',
      '正文阅读时不轮播，推荐移到章节结尾按需展开。',
      '阅读完整章节，正文区域无自动切换内容。',
      '段落之间没有与阅读无关的视觉跳跃。'
    ),
    path(
      '工具条很重，隐藏后又没有唤回线索',
      '示能符 Signifier',
      '提示用于告诉人在哪里操作。界面消失得越彻底，第一次使用就越难猜中。',
      '保留轻量、可聚焦的阅读设置入口，触发后展示完整工具条。',
      '用键盘和触屏分别验证打开、调整与关闭路径。',
      '常态下入口不压过正文，又看得出可以操作。'
    )
  ),
  scene(
    '人文关怀',
    '老人照护评估',
    '让不熟悉产品的长者有尊严地了解评估建议',
    '评估依据、必要风险说明与联系专业人员入口',
    '请目标使用者用自己的话解释建议，再询问哪句让人感到被评判或无助。',
    path(
      '标题直接给人贴能力标签',
      '语气 Tone of voice',
      '把评估结果当人的身份，会弱化自主感。柔和表达也不能淡化真实风险。',
      '用具体的协助需求描述结果，注明适用范围，并说明如何寻求人工解释。',
      '核对每种结果都有适用说明与人工联系路径。',
      '按需协助的建议和风险都能读懂，语气不居高临下。'
    ),
    path(
      '退出提示只剩“放弃全部结果”',
      '用户控制 User control',
      '用户可能只是暂时休息。保留敏感答案须征得同意，不能默认长期保存。',
      '提供继续填写、清除退出和知情同意后的临时保存，说明保存期限。',
      '分别测试三条路径和过期删除，拒绝保存时不留答案。',
      '去留选择清楚，删除后果明确。'
    )
  ),
  scene(
    '品牌辨识度',
    '城市活动平台',
    '让回访者认出同一平台并知道如何报名',
    '活动信息、品牌标识与报名路径',
    '遮住标志，混入其他活动页，让回访者指出同系列页面并解释线索。',
    path(
      '活动卡的裁切与画风每次都换',
      '视觉语言 Visual language',
      '可重复的构图与线条建立记忆。强行统一所有摄影内容会损失活动特色。',
      '给原创插画统一地平线和笔触规则，为实拍活动另留真实场景位。',
      '核对不同入口使用同一套封面比例和插画规范。',
      '去掉标志还能看出系列感，活动本身各有差异。'
    ),
    path(
      '相同的报名操作换了四种口吻',
      '品牌语调 Brand voice',
      '人记住的也包括说话方式。创意文案用在交易动作上可能让人无法预判后果。',
      '招募标题保留亲切口吻，同一步骤统一用清楚的动词说明动作和费用。',
      '抽查列表、详情和推荐入口，同一动作采用同一名称。',
      '读起来像同一团队写的，提交前能预判结果。'
    )
  ),
  scene(
    '视觉克制',
    '公益捐款确认',
    '让捐款人从容核实本次金额与扣款周期',
    '金额、周期、取消方式和确认流程',
    '请用户先解释本次与后续扣款，再对比两版误选周期的比例。',
    path(
      '庆祝插画占满首屏，周期在屏幕下方',
      '视觉焦点 Focal point',
      '大面积图像更容易被先注意，仪式感放在确认前可能掩盖关键条款。',
      '将庆祝画面移到成功状态，确认区把金额和周期放在一起。',
      '在窄屏检查，周期位于提交按钮之前且不折叠。',
      '第一次扫读能看到扣款周期，不会被装饰带走。'
    ),
    path(
      '确认和开启月捐都用同样强烈的按钮',
      '选择架构 Choice architecture',
      '同等强调可能混淆不同后果。也不能通过弱化拒绝入口诱导订阅。',
      '单次与月捐并列说明供主动选择，选定后再用一个明确的确认按钮。',
      '未主动选择月捐时，提交不会生成周期扣款。',
      '两种选择都清晰且便于更改。'
    )
  ),
  scene(
    '界面活力',
    '运动打卡',
    '让训练者感受到完成进度并知道下一步',
    '真实记录、撤销入口与训练提醒',
    '请用户完成一次打卡后说明增加了多少，并询问是否分心或不适。',
    path(
      '所有数字不断跳动，完成时却没变化',
      '动效反馈 Motion feedback',
      '持续运动让真正的变化不突出，还可能带来不适。反馈应跟真实结果同步。',
      '保存成功后只强调新增进度，提供静态成功文字，减少动态效果时关闭动画。',
      '模拟失败与成功，只有成功后进度增加，静态模式无位移动画。',
      '关注点跟随实际结果，反馈不阻塞下一步。'
    ),
    path(
      '完成前后整张卡始终是同一灰色',
      '状态差异 State differentiation',
      '颜色的局部变化能让结果更容易被发现。仅换颜色又会漏掉部分读者。',
      '在已完成位置加入标记、文字与一处鲜明色块，未完成项目维持中性。',
      '撤销后标记、文字、颜色与计数同步复原。',
      '即使不辨颜色也能看出哪项已完成。'
    )
  ),
  scene(
    '太像 AI 生成',
    '独立软件官网',
    '让第一次访问的开发者看懂产品解决的具体问题',
    '核心能力、适用限制和试用入口',
    '给陌生开发者看两版，请对方说出工具具体能做什么、不能做什么。',
    path(
      '所有功能都装进同款渐变方框',
      '重复 Repetition',
      '重复能表达同类关系，过度重复会把例子、限制和主张全部变成同等重要。这不能证明页面由谁生成。',
      '能力演示用真实输入输出，限制跟随对应示例，只对同类功能重复样式。',
      '每项能力都有可核对的输入输出，限制位于对应说明附近。',
      '真实功能比装饰更抢眼，差异可以直接比较。'
    ),
    path(
      '满页“革新”“重塑”，没有具体动作',
      '具体性 Specificity',
      '空泛形容词难以验证，用户无法判断是否适合自己的工作。不能据此推断创作工具。',
      '首屏用一个可复现的任务说明价值，补充一条真实边界。',
      '按页面步骤复现示例，检查输出和限制与当前版本相符。',
      '不看宣传形容词也能说明用途。'
    )
  ),
  scene(
    '看起来很乱',
    '养老机构推荐列表',
    '让家属先比较费用，再核对距离和照护条件',
    '筛选条件、全部机构和咨询入口',
    '让家属找出符合预算和距离条件的两家机构，比较误选与遗漏。',
    path(
      '价格、标签、评分和促销反差都很强',
      '视觉噪声 Visual noise',
      '强调太多会让重要项难以辨认。不同任务需要不同重点，不能统一删色。',
      '保留价格强调，常规标签改用中性色，风险提示保持文字和图标。',
      '检查每张卡只有价格使用约定的价格强调色。',
      '价格能被先找到，同时不漏掉限制。'
    ),
    path(
      '机构之间的空隙与行距相近',
      '信息分组 Grouping',
      '相邻两家容易被连成一组。增加所有间距只会让页面变长。',
      '保持组内行距，仅拉开两家机构之间的空隙，统一名称的起始位置。',
      '测量组间空隙大于组内，机构名称起点对齐。',
      '长名称折行后，费用和服务仍明确对应同一家。'
    )
  ),
]

const storageKey = 'design-studio:style-writer:v1'
function readNotes() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey))
    if (
      Number.isInteger(data?.word) &&
      feelings[data.word] &&
      [0, 1].includes(data.choice) &&
      data.notes &&
      Object.values(data.notes).every((text) => typeof text === 'string')
    )
      return data
  } catch {
    /* Keep the exercise available even in privacy mode. */
  }
  return { word: 0, choice: 0, notes: {} }
}

function WriteLab({ notify }) {
  const [state, setState] = useState(readNotes)
  const [problem, setProblem] = useState(false)
  const [show, setShow] = useState(false)
  const { word, choice, notes } = state
  const topic = feelings[word]
  const chosen = topic.paths[choice]
  const termName = chosen.term.split(' ')[0]
  const expand = getTerm(termName) || getTerm(relatedTerm[termName])
  const key = word + '-' + choice
  const note = notes[key] || ''
  const count = Object.values(notes).filter((x) => x.trim()).length
  const sample = `请调整${topic.title}，目标是${topic.goal}，保留${topic.keep}。目前${chosen.evidence}。从${chosen.term.split(' ')[0]}看，${chosen.why}${chosen.action}`
  const checks = [
    ['直接检查', chosen.measure],
    ['人工判断', chosen.judgment],
    ['请用户验证', topic.test],
  ]
  function update(patch) {
    const next = { ...state, ...patch }
    setState(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setProblem(false)
    } catch {
      setProblem(true)
    }
  }
  function choose(word, choice = 0) {
    update({ word, choice })
    setShow(false)
  }
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text)
      notify('已复制到剪贴板')
    } catch {
      notify('浏览器未允许复制，请选中文字手动复制')
    }
  }
  return (
    <section className="st-writer">
      <div className="st-subhead">
        <div>
          <h2>把感觉说具体</h2>
          <p>挑一个常用词，试着把它改写成开发者能执行的需求。每个词都有两条可能的线索。</p>
        </div>
        {count > 0 && (
          <span>
            <NotebookPen size={17} /> 已写 {count} 条
          </span>
        )}
      </div>
      <div className="st-tags st-words" role="group" aria-label="选择主观感受">
        {feelings.map(({ word: name }, i) => (
          <button key={i} aria-pressed={i === word} onClick={() => choose(i)}>
            {name}
            {[0, 1].some((c) => notes[i + '-' + c]?.trim()) && <Check size={14} aria-label="有笔记" />}
          </button>
        ))}
      </div>
      <label className="st-choose">
        选择感受
        <select value={word} onChange={(e) => choose(+e.target.value)}>
          {feelings.map(({ word: name }, i) => (
            <option key={i} value={i}>
              {name}
              {[0, 1].some((c) => notes[i + '-' + c]?.trim()) ? ' · 已写' : ''}
            </option>
          ))}
        </select>
      </label>
      <div className="st-desk">
        <div className="st-case">
          <small>模拟场景　/　{topic.title}</small>
          <h3>{topic.goal}</h3>
          <p>这次需要保留{topic.keep}。</p>
          <h4>你想先解决哪一项？</h4>
          <div className="st-paths" role="group" aria-label="观察证据">
            {topic.paths.map((v, i) => (
              <button key={i} aria-pressed={choice === i} onClick={() => choose(word, i)}>
                <span>{i === choice ? <Check size={14} /> : null}</span>
                {v.evidence}
              </button>
            ))}
          </div>
          <div className="st-why" aria-live="polite">
            <b>{chosen.term}</b>
            <p>{chosen.why}</p>
            {expand && (
              <TermButton className="ds-link" name={expand.cn}>
                研读「{expand.cn}」的完整评审段落 <ArrowRight size={15} />
              </TermButton>
            )}
          </div>
        </div>
        <div className="st-notes">
          <label>
            你会怎样向 Codex 描述？
            <textarea
              rows={5}
              value={note}
              onChange={(e) => update({ notes: { ...notes, [key]: e.target.value } })}
              placeholder="我发现……这可能导致……请保留……并调整……改完后可以这样检查……"
            />
          </label>
          <p role="status" className={problem ? 'st-unsaved' : ''}>
            {problem
              ? '未能写入本机，请先复制你的内容。'
              : note.trim()
                ? '已保存在本机，切换线索后仍可回来修改。'
                : '每条线索可单独记一份草稿，自动保存在本机。'}
          </p>
          <div className="st-actions">
            <button className="btn" onClick={() => setShow(!show)} aria-expanded={show}>
              {show ? '收起参考' : '对照参考写法'}
              <ChevronDown size={16} />
            </button>
            {note.trim() && (
              <button className="btn outline" onClick={() => copy(note)}>
                <Clipboard size={16} />
                复制草稿
              </button>
            )}
          </div>
        </div>
        {show && (
          <div className="st-answer">
            <div>
              <h4>一种参考写法</h4>
              <p>{sample}</p>
              <button
                onClick={() =>
                  copy([sample, ...checks.map(([label, text]) => label + '　' + text)].join('\n'))
                }
              >
                <Clipboard size={15} />
                复制参考与验收条件
              </button>
            </div>
            <div>
              {checks.map(([label, text]) => (
                <p key={label}>
                  <b>{label}</b>
                  {text}
                </p>
              ))}
              <small>
                比较两版时尽量保持任务难度相同，让一部分人先看原版，另一部分人先看改版。少量尝试只能帮你发现线索。
              </small>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

const readings = [
  [
    'IBM Carbon · 色彩分层',
    'https://carbondesignsystem.com/elements/color/usage/',
    '观察同一个组件随所处层级调整颜色。试想预约页进入列表，深色封面下的按钮该沿用什么色彩角色？',
  ],
  [
    'Apple HIG · 可访问性',
    'https://developer.apple.com/design/human-interface-guidelines/accessibility',
    '观察系统字体、文字放大与明暗外观。尝试更换字体后，重新确认金额与日期能完整读出。',
  ],
  [
    'GOV.UK · 表单错误文案',
    'https://design-system.service.gov.uk/components/error-message/',
    '看看公共服务如何说明哪里出错、如何修正。亲和力可以从一句有用的指引开始。',
  ],
]
export default function Style({ notify }) {
  return (
    <div className="st-workbench">
      <StyleLab />
      <WriteLab notify={notify} />
      <details className="st-reading">
        <summary>到真实设计系统里找证据</summary>
        <p>
          以上案例和参数用于教学，风格联想是待验证的判断。下面是设计系统原文与延伸观察，点击标题可在新标签页阅读。
        </p>
        {readings.map(([name, url, tip]) => (
          <div key={name}>
            <a href={url} target="_blank" rel="noreferrer">
              {name}
              <ExternalLink size={15} />
            </a>
            <p>{tip}</p>
          </div>
        ))}
      </details>
    </div>
  )
}

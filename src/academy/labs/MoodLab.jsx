import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Expand, Eye, EyeOff, Info, ArrowRight, Repeat2, MapPin, Heart } from 'lucide-react'
import { LabTitle, Options, Board, LabReflection } from './Shared'
import { useRecord, useStudy } from '../state'
import { Segments, FieldFor, Dialog, CodeBlock } from '../UIKit'
import './mood.css'
const looks = [
  {
    name: '公共服务',
    paper: '#ffffff',
    ink: '#152432',
    brand: '#1556a0',
    tint: '#eaf2fd',
    round: 3,
    space: 14,
    face: 'sans',
    weight: 700,
    type: 21,
    img: 'court',
    voice: '提交申请后，请等待机构确认，再按约定时间到访。',
    layout: 0,
    read: '用明确的动词和分区线把流程交代清楚。蓝色本身不能证明可信，关键是适用条件、动作结果和纠错方式能否核实。',
    limit: '用于政策与办事路径比较稳妥。若家属刚接到出院通知，只列规定可能让人不知道第一步该怎么做。',
  },
  {
    name: '温暖陪伴',
    paper: '#fffbf4',
    ink: '#382f26',
    brand: '#86502c',
    tint: '#f8ecdb',
    round: 19,
    space: 17,
    face: 'soft',
    weight: 650,
    type: 23,
    img: 'lounge',
    voice: '先选一个方便的时间吧。等机构确认后，您再出发。',
    layout: 1,
    read: '室内照片给出了可想象的使用情境。句子指明下一步，免得家属猜测。暖底与柔和边角只是其中两条线索。',
    limit: '在焦虑情境下，称呼要尊重成年人。用过多安抚词可能稀释收费条件和风险。',
  },
  {
    name: '编辑叙事',
    paper: '#f8f6ef',
    ink: '#252923',
    brand: '#284a3c',
    tint: '#e5ebdf',
    round: 0,
    space: 21,
    face: 'serif',
    weight: 620,
    type: 26,
    img: 'room',
    voice: '参观从一次申请开始。待机构确认，便可按约到访。',
    layout: 2,
    read: '大标题、纤细的分隔和成段留白让阅读停顿更长。照片承担叙事，像一份值得慢读的介绍。',
    limit: '在单家机构深入了解环境时可能合适。给顾问连续核对二十家机构，同样的停顿就会变成滚动成本。',
  },
  {
    name: '专业核对',
    paper: '#ffffff',
    ink: '#1b2733',
    brand: '#244258',
    tint: '#edf1f6',
    round: 4,
    space: 9,
    face: 'mono',
    weight: 680,
    type: 19,
    img: 'lobby',
    voice: '到访条件为机构确认申请。确认前请勿出发。',
    layout: 3,
    read: '紧凑行距、稳定列宽与等宽数字便于核对。视觉上的专业印象还要靠数据来源、单位和时间支撑。',
    limit: '适合已明确目标的顾问。首次接触养老服务的家属可能需要先解释“起价”包含哪些项目。',
  },
  {
    name: '清新自然',
    paper: '#f7fbf9',
    ink: '#173c34',
    brand: '#146751',
    tint: '#e1f1eb',
    round: 10,
    space: 18,
    face: 'sans',
    weight: 560,
    type: 22,
    img: 'house',
    voice: '选择参观时间，提交申请。收到机构确认后再到访。',
    layout: 4,
    read: '绿色只承担主动作和关键字，信息间的空白代替多余边框。照片中的自然光也会改变对整页的印象。',
    limit: '减少边界不能影响分组。看不清价格与附加说明的归属时，需要用位置或文字补足。',
  },
  {
    name: '活力社区',
    paper: '#fffcf8',
    ink: '#2e2444',
    brand: '#6335a5',
    tint: '#f0e9ff',
    round: 24,
    space: 13,
    face: 'soft',
    weight: 790,
    type: 25,
    img: 'lobby',
    voice: '想来看看？先申请参观，等机构确认后再出发。',
    layout: 5,
    read: '问句会邀请回应，厚实的大字、短促节奏和高辨识度的紫色让页面更外向。',
    limit: '可以测试在开放日招募里的表现。若用同样强烈的语气宣布评估结果，可能造成营销感或转移注意力。',
  },
  {
    name: '低照度阅读',
    paper: '#17232b',
    ink: '#e4edf4',
    brand: '#a8d9ed',
    tint: '#2a3b46',
    round: 8,
    space: 16,
    face: 'sans',
    weight: 610,
    type: 21,
    img: 'bed',
    voice: '请先提交参观申请，收到机构确认后再到访。',
    layout: 6,
    read: '深背景下浅色按钮的明暗差异很大。降低图片亮度或减少面积，能改变读者首先看到的内容。',
    limit: '夜间阅读可能有价值。深色并不天然护眼或具有科技感，要单独检查强光、浅色照片和视觉偏好。',
  },
]
const names = looks.map((l) => l.name)
const factors = ['整体组合', '配色', '文字样式', '圆角', '间距', '照片', '说明语气', '版式']
const keys = [
  [],
  ['paper', 'ink', 'brand', 'tint'],
  ['type', 'weight', 'face'],
  ['round'],
  ['space'],
  ['img'],
  ['voice'],
  ['layout'],
]
const lessons = [
  '整体方案同时改变若干因素，先写下直觉，再隔离一个因素。整体更喜欢哪版，并不能证明是颜色起了作用。',
  '保留大小与位置，同时更换背景、文字、强调和辅助色。留意亮度对比与色相可能同时改变，不能把变化只归因于冷暖。',
  '替换标题字号、字重与字形。字体回落受设备影响，检查中文、数字和标点能否保持同一节奏。',
  '只调整图片、按钮和状态区的边角。小面积的变化有时几乎不影响判断，也要如实记录。',
  '只替换内容内边距和各组空隙。留白增加可以帮助分组，也可能让申请条件落到下一屏。',
  '保持照片框和文字不变。更换图片会同时改变光线、构图和内容线索，无法证明单独哪一项起作用。',
  '需要做什么、等谁确认没有变化。对照称呼、动词和句子节奏，找出读者是否仍能正确复述到访条件。',
  '替换图文比例、要点排列和分隔方式。检查主操作是否过早出现，或让必须阅读的条件变得分散。',
]
const tasks = [
  [
    '初次咨询',
    '一位家属刚开始找照护资源，希望有人告诉她下一步要做什么。',
    '编号与表格便于查找，但请先给出可执行的下一步。可以同时保留一条安抚和一条准确的条件。',
  ],
  [
    '确认费用',
    '家人准备开会商量能否承担费用，必须区分机构报价、附加费用与承诺。',
    '先确认“起价”和“护理另计”紧挨着出现，再考虑配色。刻意营造的信任感不应掩盖尚未核实的部分。',
  ],
  [
    '反复核对',
    '顾问要连续记录多家机构的报价和可预约条件。',
    '优先让重复字段出现在固定位置。反复扫描时，熟悉和可预期常常比单页的表现力重要。',
  ],
]
const preset = { skin: 1, origin: 0, focus: 0, goal: 0, stress: false }
function blended(a, b, k) {
  if (!k) return b
  const v = { ...a }
  keys[k].forEach((p) => (v[p] = b[p]))
  return v
}
function Profile({ design: d, stress }) {
  const [step, go] = useState(0)
  const [star, save] = useState(false)
  const [time, select] = useState(0)
  const img = <img className="md-photo" alt="教学用环境示例" src={'./media/' + d.img + '.jpg'} />
  const brief = (
    <div className="md-name">
      <b>松柏颐养中心</b>
      <span>
        <MapPin size={14} />
        东城区 · 距您 3.2 km
      </span>
    </div>
  )
  const facts = (
    <div className="md-facts">
      <span>双人间</span>
      <span>康复训练</span>
      <span>日间照料</span>
    </div>
  )
  const cost = (
    <div className="md-cost">
      <div>
        <b>{stress ? '费用待核实' : '¥ 3,500'}</b>
        {!stress && ' / 月起'}
      </div>
      <span>{stress ? '请向机构确认服务与收费明细' : '含餐费，护理费另计'}</span>
    </div>
  )
  const style = {
    '--mp': d.paper,
    '--mi': d.ink,
    '--mb': d.brand,
    '--mt': d.tint,
    '--mr': d.round + 'px',
    '--mg': d.space + 'px',
    '--mw': d.weight,
    '--ms': d.type / 16 + 'rem',
  }
  return (
    <div className={'md-profile md-plan' + d.layout + ' md-face-' + d.face} style={style}>
      <div className="md-brand">
        <b>颐邻</b>
        <button type="button" aria-label="模拟收藏机构" aria-pressed={star} onClick={() => save(!star)}>
          <Heart size={17} fill={star ? 'currentColor' : 'none'} />
          {star ? '已收藏' : '收藏'}
        </button>
      </div>
      <div className="md-overview">
        {d.layout === 2 || d.layout === 5 ? (
          <>
            {brief}
            {img}
          </>
        ) : (
          <>
            {img}
            {brief}
          </>
        )}
      </div>
      {d.layout === 3 || d.layout === 0 ? (
        <>
          {cost}
          {facts}
        </>
      ) : (
        <>
          {facts}
          {cost}
        </>
      )}
      <div className="md-message">{d.voice}</div>
      {step === 0 ? (
        <button className="md-submit" onClick={() => go(1)}>
          申请参观
          <ChevronRight size={16} />
        </button>
      ) : step === 1 ? (
        <div className="md-visit">
          <div>请选择意向时间</div>
          <div className="md-slots">
            {['周六上午', '周日下午'].map((v, i) => (
              <button key={i} onClick={() => select(i)} aria-pressed={i === time}>
                {v}
              </button>
            ))}
          </div>
          <button className="md-submit" onClick={() => go(2)}>
            模拟提交申请
          </button>
          <button className="md-reset" onClick={() => go(0)}>
            返回详情
          </button>
        </div>
      ) : (
        <div className="md-visit">
          <b role="status">已收到申请，待机构确认</b>
          <div>{['周六上午', '周日下午'][time]} · 意向时段</div>
          <button className="md-reset" onClick={() => go(0)}>
            重新体验
          </button>
        </div>
      )}
    </div>
  )
}
function tokens(d) {
  return [
    '.facility-detail {',
    '  --surface: ' + d.paper + ';',
    '  --text: ' + d.ink + ';',
    '  --action: ' + d.brand + ';',
    '  --surface-muted: ' + d.tint + ';',
    '  --space: ' + d.space + 'px;',
    '  --corner: ' + d.round + 'px;',
    '  --title-size: ' + d.type / 16 + 'rem;',
    '  --title-weight: ' + d.weight + ';',
    '}',
    '/* 同时保留申请和机构确认之间的区别 */',
    d.voice,
  ].join('\n')
}
export default function MoodLab() {
  const [entry, put] = useRecord('labs', 'mood')
  const [tab, change] = useState(0),
    [active, choose] = useState(1),
    [wide, expand] = useState(false),
    [hide, blind] = useState(false)
  const { notify } = useStudy()
  const c = { ...preset, ...entry }
  const a = looks[c.origin],
    b = blended(a, looks[c.skin], c.focus)
  const fix = (v) => {
    choose(1)
    put(v)
  }
  const checks = [
    '比对两个方案的内容，核查报价、包含项、预约状态都没有丢。用对比度工具分别检查文字和背景色，逐项测试放大。',
    '先遮住品牌与风格名，逐条指出形成印象的线索。收费条件应和金额一起被读到，不能以温暖语气暗示已确认。',
    '请目标用户复述费用边界与下一步，再问哪一种表达更愿意继续看。分别记录理解、任务结果和个人喜好，不混成一个分数。',
  ]
  const detail = [
    'A　' + a.name,
    'B　' + names[c.skin] + ' · ' + factors[c.focus],
    c.stress ? '费用缺失' : '正常报价',
    tokens(b),
  ].join('\n')
  const same = Object.keys(b).every((k) => k === 'name' || k === 'read' || k === 'limit' || a[k] === b[k])
  return (
    <div className="ds-page lb-page md-lab">
      <LabTitle title="七种气质，一份详情" store="mood">
        快照里的机构、服务、计价口径与动作保持一致。风格名仅作教学描述，你可以得出不同的感受。
      </LabTitle>
      <Board
        tabs={['切换表达', '隔离变量', '盲看记录', '写成需求']}
        tab={tab}
        choose={change}
        reset={() => {
          fix(preset)
          blind(false)
          notify('已恢复初始表达，保留你的作答。')
        }}
        toolbar={
          <>
            <Segments labels={['方案 A', '方案 B']} value={active} choose={choose} />
            <button type="button" className="ds-quiet" onClick={() => expand(true)}>
              <Expand size={16} />
              并排看
            </button>
          </>
        }
        preview={
          <div className="md-window" tabIndex="0" aria-label="机构详情预览，可上下滚动">
            <Profile design={active ? b : a} stress={c.stress} />
          </div>
        }
        foot={
          <span>
            {!hide && (active ? 'B · ' + names[c.skin] + '（' + factors[c.focus] + '）' : 'A · ' + a.name)}
            　教学模拟 · 不会实际预约
          </span>
        }
      >
        {tab === 0 && (
          <>
            <Options
              label="当前目标"
              options={tasks.map((t) => t[0])}
              value={c.goal}
              onChange={(goal) => put({ goal })}
            />
            <p className="lb-task">{tasks[c.goal][1]}</p>
            <Options
              label="基准 A"
              options={names}
              value={c.origin}
              onChange={(origin) => {
                put({ origin })
                choose(0)
              }}
            />
            <Options
              label="用在 B 的表达"
              options={names}
              value={c.skin}
              onChange={(skin) => fix({ skin })}
            />
            <button
              className="ds-link"
              onClick={() => {
                put({ origin: c.skin, skin: c.origin })
                choose(1)
              }}
            >
              <Repeat2 size={16} />
              交换两种方向
            </button>
            <div className="lb-explain">
              <h3>
                <Info size={17} />
                先说你看到了什么
              </h3>
              <p>{lessons[c.focus]}</p>
              <button className="ds-link" onClick={() => change(1)}>
                只替换一组变量 <ArrowRight size={15} />
              </button>
            </div>
          </>
        )}
        {tab === 1 && (
          <>
            <p className="lb-task">
              从「{a.name}」开始，只把指定变量替换成「{names[c.skin]}」的值。
            </p>
            <Options
              label="替换范围"
              options={factors}
              value={c.focus}
              onChange={(focus) => fix({ focus })}
            />
            <p className="md-reading">{lessons[c.focus]}</p>
            {same && (
              <p className="ds-info">
                这组变量在两版里的值相同，所以预览应保持一致。可以回到「切换表达」，换一个方向。
              </p>
            )}
            <Options
              label="报价条件"
              options={['有明确起价', '费用缺失']}
              value={+c.stress}
              onChange={(v) => put({ stress: !!v })}
            />
            <div className="md-table">
              {[
                ['标题字号', a.type + ' px', b.type + ' px'],
                ['强调色', a.brand, b.brand],
                ['间距', a.space + ' px', b.space + ' px'],
                ['圆角基准', a.round + ' px', b.round + ' px'],
                ['说明', a.voice, b.voice],
              ].map(([name, x, y]) => (
                <div key={name}>
                  <b>{name}</b>
                  <span>A　{x}</span>
                  <span className={x !== y ? 'diff' : ''}>B　{y}</span>
                </div>
              ))}
            </div>
            <p className="lb-caption">字号以根字号 16 px 为例。语气和风格是否合适，请先做一次盲看记录。</p>
          </>
        )}
        {tab === 2 && (
          <>
            <p className="lb-task">{tasks[c.goal][1]}</p>
            <button
              className="ds-btn"
              onClick={() => {
                const next = (c.skin + 1 + Math.floor(Math.random() * 6)) % 7
                fix({ skin: next === c.origin ? (next + 1) % 7 : next, focus: 0, analysis: false })
                blind(true)
              }}
            >
              <EyeOff size={17} />
              抽取一版并隐藏名称
            </button>
            <p className="lb-caption">抽取会更换 B 的整体组合。下一次抽取保留你的文字，便于比较。</p>
            <FieldFor
              name="choiceText"
              entry={entry}
              write={put}
              title="不用“高级”或“简洁”，你会怎么形容 B？"
              help="先写下视线停留的位置，再补充是哪一处颜色、间距、图片或措辞让你这么觉得。"
              rows={4}
            />
            <button
              className="ds-btn primary"
              onClick={() => {
                put({ analysis: !entry.analysis })
                blind(false)
              }}
            >
              <Eye size={16} />
              {entry.analysis ? '收起解读' : '揭晓并对照解读'}
            </button>
            {entry.analysis && (
              <div className="lb-explain">
                <h3>{names[c.skin]}的完整表达</h3>
                <p>{looks[c.skin].read}</p>
                <h3>适用边界</h3>
                <p>{looks[c.skin].limit}</p>
                <p>{tasks[c.goal][2]}</p>
                {c.focus !== 0 && (
                  <p className="ds-info">当前仅替换了「{factors[c.focus]}」，以上解读针对整个方向。</p>
                )}
              </div>
            )}
          </>
        )}
        {tab === 3 && (
          <>
            <CodeBlock code={tokens(b)} title="方案 B 的参数与说明文案" />
            <LabReflection
              entry={entry}
              write={put}
              checks={checks}
              units={[41, 42, 43, 44, 45]}
              title="机构详情的风格需求"
              question={tasks[c.goal][1] + ' 请限定保留条件，并说明这种风格不适合哪种情境。'}
              detail={detail}
              extra={
                <Link className="ds-link" to="/lab/style">
                  试着拆解 18 种主观感受
                  <ArrowRight size={16} />
                </Link>
              }
            />
          </>
        )}
      </Board>
      {wide && (
        <Dialog title="同一任务下的两种表达" mode="wide" close={() => expand(false)}>
          <p>{tasks[c.goal][1]}</p>
          <div className="md-twins">
            {[a, b].map((design, i) => (
              <section key={i}>
                <h3>
                  方案 {i ? 'B' : 'A'}
                  {!hide && ' · ' + design.name}
                </h3>
                <Profile design={design} stress={c.stress} />
              </section>
            ))}
          </div>
          <p className="ds-muted">教学模拟，放大视图里的操作独立运行。</p>
        </Dialog>
      )}
    </div>
  )
}

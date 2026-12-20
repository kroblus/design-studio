import { Link } from 'react-router-dom'
import React, { useState } from 'react'
import { Check, ChevronDown, CircleCheck, Globe2, MapPin, MousePointerClick, UsersRound } from 'lucide-react'
import { lessons, pad } from './content.js'
import './Diagnosis.css'

const cases = [
  {
    title: '哪个时段选中了？',
    type: '购物 App',
    color: '#f7e4d5',
    task: '小杨想让白桃在周六下午送到。她已经点过一次，准备确认订单。画面里有什么地方可能让她犹豫？',
    areas: [
      [
        '商品信息',
        '如果买了多件商品，先核对配送对象很有必要。这里只买了一盒白桃，先比较下方三个时段的状态。',
      ],
      [
        '配送时段',
        '把画面想象成黑白的，哪个表示选中，哪个表示已满？即使能分辨三种颜色，也未必知道它们各自代表什么。',
      ],
      [
        '确认按钮',
        '位置很容易找，但「确认配送」没说将要确认哪个时段。提交前给出摘要，可以弥补选择区的歧义。',
      ],
    ],
    reasons: [
      [
        '时段状态只靠字色区分',
        5,
        '有直接证据。三个格子只有文字颜色不同。需要给选中与满额状态补充文字或形状，读屏时也要能获取状态。',
      ],
      ['商品图的颜色太鲜艳', 3, '桃子的粉色可能吸引视线，但降低饱和度不会告诉小杨哪个时段已经选中。'],
      [
        '确认前没有复述选择结果',
        0,
        '这是另一条可行线索。在按钮附近补上日期与时段，可帮助核对。若选择区自身足够清楚，摘要也可能多余。',
      ],
      [
        '用户一定是点错了',
        13,
        '还缺少证据。先检查真实的可点击范围，再观察手指点在哪儿，区分误触和看不懂状态。',
      ],
    ],
    options: [
      [
        '标明每一档的状态',
        '日期顺序和确认按钮保持不变。选中、可选、已满就地标明，便于来回更换，但每一格都要多读几个字。',
      ],
      [
        '在确认处复述日期',
        '仍然明确标记满额与选中，省去重复的「可选」，把结果写进按钮。适合提交前核对，长日期或大字模式要留出换行空间。',
      ],
    ],
    keep: '保留三个配送时段、库存限制和确认流程。',
    fix: [
      '给时段增加可见的选中、已满和可选文字。',
      '给时段补上选中标记和已满说明，让按钮同步显示所选日期与时段。',
    ],
    example: '周六下午和另外两档只靠字色区分，买家提交前可能无法核对送达时间。',
    tests: [
      '逐项切换，确认只存在一个选中项，满额项不可选。移除颜色后，选中与满额仍有不同标记。',
      '从商品标题扫到确认处，能否说出最后选择的日期？有没有互相矛盾的提示？',
      '请首次下单的人选择周六下午并复述结果，比较两版中复述正确的人数占比。',
    ],
  },
  {
    title: '谁还有时间接任务？',
    type: '团队工作台',
    color: '#e0e7fa',
    task: '本周每人最多可排 40 小时。负责人要把一项预计 6 小时的任务交给剩余时间最多的人。试着先找出这个人。',
    areas: [
      ['总览数字', '16 项是团队任务总数，对分配新工作帮助有限。把汇总改成剩余工时会更贴近当前任务。'],
      ['成员列表', '只有许宁排了 30 小时，剩下 10 小时。工时紧跟长短不同的姓名，眼睛需要左右重新定位。'],
      [
        '分配入口',
        '入口很明确，难的是决定分给谁。若负责人经常先看人再分配，也可以考虑把操作放到对应的成员行。',
      ],
    ],
    reasons: [
      [
        '工时没有对齐，很难逐行比较',
        2,
        '对照每行的「小时」。这些字左右跳动，而右侧的任务数量反而整齐。位置上的便利给了次要数据。',
      ],
      [
        '最醒目的数字没有回答当前问题',
        0,
        '汇总数字适合了解规模，但四项任务未必比五项省时。这里要比较的是人均可用时间。',
      ],
      [
        '成员太多，应该默认折叠一半',
        10,
        '这里一共三名成员，隐藏任意一行都会让跨行比较变得困难。更大的团队可以增加筛选功能。',
      ],
      [
        '显示的工时就是实际工作负荷',
        11,
        '画面只展示计划时长，无法推断返工、临时会议或个人精力。有疑问时先和成员确认。',
      ],
    ],
    options: [
      [
        '只调整工时列的位置',
        '内容和成员顺序不动，把三个工时值对齐。新人能更快找到比较基准，熟悉固定名单的人也不必重新找名字。',
      ],
      [
        '按可用时间排序',
        '直接计算并展示每人的剩余工时，把空闲最多的人放在顶部。适合分派，代价是任务变化后行序可能改变。',
      ],
    ],
    keep: '保留成员姓名、已排工时、任务数和分配入口。',
    fix: [
      '让已排工时单独成列，数字右对齐，保持名册顺序。',
      '以 40 小时减去已排工时展示剩余时间，按剩余时间降序排列，同值保留原顺序。',
    ],
    example: '负责人在分派新任务时需要横向寻找每行的工时，再做减法。任务数更突出，却无法说明谁更有空。',
    tests: [
      '逐行核对工时与数据源。对齐方案测工时列右边缘，排序方案核对剩余工时依次为 10、4、2 小时。',
      '遮住任务数，比较顺序是否更容易读？顺序变化后还能自然找到原来的成员吗？',
      '给分派者同等难度的不同排期表，记录选对人数与用时中位数，轮换版本顺序。',
    ],
  },
  {
    title: '这次预约算成功了吗？',
    type: '养老小程序',
    color: '#dcece1',
    task: '家属刚提交参观预约就遇到网络超时。服务器可能已经收到了请求。怎样避免让家属白等，或不小心重复预约？',
    areas: [
      ['参观信息', '保留机构和日期有助于确认是哪一次预约。但这两项不能说明服务器有没有收到请求。'],
      ['结果提示', '「没有成功」和「暂时不知道结果」差别很大。网络超时只能说明客户端没有及时拿到明确答复。'],
      ['重试入口', '如果每次点击都创建新订单，重复预约确实有风险。还要核对服务端是否识别同一笔请求。'],
    ],
    reasons: [
      [
        '把未知结果说成了确定的失败',
        14,
        '这是核心风险。错误文案应该准确反映已知状态，并告诉家属拿到确切结果的办法。',
      ],
      [
        '缺少核实预约的路径',
        9,
        '家属关心的是有没有约上。按这个问题提供「查询预约结果」比只让人重复操作更贴切。',
      ],
      [
        '缺少一句安慰人的话',
        15,
        '安抚有价值，但「别担心」代替不了明确的状态。先解释原因和下一步，再考虑语气。',
      ],
      [
        '绿色的按钮必然意味着预约成功',
        5,
        '仅凭配色不能断定用户如何理解按钮。绿色也可能只是品牌主色，应结合按钮上的操作文字检查。',
      ],
    ],
    options: [
      [
        '先核实，再决定是否重试',
        '适合暂时不能保证重试安全的系统。查询仍无结果时继续保留填写内容，并提供人工咨询入口。多一步查询，换来更清晰的状态。',
      ],
      [
        '安全地再次确认',
        '只有服务端能用同一个请求编号去重时才成立。重试应返回已有预约，或仅新建一次。无法保证这一点，就不能承诺不会重复。',
      ],
    ],
    keep: '保留已填资料、机构、日期和咨询路径。',
    fix: [
      '超时时标明结果待确认，提供查询入口。只有服务端确认不存在预约且原请求不再处理时，才开放重新预约。',
      '客户端复用原请求编号，服务端先保证同一请求只创建一笔预约，再开放再次确认。不能去重时退回查询流程。',
    ],
    example: '家属提交后遇到超时，页面直接显示失败并引导重试，可能导致同一预约被重复创建。',
    tests: [
      '分别模拟服务端已受理但回包丢失、未受理、持续超时。核对同一请求最多生成一笔，并检查原输入保留。',
      '提示有没有区分未知、失败和已成功？是否给出了不会让问题恶化的下一步？',
      '请家属在模拟超时后处理预约，记录理解错误或重复提交的人数，并追问他们以为发生了什么。',
    ],
  },
  {
    title: '这条动态会发给谁？',
    type: '社交 App',
    color: '#f3e3ed',
    task: '阿南想把周末照片只分享给好友。这个账号默认公开发布。先看草稿页，能否在发布前发现可见范围不对？',
    areas: [
      ['照片和正文', '照片内容会影响隐私风险，但这次即便换成纯文字，公开范围仍然不明确。'],
      ['可见范围', '「默认设置」是产品内部的规则，用户需要知道的是好友、所有人，还是只有自己。'],
      ['发布按钮', '在发布前的最后一个动作上明确写出受众，也是一条合理路径。只改按钮颜色仍然无法解释范围。'],
    ],
    reasons: [
      [
        '“默认”没有说明实际受众',
        9,
        '用户可能把上次的选择当作默认值。应显示本次草稿实际生效的范围，而不是要求回忆系统设置。',
      ],
      [
        '必须每次弹窗才能防止误发',
        10,
        '从好友切换到公开、发布敏感内容时二次确认有价值。每条都弹窗可能让人习惯性跳过，需要观察实际行为。',
      ],
      [
        '发布前缺少最后一次范围核对',
        0,
        '可见范围远离主操作时更容易被忽略。在按钮里说明范围，或者在高风险变化时主动提醒，都可验证。',
      ],
      ['照片占的面积太大', 11, '照片本来就需要核对。缩图可能减轻空间压力，但不会让「默认」变得更具体。'],
    ],
    options: [
      [
        '直接显示实际受众',
        '将「默认设置」换成当前公开范围，同时让发布按钮说明对象。适合熟悉产品、频繁分享的人，仍要确认用户真的读到了。',
      ],
      [
        '扩大范围前再确认',
        '当系统默认比上次分享更公开时，展示多一步确认。明确列出后果和改回好友的选项。每次都询问会打断熟练用户。',
      ],
    ],
    keep: '保留草稿、照片、公开与好友两种范围的选择。',
    fix: [
      '用实际受众替换默认设置，发布按钮与范围选择联动。',
      '显示实际受众。若公开范围比上次更大，发布前增加一次确认，允许改回仅好友并保留草稿。',
    ],
    example: '发布草稿只显示「默认设置」，用户可能把公开误认为仅好友，在没有核对受众的情况下发布。',
    tests: [
      '分别切换公开与仅好友，核对界面、提交参数与服务端权限一致，再用非好友测试账号验证访问结果。',
      '只看草稿，不查看历史设置，能否明确说出哪些人会看到内容？',
      '用虚构草稿让参与者只发给好友，统计误公开次数和完成时间，比较新增确认是否值得。',
    ],
  },
]

function Peach() {
  return (
    <svg viewBox="0 0 116 92" fill="none" aria-hidden="true">
      <ellipse cx="60" cy="79" rx="45" ry="7" fill="#8f3d20" opacity=".12" />
      <path d="M63 27C67 17 78 9 95 10C96 23 75 31 63 27Z" fill="#477657" />
      <path d="M60 27Q45 3 18 16Q33 37 60 27Z" fill="#739955" />
      <path d="M60 28Q56 23 60 13" stroke="#7e4422" strokeWidth="3" strokeLinecap="round" />
      <path d="M59 27C14 7 -2 69 56 82C112 69 106 7 59 27Z" fill="#f5a173" />
      <path d="M59 27Q81 54 56 82C112 69 106 7 59 27Z" fill="#ee715b" />
      <path d="M29 46Q30 36 41 35" stroke="#ffd0a6" strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
}

function Landscape({ town = false }) {
  return (
    <svg viewBox="0 0 320 126" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="320" height="126" fill={town ? '#f8ecd1' : '#efb099'} />
      <circle cx="222" cy="40" r="23" fill="#ffebaf" />
      <path d="M0 56Q56 16 130 52T252 49L320 27V126H0" fill={town ? '#b0c399' : '#b97d8a'} />
      <path d="M0 60L40 51L115 69Q160 84 260 60L320 50V126H0" fill={town ? '#69987a' : '#78618b'} />
      <path d="M0 82Q50 68 130 80T320 74V126H0" fill={town ? '#3e755f' : '#d7909d'} />
      {town ? (
        <>
          <path d="M76 114V53L126 28L176 53V114Z" fill="#fff3dd" />
          <path d="M176 114V53H250V114Z" fill="#e0c59f" />
          <path d="M64 55L125 20H211L261 55H171L125 30L76 55Z" fill="#c17750" />
          <path d="M115 114V86a12 12 0 0 1 24 0v28ZM193 72h14v18h-14zm27 0h14v18h-14z" fill="#375448" />
          <path d="M0 109Q86 77 152 112Q238 76 320 102V126H0" fill="#4e805c" />
        </>
      ) : (
        <>
          <path
            d="M161 94h51m-30 11h37m-4-17h45m-17 10h24"
            stroke="#f9c6b4"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M0 68l58 18 73 40H0ZM320 88l-54 38h54Z" fill="#363854" />
          <path d="M65 29l22 63H43Zm-33 9 25 57H8Zm40 12 23 54H47Z" fill="#363854" />
          <path d="M141 25q7-1 10 4 2-6 8-6m9 13q4-1 6 2 3-5 7-4" stroke="#745662" strokeWidth="2.2" />
        </>
      )}
    </svg>
  )
}

const members = [
  ['陈曦', 36, 4, '#f4d4be'],
  ['许宁', 30, 7, '#cdd8fa'],
  ['王可心', 38, 5, '#bee4d4'],
]

function Mockup({ id, area, choose, variant }) {
  const original = variant === 0
  const second = variant === 2
  const current = cases[id]

  function zone(num, children) {
    const selected = choose && area === num
    return choose ? (
      <button
        className="dx-zone"
        aria-label={current.areas[num][0]}
        aria-pressed={selected}
        aria-describedby={'dx-contents-' + num}
        onClick={() => choose(num)}
      >
        <span id={'dx-contents-' + num}>{children}</span>
      </button>
    ) : (
      <div className="dx-zone">{children}</div>
    )
  }

  return (
    <div className={'dx-mock dx-mock-' + id}>
      {id === 0 && (
        <>
          {zone(
            0,
            <>
              <span className="dx-mock-title">确认配送</span>
              <span className="dx-product">
                <Peach />
                <span>
                  <b>湖畔白桃 · 6 枚装</b>
                  <small>产地直送　× 1</small>
                  <strong>¥ 68.00</strong>
                </span>
              </span>
            </>
          )}
          {zone(
            1,
            <>
              <b>选择送达时间</b>
              <span className="dx-timetable">
                {['周五 15 日', '周六 16 日', '周日 17 日'].map((day, i) => (
                  <span key={day}>
                    {day}
                    <b>14 – 18 时</b>
                    {!original && <em>{(second ? ['已满', '✓ 已选', ''] : ['已满', '已选', '可选'])[i]}</em>}
                  </span>
                ))}
              </span>
            </>
          )}
          {zone(
            2,
            <>
              <span className="dx-hint">配送到家 · 免运费</span>
              <span className="dx-solid">{second ? '确认周六 16 日 14 – 18 时送达' : '确认配送'}</span>
            </>
          )}
        </>
      )}
      {id === 1 && (
        <>
          {zone(
            0,
            <>
              <span className="dx-mock-title">本周排期</span>
              <span className="dx-summary">
                设计组 · 计划任务
                <b>
                  16 <small>项</small>
                </b>
              </span>
            </>
          )}
          {zone(
            1,
            <>
              <span className="dx-line">
                <b>成员 · 已排工时</b>
                <small>{second ? '按剩余时间排序' : '任务数'}</small>
              </span>
              {(second ? [members[1], members[0], members[2]] : members).map(
                ([name, hours, count, color]) => (
                  <span className={'dx-member' + (!original ? ' dx-aligned' : '')} key={name}>
                    <span style={{ background: color }}>{name[0]}</span>
                    <span>{name}</span>
                    <span>{hours} 小时</span>
                    <b>{count} 项</b>
                    {second && <em>余 {40 - hours} 小时</em>}
                  </span>
                )
              )}
            </>
          )}
          {zone(2, <span className="dx-solid">分配新任务</span>)}
        </>
      )}
      {id === 2 && (
        <>
          {zone(
            0,
            <>
              <span className="dx-mock-title">参观预约</span>
              <span className="dx-scenery">
                <Landscape town />
              </span>
              <b>松溪颐养中心</b>
              <span className="dx-hint">
                <MapPin size={15} /> 6 月 18 日 · 上午 10:00
              </span>
            </>
          )}
          {zone(
            1,
            <span className="dx-alert">
              <b>{original ? '预约失败' : '预约结果待确认'}</b>
              <span>
                {original
                  ? '网络超时，请稍后再试。'
                  : second
                    ? '网络超时。再次确认不会重复预约。'
                    : '网络超时，请先查询结果，暂时不用重新填写。'}
              </span>
            </span>
          )}
          {zone(
            2,
            <>
              <span className="dx-solid">{original ? '重新提交' : second ? '再次确认' : '查询预约结果'}</span>
              <span className="dx-footnote">联系工作人员</span>
            </>
          )}
        </>
      )}
      {id === 3 && (
        <>
          {zone(
            0,
            <>
              <span className="dx-mock-title">发布动态</span>
              <span className="dx-post">这周末的风，终于有了夏天的味道。</span>
              <span className="dx-scenery">
                <Landscape />
              </span>
            </>
          )}
          {zone(
            1,
            <span className="dx-line">
              <span>
                <UsersRound size={17} />
                谁可以看
              </span>
              <span>{original ? '默认设置' : '所有人'}</span>
            </span>
          )}
          {zone(
            2,
            second ? (
              <>
                <span className="dx-line">
                  <b>确定公开这条动态？</b>
                  <Globe2 size={18} />
                </span>
                <span className="dx-hint">上次仅好友可见。这次陌生人也能看到。</span>
                <span className="dx-solid">改为仅好友可见</span>
                <span className="dx-footnote">继续公开发布</span>
              </>
            ) : (
              <span className="dx-solid">{original ? '发布' : '公开发布给所有人'}</span>
            )
          )}
        </>
      )}
    </div>
  )
}

function Cover({ id }) {
  return (
    <div className={'dx-cover dx-cover-' + id} style={{ background: cases[id].color }} aria-hidden="true">
      {id === 0 && <Peach />}
      {id === 1 && (
        <div className="dx-schedule">
          {members.map(([name, hours, count, color]) => (
            <span key={name}>
              <i style={{ background: color }} />
              <b style={{ width: (hours - 13) * 2 + '%' }} />
              <i />
            </span>
          ))}
        </div>
      )}
      {id > 1 && (
        <div className="dx-photo">
          <Landscape town={id === 2} />
        </div>
      )}
    </div>
  )
}

function PracticeList({ records }) {
  return (
    <div className="wrap diagnosis">
      <h1>诊断练习</h1>
      <p className="dx-intro">带着一个真实任务看界面，找出问题、比较改法，最后亲手写出修改需求。</p>
      <div className="dx-cards">
        {cases.map(({ type, title }, i) => (
          <Link key={title} to={'/practice/' + i} className="dx-card">
            <Cover id={i} />
            <div className="dx-card-info">
              <p>
                {pad(i + 1)}　{type}
              </p>
              <h2>{title}</h2>
              <span>
                {records[i]?.done ? (
                  <>
                    <CircleCheck size={16} /> 已完成 · 回顾
                  </>
                ) : records[i] ? (
                  '继续练习'
                ) : (
                  '开始练习'
                )}{' '}
              </span>
            </div>
          </Link>
        ))}
      </div>
      <p className="dx-help">所有案例均为教学模拟，人物和业务数据为虚构。练习记录仅保存在当前浏览器。</p>
    </div>
  )
}

function Feedback({ info, area, reasons }) {
  const render = ([name, lessonId, detail], i) => (
    <div className="dx-comment" key={i}>
      <b>{name}</b>
      <p>{detail}</p>
      <Link to={'/lesson/' + lessonId}>
        {lessons[lessonId].cn} · {lessons[lessonId].en}
      </Link>
    </div>
  )
  return (
    <>
      <div className="dx-feedback">
        <b>你选的区域 · {info.areas[area][0]}</b>
        <p>{info.areas[area][1]}</p>
      </div>
      {info.reasons.map((reason, i) => reasons.includes(i) && render(reason, i))}
      {reasons.length < info.reasons.length && (
        <details>
          <summary>
            看看没选的线索 <ChevronDown size={17} />
          </summary>
          {info.reasons.map((reason, i) => !reasons.includes(i) && render(reason, i))}
        </details>
      )}
    </>
  )
}

function Practice({ id, info, record, save, notify }) {
  const [error, setError] = useState('')
  const [peek, setPeek] = useState(false)
  const [original, setOriginal] = useState(false)
  const { stage, area, observation, reasons, variant, text, done } = record

  function go(next) {
    if (next === 1 && area === null) {
      setError('先在模拟界面里选一处你想检查的区域。')
      return
    }
    if (next === 1 && !reasons.length) {
      setError('请先选择一条或多条判断。')
      return
    }
    setError('')
    setOriginal(false)
    save({ stage: next })
    window.scrollTo(0, 0)
  }

  function complete() {
    if (!text.trim()) {
      setError('先试着用自己的话描述这次修改。')
      document.getElementById('dx-text')?.focus()
      return
    }
    setError('')
    save({ done: true })
    notify('已记录这次练习，你可以随时回来修改。')
  }

  function display(i) {
    setOriginal(!i)
    if (i && i !== variant) save({ variant: i, done: false })
  }

  const active = stage === 0 || original ? 0 : variant
  const last = id === cases.length - 1

  return (
    <div className="wrap diagnosis">
      <div className="dx-back">
        <Link to="/practice">诊断练习</Link>
        <span>
          第 {pad(id + 1)} 题　/　{info.type}
        </span>
      </div>
      <h1>{info.title}</h1>
      <p className="dx-intro">{info.task}</p>

      <div className="dx-work">
        <section className="dx-view">
          {stage === 0 ? (
            <div className="dx-select-hint">
              <MousePointerClick size={17} />
              点击界面中你想优先检查的区域
            </div>
          ) : (
            <div className="dx-switch">
              {['原界面', '方案 A', '方案 B'].map((label, i) => (
                <button key={label} onClick={() => display(i)} aria-pressed={active === i}>
                  {label}
                </button>
              ))}
            </div>
          )}
          <div className="dx-board" style={{ background: info.color }}>
            <Mockup
              id={id}
              variant={active}
              area={area}
              choose={
                stage === 0
                  ? (i) => {
                      setError('')
                      save({ area: i, done: false })
                    }
                  : null
              }
            />
          </div>
          <p className="dx-help dx-legend">
            教学模拟 · 数据虚构{stage === 0 && area !== null && '　已选：' + info.areas[area][0]}
          </p>
        </section>

        <section className="dx-panel">
          <div className="dx-label">步骤 {stage + 1} / 3</div>
          {stage === 0 && (
            <>
              <h2>找出可疑的地方</h2>
              <label className="dx-question" htmlFor="dx-note">
                只描述你看到的现象 <small>选填</small>
              </label>
              <textarea
                id="dx-note"
                rows={2}
                value={observation}
                placeholder="暂时不解释原因，先记下具体的文字、位置或颜色。"
                onChange={(e) => save({ observation: e.target.value, done: false })}
              />
              <fieldset className="dx-reasons">
                <legend>
                  哪些判断值得进一步检查？ <small>可多选</small>
                </legend>
                {info.reasons.map(([reason], i) => (
                  <label key={i}>
                    <input
                      type="checkbox"
                      checked={reasons.includes(i)}
                      onChange={(e) => {
                        setError('')
                        save({
                          reasons: e.target.checked ? [...reasons, i] : reasons.filter((j) => j !== i),
                          done: false,
                        })
                      }}
                    />
                    {reason}
                  </label>
                ))}
              </fieldset>
              {error && (
                <p className="dx-error" role="alert">
                  {error}
                </p>
              )}
              <button className="btn primary" onClick={() => go(1)}>
                查看反馈
              </button>
            </>
          )}
          {stage === 1 && (
            <>
              <h2>用证据检查判断</h2>
              {observation.trim() && <p className="dx-note">你的观察　{observation}</p>}
              <Feedback {...{ info, area, reasons }} />
              <h3>换一种改法会怎样？</h3>
              <p className="dx-help">选择一个方案查看变化。保留更适合这次任务的版本，带到下一步。</p>
              <div className="dx-options">
                {info.options.map(([name, detail], i) => (
                  <button
                    key={i}
                    aria-pressed={active === i + 1}
                    onClick={() => {
                      display(i + 1)
                      if (window.matchMedia('(max-width: 810px)').matches) {
                        document.querySelector('.dx-view')?.scrollIntoView({ block: 'start' })
                      }
                    }}
                  >
                    <b>
                      {i ? 'B' : 'A'}　{name}
                    </b>
                    <span>{detail}</span>
                  </button>
                ))}
              </div>
              <div className="dx-end">
                <button className="dx-link" onClick={() => go(0)}>
                  重新判断
                </button>
                <button className="btn primary" onClick={() => go(2)}>
                  按方案 {variant === 1 ? 'A' : 'B'} 写需求
                </button>
              </div>
            </>
          )}
          {stage === 2 && (
            <>
              <h2>用自己的话写需求</h2>
              <p className="dx-note">
                方案 {variant === 1 ? 'A' : 'B'} · {info.options[variant - 1][0]}
                <br />
                {info.keep}
              </p>
              {observation.trim() && <p className="dx-help">你的观察　{observation}</p>}
              <label htmlFor="dx-text" className="dx-question">
                你会怎么向 Codex 描述？
              </label>
              <textarea
                id="dx-text"
                rows={6}
                value={text}
                onChange={(e) => {
                  setError('')
                  save({ text: e.target.value, done: false })
                }}
                placeholder="谁遇到了什么困难？界面上有哪些证据？请保留什么，修改什么？你打算怎样检查改完的结果？"
              />
              <p className="dx-help">内容自动保存在本机。这里提供对照示例，由你判断写得是否具体。</p>
              {error && (
                <p className="dx-error" role="alert">
                  {error}
                </p>
              )}
              <div className="dx-end">
                <button className="dx-link" onClick={() => go(1)}>
                  回看分析
                </button>
                {!done && (
                  <button className="btn primary" onClick={complete}>
                    <Check size={17} />
                    完成练习
                  </button>
                )}
                {done && (
                  <Link to={last ? '/review' : '/practice/' + (id + 1)} className="btn primary">
                    {last ? '评审自己的项目' : '下一题'}
                  </Link>
                )}
              </div>
              {done ? (
                <h3 className="dx-reference dx-completed">
                  <CircleCheck size={18} />
                  已完成 · 对照你的表达
                </h3>
              ) : (
                <button className="dx-reference" aria-expanded={peek} onClick={() => setPeek(!peek)}>
                  {peek ? '收起' : '展开'}参考表达和验收方式 <ChevronDown size={17} />
                </button>
              )}
              {(peek || done) && (
                <div className="dx-answer">
                  <p>
                    {info.example}
                    {info.keep}
                    {info.fix[variant - 1]}
                  </p>
                  {info.tests.map((test, i) => (
                    <div key={i}>
                      <b>{['可测量或核对', '需要人工判断', '请目标用户验证'][i]}</b>
                      <p>{test}</p>
                    </div>
                  ))}
                  <p className="dx-help">这些条件来自本题的任务和约束。它们不构成通用的审美评分。</p>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  )
}

export default function Diagnosis({ notify, db, update, param }) {
  const id = Number(param)
  const records = db.practice || {}
  const info = cases[id]
  if (!/^\d+$/.test(param) || !info) return <PracticeList records={records} />
  const record = {
    title: info.title,
    stage: 0,
    area: null,
    observation: '',
    reasons: [],
    variant: 1,
    text: '',
    done: false,
    ...records[id],
  }
  return (
    <Practice
      key={id}
      {...{ id, info, record, notify }}
      save={(patch) => update({ practice: { ...records, [id]: { ...record, ...patch } } })}
    />
  )
}

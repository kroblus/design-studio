import React, { useState, useLayoutEffect, useRef } from 'react'
import { Timer, RotateCcw } from 'lucide-react'
import './measure.css'
const names = ['江岸颐养院', '松溪之家', '晴川照护中心', '鹿鸣康养院', '翠湖长者公寓']
const alts = ['和风之家', '柳桥照护院', '长乐颐养中心', '竹溪养老院', '云栖长者公寓']
function shuffle(a) {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
function newPair() {
  return shuffle(['A', 'B']).map((layout, i) => {
    const prices = i ? [3650, 3940, 4270, 3720, 4510] : [3590, 3880, 4150, 3760, 4460]
    const values = shuffle(prices)
    return {
      layout,
      rows: values.map((value, k) => [(i ? alts : names)[k], value]),
      correct: values.indexOf(Math.min(...values)),
    }
  })
}
const caption = { A: '价格跟随名称', B: '价格靠右对齐' }
function Score({ pair }) {
  return (
    <>
      <h2>这一次，你是怎么选的？</h2>
      <div className="score-grid">
        {pair.map(({ layout, seconds, completed, wrong, first }, i) => (
          <div key={i}>
            <div className="row">
              <span className={'dot art' + i} />
              <b>
                {layout} · {caption[layout]}
              </b>
            </div>
            <p className="muted">第 {i + 1} 轮</p>
            <dl>
              {[
                ['任务结果', completed ? '已完成' : '放弃'],
                ['首次选择', first === null ? '未选择' : first ? '正确' : '误选'],
                ['用时', seconds + ' 秒'],
                ['误选次数', wrong + ' 次'],
              ].map(([k, v]) => (
                <div key={k} className="row spread">
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <p className="takeaway">
        {pair.some((p) => !p.completed)
          ? '放弃也要计入完成率的分母。不能把放弃前的短用时当作更快完成任务。'
          : pair.some((p) => p.wrong)
            ? '多花一点时间和选错一家机构，哪个代价更大？比较耗时时也要一起看错误。'
            : '两版任务都完成了。即使其中一版快一些，熟悉任务、价格位置和偶然停顿也可能造成差异。'}
      </p>
      <div className="measure-summary">
        <h3>如何解读这些数？</h3>
        <p>
          从显示名单到选中最低价或放弃，用浏览器计时，包含停顿与切换窗口的时间。首次选择只看第一次点的机构。每次选择非最低价，误选数加一，无法从点击判断是误触还是看错。
        </p>
        <p>
          同一方案下，完成率 = 完成人次 ÷ 开始人次。首次点击正确率可约定为首选正确人次 ÷
          开始人次，未选择也计入分母。先约定口径，再开始测试。
        </p>
        <h3>别急着宣布谁赢了</h3>
        <p>
          这是个人体验记录。正式验证时应请目标用户参与，控制任务难度、设备和筛选条件，平衡先后顺序，分别比较各版的完成率、用时分布与错误情况。操作后再询问满意度，听听他们为什么这样选。
        </p>
      </div>
    </>
  )
}
export default function Measure({ db, update }) {
  const [pair, start] = useState(newPair)
  const [round, setRound] = useState(0)
  const [running, run] = useState(false)
  const [errors, miss] = useState(0)
  const time = useRef(0)
  const top = useRef(null)
  const task = pair[round]
  const finished = round === 2
  useLayoutEffect(() => {
    if (running) {
      top.current?.scrollIntoView({ block: 'start' })
      time.current = performance.now()
    }
  }, [running])
  function pick(i) {
    if (i !== null && i !== task.correct) {
      miss((w) => w + 1)
      return
    }
    const next = [...pair]
    next[round] = {
      ...task,
      seconds: ((performance.now() - time.current) / 1000).toFixed(1),
      completed: i !== null,
      wrong: errors,
      first: errors ? false : i === null ? null : true,
    }
    start(next)
    run(false)
    miss(0)
    setRound(round + 1)
    if (round === 1) update({ trials: [next, ...(db.trials || [])].slice(0, 10) })
    top.current?.scrollIntoView({ block: 'start' })
  }
  return (
    <div className="measure">
      <div ref={top} className="measure-box">
        {finished ? (
          <Score pair={pair} />
        ) : (
          <>
            <div className="kicker">
              <Timer size={17} />第 {round + 1} / 2 轮
            </div>
            <h2>选出每月费用最低的机构</h2>
            {running ? (
              <>
                <div className={'price-table layout-' + task.layout}>
                  {task.rows.map(([name, price], i) => (
                    <button key={name} onClick={() => pick(i)}>
                      <span>{name}</span>
                      <b>¥ {price}</b>
                    </button>
                  ))}
                </div>
                <div className="row spread wrapline">
                  <p role="status">
                    {errors ? '还不是最低价，再找找。已误选 ' + errors + ' 次。' : '点击一行选择机构'}
                  </p>
                  <button className="textbtn" onClick={() => pick(null)}>
                    放弃本轮
                  </button>
                </div>
              </>
            ) : (
              <>
                <p>
                  {round
                    ? '第一轮已记录。这次会换一组机构和价格，任务不变。'
                    : '你会看到两份不同的机构名单，每份有五家机构。这里只比较月费，不考虑其他条件。'}
                </p>
                <p className="muted">点击开始后才会显示名单并开始计时。点错可以继续，选对即结束。</p>
                <button className="btn primary" onClick={() => run(true)}>
                  {round ? '开始第二轮' : '开始第一轮'}
                </button>
              </>
            )}
          </>
        )}
        {finished && (
          <button
            className="btn"
            onClick={() => {
              start(newPair())
              setRound(0)
              window.scrollTo(0, 0)
            }}
          >
            <RotateCcw size={17} />
            重新体验
          </button>
        )}
      </div>
      <p className="muted fineprint">
        教学模拟 · 机构和价格为虚构。随机交替两种布局，完整两轮后仅在本机保留最近 10 组。中途退出本组不保存。
      </p>
      {!running && db.trials?.length > 0 && (
        <details className="measure-history">
          <summary>查看已完成的记录（{db.trials.length} 组）</summary>
          {db.trials.map((pair, i) => (
            <div key={i}>
              <b>{i ? '前 ' + i + ' 组' : '最近一组'}</b>
              {pair.map((p) => (
                <p key={p.layout}>
                  {p.layout} · {caption[p.layout]}　{p.completed ? '完成' : '放弃'}　{p.seconds} 秒　误选{' '}
                  {p.wrong} 次
                </p>
              ))}
            </div>
          ))}
        </details>
      )}
    </div>
  )
}

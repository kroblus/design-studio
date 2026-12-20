import React, { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { PencilLine, ArrowRight, MousePointerClick, BookOpen, Download, RotateCcw, Check } from 'lucide-react'
import { Dialog, Segments, Field, Copy } from './UIKit'
import { useStudy, saveText } from './state'
import {
  conditions,
  labels,
  newRound,
  archive,
  stats,
  printTrials,
  within,
  rectangle,
  pointName,
  rate,
  time,
} from './trialRecords'
import './firstClick.css'

const clamp = (x) => Math.min(100, Math.max(0, x))
const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
const center = { x: 50, y: 50 }
function Picture({ src, areas = [], trials = [], point, choose, active = true, blind = false, onSize }) {
  const [cursor, move] = useState(null)
  const [width, limit] = useState(null)
  const img = useRef(null)
  const at = (p) => ({ left: p.x + '%', top: p.y + '%' })
  function click(e) {
    if (!img.current) return
    const b = img.current.getBoundingClientRect()
    const p = e.detail
      ? { x: clamp((100 * (e.clientX - b.left)) / b.width), y: clamp((100 * (e.clientY - b.top)) / b.height) }
      : cursor || center
    choose(p, e.detail ? '指针' : '键盘')
    if (e.detail) move(null)
  }
  function key(e) {
    if (!Object.hasOwn(directions, e.key)) return
    e.preventDefault()
    const [dx, dy] = directions[e.key]
    const step = e.shiftKey ? 10 : e.altKey ? 0.1 : 1
    move((prev) => ({ x: clamp((prev || center).x + dx * step), y: clamp((prev || center).y + dy * step) }))
  }
  const ready = () => {
    const node = img.current
    if (!node?.naturalWidth) return
    const portrait = node.naturalHeight > node.naturalWidth * 1.3
    limit(portrait ? 430 : Math.min(node.naturalWidth, 1100))
    onSize?.(node)
  }
  useLayoutEffect(ready, [src])
  useEffect(() => {
    if (!cursor) return
    img.current?.parentNode
      .querySelector('.fc-cursor')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [cursor])
  return (
    <div className="fc-image" style={{ maxWidth: width || 430 }}>
      <img
        src={src}
        ref={img}
        draggable={false}
        alt={blind ? '本次测试的静态页面' : '用于标记首点有效区域的截图'}
        onLoad={ready}
      />
      {!blind &&
        areas.map((a, i) => (
          <span
            key={i}
            className="fc-rect"
            aria-hidden="true"
            style={{
              left: a.left + '%',
              top: a.top + '%',
              width: a.right - a.left + '%',
              height: a.bottom - a.top + '%',
            }}
          >
            <i>{i + 1}</i>
          </span>
        ))}
      {!blind && point && <span className="fc-dot fc-start" style={at(point)} />}
      {!blind &&
        trials.map(
          (t, i) =>
            t.point && (
              <span
                key={i}
                className={'fc-dot ' + (within(areas, t.point) ? 'fc-hit' : 'fc-miss')}
                style={at(t.point)}
              >
                {i + 1}
              </span>
            )
        )}
      {active && (
        <>
          <button
            type="button"
            className="fc-surface"
            onClick={click}
            onKeyDown={key}
            aria-label={blind ? '在截图上指出你的第一步' : '选取有效区域的角点'}
            aria-describedby="fc-instructions"
          />
          {cursor && <span className="fc-cursor" style={at(cursor)} />}
          <span className="sr-only" aria-live="polite">
            {cursor && pointName(cursor)}
          </span>
        </>
      )}
    </div>
  )
}
const modeNames = ['本人演练', '受邀测试']
function Results({ data, version, select, src, hasRevision, confirm }) {
  const detail = data[version]
  const total = conditions.reduce((n, key) => n + data[key].trials.length, 0)
  const md = printTrials(data, true)
  return (
    <>
      {total > 0 && (
        <>
          <h3>{data.question}</h3>
          <p>首点命中率按两种分母列出。只统计发生点击的试次，可能会忽略完全找不到入口的人。</p>
          <div className="fc-results">
            {conditions.map((id) =>
              data[id].trials.length ? (
                <section key={id}>
                  <h4>{labels[id]}</h4>
                  {[false, true].map((invited) => {
                    const r = stats(data[id], invited)
                    if (!r.total) return null
                    return (
                      <div key={String(invited)} className="fc-stat">
                        <b>{modeNames[+invited]}</b>
                        <dl>
                          <div>
                            <dt>全部试次命中</dt>
                            <dd>{rate(r.hit, r.total)}</dd>
                          </div>
                          <div>
                            <dt>有点击时命中</dt>
                            <dd>{rate(r.hit, r.clicks)}</dd>
                          </div>
                          <div>
                            <dt>主动结束</dt>
                            <dd>{r.noClick} 次</dd>
                          </div>
                          <div>
                            <dt>点击用时中位数</dt>
                            <dd>{r.median}</dd>
                          </div>
                        </dl>
                      </div>
                    )
                  })}
                </section>
              ) : null
            )}
          </div>
          <p className="ds-small ds-muted">
            每次从显示截图开始计时，包含查找和滚动。中位数取所有发生点击的试次，包括点错。来回试用有学习效应，试次数也不等于独立人数。请把本人演练与受邀测试分开解读。
          </p>
          <div className="ds-between fc-heading">
            <h3>回看落点</h3>
            {hasRevision && (
              <Segments
                labels={Object.values(labels)}
                value={conditions.indexOf(version)}
                choose={select}
                aria="查看测试版本"
              />
            )}
          </div>
          {!detail.trials.length ? (
            <p>这张图还没有测试记录。</p>
          ) : (
            <div className="fc-two">
              <div className="fc-pad" tabIndex={0} role="region" aria-label="测试截图与有效区域">
                <Picture src={src} areas={detail.areas} trials={detail.trials} active={false} />
              </div>
              <div className="fc-list">
                <p className="ds-small ds-muted">
                  图中方框是你划定的有效区域，圆点编号对应下方试次。坐标按截图宽、高的百分比记录。
                </p>
                <ol tabIndex={0} aria-label="各次首点记录">
                  {detail.trials.map((t, i) => (
                    <li key={i}>
                      <b>
                        {i + 1}　{modeNames[+t.invited]} ·{' '}
                        {t.point ? (within(detail.areas, t.point) ? '命中' : '未命中') : '主动结束'}
                      </b>
                      <p>
                        {time(t.milliseconds)}　{t.input}　{t.point && pointName(t.point)}
                      </p>
                      <small>
                        图片显示为 {t.width} × {t.height} CSS px
                      </small>
                    </li>
                  ))}
                </ol>
                <button type="button" className="ds-quiet" onClick={() => confirm('undo')}>
                  <RotateCcw size={16} />
                  撤销本版最后一次
                </button>
              </div>
            </div>
          )}
          <h3>再追问一步</h3>
          <p>
            如果点对却没完成，沿后续流程检查状态和文案。如果多人点在区域外，先看那里是否也有合理路径。更改判定标准时另开一轮，保留原记录。
          </p>
        </>
      )}
      {data.past.length > 0 && (
        <details className="ds-prior">
          <summary>已归档 · {data.past.length} 组</summary>
          {data.past.map((r, i) => (
            <p className="fc-text" key={i}>
              {printTrials({ ...r, past: [] }, true)}
            </p>
          ))}
        </details>
      )}
      {md ? (
        <div className="ds-actions fc-foot">
          <Copy value={md} label="复制测试记录" className="ds-btn" />
          <button type="button" className="ds-btn primary" onClick={() => saveText(md, '首点测试记录.md')}>
            <Download size={16} />
            导出首点记录
          </button>
        </div>
      ) : (
        <p>先设定一个任务与有效区域，再开始第一轮演练。</p>
      )}
      <p className="ds-muted ds-small">
        只有当前一轮的汇总会写入「含复核记录」。独立导出包含各试次与已归档数据，不包含图片。首点命中无法证明任务完成或方案更受欢迎。
      </p>
    </>
  )
}
function Run({ src, question, complete }) {
  const origin = useRef(null)
  const button = useRef(false)
  const image = useRef(null)
  const [ready, setReady] = useState(false)
  function display(node) {
    if (origin.current != null) return
    image.current = node
    origin.current = performance.now()
    setReady(true)
    node.parentNode.querySelector('button')?.focus({ preventScroll: true })
  }
  function finish(point = null, input = '未选') {
    if (button.current || !image.current) return
    button.current = true
    const b = image.current.getBoundingClientRect()
    complete({
      point,
      input,
      width: Math.round(b.width),
      height: Math.round(b.height),
      milliseconds: Math.round(performance.now() - origin.current),
    })
  }
  return (
    <div className="fc-run">
      <div className="ds-between">
        <h3>{question}</h3>
        <button className="ds-quiet" type="button" disabled={!ready} onClick={() => finish()}>
          没找到，结束本次
        </button>
      </div>
      <p className="ds-muted ds-small" id="fc-instructions">
        在图上选择第一步。可以滚动查看，也可以用方向键移动光标，回车确认。
      </p>
      <Picture src={src} blind choose={finish} onSize={display} />
    </div>
  )
}
export default function FirstClick({ original, revision, project, update, close }) {
  const { from } = useStudy()
  const [state, go] = useState('plan')
  const [version, setVersion] = useState('original')
  const [mode, setMode] = useState(0)
  const [corner, mark] = useState(null)
  const [problem, warn] = useState('')
  const [confirm, ask] = useState(null)
  const top = useRef(null)
  const data = project.clickTest || newRound()
  const save = (changes) => update({ clickTest: { ...data, ...changes } })
  const current = data[version]
  const revise = (changes) => save({ [version]: { ...current, ...changes } })
  const started = conditions.some((id) => data[id].trials.length)
  const locked = !!current.trials.length
  const src = version === 'original' ? original : revision
  const participant = ['ready', 'try', 'done'].includes(state)
  const enabled = !!data.question.trim() && !!current.areas.length && !corner
  const total = data.original.trials.length + data.revision.trials.length
  function pick(n) {
    setVersion(conditions[n])
    mark(null)
    warn('')
    ask(null)
  }
  useLayoutEffect(() => {
    const region = top.current?.closest('.ds-dbody')
    if (region) region.scrollTop = 0
    if (state !== 'try') top.current?.focus({ preventScroll: true })
  }, [state])
  function choose(p) {
    if (!corner) {
      mark(p)
      warn('')
      return
    }
    const b = rectangle(corner, p)
    if (b.right - b.left < 0.01 || b.bottom - b.top < 0.01) {
      warn('请在对角再选一点，让框有宽度和高度。')
      return
    }
    revise({ areas: [...current.areas, b] })
    warn('')
    mark(null)
  }
  function complete(result) {
    revise({ trials: [...current.trials, { ...result, invited: mode === 1 }] })
    go('done')
  }
  function reset() {
    if (confirm === 'undo') revise({ trials: current.trials.slice(0, -1) })
    else {
      save(archive(data))
      pick(0)
      go('plan')
    }
    ask(null)
  }
  const newTest = started && (
    <button className="ds-quiet" type="button" onClick={() => ask('new')}>
      <PencilLine size={15} />
      另开一轮
    </button>
  )
  return (
    <Dialog
      title={participant ? '看图选择第一步' : '首点测试'}
      close={close}
      mode="wide"
      className={'fc-dialog' + (participant ? ' fc-blind' : '')}
    >
      <div ref={top} className="fc-body" tabIndex={-1}>
        {!participant && (
          <div className="ds-between fc-first">
            <Segments
              aria="首点测试步骤"
              labels={['设计任务', '记录与分析' + (total ? ' · ' + total : '')]}
              value={state === 'plan' ? 0 : 1}
              choose={(n) => {
                go(n ? 'results' : 'plan')
                mark(null)
                warn('')
              }}
            />
            {newTest}
          </div>
        )}
        {state === 'plan' && (
          <>
            <div className="fc-two">
              <div>
                <div className="ds-between fc-tools">
                  <b>
                    {labels[version]} · {current.areas.length} 个有效区域
                  </b>
                  {revision && (
                    <Segments
                      labels={Object.values(labels)}
                      value={conditions.indexOf(version)}
                      choose={pick}
                      aria="设置测试版本"
                    />
                  )}
                </div>
                <p className="ds-small ds-muted" id="fc-instructions">
                  {locked
                    ? '本版已有记录，任务与区域已锁定。'
                    : corner
                      ? '已选一点。请点对角完成选区。'
                      : '在图上依次点选矩形的两个对角，框住你认可的入口。可设多个。'}
                </p>
                <div className="fc-pad" tabIndex={0} role="region" aria-label="测试截图与有效区域">
                  <Picture
                    key={version}
                    src={src}
                    areas={current.areas}
                    point={corner}
                    choose={choose}
                    active={!locked}
                  />
                </div>
                {problem && (
                  <p className="ds-error" role="alert">
                    {problem}
                  </p>
                )}
                {!locked && (
                  <div className="ds-between">
                    <span className="ds-small ds-muted">方向键移动，按住 Shift 快移，回车选点。</span>
                    {(corner || !!current.areas.length) && (
                      <button
                        type="button"
                        className="ds-quiet"
                        onClick={() => {
                          if (corner) mark(null)
                          else revise({ areas: current.areas.slice(0, -1) })
                          warn('')
                        }}
                      >
                        <RotateCcw size={16} />
                        {corner ? '取消选点' : '撤销上个区域'}
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div>
                <h3>先确定用户要做什么</h3>
                <p>任务里不要写出按钮原文或位置。只想测试第一步，尽量截取实际设备的一屏。</p>
                <Field
                  title="给参与者看的任务"
                  value={data.question}
                  set={(question) => save({ question })}
                  rows={3}
                  maxLength={300}
                  readOnly={started}
                  placeholder="例如，你想周六去这家机构实地看看，会从哪里开始？"
                />
                <p className="ds-muted ds-small">
                  {started
                    ? '同轮两版共用这项任务，分别标记区域。改任务时请另开一轮。'
                    : '首点落在任一预设区域即命中。测试时隐藏有效区域和结果。'}
                </p>
                <h3>这次由谁操作</h3>
                <Segments labels={modeNames} value={mode} choose={setMode} aria="本次操作人" />
                <p>
                  {mode
                    ? '先取得同意，只用脱敏截图。请在场主持，同一任务尽量让不同的人分别看两版。'
                    : '你已经看过有效区域，本人演练只用于熟悉流程，单独统计。'}
                </p>
                <p className="ds-muted ds-small">
                  记录首次落点、输入方式、图片显示尺寸和用时，保存在当前评审中。随时关闭可取消未完成的试次。
                </p>
                <div className="ds-actions fc-foot">
                  <button
                    type="button"
                    className="ds-btn primary"
                    disabled={!enabled}
                    onClick={() => go('ready')}
                  >
                    进入准备页
                    <ArrowRight size={16} />
                  </button>
                  {!enabled && (
                    <small>
                      {!data.question.trim() ? '请填写任务' : corner ? '请完成选区' : '请标记有效区域'}
                    </small>
                  )}
                </div>
                <Link
                  className="ds-link"
                  onClick={() => from({ to: '/review', name: '返回项目评审' })}
                  to="/study/54?part=reason"
                >
                  <BookOpen size={16} />第 54 课 · 首点和最终完成的区别
                </Link>
              </div>
            </div>
          </>
        )}
        {state === 'ready' && (
          <div className="fc-handoff">
            <MousePointerClick size={30} />
            <h3>请先读任务</h3>
            <p className="fc-question">{data.question}</p>
            <p>点开始后，请在图上选择你会先点的位置。图片只记录第一次选择，也可以主动结束。</p>
            <p className="ds-small ds-muted">
              首点位置、输入方式、图片显示尺寸和用时只保存在本机，主持人可以导出。若不愿意参与，请直接退出。
            </p>
            <div className="ds-actions">
              <button className="ds-btn primary" type="button" onClick={() => go('try')}>
                {mode ? '同意并开始' : '开始演练'}
              </button>
              <button className="ds-quiet" type="button" onClick={() => go('plan')}>
                退出本次
              </button>
            </div>
          </div>
        )}
        {state === 'try' && <Run src={src} question={data.question} complete={complete} />}
        {state === 'done' && (
          <div className="fc-handoff">
            <Check size={36} />
            <h3>本次已记录</h3>
            <p>谢谢参与。请把设备交还给主持人。</p>
            <button type="button" className="ds-btn" onClick={() => go('results')}>
              主持人查看记录
            </button>
          </div>
        )}
        {state === 'results' && (
          <>
            <Results
              data={data}
              version={version}
              select={pick}
              src={src}
              hasRevision={!!revision}
              confirm={ask}
            />
            <button className="ds-link" type="button" onClick={() => go('plan')}>
              再测一次
              <ArrowRight size={16} />
            </button>
          </>
        )}
        {confirm && (
          <Dialog
            title={confirm === 'undo' ? '撤销最后一次记录？' : '另开一轮测试？'}
            mode="popup"
            close={() => ask(null)}
          >
            <p>
              {confirm === 'undo'
                ? labels[version] + '的最后一次记录将被删除，其他试次保留。'
                : '当前任务、有效区域与试次会归档到「记录与分析」，下一轮可以重新设定任务与区域。'}
            </p>
            <div className="ds-actions fc-foot">
              <button type="button" className="ds-btn" onClick={() => ask(null)}>
                取消
              </button>
              <button className="ds-btn primary" type="button" onClick={reset}>
                {confirm === 'undo' ? '确认撤销' : '归档并新建'}
              </button>
            </div>
          </Dialog>
        )}
      </div>
    </Dialog>
  )
}

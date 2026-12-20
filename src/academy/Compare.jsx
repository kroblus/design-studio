import React, { lazy, useState, Suspense, useRef } from 'react'
import { Expand, ScanEye, RotateCcw, FlaskConical } from 'lucide-react'
import { Dialog, Segments, IconButton } from './UIKit'
import { moduleId } from './data'
import Foundations from './scenes/foundations'
const Space = lazy(() => import('./scenes/space'))
const Color = lazy(() => import('./scenes/color'))
const Flow = lazy(() => import('./scenes/flow'))
const System = lazy(() => import('./scenes/system'))
const Ship = lazy(() => import('./scenes/ship'))
const group = [Foundations, Foundations, Space, Space, Color, Flow, Flow, System, Color, System, Ship, Ship]
function Pair({ unit, stress, side, switchSide, marks = false }) {
  const active = group[moduleId(unit.id)]
  const start = useRef(null)
  function swipe(e) {
    const pos = start.current
    start.current = null
    if (
      !pos ||
      !e.changedTouches?.length ||
      e.currentTarget.querySelector('.ds-state-switch')?.offsetWidth === 0
    )
      return
    const t = e.changedTouches[0],
      dx = t.clientX - pos[0],
      dy = t.clientY - pos[1]
    if (Math.abs(dx) > 55 && Math.abs(dx) > 1.7 * Math.abs(dy)) switchSide(dx < 0 ? 1 : 0)
  }
  return (
    <div
      className="ds-pair-container"
      onTouchStart={(e) => {
        const p = e.touches[0]
        start.current =
          e.touches.length === 1 && !e.target.closest('button,select,input,textarea,[role=slider]')
            ? [p.clientX, p.clientY]
            : null
      }}
      onTouchEnd={swipe}
      onTouchCancel={() => {
        start.current = null
      }}
    >
      <Segments
        labels={['方案 A', '方案 B']}
        value={side}
        choose={switchSide}
        className="ds-state-switch"
        aria="小屏查看方案"
      />
      <div className="ds-pair">
        {[0, 1].map((variant) => (
          <section
            key={variant}
            className={'ds-pair-item ' + (side !== variant ? 'ds-hidden-side' : '')}
            aria-label={'方案 ' + (variant ? 'B' : 'A')}
          >
            <div className="ds-cap">
              <b>{variant ? 'B' : 'A'}</b>
              <span>方案 {variant ? 'B' : 'A'}</span>
            </div>
            <div className={'ds-panel-sim' + (marks ? ' ds-callouts' : '')}>
              <Suspense
                fallback={
                  <div role="status" className="ds-placeholder">
                    载入案例…
                  </div>
                }
              >
                {React.createElement(active, { key: unit.id + '-' + stress, id: unit.id, variant, stress })}
              </Suspense>
            </div>
            {marks && <p className="ds-annotation">{unit.findings[variant]}</p>}
          </section>
        ))}
      </div>
    </div>
  )
}
export default function Compare({ unit, stress, change, marks = false, analyze }) {
  const [full, set] = useState(false)
  const [side, switchSide] = useState(0)
  const [version, reset] = useState(0)
  const body = (expanded) => (
    <>
      <div className="ds-between ds-canvas-top">
        <div className="ds-model-title">
          <span>{unit.page}</span>
          <span className="ds-mock-label">教学模拟</span>
        </div>
        <div className="ds-canvas-opts">
          <Segments
            labels={['常规', '边界情境']}
            aria="切换测试情境"
            value={stress ? 1 : 0}
            choose={(v) => change(!!v)}
          />
          {!expanded && (
            <IconButton label="放大对照" onClick={() => set(true)}>
              <Expand size={17} />
            </IconButton>
          )}
          {expanded && (
            <IconButton label="重置案例操作" onClick={() => reset((v) => v + 1)}>
              <RotateCcw size={16} />
            </IconButton>
          )}
        </div>
      </div>
      {stress && (
        <div className="ds-stress">
          <FlaskConical size={17} />
          <p>{unit.counter}</p>
        </div>
      )}
      <Pair key={version} unit={unit} stress={stress} side={side} switchSide={switchSide} marks={marks} />
      <div className="ds-canvas-foot">
        <span>
          业务数据为虚构<span className="ds-swipe-hint"> · 左右滑动切换方案</span>
        </span>
        <div className="ds-actions">
          {analyze && (
            <button className="ds-quiet" aria-pressed={marks} onClick={analyze}>
              <ScanEye size={15} />
              {marks ? '隐藏批注' : '显示批注'}
            </button>
          )}
          {!expanded && (
            <button
              className="ds-reset"
              title="恢复两版场景的初始状态"
              onClick={() => {
                reset((v) => v + 1)
                switchSide(0)
                change(false)
              }}
            >
              <RotateCcw size={14} />
              重置
            </button>
          )}
        </div>
      </div>
    </>
  )
  return (
    <>
      <div className="ds-canvas">{body(false)}</div>
      {full && (
        <Dialog title="放大对照" mode="wide" close={() => set(false)}>
          <p className="ds-wide-goal">{unit.question}</p>
          <div className="ds-canvas">{body(true)}</div>
          <p className="ds-muted">放大视图可独立试用。关闭后回到课内操作状态。</p>
        </Dialog>
      )}
    </>
  )
}

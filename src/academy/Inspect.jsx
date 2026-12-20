import React, { useRef, useState } from 'react'
import { Ruler, Pipette, Plus, RotateCcw, Crosshair } from 'lucide-react'
import { Segments, External, Copy, Dialog } from './UIKit'
import { contrast, hex } from './colorMath'
import './inspect.css'

const labels = ['A', 'B']
const direction = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }
const decimal = (n) => Number(n.toFixed(2))
const clamp = (value, max) => Math.max(0, Math.min(max - 1, Math.floor(value)))
const coordinate = (p) => '(' + p.x + ', ' + p.y + ')'
const color = (p) => (!p ? '未取点' : p.alpha !== 255 ? '半透明' : hex(p.rgb))
function Probe({ src, name, save, caption }) {
  const [points, set] = useState([null, null]),
    [active, choose] = useState(0)
  const [size, measure] = useState(null)
  const [width, change] = useState('')
  const [mode, select] = useState(0)
  const [failure, alert] = useState('')
  const image = useRef(null)
  const tile = useRef(null)
  function sample(a, b, advance = false, index = active) {
    const node = image.current
    if (!node?.naturalWidth) return
    const x = clamp(a, node.naturalWidth),
      y = clamp(b, node.naturalHeight)
    try {
      // Decode and sample in the current document only. A tiny source rectangle
      // avoids allocating a full-resolution copy of a tall screenshot.
      const cvs = tile.current || (tile.current = document.createElement('canvas'))
      cvs.width = cvs.height = 15
      const ctx = cvs.getContext('2d', { colorSpace: 'srgb', willReadFrequently: true })
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(node, x - 7, y - 7, 15, 15, 0, 0, 15, 15)
      const [r, g, blue, alpha] = ctx.getImageData(7, 7, 1, 1).data
      const point = { x, y, rgb: [r, g, blue], alpha, focus: cvs.toDataURL() }
      set((list) => list.map((v, i) => (i === index ? point : v)))
      alert('')
      if (advance && active === 0 && !points[1]) choose(1)
    } catch {
      alert('浏览器没有提供像素数据。请尝试使用本机导出的 PNG。')
    }
  }
  function place(e) {
    const box = image.current.getBoundingClientRect()
    const x = e.detail ? (e.clientX - box.left) / box.width : 0.5,
      y = e.detail ? (e.clientY - box.top) / box.height : 0.5
    sample(x * size.w, y * size.h, true)
  }
  function refocus(e, i) {
    choose(i)
    const tile = e.target.closest('.ip-loupe'),
      p = points[i]
    if (!p || !tile || !e.detail) return
    const rect = tile.getBoundingClientRect()
    const x = clamp(((e.clientX - rect.left) * 15) / rect.width, 15) - 7
    const y = clamp(((e.clientY - rect.top) * 15) / rect.height, 15) - 7
    sample(p.x + x, p.y + y, false, i)
  }
  function move(e) {
    const dir = direction[e.key]
    if (!dir || !size) return
    e.preventDefault()
    const current = points[active] || { x: size.w / 2, y: size.h / 2 }
    const bump = e.shiftKey ? 10 : 1
    sample(current.x + dir[0] * bump, current.y + dir[1] * bump)
  }
  const [a, b] = points
  const dx = a && b ? Math.abs(b.x - a.x) : 0,
    dy = a && b ? Math.abs(b.y - a.y) : 0
  const validWidth = !!width && Number.isFinite(Number(width)) && Number(width) > 0 && Number(width) <= 50000
  const factor = validWidth && size ? Number(width) / size.w : null
  const ratio = a?.alpha === 255 && b?.alpha === 255 ? contrast(a.rgb, b.rgb) : null
  const invalid = mode === 0 ? !!width && !validWidth : !ratio
  const statement =
    a && b && !invalid
      ? name +
        '（' +
        size.w +
        ' × ' +
        size.h +
        ' 图像像素）人工取点 A' +
        coordinate(a) +
        '、B' +
        coordinate(b) +
        '。' +
        (mode
          ? '取样色 ' +
            color(a) +
            ' 与 ' +
            color(b) +
            ' 的对比度约为 ' +
            ratio.toFixed(2) +
            '∶1。需回查实际样式、背景与文字大小，截图取样不能证明符合 WCAG。'
          : '两点在水平方向相差 ' +
            dx +
            '、垂直方向相差 ' +
            dy +
            ' 个图像像素。' +
            (factor
              ? '按完整视口宽度 ' +
                width +
                ' CSS px 等比估算，分别约为 ' +
                decimal(dx * factor) +
                ' 和 ' +
                decimal(dy * factor) +
                ' CSS px。请用实际布局复核。'
              : '尚未按视口宽度校准。'))
      : ''
  return (
    <>
      <div className="ip-layout">
        <div>
          <div className="ds-between ip-info">
            <span>
              {name}　{size ? size.w + ' × ' + size.h + ' px' : '读取中…'}
            </span>
            <button
              type="button"
              className="ds-quiet"
              onClick={() => {
                set([null, null])
                choose(0)
                alert('')
              }}
            >
              <RotateCcw size={15} />
              重新取点
            </button>
          </div>
          <div className="ip-board">
            <button
              type="button"
              className="ip-photo"
              aria-label={'在截图上选择点 ' + labels[active] + '，方向键微调'}
              disabled={!size}
              onClick={place}
              onKeyDown={move}
            >
              <img
                ref={image}
                onLoad={(e) => measure({ w: e.target.naturalWidth, h: e.target.naturalHeight })}
                src={src}
                alt={name}
                draggable={false}
              />
              {size &&
                points.map(
                  (p, i) =>
                    p && (
                      <span
                        key={i}
                        aria-hidden="true"
                        className={'ip-marker ip-' + i}
                        style={{
                          left: (100 * (p.x + 0.5)) / size.w + '%',
                          top: (100 * (p.y + 0.5)) / size.h + '%',
                        }}
                      >
                        <Crosshair size={20} />
                        <b>{labels[i]}</b>
                      </span>
                    )
                )}
            </button>
          </div>
          <p className="ip-hint">
            在图上依次选择 A、B。点色样名称可重选该点，点放大的色样图可直接微调。聚焦截图后用方向键调整，按住
            Shift 每次移动 10 个图像像素。
          </p>
        </div>
        <section className="ip-controls">
          <Segments value={mode} choose={select} labels={['两点距离', '颜色对比']} aria="取样工具" />
          <div className="ip-points">
            {points.map((p, i) => (
              <button
                className="ip-result"
                key={i}
                type="button"
                title={'选择取样点 ' + labels[i]}
                aria-pressed={active === i}
                onClick={(e) => refocus(e, i)}
              >
                <span className="ip-loupe">{p ? <img src={p.focus} alt="" /> : <Crosshair size={20} />}</span>
                <span>
                  <b>
                    {labels[i]}　{p ? coordinate(p) : '待选择'}
                  </b>
                  <span className="ip-hex">
                    {p && <i style={{ background: color(p) }} />}
                    {color(p)}
                  </span>
                </span>
              </button>
            ))}
          </div>
          {failure && (
            <p role="alert" className="ds-error">
              {failure}
            </p>
          )}
          <div className="ip-readout" role="status">
            {!(a && b) ? (
              '请在截图上选择点 ' + labels[active]
            ) : mode === 1 ? (
              ratio ? (
                <>
                  <Pipette size={18} />
                  对比度约 <strong>{ratio.toFixed(2)}∶1</strong>
                </>
              ) : (
                '至少一点含有透明通道，需先确认合成背景。'
              )
            ) : (
              <>
                <Ruler size={18} />
                <span>
                  水平 <strong>{dx}</strong> px
                </span>
                <span>
                  垂直 <strong>{dy}</strong> px
                </span>
              </>
            )}
          </div>
          {mode === 0 ? (
            <>
              <label className="ip-calibrate">
                截图时的完整视口宽度（可选，CSS px）
                <input
                  type="number"
                  min="1"
                  max="50000"
                  className="ds-input"
                  step="any"
                  inputMode="decimal"
                  value={width}
                  onChange={(e) => change(e.target.value)}
                  placeholder="未知时请留空"
                />
              </label>
              {invalid ? (
                <p className="ds-error">请填写大于 0 且不超过 50000 的宽度，或清空输入框。</p>
              ) : (
                factor &&
                a &&
                b && (
                  <p className="ip-css">
                    估算水平 {decimal(dx * factor)}、垂直 {decimal(dy * factor)} CSS px
                  </p>
                )
              )}
              <p className="ip-hint">
                坐标从左上角的像素 (0, 0)
                起算。按两点横纵坐标差分别测量。只有图像包含完整视口宽度、等比缩放且已知宽度时才做换算。取两个相同方向的边界，注意像素中心和边沿的差异。
              </p>
            </>
          ) : (
            <>
              <p className="ip-hint">
                在文字笔画中心与背景各取一处实色。按 sRGB
                相对亮度计算，显示值保留两位小数。抗锯齿、压缩和色彩转换会影响采样。
              </p>
              <p className="ip-hint">
                WCAG 2.2 的 1.4.3 对普通文本要求至少 4.5∶1，大号文本至少
                3∶1，另有例外。请以实际渲染颜色与字号核实，不能靠四舍五入过线。
              </p>
              <External href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html">
                核对正式定义与例外
              </External>
            </>
          )}
          {statement && <p className="ip-log">{statement}</p>}
          <div className="ds-actions">
            <button
              type="button"
              className="ds-btn primary"
              disabled={!statement}
              onClick={() => save(statement)}
            >
              <Plus size={16} />
              写入{caption}
            </button>
            <Copy value={statement} label="复制测量记录" />
          </div>
        </section>
      </div>
    </>
  )
}

export default function Inspect({ src, after, preferAfter, onInsert, close, caption }) {
  const [version, set] = useState(preferAfter ? 1 : 0)
  const source = version ? after : src
  return (
    <Dialog className="ip-dialog" mode="wide" title="截图取样" close={close}>
      {after && (
        <Segments labels={['原图', '修改后的截图']} value={version} choose={set} aria="选择取样版本" />
      )}
      <Probe
        key={version}
        name={version ? '修改后截图' : '原始截图'}
        src={source}
        caption={caption}
        save={(v) => {
          onInsert(v)
          close()
        }}
      />
    </Dialog>
  )
}

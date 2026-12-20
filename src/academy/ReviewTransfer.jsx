import React, { useState, useRef } from 'react'
import { Download, FileUp, LockKeyhole } from 'lucide-react'
import { Dialog } from './UIKit'
import { saveReview, trialCount } from './reviewArchive'

function Summary({ project, after, size }) {
  const clicks = trialCount(project.clickTest)
  return (
    <section className="rv-transfer-summary">
      <h3>{project.title.trim() || '未命名页面'}</h3>
      <p>
        {project.example ? '教学模拟 · ' : ''}
        {after ? '原图与改稿' : '原图'} · {project.issues.length} 个问题 ·{' '}
        {Math.max(1, Math.ceil(size / 1024)).toLocaleString('zh-CN')} KB
      </p>
      <p>
        {project.issues.filter((i) => i.pin).length} 处标注 · 已复核{' '}
        {project.issues.filter((i) => i.checked).length} 项 · 首点记录 {clicks} 次
      </p>
    </section>
  )
}

export function SaveProject({ project, image, after, notify, busy }) {
  const [opened, show] = useState(false)
  const [error, warn] = useState('')
  const [file, set] = useState(null)
  const close = () => {
    show(false)
    set(null)
    warn('')
  }
  function prepare() {
    try {
      set(saveReview(project, image, after))
    } catch (e) {
      warn(e.message)
    }
    show(true)
  }
  function download() {
    const url = URL.createObjectURL(file)
    const a = document.createElement('a')
    a.download = '评审备份-' + new Date().toISOString().slice(0, 10) + '.dsreview'
    a.href = url
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
    close()
    notify('已发起评审备份下载，请妥善保管。')
  }
  return (
    <>
      <button type="button" className="rv-link" disabled={busy || !image} onClick={prepare}>
        <Download size={16} />
        备份项目
      </button>
      {opened && (
        <Dialog mode="modal" title="备份当前评审" close={close} className="rv-transfer">
          {error && (
            <p role="alert" className="rv-error">
              {error}
            </p>
          )}
          {file && (
            <>
              <Summary project={project} after={after} size={file.size} />
              <p>在另一台设备打开「项目评审」，点「导入评审备份」选择这个 .dsreview 文件，就能接着工作。</p>
              <p className="rv-transfer-disclosure">
                <LockKeyhole size={17} />
                文件未加密，含本项目的图片、全部文字和首点记录。只在可信设备间传递。交给 Codex
                时请另行导出已脱敏的文字需求。
              </p>
            </>
          )}
          <div className="rv-end">
            <button className="rv-link" type="button" onClick={close}>
              取消
            </button>
            {file && (
              <button type="button" className="btn primary" onClick={download}>
                <Download size={17} />
                下载备份
              </button>
            )}
          </div>
        </Dialog>
      )}
    </>
  )
}

export function LoadProject({ busy, start, close, incoming, read, restore }) {
  const ref = useRef(null)
  return (
    <>
      <button className="rv-link" type="button" disabled={busy} onClick={start}>
        <FileUp size={17} />
        导入评审备份
      </button>
      {incoming && (
        <Dialog mode="modal" title="导入评审备份" close={close} className="rv-transfer">
          <p>请选择自己保存的 .dsreview 文件。学习进度的 JSON 文件请到「我的学习」导入。</p>
          <input
            hidden
            type="file"
            ref={ref}
            aria-label="评审备份文件"
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (file) read(file)
            }}
          />
          {incoming.reading && <p role="status">正在本地检查文件和图片…</p>}
          {incoming.error && (
            <p role="alert" className="rv-error">
              {incoming.error}
            </p>
          )}
          {incoming.project && (
            <div aria-live="polite">
              <Summary project={incoming.project} after={incoming.revision} size={incoming.size} />
              <p>将新建一份独立评审。同名项目会保留，两个项目之间不会自动同步。</p>
            </div>
          )}
          <div className="rv-end">
            <button className="rv-link" disabled={busy} type="button" onClick={close}>
              取消
            </button>
            <button
              className={'btn ' + (incoming.project ? 'outline' : 'primary')}
              type="button"
              disabled={busy || incoming.reading}
              onClick={() => ref.current.click()}
            >
              {incoming.project ? '重新选择' : '选择备份文件'}
            </button>
            {incoming.project && (
              <button className="btn primary" disabled={busy} type="button" onClick={() => restore(incoming)}>
                导入为新项目
              </button>
            )}
          </div>
        </Dialog>
      )}
    </>
  )
}

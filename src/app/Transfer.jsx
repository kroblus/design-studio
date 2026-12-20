import React, { useState, useRef } from 'react'
import { LaptopMinimal, Files, FolderOpen } from 'lucide-react'
import { backup, parseTransfer, combine } from './courseRecords'
export default function Transfer({ db, update }) {
  const input = useRef(null)
  const [incoming, set] = useState(null),
    [status, report] = useState('')
  function download() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([backup(db)], { type: 'application/json' }))
    a.download = '设计力研习室-课程记录.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
    report('请将下载的文件传到另一台设备，再在「我的学习」中选择导入。')
  }
  async function pick(e) {
    const file = e.target.files[0]
    if (!file) return
    e.target.value = ''
    set(null)
    try {
      if (file.size > 12 * 1024 * 1024) throw Error()
      set(parseTransfer(await file.text()))
      report('')
    } catch {
      report('无法读取这份记录。请选择本应用导出的课程记录 JSON 文件。')
    }
  }
  return (
    <details className="transfer">
      <summary>
        <LaptopMinimal size={19} />
        在另一台设备上继续学习
      </summary>
      <p>手动传递课程进度、收藏和表达笔记。文件只保存在本地，不包含项目评审、截图、实验参数和独立练习。</p>
      <div className="row wrapline">
        <button className="btn outline" onClick={download}>
          <Files size={17} />
          导出课程记录
        </button>
        <button className="btn outline" onClick={() => input.current.click()}>
          <FolderOpen size={17} />
          导入课程记录
        </button>
        <input
          hidden
          ref={input}
          type="file"
          accept=".json,application/json"
          onChange={pick}
          aria-label="课程记录文件"
        />
      </div>
      {incoming && (
        <div className="transfer-check">
          <p>
            即将合并 {incoming.completed.length} 节已完成课程、{incoming.stars.length} 条收藏和{' '}
            {Object.values(incoming.notes).filter((n) => n.trim()).length}{' '}
            条笔记。同一课的不同笔记会一起保留。两边都做过的选择以本机为准。
          </p>
          <div className="row wrapline">
            <button
              className="btn primary"
              onClick={() => {
                update(combine(db, incoming))
                set(null)
                report('已合并到当前设备。')
              }}
            >
              确认合并
            </button>
            <button className="btn outline" onClick={() => set(null)}>
              取消
            </button>
          </div>
        </div>
      )}
      <p role="status">{status}</p>
    </details>
  )
}

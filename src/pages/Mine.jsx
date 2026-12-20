import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { lessons } from '../content'

import { nextLesson } from '../app/learning'
import { BookOpen, FlaskConical, FolderOpen, NotebookPen } from 'lucide-react'
import { LessonLink } from './Chapter'
import Transfer from '../app/Transfer'
export default function Mine({ db, update }) {
  const [tab, choose] = useState(0)
  const next = nextLesson(db)
  const entries = [
    Array.from(new Set([db.last, ...Object.keys(db.choices).map(Number), ...db.completed])).filter(
      (n) => lessons[n]
    ),
    db.stars,
    Object.keys(db.notes)
      .filter((k) => db.notes[k]?.trim())
      .map(Number),
    Object.keys(db.practice),
  ][tab]
  return (
    <div className="wrap slim subpage">
      <Link className="ds-link" to="/mine">
        返回新版学习档案
      </Link>
      <h1>原版学习记录</h1>
      <Link className="ds-link" to="/chapter/0">
        浏览原版练习
      </Link>
      <p className="subline">
        已完成 {db.completed.length} / 18 课。进度、收藏与练习仅保存在当前浏览器，清除网站数据会一并移除。
      </p>
      <Link className="next-banner" to={next === undefined ? '/practice' : '/lesson/' + next}>
        <BookOpen size={25} />
        <div>
          <p>{next === undefined ? '全部课程已学完' : db.last != null ? '继续学习' : '从这里开始'}</p>
          <h3>{next === undefined ? '开始诊断练习' : lessons[next].title}</h3>
        </div>
      </Link>
      <div className="filters">
        {['学习记录', '我的收藏', '表达笔记', '诊断练习'].map((s, i) => (
          <button key={i} aria-pressed={i === tab} onClick={() => choose(i)}>
            {s}
          </button>
        ))}
      </div>
      <div className="link-list">
        {entries.length ? (
          entries.map((k) =>
            tab === 3 ? (
              <Link className="lesson-link" key={k} to={'/practice/' + k}>
                <div>
                  <b>
                    {db.practice[k].title}　·　{db.practice[k].done ? '已完成' : '练习中'}
                  </b>
                  <p>{db.practice[k].text}</p>
                </div>
              </Link>
            ) : (
              <LessonLink
                l={lessons[k]}
                db={db}
                key={k}
                onClick={() => {
                  if (tab === 2 && db.choices[k] != null) update({ step: { ...db.step, [k]: 2 } })
                }}
              >
                {tab === 2 ? db.notes[k] : null}
              </LessonLink>
            )
          )
        ) : (
          <div className="empty">
            {
              [
                '开始一节课，就能从这里接着学。',
                '点一下课程标题旁的书签，就能回来复习。',
                '在课程最后写下你的改进需求，草稿会出现在这里。',
                '练习后可以回来重新推敲你的判断。',
              ][tab]
            }{' '}
            <Link className="textbtn" to={tab === 3 ? '/practice/quick' : '/home'}>
              去看看
            </Link>
          </div>
        )}
      </div>
      <Transfer db={db} update={update} />
      <div className="row wrapline mine-nav">
        <Link className="textbtn" to={db.lab != null ? '/lab/' + db.lab : '/lab'}>
          <FlaskConical size={17} />
          {db.lab != null ? '上次的实验' : '设计实验室'}
        </Link>
        <Link className="textbtn" to="/lab/style">
          <NotebookPen size={17} />
          风格笔记
        </Link>
        <Link className="textbtn" to="/review">
          <FolderOpen size={17} />
          项目评审记录
        </Link>
      </div>
    </div>
  )
}

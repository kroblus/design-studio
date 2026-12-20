import React from 'react'
import { Link } from 'react-router-dom'
import { chapters, chapterLessons, pad } from '../content'
import { Cover } from '../Artwork'

import { Bookmark, CircleCheck, FlaskConical } from 'lucide-react'

export function LessonLink({ l, db, href, children, onClick }) {
  return (
    <Link className="lesson-link" onClick={onClick} to={href || '/lesson/' + l.id}>
      <span className="number">
        {db.completed.includes(l.id) ? <CircleCheck color="#24755f" /> : pad((l.id % 3) + 1)}
      </span>
      <div>
        <h3>{l.title}</h3>
        <p>{children || l.scene + ' · 约 ' + l.min + ' 分钟'}</p>
      </div>
      {db.stars.includes(l.id) && <Bookmark size={17} fill="currentColor" />}
    </Link>
  )
}
export default function Chapter({ param, db }) {
  const n = +param
  return (
    <div className="wrap subpage slim">
      <Link className="back" to="/home">
        学习路径
      </Link>
      <div className="chapter-detail">
        <Cover n={n} />
        <div>
          <div className="kicker">第 {pad(n + 1)} 章</div>
          <h1>{chapters[n][0]}</h1>
          <p>{chapters[n][1]}</p>
        </div>
      </div>
      <h2>本章课程</h2>
      <div className="link-list">
        {chapterLessons(n).map((l) => (
          <LessonLink key={l.id} l={l} db={db}>
            {l.scene} · <span style={{ whiteSpace: 'nowrap' }}>约 {l.min} 分钟</span>
          </LessonLink>
        ))}
      </div>
      <div className="row spread wrapline">
        <Link className="textbtn" to={n === 5 ? '/lab/style' : '/lab/' + n * 3}>
          <FlaskConical size={18} />
          本章实验
        </Link>
        <Link className="textbtn" to={n === 5 ? '/practice' : '/chapter/' + (n + 1)}>
          {n === 5 ? '诊断练习' : '下一章'}
        </Link>
      </div>
    </div>
  )
}

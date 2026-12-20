import '../measure.css'
import React, { useState, lazy } from 'react'
import { Link } from 'react-router-dom'
import { lessons, chapters } from '../content'
import { lessonUrl, oldToNew } from '../academy/data'

const Style = lazy(() => import('../Style'))
const Measure = lazy(() => import('../Measure'))
const Tinker = lazy(() => import('../Scenes').then(({ Tinker }) => ({ default: Tinker })))
export default function Lab({ param, notify, db, update }) {
  const l = lessons[param]
  if (param === 'measure')
    return (
      <div className="wrap subpage slim">
        <Link className="back" to="/lab">
          设计实验室
        </Link>
        <h1>从直觉到实测</h1>
        <p className="subline">
          价格排成一列，会让你选得更快吗？用两轮小任务，看看你的判断和实际表现是否一致。
        </p>
        <Measure db={db} update={update} />
      </div>
    )
  if (param === 'style')
    return (
      <div className="wrap subpage">
        <Link className="back" to="/lab">
          设计实验室
        </Link>
        <h1>风格与情感</h1>
        <Link className="ds-link" to="/lab/mood">
          换到养老机构详情，比较七种表达
        </Link>
        <p className="subline">同一个界面，换一种气质。试着说出你看到的变化。</p>
        <Style notify={notify} />
      </div>
    )
  if (l)
    return (
      <div className="wrap subpage slim">
        <Link className="back" to="/lab">
          设计实验室
        </Link>
        <h1>{l.cn}</h1>
        <p className="subline">{l.definition}</p>
        <Tinker lesson={l} db={db} update={update} />
        <div className="row spread lab-foot wrapline">
          <Link className="textbtn" to={lessonUrl(oldToNew[l.id])}>
            研读关联课程
          </Link>
          <Link className="btn" to={'/lab/' + (l.id === 17 ? 'style' : l.id + 1)}>
            下一个实验
          </Link>
        </div>
      </div>
    )
  return null
}

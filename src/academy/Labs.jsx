import React, { lazy, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import {
  ChevronRight,
  Clock4,
  ArrowRight,
  Palette,
  SwatchBook,
  Search,
  Boxes,
  SquareTerminal,
} from 'lucide-react'
import { lessons } from '../content'
import { modules, units, unitById, moduleId, products, oldToNew, matches, lessonUrl, pad } from './data'
import { Intro, Segments } from './UIKit'
import { useStudy } from './state'
import './labs.css'
const Classic = lazy(() => import('../pages/Lab'))
const ListLab = lazy(() => import('./labs/ListLab'))
const MoodLab = lazy(() => import('./labs/MoodLab'))
const Systems = lazy(() => import('./labs/Systems'))
const Audit = lazy(() => import('./labs/Audit'))
const routes = { mood: MoodLab, list: ListLab, research: Systems, audit: Audit }
const samples = [
  [
    'mood',
    Palette,
    '七种气质，一份详情',
    '逐个替换间距、字形、配色、图像与语气，看哪一处真正改变了你的感受。',
  ],
  ['audit', SquareTerminal, '评审 AI 生成的界面', '结合组件代码，排查容易在生成式开发中漏掉的 12 类问题。'],
  ['research', Boxes, '设计体系研究', '从 10 个成熟体系的具体规则出发，推敲哪些做法适合自己的项目。'],
  ['measure', Clock4, '从直觉到实测', '亲自做两轮比价，比较首次选择、误选次数和任务用时。'],
  ['style', SwatchBook, '拆解 18 种主观感受', '从“做得高级些”出发，找出多种可能原因，练习表达。'],
]
function Directory() {
  const [params, set] = useSearchParams()
  const [query, search] = useState('')
  const [filter, choose] = useState(-1)
  const [tab, pick] = useState(params.get('tab') === 'course' ? 1 : 0)
  const { study } = useStudy()
  const match = (u) => matches(u, query.trim()) && (filter === -1 || moduleId(u.id) === filter)
  const materials = tab
    ? units
        .filter(match)
        .map((u) => [
          u.id,
          u.title,
          products[u.product][0] + ' · ' + u.page,
          u.question,
          lessonUrl(u.id, 'look'),
        ])
    : lessons
        .filter(
          (l) =>
            match(unitById(oldToNew[l.id])) ||
            (filter === -1 && (l.scene + l.cn + l.title + l.question).includes(query.trim()))
        )
        .map((l) => [l.id + 1, l.cn, l.scene, l.question, '/lab/' + l.id])
  return (
    <div className="ds-page lb-page">
      <Intro title="设计实验室">
        先确定任务，固定业务数据。只改变一个变量，观察差异，再换成极端数据检查代价。
      </Intro>
      <div className="lb-feature">
        <Link to="/lab/list" className="lb-focus">
          <h2>机构列表设计推演</h2>
          <p>家属比预算、长辈找服务、顾问查床位。把同一批机构交给三类人使用，如何调整信息的顺序和密度？</p>
          <div className="lb-sample" aria-hidden="true">
            <img src="./media/court.jpg" alt="" />
            <div>
              <b>松柏颐养中心</b>
              <span>医养结合　·　距您 3.2 km</span>
              <strong>
                ¥ 3,500 <small>/ 月起</small>
              </strong>
            </div>
          </div>
          <span className="ds-link">
            调整字段与布局 <ArrowRight size={16} />
          </span>
        </Link>
        <div>
          {samples.map(([slug, Icon, title, desc]) => (
            <Link key={slug} className="lb-feature-entry" to={'/lab/' + slug}>
              <Icon size={19} />
              <div>
                <b>{title}</b>
                <p>{desc}</p>
              </div>
              <ChevronRight size={16} />
            </Link>
          ))}
        </div>
      </div>
      <section className="lb-library">
        <div className="ds-between">
          <h2>按知识点实验</h2>
          <Segments
            aria="实验类型"
            value={tab}
            choose={(i) => {
              pick(i)
              choose(-1)
              search('')
            }}
            labels={['参数实验 · 18', '课内对照 · 60']}
          />
        </div>
        <div className="ds-index-filter">
          <label className="ds-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="搜索实验、产品或知识点"
              aria-label="搜索实验"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          {tab === 1 && (
            <select
              className="ds-select"
              aria-label="筛选课程模块"
              value={filter}
              onChange={(e) => choose(+e.target.value)}
            >
              <option value="-1">全部模块</option>
              {modules.map(([title], i) => (
                <option key={title} value={i}>
                  {pad(i + 1)}　{title}
                </option>
              ))}
            </select>
          )}
        </div>
        <div className="lb-grid">
          {materials.map(([id, title, desc, question, url]) => (
            <Link to={url} className="lb-row" key={url}>
              <span className="ds-num">{pad(id)}</span>
              <div>
                <b>{title}</b>
                <span>{desc}</span>
                <p>{question}</p>
              </div>
              <ChevronRight size={17} />
            </Link>
          ))}
        </div>
        {!materials.length && (
          <p className="ds-empty">
            没有找到匹配的实验。
            <button
              className="ds-link"
              onClick={() => {
                search('')
                choose(-1)
              }}
            >
              重置筛选
            </button>
          </p>
        )}
      </section>
    </div>
  )
}
export default function Labs(props) {
  const { param } = props
  if (!param) return <Directory />
  if (Object.hasOwn(routes, param)) return React.createElement(routes[param])
  if ((/^(0|[1-9]\d*)$/.test(param) && lessons[param]) || ['measure', 'style'].includes(param))
    return <Classic {...props} />
  return <Navigate replace to="/lab" />
}

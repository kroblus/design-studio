import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Search,
  BookOpen,
  ListTree,
  Languages,
  Bookmark,
  Highlighter,
  ClipboardList,
  FileSearch,
  FlaskConical,
} from 'lucide-react'
import {
  terms,
  modules,
  unitById,
  moduleId,
  units,
  matches,
  normalize,
  topicFor,
  topics,
  products,
  lessonUrl,
  getTerm,
} from './data'
import { useStudy, useRecord } from './state'
import { Dialog, Save, Segments, UnitLink, TermButton, TermFull, Intro, FieldFor, Copy } from './UIKit'
import { briefs, projects } from './cases'
import { tracks } from './tracks'
import { termMatch } from './data'
import audits from './labs/audits'
import systems from './labs/studies'

const resources = [
  ['/lab/list', '机构列表设计推演', '养老报价 信息密度 适老化 机构推荐 列表布局 床位 比价'],
  ['/lab/mood', '七种气质，一份详情', '视觉风格 语气 信任感 温暖感 品牌表达 人情味'],
  ['/lab/style', '拆解 18 种主观感受', '高级感 精致感 清爽感 专业感 活力 克制 情感化设计'],
  ['/lab/measure', '两轮比价实测', '首次选择 误选 任务用时 比价'],
  ['/review', '项目评审 · 导入截图后做首点测试', '首次点击正确率 截图取样 点击位置 改稿对照'],
  ['/lab/audit', '评审 AI 生成的界面', 'Codex AI改稿 代码评审 AI生成 工程验收'],
  ['/lab/research', '设计体系研究', '平台规范 设计系统 官方 约束 指南'],
  ...systems.map((s, i) => [
    '/lab/research?item=' + (i + 1),
    s.name + ' · ' + s.label,
    s.title + ' ' + s.source,
  ]),
  ...audits.map((s, i) => ['/lab/audit?item=' + (i + 1), 'AI 改稿 · ' + s.label, s.topic + ' ' + s.page]),
]
const MoreExamples = React.lazy(() => import('./MoreExamples'))

function SearchBox({ value, set, auto = false, id = 'ds-query', hint = '搜索术语、课程或描述你的感受' }) {
  return (
    <label className="ds-search">
      <Search size={18} />
      <input
        id={id}
        type="search"
        aria-label={hint}
        placeholder={hint}
        value={value}
        onChange={(e) => set(e.target.value)}
        autoFocus={auto}
      />
    </label>
  )
}
function TopicSelect({ set }) {
  return (
    <div className="ds-tags" aria-label="从主观感受开始">
      {topics.map(([name]) => (
        <button type="button" key={name} onClick={() => set(name)}>
          {name}
        </button>
      ))}
    </div>
  )
}
export function ConceptResults({ value, set, close, mini = false }) {
  const search = normalize(value)
  const { study } = useStudy()
  const [filter, select] = useState(-1)
  const [starred, save] = useState(false)
  const match = topicFor(value)
  const filtered = terms.filter(
    (t) =>
      (filter === -1 || moduleId(t.uid) === filter) &&
      (!starred || study.words[t.cn]?.mark) &&
      (!search ||
        termMatch(t, search) ||
        [unitById(t.uid).page, unitById(t.uid).title].some((h) => normalize(h).includes(search)) ||
        match?.[2].some(([i]) => i === t.uid))
  )
  const items = filtered.sort((a, b) => score(b) - score(a))
  function score(t) {
    return t.cn === value ? 3 : normalize(t.cn + t.en).includes(search) ? 2 : 1
  }
  const tools = search
    ? resources.filter(([path, name, tags]) => normalize(name + ' ' + tags).includes(search)).slice(0, 3)
    : []
  const courses = units.filter((u) => matches(u, value))
  const trail = tracks.filter((t) => normalize(t.title + t.short + t.brief + t.output).includes(search))
  const cases = [...briefs, ...projects].filter((c) =>
    normalize(c.title + ('role' in c ? c.role : c.task)).includes(search)
  )
  return (
    <>
      {(!search || !mini) && <TopicSelect set={set} />}
      {match && (
        <section className="ds-topic">
          <h3>“{match[0]}”可能有多种原因</h3>
          <p>以下线索按关键词匹配。先找一个能在画面中指认的事实，再决定去哪节课验证。</p>
          {match[2].map(([id, q]) => (
            <Link key={id} onClick={close} to={lessonUrl(id)}>
              <span>{q}</span>
              <b>{unitById(id).concepts[0].cn}</b>
            </Link>
          ))}
          <Link onClick={close} to="/lab/style">
            <span>还想比较一种风格在不同情境里的效果？</span>
            <b>风格实验</b>
          </Link>
        </section>
      )}
      {tools.length > 0 && (
        <div className="ds-matches">
          <h3>相关实验与评审</h3>
          {tools.map(([path, title]) => (
            <Link className="ds-unit-link" key={path} to={path} onClick={close}>
              <FlaskConical size={17} />
              {title}
            </Link>
          ))}
        </div>
      )}
      {mini && search && (
        <div className="ds-matches">
          {courses.length > 0 && (
            <>
              <h3>匹配课程</h3>
              {courses.slice(0, 5).map((u) => (
                <UnitLink key={u.id} id={u.id} onClick={close} />
              ))}
            </>
          )}
          {trail.length > 0 && (
            <>
              <h3>项目路线</h3>
              {trail.slice(0, 2).map((t) => (
                <Link className="ds-unit-link" to={'/paths/' + t.id} key={t.id} onClick={close}>
                  <ListTree size={17} />
                  {t.title}
                </Link>
              ))}
            </>
          )}
          {cases.length > 0 && (
            <>
              <h3>案例训练</h3>
              {cases.slice(0, 3).map((c) => (
                <Link className="ds-unit-link" key={c.id} to={'/practice/' + c.id} onClick={close}>
                  <ClipboardList size={17} />
                  {products[c.product][0]} · {c.title}
                </Link>
              ))}
            </>
          )}
        </div>
      )}
      {mini && !search && (
        <>
          <h3>快捷访问</h3>
          <div className="ds-tags">
            {[
              ['/paths', '项目研习路线'],
              ['/concepts', '概念索引'],
              ['/lab/list', '机构列表推演'],
              ['/lab/style', '风格与情感'],
              ['/lab/research', '设计体系研究'],
              ['/practice', '独立诊断'],
              ['/review', '导入截图'],
            ].map(([path, t]) => (
              <Link key={path} to={path} onClick={close}>
                {t}
              </Link>
            ))}
          </div>
        </>
      )}
      <div className="ds-index-filter">
        <h3>
          {mini ? (search ? '相关术语' : '常用术语') : '术语'} <small>{!mini && items.length + ' 个'}</small>
        </h3>
        {!mini && (
          <div className="ds-actions">
            <button
              className={'ds-quiet' + (starred ? ' selected' : '')}
              aria-pressed={starred}
              onClick={() => save(!starred)}
            >
              <Bookmark size={16} />
              {starred ? '已收藏' : '只看收藏'}
            </button>
            <select aria-label="按模块查看" value={filter} onChange={(e) => select(Number(e.target.value))}>
              <option value={-1}>全部模块</option>
              {modules.map(([name], i) => (
                <option value={i} key={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      {items.length ? (
        <div className={'ds-dictionary' + (mini ? ' is-compact' : '')}>
          {(mini
            ? search
              ? items.slice(0, 12)
              : ['视觉权重', '认知负荷', '心智模型', '信息气味', '设计令牌', '视觉层级'].map(getTerm)
            : items
          ).map((t) => (
            <TermButton key={t.cn} name={t.cn} context={mini ? 'search' : undefined} className="ds-word">
              <div>
                <b>{t.cn}</b>
                <small>{t.en}</small>
                {!!study.words[t.cn]?.mark && <Bookmark size={15} fill="currentColor" />}
              </div>
              {!mini && <p>{t.plain}</p>}
              <span>{unitById(t.uid).page}</span>
            </TermButton>
          ))}
        </div>
      ) : (
        <p className="ds-empty">
          {starred
            ? '这个范围里还没有收藏。打开术语，点书签即可收藏。'
            : '未找到对应术语。可以试试“太乱”“心智模型”或产品页面名称。'}
        </p>
      )}
      {mini && (
        <Link
          onClick={close}
          className="ds-link all-terms"
          to={'/concepts' + (value ? '?q=' + encodeURIComponent(value) : '')}
        >
          前往概念索引
        </Link>
      )}
    </>
  )
}
export default function Concepts() {
  const { search } = useLocation()
  const [q, set] = useState(new URLSearchParams(search).get('q') || '')
  useEffect(() => set(new URLSearchParams(search).get('q') || ''), [search])
  return (
    <div className="ds-page ds-lexicon">
      <Intro title="概念索引">
        把直觉翻译成有依据的判断。点开任一术语，读一段真实语气的评审意见，再试着用自己的话重写。
      </Intro>
      <SearchBox value={q} set={set} hint="输入中英文术语、页面，或试试“太乱了”" />
      <ConceptResults value={q} set={set} />
    </div>
  )
}
function TermSheet({ term, onReturn, initial = 0 }) {
  const { open, from, notify } = useStudy()
  const [entry, write] = useRecord('words', term.cn)
  const [tab, choose] = useState(initial)
  const [reverse, way] = useState(0)
  const [exposed, show] = useState(false)
  const { pathname, search } = useLocation()
  const u = unitById(term.uid)
  const go = () => {
    if (pathname === lessonUrl(term.uid))
      requestAnimationFrame(() => document.getElementById('part-look')?.scrollIntoView({ block: 'start' }))
    if (pathname === '/review')
      try {
        sessionStorage.setItem('studio.review.resume', 'terms')
      } catch {}
    if (pathname === '/review' || pathname.startsWith('/practice/'))
      from({ to: pathname + search, name: pathname === '/review' ? '返回项目评审' : '返回这次训练' })
    onReturn()
  }
  const prompt = reverse ? term.plain : term.paragraph
  const field = reverse ? 'express' : 'translate'
  return (
    <>
      <div className="ds-term-top">
        <div>{term.cn}</div>
        <span>{term.en}</span>
      </div>
      <Segments labels={['解释与语境', '表达互译', '笔记']} value={tab} choose={choose} aria="术语学习方式" />
      {tab === 0 ? (
        <div className="ds-term-detail">
          <TermFull term={term} />
          <React.Suspense fallback={<p role="status">正在加载其他产品语境…</p>}>
            <MoreExamples term={term} key={term.cn} />
          </React.Suspense>
          <h4>到页面里辨认</h4>
          <UnitLink id={u.id} part="look" why={u.goal} onClick={go} />
          <div className="ds-tags">
            {[
              ...u.concepts.filter((t) => t.cn !== term.cn),
              ...u.connects.flatMap(([id]) => unitById(id)?.concepts.slice(0, 1) || []),
            ].map((t) => (
              <TermButton name={t.cn} className="" key={t.cn} />
            ))}
          </div>
          <button className="ds-btn primary" onClick={() => choose(1)}>
            <Languages size={18} />
            练习表达
          </button>
        </div>
      ) : tab === 1 ? (
        <div className="ds-term-detail">
          <Segments
            labels={['专业话改写成日常话', '日常话写成评审']}
            value={reverse}
            choose={(v) => {
              way(v)
              show(false)
            }}
            aria="互译方向"
          />
          <p className="ds-prompt">{prompt}</p>
          <FieldFor
            key={field}
            entry={entry}
            write={write}
            name={field}
            title={
              reverse
                ? '请自然地用上「' + term.cn + '」，写一段具体评审'
                : '向产品同事解释这段话，尽量少用术语'
            }
            rows={6}
          />
          <div className="ds-actions">
            <button className="ds-btn primary" onClick={() => show(!exposed)}>
              {exposed ? '收起参考' : '对照参考'}
            </button>
            <Copy value={entry[field]} />
          </div>
          {exposed && (
            <div>
              <h4>参考表达</h4>
              <p>{reverse ? term.paragraph : term.plain}</p>
              <h4>逐项自查</h4>
              {term.unpack.map(([x, y]) => (
                <p key={x}>
                  “{x}”说的是{y}
                </p>
              ))}
              <p className="ds-muted">检查是否保留了上下文、证据和不确定性。这里不对文字自动评分。</p>
            </div>
          )}
        </div>
      ) : (
        <div className="ds-term-detail">
          <FieldFor
            entry={entry}
            write={write}
            name="note"
            title="我的理解"
            help="试写一个自己项目中的例子。笔记会保存在当前浏览器。"
            rows={9}
          />
          <Copy value={entry.note} />
          <UnitLink id={term.uid} onClick={go} />
        </div>
      )}
    </>
  )
}
function ReaderPreferences() {
  const { settings, setStudy } = useStudy()
  const put = (p) => setStudy((v) => ({ ...v, settings: { ...v.settings, ...p } }))
  return (
    <div className="ds-prose ds-settings">
      <h3>正文大小</h3>
      <Segments
        labels={['100%', '112%', '125%']}
        value={[100, 112, 125].indexOf(settings.scale)}
        aria="正文大小"
        choose={(v) => put({ scale: [100, 112, 125][v] })}
      />
      <h3>内容间距</h3>
      <Segments
        labels={['紧凑', '标准', '舒适']}
        value={['compact', 'standard', 'relaxed'].indexOf(settings.density)}
        aria="内容间距"
        choose={(v) => put({ density: ['compact', 'standard', 'relaxed'][v] })}
      />
      <div className="ds-live">
        <p>同一个按钮在详情里很醒目，放到列表里重复十次，视觉效果也会变。请按你的阅读习惯选择间距。</p>
      </div>
      <p className="ds-muted">仅调整课程正文与排布。设计实验会保留各自的字号，便于比较。</p>
    </div>
  )
}
function LessonNote({ uid }) {
  const [entry, write] = useRecord('course', uid)
  return (
    <div className="ds-prose">
      <h3>{unitById(uid).title}</h3>
      <FieldFor
        entry={entry}
        write={write}
        name="note"
        title="课堂笔记"
        help="可以记录自己的观察、还需要验证的猜想或开发时要复查的地方。自动保存在本机。"
        rows={10}
      />
      <Copy value={entry.note} />
      {entry.observed && (
        <>
          <h3>最初观察</h3>
          <p>{entry.observed}</p>
        </>
      )}
      {entry.draft && (
        <>
          <h3>我的需求草稿</h3>
          <p>{entry.draft}</p>
        </>
      )}
    </div>
  )
}
export function LibraryOverlay({ menu }) {
  const { overlay, open } = useStudy()
  const [q, set] = useState('')
  const close = () => open(null)
  if (!overlay) return null
  const { type, name, uid } = overlay
  if (type === 'menu')
    return (
      <Dialog close={close} title="课程目录" mode="navdrawer">
        {menu}
      </Dialog>
    )
  if (type === 'note')
    return (
      <Dialog close={close} title="我的笔记">
        <LessonNote uid={uid} />
      </Dialog>
    )
  if (type === 'reading')
    return (
      <Dialog close={close} title="阅读设置" mode="popup">
        <ReaderPreferences />
      </Dialog>
    )
  if (type === 'search')
    return (
      <Dialog title="搜索研习室" mode="searchbox" autoFocus="#ds-search-q" close={close}>
        <SearchBox value={q} set={set} id="ds-search-q" hint="搜课程、案例、术语、感受…" />
        <ConceptResults mini value={q} set={set} close={close} />
      </Dialog>
    )
  if (type === 'term' && getTerm(name))
    return (
      <Dialog key={name} title="术语研读" head={<Save area="words" id={name} short />} close={close}>
        {overlay.context === 'search' && (
          <button type="button" className="ds-link" onClick={() => open({ type: 'search' })}>
            回到搜索结果
          </button>
        )}
        <TermSheet term={getTerm(name)} onReturn={close} initial={overlay.tab} />
      </Dialog>
    )
  if (type === 'guide')
    return (
      <Dialog close={close} title="使用研习室" mode="popup">
        <div className="ds-prose ds-guide">
          <p>从一张熟悉的界面开始，先记录你看到了什么，再解释原因。每课都能独立完成，也能沿目录逐步深入。</p>
          {[
            [
              BookOpen,
              '系统学习',
              '先比较同一任务的两个方案，读懂背后的机制，再写一条能验收的需求。',
              '/study/1',
            ],
            [
              ListTree,
              '按项目学习',
              '选择一次开发中的具体任务，用八步串起课程、实验、诊断和决策记录。',
              '/paths',
            ],
            [
              Highlighter,
              '带着问题找原因',
              '输入“太乱”或“太像 AI”，从多个可能原因里挑一项验证。',
              '/concepts',
            ],
            [FlaskConical, '做变量实验', '改变一个参数，再用更长的文案和不同设备复查。', '/lab'],
            [
              ClipboardList,
              '独立做评审',
              '在六个产品中诊断、推演、应对新增约束，保存自己的判断。',
              '/practice',
            ],
            [
              FileSearch,
              '带回你的项目',
              '导入截图，标记问题，做首点测试，用证据写一份交给 Codex 的整改要求。',
              '/review',
            ],
          ].map(([Icon, title, p, path]) => (
            <Link to={path} onClick={close} key={title}>
              <Icon size={20} />
              <div>
                <b>{title}</b>
                <p>{p}</p>
              </div>
            </Link>
          ))}
          <p className="ds-muted">
            课程与演练均为教学模拟，数据为虚构。同一产品的页面可采用不同时间与房型快照。资料链接保留原始来源。学习记录与评审资料保存在浏览器本地。
          </p>
        </div>
      </Dialog>
    )
  return null
}

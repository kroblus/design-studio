import type { ReactNode } from 'react'
import type { Product } from '../model'
import {
  Archive,
  AtSign,
  Bell,
  BellOff,
  Bookmark,
  Building2,
  CalendarDays,
  Check,
  Circle,
  CircleCheck,
  ClipboardList,
  CloudOff,
  Copy,
  Download,
  Ellipsis,
  FileText,
  FolderKanban,
  Globe2,
  Heart,
  Link2,
  ListFilter,
  Mail,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Package,
  PencilLine,
  RefreshCw,
  Search,
  Ticket,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import './exhibit.css'

// Deliberately static: only the surrounding practice workspace accepts input.
type RowProps = { children: ReactNode; className?: string }
function Row({ children, className = '' }: RowProps) {
  return <div className={'cx-row ' + className}>{children}</div>
}
function Pair({ label, value }: { label: ReactNode; value: ReactNode }) {
  return (
    <Row className="cx-pair">
      <span>{label}</span>
      <span>{value}</span>
    </Row>
  )
}
function Top({ children, meta }: { children: ReactNode; meta?: ReactNode }) {
  return (
    <Row className="cx-top">
      <strong>{children}</strong>
      {meta && <span className="cx-quiet">{meta}</span>}
    </Row>
  )
}
function Act({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return <span className={'cx-act' + (light ? ' cx-light' : '')}>{children}</span>
}
function Badge({ children, hot = false }: { children: ReactNode; hot?: boolean }) {
  return <span className={'cx-badge' + (hot ? ' cx-hot' : '')}>{children}</span>
}
function Pic({ name, alt = '' }: { name: string; alt?: string }) {
  return <img className="cx-pic" src={'./media/' + name + '.jpg'} alt={alt} loading="lazy" />
}
function Mark({ Icon, children }: { Icon: LucideIcon; children: ReactNode }) {
  return (
    <span className="cx-mark">
      <Icon
        size={16}
        {...(Icon === CircleCheck || Icon === Circle
          ? { role: 'img', 'aria-label': Icon === CircleCheck ? '带勾圆圈' : '空心圆圈' }
          : {})}
      />
      {children}
    </span>
  )
}

function Care({ page }: { page: number }) {
  switch (page) {
    case 1:
      return (
        <>
          <Top meta={<Mark Icon={MapPin}>东城区</Mark>}>颐邻</Top>
          <div className="cx-field">
            <Search size={17} />
            输入机构名称
          </div>
          <div className="cx-care-main">
            <div>
              <strong>精选机构</strong>
              <span>走进松柏颐养中心</span>
            </div>
            <Pic name="court" alt="松柏颐养中心庭院示意" />
          </div>
          <div className="cx-care-links">
            <div>
              <Building2 size={23} />
              机构库
            </div>
            <div>
              <ClipboardList size={23} />
              综合测评
            </div>
            <div>
              <FileText size={23} />
              政策专区
            </div>
          </div>
        </>
      )
    case 2:
      return (
        <>
          <Top meta="第 3 / 6 题">照护需求问卷</Top>
          <div className="cx-track">
            <span style={{ width: '50%' }} />
          </div>
          <div className="cx-heading">吃饭和洗澡都能独立完成吗？</div>
          <div className="cx-options">
            {['能', '不能', '不清楚'].map((word, i) => (
              <Row key={word} className={i === 0 ? 'cx-picked' : ''}>
                {word}
                {i === 0 ? (
                  <CircleCheck role="img" aria-label="已选" size={18} />
                ) : (
                  <Circle role="img" aria-label="未选" size={18} />
                )}
              </Row>
            ))}
          </div>
          <Act>下一步</Act>
        </>
      )
    case 3:
      return (
        <>
          <div className="cx-care-done">
            <CircleCheck size={33} />
            <strong>问卷已完成</strong>
            <span>6 项信息已记录</span>
          </div>
          <Pair label="填写人" value="家属代填" />
          <Pair label="填写日期" value="5 月 18 日" />
          <Pair label="建议了解" value="日间照料" />
          <div className="cx-actions">
            <Act>查看附近机构</Act>
            <Act light>更多</Act>
          </div>
        </>
      )
    case 4:
      return (
        <>
          <Top meta={<Mark Icon={ListFilter}>价格从低到高</Mark>}>推荐机构</Top>
          {[
            ['court', '松柏颐养中心', '床位费', '¥3,500 起 / 月'],
            ['lobby', '梧桐日间中心', '含午餐', '¥120 起 / 天'],
            ['lounge', '青禾照护站', '社区照护', '详询'],
          ].map(([photo, place, tag, price]) => (
            <div key={place} className="cx-institution">
              <Pic name={photo} />
              <div>
                <b>{place}</b>
                <div className="cx-quiet">{tag}</div>
                <Row>
                  <strong>{price}</strong>
                  <span className="cx-quiet">详情</span>
                </Row>
              </div>
            </div>
          ))}
        </>
      )
    case 5:
      return (
        <>
          <div className="cx-confirm">
            <CircleCheck role="img" aria-label="打勾图标" size={34} />
            <strong>预约成功</strong>
          </div>
          <div className="cx-block">
            <b>松柏颐养中心</b>
            <Row className="cx-date">
              <Mark Icon={CalendarDays}>周六 10:00</Mark>
              <span>到院参观</span>
            </Row>
          </div>
          <Row className="cx-pair">
            <Mark Icon={CircleCheck}>提交申请</Mark>
            <span>已完成</span>
          </Row>
          <Row className="cx-pair">
            <Mark Icon={Circle}>机构确认</Mark>
            <span>待处理</span>
          </Row>
          <div className="cx-actions">
            <Act>加入日历</Act>
            <Act light>取消申请</Act>
          </div>
        </>
      )
  }
  return null
}

function Book({ revised = false }: { revised?: boolean }) {
  return (
    <div className="cx-book" aria-hidden="true">
      <svg viewBox="0 0 90 120" fill="none">
        <rect width="90" height="120" fill={revised ? '#abccb9' : '#b8cedc'} />
        <circle cx={revised ? 28 : 63} cy="63" r="12" fill={revised ? '#d6623f' : '#fff2ca'} />
        <path fill={revised ? '#3c735c' : '#567f98'} d="M0 91L30 65L48 78L74 58L90 64V120H0Z" />
        <path fill={revised ? '#1c5142' : '#24455c'} d="M0 80L13 76L46 93L68 83L90 79V120H0Z" />
        <path stroke="#fff" opacity=".65" d="M53 95h15m-10 5h7m-27 5h24m-10 5h4" />
        <path d="M5 0v120" stroke="#23333a" opacity=".2" />
        <text x="46" y="24" textAnchor="middle" fontSize="13" letterSpacing="2" fill="#172d27">
          潮声以北
        </text>
        <path d="M32 35h28" stroke="#2f473c" strokeWidth=".8" />
      </svg>
    </div>
  )
}

function Reader({ page }: { page: number }) {
  switch (page) {
    case 1:
      return (
        <>
          <Top meta={<Search size={18} />}>我的书架</Top>
          <div className="cx-reading">
            <span>继续阅读</span>
            <strong>潮声以北</strong>
            <Row>
              <span>第六章</span>
              <span>41%</span>
            </Row>
            <div className="cx-track">
              <span style={{ width: '41%' }} />
            </div>
          </div>
          <div className="cx-shelf">
            {[
              ['原版', '41%'],
              ['修订版', '38%'],
            ].map(([v, p], i) => (
              <div key={v}>
                <Book revised={i === 1} />
                <div>
                  <b>潮声以北</b>
                  <div className="cx-quiet">
                    {v} · {p}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )
    case 2:
      return (
        <>
          <Top meta={<Bookmark size={17} />}>第六章　雾港</Top>
          <div className="cx-prose">
            <p>雾把海岸抹平了。隔着一层舷窗，我看见父亲在旧地图上描出一条细线。那天的日志只留了一句。</p>
            <p>“靠岸时，钟楼还没敲过第六下，码头上的灯已经一盏接一盏地亮了。”</p>
            <p>
              我合上本子，循着那一行字从船头走到船尾。等候潮汛<sup>07</sup>的船还静静停在岸边。
            </p>
          </div>
          <Row className="cx-quiet">
            <span>潮声以北</span>
            <span>38%</span>
          </Row>
        </>
      )
    case 3:
      return (
        <>
          <Top meta={<X role="img" aria-label="关闭图标" size={19} />}>注释 07</Top>
          <div className="cx-prose">
            <b className="cx-glyph">汛</b>
            <p>此处指潮水涨落的周期。渔人常按潮汛安排出海与归港的时间。</p>
          </div>
          <div className="cx-quiet cx-source">出处　《潮声以北》附录 · 港口用语</div>
          <Row className="cx-foot">
            <span>上一条</span>
            <b>查看出处</b>
            <span>下一条</span>
          </Row>
        </>
      )
    case 4:
      return (
        <>
          <Top meta={<RefreshCw size={16} />}>发现更新</Top>
          <div className="cx-quote">“我看见父亲在旧地图上描出一条细线。”</div>
          {['问父亲那天从哪个码头下船。', '对照地图查一下旧航线。'].map((note, i) => (
            <div key={note} className="cx-version">
              <Row>
                <b>{i ? '平板 · 云端' : '手机 · 本机'}</b>
                <span className="cx-quiet">{i ? '19:42' : '19:40'}</span>
              </Row>
              <p>记得回家翻相册，{note}</p>
            </div>
          ))}
          <div className="cx-actions">
            <Act light>保留本机</Act>
            <Act>采用云端</Act>
          </div>
        </>
      )
    case 5:
      return (
        <>
          <Top meta="本周">阅读周报</Top>
          <div className="cx-reading">
            <div>潮声以北</div>
            <strong>已读 80%</strong>
            <div>最远位置 8 / 10 章</div>
          </div>
          <div className="cx-chapters" role="img" aria-label="十章中，第 1、2、8 章被标记为本周打开">
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} className={[0, 1, 7].includes(i) ? 'cx-opened' : ''}>
                {i + 1}
              </span>
            ))}
          </div>
          <div className="cx-legend">
            <i />
            本周打开
          </div>
          <Pair label="本周阅读时长" value={<b>52 分钟</b>} />
        </>
      )
  }
  return null
}

// Ceramic and tray are drawn in the same viewBox to retain scale across product states.
function Cup({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + scale + ')'}>
      <ellipse cx="34" cy="63" rx="34" ry="7.4" fill="#57341c" opacity=".14" />
      <path d="M54 20C90 10 83 51 53 48" fill="none" stroke="#ae9981" strokeWidth="9" />
      <path d="M54 19C88 10 82 48 53 46" fill="none" stroke="#f0ebde" strokeWidth="7" />
      <path d="M2 12L7 55Q26 72 57 56L62 12Z" fill="#d6cbb8" />
      <path d="M2 12L7 55Q18 62 39 61L43 18Z" fill="#f6f2e8" />
      <path d="M13 21L16 51" stroke="white" strokeLinecap="round" strokeWidth="4" opacity=".66" />
      <path d="M8 54Q33 65 56 54" stroke="#b88d61" fill="none" strokeWidth="1.6" />
      <ellipse cx="32" cy="12" rx="30" ry="9" fill="#f8f4ed" stroke="#bfa687" strokeWidth="1.3" />
      <ellipse cx="32" cy="12" rx="25" ry="6.6" fill="#d8cdbc" />
      <path d="M11 15Q31 5 53 15Q36 22 11 15" fill="#e7ded2" />
    </g>
  )
}

function Goods({ kind = 'pair' }: { kind?: 'single' | 'pair' | 'tray' }) {
  const tray = kind === 'tray'
  return (
    <svg
      className="cx-goods"
      role="img"
      aria-label={tray ? '一只木托盘' : kind === 'single' ? '一只白瓷杯' : '两只白瓷杯'}
      viewBox="0 0 150 112"
    >
      <rect width="150" height="112" fill={tray ? '#ddd9c9' : '#ece5d9'} />
      <path d="M0 76L150 42V112H0Z" fill={tray ? '#cac7b1' : '#d7cab6'} />
      <path d="M108 0L44 112H75L139 0" fill="#fff" opacity=".13" />
      {tray ? (
        <g transform="rotate(-13 75 56)">
          <ellipse cx="75" cy="60" rx="59" ry="28" fill="#75563c" />
          <ellipse cx="75" cy="53" rx="59" ry="29" fill="#ba8553" stroke="#996735" />
          <ellipse cx="75" cy="53" rx="49" ry="21" fill="#d49d66" stroke="#ab733e" strokeWidth="2" />
          <path
            d="M38 43Q60 47 88 43T119 47M30 52Q55 58 95 52T119 55M42 67Q59 64 112 63"
            fill="none"
            stroke="#af7541"
            strokeWidth="2"
            opacity=".65"
          />
        </g>
      ) : kind === 'single' ? (
        <Cup x={29} y={18} scale={1.16} />
      ) : (
        <>
          <Cup x={78} y={19} scale={0.84} />
          <Cup x={15} y={38} scale={0.9} />
        </>
      )}
    </svg>
  )
}
function Item({ tray = false, side, detail }: { tray?: boolean; side?: ReactNode; detail: ReactNode }) {
  return (
    <div className="cx-item">
      <Goods kind={tray ? 'tray' : 'pair'} />
      <div>
        <b>{tray ? '木托盘' : '雾白杯'}</b>
        <div className="cx-quiet">{detail}</div>
      </div>
      {side && <b>{side}</b>}
    </div>
  )
}
function Toggle({ active }: { active: boolean }) {
  return (
    <span role="img" aria-label={active ? '开启' : '关闭'} className={'cx-toggle' + (active ? ' cx-on' : '')}>
      <i />
    </span>
  )
}
function Shop({ page }: { page: number }) {
  switch (page) {
    case 1:
      return (
        <>
          <Top meta={<Mark Icon={ListFilter}>价格升序</Mark>}>搜索「雾白杯」</Top>
          <div className="cx-shop-grid">
            {['单只装', '双只装'].map((title, i) => (
              <div key={title}>
                <Goods kind={i ? 'pair' : 'single'} />
                <b>雾白杯</b>
                <div className="cx-quiet">260 mL · {title}</div>
                <strong>{i ? '¥128' : '¥79'}</strong>
              </div>
            ))}
          </div>
        </>
      )
    case 2:
      return (
        <>
          <Item detail="雾白 · 260 mL · 双只装" side="¥128" />
          <div className="cx-options">
            <div>颜色</div>
            <div className="cx-swatches">
              <span role="img" aria-label="米白色色样" style={{ background: '#e5dfd1' }} />
              <span role="img" aria-label="松绿色色样有深色描边" style={{ background: '#4a6a55' }} />
              <span role="img" aria-label="褐色色样" style={{ background: '#a07955' }} />
            </div>
            <div>容量</div>
            <div className="cx-chips">
              <span className="cx-picked">
                <Check role="img" aria-label="已选" size={15} />
                260 mL
              </span>
              <span>400 mL</span>
            </div>
            <span className="cx-rust">该组合已售罄</span>
          </div>
          <Act>加入购物袋</Act>
        </>
      )
    case 3:
      return (
        <>
          <Top meta="已选 2 件">购物袋</Top>
          <Item detail="陶瓷 · 双只装" side={<Mark Icon={CircleCheck}>¥128</Mark>} />
          <Item tray detail="榉木 · 原色" side={<Mark Icon={CircleCheck}>¥29</Mark>} />
          <Pair label={<Mark Icon={Ticket}>满 150 减 20</Mark>} value="暂不可用" />
          <Pair label="商品小计" value="¥157" />
          <Pair label="运费" value="¥8" />
          <Row className="cx-total">
            <b>应付 ¥165</b>
            <Act>去结算</Act>
          </Row>
        </>
      )
    case 4:
      return (
        <>
          <Top meta="6 月 8 日">确认订单</Top>
          <div className="cx-address">
            <MapPin size={18} />
            东城区 · 春和路 16 号
          </div>
          <div className="cx-delivery">
            <Package size={17} />
            预计 6 月 10 日送达
          </div>
          <Item detail="双只装 · 本地仓" side="¥128" />
          <Item tray detail="预售 · 最早 6 月 13 日发货" side="¥29" />
          <Row className="cx-total">
            <b>应付 ¥165</b>
            <Act>提交订单</Act>
          </Row>
        </>
      )
    case 5:
      return (
        <>
          <Top>售后申请</Top>
          <Item detail="双只装 × 1" side="¥128" />
          <Pair label="服务方式" value={<Badge>退货退款</Badge>} />
          <Pair label="申请原因" value="商品破损" />
          <Pair label="申请数量" value={<span className="cx-number">−　1　+</span>} />
          <Pair label="预计退款" value={<b className="cx-rust">¥128</b>} />
          <div className="cx-actions">
            <Act>提交申请</Act>
          </div>
        </>
      )
  }
  return null
}

function Tool({ page }: { page: number }) {
  switch (page) {
    case 1:
      return (
        <>
          <Top meta={<Search size={17} />}>
            我的任务 <Badge>12</Badge>
          </Top>
          <div className="cx-chips">
            <span>
              <FolderKanban size={15} />
              应用上线
            </span>
            <span>
              <CalendarDays size={15} />
              今天
            </span>
          </div>
          <div className="cx-block">
            <b>待完成 3</b>
          </div>
          {[
            ['核对隐私说明', '我'],
            ['校对商店文案', '林禾'],
            ['回归支付流程', '我'],
          ].map(([name, who]) => (
            <Row key={name} className="cx-task">
              <Mark Icon={Circle}>{name}</Mark>
              <span className="cx-quiet">{who}</span>
            </Row>
          ))}
        </>
      )
    case 2:
      return (
        <>
          <Top meta={<Badge>重复任务</Badge>}>检查构建</Top>
          <div className="cx-block">
            <Mark Icon={Globe2}>项目时间 UTC+8</Mark>
          </div>
          <Pair label="重复" value="每周一" />
          <Pair label="截止时间" value="09:00" />
          <Pair label="提醒" value="提前 15 分钟" />
          <div className="cx-preview">
            <Mark Icon={Bell}>下次提醒 · 周一 08:45</Mark>
          </div>
          <Row className="cx-total">
            <span className="cx-quiet">当前设备 UTC+1</span>
            <Act>保存</Act>
          </Row>
        </>
      )
    case 3:
      return (
        <>
          <Top meta={<Mark Icon={CloudOff}>离线</Mark>}>应用上线</Top>
          <Row className="cx-block">
            <b>已完成</b>
            <span className="cx-quiet">待同步 3 项</span>
          </Row>
          {['核对隐私说明', '回归支付流程', '检查构建'].map((item) => (
            <Row key={item} className="cx-task cx-finished">
              <Mark Icon={CircleCheck}>
                <s>{item}</s>
              </Mark>
              <Ellipsis size={16} />
            </Row>
          ))}
          <Row className="cx-toast">
            <span>3 项已完成</span>
            <b>撤销</b>
          </Row>
        </>
      )
    case 4:
      return (
        <>
          <Top meta={<Link2 size={18} />}>共享应用上线</Top>
          <Row className="cx-preview">
            <Mark Icon={Globe2}>持链接可查看</Mark>
            <Copy size={16} />
          </Row>
          <div className="cx-block">
            <b>成员</b>
          </div>
          <Pair label={<Mark Icon={Users}>研发组</Mark>} value="可编辑" />
          <Pair label="小舟" value="可编辑 · 来自测试组" />
          <div className="cx-actions">
            <Act>停止共享</Act>
          </div>
          <div className="cx-quiet cx-center">关闭此链接</div>
        </>
      )
    case 5:
      return (
        <>
          <Top meta={<Download size={18} />}>应用上线</Top>
          <div className="cx-quiet">当前 3 项 · 2 列已隐藏</div>
          <div className="cx-sheet">
            <div className="cx-heading">导出范围</div>
            <Row className="cx-option">
              <Mark Icon={CircleCheck}>当前视图</Mark>
            </Row>
            <Row className="cx-option">
              <Mark Icon={Circle}>全部任务</Mark>
            </Row>
            <Pair label="包含全部字段" value={<Toggle active />} />
            <div className="cx-actions">
              <Act>导出 CSV</Act>
            </div>
          </div>
        </>
      )
  }
  return null
}

function Desk({ page }: { page: number }) {
  switch (page) {
    case 1:
      return (
        <>
          <Top meta="截至 16:30">服务质量概览</Top>
          <div className="cx-block">
            <b>今日首次响应达标率</b>
          </div>
          <Row className="cx-chart">
            <div className="cx-ring">
              <svg viewBox="0 0 96 96" aria-hidden="true">
                <circle cx="48" cy="48" r="40" fill="none" stroke="#e2e7ed" strokeWidth="10" />
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  pathLength="100"
                  strokeDasharray="90 10"
                  transform="rotate(-90 48 48)"
                />
              </svg>
              <b>90%</b>
            </div>
            <div>
              <div className="cx-legend">
                <i />
                按时 72
              </div>
              <div className="cx-legend cx-late">
                <i />
                迟到 8
              </div>
            </div>
          </Row>
          <Row className="cx-measures">
            <span>
              新建 <b>100</b>
            </span>
            <span>
              待首响 <b>20</b>
            </span>
            <span>
              其中超时 <b>5</b>
            </span>
          </Row>
        </>
      )
    case 2:
      return (
        <>
          <Top meta="自动刷新">待首响队列</Top>
          <div className="cx-sort">
            <ListFilter size={16} />
            当前排序　优先级
          </div>
          <div className="cx-table">
            <div className="cx-ticket cx-th">
              <span>工单</span>
              <span>级别</span>
              <span>首响时限</span>
            </div>
            {[
              ['#872', 'P1', '剩 26 分'],
              ['#864', 'P2', '超 4 分'],
              ['#870', 'P3', '剩 2 分'],
            ].map(([no, level, left], i) => (
              <div className="cx-ticket" key={no}>
                <b>{no}</b>
                <span>
                  <Badge hot={!i}>{level}</Badge>
                </span>
                <span>{left}</span>
              </div>
            ))}
          </div>
          <Row className="cx-total">
            <span className="cx-quiet">显示 3 条</span>
            <span className="cx-quiet">按 Enter 打开</span>
          </Row>
        </>
      )
    case 3:
      return (
        <>
          <Top meta="1–20 / 246">批量分派</Top>
          <Row className="cx-selection">
            <b>已选本页 20 项</b>
            <u>选择全部 246 项</u>
          </Row>
          {['#864　物流异常', '#870　退换进度', '#872　支付失败'].map((name) => (
            <Row key={name} className="cx-task">
              <Mark Icon={CircleCheck}>{name}</Mark>
              <span className="cx-quiet">待首响</span>
            </Row>
          ))}
          <div className="cx-quiet cx-center">…</div>
          <Row className="cx-actions">
            <Act>全部分派至夜班组</Act>
          </Row>
        </>
      )
    case 4:
      return (
        <>
          <Top meta={<Badge>处理中</Badge>}>#870　退换进度</Top>
          <div className="cx-block">
            <Mark Icon={MessageCircle}>顾客　补偿还要多久？</Mark>
          </div>
          <div className="cx-chat-tabs">
            <b>
              回复顾客<span className="cx-hidden">，下方有选中线</span>
            </b>
            <span>内部备注</span>
          </div>
          <div className="cx-composer">
            <p>请财务先核对本单补偿额度。</p>
            <Row className="cx-quiet">
              <AtSign size={16} />
              <span>13 字</span>
            </Row>
          </div>
          <Row className="cx-total">
            <span className="cx-quiet">Ctrl + Enter</span>
            <Act>发送</Act>
          </Row>
        </>
      )
    case 5:
      return (
        <>
          <Top meta="2 条记录">合并工单</Top>
          <div className="cx-merge">
            <Row>
              <b>保留 #901</b>
              <Badge>主单</Badge>
            </Row>
            <div>小林 · 包裹未送达</div>
            <span className="cx-quiet">
              <Mark Icon={Mail}>邮件 · 09:21 收到</Mark>
            </span>
          </div>
          <div className="cx-merge">
            <Row>
              <b>归档 #864</b>
              <Archive size={17} />
            </Row>
            <div>小林 · 物流异常</div>
            <span className="cx-quiet">
              <Mark Icon={Globe2}>网页 · 09:04 收到</Mark>
            </span>
          </div>
          <div className="cx-actions">
            <Act>确认合并</Act>
          </div>
        </>
      )
  }
  return null
}

function Craft() {
  return (
    <svg role="img" aria-label="手作活动中摆放的花朵与剪纸" viewBox="0 0 320 128" className="cx-craft">
      <rect width="320" height="128" fill="#e2cbac" />
      <path d="M32 0L0 63V0ZM241 0L176 128H110L176 0Z" fill="#fff9e0" opacity=".24" />
      <g transform="rotate(11 145 57)">
        <rect x="29" y="18" width="125" height="99" fill="#4d7d70" />
        <rect x="24" y="14" width="122" height="98" fill="#f8eedb" />
        {[
          ['55', '50', '#c94f30'],
          ['104', '70', '#df9c39'],
          ['79', '89', '#578273'],
        ].map(([x, y, color]) => (
          <g key={x} transform={'translate(' + x + ' ' + y + ')'}>
            {Array.from({ length: 6 }, (_, n) => (
              <ellipse key={n} rx="7" ry="12" cy="-11" transform={'rotate(' + n * 60 + ')'} fill={color} />
            ))}
            <circle r="5" fill="#ffd288" />
          </g>
        ))}
      </g>
      <g transform="rotate(-18 216 66)">
        <rect x="160" y="5" width="108" height="113" fill="#bb573b" />
        <path d="M169 13h90v96h-90z" fill="none" stroke="#edbe7f" strokeWidth="2" />
        <g transform="translate(214 61)" fill="#f6d3a1">
          {Array.from({ length: 8 }, (_, n) => (
            <path d="M0 -38L10 -23L0 -6L-10 -23Z" key={n} transform={'rotate(' + n * 45 + ')'} />
          ))}
        </g>
      </g>
      <path d="M277 117L302 36" stroke="#254837" strokeWidth="8" />
      <path d="M302 36l6 -15 0 17Z" fill="#9d6750" />
    </svg>
  )
}

function Social({ page }: { page: number }) {
  switch (page) {
    case 1:
      return (
        <>
          <Top meta="6 月 8 日 · 东苑">社区动态</Top>
          <Row className="cx-author">
            <span className="cx-avatar">林</span>
            <div>
              <b>小林</b>
              <div className="cx-quiet">刚刚转发</div>
            </div>
            <MoreHorizontal size={17} />
          </Row>
          <div className="cx-heading">
            <Badge hot>热议</Badge> 明早停水，记得接水
          </div>
          <div className="cx-quote">
            <p>明早 8 点起，部分楼栋…</p>
            <div>查看原帖</div>
          </div>
          <Row className="cx-quiet">
            <Mark Icon={MessageCircle}>86 条讨论</Mark>
            <Heart size={18} />
          </Row>
        </>
      )
    case 2:
      return (
        <>
          <Top meta={<Badge>周末</Badge>}>东苑手作小组</Top>
          <Craft />
          <div className="cx-heading">亲子剪纸体验</div>
          <div className="cx-event">
            <Mark Icon={CalendarDays}>周六 14:00</Mark>
            <Mark Icon={MapPin}>东苑活动室 · 报名后可见</Mark>
          </div>
          <Pair label={<Mark Icon={Users}>名额</Mark>} value={<b>11 / 12 人</b>} />
          <Pair label="报名人" value="我和 1 位同行人" />
          <div className="cx-actions">
            <Act>立即报名</Act>
          </div>
        </>
      )
    case 3:
      return (
        <>
          <Top meta={<PencilLine size={17} />}>东苑手作小组</Top>
          <div className="cx-block">只给今天的伙伴们留个纪念。</div>
          <div className="cx-attached">
            <Craft />
          </div>
          <Pair label="谁可以看" value="社区居民" />
          <Pair label="显示在附近" value={<Toggle active />} />
          <Pair label="地点" value="东苑活动室" />
          <div className="cx-actions">
            <Act>发布</Act>
          </div>
        </>
      )
    case 4:
      return (
        <>
          <Top meta="东苑手作小组">反馈记录</Top>
          <div className="cx-confirm">
            <CircleCheck size={35} />
            <strong>处理成功</strong>
            <span className="cx-quiet">已收到反馈</span>
          </div>
          <Pair label="反馈类型" value="涉及个人隐私" />
          <Pair label="进度" value="等待审核" />
          <div className="cx-stack">
            <Act light>不再显示此动态</Act>
            <Act>完成</Act>
          </div>
        </>
      )
    case 5:
      return (
        <>
          <Top meta={<Bell size={19} />}>消息偏好</Top>
          <Pair label={<Mark Icon={MessageCircle}>小组动态</Mark>} value={<Toggle active={false} />} />
          <Pair label={<Mark Icon={CalendarDays}>活动状态</Mark>} value={<Toggle active />} />
          <Pair label={<Mark Icon={Mail}>站内消息</Mark>} value="正常接收" />
          <div className="cx-preview">
            <Mark Icon={BellOff}>系统通知未授权</Mark>
          </div>
          <div className="cx-actions">
            <Act light>前往系统设置</Act>
          </div>
        </>
      )
  }
  return null
}

const widgets = { care: Care, reader: Reader, shop: Shop, tool: Tool, desk: Desk, social: Social }
const names: Record<Product, string> = {
  care: '颐邻',
  reader: '纸页',
  shop: '枝物',
  tool: '方格',
  desk: '远桥工单台',
  social: '邻里',
}

export function Exhibit({ id }: { id: string }) {
  const matched = /^(care|reader|shop|tool|desk|social)-([1-5])$/.exec(id)
  if (!matched) return <div className="cx-exhibit">未找到对应的案例画面</div>
  const product = matched[1] as Product
  const Widget = widgets[product]
  return (
    <div className={'cx-exhibit cx-' + product} role="group" aria-label={names[product] + '教学界面局部'}>
      <div className="cx-screen">
        <Widget page={Number(matched[2])} />
      </div>
    </div>
  )
}
export default Exhibit
// Shared primitives keep the three snapshots of a brief visually comparable.
export { Row, Pair, Top, Act, Badge, Pic, Mark, Book, Item, Goods, Craft, Toggle }

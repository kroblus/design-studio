import type { ReactNode } from 'react'
import {
  AlarmClock,
  ArrowRight,
  Bell,
  Bookmark,
  Check,
  ChevronRight,
  Circle,
  CircleCheck,
  ClipboardList,
  Clock,
  CloudOff,
  FileCheck2,
  LockKeyhole,
  MapPin,
  MessageCircle,
  Package,
  Search,
  Ticket,
  Users,
} from 'lucide-react'
import { Row, Pair, Top, Act, Badge, Pic, Mark, Book, Item, Goods, Craft, Toggle } from './Exhibit'
import './revision.css'

// A study plate shows the relevant fragment at the decision point. It has no
// product actions. A learner may switch views without committing to either one.
function Note({ children }: { children: ReactNode }) {
  return <div className="rx-note">{children}</div>
}
function Title({ children }: { children: ReactNode }) {
  return <div className="rx-title">{children}</div>
}
function Foot({ main, alt }: { main: string; alt?: string }) {
  return (
    <div className="cx-actions">
      {alt && <Act light>{alt}</Act>}
      <Act>{main}</Act>
    </div>
  )
}
function List({ rows }: { rows: [ReactNode, ReactNode][] }) {
  return (
    <>
      {rows.map(([a, b], i) => (
        <Pair key={i} label={a} value={b} />
      ))}
    </>
  )
}
function Highlight({ children }: { children: ReactNode }) {
  return <div className="rx-highlight">{children}</div>
}
function Sub({ children }: { children: ReactNode }) {
  return <div className="cx-quiet">{children}</div>
}
type Props = { p: number; b: boolean }
function Care({ p, b }: Props) {
  switch (p) {
    case 1:
      return (
        <>
          <Top meta={<Mark Icon={MapPin}>东城区</Mark>}>颐邻</Top>
          <div className="cx-field">
            <Search size={17} />
            输入机构名称
          </div>
          {b ? (
            <>
              <Title>您想找哪种服务？</Title>
              <div className="rx-choice">
                <Highlight>
                  白天有人照看 <ArrowRight size={17} />
                </Highlight>
                <Highlight>
                  长期入住 <ArrowRight size={17} />
                </Highlight>
              </div>
              <Pair label="查看全部机构" value={<ChevronRight size={18} />} />
              <Pair label="用问卷整理照护需求" value={<ChevronRight size={18} />} />
            </>
          ) : (
            <>
              <Highlight>
                <b>不确定要找什么服务？</b>
                <Row>
                  用几道题整理需求 <ArrowRight size={18} />
                </Row>
              </Highlight>
              <Pair label="浏览机构库" value={<ChevronRight size={18} />} />
              <Row className="rx-small-pic">
                <Sub>精选机构 · 松柏颐养中心</Sub>
                <Pic name="court" alt="庭院" />
              </Row>
            </>
          )}
          <Pair label="政策说明" value={<ChevronRight size={18} />} />
        </>
      )
    case 2:
      return (
        <>
          <Top meta="3 / 6">照护需求</Top>
          {b ? (
            <>
              <Title>哪些环节需要帮助？</Title>
              {['吃饭', '洗澡'].map((s, i) => (
                <div className="rx-question" key={s}>
                  <b>{s}</b>
                  <Row>
                    {['需要', '不需要', '还不了解'].map((t, n) => (
                      <Mark key={t} Icon={n === (i ? 2 : 0) ? CircleCheck : Circle}>
                        {t}
                      </Mark>
                    ))}
                  </Row>
                </div>
              ))}
            </>
          ) : (
            <>
              <Title>吃饭或洗澡时，有需要别人帮忙的环节吗？</Title>
              {['需要', '不需要', '还不了解'].map((s, i) => (
                <div className="rx-answer" key={s}>
                  <Mark Icon={i ? Circle : CircleCheck}>{s}</Mark>
                </div>
              ))}
            </>
          )}
          <Note>准备餐具也可以写进补充说明</Note>
          <div className="cx-field">有时需要家人提前备好餐具</div>
          <Foot main="下一步" />
        </>
      )
    case 3:
      return (
        <>
          <Top meta={<Mark Icon={Check}>问卷已完成</Mark>}>照护建议</Top>
          {b ? (
            <>
              <Sub>您填写的需求</Sub>
              <Title>希望有人帮忙照看白天的生活</Title>
              <Highlight>
                <Sub>可了解的服务</Sub>
                <b>日间照料</b>
                <p>白天在机构接受照护，晚上回家。服务时段需向机构确认。</p>
              </Highlight>
              <Note>这里依据问卷作初步对照，是否合适需进一步咨询。</Note>
            </>
          ) : (
            <>
              <Title>可先了解白天到机构、晚间回家的日间照料</Title>
              <p>您在问卷中选择了“白天需要照看”。日间照料可以提供白天的协助，具体服务因机构而异。</p>
              <Note>本建议仅供了解服务。</Note>
            </>
          )}
          <Pair label="6 项信息已记录 · 家属代填" value="查看原答案" />
          <Foot main="查看附近机构" />
        </>
      )
    case 4:
      return (
        <>
          <Top meta={b ? '已选 2 家 · 管理' : '按服务与周期分组'}>{b ? '费用对比' : '全部推荐'}</Top>
          {b ? (
            <>
              <div className="rx-compare">
                {[
                  ['项目', '松柏颐养中心', '梧桐日间中心'],
                  ['起价', '¥3,500 / 月', '¥120 / 天'],
                  ['床位', '仅床位费', '待核实'],
                  ['餐费', '待核实', '含午餐'],
                ].flatMap((row, i) =>
                  row.map((x, j) => (
                    <span className={!i || !j ? 'rx-bold' : ''} key={i + '-' + j}>
                      {x}
                    </span>
                  ))
                )}
              </div>
              <Note>计费周期不同，无法直接比较月支出。</Note>
              <Pair label="青禾照护站 · 费用详询" value="加入对比" />
              <Foot alt="返回推荐列表" main="查看详情与电话" />
            </>
          ) : (
            <>
              {[
                ['按月', '松柏颐养中心', '¥3,500 起 / 月', '床位费 · 餐费待核实', 'court'],
                ['按天', '梧桐日间中心', '¥120 起 / 天', '含午餐 · 其他费用待核实', 'lounge'],
                ['未报价', '青禾照护站', '详询', '费用组成待核实', 'house'],
              ].map(([g, h, q, c, img]) => (
                <div key={h} className="rx-list-unit">
                  <Sub>{g}</Sub>
                  <div className="rx-location">
                    <Pic name={img} alt="" />
                    <div>
                      <b>{h}</b>
                      <div>{q}</div>
                      <Sub>{c}</Sub>
                    </div>
                    <ChevronRight size={16} />
                  </div>
                </div>
              ))}
              <Note>点机构名查看详情与电话</Note>
            </>
          )}
        </>
      )
    case 5:
      return (
        <>
          <Top meta="松柏颐养中心">参观申请</Top>
          <Highlight>
            <Mark Icon={Clock}>申请已提交</Mark>
            <Title>等待机构确认</Title>
            <p>先别安排到院行程，确认后才能锁定时段。</p>
          </Highlight>
          <Pair label="意向时段" value="周六 10:00" />
          {b ? (
            <>
              <Note>跟进提醒 · 不代表预约成功</Note>
              <div className="cx-field">
                <Bell size={16} />
                待确认 · 跟进松柏参观申请
              </div>
              <Foot alt="查看申请" main="添加跟进提醒" />
            </>
          ) : (
            <Foot main="查看申请" />
          )}
          <Pair label="取消申请" value={<ChevronRight size={16} />} />
        </>
      )
  }
}
function Reader({ p, b }: Props) {
  switch (p) {
    case 1:
      return (
        <>
          <Top meta={<Search size={18} />}>我的书架</Top>
          {b ? (
            <>
              <Row className="rx-book-row">
                <Book revised />
                <div>
                  <Title>潮声以北</Title>
                  <Sub>最近读过两个版本</Sub>
                </div>
              </Row>
              <Pair label="原版 · 第六章" value="41%　继续" />
              <Pair label="修订版 · 雾港" value="38%　继续" />
              <Note>各版本的进度与批注单独保存。</Note>
            </>
          ) : (
            <>
              <div className="cx-reading">
                <span>继续阅读　·　原版</span>
                <strong>潮声以北</strong>
                <Row>
                  第六章　归港 <b>41%</b>
                </Row>
                <Sub>本机 · 昨天 19:40</Sub>
              </div>
              <div className="rx-books">
                {['原版', '修订版'].map((s, i) => (
                  <div key={s}>
                    <Book revised={!!i} />
                    <b>{s}</b>
                    <Sub>{i ? '雾港 · 38%' : '归港 · 41%'}</Sub>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )
    case 2:
      return (
        <>
          <Top meta={<Bookmark size={17} />}>第六章　雾港</Top>
          <div className="cx-prose">
            <p>雾把海岸抹平了。隔着一层舷窗，我看见父亲在旧地图上描出一条细线。那天的日志只留了一句。</p>
            <p className={b ? 'rx-rule' : 'rx-indent'}>
              “靠岸时，钟楼还没敲过第六下，码头上的灯已经一盏接一盏地亮了。”
            </p>
            <p>
              我合上本子，循着那一行字从船头走到船尾。等候潮汛<sup>07</sup>的船还静静停在岸边。
            </p>
          </div>
          <Row className="cx-quiet">
            潮声以北 <span>38%</span>
          </Row>
        </>
      )
    case 3:
      return (
        <>
          <Top meta={b ? '回到本句' : '修订版'}>{b ? '注释 07' : '第六章　雾港'}</Top>
          {b ? (
            <div className="cx-quote">“等候潮汛的船还静静停在岸边。”</div>
          ) : (
            <div className="cx-prose">
              <p>
                我合上本子，循着那一行字从船头走到船尾。等候潮汛<sup>07</sup>的船还静静停在岸边。
              </p>
            </div>
          )}
          <div className={b ? 'cx-prose' : 'rx-highlight'}>
            <b>汛</b>
            <p>此处指潮水涨落的周期。渔人常按潮汛安排出海与归港的时间。</p>
            <Note>出处　《潮声以北》附录 · 港口用语</Note>
            {!b && <b>收起注释</b>}
          </div>
          <Row className="cx-foot">
            上一条 <b>查看出处</b> 下一条
          </Row>
        </>
      )
    case 4:
      return (
        <>
          <Top meta="两份草稿均已保留">处理批注冲突</Top>
          <div className="cx-quote">“我看见父亲在旧地图上描出一条细线。”</div>
          {['问父亲那天从哪个码头下船。', '对照地图查一下旧航线。'].map((s, i) => (
            <div key={s} className="cx-version">
              <Sub>{i ? '平板 · 19:42' : '手机 · 19:40'}</Sub>
              <p>
                记得回家翻相册，
                {b ? (
                  <>
                    <br />
                    <mark>{s}</mark>
                  </>
                ) : (
                  s
                )}
              </p>
            </div>
          ))}
          {b ? (
            <>
              <Note>可编辑的合并预览</Note>
              <div className="rx-paper">记得回家翻相册，问父亲那天从哪个码头下船。对照地图查一下旧航线。</div>
              <Foot main="保存合并稿" />
            </>
          ) : (
            <>
              <Highlight>
                <Mark Icon={ClipboardList}>复制两份内容</Mark>
              </Highlight>
              <Note>请在下一步核对。选择的版本将替换同步批注，原摘录保持不变。</Note>
              <Foot alt="保留本机" main="采用云端" />
            </>
          )}
        </>
      )
    case 5:
      return (
        <>
          <Top meta="本周">阅读周报</Top>
          <div className="cx-reading">
            <span>潮声以北　共 10 章</span>
            <strong>{b ? '下周待继续' : '最远到达第 8 章'}</strong>
            <span>本周阅读 52 分钟</span>
          </div>
          {b ? (
            <>
              <Note>勾出下周想继续的章节</Note>
              {[1, 2, 8].map((n) => (
                <Pair
                  key={n}
                  label={<Mark Icon={n === 2 ? CircleCheck : Circle}>第 {n} 章</Mark>}
                  value="本周打开"
                />
              ))}
              <Foot alt="其他章节" main="保存计划" />
            </>
          ) : (
            <>
              <Pair label="本周打开" value="第 1、2、8 章" />
              <Note>打开章节不代表读完。最远位置包含跳读。</Note>
            </>
          )}
        </>
      )
  }
}
function Shop({ p, b }: Props) {
  switch (p) {
    case 1:
      return (
        <>
          <Top meta="按整包价升序">雾白杯</Top>
          {b && <Pair label="我需要" value="−　2 只　＋" />}
          <div className={'cx-shop-grid ' + (b ? 'rx-unit-prices' : 'rx-packs')}>
            {[1, 2].map((n, i) => (
              <div key={n}>
                <Goods kind={i ? 'pair' : 'single'} />
                <b>雾白杯</b>
                <Sub>260 mL</Sub>
                <div>
                  {i ? '¥128' : '¥79'} / {n} 只
                </div>
                {b ? (
                  <>
                    <Sub>买 {i ? 1 : 2} 包 · 得 2 只</Sub>
                    <strong>{i ? '¥128' : '¥158'}</strong>
                  </>
                ) : (
                  <strong>折合 ¥{i ? 64 : 79} / 只</strong>
                )}
              </div>
            ))}
          </div>
          <Note>
            {b ? '按所需数量试算商品款，未计优惠和运费。' : '按相同容量的单杯折算，结算按整包计价。'}
          </Note>
        </>
      )
    case 2:
      return (
        <>
          <Top meta="双只装">雾白杯</Top>
          <Title>松绿 · 260 mL · 双只装</Title>
          {b ? (
            <>
              <Pair label="筛选容量" value="260 mL　⌄" />
              {['松绿', '雾白'].map((s, i) => (
                <Row key={s} className="rx-answer">
                  <Mark Icon={i ? Circle : CircleCheck}>{s} · 260 mL · 双只装</Mark>
                  <Sub>{i ? '有货' : '售罄'}</Sub>
                </Row>
              ))}
            </>
          ) : (
            <>
              <Note>颜色</Note>
              <div className="rx-choice">
                <div className="rx-tag">
                  <i />
                  雾白
                </div>
                <div className="rx-tag selected">
                  <i />
                  <Check size={16} />
                  松绿
                </div>
              </div>
              <List
                rows={[
                  ['容量', '✓ 260 mL'],
                  ['包装', '✓ 双只装'],
                ]}
              />
            </>
          )}
          <Note>所选组合已售罄，可以登记提醒</Note>
          <Foot main="到货提醒" />
        </>
      )
    case 3:
      return (
        <>
          <Top meta="已选 2 件">购物袋</Top>
          <Item detail="陶瓷 · 双只装" side={<Mark Icon={CircleCheck}>¥128</Mark>} />
          <Item
            tray
            detail={b ? '榉木 · 原色' : '榉木 · 不参与陶瓷满减'}
            side={<Mark Icon={CircleCheck}>¥29</Mark>}
          />
          <Highlight>
            <Row>
              <Mark Icon={Ticket}>满 150 减 20</Mark>
              <Sub>换券</Sub>
            </Row>
            <p>{b ? '' : '仅陶瓷类参与，'}已计 ¥128，还差 ¥22</p>
            {b && (
              <>
                <Sub>收起优惠明细　⌃</Sub>
                <List
                  rows={[
                    ['雾白杯', '参与 · ¥128'],
                    ['木托盘', '非陶瓷 · 不参与'],
                  ]}
                />
              </>
            )}
          </Highlight>
          <Sub>商品 ¥157　运费 ¥8</Sub>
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
          <Mark Icon={MapPin}>东城区 · 春和路 16 号</Mark>
          <Highlight>
            <Mark Icon={Package}>分两次发货</Mark>
            {b && (
              <>
                <p>杯子预计 6 月 10 日到，托盘最早 6 月 13 日发出。</p>
                <Sub>展开全部包裹　⌄</Sub>
              </>
            )}
          </Highlight>
          <Item detail={b ? '双只装 · 本地仓' : '包裹 1 · 预计 6 月 10 日送达'} side="¥128" />
          <Item tray detail={b ? '预售' : '包裹 2 · 最早 6 月 13 日发货，送达时间待确认'} side="¥29" />
          <Row className="cx-total">
            <b>应付 ¥165</b>
            <Act>提交订单</Act>
          </Row>
        </>
      )
    case 5:
      return (
        <>
          <Top meta="订单售后">商品破损</Top>
          <Item detail="1 套 · 2 只装" side="¥128" />
          {b ? (
            <>
              <Pair label="服务方式" value="整套退货退款" />
              <Pair label="申请数量" value="−　1 套（共 2 只）　＋" />
              <Pair label="预计退款" value="¥128" />
              <Highlight>
                <b>只有一只破损？联系售后</b>
                <Sub>将带上本单商品信息</Sub>
              </Highlight>
              <Foot main="提交整套退货申请" />
            </>
          ) : (
            <>
              <div className="rx-answer">
                <Mark Icon={Circle}>整套退货 · 1 套含 2 只</Mark>
              </div>
              <div className="rx-answer">
                <Mark Icon={CircleCheck}>咨询单只补发</Mark>
              </div>
              <Pair label="破损数量" value="−　1 只　＋" />
              <div className="rx-paper">描述破损情况或添加照片</div>
              <Note>提交后由售后人员核实，请先保留商品。</Note>
              <Foot main="提交补发咨询" />
            </>
          )}
        </>
      )
  }
}
function Tool({ p, b }: Props) {
  switch (p) {
    case 1:
      return (
        <>
          <Top meta="全部项目 12">我的任务</Top>
          <Row>
            <Badge>应用上线</Badge>
            <Badge>今天</Badge>
          </Row>
          {b ? (
            <Note>
              当前 3 项　<b>我负责 2 项</b>
            </Note>
          ) : (
            <Row className="rx-choice">
              <Highlight>我负责 2</Highlight>
              <Sub>我关注</Sub>
            </Row>
          )}
          {['核对隐私说明', '校对商店文案', '回归支付流程'].map((s, i) =>
            i !== 1 || b ? (
              <Pair key={s} label={<Mark Icon={Circle}>{s}</Mark>} value={i === 1 ? '林禾 · 关注中' : '我'} />
            ) : null
          )}
          <Note>保存为常用视图</Note>
        </>
      )
    case 2:
      return (
        <>
          <Top meta="每周一">检查构建</Top>
          <Pair label="团队截止时间" value="09:00（UTC+8）" />
          {b ? (
            <>
              <Title>个人提醒方式</Title>
              <div className="rx-answer">
                <Mark Icon={CircleCheck}>按截止时间提前 15 分钟</Mark>
              </div>
              <div className="rx-answer">
                <Mark Icon={Circle}>当地固定时间</Mark>
              </div>
              <Note>固定当地时间可能晚于团队截止时间。</Note>
            </>
          ) : (
            <Pair label="提醒" value="提前 15 分钟" />
          )}
          <Highlight>
            <Mark Icon={AlarmClock}>下次提醒</Mark>
            <List
              rows={[
                ['项目时间', '周一 08:45 UTC+8'],
                ['设备当地', '周一 01:45 UTC+1'],
              ]}
            />
          </Highlight>
          {b && <Note>再下一次 · 下周一 01:45（UTC+1）</Note>}
          <Foot main="仅保存提醒" />
        </>
      )
    case 3:
      return (
        <>
          <Top meta={<Mark Icon={CloudOff}>离线</Mark>}>{b ? '待同步更改' : '应用上线'}</Top>
          {['核对隐私说明', '回归支付流程', '检查构建'].map((s) => (
            <Pair
              key={s}
              label={<Mark Icon={CircleCheck}>{s}</Mark>}
              value={b ? '排队中 · 撤回' : '本机完成'}
            />
          ))}
          {b ? (
            <>
              <Pair label="已提交" value="0" />
              <Pair label="被拒绝" value="0" />
              <Sub>查看同步历史</Sub>
            </>
          ) : (
            <>
              <Highlight>本机已完成 3 项，等待同步</Highlight>
              <Foot alt="逐项恢复" main="撤销这 3 项" />
            </>
          )}
        </>
      )
    case 4:
      return (
        <>
          <Top meta={<LockKeyhole size={18} />}>项目访问权限</Top>
          {b ? (
            <>
              <div className="cx-field">
                <Search size={17} />
                小舟
              </div>
              <Title>小舟 · 可编辑</Title>
              <List
                rows={[
                  ['测试组继承', '可编辑 · 组管理员管理'],
                  ['查看链接', '持链接可查看'],
                  ['直接邀请', '无'],
                ]}
              />
              <Note>关闭链接后，仍可通过测试组访问。</Note>
              <Foot alt="关闭链接" main="联系组管理员" />
            </>
          ) : (
            <>
              <Pair label="持链接可查看" value="已开启" />
              <Foot main="关闭查看链接" />
              <Title>其他访问来源</Title>
              <Pair label="小舟 · 测试组" value="可编辑" />
              <Note>关闭链接不会移除组成员。</Note>
              <Mark Icon={MessageCircle}>联系组管理员</Mark>
            </>
          )}
        </>
      )
    case 5:
      return (
        <>
          <Top meta="应用上线">导出 CSV</Top>
          {b ? (
            <>
              <Highlight>
                <Mark Icon={FileCheck2}>交给合作方</Mark>
                <p>已审核模板 · 3 项任务</p>
              </Highlight>
              <Sub>导出预览 · 3 行 2 列</Sub>
              <List
                rows={[
                  ['任务名称', '状态'],
                  ['核对隐私说明', '待完成'],
                  ['校对商店文案', '待完成'],
                  ['回归支付流程', '待完成'],
                ]}
              />
            </>
          ) : (
            <>
              <Title>当前视图 · 3 项任务</Title>
              <Note>导出的列</Note>
              {['任务名称', '状态'].map((s) => (
                <div className="rx-answer" key={s}>
                  <Mark Icon={CircleCheck}>{s}</Mark>
                </div>
              ))}
              <Sub>选择其他可导出字段 ＋</Sub>
            </>
          )}
          <Note>不含内部备注和预算。下载后请检查接收人。</Note>
          <Foot main="导出 3 行 · 2 列" />
        </>
      )
  }
}
function Desk({ p, b }: Props) {
  switch (p) {
    case 1:
      return (
        <>
          <Top meta="截至 16:30">{b ? '交班队列' : '服务质量概览'}</Top>
          {b ? (
            <>
              <Title>待首响 20 单</Title>
              <div className="rx-stats">
                <div>
                  <strong>5</strong>超时未回
                </div>
                <div>
                  <strong>3</strong>10 分内到期
                </div>
                <div>
                  <strong>12</strong>仍有余量
                </div>
              </div>
              <Note>首次人工回复时限按工单类型计算。</Note>
              <Pair label="历史质量 · 已回复 80 单" value={<ChevronRight size={18} />} />
            </>
          ) : (
            <>
              <Sub>已首响工单中按时占比</Sub>
              <div className="rx-kpi">
                90% <span>72 / 80</span>
              </div>
              <Pair label="待首响" value="20 单" />
              <Highlight>
                <Row>
                  <b>已超时未回复　5 单</b>
                  <ArrowRight size={18} />
                </Row>
              </Highlight>
              <Sub>今日新建 100 单 · 自动回复不计入首响</Sub>
            </>
          )}
        </>
      )
    case 2:
      return (
        <>
          <Top meta={b ? '按优先级排序' : '按截止时间排序'}>待首响队列</Top>
          {b && (
            <div className="rx-choice">
              <Badge>全部 3</Badge>
              <Highlight>已超时 1</Highlight>
              <Badge>即将到期 1</Badge>
            </div>
          )}
          <div className="cx-table">
            <div className="cx-ticket cx-th">
              <span>工单</span>
              <span>级别</span>
              <span>首响时限</span>
            </div>
            {[
              ['#864', 'P2', '超 4 分'],
              ['#870', 'P3', '剩 2 分'],
              ['#872', 'P1', '剩 26 分'],
            ]
              .slice(0, b ? 1 : 3)
              .map(([x, y, z], i) => (
                <div className="cx-ticket" key={x}>
                  <b>{x}</b>
                  <span>{y}</span>
                  <span>{i ? z : <Badge hot>{z}</Badge>}</span>
                </div>
              ))}
          </div>
          <Note>{b ? '已筛选超时项 · 1 / 3 · 清除筛选' : '显示 3 条'}　按 Enter 打开</Note>
        </>
      )
    case 3:
      return (
        <>
          <Top meta="1–20 / 246">批量分派</Top>
          <Title>已选本页 20 项</Title>
          {!b && (
            <Sub>
              需要跨页？　<u>选择全部 246 项</u>
            </Sub>
          )}
          {['#864　物流异常', '#870　退换进度', '#872　支付失败'].map((s) => (
            <Pair label={<Mark Icon={CircleCheck}>{s}</Mark>} value="待首响" key={s} />
          ))}
          <Note>另有本页 17 项 · 目标为夜班组</Note>
          <Foot main={b ? '分派本页 20 项' : '分派已选 20 项'} />
          {b && <Pair label="跨页分派" value="预览全部 246 项　›" />}
        </>
      )
    case 4:
      return (
        <>
          <Top meta="#864">回复工单</Top>
          {b ? (
            <>
              <div className="rx-dual">
                <div>
                  <b>顾客对话</b>
                  <div className="rx-paper">回复顾客…</div>
                  <Sub>公开发送</Sub>
                </div>
                <Highlight>
                  <b>内部讨论</b>
                  <div className="rx-paper">请财务先核对本单补偿额度</div>
                  <Sub>仅团队可见</Sub>
                </Highlight>
              </div>
              <Foot main="添加备注" />
            </>
          ) : (
            <>
              <Row className="rx-choice">
                <Sub>回复顾客</Sub>
                <Highlight>内部备注</Highlight>
              </Row>
              <Mark Icon={LockKeyhole}>仅团队可见</Mark>
              <div className="rx-paper">请财务先核对本单补偿额度</div>
              <Foot main="添加备注" />
            </>
          )}
          <Note>Ctrl + Enter · 草稿已按当前工单和通道保存</Note>
        </>
      )
    case 5:
      return (
        <>
          <Top meta="2 条记录">{b ? '内部待核关联' : '核对合并信息'}</Top>
          <List
            rows={[
              ['#864 · 网页 09:04', b ? '独立计时' : '归档'],
              ['#901 · 邮件 09:21', b ? '独立计时' : '保留'],
            ]}
          />
          {b ? (
            <>
              <Highlight>
                <b>身份尚未核实</b>
                <p>仅建立团队可见的关联。两单仍需分别处理。</p>
              </Highlight>
              <Foot alt="返回" main="建立待核关联" />
            </>
          ) : (
            <>
              <Title>顾客标识待核实</Title>
              <Sub>昵称同为“小林”。请先验证两单是否属于同一顾客。</Sub>
              <Pair label="首条消息" value="09:04" />
              <Pair label="归档来源" value="查看 #864" />
              <Note>合并后无法自动拆分，原响应时限不变。</Note>
              <Foot main="核实顾客身份" />
            </>
          )}
        </>
      )
  }
}
function Social({ p, b }: Props) {
  switch (p) {
    case 1:
      return (
        <>
          <Top meta="6 月 8 日 · 东苑">社区动态</Top>
          {b ? (
            <>
              <Highlight>
                <Mark Icon={Bell}>物业通知　›</Mark>
                <p>仅展示有效期内的正式通知</p>
              </Highlight>
              <Sub>居民讨论</Sub>
            </>
          ) : null}
          <Title>明早停水，记得接水</Title>
          <Sub>小林 · 刚刚转发</Sub>
          <div className="cx-quote">
            {b ? (
              '明早 8 点起，部分楼栋…'
            ) : (
              <>
                <b>原帖 · 物业账号</b>
                <p>6 月 6 日发布，6 月 7 日 8 点起</p>
                <p>适用范围　东苑 2、3 栋</p>
              </>
            )}
            <div>查看原帖核实</div>
          </div>
          <Row>
            <Badge hot>热议</Badge>
            <Mark Icon={MessageCircle}>86 条讨论</Mark>
          </Row>
        </>
      )
    case 2:
      return (
        <>
          <Top meta="周六 14:00">亲子剪纸体验</Top>
          {!b && <Craft />}
          <Pair label="东苑活动室" value="确认报名后显示集合点" />
          <Pair label="我和 1 位同行人" value="修改人数" />
          {b ? (
            <Highlight>
              <b>核对报名　·　刚刚更新</b>
              <p>还剩 1 位，同行 2 人不能拆分。可以选择一起候补。</p>
              <Foot alt="返回" main="确认一起候补" />
            </Highlight>
          ) : (
            <>
              <Note>剩余 1 位，同行共 2 人。候补成功后还需要确认参加。</Note>
              <Foot main="两人一起候补" />
            </>
          )}
        </>
      )
    case 3:
      return (
        <>
          <Top meta={b ? '按受众预览' : '编辑动态'}>东苑手作小组</Top>
          <p>只给今天的伙伴们留个纪念</p>
          <div className="cx-attached">
            <Craft />
          </div>
          {b ? (
            <>
              <List
                rows={[
                  ['小组成员', '可以看照片和地点'],
                  ['其他社区居民', '不可见'],
                  ['外部访问者', '不可见'],
                ]}
              />
              <Sub>受众 · 仅本小组　地点 · 东苑活动室</Sub>
              <Foot main="仅发布给小组" />
            </>
          ) : (
            <>
              <Pair label="地点 · 东苑活动室" value="移除地点" />
              <Pair label="显示在附近" value={<Toggle active={false} />} />
              <Highlight>
                <Mark Icon={Users}>当前仅小组成员可见</Mark>
                <p>扩大到社区后，其他居民也能看到照片和地点。</p>
              </Highlight>
              <Foot alt="更改受众" main="仅发布给小组" />
            </>
          )}
        </>
      )
    case 4:
      return (
        <>
          <Top meta="记录 #071">举报回执</Top>
          {b ? (
            <>
              <Title>举报进度</Title>
              <Row>
                <Mark Icon={CircleCheck}>已收到</Mark>等待审核
              </Row>
              <Pair label="查看进度" value="补充资料　›" />
              <Title>个人保护</Title>
              <Sub>只影响你看到的内容，不会删除原帖。</Sub>
              <Foot alt="隐藏此条" main="屏蔽作者" />
            </>
          ) : (
            <>
              <Highlight>
                <Mark Icon={FileCheck2}>举报已提交</Mark>
                <Title>等待审核</Title>
              </Highlight>
              <Pair label="查看处理进度" value={<ChevronRight size={17} />} />
              <Note>隐藏后你不会看到此动态，其他人仍可能看到。</Note>
              <Foot alt="仅对我隐藏" main="完成" />
            </>
          )}
        </>
      )
    case 5:
      return (
        <>
          <Top meta={<Bell size={17} />}>通知偏好</Top>
          {b ? (
            <>
              <Title>活动状态</Title>
              <Sub>候补转正、时间变化</Sub>
              <List
                rows={[
                  ['站内消息', '正常接收'],
                  ['系统提醒', '未授权'],
                  ['小组动态', '均已关闭'],
                ]}
              />
            </>
          ) : (
            <>
              <Pair label="小组动态" value={<Toggle active={false} />} />
              <Pair label="活动状态" value={<Toggle active />} />
              <Highlight>
                含候补转正、时间变化<Sub>站内可收，系统提醒未开启</Sub>
              </Highlight>
            </>
          )}
          <Pair label="前往系统设置（可选）" value={<ChevronRight size={16} />} />
          <Foot main="查看我的报名" />
        </>
      )
  }
}

const views = { care: Care, reader: Reader, shop: Shop, tool: Tool, desk: Desk, social: Social }
export default function Revision({ id, side }: { id: string; side: 1 | 2 }) {
  const [product, n] = id.split('-')
  const View = views[product as keyof typeof views]
  return (
    <div
      className={'cx-exhibit rx-study cx-' + product}
      role="group"
      aria-label={'初版改稿 ' + (side === 1 ? 'A' : 'B')}
    >
      <div className="cx-screen">
        <View p={Number(n)} b={side === 2} />
      </div>
    </div>
  )
}

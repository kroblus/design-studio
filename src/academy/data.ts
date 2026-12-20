import foundations from './units/foundations'
import space from './units/space'
import color from './units/color'
import flow from './units/flow'
import system from './units/system'
import ship from './units/ship'
import { sources } from '../content'
import type { Product, Unit, Concept, Source } from './model'

export const products: Record<Product, [string, string, string]> = {
  care: ['颐邻', '养老服务', '从照护问卷、费用比较一路追到预约确认，重点检查家属与长辈各自的决定权。'],
  reader: ['纸页', '阅读应用', '在阅读、收藏和复习间保护位置感与节奏。'],
  shop: ['枝物', '电商平台', '从了解商品到结算和售后，检查价格语义、选择与风险。'],
  tool: ['方格', '效率工具', '处理协作中的批量操作、异步状态与误删。'],
  desk: ['远桥', '数据工作台', '研究高密度队列中的查找、判断和交接。'],
  social: ['邻里', '社区产品', '让不同经验的成员都能读懂消息、报名和参与。'],
}
export const modules = [
  [
    '视觉感知与认知',
    '看见、寻找、理解',
    '从一个具体任务入手，分清能观察到的现象，以及还要找用户验证的推测。',
  ],
  ['视觉层级与焦点', '决定阅读顺序', '把业务优先级转译成能看出来的差异，研究例外怎样得到恰当强调。'],
  ['布局、空间与构图', '组织空间', '动手调整对齐、分组、尺寸比例，在短屏和高密度列表间作取舍。'],
  ['字体与排版', '让人读得下去', '以中文、数字和长文测试文字系统，检查扫读与连续阅读。'],
  ['色彩与视觉表达', '分配有限的强调', '从颜色模型走到功能语义，比较亮度、面积、主题与可访问性。'],
  ['信息架构', '降低决策成本', '让用户能按自己的方式寻找信息，从字段、标签和筛选走到可比的报价。'],
  ['交互与操作体验', '从看懂到能操作', '研究入口、反馈、恢复与微交互，核实每个状态能否被理解。'],
  ['组件与设计系统', '把规则写进组件', '将局部选择提炼成令牌和组件契约，处理变体、乱序回包与设计债务。'],
  ['审美与情感表达', '解释产品气质', '把温暖、克制、可信等感受拆成可讨论的变量，理解情感表达的边界。'],
  ['无障碍与适老化', '为差异留出空间', '按真实使用方式检查触控、放大、键盘和辅助技术，保留用户的决定权。'],
  ['产品分析与决策', '用证据改变判断', '规划一次能证伪方案的测试，辨析行为指标与访谈各自能说明的事。'],
  [
    'AI 协作与工程验收',
    '把判断变成改动',
    '给 Codex 清楚的改动范围与验证条件。分别检查视觉回归、异常路径和发布风险。',
  ],
]
export const pad = (i: number) => String(i).padStart(2, '0')
export const moduleId = (id: number) => Math.floor((id - 1) / 5)
export const units: Unit[] = [...foundations, ...space, ...color, ...flow, ...system, ...ship].sort(
  (a, b) => a.id - b.id
)
export const unitById = (id: number) => units.find((u) => u.id === Number(id))
export const inModule = (i: number) => units.filter((u) => moduleId(u.id) === i)
export const lessonUrl = (id: number, anchor?: string) => '/study/' + id + (anchor ? '?part=' + anchor : '')
export const oldToNew = [6, 3, 11, 23, 22, 24, 17, 16, 47, 5, 28, 15, 36, 46, 33, 41, 20, 44]
export const worksheetFor: Record<number, number> = {
  1: 3,
  2: 11,
  3: 1,
  4: 2,
  5: 9,
  6: 0,
  7: 7,
  8: 3,
  9: 7,
  10: 5,
  11: 2,
  12: 1,
  13: 2,
  14: 8,
  15: 11,
  16: 7,
  17: 6,
  18: 6,
  19: 2,
  20: 16,
  21: 3,
  22: 4,
  23: 3,
  24: 5,
  25: 4,
  26: 9,
  27: 9,
  28: 10,
  29: 11,
  30: 2,
  31: 12,
  32: 14,
  33: 14,
  34: 13,
  35: 14,
  36: 12,
  37: 12,
  38: 14,
  39: 10,
  40: 12,
  41: 15,
  42: 16,
  43: 16,
  44: 17,
  45: 6,
  46: 13,
  47: 8,
  48: 13,
  49: 5,
  50: 8,
  51: 14,
  52: 11,
  53: 3,
  54: 2,
  55: 5,
  56: 0,
  57: 12,
  58: 6,
  59: 10,
  60: 14,
}
export type Term = Concept & { uid: number }
export const terms: Term[] = units.flatMap((u) => u.concepts.map((t) => ({ ...t, uid: u.id })))
export const getTerm = (name: string) => terms.find((t) => t.cn === name)
export function reference(r: string | Source): Source {
  if (typeof r !== 'string') return r
  const [type, title, url, scope] = sources[r as keyof typeof sources]
  return { type, title, url, scope }
}
export const topics: [string, string[], [number, string][]][] = [
  [
    '太乱',
    [
      '乱',
      '太乱',
      '好乱',
      '混乱',
      '有点乱',
      '看不出重点',
      '信息太多',
      '没层级',
      '没有层级',
      '层次不明',
      '色彩太多',
      '颜色太多',
      '花哨',
      '太花',
      '乱糟糟',
      '杂乱',
      '没有层次',
      '没层次',
      '主次不清',
      '视觉噪音',
      '不知道先看',
      '没有重点',
      '拥挤',
      '太挤',
      '密度太高',
      '看着累',
    ],
    [
      [6, '把界面缩小，哪些标题还在争夺注意力？'],
      [12, '遮住文字，哪些空隙能说明归属？'],
      [11, '是不是每行都要重新寻找金额？'],
      [15, '先数本次任务真正用得上的字段。'],
      [23, '有多少种颜色都像在提示下一步？'],
    ],
  ],
  [
    '不够高级',
    [
      '高级',
      '廉价',
      '没质感',
      '不耐看',
      '没设计感',
      '简陋',
      '太普通',
      '粗糙',
      '精致',
      'ai感',
      'ai生成',
      '模板',
      '不专业',
      '不像一个产品',
      '美观',
      '好看',
      '丑',
      '土',
      '不简洁',
      '不够简洁',
      '不够清爽',
      '华丽',
      '轻盈',
      '科技感',
      '活力',
    ],
    [
      [42, '先查重复细节的基线、边界和间距。'],
      [43, '盖住标志，还能认出产品吗？'],
      [40, '相同的事是否被写成不同的组件？'],
      [20, '换成系统字体，还有清楚的阅读秩序吗？'],
      [13, '图片占的空间和任务有关吗？'],
    ],
  ],
  [
    '没人情味',
    [
      '亲和',
      '温暖',
      '人情',
      '冷漠',
      '生硬',
      '关怀',
      '像机器人',
      '没温度',
      '太冷',
      '冷冰冰',
      '不够友好',
      '太硬',
    ],
    [
      [41, '告诉用户下一步，还是只说请放心？'],
      [50, '谁有决定权，能否撤回代办？'],
      [47, '字号放大后，还能独立阅读吗？'],
      [33, '失误后能否自己补救？'],
    ],
  ],
  [
    '不可信',
    ['信任', '不可信', '不放心', '不可靠', '没安全感', '不透明', '像广告', '担心被骗'],
    [
      [44, '报价是否交代了未包含的服务和信息时点？'],
      [5, '成功提示承诺的内容和系统状态一致吗？'],
      [55, '从点击增长能推断出更信任吗？'],
    ],
  ],
  [
    '不好用',
    [
      '难用',
      '不好用',
      '不好操作',
      '容易误触',
      '没反应',
      '不知道怎么点',
      '不会用',
      '不知道怎么用',
      '操作复杂',
      '很麻烦',
      '不好点',
      '太复杂',
      '点不到',
      '找不到',
      '点了没反应',
    ],
    [
      [27, '入口名能预测点开后的内容吗？'],
      [31, '看起来能点的位置，真的可以操作吗？'],
      [32, '操作之后有可见的状态变化吗？'],
      [46, '点不中，还是没有找对？'],
    ],
  ],
  [
    '信息太少',
    [
      '太空',
      '信息少',
      '信息太少',
      '空旷',
      '太稀疏',
      '很空',
      '信息密度太低',
      '文字太少',
      '低密度',
      '内容太少',
      '太松',
      '密度太低',
      '留白太多',
      '信息密度低',
      '效率低',
    ],
    [
      [15, '每屏能完成几次有效比较？'],
      [30, '重要条件是否散落在不同层级？'],
      [4, '换页时得记住哪些数字？'],
      [28, '重要选项被藏在了哪里？'],
    ],
  ],
  [
    '看不清',
    [
      '太小',
      '太浅',
      '灰字',
      '太淡',
      '读起来累',
      '看不清',
      '眼睛累',
      '字小',
      '字号小',
      '文字挤',
      '很费眼',
      '老花',
      '适老',
      '老人',
      '长辈',
    ],
    [
      [22, '文字放在实际背景上，还能看出足够的明暗差吗？'],
      [16, '缺的是可读的字号，还是标题与正文的差别？'],
      [17, '读完一行，还能轻松找到下一行的开头吗？'],
      [47, '放大字号以后，价格和单位会分开吗？'],
      [50, '本人能否独立读完并更改选择？'],
    ],
  ],
  [
    '像 AI 生成的',
    ['像ai', '太像ai', 'ai味', 'ai生成', '太像人工智能', '千篇一律', 'ai生成的'],
    [
      [56, '怎样约束 Codex 的改动范围？'],
      [36, '是否存在多套只差一点的数值？'],
      [43, '品牌辨识度来自哪里？'],
      [58, '能否在改动后复测其他组件？'],
    ],
  ],
]
export const normalize = (s: string) => s.toLowerCase().replace(/[\s《》「」“”"'，。？?!、·]/g, '')
export const alternateNames: Record<string, string[]> = {
  字号体系: ['Typography Scale', '字号阶梯', '排版尺度', '字号比例'],
  冷暖色: ['色温', '色彩温度', '冷色', '暖色'],
  亮度对比: ['文字对比度', '色彩对比度', '颜色对比', 'WCAG', '对比度'],
  设计令牌: ['设计Token', '设计变量', '设计标记'],
  语义令牌: ['语义Token'],
  组件令牌: ['组件Token'],
  字重: ['字体粗细'],
  信息架构: ['IA'],
  网格系统: ['栅格', '栅格系统', 'Grid'],
  接近性: ['邻近原则', '接近原则'],
  留白: ['负空间', 'Negative space'],
  视觉校正: ['光学校正', '视觉补偿'],
  视觉显著性: ['显眼', '醒目'],
  操作反馈: ['即时反馈'],
  系统状态可见性: ['状态反馈'],
  示能符: ['操作暗示', '可点击提示'],
  可供性: ['可操作性'],
  内容重排: ['自适应文字', '文字重排'],
  触控目标: ['点击热区', '触控区', '点击区域', '点按目标', '热区'],
  屏幕阅读器: ['读屏', 'VoiceOver', 'TalkBack'],
  视觉回归测试: ['截图测试', '快照对比'],
  费茨定律: ['菲茨定律', 'Fitts'],
  希克定律: ['席克定律', 'Hick'],
  组件属性: ['props'],
  异常路径: ['异常流程'],
  信息密度: ['太空', '太挤'],
  视觉噪声: ['视觉噪音'],
}
export function termMatch(term: Term, q: string) {
  const query = normalize(q)
  const group = alternateNames[term.cn] || []
  if (!query) return true
  return (
    [term.cn, term.en, term.plain, ...group].some((h) => normalize(h).includes(query)) ||
    [term.cn, term.en, ...group].some((h) => normalize(h).length >= 3 && query.includes(normalize(h)))
  )
}
export function topicFor(q: string) {
  const value = normalize(q)
  if (!value || terms.some((t) => normalize(t.cn) === value || normalize(t.en) === value)) return
  const explicit = topics.find((row) => value === normalize(row[0]))
  if (explicit) return explicit
  return [...topics]
    .reverse()
    .find(([name, aliases]) => [name, ...aliases].some((a) => value.includes(normalize(a))))
}
const haystack = units.map((u) =>
  [
    u.title,
    u.page,
    u.goal,
    u.question,
    modules[moduleId(u.id)][0],
    ...products[u.product].slice(0, 2),
    ...u.concepts.flatMap((t) => [t.cn, t.en, t.plain, ...(alternateNames[t.cn] || [])]),
    u.engineering,
    u.challenge,
  ].map(normalize)
)
export const matches = (u: Unit, query: string) =>
  !query || haystack[u.id - 1]?.some((s) => s.includes(normalize(query)))
export const levels = ['观察差异', '追溯原因', '诊断问题', '比较取舍', '综合评审']
export const checkNames = ['客观测量', '人工判断', '用户验证']

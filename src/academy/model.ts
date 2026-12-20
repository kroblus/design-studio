// 固定编号便于在课程、练习、评审与旧版记录之间定位。
export type Product = 'care' | 'reader' | 'shop' | 'tool' | 'desk' | 'social'
export interface Concept {
  cn: string
  en: string
  plain: string // 用日常语言解释
  paragraph: string // 真实的评审段落，需原样使用 cn
  unpack: [string, string][] // 段落中原文短语 → 通俗拆解
  distinguish: string // 与另一个概念的边界或误用
  request: string // 具体到场景的开发需求
}
export interface Source {
  type: string
  title: string
  url: string
  scope: string
}
export interface Unit {
  id: number
  title: string
  product: Product
  page: string
  goal: string
  question: string
  change: string // 对照实验中到底动了什么
  findings: [string, string] // A/B 两个方案的机制、代价和适用情境
  concepts: Concept[]
  theory: [string, string][] // 有逻辑递进的小标题+段落
  connects: [number, string][] // 关联课程及为什么
  prerequisite?: [number, string]
  engineering: string // 结合开发经验和技术限制
  code: string // 真实代码片段
  challenge: string // 改变初始约束后的迁移任务
  counter: string // 反例或被忽视的边界
  checks: [string, string, string] // 客观测量、人工判断、用户验证
  example: string // 对 challenge 的一份可执行需求
  references: (string | Source)[]
}
export interface SceneProps {
  id: number
  variant: 0 | 1
  stress: boolean
}
export interface Brief {
  id: string // e.g. care-1
  product: Product
  title: string
  page: string
  role: string // 目标用户和任务
  constraints: string[] // 真实业务/工程约束
  prompt: string // 不提示答案的诊断任务
  units: number[] // 相关课程号
  evidence: string[] // 作答后揭示专家观察
  hypothesis: string // 可证伪的猜想及另一种解释
  proposals: [string, string] // 两种可行改法，适用边界和代价
  surprise: string // 二次变化约束
  response: string // 回应约束的解法
  acceptance: [string, string, string] // 测量/人工/用户
}
export interface Project {
  id: string // e.g. care-p1
  product: Product
  title: string
  task: string
  inspect: string[] // 关联的 Brief.id，2-4 个，均为本产品
  constraints: string[]
  handoff: string[] // 需要交付的设计与工程任务
  conflict: string // 组织、数据或用户目标冲突
  sample: string // 贯穿约束的评审报告范例
  verify: [string, string, string]
}

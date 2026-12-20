// Measurements belong to a review, never to the study archive.
export type Point = { x: number; y: number }
export type Area = { left: number; top: number; right: number; bottom: number }
export type Trial = {
  point: Point | null
  milliseconds: number
  width: number
  height: number
  invited: boolean
  input: '键盘' | '指针' | '未选'
}
export type Condition = { areas: Area[]; trials: Trial[] }
export type Round = { question: string; original: Condition; revision: Condition }
export type FirstClick = Round & { past: Round[] }
export const conditions = ['original', 'revision'] as const
export const labels = { original: '修改前', revision: '修改后' }
export const blank = (): Condition => ({ areas: [], trials: [] })
export const newRound = (): FirstClick => ({ question: '', original: blank(), revision: blank(), past: [] })
export function archive(previous: FirstClick | undefined, replacing = false) {
  if (!previous) return undefined
  const { question, original, revision, past } = previous
  const retired = { question, original: replacing ? blank() : original, revision }
  return {
    question: replacing ? question : '',
    original: replacing ? original : blank(),
    revision: blank(),
    past: conditions.some((key) => retired[key].trials.length) ? [retired, ...past] : past,
  }
}
export const within = (areas: Area[], p: Point | null) =>
  !!p && areas.some((b) => p.x >= b.left && p.x <= b.right && p.y >= b.top && p.y <= b.bottom)
export const rectangle = (a: Point, b: Point): Area => ({
  left: Math.min(a.x, b.x),
  top: Math.min(a.y, b.y),
  right: Math.max(a.x, b.x),
  bottom: Math.max(a.y, b.y),
})
export const rate = (n: number, total: number) =>
  total ? n + ' / ' + total + '（' + Number(((100 * n) / total).toFixed(1)) + '%）' : '暂无可计算的试次'
export const time = (ms: number) => (ms >= 100 ? (ms / 1000).toFixed(1) + ' 秒' : '少于 0.1 秒')
export const pointName = (point: Point | null) =>
  point ? point.x.toFixed(1) + '% × ' + point.y.toFixed(1) + '%' : '主动结束'
export function stats(c: Condition, invited: boolean) {
  const trials = c.trials.filter((t) => t.invited === invited)
  const clicks = trials.filter((t) => !!t.point)
  const ms = clicks.map((t) => t.milliseconds).sort((a, b) => a - b)
  const n = ms.length
  const hit = clicks.filter((t) => within(c.areas, t.point)).length
  return {
    total: trials.length,
    hit,
    clicks: n,
    noClick: trials.length - n,
    median: n ? time((ms[Math.floor(n / 2)] + ms[Math.floor((n - 1) / 2)]) / 2) : '无点击',
  }
}
const summary = (round: Round, details = false) => {
  const lines: string[] = []
  for (const id of conditions) {
    const version = round[id]
    if (!version.trials.length) continue
    lines.push('', '### ' + labels[id], '')
    version.areas.forEach((a, i) =>
      lines.push(
        '- 有效区域 ' +
          (i + 1) +
          '　左上 ' +
          pointName({ x: a.left, y: a.top }) +
          '，右下 ' +
          pointName({ x: a.right, y: a.bottom })
      )
    )
    for (const invited of [false, true]) {
      const r = stats(version, invited)
      if (!r.total) continue
      lines.push(
        '',
        (invited ? '受邀测试' : '本人演练') +
          '　全部试次首点命中 ' +
          rate(r.hit, r.total) +
          '，其中主动结束 ' +
          r.noClick +
          ' 次。只看有点击的试次，命中 ' +
          rate(r.hit, r.clicks) +
          '。有点击的试次用时中位数为' +
          r.median +
          '。'
      )
      if (details)
        version.trials
          .filter((t) => t.invited === invited)
          .forEach((trial, i) =>
            lines.push(
              '- ' +
                (i + 1) +
                '　' +
                (trial.point
                  ? (within(version.areas, trial.point) ? '命中' : '未命中') + '（' + trial.input + '）　'
                  : '') +
                pointName(trial.point) +
                '　' +
                time(trial.milliseconds) +
                '　显示 ' +
                trial.width +
                ' × ' +
                trial.height +
                ' CSS px'
            )
          )
    }
  }
  return lines.length ? ['', '任务　' + round.question, ...lines] : []
}
export function printTrials(test?: FirstClick, details = false) {
  if (!test) return ''
  const lines = summary(test, details)
  if (details)
    test.past.forEach((r, i) => lines.push('', '## 归档记录 ' + (test.past.length - i), ...summary(r, true)))
  if (!lines.length) return ''
  return [
    '## 静态截图首点记录',
    ...lines,
    '',
    '坐标以截图左上角为原点，依次为向右和向下的百分比。每次展示任务后的首次落点在预设区域内计一次命中。主动结束计入全部试次，排除在有点击的试次之外。计时从显示截图到点击或主动结束，含滚动时间。',
    '按本人演练和受邀测试分别记录。试次可能来自同一个人。图片缩放、设备和先后顺序都会影响结果。首点表现不能说明最终任务成功或总体用户偏好。',
  ].join('\n')
}

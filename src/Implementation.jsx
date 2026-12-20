import React from 'react'
// Small code readings. These illustrate one decision, not a full component contract.
const notes = [
  ([size]) => [
    '.result { font-size: ' + size / 16 + 'rem; line-height: 1.45; }',
    '这里按根字号 16 px 换算。用 rem 让字跟随根字号再试一次，观察放大后是否挤压咨询按钮。',
  ],
  ([inside, outside]) => [
    '.group { display: grid; gap: ' + inside + 'px; }\n.group + .group { margin-top: ' + outside + 'px; }',
    '组内与组间分开命名。注意标题和段落的浏览器默认外边距，不要把它们漏算在内。',
  ],
  ([a]) => [
    '.row { display: flex; gap: 8px; ' +
      ['', 'justify-content: space-between;', 'flex-direction: column;'][a] +
      ' }\n.price { font-variant-numeric: tabular-nums; flex-shrink: 0; }',
    '等宽数字让同位数的金额占用相同宽度。具体字体要支持这个属性，还要验证不同位数与货币单位。',
  ],
  ([a, h, s, l]) => [
    ':root { --accent: hsl(' +
      h +
      ' ' +
      s +
      '% ' +
      l +
      '%); }\n.pay { background: ' +
      (a ? 'var(--accent)' : '#545456') +
      '; color: white; }',
    '这里只展示按钮取值。把颜色按作用命名还要检查每个前景与背景组合，尤其是按下、聚焦和禁用状态。',
  ],
  ([a, b]) => [
    '.body { color: rgb(' + [a, a, a].join(' ') + '); background: ' + (b ? '#181818' : '#ffffff') + '; }',
    '使用最终合成后的颜色。若存在透明度、照片或渐变背景，应取实际文字区域中最不利的组合进行检查。',
  ],
  () => [
    '<span aria-hidden="true" class="dot"></span>\n<span>已确认</span>',
    '圆点只是冗余的颜色提示，文字负责传达状态。请让所有状态都有可读的文字。',
  ],
  ([height, size, space]) => [
    '.article { font-size: ' +
      size / 16 +
      'rem; line-height: ' +
      height +
      '; letter-spacing: ' +
      space +
      'px; }',
    '无单位的行高按当前字号计算。对照长段中文、英文缩写和含数字的日期，检查换行。',
  ],
  ([weight, size]) => [
    '.article h2 { font-size: ' + size / 16 + 'rem; font-weight: ' + weight + '; }',
    '先用标题元素建立文档结构，再设置样式。设备缺少某一字重时，浏览器会选择可用字重。',
  ],
  ([a, b]) => [
    '.notice { font-size: ' +
      b / 16 +
      'rem; height: ' +
      (a ? 'auto' : '110px') +
      '; overflow: ' +
      (a ? 'visible' : 'hidden') +
      '; }',
    '固定高度配合隐藏溢出，是这里故意留下的反例。实际开发优先让正文撑开高度，操作区跟随内容排列。',
  ],
  ([a]) => [
    '<a href="/institutions">' + (a ? '找养老机构' : '资源中心') + '</a>',
    '改名后核对跳转目的地、界面标题和读屏名称，避免只换了文案却把用户送到综合服务页。',
  ],
  () => [
    '<details>\n  <summary>服务偏好（选填）</summary>\n  <!-- 饮食与活动选项 -->\n</details>',
    '原生展开元素可以响应键盘操作。如果由 React 管理条件渲染，注意折叠后子组件卸载可能清空输入。',
  ],
  ([a]) => [
    '.record { min-height: ' + a + 'px; box-sizing: border-box; }',
    '实验用固定高度便于计算。实际数据有长标题和多语言，使用最小高度，允许行随内容增长。',
  ],
  ([a, r]) => [
    ':root { --radius-action: ' + r + 'px; }\n.edit { border-radius: var(--radius-action); }',
    '变量保存决定，组件保存结构与行为。检查其他实例有没有被局部样式覆盖，再核对禁用和聚焦样式。',
  ],
  ([a]) => [
    '.day { inline-size: ' + a + 'px; block-size: ' + a + 'px; padding: 0; }',
    '尺寸指真实按钮外框。当前数值只是实验参数，不等于推荐值。可以用浏览器的元素检查器核对最终边界。',
  ],
  () => [
    '<button disabled={pending}>提交预约</button>\n<p role="status">{message}</p>',
    '状态区域预先存在，操作后更新文字。禁用按钮只能减少重复点击，服务端还要能识别重复请求。',
  ],
  () => [
    'const copy = { title, time, address, host, action }',
    '把事实字段与表达语气分开管理。接待人为空时不要凭空补名字，给出可核对的实际联系方式。',
  ],
  ([a]) => [
    '.quote { font-family: ' + (a ? '"Songti SC", SimSun, serif' : 'system-ui, sans-serif') + '; }',
    '字体栈由前往后尝试。跨平台检查中文、标点和数字的实际渲染，不要假设每台设备都有宋体。',
  ],
  () => [
    'const fee = { amount, unit, includes, excludes, source, updatedAt }',
    '为价格范围和依据留出数据字段。缺失不等于免费，前端应显示「待确认」或提供核实途径。',
  ],
]
export default function Implementation({ id, values }) {
  const [example, detail] = notes[id](values)
  return (
    <details className="implementation">
      <summary>在代码里看这个决定</summary>
      <pre dir="ltr">
        <code>{example}</code>
      </pre>
      <p>{detail}</p>
      <small>局部实现示意，用于理解约束，数值需结合产品验证。</small>
    </details>
  )
}

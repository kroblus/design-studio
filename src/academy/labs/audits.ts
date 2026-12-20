export type Audit = {
  label: string
  topic: string
  page: string
  instruction: string
  stress: string
  diagnose: string
  ask: string
  risk: string
  snippets: [string, string]
  checks: [string, string, string]
  related: number[]
}
const audits: Audit[] = [
  {
    label: '报价摘要',
    topic: '容器层级',
    page: '家属能把报价与未含项联系起来吗？',
    instruction: '“把收费详情做得有品质一点，每个部分用统一卡片。”',
    stress: '追加一次性押金',
    diagnose:
      '生成的组件按字段重复套卡片。外框、内框和等距标题让所有字段像同级节点。读者需要自行把“起价”与“护理另计”拼起来。减少一层容器并用间距表达归属，可让构成关系更直观。',
    ask: '保留价格、单位与所有附加条件。在 FeeSummary 内将月费和未含项放入同一语义组，押金独立列出，保留一次性标注。调整间距与标题层级，不触碰计算函数。',
    risk: '如果各费用独立选择、带有不同操作，分开容器仍可能更好。先看它们需要被合并理解还是独立操作。',
    snippets: [
      'fields.map(f => (\n  <Panel key={f.id} title={f.label}>{f.value}</Panel>\n))',
      '<section aria-label="基础月费">\n  <Price value={monthly} unit="月起" />\n  <p>{exclusions}</p>\n</section>\n{deposit != null && <Deposit amount={deposit} />}',
    ],
    checks: [
      '逐个核对接口中的金额和附加条件，押金为 0 仍应显示。',
      '检查护理费说明和月费之间的空隙是否小于两个收费组之间的空隙。',
      '请家属复述哪些钱每月交、哪些只交一次，记录漏项。',
    ],
    related: [3, 6, 12, 44],
  },
  {
    label: '结算操作',
    topic: '强调过多',
    page: '所有按钮都很醒目，哪个会真的付款？',
    instruction: '“把购买流程做得更有活力，提高转化。”',
    stress: '优惠券尚未使用',
    diagnose:
      '把语义不同的动作都渲染成饱和填充按钮，导致不可逆操作和编辑动作互相争夺焦点。未用优惠券是应看清的条件，首先应交代它对实付价的影响。',
    ask: '让修改地址和选择优惠券保留可识别的文本操作。付款按钮显示当前实付金额。未应用的券明确说明未抵扣，变更后同时刷新摘要与付款按钮，保留原结算逻辑。',
    risk: '若付款前必须补齐地址，就让补地址成为当前主操作。不能固定把付款做成最强的一项。',
    snippets: [
      'actions.map(a => <Button key={a.id} tone="primary" {...a} />)',
      '<Button tone="secondary" onClick={edit}>修改地址</Button>\n<ApplyCoupon />\n<Button disabled={!canPay} tone="primary" onClick={pay}>\n  确认支付 {totalLabel}\n</Button>',
    ],
    checks: [
      '比较初次进入、优惠生效和失效三种金额，核对按钮与请求载荷。',
      '第一次扫读能区分“编辑”和“支付”。说明文字仍然可读。',
      '请用户先改地址再检查优惠，记录第一次点击与最终是否付对金额。',
    ],
    related: [8, 23, 53],
  },
  {
    label: '保存失败',
    topic: '空泛安慰',
    page: '一句“别担心”能说明草稿还在吗？',
    instruction: '“网络错误时给用户一个温暖、人性化的提示。”',
    stress: '本地保存也失败',
    diagnose:
      '温和的语气不能替代状态。接口失败不表示本机一定有副本。“放心重试”若伴随离开页面丢失输入，反而增加操作风险。',
    ask: '分别说明网络同步和本地写入结果。只在本地事务确认后提示“已保存在本机”。两者都失败时保留内存草稿，提醒离开会丢失，并提供复制或重试路径。',
    risk: '共享设备上保存敏感照护信息需要告知、期限和清理入口。复制前也要提醒剪贴板可能被其他应用读取。',
    snippets: [
      'catch { showToast("别担心，我们会一直陪伴您") }',
      'if (syncFailed) {\n  setStatus(savedHere ? "localOnly" : "memoryOnly")\n  // 不清空用户已填写的内容\n}',
    ],
    checks: [
      '分别注入断网与本地配额不足，确认状态文案与可恢复数据一致。',
      '检查“已保存”是否明确保存到哪里。',
      '让填表者决定是否可以关掉页面，再核对实际恢复结果。',
    ],
    related: [32, 33, 41],
  },
  {
    label: '数据占位',
    topic: '零与缺失',
    page: '价格为零时，页面为什么让人去咨询？',
    instruction: '“所有空值统一兜底，没价格就让用户电话询问。”',
    stress: '出现零元服务',
    diagnose:
      'JavaScript 的逻辑或把 0 和缺失转成了同一个提示。用户由此多了一次咨询，也可能理解成不透明报价。展示要遵循领域含义。',
    ask: '先按接口契约处理 null 和无效值。合法的数字 0 显示 0 元，缺价显示待核实并提供咨询入口。保留计费单位，其他收费项目不跟随推断免费。',
    risk: '若服务端暂用 0 表示待评估，先补充状态字段，禁止由前端单方面重新解释历史数据。',
    snippets: [
      'const label = fee || "请咨询机构"',
      'const label = fee == null\n  ? "待核实 · 请咨询机构"\n  : Number.isFinite(fee) && fee >= 0\n    ? fee + " 元 / 次"\n    : "费用异常，请核实"',
    ],
    checks: [
      '对 null、0、普通正数、负数及非法字符串分别做显示测试。',
      '检查 0 元的范围是否仅指当前一项服务。',
      '请家属解释接送和陪诊的费用，记录是否理解为全部免费。',
    ],
    related: [19, 44, 59],
  },
  {
    label: '移动排版',
    topic: '固定行数',
    page: '把长机构名限制为一行，会隐藏什么？',
    instruction: '“让每张机构卡看上去一样高，布局整齐。”',
    stress: '同名机构的不同分院',
    diagnose:
      '被截掉的尾部恰好是辨认分院的字段。固定行数让间距一致，却让两项无法区分。先找业务唯一标识，再决定截断策略。',
    ask: '允许机构名称按内容换行。分院和区县使用独立可见字段。若需收起次要介绍，提供查看全文入口。保留原有机构 ID 与详情跳转。',
    risk: '长列表放开全部内容会增加滚动成本。可将不影响辨认的简介作为次要信息收起。',
    snippets: [
      '.name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
      '.name { min-width: 0; overflow-wrap: anywhere; }\n.branch { display: block; font-weight: 600; }',
    ],
    checks: [
      '以同名前缀、长英文和大字号测试窄屏，核对分院名可读。',
      '扫过三条同品牌结果，能看出哪一段是区分分院的依据。',
      '给出目标地址，请用户选择正确分院，记录进错详情的次数。',
    ],
    related: [14, 18, 47],
  },
  {
    label: '页面底栏',
    topic: '操作遮挡',
    page: '底部操作区有位置，正文还剩多少？',
    instruction: '“在所有手机上固定底部预约按钮。”',
    stress: '附加条款换成多行',
    diagnose:
      '固定底栏脱离文档流。只按设计稿预留固定高度，文案增长或系统安全区变大后，末尾内容会被挡住，键盘焦点也可能落在看不见的控件上。',
    ask: '让滚动内容与操作区各占一个网格行。底栏随文案增高，计入安全区。小高度下改回文档流，保证所有条件可滚动到可见区域。',
    risk: '常驻动作有利于快速提交，但在需要通读条款时可能诱导略读。观察用户是否了解提交意味着什么。',
    snippets: [
      '.action { position: fixed; inset: auto 0 0; }\n.content { padding-bottom: 48px; }',
      '.screen { min-height: 0; display: grid; grid-template-rows: minmax(0,1fr) auto; }\n.content { overflow: auto; }\n.action { padding-bottom: env(safe-area-inset-bottom); }',
    ],
    checks: [
      '在确定高度的容器内测试长文案、安全区、横屏和软键盘。逐个 Tab 检查焦点位置。',
      '读完最后一行，检查是否被误认成按钮文案的一部分。',
      '请用户在提交前找到取消期限并复述。',
    ],
    related: [14, 47, 48],
  },
  {
    label: '搜索结果',
    topic: '空与失败',
    page: '一次请求失败，为什么被写成没有机构？',
    instruction: '“没有结果时显示一张清爽的空状态页面。”',
    stress: '请求超时',
    diagnose:
      '空数组既是初始值也可能是失败后的兜底。缺少请求状态时，一个漂亮的空界面会暗示附近没有供给，误导用户放弃搜索。',
    ask: '将未请求、加载中、成功有结果、成功为空与失败分别渲染。空结果允许放宽条件，超时保留地区与筛选条件，只提供重试或返回。不要丢弃已核实的历史结果时间。',
    risk: '保留缓存可以减轻等待，但必须标注旧数据时间和核实方式。床位余量可能已经变化。',
    snippets: [
      'return !items.length ? <Empty /> : <Results items={items} />',
      'if (status === "idle") return <SearchGuide />\nif (status === "loading") return <Loading />\nif (status === "error") return <Retry filters={filters} />\nreturn items.length ? <Results items={items} /> : <Empty />',
    ],
    checks: [
      '分别模拟超时和 200 空数组，断言提示、按钮与筛选参数。',
      '检查文案是否越过系统能确认的事实。',
      '让用户说明为什么没有机构出现，观察其下一步是重试还是改筛选。',
    ],
    related: [5, 32, 38],
  },
  {
    label: '申请回执',
    topic: '过早成功',
    page: 'HTTP 请求成功，能不能通知家属出发？',
    instruction: '“提交后做一个精致的成功页，支持加入日历。”',
    stress: '机构仍未确认',
    diagnose:
      '生成的实现把请求成功和业务完成合并成一个状态。相同的对勾与颜色会掩盖时间尚未落实这一关键区别。',
    ask: '以机构返回的业务状态决定标题和可用操作。pending 只说明申请已收到并提供查看进度。confirmed 才允许把明确时段加入到访日历。',
    risk: '若状态回包乱序，前端要核对记录 ID 与版本时间，不能用本地完成动画覆盖更新状态。',
    snippets: [
      'if (response.ok) show("预约成功")',
      'if (!response.ok) return showQueryError()\nconst { state } = await response.json()\nrenderReceipt(state, { calendar: state === "confirmed" })',
    ],
    checks: [
      '覆盖 pending、confirmed、拒绝、超时与迟到的旧回包。',
      '对照标题、辅助说明和按钮，检查承诺是否一致。',
      '让家属根据回执决定是否叫车，追问依据。',
    ],
    related: [5, 38, 51],
  },
  {
    label: '工具栏',
    topic: '图标语义',
    page: '三个相似图标，读出来分别叫什么？',
    instruction: '“工具栏只留图标，把界面做轻一些。”',
    stress: '隐藏图标，只看名称',
    diagnose: '只有图标的控件可能缺少可访问名称。视觉上能推断操作，也不等于读屏用户能区分按钮与当前对象。',
    ask: '使用真实按钮。图标作为装饰隐藏，按钮获得含动作和对象的可访问名称。容易混淆或代价大的动作保留可见文字。',
    risk: '只补 aria-label 不会扩大触控目标，也无法帮助看得见但不认识图标的人。需单独检查命中范围和发现性。',
    snippets: [
      '<button><Trash aria-hidden="true" /></button>',
      '<button aria-label="删除咨询草稿">\n  <Trash aria-hidden="true" />删除\n</button>',
    ],
    checks: [
      '在无障碍树中检查角色、名称和对象，逐一用键盘触发。',
      '移除图标后仍能说明各按钮的用途。',
      '用真实屏幕阅读器让用户保存而非删除草稿，记录歧义。',
    ],
    related: [31, 46, 49],
  },
  {
    label: '组件维护',
    topic: '局部漂移',
    page: '同一种“编辑”，为什么长成三种样子？',
    instruction: '“按每个模块的视觉效果单独调一下按钮。”',
    stress: '更换品牌色',
    diagnose:
      '页面局部覆盖颜色、圆角和图标间距，使相同动作产生了不必要的差异。主题变化时其中两处还保留旧色。先看是否为同一语义，再决定是否统一。',
    ask: '将三个普通编辑入口收敛为 EditAction。共享形状与交互状态，从语义令牌读取颜色。只有场景真的改变重要性时才使用变体。',
    risk: '视觉统一不能抹掉权限差异。不可编辑的记录需要解释原因和可走的路径。',
    snippets: [
      '<button style={{ color: "#176854", borderRadius: 12 }}>编辑</button>',
      '<EditAction subject={item.id} onEdit={startEdit} />\n/* .edit { color: var(--action-secondary); } */',
    ],
    checks: [
      '变更主题令牌后比较三个入口的计算样式，包含聚焦和禁用态。',
      '逐一核实编辑的行为是否真的相同。',
      '让用户跨三个模块修改资料，观察是否需要重新探索入口。',
    ],
    related: [36, 40, 42],
  },
  {
    label: '筛选条件',
    topic: '折叠残留',
    page: '收起高级设置，结果为什么还只有一家？',
    instruction: '“把高级选项都折叠，减少首页信息量。”',
    stress: '上次保存了偏好',
    diagnose:
      '折叠只是隐藏控件，状态依然在请求里生效。用户看不到条件，也不知道如何清除，会把供给变少归因于系统没有结果。',
    ask: '保留高级区域的折叠状态。把已生效条件摘要显示在结果上方，允许逐项清除并同步请求参数。处理快照恢复与返回页面。',
    risk: '过多摘要也会挤占内容。可显示数量和最影响结果的条件，保证一次操作能查看完整清单。',
    snippets: [
      '{open && <AdvancedFilters value={filters} />}',
      '<ActiveFilters value={applied} onRemove={removeFilter} />\n{open && <AdvancedFilters value={draft} />}',
    ],
    checks: [
      '从缓存恢复、收起、移除和返回后，逐项核对请求与可见条件。',
      '看标题和摘要能否解释结果范围。',
      '请用户找出限制来源并恢复完整列表，记录是否需要帮助。',
    ],
    related: [28, 29, 54],
  },
  {
    label: '列表重排',
    topic: '选择错位',
    page: '选中的人没变，为什么操作对象变了？',
    instruction: '“把高优先级记录自动排到最前，保留勾选状态。”',
    stress: '重新排序',
    diagnose:
      '把数组位置当成选择身份，重排后第一格仍被选中，但原始记录已经换了。视觉上保留勾选和业务上保留对象是两件事。',
    ask: '列表键与已选集合统一使用稳定的记录 ID。排序后根据 ID 渲染勾选与批量操作数量。若原记录已删除，明确提示并剔除无效项。',
    risk: '只改 React 的 key 不能修复存放索引的业务状态。服务端提交时还要校验对象是否有效及当前权限。',
    snippets: [
      'rows.map((row, i) => <Row key={i} checked={indexSet.has(i)} />)',
      'rows.map(row => (\n  <Row key={row.id} checked={idSet.has(row.id)} />\n))',
    ],
    checks: [
      '依次选择、重排、过滤和删除，比较勾选记录 ID 和最终载荷。',
      '观察重排后能否发现选中项的新位置。',
      '让值班人员选定两项后插入一条紧急记录，观察是否复核、误操作。',
    ],
    related: [35, 57, 60],
  },
]
export default audits

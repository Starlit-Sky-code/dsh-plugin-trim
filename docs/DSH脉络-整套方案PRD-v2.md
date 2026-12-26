# 脉络 Threadline：DSH 上下文与复盘插件整套方案 PRD

**文档版本**：v2.0  
**创建日期**：2026-12-26  
**项目代号**：Threadline  
**中文名 / 插件显示名**：脉络  
**英文名 / npm 包名**：`dsh-threadline`  
**状态**：待评审（功能范围、技术路线已成型，开放问题见第 19 章）  
**目标读者**：独立开发者 / Claude Code 等 AI 编程工具  
**适用宿主**：DeepSeek Harness（DSH）0.2.x，Web 与 Desktop（实际 `engines.dsh` 范围在探针周确定）

> 本文档是 dsh-threadline 的唯一设计依据。功能、数据、接口、验收标准以本文档为准；与本文档冲突的实现视为缺陷。

---

## 0. 一页摘要

**一句话定位**：脉络把「聊前选上下文、聊后收脉络、年末看自己」接成一条线。

**宣传主句**：**聊前有上下文，聊后有脉络。**

**副句**：把散落在会话里的背景、决定和进度，接成一条线。

**为什么叫「脉络」**：上下文是脉络，阶段成果是脉络，一年的工作也是脉络。旧名「阶段报告」只描述了一个文档类型，用户记不住它和上下文、年度回顾的关系；「脉络」把三个场景收在同一个隐喻里。

### 0.1 三个记忆点（宣传点）

| 记忆点 | 用户听到什么 | 产品里是什么 |
| :--- | :--- | :--- |
| **少解释一遍** | “新会话不用从头讲背景，今天要带什么上下文，我自己选。” | 上下文方案：展示可注入项与 token 估算；极简 / 标准 / 完整 3 预设 + 自定义；对话前预览并应用 |
| **关掉窗口也不丢线头** | “这段聊完了，它帮我留 3 行；跨会话还能拼成一份阶段脉络。” | 对话收尾：安静提醒、3 行摘要、追加到阶段脉络；阶段脉络带证据、可编辑、可导出 |
| **一年不是一团聊天记录** | “我到底做了什么、什么时候最专注、常用什么工具，看得见。” | 年度报告：本地统计、时间线、年度之最、4 套主题、PNG 长图与 Markdown |

### 0.2 直接可用的宣传文案

- **10 秒版**：聊前选上下文，聊后收脉络，年末看自己。
- **30 秒版**：你不需要又一个日报插件。脉络在对话前帮你选好这次要带的上下文，对话后把零散的收尾留成 3 行，阶段结束把多条会话拼成有证据的脉络，年末再把这些线头变成一份能分享的年度报告。数字本地算，AI 只负责写叙述。
- **社交版**：不是又一个日报：它先帮你少解释一遍，再帮你记住做过什么。
- **README 首屏副标题**：本地优先的 DSH 上下文与复盘插件：聊前有上下文，聊后有脉络，年末有报告。

### 0.3 和现有插件的区别

| 现有方向 | 它们解决什么 | 脉络不重复什么 |
| :--- | :--- | :--- |
| `dsh-work-summary` 等定时报告 | 按工作区/时间生成日报、周报、月报 | 不做“又一个定时日报”；脉络从**对话前上下文**开始，阶段脉络由用户按会话/时间范围发起 |
| `dsh-progress-reporter` 等实时进度 | 长任务提醒、进度面板 | 不做实时进度条；脉络处理的是**结束后的沉淀** |
| 上下文用量/知识图谱 | 展示调用轨迹、用量、图谱 | 不只给数字，还给**可勾选的上下文方案**和**阶段/年度产出** |
| 批注/思维树 | 划句、思维外显 | 不碰批注与思维树，专注“上下文 → 阶段 → 年度”的纵向链路 |

**结论**：不做“又一个进度条”，做「上下文方案 + 阶段脉络 + 年度报告」的一条纵向链路：年度报告负责拉新，上下文方案负责留存，阶段脉络负责沉淀。

### 0.4 为什么现在做（2026-12-26 检索结论）

- 报告/进度类已有 `dsh-work-summary`、`dsh-progress-reporter` 等，但都偏“定时工作区日报”或“实时进度”，没有“对话前上下文方案 + 跨会话阶段脉络 + 年度报告视觉化”的组合。
- 思考/批注类已有 `dsh-jev-thinkout`、`dsh-mindmark`、`dsh-annotate`、`dsh-marginalia`、`dsh-plugin-mind-tree`、`dsh-knowledge-graph` 等，赛道较挤；我们不碰批注与思维树。
- 悬浮球、进度条、密码管理器、3D 均为拥挤或高门槛赛道，已排除。
- 现在是 12 月底，“2026 年度报告”是天然的传播节点，适合作为冷启动钩子。
- npm 名称探测（2026-12-26）：`dsh-threadline` 未被占用。

**MVP 顺序**：年度报告（传播）→ 上下文方案（留存）→ 阶段脉络（沉淀）→ 对话收尾（顺带）。

---

## 1. 背景与机会

### 1.1 用户痛点

1. **上下文黑盒**：DSH 界面上能看到“上下文注入 · ~/.dsh/AGENTS.md”“上下文注入 · @deepseek-ai/dsh-system-prompt”“上下文注入 · skill-catalog”等条目，但普通用户不知道这次到底注入了什么、占多少 token、要不要换一种配比。
2. **重复造轮子**：每个新会话都要重新解释项目背景，重复思考、重复等待、重复花 token（用户原始笔记：“解决 DSH 重复造轮子，减少重复思考，省成本、时间，实现 DSH 自迭代”）。
3. **阶段无复盘**：一段工作做完后，产出、关键决策、阻塞、未完成事项散落在多条会话里，“上次做到哪了”只能靠翻记录。
4. **年终无载体**：重度用户用了一年 DSH，没有年度回顾；有表达欲但缺一个“好看、可分享”的产物。

### 1.2 目标用户

| 角色 | 说明 | 核心需求 |
| :--- | :--- | :--- |
| 重度 DSH 使用者（主） | 每天多会话、多工作区，独立开发者、写作者、研究者 | 少重复解释背景、阶段成果可回溯、年终有回顾 |
| 轻度 DSH 使用者（次） | 偶尔用 DSH 完成单个任务 | 一键生成阶段脉络，导出 MD |
| 分享接收者（导出物） | 看到 PNG/MD 报告的人 | 可读、好看、有数据来源 |

单机本地插件，无账号体系、无多租户。

### 1.3 产品目标（目标值，非既成事实）

| 指标 | 30 天目标 | 说明 |
| :--- | :--- | :--- |
| GitHub Star | 首月 300+ | 年度报告 + 传播素材驱动 |
| npm 周下载 | 首月 500+ | 主要来自分平台分享帖 |
| 年度报告完成率 | ≥ 60%（打开即完成生成） | 打开插件后完成年度报告生成的比例 |
| 阶段脉络复用率 | ≥ 25% | 生成阶段脉络的用户中再次生成的比例 |
| 上下文方案使用率 | ≥ 20% | 安装用户中启用过任意上下文方案的比例 |

> 本地插件默认不上报任何数据；以上指标仅通过 npm 下载量、GitHub Star/Issue 与用户主动反馈估算。

---

## 2. 产品定义与原则

**中文名**：脉络  
**英文名 / npm 包名**：Threadline / `dsh-threadline`  
**Slogan**：**聊前有上下文，聊后有脉络。**

**设计原则**：

1. **Local-first**：所有数据读写在本机；默认不发任何网络请求。
2. **可验证**：报告中的每条事实尽量附证据（会话/消息/文件路径）；推断内容显式标注“推测”。
3. **不喧宾夺主**：不做常驻悬浮球、不抢输入框焦点、不改主对话内容。
4. **可逆**：所有写入（报告、设置、长期偏好）可查看、可删除；写 AGENTS.md 必须用户确认并留受管区块。
5. **确定性优先**：统计数字本地计算；LLM 只负责写叙述与归类，不负责编造数字。
6. **一条线**：上下文方案、阶段脉络、年度报告共享同一套数据与同一套“从事实到叙述”的生成管线，不做三个互不相干的工具。
7. **中文优先，中英双语**：默认跟随 DSH 语言设置。

**不做什么（V1 明确排除）**：

- 不做实时进度条、跨窗口通知、悬浮球。
- 不做密码管理、云同步、团队协作。
- 不替用户修改官方系统提示词；只在宿主允许的范围内注入插件自己的上下文块。
- 不把数据上传到任何自建服务器。

---

## 3. 功能范围与优先级

| 模块 | V1.0（P0，必须） | V1.1（P1，接着做） | V2（P2，规划） |
| :--- | :--- | :--- | :--- |
| 年度报告 | 2026 年度统计（本地计算）、4 套主题、场景式浏览动画、PNG 长图与 Markdown 导出 | 年度关键词云、AI 年度人格/评语（可关闭）、竖版分享海报 | 往年回顾、年度对比、自定义年份 |
| 上下文方案 | 展示可注入项与 token 估算；极简/标准/完整 3 预设 + 自定义方案；对话前应用；注入预览 | 对话后总结提炼卡片；沉淀为长期偏好（写受管区块） | 按任务自动推荐方案、注入效果统计 |
| 阶段脉络 | 手动选会话/时间范围/工作区 → 生成结构化报告；证据引用；编辑；Markdown 导出；列表管理 | 自动阶段发现（按工作区×时间聚类）、复盘提醒 | 团队分享、趋势洞察 |
| 数据与设置 | 数据目录、保留策略、一键删除全部数据、语言/主题/减少动效 | 模型选择、设置导入导出 | — |

**V1 验收总原则**：三个 P0 模块都能在 DSH Web 中完整走通；无网络也能完成年度报告统计与导出（仅无 AI 文案）；数据不足时有明确空状态，不崩溃、不编数据。

---

## 4. 核心用户流程

### 4.1 年度报告

1. 用户打开侧栏「脉络」→ 顶部卡片「2026 年度报告」。
2. 首次点击 → 扫描本地会话（显示进度：已扫描 N 个会话）→ 生成统计（本地）。
3. 进入全屏年度报告：封面 → 数字概览 → 年度时间线 → 年度之最 → 常用工具/工作区 → 年度人格 → 结语。
4. 可切换 4 套主题；可开关“减少动效”。
5. 点「导出」→ 生成长图 PNG（宽 1080）和 Markdown；也可复制分享文案。

**异常**：

- 无任何会话数据 → “还没有可回顾的记录”空状态 + 引导去开始一次对话。
- 会话数据过少（如 < 3 个会话）→ 允许生成，但提示“数据较少，年度报告可能不够丰富”。
- 扫描失败/部分会话文件损坏 → 跳过并提示“已跳过 N 个无法读取的会话”，不阻断。

### 4.2 阶段脉络

1. 侧栏「脉络」→「新建阶段脉络」。
2. 选范围：按工作区筛选 / 按时间范围 / 手动多选会话（列表显示会话标题、时间、消息数、工作区）。
3. 填阶段名（自动建议“工作区名 · 12.20–12.26”）与可选目标。
4. 选模式：「快速（规则+统计）」（无 LLM，秒出）或「深度（LLM 归纳）」（进度提示，可取消）。
5. 生成后进入报告详情：摘要、目标回顾、里程碑、产出物、关键决策、阻塞、未完成/下一步、数据附录。
6. 可编辑文本、对单节重新生成、导出 Markdown、删除。

**异常**：LLM 不可用或超时 → 自动回退到快速模式并提示；会话为空 → 禁止创建并提示；生成中取消 → 标记“已取消”，保留草稿。

### 4.3 上下文方案

1. 输入框左侧出现「上下文」按钮（带当前方案名）。
2. 打开面板：显示官方注入项（只读：系统提示、AGENTS.md、skill-catalog 等，能识别多少显示多少）+ 插件可注入块（阶段摘要、长期偏好、项目笔记）。
3. 选预设或自定义勾选 → 实时显示“预估 token”与预算条 → 点「应用到本会话」。
4. 开始对话；后续每轮由宿主侧在步骤前注入已选中的插件块。
5. 对话后（见 4.4）出现总结卡片。

**异常**：官方注入项无法被插件控制 → 只显示状态并标注“由 DSH 管理”，插件仅控制自己的块；估算不可用 → 显示“估算不可用”。

### 4.4 对话后总结提炼

触发条件（满足任一，且用户未关闭本次会话的提示）：单会话用户消息 ≥ 4 条；或最后一条助手回复后 10 分钟无新消息；或用户手动点「收尾」/输入 `/thread-summary`。

1. 输入框上方出现轻量卡片：“这段聊完了？要收个尾吗？”按钮：生成 3 行摘要｜追加到阶段脉络｜提炼为长期偏好｜不用了。
2. 选「提炼为长期偏好」→ 展示 AI 拟定的 1–5 条偏好（可勾选/编辑）→ 用户确认后写入（V1 写入插件数据；P1 可写 AGENTS.md 受管区块）。
3. 选「不用了」→ 本次会话不再提示。

**原则**：绝不自动写入、绝不自动发消息、绝不打断当前输入；卡片可被 Esc 关闭。

---

## 5. 信息架构与界面设计

### 5.1 入口

| 入口 | 位置 | 说明 |
| :--- | :--- | :--- |
| 脉络主页 | 侧边栏 Page「脉络」 | 脉络列表 + 年度报告入口 + 新建 |
| 上下文 | 输入框左侧按钮「上下文」 | 打开上下文方案面板 |
| 对话后卡片 | 输入框上方 | 总结提炼提示 |
| 设置 | 设置 → 阶段脉络 | 语言、主题、数据、模型、隐私 |

### 5.2 页面清单

| 页面 | 类型 | 路由/挂载 | 关键内容 |
| :--- | :--- | :--- | :--- |
| 脉络主页 | 侧栏页 | sidebar page `threadline` | 年度报告卡片、阶段脉络列表（标题/时间/状态）、新建按钮 |
| 年度报告 | 全屏浮层 | overlay `annual-review` | 场景式报告、主题切换、导出 |
| 新建阶段脉络 | 弹层/向导 | modal `stage-wizard` | 范围选择、命名、模式 |
| 阶段脉络详情 | 侧栏页/浮层 | view `stage-detail` | 结构化内容、证据、编辑、导出 |
| 上下文方案 | 输入框上方浮层 | popover `context-plan` | 注入项、预设、token 估算 |
| 设置 | 设置页 | settings section | 数据、模型、语言、动效、删除 |

### 5.3 年度报告场景（自上而下）

| # | 场景 | 内容 | 动效 |
| :--- | :--- | :--- | :--- |
| 1 | 封面 | “你的 2026 DSH 年度报告”、年份、一句话开场 | 场景淡入、年份数字滚动 |
| 2 | 数字概览 | 对话数、消息数、活跃天数、工具调用数 | 数字 count-up 800ms |
| 3 | 年度时间线 | 12 个月柱状/热力（按活跃天数着色） | 柱体依次生长 |
| 4 | 年度之最 | 最晚的一次、最长的一天、最长连续活跃、最常用的模型 | 卡片翻转/滑入 |
| 5 | 常用工具/工作区 | Top 5 工具、Top 5 工作区 | 横向条渐进 |
| 6 | 年度人格 | 规则版称号（V1，如“夜猫子建筑师”）+ 可选 AI 评语 | 标签盖章动效 |
| 7 | 结语 | 总天数、导出/分享、2027 见 | 粒子/光晕收尾 |

### 5.4 年度报告主题（V1 四套）

| 主题 | 风格 | 主色 | 字体 | 适用 |
| :--- | :--- | :--- | :--- | :--- |
| 胶片年鉴 | 暖色胶片颗粒、幻灯切换 | 米黄/棕 | 衬线中文 | 默认、怀旧 |
| 终端夜航 | 深色终端、等宽、扫描线 | 黑/荧光绿 | 等宽 | 开发者 |
| 手账时光 | 纸纹、胶带、贴纸 | 米白/浅粉 | 圆润中文 | 生活化分享 |
| 极简画廊 | 白底大数字、黑白排版 | 白/黑 | 无衬线 | 简洁晒图 |

所有主题共用同一数据层与场景组件，只切换 CSS 变量（颜色、字体、纹理、转场）与少量装饰组件；支持 `prefers-reduced-motion`。

### 5.5 阶段脉络详情结构

头部：标题、时间范围、工作区标签、会话数、生成时间、模式徽章（快速/AI）。

正文固定 8 节：一页摘要 → 目标回顾 → 里程碑 → 产出物 → 关键决策 → 问题与阻塞 → 未完成与下一步 → 数据附录。

每条结论尾部带证据标记：点击展示来源会话 ID、消息 ID、引文；无证据的条目显示“推测”徽章。

### 5.6 上下文方案面板

- 顶部：当前方案名 + 总预估 token + 预算条（默认预算 8,000 tokens，可配）。
- 列表分组：「官方注入（只读）」「本插件注入（可控）」；每项显示名称、来源、预估 token、开关。
- 底部：预设切换（极简/标准/完整）、保存为自定义方案、应用到本会话。

### 5.7 文案与空状态（示例）

| 场景 | 文案 |
| :--- | :--- |
| 年度报告无数据 | “还没有可回顾的记录。去开启一次对话，明年这里就会有你的年度报告。” |
| 扫描中 | “正在翻你的会话柜… 已扫描 128 / 356 个会话” |
| 阶段脉络会话不足 | “至少选择 1 个有内容的会话才能生成报告。” |
| LLM 不可用 | “AI 归纳暂不可用，已改用规则模式生成，内容仍可编辑。” |
| 上下文预算超限 | “已超出预算约 1,200 tokens，建议关闭 skill-catalog 或缩短阶段摘要。” |

### 5.8 动效与可访问性

- 动画仅用 transform/opacity（GPU），单场景入场 ≤ 600ms，支持跳过。
- 支持“减少动效”开关与系统 `prefers-reduced-motion`。
- 所有交互可键盘完成；颜色对比度 ≥ 4.5:1；主题切换不依赖颜色单一区分。

---

## 6. 技术方案

### 6.1 技术选型（版本锁定）

| 层 | 选择 | 版本 | 理由 |
| :--- | :--- | :--- | :--- |
| 语言 | TypeScript | 5.9.3 | 宿主与客户端同语言，类型共享 |
| 运行时 | Node.js | ≥ 22.19.0（跟随 DSH） | 与现有插件生态一致（dsh-mimaben 等要求 Node 22+） |
| 宿主框架 | `@deepseek-ai/cordis`（宿主提供，作为 peer） | 跟随宿主 | DSH 插件框架 |
| 客户端 | React（复用宿主 React，peer 18.3.1） | 18.3.1 | DSH 客户端为 React 18 |
| 构建（客户端） | Vite | 7.3.8 | 快速、成熟 |
| 构建（宿主） | esbuild | 0.28.2 | 输出 Node ESM，快 |
| PNG 导出 | html-to-image | 2.3.10 | 成熟、纯前端 |
| 图表 | 自研 SVG 组件 | — | 避免重型图表库，样式可控 |
| 动画 | CSS + Web Animations API | — | 零依赖、性能好 |
| 测试 | Vitest + @testing-library/react | 5.1.2 / 16.3.3 | 与 Vite 同源 |
| 存储 | 本地 JSON 文件（无数据库） | — | 轻量、可备份、零运维 |
| 国际化 | 自研字典 | — | 仅中/英，不需要 i18n 库 |

**说明**：不引入任何 UI 组件库、状态管理库、图表库；不引入外部服务 SDK。若后续确需动画库，再评审。

### 6.2 架构图

```
┌──────────────────────── DSH Client (React) ────────────────────────┐
│ 侧栏「脉络」  │ 年度报告 Overlay │ 报告详情 │ 上下文面板 │ 设置      │
│         │  数据请求（同源 fetch，带 x-dsh-threadline 头）          │
└─────────┼──────────────────────────────────────────────────────────┘
          │ 本地 HTTP/RPC（host 注册）
┌─────────▼──────────────── DSH Host (Node / cordis) ────────────────┐
│ 路由层 routes/                                                     │
│  ├─ AnnualService   年度统计、场景数据、导出数据                    │
│  ├─ ReportService   阶段脉络 CRUD、生成任务                        │
│  ├─ ContextService  上下文源枚举、方案、注入                       │
│  ├─ DistillService  对话后提炼                                     │
│  └─ JobQueue        单并发任务队列（生成/扫描）                    │
│ 数据层                                                             │
│  ├─ SessionSource   ← DSH 会话数据（适配器，T2）                   │
│  ├─ WorkspaceSource ← 文件/工作区（适配器，T2）                    │
│  ├─ ContextSource   ← 官方上下文项（只读，T1）                     │
│  └─ Store           本地 JSON 存储（$DSH_HOME/plugin-data/...）    │
│ AI 层 Narrator：调用用户已配置的 DSH 模型路由（T5），失败降级       │
│ 钩子：agent/pre-step（注入）、turn/end 或空闲事件（总结提示，T3）   │
└────────────────────────────────────────────────────────────────────┘
```

### 6.3 宿主侧模块职责

| 模块 | 职责 |
| :--- | :--- |
| `session-source` | 列出会话、读取消息/工具调用/token 用量；增量索引；容错跳过坏文件 |
| `stats-engine` | 纯函数：按年/月/日/小时聚合，年度指标计算，阶段数据聚合 |
| `annual-service` | 年度报告数据组装、AI 评语（可选）、导出数据 |
| `report-service` | 阶段脉络创建、生成（快速/AI）、编辑、删除、导出 Markdown |
| `context-service` | 枚举上下文源、方案 CRUD、估算、应用方案、`agent/pre-step` 注入 |
| `distill-service` | 触发判定、摘要/偏好拟稿、确认后写入 |
| `narrator` | LLM 调用封装（分块/重试/超时/脱敏/JSON 校验/降级） |
| `job-queue` | 串行队列、取消、状态持久化、超时控制 |
| `store` | 读写 `$DSH_HOME/plugin-data/dsh-threadline/`；原子写入（临时文件 + rename） |

### 6.4 客户端模块职责

| 模块 | 职责 |
| :--- | :--- |
| `ThreadlineHome` | 阶段脉络列表、年度卡片、新建入口 |
| `AnnualReview` | 场景渲染、主题切换、数字动画、导出 PNG/MD |
| `ReportWizard` | 范围选择、命名、模式选择 |
| `ReportDetail` | 结构化渲染、证据弹层、编辑、重生成单节 |
| `ContextPlanPanel` | 源列表、开关、预设、token 预算条 |
| `DistillCard` | 对话后提示、偏好确认 |
| `SettingsSection` | 设置、数据管理、隐私说明 |
| `charts/` | 自研 SVG：柱状、热力、环图 |
| `theme/` | 4 套主题 CSS 变量与装饰组件 |

### 6.5 数据来源与关键验证项（第 1 周必须先做探针）

| 编号 | 依赖能力 | 方案 A（优先） | 方案 B（回退） | 影响 |
| :--- | :--- | :--- | :--- | :--- |
| T1 | 读取官方注入项/控制注入 | 宿主上下文 API/配置读取 | 仅展示已知条目；只注入插件自己的块 | 上下文面板的可控范围 |
| T2 | 会话、消息、token 数据 | DSH 会话 API | 读 `$DSH_HOME` 会话文件（格式适配） | 年度/阶段脉络数据完整度 |
| T3 | 对话结束/空闲钩子 | 官方 turn/end 或会话空闲事件 | 手动按钮 + `/thread-summary` 命令 | 对话后提示能否自动 |
| T4 | 侧栏页、输入框按钮、Overlay 插槽 | 官方 client slot | 设置页入口 + 快捷键 | 入口体验 |
| T5 | 调用用户已配置的模型 | 宿主 LLM 服务/路由 | 用户手填 OpenAI 兼容接口（可选） | AI 报告能力 |
| T6 | 注入插件上下文块 | `agent/pre-step` 钩子（参考 dsh-mindmark） | 仅生成“可复制到输入框”的上下文片段 | 上下文方案落地方式 |

**原则**：每个来源都走适配器接口；探针结果写入 `docs/spikes.md`；若 A 不可用，V1 以 B 交付，绝不阻塞上线。

### 6.6 数据存储

- 路径：`$DSH_HOME/plugin-data/dsh-threadline/`（`$DSH_HOME` 默认 `~/.dsh`）。
- 所有写入原子化：写 `.tmp` 后 rename。
- 无数据库；索引为可重建缓存。

### 6.7 打包与安装

- npm 包 `dsh-threadline`；安装：`dsh plugin --profile web add dsh-threadline`（桌面同理，以宿主文档为准）。
- 包内声明 `engines.dsh` 版本范围；`package.json` 的 `dsh` 字段按官方插件模板填写。
- 发布物：npm + GitHub Release `.tgz`。

---

## 7. 数据模型

### 7.1 存储布局

```
$DSH_HOME/plugin-data/dsh-threadline/
├── settings.json                # 设置
├── index.json                   # 报告索引（轻量）
├── context-plans.json           # 上下文方案
├── prefs.json                   # 长期偏好（插件自管）
├── reports/
│   ├── rpt_<timestamp>_<rand>.json
│   └── rpt_<timestamp>_<rand>.md
└── cache/
    ├── session-index.json       # 会话增量索引
    └── annual-2026.json         # 年度聚合缓存
```

### 7.2 核心类型（TypeScript）

```ts
export type Lang = "zh-CN" | "en-US";
export type ReportMode = "fast" | "ai";
export type ReportStatus = "draft" | "generating" | "ready" | "failed" | "canceled";

export interface Settings {
  version: 1;
  lang: Lang | "auto";
  theme: "film" | "terminal" | "journal" | "gallery";
  reducedMotion: boolean;
  aiEnabled: boolean;            // 是否允许调用模型写文案
  tokenBudget: number;           // 上下文方案预算，默认 8000
  retentionDays: number;         // 报告保留天数，0=永久
  updatedAt: string;
}

export interface EvidenceRef {
  sessionId: string;
  messageId?: string;
  quote?: string;                // 原文摘录，≤30 字
}

export interface ReportItem {
  id: string;
  title: string;
  detail: string;
  evidence: EvidenceRef[];
  inferred: boolean;             // 无证据时为 true，前端显示“推测”
}

export interface Threadline {
  id: string;                    // "rpt_..."，服务端生成
  kind: "stage";
  title: string;
  goal?: string;
  createdAt: string;
  updatedAt: string;
  status: ReportStatus;
  mode: ReportMode;
  scope: {
    sessionIds: string[];
    workspace?: string;
    from?: string;
    to?: string;
  };
  sections: {
    summary: string;
    goals: string[];
    milestones: ReportItem[];
    artifacts: ReportItem[];
    decisions: ReportItem[];
    blockers: ReportItem[];
    nextSteps: ReportItem[];
  };
  metrics: {
    sessions: number;
    messages: number;
    userMessages: number;
    activeMs?: number;
    tokens?: { input: number; output: number; cache?: number };
    toolCalls?: number;
    topTools?: Array<{ name: string; count: number }>;
  };
  generationNote: string;        // 如 "AI 生成，含推断"
}

export interface AnnualData {
  year: number;
  generatedAt: string;
  totals: {
    sessions: number;
    messages: number;
    userMessages: number;
    activeDays: number;
    toolCalls?: number;
    tokens?: { input: number; output: number; cache?: number };
  };
  monthly: Array<{ month: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12; activeDays: number; messages: number }>;
  hourly: number[];              // 长度 24
  topTools: Array<{ name: string; count: number }>;
  topWorkspaces: Array<{ name: string; sessions: number }>;
  topModels: Array<{ name: string; sessions: number }>;
  records: {
    longestDay?: { date: string; messages: number };
    latestNight?: { date: string; hour: number };
    longestStreak?: { days: number; from: string; to: string };
    longestSession?: { sessionId: string; messages: number };
  };
  persona?: { title: string; comment?: string; source: "rule" | "ai" };
  missing: string[];             // 缺失指标 key 列表，如 ["tokens"]
}

export interface ContextPlan {
  id: string;
  name: string;
  preset?: "minimal" | "standard" | "full";
  items: Array<{
    sourceId: string;            // 如 "plugin:thread-summary" / "official:agents"
    enabled: boolean;
  }>;
  updatedAt: string;
}

export interface SessionSummary {
  sessionId: string;
  title: string;
  workspace?: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  userMessageCount: number;
  model?: string;
  tokens?: { input: number; output: number };
}
```

### 7.3 示例：年度数据（节选）

```json
{
  "year": 2026,
  "generatedAt": "2026-12-26T20:40:00+08:00",
  "totals": {
    "sessions": 356,
    "messages": 4821,
    "userMessages": 1902,
    "activeDays": 218,
    "toolCalls": 12876,
    "tokens": { "input": 15200000, "output": 980000, "cache": 9100000 }
  },
  "monthly": [
    { "month": 1, "activeDays": 18, "messages": 402 },
    { "month": 2, "activeDays": 14, "messages": 310 }
  ],
  "hourly": [1, 0, 0, 0, 0, 2, 5, 12, 30, 45, 52, 44, 28, 33, 50, 61, 48, 35, 40, 55, 77, 90, 65, 22],
  "topTools": [
    { "name": "bash", "count": 5120 },
    { "name": "read", "count": 2301 }
  ],
  "topWorkspaces": [
    { "name": "dsh-threadline", "sessions": 88 }
  ],
  "topModels": [
    { "name": "DeepSeek V4 Pro", "sessions": 210 }
  ],
  "records": {
    "longestDay": { "date": "2026-03-14", "messages": 88 },
    "latestNight": { "date": "2026-11-02", "hour": 2 },
    "longestStreak": { "days": 21, "from": "2026-05-01", "to": "2026-05-21" }
  },
  "persona": { "title": "夜猫子建筑师", "source": "rule" },
  "missing": []
}
```

### 7.4 数据增长与清理

- 报告 JSON 单个通常 < 100 KB；每份报告另存 MD。
- 默认保留策略：不自动删除（`retentionDays: 0`）；可选 30/90/180 天清理。
- 缓存可随时重建；删除全部数据 = 删除整个插件数据目录（需二次确认）。
- 索引按月分档（`session-index-YYYY-MM.json`），超过 24 个月只保留月度聚合，不保留逐会话索引。

---

## 8. 功能模块详细规则

### 8.1 数据索引模块

- 扫描范围：`$DSH_HOME` 下 DSH 会话数据（经适配器）。
- 增量策略：记录每个会话的 `updatedAt` 与文件大小；未变化则复用缓存。
- 统计口径时区：Asia/Shanghai（与 DSH 显示一致）；年度边界为 `[2026-01-01 00:00:00, 2027-01-01 00:00:00)`。
- 损坏/无法解析的会话：跳过并在结果中返回 `skipped` 数量，不中断。
- 会话去重：以 sessionId 去重；子会话（如有）默认计入独立会话，同时记录 `parentId`（若存在）。
- 敏感内容：索引只保存统计与标题，不复制完整消息到缓存。

### 8.2 年度报告

**指标定义（必须严格按此计算，不得混用口径）**：

| 指标 | 定义 | 缺失处理 |
| :--- | :--- | :--- |
| 对话数 | 年度内含至少 1 条用户消息的会话数 | 若无用户消息字段，则取“含至少 1 条消息的会话数”并在 `missing` 标注 |
| 消息数 | 年度内 user + assistant 消息总数（不含 system/tool） | 无分类字段则按 record 总数并标注 |
| 用户消息数 | role=user 的消息数 | 缺失则不展示 |
| 活跃天数 | 年度内有任意消息的自然日数 | — |
| 活跃时段 | 按小时统计用户消息数，取 Top 3 | 缺失则不展示 |
| Token 用量 | 优先读取会话记录中的 input/output/cache token 字段 | 无字段则 `missing`，界面显示“暂无该数据” |
| 工具调用 | tool call 事件计数；Top 5 | 无则 `missing` |
| 月度分布 | 每月活跃天数、消息数 | — |
| 年度之最 | 最长的一天（消息数）、最晚的一次（小时）、最长连续活跃天数、最长会话 | 数据不足则对应卡片隐藏 |
| 年度人格 | 规则：按「活跃时段 + 工具偏好 + 活跃天数」映射到 6–8 个预设称号（V1 固定规则）；P1 可由 AI 生成评语 | 始终有规则版 |

**规则与边界**：

- 绝不用“估算”冒充真实 token；缺失就在 UI 展示“暂无该数据”。
- “年度人格”必须标注 `source: rule | ai`，UI 显示“由规则生成”或“AI 生成”。
- 年度报告不联网也能生成（`aiEnabled=false` 时跳过 AI 评语）。
- 主题切换只改渲染，不重算数据。
- 导出：PNG 长图（宽 1080，按场景拼接，至少 4 屏）；Markdown（数据 + 文案）；分享文案（纯文本 3 行）。

### 8.3 上下文注入方案

**上下文源（V1 可枚举的）**：

| sourceId | 名称 | 归属 | V1 可控性 |
| :--- | :--- | :--- | :--- |
| `official:system-prompt` | 系统提示词 | 官方 | 只读展示 |
| `official:agents-md` | AGENTS.md | 官方 | 只读展示（若 T1 不可控） |
| `official:skill-catalog` | 技能目录 | 官方 | 只读展示 |
| `official:*` | 其他上下文注入项 | 官方 | 只读展示 |
| `plugin:thread-summary` | 阶段摘要 | 本插件 | 可控 |
| `plugin:prefs` | 长期偏好 | 本插件 | 可控 |
| `plugin:project-notes` | 项目笔记 | 本插件 | 可控 |

**预设**：

- 极简：仅 `plugin:thread-summary`（≤ 300 字）。
- 标准：`plugin:thread-summary` + `plugin:prefs`。
- 完整：以上 + `plugin:project-notes`（当前工作区）。
- 自定义：任意组合，保存为方案（最多 20 个）。

**Token 估算**：

- 优先调用宿主 tokenizer（若存在）。
- 回退公式（标注“估算”）：`tokens ≈ 中文字符数 / 1.5 + 英文单词数 × 1.3`；UI 显示“约 N tokens（估算，±15%）”。
- 预算：默认 8,000 tokens；超出以橙色提示，不强制阻止。

**注入方式**：

- 宿主 `agent/pre-step` 钩子把本插件启用的块渲染为一条用户侧上下文消息（固定标题 `【阶段脉络上下文】`），仅在应用了方案的会话生效。
- 官方项不修改；若 T1 发现官方支持切换/配置，则只做“打开官方对应入口”的跳转，不绕过。

**对话后总结**：见 8.5。

### 8.4 阶段脉络

**“阶段”的定义**：用户手动圈定的一组会话（可跨工作区）。V1 不自动推断阶段，只提供默认命名建议与时间范围筛选。

**生成流水线**：

1. 取所选会话的 `SessionDigest`（会话级结构化摘要）：
   - 快速模式：规则提取（首条用户消息截取为目标、工具有效输出文件、最后 N 条用户消息中的待办关键词）。
   - 深度模式：逐会话调用 LLM 生成 `SessionDigest`（见 9.1）。
2. 聚合：合并 milestones/artifacts/decisions/blockers/nextSteps，去重（按标题相似度与证据消息去重）。
3. 若启用 AI：调用阶段脉络 Prompt（9.2）产出结构化 JSON；校验 Schema，失败重试 1 次，仍失败则只保留统计与摘要（确定性版本）。
4. 落盘：JSON + Markdown；索引更新。

**证据规则（强约束）**：

- 每条 `milestone / artifact / decision / blocker / nextStep` 须有 `evidence`（sessionId + messageId + quote）或 `inferred: true`。
- `quote` 必须来自原文，长度 ≤ 30 字；不得改写数字。
- 无法定位证据 → `inferred: true`，前端显示“推测”。
- 统计数字只能来自 `metrics`，由本地计算填充，LLM 不可填。

**编辑与再生成**：

- 允许编辑 Markdown 正文；保存后 `updatedAt` 更新。
- 单节“重新生成”只重跑该节，保留其他节。
- 重新生成覆盖前保留上一版到 `revisions`（最多 3 版，可选）。

**导出**：Markdown 带 YAML 元信息（title/date/sessions），文件名“阶段脉络-<标题>-<日期>.md”。

### 8.5 对话后总结提炼

- 触发条件见 4.4；同一会话最多每 30 分钟提示一次；用户关闭后本次会话不再提示（session 级记忆）。
- 选项：
  1. **3 行摘要**：不调用 LLM 时用规则（最后用户消息 + 最近工具调用 + 未完成关键词）；AI 时用简短摘要。展示后可“复制”。
  2. **追加到阶段脉络**：选择已有报告或新建；只追加摘要与证据引用，不重写整份。
  3. **提炼为长期偏好**：AI 拟 1–5 条（每条 ≤ 60 字），用户勾选确认；V1 写入 `prefs.json`；P1 可选写入 AGENTS.md 受管区块（`<!-- dsh-threadline:start -->` … `<!-- dsh-threadline:end -->`），写入前弹确认并备份原文件。
  4. **不用了**。
- 所有写入必须用户点击确认；无自动后台写入。

### 8.6 设置与数据管理

- 设置项：语言（跟随/中/英）、年度主题默认、减少动效、AI 开关、token 预算、保留天数、数据目录（只读显示）。
- 数据管理：查看占用、导出全部数据（zip）、清空缓存、删除全部数据（二次确认，输入“删除”）。
- 隐私说明：一屏文字，说明读取哪些数据、是否联网、如何删除。

---

## 9. AI 提示词设计

### 9.1 会话摘要 Prompt（Session Digest）

**System**：

```
你是会话摘要员。根据给定的单段 DSH 会话记录，输出严格 JSON，字段：
{"goal":"","completed":[{"title":"","detail":"","evidence":{"messageId":"","quote":""}}],
 "decisions":[],"blockers":[],"next":[],"artifacts":[{"path":"","note":""}],"keywords":[]}
规则：
1. 只写记录中明确出现的事实；每条 completed/decisions/blockers/next 必须带 evidence（messageId + 不超过30字的原文 quote）。
2. 推断内容不要写入上述字段；如必须写，放进 inferred 数组。
3. 没有内容的字段给空数组。
4. 只输出 JSON，不要任何解释或 Markdown 包裹。
```

**输入变量**：会话标题、时间、工作区、消息列表（裁剪后，见 9.5）。

### 9.2 阶段脉络 Prompt

**System**：

```
你是项目阶段脉络助手。输入是同一阶段多段会话的结构化摘要与统计。
输出严格 JSON：
{"title":"","summary":"","goals":[""],
 "milestones":[{"title":"","detail":"","evidence":[{"sessionId":"","messageId":"","quote":""}],"inferred":false}],
 "artifacts":[...],"decisions":[...],"blockers":[...],"nextSteps":[...]}
规则：
1. 每条 milestone/artifact/decision/blocker/nextStep 必须有 evidence；找不到证据的条目 inferred 设为 true。
2. 不得编造数字、文件路径、提交号；数字只能引用输入的统计数据。
3. summary 不超过 120 字；条目标题不超过 20 字，detail 不超过 80 字。
4. 只输出 JSON。
```

### 9.3 年度评语 Prompt（P1，可关闭）

**System**：

```
你是年度回顾文案助手。根据年度统计 JSON 写出：
{"title":"年度人格称号（6-10字）","comment":"一句话评语（不超过40字）","highlights":["亮点1","亮点2","亮点3"]}
要求：数字只能引用输入；不夸大、不贬低；不使用网络流行伤害性词汇；只输出 JSON。
```

### 9.4 输出校验与容错

- 使用轻量 JSON Schema 校验（手写 validator，不引依赖）：字段类型、必填、长度上限。
- 校验失败 → 自动重试 1 次（附上错误提示要求修正）；仍失败 → 回退确定性模板。
- `evidence.messageId` 必须在所选会话内存在；不存在的证据条目降级为 `inferred: true`。
- 任何 LLM 输出不得覆盖本地统计字段。

### 9.5 Token 控制

- 输入前脱敏：正则替换常见密钥（`sk-...`、`ghp_...`、`AKIA...`、`Bearer ...`、长十六进制串等），替换为 `[REDACTED]`；替换数量在日志计数但不记录原文。
- 单会话摘要输入上限 6,000 tokens（超出按轮次窗口切块，逐块摘要后合并）。
- 阶段聚合输入上限 12,000 tokens；年度评语输入上限 4,000 tokens。
- 单次调用超时 60s；最多重试 1 次；并发 ≤ 2；单份报告最多 20 次模型调用（超出提示“会话过多，建议缩小范围”）。
- 取消生成：立即中止后续调用，已得结果丢弃（保留草稿）。

---

## 10. 本地 API 与 Agent 工具

### 10.1 HTTP 路由（宿主注册，同源）

| 方法 | 路径 | 说明 |
| :--- | :--- | :--- |
| GET | `/api/threadline/settings` | 读取设置 |
| PUT | `/api/threadline/settings` | 更新设置 |
| GET | `/api/threadline/overview?year=2026` | 年度统计概览（含缓存状态） |
| POST | `/api/threadline/annual/generate` | 生成年度数据（body: `{year, force?}`） |
| GET | `/api/threadline/annual/:year` | 获取年度报告数据 |
| GET | `/api/threadline/sessions?from=&to=&workspace=&limit=&offset=` | 会话摘要列表（选范围用） |
| GET | `/api/threadline/reports` | 报告列表 |
| POST | `/api/threadline/reports` | 新建报告草稿 |
| POST | `/api/threadline/reports/:id/generate` | 生成/重新生成（body: `{mode}`） |
| GET | `/api/threadline/reports/:id` | 获取报告 |
| PATCH | `/api/threadline/reports/:id` | 编辑标题/正文 |
| DELETE | `/api/threadline/reports/:id` | 删除报告 |
| GET | `/api/threadline/context/sources` | 上下文源与估算 |
| GET/PUT | `/api/threadline/context/plans` | 方案列表/保存方案 |
| POST | `/api/threadline/context/apply` | 应用到会话（body: `{sessionId, planId}`） |
| POST | `/api/threadline/distill/preview` | 生成提炼候选 |
| POST | `/api/threadline/distill/commit` | 确认写入 |
| GET | `/api/threadline/jobs/:id` | 任务状态（扫描/生成） |

### 10.2 关键 API Schema

**POST `/api/threadline/reports`**

请求：

| 字段 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| title | string | 否 | 默认按“工作区 · 起止日期”生成 |
| sessionIds | string[] | 是 | ≥1 且会话存在 |
| goal | string | 否 | ≤200 字 |
| mode | `"fast" \| "ai"` | 是 | 生成模式 |
| workspace | string | 否 | 仅用于展示/筛选 |

响应：`{ "id": "rpt_...", "status": "draft", "createdAt": "..." }`

**POST `/api/threadline/reports/:id/generate`**

请求：`{ "mode": "fast" | "ai" }`  
响应：`{ "jobId": "job_...", "status": "queued" }`  
随后 `GET /api/threadline/jobs/:jobId` 返回 `{ "status": "queued|running|succeeded|failed|canceled", "progress": 0-100, "error": { "code": "", "message": "" } | null }`。

**POST `/api/threadline/context/apply`**

请求：`{ "sessionId": "sess_123", "planId": "plan_xxx" }`  
响应：`{ "applied": true, "tokenEstimate": 2140, "items": [{ "sourceId": "...", "enabled": true }] }`

### 10.3 暴露给 Agent 的工具（P0 可选，P1 再定）

| 工具名 | 作用 | 约束 |
| :--- | :--- | :--- |
| `threadline_report_list` | 列出已保存报告（不含全文） | 只读 |
| `threadline_report_create` | 按会话 ID 创建并生成报告 | 需用户确认后执行 |
| `context_plan_preview` | 预览当前上下文方案与估算 | 只读 |

**V1 先不暴露 `threadline_report_create` 写入型工具**（避免 Agent 自动生成报告刷屏）；先做只读查询，P1 视反馈开放。

### 10.4 幂等、并发、超时

- 创建报告：`Idempotency-Key` = 请求头或会话体 hash；30s 内重复提交返回同一 `id`。
- 生成任务：同一报告同时只允许 1 个 job；重复提交返回现有 jobId。
- 任务队列：全局并发 1（本地单机）；单 job 超时：快速 10s、AI 120s。
- 路由请求体大小上限 1 MB；所有写接口校验 `x-dsh-threadline: 1` 头与 `Origin`（同源）。

---

## 11. 权限、安全与隐私

### 11.1 角色与权限矩阵（单机简化版）

| 主体 | 读取报告 | 创建/编辑 | 改设置 | 写长期偏好 | 删全部数据 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 本机用户（UI） | 是 | 是 | 是 | 需确认 | 需二次确认 |
| Agent 工具 | 仅 `list` | V1 否 | 否 | 需用户确认 | 否 |

### 11.2 隐私承诺

- 默认零网络请求：扫描、统计、渲染、导出全部本地。
- 只有 `aiEnabled` 且用户触发 AI 生成时，才会把脱敏后的摘要发给用户自己在 DSH 中配置的模型服务；界面明确提示“将把脱敏后的会话摘要发送给当前模型”。
- 不上传任何遥测；不内置第三方统计。
- 一键删除全部数据即删插件数据目录（并清空内存缓存）。

### 11.3 安全防护（具体实现）

| 风险 | 措施 |
| :--- | :--- |
| 路径穿越 | 报告 ID 由服务端生成（`rpt_<ts>_<rand>`），读写路径由 ID 白名单映射；`sessionId` 仅作查询参数校验 |
| XSS | 报告内容渲染：先转义 HTML，再走轻量 Markdown 渲染；禁止原始 HTML 注入；导出 PNG 用 DOM 序列化 |
| CSRF/跨站调用 | 写接口要求自定义头 `x-dsh-threadline: 1`（触发预检）+ 校验 `Origin` 为本地宿主；不提供 CORS 允许头 |
| 敏感信息进模型 | 调用前正则脱敏；只发送摘要，不发送完整会话；用户可预览发送内容 |
| 日志泄露 | 结构化日志只记事件/耗时/错误码；不记录消息正文、quote、token 原文 |
| 依赖安全 | 依赖仅 2 个运行时包（html-to-image 等）；锁定版本；CI 跑 `npm audit` |

### 11.4 敏感操作二次确认

- 写入 AGENTS.md（P1）：显示 diff 预览 + 确认。
- 删除全部数据：输入确认 + 二次弹窗。
- 导出含会话内容的报告：提示“报告可能包含你的对话内容”。

### 11.5 AI 生成标识

- 报告元信息与页面徽章标注“内容由 AI 生成”或“规则生成”。
- 导出的 Markdown 末尾附“内容由 AI 生成”（当含 AI 内容时）。

---

## 12. 性能、容错与降级

### 12.1 性能目标（设计目标，验收时测量）

| 场景 | 目标 |
| :--- | :--- |
| 首次扫描 1,000 个会话 | ≤ 3s（本地 SSD，不含 IO 抖动） |
| 增量扫描（50 个变化会话） | ≤ 300ms |
| 年度统计计算（已索引） | ≤ 500ms |
| 年度报告切换主题 | ≤ 100ms 重绘（纯 CSS 变量） |
| 打开年度报告浮层 | ≤ 500ms 首屏 |
| 快速模式阶段脉络 | ≤ 1s |
| AI 模式阶段脉络 | ≤ 60s（10 会话内），超时提示 |
| 长图导出（1080 宽） | ≤ 3s |

### 12.2 并发与任务

- 任务队列串行（并发 1）；同一时刻只跑一个扫描/生成 job；UI 显示进度与取消。
- 任务状态持久化到 `cache/jobs/`，重启后 `running` → `failed`（可重试）。

### 12.3 故障矩阵与降级

| 故障 | 影响 | 处理 |
| :--- | :--- | :--- |
| 会话数据不可读 | 无法扫描 | 报错卡 + “重试/查看日志”；不影响设置与已有报告 |
| 部分会话损坏 | 数据缺失 | 跳过并提示数量；`missing` 记录 |
| LLM 不可用/超时 | 无 AI 内容 | 自动切换快速模式；保留编辑能力 |
| LLM 返回非法 JSON | AI 失败 | 重试 1 次 → 回退规则模板 |
| 导出 PNG 失败 | 无法导出图片 | 提供 Markdown 导出 + 重试 |
| 磁盘满 | 写入失败 | 明确错误 + 引导清理数据 |
| 宿主版本不兼容 | 插件不加载 | `engines.dsh` 拦截安装 + README 说明 |

**降级层级**：L0 全功能 → L1 无 AI（规则版）→ L2 仅统计与列表 → L3 只读已有报告 → L4 插件不可用（宿主兜底）。

### 12.4 超时/重试

| 操作 | 超时 | 重试 |
| :--- | :--- | :--- |
| 单次 LLM 调用 | 60s | 1 次（仅超时/5xx） |
| 扫描 | 30s | 0（用户手动重试） |
| 快速生成 | 10s | 0 |
| PNG 导出 | 15s | 1 次 |

---

## 13. 测试与验收

### 13.1 测试策略

- **单元测试（Vitest）**：统计计算（含跨时区/跨年边界）、token 估算、JSON 校验与回退、去重、导出 Markdown 生成、脱敏正则。
- **组件测试（@testing-library/react）**：年度场景渲染、主题切换、向导步骤、证据弹层、空状态。
- **夹具**：`tests/fixtures/sessions/` 构造 3 组数据（空、少量、500 会话模拟）；固定时钟。
- **集成**：mock 宿主 API/存储，跑通“扫描 → 年度 → 阶段脉络 → 导出”。
- **手动 QA**：DSH Web 与 Desktop 各走一遍（安装、重启、注入、重开）。
- **可选 E2E**：Playwright 对本地演示页跑场景截图对比（主题）。

### 13.2 V1 验收标准（P0）

1. 安装：`dsh plugin --profile web add dsh-threadline` 后重启，侧栏出现“报告”，点击不报错。
2. 年度：有数据时成功生成 2026 年度报告；7 个场景均可浏览；4 套主题切换正常；导出 PNG 长图与 Markdown 文件可打开。
3. 年度数据：指标计算与夹具期望值一致（对话数、活跃天数边界正确）；缺失 token 字段时 UI 显示“暂无该数据”且不崩。
4. 上下文：打开面板能看到至少 2 个官方注入项 + 3 个插件注入块；3 个预设可切换；token 估算是数值且标注“估算”；应用后本会话每轮注入生效（若 T6 走 B 方案，则复制片段功能可用）。
5. 阶段脉络：可选 ≥1 会话创建；快速模式生成 ≤1s；AI 模式生成带证据（或推测标注）；可编辑保存；可导出 MD；可删除。
6. 对话后提炼：满足条件时出现卡片（或手动 `/thread-summary` 可触发）；四个选项可用；“不用了”后本次会话不再出现；写长期偏好需确认。
7. 隐私：断网时年度统计、快速阶段脉络、导出仍可用；日志不包含消息正文。
8. 错误：损坏夹具被跳过并提示；LLM 失败回退快速模式并提示。
9. 类型：`tsc --noEmit` 通过；`npm test` 通过；构建产物可安装。
10. 文档：README 有安装、截图（或 GIF）、隐私说明、已知限制。

### 13.3 边界用例

- 跨年：12-31 23:59 与 1-1 00:00 的消息归属。
- 会话 0 消息 / 只有 system 消息。
- 超长单会话（> 5,000 消息）→ 分块摘要。
- 同一会话被重复选择 → 去重。
- 会话被删除后旧报告仍可读（证据引用缺失 → 显示“来源已删除”）。
- 主题 + 减少动效组合。
- 用户连续点击生成 → 幂等只生成一份。

---

## 14. 目录结构与开发约定

### 14.1 目录树

```
dsh-threadline/
├── package.json
├── tsconfig.json
├── cordis.patch.yml              # 宿主插件配置（按官方模板）
├── README.md
├── LICENSE                       # MIT
├── CHANGELOG.md
├── src/
│   ├── shared/
│   │   ├── types.ts              # 第 7.2 节类型
│   │   └── constants.ts
│   ├── host/
│   │   ├── index.ts              # 宿主入口：注册路由/钩子/工具
│   │   ├── store.ts              # 原子读写本地 JSON
│   │   ├── session-source.ts     # 会话数据适配器（T2）
│   │   ├── stats-engine.ts       # 纯统计函数
│   │   ├── annual-service.ts
│   │   ├── report-service.ts
│   │   ├── context-service.ts
│   │   ├── distill-service.ts
│   │   ├── narrator.ts           # LLM 封装/脱敏/校验
│   │   ├── job-queue.ts
│   │   └── prompts/
│   │       ├── session-digest.ts
│   │       ├── stage-report.ts
│   │       └── annual.ts
│   └── client/
│       ├── index.tsx             # 客户端入口：注册侧栏页/设置/插槽
│       ├── pages/
│       │   ├── Home.tsx
│       │   ├── AnnualReview.tsx
│       │   ├── ReportWizard.tsx
│       │   └── ReportDetail.tsx
│       ├── components/
│       │   ├── ContextPlanPanel.tsx
│       │   ├── DistillCard.tsx
│       │   ├── EvidencePopover.tsx
│       │   ├── MarkdownView.tsx
│       │   └── charts/{BarChart,Thermo,Donut}.tsx
│       ├── theme/
│       │   ├── tokens.css
│       │   └── themes.css
│       └── i18n/{zh-CN.ts,en-US.ts}
├── tests/
│   ├── fixtures/sessions/
│   ├── stats-engine.test.ts
│   ├── narrator.test.ts
│   ├── report-service.test.ts
│   └── components/*.test.tsx
├── scripts/
│   ├── build-host.mjs
│   └── build-client.mjs
└── docs/
    ├── spikes.md                 # T1–T6 探针结论
    └── screenshots/
```

### 14.2 package.json 关键点

- `name: "dsh-threadline"`，`version: 0.1.0`（预发布），`license: MIT`。
- `type: "module"`，`engines.dsh` 与 `engines.node` 按探针结果填写（参考 0.2.x 插件写法）。
- `peerDependencies`: `react`、`@deepseek-ai/cordis`（由宿主提供，避免双 React）。
- `dependencies`: `html-to-image`（锁定 2.3.10）。
- `devDependencies`: typescript 5.9.3、vite 7.3.8、esbuild 0.28.2、vitest 5.1.2、@testing-library/react 16.3.3。
- 脚本：`dev`（watch 构建 + link 本地安装）、`build`、`test`、`typecheck`、`lint`。

### 14.3 编码约定

- 所有时间存 ISO 8601 带偏移；计算时区 Asia/Shanghai。
- 所有写入接口走 `Store` 原子写；禁止直接 `fs.writeFile`。
- 所有 AI 输出先校验后使用；不直接渲染未校验的 AI JSON。
- 组件不做数据获取，统一走 `client/api.ts`。

---

## 15. 里程碑（6 周，单人全职估算）

| 周 | 目标 | 交付物 | 验收 |
| :--- | :--- | :--- | :--- |
| W1 | 探针 + 脚手架 | T1–T6 结论、可安装空壳插件、类型定义、CI | 在 DSH Web 中加载出空白“报告”页 |
| W2 | 数据层 + 年度统计 | 会话适配器、增量索引、stats-engine（含测试） | 夹具统计与期望一致 |
| W3 | 年度报告 UI | 场景 1–7、4 套主题、动画、导出 PNG/MD | 导出文件可打开；1000 会话 ≤3s |
| W4 | 上下文方案 | 上下文面板、预设、估算、注入（或复制回退）、设置页 | 应用后注入生效；预算提示正确 |
| W5 | 阶段脉络 + 对话后提炼 | 向导、生成（快速/AI）、证据、编辑、导出、总结卡片 | P0 第 5、6 条通过 |
| W6 | 打磨 + 发布 | 双语、可访问性、错误态、README/GIF、发布 npm | 第 13.2 节全部通过 |

> 若全职投入约 6 周；兼职按 2.5–3 个月预留。风险最高的探针在第 1 周，避免后期返工。

---

## 16. 发布与运营

### 16.1 发布清单

- GitHub 仓库：README（一句话 + GIF + 安装命令 + 隐私说明）、MIT License、CHANGELOG、Issue 模板。
- npm 发布 `dsh-threadline@0.1.0`，同时打 GitHub Release `.tgz`。
- 提交到社区目录（如 awesome-dsh 列表、SkillHub 等），按各目录要求填写。
- 演示素材：1 张年度报告长图 + 1 个 10 秒 GIF（扫描 → 报告 → 切换主题）。

### 16.2 冷启动节奏（结合年末节点）

1. **12 月底–元旦**：先发年度报告，主钩子“**你的 2026，不该只留在聊天记录里**”；用真实年度长图 + 4 套主题做跨年分享。
2. **1 月中旬**：发上下文方案 + 阶段脉络，主句“**聊前有上下文，聊后有脉络**”；用“新会话少解释一遍”的对比截图做留存内容。
3. **春节前**：二轮传播——年度报告“代际对比/回顾”话题、真实用户案例、主题模板与 Bug 修复。

### 16.3 指标与反馈

- 看 npm 周下载、GitHub Star/Issue、社区目录收录情况；不埋点。
- README 内置“反馈”入口；Issue 模板分 bug / feature / 数据口径问题。

---

## 17. 成本

| 项目 | 费用 |
| :--- | :--- |
| 服务器 | ¥0（本地插件，无服务端） |
| 域名/证书 | ¥0 |
| npm/GitHub | ¥0（免费额度足够） |
| CI | GitHub Actions 免费额度 |
| 开发人力 | 1 人 × 6 周（全职估算） |
| 模型费用 | 由用户自己的 DSH 模型配置承担；单份阶段脉络约 1–3 万 tokens、年度评语约 3–8 千 tokens（估算，按会话量浮动） |

---

## 18. 风险与应对

| 风险 | 概率 | 影响 | 应对 |
| :--- | :--- | :--- | :--- |
| DSH 插件 API 不稳定（rc） | 高 | 功能受限 | 第 1 周探针；适配器隔离；A/B 双路；`engines.dsh` 限制版本；快速跟进上游变更 |
| 官方后续内置“年度报告/上下文选择” | 中 | 差异化削弱 | 抢占时间窗口；做社区与模板；持续迭代主题与阶段能力 |
| 隐私担忧导致不敢装 | 中 | 获客难 | 默认零网络、可见的数据说明、删除入口、AI 可关 |
| 长历史扫描慢 | 中 | 首次体验差 | 增量索引、按月分档、进度反馈、后台任务 |
| UI 动画工作量大（用户笔记已提示） | 中 | 拖慢排期 | 只做 4 主题 + CSS 变量；动效只用 WAAPI；W3 集中攻克 |
| 报告内容被指“瞎编” | 中 | 信任 | 证据强制 + 推测徽章 + 统计本地计算 + 校验器 |
| 名称/商标冲突 | 低 | 返工 | npm 已探测未占用；发布前再查一次目录 |
| 范围蔓延 | 中 | 延期 | 严格 P0/P1/P2；V1 不碰自动阶段发现 |

---

## 19. 开放问题（待确认）

1. **插件名**：v2 已定 `dsh-threadline`（中文「脉络」）；发布前再查一次 npm/GitHub 是否冲突。
2. **平台范围**：V1 同时支持 Web 与 Desktop（共享同一 Web 客户端），是否只先做 Web？
3. **AGENTS.md 写入**：V1 只写插件自管偏好，P1 再支持写 AGENTS.md 受管区块，是否同意？
4. **AI 默认开关**：默认关闭 AI（纯本地）还是安装后引导开启？建议首次引导、默认关。
5. **年度报告年份**：V1 固定 2026（随当前年份自动），是否还要支持往期（P1/P2）？
6. **年度报告主题数量**：V1 四套是否够，是否需要第五套“像素风”？
7. **开源协议**：默认 MIT，是否同意？

---

## 附录 A：年度指标计算公式

- 年度范围：`from = year-01-01 00:00:00+08:00`，`to = (year+1)-01-01 00:00:00+08:00`（左闭右开）。
- 活跃天数：`|{ date(m.localTime) | m ∈ messages, m.time ∈ [from, to) }|`。
- 月度活跃天数：同上，按 `month` 分组。
- 活跃时段：`argtop3_hour(count(m ∈ userMessages))`。
- 最长连续活跃：按日期排序后求最长连续整数段。
- Token：`sum(input)`、`sum(output)`、`sum(cache)`，仅统计有字段的记录；`missing` 标注。
- 年度人格规则（示例，实现时固化 6–8 条）：
  - 活跃时段以 22:00–02:00 为主 → “夜猫子”；
  - 工具调用 Top1 为 `bash` 且调用数 > 总调用 40% → “工程师”；
  - 活跃天数 ≥ 200 → “常驻居民”；
  - 组合成“夜猫子建筑师”等称号（规则表写死在 `persona-rules.ts`）。

## 附录 B：文案样例

- 年度报告开场：“2026 年，你在 DSH 里留下了 356 段对话。”
- 年度人格规则版示例：“夜猫子建筑师——深夜开工，白天交付。”
- 阶段脉络生成中：“正在把 12 段对话按时间线摊开…”
- 上下文面板提示：“本方案预计注入约 2,140 tokens（估算，±15%）。”
- 隐私提示：“本插件默认不联网。开启 AI 文案后，脱敏后的会话摘要会发送给你配置的模型服务。”

## 附录 C：变更记录

| 版本 | 日期 | 说明 |
| :--- | :--- | :--- |
| v1.0-draft | 2026-12-26 | 初版：完成三模块方案、技术架构、数据模型、验收与排期 |

## 参考链接

- dsh-work-summary、dsh-progress-reporter 等进度/报告类插件：上一轮检索汇总（DSH 插件生态阶段性报告/悬浮球/3D 检索结果）。
- dsh-jev-thinkout：https://blog.yeyupiaoling.cn/article/1792856089731?lang=zh-tw
- dsh-mindmark：https://blog.yeyupiaoling.cn/article/1794878522327?lang=zh-tw
- dsh-plugin-mind-tree：https://blog.yeyupiaoling.cn/article/1792572735024?lang=zh-tw
- dsh-knowledge-graph：https://blog.yeyupiaoling.cn/article/1790902268397?lang=zh-tw
- dsh-annotate：https://blog.yeyupiaoling.cn/article/1797596254370?lang=zh-tw
- dsh-marginalia：https://blog.yeyupiaoling.cn/article/1792694977011
- dsh-mimaben（本地加密凭据，安全设计参考）：https://blog.yeyupiaoling.cn/article/1795498592678?lang=en
- npm 版本查询：2026-12-26 当日查询（react 18.3.1、typescript 5.9.3、vite 7.3.8、html-to-image 2.3.10、vitest 5.1.2）。

---

内容由 AI 生成

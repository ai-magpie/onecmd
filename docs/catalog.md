# onecmd 命令目录（288 条）

> 由 `node scripts/lint.mjs --index` 从 `commands/` 自动生成，请勿手改。

**12 个群组 · 40 个小类 · 288 条命令**

| 群组 | 小类 | 命令数 |
|---|---|---|
| `dev` 研发 | `git` · `code` · `debug` · `ops` · `data` · `docs` | 40 |
| `work` 办公 | `office` · `writing` · `career` · `speaking` · `people` | 37 |
| `growth` 商业与营销 | `marketing` · `sales` · `product` | 30 |
| `learning` 学习 | `kid` · `learn` | 16 |
| `invest` 投资 | `invest` · `portfolio` | 17 |
| `system` 电脑 | `disk` · `files` · `env` · `privacy` · `automation` | 33 |
| `life` 生活 | `travel` · `health` · `home` · `shopping` | 23 |
| `affairs` 法务与财务 | `legal` · `finance` | 13 |
| `creative` 内容与设计 | `design` · `media` | 13 |
| `output` 文件产出 | `doc` · `sheet` · `visual` · `audio` · `video` | 31 |
| `minds` 人物与框架 | `persona` · `framework` | 24 |
| `meta` 元与思维 | `thinking` · `meta` | 11 |
| **合计** | **40 个小类** | **288** |

## dev 研发

### git（7）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `changelog` | 生成版本变更日志 | 把指定提交区间整理成分组的、面向用户的变更日志 | `from?` `to?` | `git` `release` |
| `commit` | 生成并执行一次提交 | 按仓库现有风格生成提交信息并提交暂存区改动 | `hint?` | `git` `daily` |
| `git-rescue` | git 误操作恢复 | 诊断误 reset、误提交或丢分支等 git 事故并给出安全恢复步骤 | `symptom?` | `git` `rescue` |
| `pr-desc` | 生成 PR 标题与描述 | 根据分支改动生成可直接粘贴的 PR 标题与描述 | `base?` `issue?` | `git` `daily` |
| `resolve-conflict` | 解决 rebase 或 merge 冲突 | 逐块说明 rebase 或 merge 冲突的取舍理由并给出解决结果 | `strategy?` | `git` `daily` |
| `review-pr` | 审查别人的 PR | 按阻塞、建议、疑问三档审查 PR 并给出带行号的评审意见 | `pr` | `git` `review` |
| `split-commits` | 把混杂改动拆成原子提交 | 把一次说不清的改动按逻辑拆成多个各自可回滚的原子提交 | `mode?` | `git` `daily` |

### code（9）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `add-tests` | 给模块补测试 | 为目标代码补齐覆盖正常、边界、异常场景的测试并运行验证 | `focus?` | `code` `testing` |
| `api-design` | 设计接口契约 | 为新增接口设计资源、请求响应、错误码与兼容性方案 | `style?` | `code` `design` |
| `code-translate` | 代码等价迁移 | 把旧语言或旧框架的代码等价迁移到目标技术栈并列出差异 | `to` `from?` | `code` `migration` |
| `dep-upgrade` | 依赖升级评估 | 评估并执行一次依赖升级，包含破坏性变更、步骤与回滚 | `target?` | `code` `dependencies` |
| `explain` | 读懂一段代码 | 分层解释一段代码的作用、流程、设计取舍与潜在坑 | `level?` | `code` `reading` |
| `feature-plan` | 需求实施计划 | 把需求拆成不写代码的实施计划，含改动面、步骤、风险与验收 | `issue?` | `code` `planning` `daily` |
| `refactor` | 行为不变的小步重构 | 对指定代码做保持行为不变的小步重构，每步都跑测试 | `scope?` `goal?` | `code` `refactor` |
| `review` | 提交前自查本地改动 | 提交前审查未提交的改动并给出阻塞、建议、小问题三档意见 | `staged?` | `code` `review` `daily` |
| `security-review` | 安全体检 | 对改动或模块做防御性安全审查，输出带位置与修复建议的风险表 | `scope?` | `code` `security` |

### debug（5）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `ci-fix` | CI 失败排查 | 根据 CI 失败日志判断是代码、环境还是 flaky 问题并给出最小修复 | `job?` | `debug` `ci` |
| `fix-bug` | 端到端修复缺陷 | 从可复现缺陷出发，先写失败测试再修根因并回归验证 | `issue?` | `debug` `daily` |
| `log-triage` | 大段日志快速定位 | 从日志中梳理时间线、找出首个异常并给出下一步排查方向 | `window?` | `debug` `logs` |
| `perf-hunt` | 性能问题诊断 | 针对慢接口或慢函数，先测量再给出瓶颈假设与优化方案 | `target` `metric?` | `debug` `performance` |
| `trace-error` | 从报错定位根因 | 根据报错信息与堆栈给出根因假设排序、验证方法与最小修复 | `hint?` | `debug` `daily` |

### ops（8）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `cron` | 自然语言写定时任务 | 把时间描述转成 cron 表达式，并列出未来五次执行时间供核对 | `tz?` | `ops` `schedule` |
| `docker-explain` | 解读 Docker 配置 | 解读 Dockerfile 或 compose 文件的作用、风险并给出瘦身建议 | `file?` | `ops` `docker` |
| `explain-cmd` | 解释 shell 命令 | 逐段解释一条 shell 命令的作用、影响与风险，并给更安全的写法 | `cmd` | `ops` `shell` `daily` |
| `incident-runbook` | 线上故障应急 | 线上故障时先生成止血步骤，再给定位路径与同步模板 | `symptom` `scope?` | `ops` `incident` |
| `k8s-triage` | Kubernetes 异常排查 | 按固定顺序排查 Pod 与工作负载异常，给出命令与判断分支 | `resource` | `ops` `kubernetes` |
| `postmortem` | 故障复盘文档 | 把故障经过整理成对事不对人的复盘，含时间线、根因与改进项 | `severity?` | `ops` `postmortem` |
| `release-plan` | 发布检查与预案 | 为一次版本发布生成发布前检查、步骤、验证、回滚与通知清单 | `version?` | `ops` `release` |
| `server-audit` | 服务器巡检 | 按清单巡检一台 Linux 服务器的健康与安全项，输出异常与建议 | `host?` | `ops` `audit` |

### data（5）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `analyze-csv` | 表格体检与洞察 | 对一份 CSV 或表格做字段画像、质量问题检查并给出关键发现 | `goal?` | `data` `analysis` |
| `data-clean` | 脏数据清洗方案 | 为脏数据制定可回滚的清洗规则，并给出可执行脚本 | `goal?` | `data` `cleaning` |
| `explain-sql` | 解释并体检 SQL | 逐段解释一条 SQL 的作用、逻辑执行顺序与性能隐患 | `dialect?` | `data` `sql` |
| `metrics-define` | 定义指标口径 | 为一个指标写出可计算、无歧义的口径卡，含公式与边界 | `metric` | `data` `metrics` |
| `write-sql` | 自然语言写 SQL | 把查数问题写成带假设说明与校验查询的 SQL | `dialect?` | `data` `sql` |

### docs（6）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `api-reference` | 生成 API 参考文档 | 从路由与类型定义生成结构化的 API 参考文档，含示例与错误码 | `source?` | `docs` `api` |
| `design-doc` | 技术方案文档 | 把想法写成含目标、备选方案对比、风险与里程碑的设计文档 | `constraints?` | `docs` `design` |
| `doc-sync` | 同步过期文档 | 根据代码改动找出过期文档并逐处更新，保持文档与实现一致 | `scope?` | `docs` `sync` |
| `tutorial` | 上手教程 | 为一个功能写可验证的分步教程，每步都有预期结果与排错提示 | `audience?` | `docs` `tutorial` |
| `write-adr` | 记录架构决策 | 把一次技术选型写成标准 ADR，含背景、决策、备选与后果 | `id?` | `docs` `adr` |
| `write-readme` | 写一份能用的 README | 根据仓库实际情况生成 README，含定位、30 秒上手、示例与限制 | `lang?` | `docs` `readme` |

## work 办公

### office（10）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `doc-extract` | 长文档要点提取 | 从合同、报告、发票等长文档中提取结构化要点与待确认项 | `focus?` | `office` `document` |
| `email-draft` | 起草正式邮件 | 根据收件人与目的起草结构清晰的邮件，含主题、正文与附件清单 | `tone?` `recipient?` | `office` `email` |
| `excel-explain` | 解释 Excel 公式 | 逐层拆解一个 Excel 或 WPS 公式的作用、计算过程与易错点 | `cell?` | `office` `excel` |
| `excel-formula` | 自然语言写 Excel 公式 | 把表格处理需求写成可直接粘贴的公式，附解释、样例与兼容说明 | `version?` | `office` `excel` |
| `meeting-notes` | 整理会议纪要 | 把会议转写或零散速记整理成含决议、待办与待定问题的纪要 | `style?` | `office` `meeting` `daily` |
| `meeting-to-todos` | 纪要转待办清单 | 从会议纪要或转写中提取行动项，输出负责人、期限与跟进文案 | `owner?` | `office` `meeting` |
| `okr-draft` | 起草季度 OKR | 把目标与现状整理成可衡量的 OKR，含对齐说明与检查 | `period?` | `office` `okr` `planning` |
| `slide-outline` | 汇报 PPT 大纲 | 根据材料与听众生成结论先行的逐页大纲，含要点与图表建议 | `minutes?` `audience?` | `office` `slide` |
| `slide-script` | 逐页讲稿 | 根据 PPT 大纲或页面内容写逐页讲稿，含时长控制与转场句 | `minutes?` | `office` `slide` `speech` |
| `weekly-report` | 整理周报 | 把一周零散记录整理成结论先行的周报，含进展、风险与下周计划 | `period?` | `office` `report` `daily` |

### writing（8）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `condense` | 压缩到指定字数 | 把一段内容压缩到指定字数，保留结论、关键数字与限定条件 | `limit` `use?` | `writing` `summary` |
| `outline` | 文章或分享大纲 | 围绕主题生成逻辑清晰的文章或分享大纲，含各节要点与素材需求 | `audience?` `length?` | `writing` `outline` |
| `polish` | 润色改写 | 在不改变原意的前提下，把草稿改得清晰、自然、有说服力 | `tone?` `audience?` | `writing` `daily` |
| `proofread` | 校对与查错 | 只标不改地检查错别字、标点、术语一致性与前后矛盾 | `strict?` | `writing` `review` |
| `reply-draft` | 起草回复消息 | 针对收到的邮件或消息起草回复，给出简洁版与周全版两个版本 | `tone?` `goal?` | `writing` `communication` `daily` |
| `rewrite-style` | 按指定风格改写 | 把内容改写成指定风格，如正式、口语、简洁或某类文体 | `style` `keep?` | `writing` `style` |
| `summarize` | 长内容摘要 | 把文章、论文或长文档压缩成一句话结论、要点与行动项 | `length?` | `writing` `summary` `daily` |
| `translate` | 技术文本翻译 | 在中英文之间翻译技术或工作文本，保持术语一致并标注存疑处 | `to?` `glossary?` | `writing` `translate` |

### career（8）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `difficult-conversation` | 难谈话准备 | 为拒绝、催办、冲突或坏消息沟通准备开场、表达与应对方案 | `goal?` | `career` `communication` |
| `feedback` | 写工作反馈 | 用 SBI 结构写出具体、可行动的正向或改进反馈 | `kind?` `person?` | `career` `feedback` |
| `interview-prep` | 面试准备 | 根据岗位 JD 与我的经历生成问题清单、回答框架与模拟追问 | `role?` | `career` `interview` |
| `jd-match` | 岗位匹配度分析 | 逐条对照 JD 与我的经历，给出匹配证据、差距与补齐建议 | `resume?` | `career` `job` |
| `one-on-one` | 1:1 沟通提纲 | 为与上级或下属的一对一沟通准备提纲、问题与跟进事项 | `direction?` | `career` `management` |
| `resume` | 按岗位重写简历 | 根据目标岗位 JD 重写简历经历，突出匹配度与可量化结果 | `jd?` | `career` `resume` |
| `salary-talk` | 谈薪与调薪准备 | 为谈薪、调薪或晋升沟通准备依据、区间、话术与应对方案 | `scene?` | `career` `negotiation` |
| `self-review` | 绩效自评草稿 | 把一段时间的工作记录写成有证据、有结果的绩效自评 | `period?` `level?` | `career` `review` |

### speaking（5）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `pitch` | 电梯演讲与路演 | 把项目、产品或自己讲成一段 30 秒到 3 分钟的清晰表达 | `subject?` | `speaking` `pitch` `storytelling` |
| `presentation-review` | 演示复盘 | 从结构、开场、节奏、视觉与收尾评审一次演示并给出改进建议 | `notes?` | `speaking` `review` `presentation` |
| `qa-prep` | 演讲问答预演 | 预判听众可能提出的问题，准备回答要点与棘手问题的应对 | `topic?` | `speaking` `qa` `preparation` |
| `speech-draft` | 演讲稿撰写 | 按场合、听众与时长写一篇口语化、有节奏的演讲稿 | `brief?` | `speaking` `speech` `writing` |
| `storytelling` | 故事化表达 | 用 STAR 或冲突-转折-结果结构把一个经历讲成有感染力的故事 | `story?` | `speaking` `storytelling` `communication` |

### people（6）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `delegation` | 任务授权 | 把一项任务清楚授权给合适的人，含目标、边界、检查点与资源 | `task?` | `people` `delegation` `management` |
| `hiring-interview` | 面试评估 | 设计结构化面试问题、评分维度与证据记录，避免凭感觉招人 | `role?` | `people` `hiring` `interview` |
| `onboarding-plan` | 新人上手计划 | 为新成员制定 30-60-90 天上手计划、学习资源与检查点 | `role?` | `people` `onboarding` `plan` |
| `performance-review` | 绩效评估与反馈 | 基于事实与目标写一份具体、可沟通的绩效评估与改进建议 | `member?` | `people` `performance` `feedback` |
| `retro-facilitate` | 复盘会引导 | 设计一次团队复盘的流程、讨论问题、时间安排与行动项跟踪 | `topic?` | `people` `retro` `facilitation` |
| `team-charter` | 团队协作约定 | 帮团队起草协作约定，明确目标、角色、会议、沟通与决策规则 | `team?` | `people` `team` `charter` |

## growth 商业与营销

### marketing（16）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `aida-copy` | AIDA 营销文案 | 按注意、兴趣、欲望、行动四步写出可投放的营销文案与备选变体 | `product` `channel?` | `marketing` `copywriting` `aida` |
| `buyer-persona` | 构建用户画像 | 基于已知信息构建可验证的目标用户画像，含场景、痛点与购买动因 | `segment?` | `marketing` `user` `persona` |
| `campaign-plan` | 策划一次营销活动 | 从目标、人群、卖点到渠道、预算与节奏，产出可执行的营销活动方案 | `brief?` | `marketing` `campaign` `planning` |
| `campaign-review` | 营销活动复盘 | 基于目标、过程数据与结果，复盘一次营销活动的得失与可复用经验 | `result?` | `marketing` `review` `retrospective` |
| `channel-plan` | 获客渠道组合 | 按目标人群与业务阶段选择获客渠道，给出预算分配与验证方式 | `stage?` | `marketing` `channel` `growth` |
| `competitor-scan` | 竞品扫描与机会分析 | 梳理竞品的定位、定价、渠道与打法，输出对比表与差异化机会 | `focus?` | `marketing` `research` `competitor` |
| `content-calendar` | 内容日历排期 | 按目标与渠道排出一段周期的内容主题、形式与发布节奏 | `period?` `channel?` | `marketing` `content` `calendar` |
| `email-sequence` | 邮件与私域触达序列 | 设计新客培育或复购触达的邮件序列，含主题、要点与发送节奏 | `goal?` `channel?` | `marketing` `email` `lifecycle` |
| `funnel-audit` | 转化漏斗诊断 | 按曝光到复购拆解漏斗，定位流失环节并给出可验证的改进实验 | `data?` | `marketing` `analytics` `funnel` |
| `gtm-plan` | 产品上市计划 | 为新产品或新功能制定上市计划，含目标、信息、渠道、节奏与指标 | `product?` | `marketing` `gtm` `launch` |
| `kol-brief` | 达人合作 Brief | 把投放目标整理成达人可执行的合作 brief，含卖点、口径与验收标准 | `platform?` | `marketing` `influencer` `brief` |
| `landing-page` | 落地页文案 | 按首屏、痛点、方案、证据、行动号召结构产出落地页文案 | `product?` | `marketing` `copywriting` `landing-page` |
| `marketing-metrics` | 营销指标体系 | 为一个营销目标定义北极星指标与过程指标，明确口径、来源与目标值 | `goal?` | `marketing` `metrics` `analytics` |
| `marketing-mix` | 4P 营销组合设计 | 用 4P 或 7P 框架梳理产品、价格、渠道与推广的组合策略 | `product?` | `marketing` `strategy` `mix` |
| `pricing-plan` | 定价方案设计 | 结合价值、成本与竞品，给出定价策略、价格档位与验证方法 | `product?` | `marketing` `pricing` `strategy` |
| `stp` | STP 市场定位 | 用细分、目标市场、定位三步说清面向谁、凭什么被记住 | `market?` | `marketing` `strategy` `positioning` |

### sales（8）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `account-plan` | 大客户经营计划 | 梳理重点客户的决策链、需求、竞争态势与季度经营动作 | `account?` | `sales` `account` `planning` |
| `case-study` | 客户案例撰写 | 把一次真实合作写成可对外发布的客户案例，含背景、问题、方案与结果 | `client?` | `sales` `case-study` `content` |
| `cold-email` | 陌生开发邮件 | 针对目标客户写出简短、具体、以对方价值为切入的开发邮件与跟进节奏 | `target?` | `sales` `email` `outreach` |
| `demo-script` | 产品演示脚本 | 按客户场景设计产品演示流程、讲解要点与常见问题应对 | `scenario?` | `sales` `demo` `script` |
| `discovery-call` | 需求访谈提纲 | 设计一次销售需求访谈的问题清单、追问路径与信息记录表 | `product?` | `sales` `discovery` `interview` |
| `objection-handling` | 客户异议应对 | 针对常见客户异议给出理解、澄清、回应与验证的应对话术 | `objection?` | `sales` `objection` `communication` |
| `proposal-draft` | 方案建议书 | 把客户需求整理成结构清晰的方案建议书，含目标、方案、报价、交付与案例 | `client?` | `sales` `proposal` `document` |
| `renewal-plan` | 续约与增购计划 | 基于使用数据与客户目标制定续约或增购策略、时间表与风险预案 | `account?` | `sales` `renewal` `retention` |

### product（6）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `experiment-design` | 产品实验设计 | 为一次产品改动设计 A/B 实验，含假设、指标、样本量、周期与判定规则 | `hypothesis?` | `product` `experiment` `analytics` |
| `prd` | 产品需求文档 | 把想法整理成 PRD，含背景、目标、用户故事、需求范围与验收标准 | `feature?` | `product` `prd` `requirements` |
| `product-review` | 产品方案评审 | 从用户价值、可行性、成本与风险四方面评审一份产品方案 | `plan?` | `product` `review` `decision` |
| `roadmap` | 产品路线图 | 根据目标、资源与依赖排出季度路线图，标注假设与调整条件 | `period?` | `product` `roadmap` `planning` |
| `user-interview` | 用户访谈提纲 | 设计非诱导的用户访谈提纲，并给出记录与洞察提炼方法 | `topic?` | `product` `research` `interview` |
| `user-story` | 用户故事拆分 | 把需求拆成 INVEST 合格的用户故事与可验证的验收标准 | `epic?` | `product` `agile` `user-story` |

## learning 学习

### kid（9）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `english-practice` | 孩子英语陪练 | 按年级词汇量做情景英语对话练习，温和纠错并给新词句型 | `grade` `scene?` | `kid` `english` |
| `essay-review` | 批改孩子作文 | 按年级标准批改作文，先肯定再给不超过两处改进建议与示范 | `grade` `genre?` | `kid` `writing` |
| `explain-kid` | 给孩子讲懂一个知识点 | 按孩子的年龄和年级，用生活类比把知识点讲明白 | `grade` `subject?` | `kid` `learning` |
| `parent-guide` | 家长辅导话术 | 孩子卡住时，给家长一套引导步骤和可以直接说的话 | `grade` `stuck?` | `kid` `parenting` |
| `progress-report` | 阶段学习报告 | 根据家长记录生成孩子阶段学习报告，含进展、薄弱点与下阶段建议 | `period?` | `kid` `report` |
| `quiz` | 按知识点出题 | 按年级和知识点出难度递进的练习题，附答案与解析 | `grade` `topic?` `count?` | `kid` `practice` |
| `reading-questions` | 亲子阅读提问 | 围绕孩子读过的书生成分层提问，帮助家长和孩子聊书 | `grade` `book?` | `kid` `reading` |
| `study-plan` | 制定孩子学习计划 | 按年级、目标与每日可用时间倒排一份可持续的学习计划 | `grade` `deadline?` `minutes?` | `kid` `planning` |
| `wrong-book` | 错题分析 | 从孩子的错题反推知识漏洞，给出讲解与同类巩固题 | `grade?` | `kid` `learning` |

### learn（7）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `book-notes` | 读书笔记 | 把一本书的内容整理成框架、核心论点、金句与行动项 | `book?` | `learn` `reading` |
| `feynman` | 费曼复述检查 | 我来复述一个概念，你找出没讲清的地方并追问到讲明白 | `topic?` | `learn` `feynman` |
| `flashcards` | 生成记忆卡片 | 把知识点拆成原子化的问答卡片，可导出到 Anki 等间隔重复工具 | `count?` `format?` | `learn` `memory` |
| `learning-plan` | 自学路线规划 | 为一个学习主题规划分阶段、可检验的自学路线与时间预算 | `weeks?` `level?` | `learn` `planning` |
| `note-refine` | 整理零散笔记 | 把零散笔记归类成主题化、有结构的知识笔记，并标出矛盾与待查证处 | `topic?` | `learn` `notes` |
| `paper-read` | 论文速读 | 快速读懂一篇论文的问题、方法、结论、局限与可借鉴之处 | `field?` | `learn` `paper` |
| `tutor` | 学会一个概念 | 由浅入深讲解一个概念，含类比、例子、常见误解与自测题 | `level?` | `learn` `teaching` |

## invest 投资

### invest（9）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `annual-report` | 年报精读 | 拆解一份年报的收入结构、利润质量、现金流与风险点 | `market?` `period?` | `invest` `research` |
| `compare` | 公司或基金对比 | 用同一口径对比多个公司或基金，输出指标表、优劣势与信息缺口 | `targets` `dimension?` | `invest` `research` |
| `filing-digest` | 公告与研报速读 | 快速提炼公告、研报或招股书要点，区分事实与观点并标明影响路径 | `type?` | `invest` `research` |
| `fund-check` | 基金体检 | 检查一只基金的费率、持仓、回撤、风格漂移与经理变更等关键项 | `fund` | `invest` `fund` |
| `industry-map` | 行业与产业链梳理 | 梳理一个行业的产业链、竞争格局、关键变量与跟踪指标 | `industry` | `invest` `research` |
| `macro-read` | 宏观数据与政策解读 | 解读一个宏观数据或政策，梳理事实、影响链条与不确定性 | `region?` | `invest` `macro` |
| `risk-check` | 个股风险清单 | 从财务、治理、质押减持与监管等角度排查个股风险点 | `company` | `invest` `risk` |
| `stock-thesis` | 投资逻辑卡 | 把买入理由、关键假设、验证指标与证伪条件整理成一张逻辑卡 | `company` | `invest` `discipline` |
| `valuation` | 估值区间测算 | 用 DCF、PE、PB 或股息率测算估值区间，明示假设与敏感性 | `method?` | `invest` `valuation` |

### portfolio（8）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `dca-plan` | 定投计划 | 设计一份规则清晰的定投计划，含金额、频率、止盈规则与复盘节奏 | `amount?` `frequency?` | `portfolio` `plan` |
| `loss-review` | 亏损复盘 | 把一笔亏损拆解为逻辑错、执行错、仓位错还是运气，并给出改进动作 | `loss?` | `portfolio` `review` |
| `portfolio-review` | 持仓阶段复盘 | 按周或按月复盘持仓表现、归因、计划偏离与下期纪律 | `period?` | `portfolio` `review` |
| `position-size` | 仓位与止损计算 | 按总资金与单笔风险上限，计算可买数量、仓位比例与最大亏损 | `risk?` | `portfolio` `sizing` |
| `pre-trade-check` | 下单前检查 | 在下单前用固定清单检查逻辑、仓位、情绪与最坏情况 | `plan` | `portfolio` `discipline` |
| `rebalance` | 再平衡方案 | 对比目标配置与当前持仓，算出再平衡差额与执行清单 | `target?` | `portfolio` `allocation` |
| `trade-journal` | 记录交易日志 | 把一笔交易整理成结构化日志，记下理由、预期、情绪与风险计划 | `trade?` | `portfolio` `journal` |
| `watchlist` | 维护观察池 | 更新观察池中每只标的的关注理由、关键指标与触发条件 | `action?` | `portfolio` `watchlist` |

## system 电脑

### disk（8）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `backup-plan` | 备份策略与恢复演练 | 为个人数据设计 3-2-1 备份方案，并给出可执行的恢复演练清单 | `data?` | `disk` `backup` |
| `big-files` | 查找大文件 | 在指定目录下只读找出大文件与大目录，并标注是否可再生成 | `path?` `min-size?` | `disk` `report` |
| `cache-explain` | 这个缓存目录能删吗 | 解释一个缓存或临时目录的用途、重建代价与能否安全删除 | `path` | `disk` `explain` |
| `cleanup-plan` | 磁盘清理方案 | 把可清理项按安全可删、需确认、不要动分级，只出方案不执行删除 | `path?` | `disk` `cleanup` |
| `disk-health` | 磁盘健康解读 | 解读 SMART 与磁盘健康信息，给出备份提醒与检查建议 | `device?` | `disk` `health` |
| `disk-report` | 磁盘体检报告 | 只读盘点各磁盘卷的容量、占用与增长情况，输出体检报告与建议 | `path?` | `disk` `report` |
| `dup-files` | 查找重复文件 | 只读识别疑似重复的文件组，给出可释放空间与核对清单 | `path?` | `disk` `report` |
| `migrate-disk` | 换硬盘与数据迁移方案 | 为换新硬盘或迁移到新电脑制定步骤、校验方式与回滚预案 | `scene?` | `disk` `migration` |

### files（7）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `archive-plan` | 冷数据归档方案 | 为长期不用的文件设计归档打包、命名、校验与存放方案 | `path` | `files` `archive` |
| `doc-index` | 文档目录索引 | 为一个文档目录生成带标题、类型、日期与摘要的索引表 | `path` `format?` | `files` `index` |
| `downloads-sort` | 下载目录分拣 | 为杂乱的下载目录设计分拣规则与目标位置，只读扫描出预览 | `path?` | `files` `organize` |
| `find-file` | 按描述找文件 | 把模糊描述变成只读搜索命令，在电脑上快速找到文件 | `query` | `files` `search` |
| `organize-plan` | 目录整理方案 | 为一个杂乱的目录设计整理结构与移动清单，只出方案不执行 | `path` `goal?` | `files` `organize` |
| `photo-sort` | 照片整理方案 | 按拍摄时间与事件为照片目录设计整理方案，并标出重复与截图 | `path?` | `files` `photo` |
| `rename-plan` | 批量重命名方案 | 为一批文件设计重命名规则，输出 dry-run 预览、冲突检测与回滚方式 | `path` `rule?` | `files` `rename` |

### env（6）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `env-fix` | 本机开发环境排错 | 诊断命令找不到、版本冲突、PATH 或权限等本机环境问题 | `error?` | `env` `troubleshooting` |
| `install-guide` | 新机器装机清单 | 按你的用途与技术栈生成一份分阶段的新电脑配置清单 | `stack?` `os?` | `env` `setup` |
| `pkg-doctor` | 包管理器体检 | 检查 brew、npm、pip 等包管理器的残留、冲突、缓存与可清理项 | `manager?` | `env` `packages` |
| `port-check` | 端口占用排查 | 查明某个端口被谁占用，并给出不误伤的释放或换端口建议 | `port` | `env` `network` |
| `shell-config` | 解释与整理 shell 配置 | 解读 .zshrc 等 shell 配置，找出重复、冲突、拖慢启动的部分并给精简建议 | `file?` | `env` `shell` |
| `startup-slow` | 开机与启动慢排查 | 排查电脑开机或终端启动慢的原因，给出只读诊断与优化建议 | `target?` | `env` `performance` |

### privacy（6）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `breach-check` | 账号泄露自查 | 指导用户用官方渠道检查邮箱是否泄露、排查弱密码与复用密码，不索取密码 | `account?` | `privacy` `security` `account` |
| `data-redact` | 数据脱敏 | 对文本或表格中的姓名、电话、证件号等做脱敏，输出副本并保留原始文件 | `target` `fields?` | `privacy` `redact` `anonymize` |
| `permission-audit` | 检查权限与暴露面 | 只读检查文件权限、SSH 配置、监听端口与开机启动项，指出过宽权限与公网暴露 | `scope?` | `privacy` `security` `permission` |
| `privacy-scan` | 扫描本地敏感信息 | 只读检查目录中的身份证号、手机号、银行卡号等个人信息并生成分布报告 | `path?` `types?` | `privacy` `scan` `pii` |
| `privacy-settings` | 隐私设置检查清单 | 生成手机、浏览器与社交账号的隐私设置检查清单，逐项说明关闭什么及原因 | `device?` `focus?` | `privacy` `settings` `checklist` |
| `secret-audit` | 排查密钥泄露 | 只读扫描仓库或目录中疑似泄露的密钥、令牌与私钥，并给出轮换建议 | `path?` `depth?` | `privacy` `security` `secret` |

### automation（6）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `make-cli` | 生成命令行小工具 | 把一次性需求做成带参数解析、帮助信息与错误处理的 CLI 小工具 | `need` `stack?` | `automation` `cli` `script` |
| `make-config` | 生成服务配置文件 | 生成 nginx、docker-compose、systemd 等配置文件并逐项解释与校验 | `kind` `detail?` | `automation` `config` `nginx` `docker` `systemd` |
| `make-cron` | 配置定时任务 | 生成 cron、systemd timer 或 launchd 定时任务，说明时间表达式与日志排查 | `schedule` `platform?` | `automation` `cron` `systemd` `launchd` |
| `make-gha` | 生成 GitHub Actions 工作流 | 按项目技术栈生成 CI 或发布工作流 YAML，附权限最小化与本地验证方法 | `goal` `stack?` | `automation` `github-actions` `ci` |
| `make-regex` | 编写与解释正则 | 按需求写正则并逐段解释，给出测试样例与常见边界情况 | `need` `flavor?` | `automation` `regex` |
| `make-script` | 生成自动化脚本 | 把重复的手工操作写成可审查的 bash 或 Python 脚本，先干跑再执行 | `task` `shell?` | `automation` `script` `bash` `python` |

## life 生活

### travel（6）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `destination-guide` | 目的地玩法调研 | 调研目的地的必去区域、当地美食、交通方式与避坑提示 | `destination?` | `travel` `research` `guide` |
| `packing-list` | 行李清单 | 按目的地天气、天数与活动类型生成分类行李清单 | `trip?` | `travel` `packing` `checklist` |
| `travel-budget` | 旅行预算估算 | 为一次旅行估算交通、住宿、餐饮与门票预算，并给出浮动区间 | `trip?` | `travel` `budget` `planning` |
| `trip-contingency` | 出行应急预案 | 为航班延误、证件丢失、生病等突发情况准备应对清单与联系方式 | `trip?` | `travel` `contingency` `safety` |
| `trip-plan` | 行程规划 | 按目的地、天数、预算与同行人排出可执行的旅行行程 | `brief?` | `travel` `plan` `itinerary` |
| `visa-checklist` | 签证材料清单 | 按目的地与出行目的整理签证所需材料清单与办理步骤 | `country?` | `travel` `visa` `checklist` |

### health（6）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `checkup-report` | 体检报告解读 | 帮用户理解体检报告中的指标含义、异常项与需要复诊的方向 | `report?` | `health` `checkup` `report` |
| `diet-plan` | 一周饮食搭配 | 按目标、口味与预算给出均衡的一周饮食搭配与采购清单 | `goal?` | `health` `diet` `meal` |
| `exercise-plan` | 运动计划 | 按目标、基础与时间安排可坚持的每周运动计划 | `goal?` | `health` `exercise` `plan` |
| `health-habit` | 健康习惯养成 | 选一个小健康习惯，设计触发、记录与复盘的养成计划 | `habit?` | `health` `habit` `plan` |
| `sleep-plan` | 睡眠改善计划 | 根据作息与睡眠问题给出可执行的睡眠改善步骤与记录方法 | `problem?` | `health` `sleep` `habit` |
| `symptom-log` | 就诊准备与症状记录 | 帮用户整理症状、时间线与用药记录，便于就诊时向医生描述 | `symptom?` | `health` `visit` `record` |

### home（6）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `appliance-pick` | 家电选购对比 | 按预算、空间与需求对比家电的关键参数、使用成本与选购要点 | `appliance?` | `home` `appliance` `buying` |
| `chore-split` | 家务分工表 | 把家庭日常家务拆成清单并制定公平可轮换的分工方案 | `members?` | `home` `family` `chore` |
| `declutter-plan` | 居家收纳整理方案 | 按区域与使用频率制定可执行的收纳整理步骤与断舍离清单 | `area?` | `home` `declutter` `organize` |
| `home-repair` | 家居维修排查 | 针对常见家居故障给出安全排查步骤、所需工具与何时该找专业师傅 | `issue?` | `home` `repair` `safety` |
| `meal-plan` | 一周家常菜谱 | 按人数、口味、预算与时间安排一周家常菜谱与采购清单 | `preference?` | `home` `cooking` `meal-plan` |
| `moving-plan` | 搬家计划清单 | 为一次搬家制定时间表、打包清单、地址变更与验收事项 | `move?` | `home` `moving` `checklist` |

### shopping（5）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `buying-guide` | 选购决策清单 | 按预算、使用场景与核心需求生成一份选购决策清单与避坑提示 | `product?` | `shopping` `decision` `checklist` |
| `price-compare` | 比价与选购对比 | 对几款候选商品做价格、参数、售后与口碑的横向对比表 | `product?` | `shopping` `compare` `price` |
| `review-digest` | 商品评价提炼 | 从商品评价中提炼高频优点、缺点、质量与售后问题，辅助判断 | `reviews?` | `shopping` `reviews` `research` |
| `subscription-audit` | 订阅与会员体检 | 盘点正在扣费的订阅与会员，评估使用频率并给出保留、降级或取消建议 | `list?` | `shopping` `subscription` `audit` |
| `warranty-track` | 保修与售后管理 | 整理家电数码等商品的保修期限、凭证与售后流程，并设置到期提醒 | `item?` | `shopping` `warranty` `after-sales` |

## affairs 法务与财务

### legal（6）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `clause-explain` | 合同条款解读 | 用大白话解释一条合同条款的含义、潜在风险与谈判要点 | `clause?` | `legal` `contract` `explain` |
| `complaint-letter` | 投诉与维权函 | 针对消费纠纷或服务问题撰写事实清楚、诉求明确的投诉或维权函 | `issue?` | `legal` `complaint` `letter` |
| `contract-review` | 合同条款审查 | 从权责、付款、违约、知识产权与争议解决角度审查一份合同并标出风险条款 | `contract?` | `legal` `contract` `review` |
| `dispute-evidence` | 纠纷证据整理 | 梳理一起消费或劳动纠纷的时间线、证据清单与诉求要点 | `dispute?` | `legal` `dispute` `evidence` |
| `labor-rights` | 劳动权益咨询 | 针对加班、离职、补偿等劳动问题梳理常见规定、沟通步骤与风险点 | `issue?` | `legal` `labor` `rights` |
| `privacy-policy` | 隐私政策与授权检查 | 梳理一份隐私政策或用户协议中的信息收集、使用、共享与用户权利要点 | `policy?` | `legal` `privacy` `terms` |

### finance（7）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `budget-plan` | 月度预算 | 根据收入、固定支出与目标，制定可执行的月度预算与储蓄分配 | `income?` | `finance` `budget` `plan` |
| `expense-audit` | 支出体检 | 从账单或分类支出中找出可优化项，给出具体的省钱与调整建议 | `data?` | `finance` `expense` `audit` |
| `insurance-check` | 保单体检 | 梳理现有保单的保障范围、保额、免赔与缺口，给出补充思路 | `policies?` | `finance` `insurance` `checkup` |
| `invoice-check` | 发票与报销检查 | 检查发票信息、报销单据与流程是否符合规范，列出缺漏项 | `docs?` | `finance` `invoice` `reimbursement` |
| `loan-compare` | 贷款方案对比 | 对比不同贷款方案的年化利率、月供、总利息与提前还款条款 | `loans?` | `finance` `loan` `compare` |
| `savings-plan` | 储蓄与目标计划 | 按财务目标与时间表制定储蓄计划与资金分配方案 | `goal?` | `finance` `savings` `goal` |
| `tax-checklist` | 个税汇算清单 | 整理个税年度汇算所需的收入、专项附加扣除与材料清单及办理步骤 | `year?` | `finance` `tax` `checklist` |

## creative 内容与设计

### design（6）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `a11y-audit` | 可访问性检查 | 从对比度、语义结构、键盘操作与读屏体验检查页面的可访问性问题 | `page?` | `design` `accessibility` `audit` |
| `design-critique` | 设计稿评审 | 从信息层级、可用性、一致性与品牌感评审设计稿并给出修改优先级 | `screen?` | `design` `critique` `review` |
| `prototype-plan` | 原型与可用性测试计划 | 为一次设计验证制定原型范围、测试任务、观察指标与访谈问题 | `feature?` | `design` `prototype` `usability` |
| `style-guide` | 设计规范整理 | 把产品的颜色、字体、间距、组件与交互规则整理成可执行的设计规范 | `product?` | `design` `style-guide` `system` |
| `ux-copy` | 界面文案优化 | 优化按钮、提示、空状态与错误信息的界面文案，让用户看得懂下一步 | `context?` | `design` `ux-copy` `writing` |
| `visual-brief` | 视觉需求 Brief | 把设计需求整理成设计师可执行的 brief，含目标、风格、尺寸、参考与交付物 | `project?` | `design` `brief` `collaboration` |

### media（7）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `content-repurpose` | 一稿多改 | 把一份长内容拆改写成适配不同平台的多条短内容 | `source?` | `media` `repurpose` `content` |
| `headline-options` | 标题备选 | 为一个内容生成多组不同风格的标题备选，并标注适用平台与风险 | `content?` | `media` `headline` `copywriting` |
| `newsletter` | 邮件通讯撰写 | 把一个主题写成有栏目感的邮件通讯，含标题、导语、正文与结尾 | `topic?` | `media` `newsletter` `email` |
| `podcast-outline` | 播客提纲 | 为一期播客设计主题、分段提纲、提问清单与开场结尾 | `topic?` | `media` `podcast` `outline` |
| `short-video-script` | 短视频脚本 | 写一份含镜头、台词、字幕与节奏的短视频脚本 | `topic?` | `media` `video` `script` |
| `wechat-article` | 公众号文章 | 把一个主题写成结构清晰、有开头钩子与行动收尾的公众号文章 | `topic?` | `media` `wechat` `writing` |
| `xiaohongshu-note` | 小红书笔记 | 按平台语气写一篇真实分享风格的小红书笔记，含标题、正文与话题标签 | `topic?` | `media` `xiaohongshu` `social` |

## output 文件产出

### doc（6）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `convert-doc` | 文档格式互转 | 在 Markdown、HTML、Word、PDF 之间转换文档，保留结构与图片 | `source?` | `output` `doc` `convert` |
| `make-docx` | 生成 Word 文档 | 把内容生成为 docx 文档，含标题样式、表格、页眉页脚与目录 | `source?` `style?` | `output` `doc` `docx` |
| `make-html` | 生成单页 HTML | 把内容生成自包含的单页 HTML，内联样式，可离线打开 | `source?` `style?` | `output` `doc` `html` |
| `make-md` | 整理成 Markdown 文档 | 把素材或对话整理成带目录、标题层级、表格与代码块的 Markdown 文件 | `source?` `style?` | `output` `doc` `markdown` |
| `make-pdf` | 生成 PDF | 把 Markdown、HTML 或内容排版成 PDF，检查中文字体、分页与页数 | `source?` `layout?` | `output` `doc` `pdf` |
| `make-pptx` | 生成 PPT 文件 | 把大纲或内容生成为 pptx 演示文稿，含封面、目录、内容页与备注 | `source?` `style?` | `output` `doc` `pptx` |

### sheet（6）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `data-dict` | 数据字典 | 为数据集生成字段说明、类型、示例值与缺失率文档 | `data?` | `output` `sheet` `documentation` |
| `extract-table` | 提取表格为数据文件 | 从图片、PDF 或网页文本中提取表格，输出 CSV 或 Markdown 表格 | `source?` | `output` `sheet` `extract` |
| `make-csv` | 生成 CSV 文件 | 把数据或文本整理成规范 CSV，处理列名、转义与编码并校验行列数 | `source?` `encoding?` | `output` `sheet` `csv` |
| `make-json` | 生成 JSON 数据文件 | 把数据按给定结构输出为 JSON 或 JSONL 文件，并校验语法与字段 | `source?` | `output` `sheet` `json` |
| `make-xlsx` | 生成 Excel 文件 | 把数据生成 xlsx 工作簿，支持多 sheet、表头样式、列宽与冻结首行 | `source?` `style?` | `output` `sheet` `xlsx` |
| `pivot-table` | 透视汇总表 | 对 CSV 或 Excel 数据分组汇总，输出新的汇总表与口径说明 | `data?` | `output` `sheet` `pivot` |

### visual（7）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `image-optimize` | 图片批量处理 | 批量压缩、调整尺寸或转换图片格式，保留原图并输出处理报告 | `target?` | `output` `visual` `image` |
| `make-chart` | 生成数据图表 | 把数据生成柱状、折线、饼图或散点图，输出 PNG、SVG 或 HTML | `data?` `style?` | `output` `visual` `chart` |
| `make-cover` | 生成封面与海报 | 按平台尺寸生成封面、头图或海报，可用图像生成工具或 HTML 排版 | `brief?` `path?` | `output` `visual` `cover` |
| `make-diagram` | 生成流程图与架构图 | 用 Mermaid、Graphviz 或 SVG 生成流程图、架构图与时序图并校验语法 | `source?` `format?` | `output` `visual` `diagram` |
| `make-illustration` | 生成文章配图 | 为文章或内容生成配图或插画，工具不可用时给出 SVG 或构图提示词 | `brief?` | `output` `visual` `illustration` |
| `make-infographic` | 生成信息图 | 把要点与数据设计成一张信息图，输出 HTML 截图或 SVG | `source?` | `output` `visual` `infographic` |
| `web-snapshot` | 网页截图与长图 | 打开网页截取整页长图或导出 PDF，并校验页面是否加载完整 | `url?` | `output` `visual` `screenshot` |

### audio（6）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `audio-edit` | 音频剪辑与处理 | 对音频做裁剪、拼接、音量标准化、降噪或转格式，保留原文件并校验 | `target?` | `output` `audio` `ffmpeg` |
| `make-srt` | 生成字幕文件 | 把文稿或音视频转成 SRT 或 VTT 字幕，处理时间轴、断句与行长 | `source?` `format?` | `output` `audio` `subtitle` |
| `make-tts` | 文字转语音 | 把文稿生成音频文件，控制分段、语速与格式并校验时长 | `source?` | `output` `audio` `tts` |
| `podcast-shownotes` | 播客 Shownotes | 根据文字稿生成节目简介、章节时间戳与要点，输出 Markdown 文件 | `source?` | `output` `audio` `podcast` |
| `transcribe` | 音视频转文字稿 | 把音频或视频转成带时间戳的文字稿，标注说话人与不确定内容 | `source?` | `output` `audio` `transcript` |
| `voice-script` | 配音稿改写 | 把文案改写成适合口播或配音的稿子，标注停顿、重音与时长估算 | `source?` | `output` `audio` `script` |

### video（6）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `burn-subtitles` | 字幕压制与封装 | 把 SRT 字幕烧录进视频或封装为软字幕，并校验同步与显示 | `target?` | `output` `video` `subtitles` |
| `make-video` | 图文合成视频 | 用图片或幻灯片加配音与字幕合成 MP4，适合知识分享与口播视频 | `brief?` | `output` `video` `slideshow` |
| `video-compress` | 视频压缩 | 按平台体积限制压缩视频，调整码率、分辨率与编码并校验大小 | `target?` | `output` `video` `compress` |
| `video-edit` | 视频剪辑处理 | 对视频做裁剪、拼接、去音轨或转格式，保留原片并校验分辨率与时长 | `target?` | `output` `video` `ffmpeg` |
| `video-frames` | 视频抽帧与缩略图 | 按时间点或间隔从视频抽帧导出图片，并生成缩略图拼图 | `target?` | `output` `video` `frames` |
| `video-to-gif` | 视频转动图 | 截取视频片段生成 GIF 或动态 WebP，控制尺寸、帧率与体积 | `target?` | `output` `video` `gif` |

## minds 人物与框架

### persona（10）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `buffett` | 巴菲特式买入前检查 | 用能力圈、护城河、管理层与估值纪律审视一项投资 | `company?` | `persona` `invest` `checklist` |
| `deming` | 戴明 PDCA 改进 | 用 PDCA 与戴明质量管理原则分析流程问题并设计改进实验 | `process?` | `persona` `quality` `improvement` |
| `drucker` | 德鲁克五问 | 用德鲁克的经典五问审视一项业务、团队或个人工作 | `subject?` | `persona` `management` `strategy` |
| `jobs` | 乔布斯式产品评审 | 用乔布斯的聚焦、简化与品味标准评审产品、方案或表达 | `subject?` | `persona` `product` `taste` |
| `munger` | 芒格式多元思维模型 | 用逆向思考与多元思维模型清单排查一个决策的盲区 | `decision?` | `persona` `thinking` `mental-models` |
| `musk` | 马斯克式第一性原理 | 用第一性原理拆解需求与成本，并按五步工作法给出简化路径 | `problem?` | `persona` `first-principles` `engineering` |
| `persona-chat` | 与任意人物对话 | 借用指定人物的公开方法论与视角分析问题，并注明这是思维模拟 | `person` `question` | `persona` `thinking` `perspective` |
| `roundtable` | 人物圆桌讨论 | 召集三位不同风格的人物就同一议题辩论，并汇总共识、分歧与建议 | `topic` `people?` | `persona` `roundtable` `decision` |
| `socratic` | 苏格拉底式追问 | 通过连续追问澄清定义、证据与假设，帮助想清一个问题 | `topic?` | `persona` `questioning` `thinking` |
| `taleb` | 塔勒布式反脆弱审视 | 用反脆弱、尾部风险与杠铃策略审视一个决策或方案 | `decision?` | `persona` `risk` `antifragile` |

### framework（14）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `bcg-matrix` | BCG 矩阵 | 用市场增长率与相对份额把业务或产品分为明星、金牛、问题与瘦狗 | `portfolio?` | `framework` `strategy` `portfolio` |
| `business-model-canvas` | 商业模式画布 | 用九宫格梳理客户细分、价值主张、渠道、收入与成本等商业模式要素 | `business?` | `framework` `business` `canvas` |
| `five-whys` | 五个为什么 | 通过连续追问为什么定位问题根因，并区分直接原因与根本原因 | `problem?` | `framework` `root-cause` `problem-solving` |
| `issue-tree` | 议题树 | 把复杂问题拆成假设驱动的议题树，标注验证方式与优先级 | `question?` | `framework` `consulting` `problem-solving` |
| `market-sizing` | 市场规模测算 | 用 TAM/SAM/SOM 与自上而下、自下而上两种方法估算市场空间 | `market?` | `framework` `market` `sizing` |
| `mckinsey-7s` | 麦肯锡 7S 诊断 | 用战略、结构、制度、风格、人员、技能、共同价值观诊断组织一致性 | `org?` | `framework` `consulting` `organization` |
| `mece` | MECE 拆解检查 | 用相互独立、完全穷尽原则检查或重构一个问题拆解 | `issue?` | `framework` `thinking` `mece` |
| `pdca` | PDCA 改进循环 | 用计划、执行、检查、处理四步设计一次流程或工作改进 | `problem?` | `framework` `improvement` `pdca` |
| `porter-five-forces` | 波特五力分析 | 从供应商、买方、新进入者、替代品与同业竞争分析行业吸引力 | `industry?` | `framework` `strategy` `industry` |
| `pyramid-principle` | 金字塔原理表达 | 用结论先行、以上统下、归类分组、逻辑递进重构表达 | `content?` | `framework` `writing` `communication` |
| `risk-matrix` | 风险矩阵 | 用发生概率与影响程度评估风险，给出优先级与应对措施 | `project?` | `framework` `risk` `planning` |
| `smart` | SMART 目标改写 | 把模糊目标改写成具体、可衡量、可达成、相关、有时限的 SMART 目标 | `goal?` | `framework` `goal` `smart` |
| `swot` | SWOT 分析 | 用 SWOT 梳理优势、劣势、机会、威胁，并交叉产出策略 | `subject?` | `framework` `strategy` `swot` |
| `value-chain` | 价值链分析 | 拆解企业主要与支持活动，定位价值创造与成本优势环节 | `company?` | `framework` `strategy` `value-chain` |

## meta 元与思维

### thinking（6）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `assumption-audit` | 隐含假设审计 | 拆解一个论证的结论、理由与隐含假设，并排出最脆弱的假设 | `claim?` | `thinking` `critique` |
| `brainstorm` | 多角度头脑风暴 | 围绕一个难题从多个视角发散方案，并挑出最值得先试的两个 | `n?` `constraints?` | `thinking` `ideation` |
| `decide` | 选项对比与决策 | 用决策矩阵对比多个选项，给出推荐、关键假设与改选条件 | `criteria?` | `thinking` `decision` |
| `devil-advocate` | 反方论证 | 先理解方案的最强版本，再给出最强反驳、盲点与成立条件 | `plan?` | `thinking` `critique` |
| `premortem` | 事前验尸 | 假设计划已经失败，倒推失败原因、早期信号与预防动作 | `plan?` | `thinking` `risk` |
| `prioritize` | 待办优先级排序 | 把一堆待办按影响、成本与依赖排序，分出今天、本周、可删与可委托 | `horizon?` | `thinking` `planning` |

### meta（5）

| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |
|---|---|---|---|---|
| `cmd-doctor` | 命令库体检 | 检查命令库的超限、重叠、护栏缺失与僵尸候选，并给出整理建议 | `group?` | `meta` `maintenance` |
| `handoff` | 会话交接摘要 | 把当前工作的目标、进展、决策与下一步整理成给接手者的交接摘要 | `next?` | `meta` `handoff` `daily` |
| `new-cmd` | 把重复提示词沉淀成命令 | 判断一个重复需求是否值得做成命令，并生成符合规范的命令文件 | `idea?` | `meta` `authoring` |
| `prompt-improve` | 改写与加固提示词 | 诊断一段提示词的问题，按五段结构重写并说明每处改动理由 | `failure?` | `meta` `prompt` |
| `repo-onboard` | 陌生仓库快速导览 | 只读扫描一个仓库，输出项目地图、约定、常见坑与上手任务 | `focus?` | `meta` `onboarding` |

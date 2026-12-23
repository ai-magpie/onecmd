# onecmd 命令目录（131 条）

> 由 `node scripts/lint.mjs --index` 从 `commands/` 自动生成，请勿手改。

**6 个群组 · 18 个小类 · 131 条命令**

| 群组 | 小类 | 命令数 |
|---|---|---|
| `dev` 研发 | `git` · `code` · `debug` · `ops` · `data` · `docs` | 40 |
| `work` 办公 | `office` · `writing` · `career` | 26 |
| `learning` 学习 | `kid` · `learn` | 16 |
| `invest` 投资 | `invest` · `portfolio` | 17 |
| `system` 电脑 | `disk` · `files` · `env` | 21 |
| `meta` 元与思维 | `thinking` · `meta` | 11 |
| **合计** | **18 个小类** | **131** |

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

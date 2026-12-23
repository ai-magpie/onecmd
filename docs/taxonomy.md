# 群组与小类

三层结构：**群组（Group）→ 小类（Category）→ 命令（Command）**。
一个群组 = 一类工作或生活场景，里面管理一组可靠命令。

- **群组是启用与同步单位**，不进入目录：工作电脑只同步 `dev + work + growth + creative + meta`，家里同步 `learning + invest + system + life + affairs + minds + meta + work`。
- **小类才是目录**：`commands/<小类>/<命令>.md`，目录只有一级，命令名全局唯一且保持短小。
- 群组映射与 profile 写在 [`onecmd.toml`](../onecmd.toml)。

**12 个群组 · 40 个小类 · 288 条命令**

| 群组                  | 定位                                   | 小类                                          | 命令数 |
| --------------------- | -------------------------------------- | --------------------------------------------- | ------ |
| `dev` 研发            | 写代码、排错、发布、数据、技术文档     | git · code · debug · ops · data · docs        | 40     |
| `work` 办公           | 文档、表格、演示、职场沟通、表达与管理 | office · writing · career · speaking · people | 37     |
| `growth` 商业与营销   | 营销工作流、销售与客户、产品管理       | marketing · sales · product                   | 30     |
| `learning` 学习       | 孩子学习 + 自我学习                    | kid · learn                                   | 16     |
| `invest` 投资         | 研究、估值、持仓纪律与复盘             | invest · portfolio                            | 17     |
| `system` 电脑         | 磁盘、文件、本机环境、隐私与自动化     | disk · files · env · privacy · automation     | 33     |
| `life` 生活           | 旅行、健康、居家、购物                 | travel · health · home · shopping             | 23     |
| `affairs` 法务与财务  | 合同与维权、个人财务                   | legal · finance                               | 13     |
| `creative` 内容与设计 | 设计评审与规范、内容创作               | design · media                                | 13     |
| `output` 文件产出     | 文档、表格、图片、音频与视频文件       | doc · sheet · visual · audio · video          | 31     |
| `minds` 人物与框架    | 借用人物视角 + 专业理论模型            | persona · framework                           | 24     |
| `meta` 元与思维       | 思考决策 + 命令库自身                  | thinking · meta                               | 11     |

---

## dev 研发（40）

| 小类         | 管什么                                   | 命令                                                                                                                 |
| ------------ | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `git`（7）   | 提交、PR、冲突、历史恢复                 | commit · split-commits · pr-desc · review-pr · resolve-conflict · changelog · git-rescue                             |
| `code`（9）  | 读码、审查、重构、测试、设计、迁移、依赖 | explain · review · refactor · add-tests · feature-plan · api-design · security-review · code-translate · dep-upgrade |
| `debug`（5） | 报错、缺陷、日志、性能、CI 失败          | trace-error · fix-bug · log-triage · perf-hunt · ci-fix                                                              |
| `ops`（8）   | shell、定时、发布、故障、容器、服务器    | explain-cmd · cron · release-plan · postmortem · incident-runbook · docker-explain · k8s-triage · server-audit       |
| `data`（5）  | SQL、表格分析、清洗、指标口径            | explain-sql · write-sql · analyze-csv · data-clean · metrics-define                                                  |
| `docs`（6）  | 技术文档                                 | write-readme · design-doc · write-adr · doc-sync · tutorial · api-reference                                          |

**边界**：`code` 不查运行时报错（归 `debug`）；`docs` 只写技术文档，对外汇报归 `work/office`；`ops` 的生产变更先 dry-run，只出方案与命令。

## work 办公（37）

| 小类            | 管什么                                                 | 命令                                                                                                                                                    |
| --------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `office`（10）  | 周报、纪要、PPT、Excel、邮件、OKR、长文档              | weekly-report · meeting-notes · meeting-to-todos · slide-outline · slide-script · excel-explain · excel-formula · email-draft · okr-draft · doc-extract |
| `writing`（8）  | 润色、翻译、摘要、提纲、压缩、改写、校对               | polish · translate · summarize · outline · reply-draft · condense · rewrite-style · proofread                                                           |
| `career`（8）   | 绩效、简历、面试、谈薪、1:1、反馈、难谈话              | self-review · resume · jd-match · interview-prep · salary-talk · one-on-one · feedback · difficult-conversation                                         |
| `speaking`（5） | 路演、故事化表达、演讲稿、问答预演、演示复盘           | pitch · storytelling · speech-draft · qa-prep · presentation-review                                                                                     |
| `people`（6）   | 面试评估、授权、绩效沟通、团队约定、复盘引导、新人上手 | hiring-interview · delegation · performance-review · team-charter · retro-facilitate · onboarding-plan                                                  |

**边界**：`office` 产出办公交付物；`writing` 只处理文字本身；`career` 只基于用户提供的材料，不编造经历；`speaking` 面向口头表达，书面稿归 `writing`；`people` 面向管人与协作，不替代 HR 制度与法律意见。

## growth 商业与营销（30）

| 小类              | 管什么                                                                                                          | 命令                                                                                                                                                                                                                                           |
| ----------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `marketing`（16） | 活动策划、竞品、定位、画像、4P、定价、渠道、文案、落地页、内容日历、邮件序列、达人 brief、GTM、漏斗、指标、复盘 | campaign-plan · competitor-scan · stp · buyer-persona · marketing-mix · pricing-plan · channel-plan · aida-copy · landing-page · content-calendar · email-sequence · kol-brief · gtm-plan · funnel-audit · marketing-metrics · campaign-review |
| `sales`（8）      | 开发信、需求访谈、异议、建议书、演示、案例、客户计划、续约                                                      | cold-email · discovery-call · objection-handling · proposal-draft · demo-script · case-study · account-plan · renewal-plan                                                                                                                     |
| `product`（6）    | PRD、用户故事、用户访谈、路线图、实验设计、方案评审                                                             | prd · user-story · user-interview · roadmap · experiment-design · product-review                                                                                                                                                               |

**边界**：`marketing` 面向市场与获客，`sales` 面向成交与客户经营，`product` 面向需求与方案；`work/writing` 只改文字，营销文案归 `marketing`。
**护栏**：`marketing` 与 `sales` 必须写"不夸大"；不编造数据与案例、不使用绝对化用语、不虚假宣传与骚扰。

## learning 学习（16）

| 小类         | 管什么             | 命令                                                                                                                                |
| ------------ | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| `kid`（9）   | 孩子学习，家长调用 | explain-kid · quiz · wrong-book · study-plan · essay-review · english-practice · reading-questions · parent-guide · progress-report |
| `learn`（7） | 自我学习与阅读     | tutor · feynman · paper-read · book-notes · learning-plan · flashcards · note-refine                                                |

**边界**：`kid` 面向 3–15 岁，家长可见全部输出；`learn` 面向成年学习者。`writing/summarize` 产出摘要，`learn/book-notes` 产出理解与行动项。

## invest 投资（17）

| 小类             | 管什么                                                           | 命令                                                                                                                     |
| ---------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `invest`（9）    | 财报、公告、估值、对比、基金、行业、宏观、逻辑卡、风险           | annual-report · filing-digest · valuation · compare · fund-check · industry-map · macro-read · stock-thesis · risk-check |
| `portfolio`（8） | 交易日志、下单前检查、复盘、再平衡、仓位、定投、亏损复盘、观察池 | trade-journal · pre-trade-check · portfolio-review · rebalance · position-size · dca-plan · loss-review · watchlist      |

**护栏**：不构成投资建议；不预测价格与点位；不推荐具体买卖；不代下单；数据带来源与日期，缺失写"未知"；输出末尾固定风险提示。涉及图表时按 A 股习惯红涨绿跌，金额默认 ¥。

## system 电脑（33）

| 小类              | 管什么                                                                         | 命令                                                                                                          |
| ----------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `disk`（8）       | 磁盘体检、大文件、清理方案、重复文件、缓存、健康、备份、迁移                   | disk-report · big-files · cleanup-plan · dup-files · cache-explain · disk-health · backup-plan · migrate-disk |
| `files`（7）      | 目录整理、重命名、下载分拣、照片、查找、归档、文档索引                         | organize-plan · rename-plan · downloads-sort · photo-sort · find-file · archive-plan · doc-index              |
| `env`（6）        | 本机环境排错、端口、shell 配置、包管理、装机、启动慢                           | env-fix · port-check · shell-config · pkg-doctor · install-guide · startup-slow                               |
| `privacy`（6）    | 密钥泄露排查、敏感信息扫描、数据脱敏、权限与暴露面、账号泄露自查、隐私设置清单 | secret-audit · privacy-scan · data-redact · permission-audit · breach-check · privacy-settings                |
| `automation`（6） | 自动化脚本、正则、服务配置、GitHub Actions、定时任务、CLI 小工具               | make-script · make-regex · make-config · make-gha · make-cron · make-cli                                      |

**护栏**：`disk` 默认只读，只出报告与方案；不出现递归强制删除；删除只能走废纸篓并逐项确认。`files` 的移动与改名先 dry-run 预览。服务器巡检归 `dev/ops`。`privacy` 必须写"不索取密码"（不要求密码、验证码、私钥，不回显完整敏感值）；`automation` 必须写"先审查再运行"（不自动执行或写入系统配置，由用户确认后再运行）。

## life 生活（23）

| 小类            | 管什么                                         | 命令                                                                                             |
| --------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `travel`（6）   | 行程、行李、签证、预算、目的地调研、应急预案   | trip-plan · packing-list · visa-checklist · travel-budget · destination-guide · trip-contingency |
| `health`（6）   | 体检解读、运动、睡眠、饮食、就诊记录、习惯养成 | checkup-report · exercise-plan · sleep-plan · diet-plan · symptom-log · health-habit             |
| `home`（6）     | 菜谱、收纳、家电选购、搬家、维修排查、家务分工 | meal-plan · declutter-plan · appliance-pick · moving-plan · home-repair · chore-split            |
| `shopping`（5） | 比价、选购决策、评价提炼、保修管理、订阅体检   | price-compare · buying-guide · review-digest · warranty-track · subscription-audit               |

**边界**：`life` 面向个人与家庭日常，不替代专业医疗、维修与法律意见；`invest` 管投资，`finance` 管日常收支预算。
**护栏**：`health` 必须写"不构成医疗建议"（不诊断、不推荐用药，危急情况提示立即就医）。

## affairs 法务与财务（13）

| 小类           | 管什么                                                               | 命令                                                                                                        |
| -------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `legal`（6）   | 合同审查、条款解读、隐私政策、投诉维权、纠纷证据、劳动权益           | contract-review · clause-explain · privacy-policy · complaint-letter · dispute-evidence · labor-rights      |
| `finance`（7） | 月度预算、支出体检、个税清单、发票报销、贷款对比、保单体检、储蓄计划 | budget-plan · expense-audit · tax-checklist · invoice-check · loan-compare · insurance-check · savings-plan |

**边界**：`legal` 只做梳理与准备，不替代执业律师；`finance` 管个人收支与工具性事务，不推荐具体金融产品；`invest` 管投资研究与纪律。
**护栏**：`legal` 必须写"不构成法律意见"；`finance` 必须写"不构成财务建议"（个税类同时写"不构成税务建议"）。

## creative 内容与设计（13）

| 小类          | 管什么                                                             | 命令                                                                                                                         |
| ------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `design`（6） | 设计评审、界面文案、可访问性、设计规范、视觉 brief、原型测试       | design-critique · ux-copy · a11y-audit · style-guide · visual-brief · prototype-plan                                         |
| `media`（7）  | 公众号、小红书、短视频脚本、播客提纲、邮件通讯、一稿多改、标题备选 | wechat-article · xiaohongshu-note · short-video-script · podcast-outline · newsletter · content-repurpose · headline-options |

**边界**：`creative` 面向内容产出与设计协作，`growth/marketing` 面向营销策略与投放转化；`work/writing` 负责通用文字润色。
**护栏**：`media` 必须写"不夸大"（不标题党、不编造数据、商业合作需标注）。

## output 文件产出（31）

| 小类          | 管什么                                                              | 命令                                                                                                          |
| ------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `doc`（6）    | Markdown、单页 HTML、PDF、Word、PPT 与格式互转                      | make-md · make-html · make-pdf · make-docx · make-pptx · convert-doc                                          |
| `sheet`（6）  | CSV、Excel、JSON、表格提取、透视汇总、数据字典                      | make-csv · make-xlsx · make-json · extract-table · pivot-table · data-dict                                    |
| `visual`（7） | 图表、流程图/架构图、信息图、封面海报、配图、网页截图、图片批量处理 | make-chart · make-diagram · make-infographic · make-cover · make-illustration · web-snapshot · image-optimize |
| `audio`（6）  | 字幕文件、转写、配音合成、旁白稿、音频剪辑、播客 show notes         | make-srt · transcribe · make-tts · voice-script · audio-edit · podcast-shownotes                              |
| `video`（6）  | 视频剪辑、压缩、转 GIF、抽帧、图文成片、烧字幕                      | video-edit · video-compress · video-to-gif · video-frames · make-video · burn-subtitles                       |

**边界**：`output` 只负责"把内容变成可交付文件"并校验产物，不替代内容创作：策划归 `work/office`、`creative`，分析归 `dev/data`，文案归 `growth/marketing`。
**护栏**：整个群组必须写"不假装成功"（工具缺失或生成失败时说明并降级，不谎报文件已生成）与"不编造数据"（图表与表格数据来自输入）；`visual`、`audio`、`video` 小类还必须写"不侵犯版权"（不生成真实人物肖像、商标或受版权保护的角色，不克隆他人声音，只处理用户有权使用的素材）。

## minds 人物与框架（24）

| 小类              | 管什么                         | 命令                                                                                                                                                                                        |
| ----------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `persona`（10）   | 借用知名人物的公开方法论与视角 | persona-chat · jobs · musk · buffett · munger · socratic · taleb · drucker · deming · roundtable                                                                                            |
| `framework`（14） | 经典专业理论与分析模型         | swot · smart · mece · issue-tree · pyramid-principle · mckinsey-7s · porter-five-forces · bcg-matrix · value-chain · market-sizing · business-model-canvas · five-whys · pdca · risk-matrix |

**边界**：`persona` 是"借用公开方法论的思维模拟"，不是角色扮演本人，也不提供投资、医疗、法律建议；`framework` 只做分析框架，不替代行业研究与数据。
**护栏**：`persona` 必须写"不冒充"（不冒充本人、不编造名言与未公开言论，标注模拟声明）；`framework` 必须写"不硬套"（先写适用前提，再给分析、结论与局限）。

## meta 元与思维（11）

| 小类            | 管什么                                     | 命令                                                                             |
| --------------- | ------------------------------------------ | -------------------------------------------------------------------------------- |
| `thinking`（6） | 发散、决策、失败预演、排序、反方、假设审计 | brainstorm · decide · premortem · prioritize · devil-advocate · assumption-audit |
| `meta`（5）     | 命令库与 AI 协作本身                       | new-cmd · prompt-improve · cmd-doctor · handoff · repo-onboard                   |

---

## 治理规则

1. **归属唯一**：一条命令只属于一个小类，小类只属于一个群组；跨域用 `tags` 或参数，不复制文件。
2. **命名全局唯一**：命令名在所有小类间不重复。
3. **规模控制**：每个群组 ≤ 6 个小类；每个小类活跃命令 5–16 条；全库活跃 ≤ 300 条。
4. **新小类准入**：至少 5 条候选命令才立小类，否则先放进已有小类。
5. **新群组准入**：至少 2 个小类、15 条候选，且有独立同步场景（否则只是标签）。
6. **护栏强制**：`[guardrails]` 的键可以是群组（作用于整个群组）或小类（只作用于该小类）；当前 `invest`、`output` 群组与 `kid`、`disk`、`persona`、`marketing`、`sales`、`media`、`framework`、`health`、`legal`、`finance`、`visual`、`audio`、`video`、`automation`、`privacy` 小类均有护栏关键词，由 lint 强制检查。
7. **规模上限**：全库已接近 300 条上限（当前数量见页首统计与 `docs/catalog.md`）；后续新增优先改进已有命令或替换低价值命令，不再轻易扩张小类。

## 同步场景示例

```toml
[profiles]
work-laptop = ["dev", "work", "growth", "creative", "output", "meta"]   # 工作电脑不装投资、孩子学习与生活
home        = ["learning", "invest", "system", "life", "affairs", "output", "minds", "meta", "work"]
everything  = ["*"]
```

对应命令：`onecmd list --group invest`、`onecmd sync --profile work-laptop`、`onecmd show persona-chat --target claude`。

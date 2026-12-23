# 群组与小类

三层结构：**群组（Group）→ 小类（Category）→ 命令（Command）**。
一个群组 = 一类工作或生活场景，里面管理一组可靠命令。

- **群组是启用与同步单位**，不进入目录：工作电脑只同步 `dev + work + meta`，家里同步 `learning + invest + system + meta`。
- **小类才是目录**：`commands/<小类>/<命令>.md`，目录只有一级，命令名全局唯一且保持短小。
- 群组映射与 profile 写在 [`onecmd.toml`](../onecmd.toml)。

**6 个群组 · 18 个小类 · 131 条命令**

| 群组 | 定位 | 小类 | 命令数 |
|---|---|---|---|
| `dev` 研发 | 写代码、排错、发布、数据、技术文档 | git · code · debug · ops · data · docs | 40 |
| `work` 办公 | 文档、表格、演示、邮件、职场沟通 | office · writing · career | 26 |
| `learning` 学习 | 孩子学习 + 自我学习 | kid · learn | 16 |
| `invest` 投资 | 研究、估值、持仓纪律与复盘 | invest · portfolio | 17 |
| `system` 电脑 | 磁盘、文件、本机环境 | disk · files · env | 21 |
| `meta` 元与思维 | 思考决策 + 命令库自身 | thinking · meta | 11 |

---

## dev 研发（40）

| 小类 | 管什么 | 命令 |
|---|---|---|
| `git`（7） | 提交、PR、冲突、历史恢复 | commit · split-commits · pr-desc · review-pr · resolve-conflict · changelog · git-rescue |
| `code`（9） | 读码、审查、重构、测试、设计、迁移、依赖 | explain · review · refactor · add-tests · feature-plan · api-design · security-review · code-translate · dep-upgrade |
| `debug`（5） | 报错、缺陷、日志、性能、CI 失败 | trace-error · fix-bug · log-triage · perf-hunt · ci-fix |
| `ops`（8） | shell、定时、发布、故障、容器、服务器 | explain-cmd · cron · release-plan · postmortem · incident-runbook · docker-explain · k8s-triage · server-audit |
| `data`（5） | SQL、表格分析、清洗、指标口径 | explain-sql · write-sql · analyze-csv · data-clean · metrics-define |
| `docs`（6） | 技术文档 | write-readme · design-doc · write-adr · doc-sync · tutorial · api-reference |

**边界**：`code` 不查运行时报错（归 `debug`）；`docs` 只写技术文档，对外汇报归 `work/office`；`ops` 的生产变更先 dry-run，只出方案与命令。

## work 办公（26）

| 小类 | 管什么 | 命令 |
|---|---|---|
| `office`（10） | 周报、纪要、PPT、Excel、邮件、OKR、长文档 | weekly-report · meeting-notes · meeting-to-todos · slide-outline · slide-script · excel-explain · excel-formula · email-draft · okr-draft · doc-extract |
| `writing`（8） | 润色、翻译、摘要、提纲、压缩、改写、校对 | polish · translate · summarize · outline · reply-draft · condense · rewrite-style · proofread |
| `career`（8） | 绩效、简历、面试、谈薪、1:1、反馈、难谈话 | self-review · resume · jd-match · interview-prep · salary-talk · one-on-one · feedback · difficult-conversation |

**边界**：`office` 产出办公交付物；`writing` 只处理文字本身；`career` 只基于用户提供的材料，不编造经历。

## learning 学习（16）

| 小类 | 管什么 | 命令 |
|---|---|---|
| `kid`（9） | 孩子学习，家长调用 | explain-kid · quiz · wrong-book · study-plan · essay-review · english-practice · reading-questions · parent-guide · progress-report |
| `learn`（7） | 自我学习与阅读 | tutor · feynman · paper-read · book-notes · learning-plan · flashcards · note-refine |

**边界**：`kid` 面向 3–15 岁，家长可见全部输出；`learn` 面向成年学习者。`writing/summarize` 产出摘要，`learn/book-notes` 产出理解与行动项。

## invest 投资（17）

| 小类 | 管什么 | 命令 |
|---|---|---|
| `invest`（9） | 财报、公告、估值、对比、基金、行业、宏观、逻辑卡、风险 | annual-report · filing-digest · valuation · compare · fund-check · industry-map · macro-read · stock-thesis · risk-check |
| `portfolio`（8） | 交易日志、下单前检查、复盘、再平衡、仓位、定投、亏损复盘、观察池 | trade-journal · pre-trade-check · portfolio-review · rebalance · position-size · dca-plan · loss-review · watchlist |

**护栏**：不构成投资建议；不预测价格与点位；不推荐具体买卖；不代下单；数据带来源与日期，缺失写"未知"；输出末尾固定风险提示。涉及图表时按 A 股习惯红涨绿跌，金额默认 ¥。

## system 电脑（21）

| 小类 | 管什么 | 命令 |
|---|---|---|
| `disk`（8） | 磁盘体检、大文件、清理方案、重复文件、缓存、健康、备份、迁移 | disk-report · big-files · cleanup-plan · dup-files · cache-explain · disk-health · backup-plan · migrate-disk |
| `files`（7） | 目录整理、重命名、下载分拣、照片、查找、归档、文档索引 | organize-plan · rename-plan · downloads-sort · photo-sort · find-file · archive-plan · doc-index |
| `env`（6） | 本机环境排错、端口、shell 配置、包管理、装机、启动慢 | env-fix · port-check · shell-config · pkg-doctor · install-guide · startup-slow |

**护栏**：`disk` 默认只读，只出报告与方案；不出现递归强制删除；删除只能走废纸篓并逐项确认。`files` 的移动与改名先 dry-run 预览。服务器巡检归 `dev/ops`。

## meta 元与思维（11）

| 小类 | 管什么 | 命令 |
|---|---|---|
| `thinking`（6） | 发散、决策、失败预演、排序、反方、假设审计 | brainstorm · decide · premortem · prioritize · devil-advocate · assumption-audit |
| `meta`（5） | 命令库与 AI 协作本身 | new-cmd · prompt-improve · cmd-doctor · handoff · repo-onboard |

---

## 治理规则

1. **归属唯一**：一条命令只属于一个小类，小类只属于一个群组；跨域用 `tags` 或参数，不复制文件。
2. **命名全局唯一**：命令名在所有小类间不重复。
3. **规模上限**：每个群组 ≤ 4 个小类；每个小类活跃命令 5–12 条；全库活跃 ≤ 150 条。
4. **新小类准入**：至少 5 条候选命令才立小类，否则先放进已有小类。
5. **新群组准入**：至少 2 个小类、15 条候选，且有独立同步场景（否则只是标签）。
6. **群组级护栏**：`invest`、`kid`、`disk` 的护栏关键词写进 `onecmd.toml`，由 lint 强制检查。
7. **预留不建**：`life` 群组（travel / health / home / shopping）与 `system/privacy` 小类先记录在案，候选凑够再立。

## 同步场景示例

```toml
[profiles]
work-laptop = ["dev", "work", "meta"]          # 工作电脑不装投资与孩子学习
home        = ["learning", "invest", "system", "meta", "work"]
everything  = ["*"]
```

对应命令（CLI 落地后）：`onecmd list --group invest`、`onecmd sync --profile work-laptop`、`onecmd doctor --group system`。

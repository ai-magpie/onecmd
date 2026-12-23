# onecmd

**个人命令库**：把"反复对 AI 说的那段话"沉淀成一个 Markdown 文件，一个文件解决一类问题。

6 个群组、18 个小类、**131 条**开箱即用的命令，覆盖研发、办公、孩子学习、股票投资、电脑磁盘与本机环境、思考决策。不依赖任何运行时，克隆下来就能用。

它不是又一个 prompt 合集，而是**你自己那一份**：按需启用、可裁剪、可校验、可长期维护。

## 为什么做这个

Agent Skills 解决的是"让 Agent 自己发现能力"：目录 + SKILL.md + 可选脚本资源，适合需要脚本和多步骤的复杂能力。但日常工作中大部分需求其实是另一类——**我知道我现在要干嘛，只是不想再打一遍字**：提交代码、查一条报错、整理周报、给孩子出题、看一眼年报、清一下磁盘。

这类需求用 Skills 太重，用现成合集又太乱，而且各家格式互不兼容：Claude Code 用 `.claude/commands/*.md`，Codex 用 `~/.codex/prompts/*.md`，Cursor 用 `.cursor/commands/*.md`，Copilot 用 `.github/prompts/*.prompt.md`，Gemini CLI 用 `.gemini/commands/*.toml`。

onecmd 的做法：

- **单文件、零依赖**：每条命令就是一个带 frontmatter 的 Markdown，五段固定结构：`Task / Inputs / Steps / Output / Guardrails`。
- **一条命令只解决一类问题**：命名是动词或动宾短语，全局唯一，调用就是 `/commit`、`/polish`、`/disk-report`。
- **显式调用**：不做自动触发路由，不猜你需不需要。
- **群组是启用单位，小类才是目录**：工作电脑只同步 `dev + work + meta`，家里同步 `learning + invest + system + meta`。
- **安全边界写进命令里**：投资类必须写"不构成投资建议"，孩子学习类必须写"不代写"，磁盘类必须声明"只读"——由 lint 强制检查。
- **有质量门槛**：正文 ≤ 80 行、参数 ≤ 3 个、description ≤ 80 字符，超了就拆分或升级为 skill。

## 现在有什么

| 群组 | 小类 | 命令数 | 代表命令 |
|---|---|---|---|
| `dev` 研发 | git · code · debug · ops · data · docs | 40 | `commit` `review` `trace-error` `incident-runbook` `explain-sql` `design-doc` |
| `work` 办公 | office · writing · career | 26 | `weekly-report` `meeting-to-todos` `slide-outline` `excel-formula` `email-draft` `resume` |
| `learning` 学习 | kid · learn | 16 | `explain-kid` `quiz` `wrong-book` `essay-review` `feynman` `flashcards` |
| `invest` 投资 | invest · portfolio | 17 | `annual-report` `valuation` `stock-thesis` `pre-trade-check` `position-size` `loss-review` |
| `system` 电脑 | disk · files · env | 21 | `disk-report` `cleanup-plan` `dup-files` `backup-plan` `rename-plan` `env-fix` |
| `meta` 元与思维 | thinking · meta | 11 | `brainstorm` `decide` `premortem` `handoff` `new-cmd` `repo-onboard` |

完整清单见 [`docs/catalog.md`](docs/catalog.md)，每条命令的输入、输出与参数一览无余。

## 30 秒上手

```bash
git clone git@github.com:ai-magpie/onecmd.git
cd onecmd
node scripts/lint.mjs        # 校验 131 条命令（零依赖，Node >= 20）
```

命令是纯 Markdown 文件，同步 CLI 落地前可以直接复制到工具的命令目录：

```bash
# Claude Code：保留小类作为命名空间
mkdir -p ~/.claude/commands && cp -R commands/* ~/.claude/commands/

# Codex：需要扁平放置，按需选几个小类
mkdir -p ~/.codex/prompts && cp commands/git/*.md commands/code/*.md ~/.codex/prompts/
```

| 目标 | 放置位置 |
|---|---|
| Claude Code | `~/.claude/commands/<小类>/<name>.md` |
| Codex CLI | `~/.codex/prompts/<name>.md` |
| Cursor | `.cursor/commands/<name>.md` |
| GitHub Copilot | `.github/prompts/<name>.prompt.md` |
| Gemini CLI | `~/.gemini/commands/<name>.toml` |

不同工具的 frontmatter 字段与参数语法略有差异（`$ARGUMENTS` / `{{args}}` / `${input:...}`），详见 [`docs/spec.md`](docs/spec.md#7-手动安装到各工具)。一键适配各家的 `onecmd sync` 在路线图中。

## 一条命令长什么样

```markdown
---
name: trace-error
title: 从报错定位根因
description: 根据报错信息与堆栈给出根因假设排序、验证方法与最小修复
args:
  - name: hint
    required: false
    description: 触发场景或刚做过的改动
tags: [debug, daily]
---

## Task
从一条报错出发，定位根因并给出最小修复。

## Inputs
- 报错文本与完整堆栈、相关代码或文件
- 补充信息：{{args}}

## Steps
1. 拆解报错：错误类型、消息、栈顶业务帧、关键参数值。
2. 打开相关代码与调用链，确认数据从哪来、在哪一步不满足预期。
3. 列出不超过 3 个根因假设，按可能性排序，每个写清证据与验证方法。
…

## Output
报错摘要 → 根因假设表 → 确认的根因 → 最小修复 → 防复发建议。

## Guardrails
- 不把最后一条错误当根因，不跳过验证直接下结论。
- 修改代码只限与根因相关的部分，不通过吞异常来"消除"报错。
```

## 仓库结构

```text
onecmd/
├── commands/              # 131 条命令，按小类分目录（唯一需要日常维护的地方）
│   ├── git/ code/ debug/ ops/ data/ docs/      # dev 研发
│   ├── office/ writing/ career/                # work 办公
│   ├── kid/ learn/                             # learning 学习
│   ├── invest/ portfolio/                      # invest 投资
│   ├── disk/ files/ env/                       # system 电脑
│   └── thinking/ meta/                         # meta 元与思维
├── onecmd.toml            # 群组、profile、护栏关键词
├── schema/command.schema.json
├── scripts/lint.mjs       # 校验 + 生成目录（零依赖）
├── docs/
│   ├── spec.md            # 命令文件规范
│   ├── taxonomy.md        # 群组与小类
│   └── catalog.md         # 自动生成的完整命令目录
└── .github/workflows/ci.yml
```

## 新增一条命令

1. **过准入三问**：每周至少用一次？输入能一句话说清？输出有固定形状？任一为否就别建。
2. **查重**：`docs/catalog.md` 里已有相似命令时，改进已有的，不新建。
3. **建文件**：`commands/<小类>/<name>.md`，或直接让 AI 用 `/new-cmd` 生成。
4. **过校验**：`node scripts/lint.mjs`，零问题再提交。
5. **刷新目录**：`node scripts/lint.mjs --index`，把 `docs/catalog.md` 一起提交。

## 文档

- [命令文件规范](docs/spec.md)：frontmatter 字段、五段结构、红线、群组护栏
- [群组与小类](docs/taxonomy.md)：6 个群组、18 个小类、边界与治理规则
- [完整命令目录](docs/catalog.md)：131 条命令一览

## 路线图

- [x] 131 条命令 + 规范 + JSON Schema + lint + CI
- [ ] `onecmd` CLI：`list` / `search` / `show` / `new` / `sync` / `doctor` / `archive`
- [ ] 编译目标：Claude Code、Codex、Cursor、Copilot、Gemini CLI
- [ ] 快照测试与模板仓库
- [ ] 预留群组：`life`（旅行 / 健康 / 居家 / 购物）、`system/privacy`

## 许可

[MIT](LICENSE)

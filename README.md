# onecmd

[![check](https://github.com/ai-magpie/onecmd/actions/workflows/check/badge.svg)](https://github.com/ai-magpie/onecmd/actions/workflows/check)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![node >= 22](https://img.shields.io/badge/node-%3E%3D22-5fa04e.svg)](package.json)

[简体中文](README.md) | [English](README.en.md)

**一份可以变成你自己的 AI 命令库模板**：把反复对 AI 说的那段话沉淀成一个 Markdown 文件，一个文件解决一类问题；再按需同步到 Claude Code、Codex CLI、Cursor、GitHub Copilot、Gemini CLI。

它不是又一个 prompt 合集，而是**你自己那一份**：按需启用、可裁剪、可校验、可长期维护。命令本身是纯 Markdown，不依赖任何运行时；同步 CLI 也零第三方运行时依赖。

<!-- stats:start -->

**12 个群组、40 个小类、288 条开箱即用的命令**，覆盖研发、办公、商业与营销、内容与设计、文件产出、孩子学习、股票投资、电脑磁盘与本机环境、生活、法务与财务、人物与专业框架、思考决策。
<!-- stats:end -->

> 本项目是独立开源项目，与 Anthropic、OpenAI、Cursor、GitHub、Google 及其产品无关联，亦未获得其背书。各产品名称仅用于说明兼容目标。

## 两种用法

### 方式 A：当成自己的命令库模板（推荐）

这个仓库首先是一份模板。每个团队、每个人都该留下自己常用的那些命令，而不是照单全收所有命令。

1. 在 GitHub 上点 **Use this template → Create a new repository**，把仓库复制成你自己的（看不到模板按钮时直接 fork 也可以）。
2. 克隆你的仓库并安装开发依赖（只有 Prettier，用于格式检查）：

   ```bash
   git clone <你的仓库地址> my-commands
   cd my-commands
   npm ci
   ```

3. 按需要裁剪：
   - 编辑 `onecmd.toml`：删掉不需要的群组、小类与 profile，或改掉 profile 里启用的群组；
   - 删除 `commands/` 下不需要的小类目录或命令文件；
   - 用 `node bin/onecmd.mjs new ...` 写自己的命令。
4. 先预览再落盘：

   ```bash
   node bin/onecmd.mjs sync --dry-run   # 只看会写哪些文件
   node bin/onecmd.mjs sync             # 编译并同步到 claude / codex / gemini
   ```

5. 每次改动后跑 `npm run check`，并提交 `npm run index` 刷新后的 `docs/catalog.md`。

想用更短的命令，可以在仓库目录执行一次 `npm link`，之后直接敲 `onecmd`。更多裁剪示例见 [docs/examples.md](docs/examples.md)。

### 方式 B：直接安装现成命令库

npm 包 [@ai-magpie/onecmd](https://www.npmjs.com/package/@ai-magpie/onecmd) 已准备好自动发布流程；**首次发布完成前请使用方式 A，或直接运行仓库里的 `node bin/onecmd.mjs`**。发布后：

```bash
npm install -g @ai-magpie/onecmd   # 或 npx @ai-magpie/onecmd
onecmd --version
onecmd sync --dry-run
onecmd sync
```

通过 npm 安装的包是只读的使用副本：可以直接 `sync` / `list` / `show` / `search` / `uninstall` / `doctor`，若要 `new` 自己的命令请 clone 仓库，或用 `--root <dir>` 指向你的命令库目录。

## 为什么做这个

Agent Skills 解决的是"让 Agent 自己发现能力"：目录 + SKILL.md + 可选脚本资源，适合需要脚本和多步骤的复杂能力。但日常工作中大部分需求其实是另一类——**我知道我现在要干嘛，只是不想再打一遍字**：提交代码、查一条报错、整理周报、给孩子出题、看一眼年报、清一下磁盘。

这类需求用 Skills 太重，用现成合集又太乱，而且各家格式互不兼容：Claude Code 用 `.claude/commands/*.md`，Codex 用 `~/.codex/prompts/*.md`，Cursor 用 `.cursor/commands/*.md`，Copilot 用 `.github/prompts/*.prompt.md`，Gemini CLI 用 `.gemini/commands/*.toml`。

onecmd 的做法：

- **单文件、零依赖**：每条命令就是一个带 frontmatter 的 Markdown，五段固定结构：`Task / Inputs / Steps / Output / Guardrails`。
- **一条命令只解决一类问题**：命名是动词或动宾短语，全局唯一，调用就是 `/commit`、`/polish`、`/disk-report`。
- **显式调用**：不做自动触发路由，不猜你需不需要。
- **群组是启用单位，小类才是目录**：工作电脑只同步 `dev + work + growth + creative + output + meta`，家里同步 `learning + invest + system + life + affairs + output + minds + meta + work`。
- **安全边界写进命令里**：投资类必须写"不构成投资建议"，孩子学习类必须写"不代写"，磁盘类必须声明"只读"，人物类必须写"不冒充"，营销、销售与内容类必须写"不夸大"，专业框架类必须写"不硬套"，健康类必须写"不构成医疗建议"，法律类必须写"不构成法律意见"，财务类必须写"不构成财务建议"，文件产出类必须写"不假装成功"与"不编造数据"，图片、音频与视频类还必须写"不侵犯版权"，自动化类必须写"先审查再运行"，隐私类必须写"不索取密码"——由 lint 强制检查。
- **有质量门槛**：正文 ≤ 80 行、参数 ≤ 3 个、description ≤ 80 字符，超了就拆分或升级为 skill。

## 现在有什么

| 群组                  | 小类                                          | 命令数 | 代表命令                                                                                                |
| --------------------- | --------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------- |
| `dev` 研发            | git · code · debug · ops · data · docs        | 40     | `commit` `review` `trace-error` `incident-runbook` `explain-sql` `design-doc`                           |
| `work` 办公           | office · writing · career · speaking · people | 37     | `weekly-report` `meeting-to-todos` `excel-formula` `resume` `pitch` `hiring-interview`                  |
| `growth` 商业与营销   | marketing · sales · product                   | 30     | `campaign-plan` `stp` `aida-copy` `funnel-audit` `cold-email` `prd`                                     |
| `learning` 学习       | kid · learn                                   | 16     | `explain-kid` `quiz` `wrong-book` `essay-review` `feynman` `flashcards`                                 |
| `invest` 投资         | invest · portfolio                            | 17     | `annual-report` `valuation` `stock-thesis` `pre-trade-check` `position-size` `loss-review`              |
| `system` 电脑         | disk · files · env · privacy · automation     | 33     | `disk-report` `cleanup-plan` `dup-files` `backup-plan` `env-fix` `secret-audit` `make-script`           |
| `life` 生活           | travel · health · home · shopping             | 23     | `trip-plan` `packing-list` `checkup-report` `meal-plan` `price-compare` `subscription-audit`            |
| `affairs` 法务与财务  | legal · finance                               | 13     | `contract-review` `complaint-letter` `budget-plan` `loan-compare` `tax-checklist` `insurance-check`     |
| `creative` 内容与设计 | design · media                                | 13     | `design-critique` `ux-copy` `wechat-article` `xiaohongshu-note` `short-video-script` `headline-options` |
| `output` 文件产出     | doc · sheet · visual · audio · video          | 31     | `make-csv` `make-pdf` `make-xlsx` `make-pptx` `make-chart` `make-srt` `make-tts` `video-edit`           |
| `minds` 人物与框架    | persona · framework                           | 24     | `persona-chat` `jobs` `musk` `munger` `swot` `mckinsey-7s`                                              |
| `meta` 元与思维       | thinking · meta                               | 11     | `brainstorm` `decide` `premortem` `handoff` `new-cmd` `repo-onboard`                                    |

完整清单见 [`docs/catalog.md`](docs/catalog.md)，每条命令的输入、输出与参数一览无余。

## 30 秒上手

```bash
node scripts/lint.mjs               # 校验全部命令（零依赖，Node >= 22）
node bin/onecmd.mjs sync --dry-run  # 先看会写哪些文件
node bin/onecmd.mjs sync            # 编译并同步到 claude / codex / gemini
node bin/onecmd.mjs list --group dev --category git   # 列出命令
node bin/onecmd.mjs search 提交 --group work          # 搜索命令
```

## 同步到各工具：`onecmd sync`

源文件只有一份，`onecmd sync` 把它编译成各家格式、写到各家认的目录，并用 `~/.onecmd/state.json` 记住上次生成了什么。

| 目标      | 放置位置                              | 作用域 | 格式要点                                                                              |
| --------- | ------------------------------------- | ------ | ------------------------------------------------------------------------------------- |
| `claude`  | `~/.claude/commands/<小类>/<name>.md` | 全局   | 保留小类命名空间；`description` + `argument-hint`；`context` 用 `` !`cmd` `` 直接注入 |
| `codex`   | `~/.codex/prompts/<name>.md`          | 全局   | 扁平；`description` + `argument-hint`；`context` 改为让模型先只读执行                 |
| `gemini`  | `~/.gemini/commands/<name>.toml`      | 全局   | 扁平；`description` + `prompt = """..."""`；参数为 `{{args}}`                         |
| `cursor`  | `.cursor/commands/<name>.md`          | 项目   | 纯 Markdown，无 frontmatter；`$ARGUMENTS`                                             |
| `copilot` | `.github/prompts/<name>.prompt.md`    | 项目   | frontmatter 只有 `description`；参数为 `${input:args}`                                |

缺省只同步全局目标 `claude,codex,gemini`（见 `onecmd.toml` 的 `[sync]`）；`cursor` / `copilot` 是项目级目录，需要显式指定 `--target cursor,copilot` 或 `--target all`。

```bash
onecmd sync --profile work-laptop          # 按 profile 选群组（work-laptop / home / everything）
onecmd sync --group dev --category git     # 只同步某群组 / 某小类
onecmd sync --target claude --dry-run      # 只看计划，不落盘
onecmd sync --check                        # CI / 脚本用：有差异时退出码为 1
onecmd sync --prune                        # 清理上次生成、这次不再选中的文件（本地改过的保留）
onecmd sync --force                        # 覆盖被本地改过的生成文件
onecmd sync --dest claude=/tmp/commands    # 临时覆盖某目标的输出目录
onecmd sync --root ../my-commands          # 对另一个命令库目录运行（或设 ONECMD_ROOT）
```

同步有四种动作：`+ 创建`、`~ 更新`（文件仍是上次生成的内容）、`未变`、`! 冲突`（文件被本地改过，默认跳过，确认后加 `--force`）。`--prune` 只删除内容仍与上次生成一致的文件，本地改过的会保留并提示。

## 安全模型与卸载

onecmd 是本地 CLI，**不发起任何网络请求**（npm 安装时除外）。`sync` 只会写两类文件：

1. 各目标的命令目录（上表），以及
2. 受管清单 `~/.onecmd/state.json`。

默认情况下，被本地修改过的目标文件在 `sync` 时会被跳过而不是覆盖；`--prune` 也只删除未被本地修改的受管文件。`--force` 才会覆盖。

**`context` 会被执行。** 命令 frontmatter 里的 `context` 是"现场数据"命令：Claude Code 目标会将它编译为自动执行的 `` !`cmd` ``，其他目标会要求模型先只读执行。由于命令文件可能来自他人的贡献，`context` 只允许只读白名单命令（`git status/diff/log/show/branch/tag/reflog/rev-parse/ls-files/blame`、`ls`、`pwd`、`df`、`du`），不允许管道、重定向、命令连接符、命令替换或任意脚本；lint 与编译期都会校验（实现见 [src/context.mjs](src/context.mjs)，规则见 [SECURITY.md](SECURITY.md)）。**不要为了自动化程度自行放宽白名单。**

### 卸载与回滚

`onecmd uninstall` 根据 `~/.onecmd/state.json` 清理 onecmd 自己生成的文件：

```bash
onecmd uninstall --dry-run       # 先看会删什么
onecmd uninstall                 # 删除受管且未被本地修改的文件，本地修改过的保留并提示
onecmd uninstall --target claude # 只清理某个目标（其他目标的记录与文件保留）
onecmd uninstall --force         # 连本地修改过的受管文件也一并删除
```

- 卸载只删除清单中记录的文件，不会碰你自己的命令文件；空的分类子目录会被顺手清理，但目标根目录（如 `~/.claude/commands`）保留。
- 被本地修改过的文件默认保留且不再受 onecmd 管理；确认不需要后可手动删除，或加 `--force`。
- 状态文件损坏或缺失时，`uninstall` 无法判断哪些文件由 onecmd 生成：缺失时什么都不做并提示；损坏时拒绝执行并保留原文件，请备份后人工检查。
- 参数级回滚：把 `onecmd.toml` 的 profile 改回旧值后运行 `onecmd sync --prune`，可只清理被移出 profile 的未修改命令。

诊断命令库与同步状态（只读，不修改任何文件）：

```bash
onecmd doctor
```

它检查 Node 版本、`onecmd.toml`、全部命令的 lint、`docs/catalog.md` 是否过期、状态文件是否损坏，以及每个目标里受管 / 本地修改 / 缺失的文件数；有需要处理的问题时退出码为 1。

其他子命令：

```bash
onecmd list --group dev --category git   # 列命令，支持 --profile / --json
onecmd search 提交 --group work           # 搜索名称、标题、描述、标签，支持 --json
onecmd show commit --target codex        # 看某条命令编译后的样子
onecmd show commit --render "强调并发修复"  # 渲染成可直接粘贴的纯文本提示词
onecmd lint                              # 校验命令库；--index 刷新目录，--check-index 校验目录
onecmd new prd --category product --title "写一页 PRD" --description "把零散需求整理成一页可评审的 PRD"
```

`onecmd new` 需要可写的命令库源码目录：通过 npm 全局安装时请用 `--root <你的仓库>` 指定，或直接 clone 仓库使用。所有子命令都支持 `--root <dir>`（或环境变量 `ONECMD_ROOT`）指向另一个命令库；`--home` / `--cwd` 可覆盖全局目标、状态文件与项目级目标的位置。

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
├── commands/              # 全部命令，按小类分目录（唯一需要日常维护的地方）
│   ├── git/ code/ debug/ ops/ data/ docs/                # dev 研发
│   ├── office/ writing/ career/ speaking/ people/        # work 办公
│   ├── marketing/ sales/ product/                        # growth 商业与营销
│   ├── kid/ learn/                                       # learning 学习
│   ├── invest/ portfolio/                                # invest 投资
│   ├── disk/ files/ env/ privacy/ automation/            # system 电脑
│   ├── travel/ health/ home/ shopping/                   # life 生活
│   ├── legal/ finance/                                   # affairs 法务与财务
│   ├── design/ media/                                    # creative 内容与设计
│   ├── doc/ sheet/ visual/ audio/ video/                 # output 文件产出
│   ├── persona/ framework/                               # minds 人物与框架
│   └── thinking/ meta/                                   # meta 元与思维
├── onecmd.toml            # 群组、profile、同步目标、护栏关键词
├── bin/onecmd.mjs         # CLI：sync / list / show / search / uninstall / doctor / new / lint
├── src/                   # 编译器、同步引擎与校验规则（零依赖 ESM）
│   ├── toml.mjs frontmatter.mjs config.mjs commands.mjs
│   ├── render.mjs compile.mjs sync.mjs context.mjs lint.mjs
│   └── scaffold.mjs doctor.mjs
├── scripts/
│   ├── lint.mjs           # 校验 + 生成目录（零依赖）
│   ├── smoke-pack.mjs     # npm pack 安装冒烟测试
│   ├── check-release.mjs  # 标签 / package / lock / CHANGELOG 一致性
│   └── site.mjs           # 生成可搜索的静态命令文档站
├── tests/                 # node --test 单测、golden 快照与 CLI 端到端测试
│   └── golden/            # 五个同步目标的编译输出快照
├── schema/command.schema.json
├── docs/
│   ├── spec.md            # 命令文件规范与编译规则
│   ├── taxonomy.md        # 群组与小类
│   ├── catalog.md         # 自动生成的完整命令目录
│   └── examples.md        # 个人裁剪与自定义示例
├── examples/              # 可直接参考的裁剪配置
├── .github/
│   ├── workflows/         # CI（多系统/多 Node）、release（npm Trusted Publishing）、pages
│   ├── ISSUE_TEMPLATE/    # bug 与命令建议模板
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── dependabot.yml
├── CONTRIBUTING.md        # 贡献指南、准入标准、本地检查与提交规范
├── CODE_OF_CONDUCT.md     # 行为准则
├── SECURITY.md            # 威胁模型与漏洞报告
├── MAINTAINERS.md         # 维护者与治理
├── RELEASING.md           # 发布流程（含 npm Trusted Publisher 一次性配置）
├── CHANGELOG.md           # 变更日志
├── README.md / README.en.md
├── package.json
├── package-lock.json      # 仅锁定 Prettier，运行时仍零依赖
├── .editorconfig / .gitattributes / .prettierrc.json5 / .prettierignore
└── LICENSE
```

## 格式与校验

编辑器和格式化工具的配置与 `ai-magpie/magpie` 对齐：`.editorconfig` 统一 UTF-8、LF、末尾换行、2 空格缩进；`.gitattributes` 强制 LF 检出，避免 Windows 下 CRLF 引发全仓格式报错；`.prettierrc.json5` 固定 Prettier 3 的选项（`proseWrap: "preserve"`，中文段落不硬折行，Markdown 行尾两个空格的换行语法由 `[*.md] trim_trailing_whitespace = false` 保留）。`docs/catalog.md` 由 `lint --index` 生成，列在 `.prettierignore` 中，避免两套格式化规则互相冲突。

依赖策略：**运行时零第三方依赖**，`npm ci` 只安装开发依赖 Prettier（精确版本 + `package-lock.json`）；GitHub Actions 固定到完整 commit SHA，并经 Dependabot 跟进。所有命令与 README 的数字由测试校验，版本号唯一来源是 `package.json`（发布脚本校验标签与 CHANGELOG 一致）。

```bash
npm ci              # 仅安装开发依赖 Prettier；CLI 与命令本身仍零第三方依赖
npm run format      # prettier --write .
npm run format:check
npm run test        # node --test；需要 Node >= 22
npm run test:pack   # npm pack → 安装到临时前缀 → 验证安装后的 CLI
npm run check       # lint + format:check + test，CI 执行的就是这一条
npm run site        # 生成可搜索的静态文档站到 site/（不提交，由 Pages 工作流构建）
```

## 新增一条命令

1. **过准入三问**：每周至少用一次？输入能一句话说清？输出有固定形状？任一为否就别建。
2. **查重**：`onecmd search <关键词>` 或 `docs/catalog.md` 里已有相似命令时，改进已有的，不新建。
3. **建文件**：`onecmd new <name> --category <小类> --title "<标题>" --description "<一句话>"`（或直接让 AI 用 `/new-cmd` 生成）。
4. **过校验**：`npm run check`（lint + 格式 + 测试），零问题再提交。
5. **刷新目录**：`npm run index`，把更新后的 `docs/catalog.md` 一起提交。

新增小类/群组、重命名或删除命令、修改 frontmatter 字段属于破坏性变更，请先开 issue 讨论，详见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 文档与社区

- [命令文件规范](docs/spec.md)：frontmatter 字段、五段结构、红线、群组与小类护栏
- [群组与小类](docs/taxonomy.md)：12 个群组、40 个小类、边界与治理规则
- [完整命令目录](docs/catalog.md)：全部命令的输入、输出与参数一览
- [裁剪与自定义示例](docs/examples.md)：个人 profile、精简命令库、只同步一个目标
- [贡献指南](CONTRIBUTING.md) · [行为准则](CODE_OF_CONDUCT.md) · [安全政策](SECURITY.md) · [维护者与治理](MAINTAINERS.md) · [发布流程](RELEASING.md) · [变更日志](CHANGELOG.md)
- [English README](README.en.md)

问题与功能建议请用 [GitHub Issues](https://github.com/ai-magpie/onecmd/issues)；安全问题请走 [SECURITY.md](SECURITY.md) 的私密渠道。

## 路线图

- [x] 288 条命令 + 规范 + JSON Schema + lint + CI
- [x] `onecmd` CLI：`sync` / `list` / `show` / `lint`
- [x] 编译目标：Claude Code、Codex、Cursor、Copilot、Gemini CLI
- [x] 模板优先定位：贡献指南、治理文件、issue/PR 模板、Dependabot
- [x] 安全加固：`context` 只读白名单、注入用例测试、`SECURITY.md`
- [x] 发布闭环：版本单一来源、CHANGELOG、npm Trusted Publishing + provenance、pack 冒烟测试
- [x] 质量保障：lint 规则单测、五目标 golden 快照、Node 22/24/26（Ubuntu）与 Node 24（Windows）CI
- [x] 更多子命令：`search` / `uninstall` / `doctor` / `new`
- [x] 可搜索的静态文档站（GitHub Pages 工作流）
- [ ] `archive` 等后续子命令、更多目标工具与社区维护者

## 许可

[MIT](LICENSE) © ai-magpie

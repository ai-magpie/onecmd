# onecmd

**个人命令库**：把"反复对 AI 说的那段话"沉淀成一个 Markdown 文件，一个文件解决一类问题。

12 个群组、40 个小类、**288 条**开箱即用的命令，覆盖研发、办公、商业与营销、内容与设计、文件产出、孩子学习、股票投资、电脑磁盘与本机环境、生活、法务与财务、人物与专业框架、思考决策。命令本身是纯 Markdown，不依赖任何运行时；同步 CLI 只需 Node ≥ 20，零第三方依赖。

它不是又一个 prompt 合集，而是**你自己那一份**：按需启用、可裁剪、可校验、可长期维护。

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
git clone git@github.com:ai-magpie/onecmd.git
cd onecmd
node scripts/lint.mjs               # 校验 288 条命令（零依赖，Node >= 20）
node bin/onecmd.mjs sync --dry-run  # 先看会写哪些文件
node bin/onecmd.mjs sync            # 编译并同步到 claude / codex / gemini
```

想直接敲 `onecmd`，在仓库目录执行一次 `npm link` 即可。

## 同步到各工具：`onecmd sync`

源文件只有一份，`onecmd sync` 把它编译成各家格式、写到各家认的目录，并用 `~/.onecmd/state.json` 记住上次生成了什么。

| 目标      | 放置位置                              | 作用域 | 格式要点                                                                              |
| --------- | ------------------------------------- | ------ | ------------------------------------------------------------------------------------- |
| `claude`  | `~/.claude/commands/<小类>/<name>.md` | 全局   | 保留小类命名空间；`description` + `argument-hint`；`context` 用 `` !`cmd` `` 直接注入 |
| `codex`   | `~/.codex/prompts/<name>.md`          | 全局   | 扁平；`description` + `argument-hint`；`context` 改为让模型先只读执行                 |
| `gemini`  | `~/.gemini/commands/<name>.toml`      | 全局   | 扁平；`description` + `prompt = """..."""`；参数为 `{{args}}`                         |
| `cursor`  | `.cursor/commands/<name>.md`          | 项目   | 纯 Markdown，无 frontmatter；`$ARGUMENTS`                                             |
| `copilot` | `.github/prompts/<name>.prompt.md`    | 项目   | frontmatter 只有 `description`；参数为 `${input:args}`                                |

缺省只同步全局目标 `claude, codex, gemini`（见 `onecmd.toml` 的 `[sync]`）；`cursor` / `copilot` 是项目级目录，需要显式指定 `--target cursor,copilot` 或 `--target all`。

```bash
onecmd sync --profile work-laptop          # 按 profile 选群组（work-laptop / home / everything）
onecmd sync --group dev --category git     # 只同步某群组 / 某小类
onecmd sync --target claude --dry-run      # 只看计划，不落盘
onecmd sync --check                        # CI / 脚本用：有差异时退出码为 1
onecmd sync --prune                        # 清理上次生成、这次不再选中的文件（本地改过的保留）
onecmd sync --force                        # 覆盖被本地改过的生成文件
onecmd sync --dest claude=/tmp/commands    # 临时覆盖某目标的输出目录
```

同步有四种动作：`+ 创建`、`~ 更新`（文件仍是上次生成的内容）、`未变`、`! 冲突`（文件被本地改过，默认跳过，确认后加 `--force`）。`--prune` 只删除内容仍与上次生成一致的文件，本地改过的会保留并提示。

其他子命令：

```bash
onecmd list --group dev --category git   # 列命令，支持 --profile / --json
onecmd show commit --target codex        # 看某条命令编译后的样子
onecmd show commit --render "强调并发修复"  # 渲染成可直接粘贴的纯文本提示词
onecmd lint                              # 校验命令库
```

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
├── commands/              # 288 条命令，按小类分目录（唯一需要日常维护的地方）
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
├── bin/onecmd.mjs         # CLI：sync / list / show / lint
├── src/                   # 编译器与同步引擎（零依赖 ESM）
│   ├── toml.mjs frontmatter.mjs config.mjs commands.mjs
│   └── render.mjs compile.mjs sync.mjs
├── scripts/lint.mjs       # 校验 + 生成目录（零依赖）
├── tests/                 # node --test 测试
├── schema/command.schema.json
├── docs/
│   ├── spec.md            # 命令文件规范与编译规则
│   ├── taxonomy.md        # 群组与小类
│   └── catalog.md         # 自动生成的完整命令目录
├── package.json
├── package-lock.json      # 仅锁定 Prettier，运行时仍零依赖
├── .editorconfig          # 全仓排版基线（UTF-8 / LF / 2 空格）
├── .gitattributes         # 强制 LF 检出，避免 Windows CRLF
├── .prettierrc.json5      # Prettier 3 固定选项（含 proseWrap: preserve）
├── .prettierignore        # 生成物 docs/catalog.md 不交给 Prettier
└── .github/workflows/ci.yml
```

## 格式与校验

编辑器和格式化工具的配置与 `ai-magpie/magpie` 对齐：`.editorconfig` 统一 UTF-8、LF、末尾换行、2 空格缩进；`.gitattributes` 强制 LF 检出，避免 Windows 下 CRLF 引发全仓格式报错；`.prettierrc.json5` 固定 Prettier 3 的选项（`proseWrap: "preserve"`，中文段落不硬折行，Markdown 行尾两个空格的换行语法由 `[*.md] trim_trailing_whitespace = false` 保留）。`docs/catalog.md` 由 `lint --index` 生成，列在 `.prettierignore` 中，避免两套格式化规则互相冲突。

```bash
npm ci              # 仅安装开发依赖 Prettier；CLI 与命令本身仍零第三方依赖
npm run format      # prettier --write .
npm run format:check
npm run check       # lint + format:check + test，CI 执行的就是这一条
```

## 新增一条命令

1. **过准入三问**：每周至少用一次？输入能一句话说清？输出有固定形状？任一为否就别建。
2. **查重**：`docs/catalog.md` 里已有相似命令时，改进已有的，不新建。
3. **建文件**：`commands/<小类>/<name>.md`，或直接让 AI 用 `/new-cmd` 生成。
4. **过校验**：`npm run check`（lint + 格式 + 测试），零问题再提交。
5. **刷新目录**：`npm run index`，把更新后的 `docs/catalog.md` 一起提交。

## 文档

- [命令文件规范](docs/spec.md)：frontmatter 字段、五段结构、红线、群组与小类护栏
- [群组与小类](docs/taxonomy.md)：12 个群组、40 个小类、边界与治理规则
- [完整命令目录](docs/catalog.md)：288 条命令一览

## 路线图

- [x] 131 条命令 + 规范 + JSON Schema + lint + CI
- [x] `onecmd` CLI 第一版：`sync` / `list` / `show` / `lint`
- [x] 编译目标：Claude Code、Codex、Cursor、Copilot、Gemini CLI
- [x] 第二批扩展：`growth` 商业与营销（30 条）+ `minds` 人物与框架（24 条）
- [x] 后续批次：`life` 生活（23 条）+ `affairs` 法务与财务（13 条）+ `creative` 内容与设计（13 条）+ `work` 下的 `speaking`（5 条）与 `people`（6 条）
- [x] 文件产出群组：`output`（19 条：doc / sheet / visual）
- [x] 后继方向：音视频（`audio` 6 条 + `video` 6 条）、自动化脚本生成（`automation` 6 条）、隐私（`privacy` 6 条）
- [ ] 其余子命令：`search` / `new` / `doctor` / `archive`
- [ ] 快照测试与模板仓库

## 许可

[MIT](LICENSE)

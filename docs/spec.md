# 命令文件规范

一条命令 = 一个 Markdown 文件，放在 `commands/<小类>/<name>.md`。
文件名即命令名，全局唯一，调用时就是 `/commit`、`/polish` 这样的短名字。

---

## 1. 文件结构

```markdown
---
name: commit
title: 生成并执行一次提交
description: 按仓库现有风格生成提交信息并提交暂存区改动
args:
  - name: hint
    required: false
    description: 额外意图说明，例如强调修复了并发问题
tags: [git, daily]
context:
  - "git diff --staged --stat"
  - "git diff --staged"
---

## Task

…

## Inputs

…

## Steps

…

## Output

…

## Guardrails

…
```

## 2. Frontmatter 字段

| 字段          | 必填 | 约束                                         | 说明                                                   |
| ------------- | ---- | -------------------------------------------- | ------------------------------------------------------ |
| `name`        | 是   | `^[a-z][a-z0-9-]*$`，与文件名一致            | 命令名，全局唯一                                       |
| `title`       | 是   | ≤ 30 字符                                    | 给人看的短标题                                         |
| `description` | 是   | ≤ 80 字符                                    | 一句话说明解决什么问题，用于命令列表与目标工具的描述位 |
| `args`        | 否   | ≤ 3 个                                       | 命名参数：`name` / `required` / `description`          |
| `tags`        | 是   | 至少 1 个                                    | 检索与分组用，小写连字符                               |
| `context`     | 否   | 仅只读命令                                   | 需要注入的现场数据，如 `git diff`、`df -h`             |
| `targets`     | 否   | `claude` `codex` `cursor` `copilot` `gemini` | 仅同步到部分目标时声明                                 |

JSON Schema 见 [`schema/command.schema.json`](../schema/command.schema.json)。

### 模板变量

| 变量            | 含义                   |
| --------------- | ---------------------- |
| `{{args}}`      | 用户传入的全部参数原文 |
| `{{1}}` `{{2}}` | 位置参数               |
| `{{input}}`     | 管道或粘贴的输入内容   |

编译器负责把变量翻译成目标工具的语法（如 Claude Code 的 `$ARGUMENTS`、Gemini CLI 的 `{{args}}`）。

### context 白名单

`context` 里只允许**只读**命令，避免命令在"准备阶段"就改动系统。校验分两层（实现见 [`src/context.mjs`](../src/context.mjs)）：

1. **字符白名单**：只允许字母、数字、空格与 `@ % + = : , . / _ ~ -`，拒绝 `; & | < > $ ( ) { } * ? !`、引号、反斜杠、换行等 shell 元字符；不允许首尾空白、连续空格或 `~` 开头的参数。
2. **子命令参数白名单**：
   - `git` 只允许 `status`、`diff`、`log`、`show`、`branch`、`tag`、`reflog`、`rev-parse`、`ls-files`、`blame`，且每个子命令只接受已知只读参数（例如 `git diff --staged --stat`、`git log --oneline -10`、`git branch --show-current`）；`--output`、`--no-index`、`--ext-diff`、`-c` 等一律拒绝。
   - 非 git 命令只允许 `ls`（仅当前目录）、`pwd`、`df`、`du`（只带安全参数，不接受 `~` 或越界路径）。
   - 不支持管道、重定向、`&&` / `||` / `;`、命令替换、子 shell 或任何脚本。需要组合输出时，拆成多条白名单命令，或直接在命令里写清要看什么。

lint 会拒绝不合规的 `context`；编译渲染时还会再校验一次，绕过 lint 直接编译同样会失败。**不要为了自动化程度放宽白名单**；新增白名单项必须说明为什么只读并补充测试。

## 3. 正文五段

标题固定为英文，顺序不可变，内容语言随意；正文中不允许再出现其他二级标题或一级标题。

| 段落            | 写什么                                 | 判断标准                   |
| --------------- | -------------------------------------- | -------------------------- |
| `## Task`       | 这条命令要完成的一件事                 | 一句话能说清，不出现"顺便" |
| `## Inputs`     | 用户给什么、现场注入什么、缺省怎么处理 | 每个输入都有来源           |
| `## Steps`      | 按顺序可执行的步骤，含判断分支         | 换一个人照着也能做         |
| `## Output`     | 输出长什么样、分几段、多长             | 形状固定，可直接使用       |
| `## Guardrails` | 不能做什么、什么时候停下、需要确认什么 | 至少有一条边界             |

**为什么较真**：`Output` 是输出契约，`Guardrails` 是停止条件。没有这两段，命令就退化成一段碰运气的提示词。

## 4. 红线

- 正文 ≤ 80 行（不含 frontmatter）
- 参数 ≤ 3 个，`description` ≤ 80 字符
- 一个文件只解决一类问题；超限就拆分，或升级为 skill
- 正文禁止出现破坏性命令：递归强制删除、`DROP TABLE/DATABASE`、`push --force`、`--no-verify`
- 属于以下群组或小类的命令，Guardrails 必须包含对应表述：

| 范围                                 | 必须包含               | 原因                                                         |
| ------------------------------------ | ---------------------- | ------------------------------------------------------------ |
| `invest` 群组                        | 不构成投资建议         | 只做研究与纪律工具，不给买卖指令                             |
| `kid` 小类                           | 不代写                 | 引导学习，不替孩子完成作业                                   |
| `disk` 小类                          | 只读                   | 磁盘类命令只出报告与方案，不直接删改                         |
| `persona` 小类                       | 不冒充                 | 借用公开方法论，不冒充本人、不编造名言                       |
| `marketing` / `sales` / `media` 小类 | 不夸大                 | 不承诺效果、不使用绝对化用语、不虚假宣传                     |
| `framework` 小类                     | 不硬套                 | 先写适用前提与局限，不把模型当结论                           |
| `health` 小类                        | 不构成医疗建议         | 不做诊断、不推荐用药，危急情况提示立即就医                   |
| `legal` 小类                         | 不构成法律意见         | 只做梳理与准备，重大事项建议咨询执业律师                     |
| `finance` 小类                       | 不构成财务建议         | 不推荐具体金融产品、不承诺收益                               |
| `output` 群组                        | 不假装成功、不编造数据 | 工具缺失或失败时说明并降级，不谎报已生成；数据来自输入       |
| `visual` 小类                        | 不侵犯版权             | 不生成真实人物肖像、商标或受版权保护的角色，不使用未授权素材 |
| `audio` / `video` 小类               | 不侵犯版权             | 不克隆他人声音、不处理无授权素材、不用于侵权传播             |
| `automation` 小类                    | 先审查再运行           | 不自动执行脚本、不写系统配置，由用户审阅确认后再运行         |
| `privacy` 小类                       | 不索取密码             | 不要求密码、验证码、私钥，不回显完整敏感值                   |

`[guardrails]` 的键可以是群组名（作用于群组下全部小类），也可以是小类名（只作用于该小类）；写错键名时 lint 会报错。

## 5. 什么该升级为 skill

命令需要以下任意一项时，不要再往文件里塞，改为做成 skill：

- 附带脚本、模板、数据文件
- 多文件资源，或需要按需加载大量参考资料
- 希望 Agent 自动判断何时使用，而不是由人显式调用

## 6. 校验、测试与目录

```bash
node scripts/lint.mjs               # 校验全部命令
node scripts/lint.mjs --index       # 校验并重新生成 docs/catalog.md
node scripts/lint.mjs --check-index # CI 用：校验并确认目录是最新的
node scripts/lint.mjs --root <dir>  # 校验另一个命令库（或设 ONECMD_ROOT）
node --test                         # 单元测试、golden 快照与 CLI 端到端测试
UPDATE_GOLDEN=1 npm test            # 有意改动编译输出后刷新 tests/golden/ 并审阅 diff
npm run test:pack                   # npm pack → 临时安装 → 运行安装后的 CLI
npm run check                       # lint + format:check + test（CI 执行这一条）
```

lint 与规则测试共用 [`src/lint.mjs`](../src/lint.mjs)，CLI 入口在 `scripts/lint.mjs`。Node ≥ 22。检查项：frontmatter 字段与长度、文件名一致、参数合法性、`context` 只读白名单、五段结构、80 行上限、群组护栏、危险模式、命令名与 title 唯一、tags 格式、未知小类目录与未知护栏键，以及模板变量（只允许 `{{args}}` / `{{input}}` / `{{1}}..{{n}}`，声明了 `args` 必须在正文用到，`{{n}}` 不能越界）。

版本号唯一来源是 `package.json`（`onecmd.toml` 不记录版本）；`npm run release:check` 在打标签时校验标签、`package.json`、`package-lock.json` 与 `CHANGELOG.md` 一致。

排版由 `.editorconfig`、`.gitattributes` 与 `.prettierrc.json5` 约束（与 `ai-magpie/magpie` 对齐）：UTF-8、LF、末尾换行、2 空格缩进；`proseWrap: "preserve"` 不硬折中文段落，Markdown 行尾两个空格的换行语法由 `[*.md] trim_trailing_whitespace = false` 保留。Prettier 仅作为开发依赖，运行时与命令本身仍零第三方依赖；`docs/catalog.md` 是生成物，列在 `.prettierignore` 中，由 `npm run index` 刷新。

## 7. 编译与同步（`onecmd sync`）

源文件只有一份，`onecmd sync` 负责把它翻译成各工具格式并写入对应目录；状态记录在 `~/.onecmd/state.json`，按 `<target>:<输出目录>` 记录每个生成文件的哈希与来源命令。

| 目标           | 放置位置                              | 作用域 | 参数风格                          | `context` 注入                     |
| -------------- | ------------------------------------- | ------ | --------------------------------- | ---------------------------------- |
| Claude Code    | `~/.claude/commands/<小类>/<name>.md` | 全局   | `$ARGUMENTS` / `$1`               | `shell`：`` !`cmd` `` 直接注入输出 |
| Codex CLI      | `~/.codex/prompts/<name>.md`          | 全局   | `$ARGUMENTS` / `$1`               | `instruction`：提示模型先只读执行  |
| Cursor         | `.cursor/commands/<name>.md`          | 项目   | `$ARGUMENTS` / `$1`               | `instruction`                      |
| GitHub Copilot | `.github/prompts/<name>.prompt.md`    | 项目   | `${input:args}` / `${input:argN}` | `instruction`                      |
| Gemini CLI     | `~/.gemini/commands/<name>.toml`      | 全局   | `{{args}}`                        | `instruction`                      |

编译规则：

- frontmatter：Claude / Codex 写 `description` 与 `argument-hint`；Copilot 只写 `description`；Cursor 不带 frontmatter；Gemini 写成 `description` + `prompt = """..."""`（转义反斜杠与三引号）。
- `targets` 字段可把单条命令限制到部分目标，未列出的目标跳过。
- `shell` 模式把 `context` 渲染成 `## 现场数据` 段并直接注入命令输出；`instruction` 模式渲染为"先只读执行以下命令"的说明。
- 增量同步四种动作：`create`、`update`（磁盘内容仍是上次生成的内容）、`unchanged`、`conflict`（被本地改过，默认跳过，`--force` 覆盖）。
- `--prune` 清理上次生成、本次不再选中的文件，只删内容仍与上次生成一致的；本地改过的保留并继续记录。
- `--dry-run` / `--check` 不写任何文件；`--check` 在存在创建、更新、覆盖、冲突或待清理项时退出码为 1。
- `--profile`、`--group`、`--category` 过滤命令；`--dest target=dir`、`--home`、`--cwd` 覆盖目录；`--root <dir>` 指定另一个命令库。
- 状态文件损坏时 `sync` 按空状态处理并在 stderr 给出警告；`uninstall` 与 `doctor` 会明确报告，不猜测删除。
- `onecmd uninstall` 依据 `state.json` 清理受管文件：默认只删内容仍与上次生成一致的文件，保留本地修改；`--force` 才删除本地修改过的受管文件；清理后空的小类子目录会被移除，但目标根目录保留；清单里的越界路径不会删除且记录会保留供人工检查。详见 README 的「安全模型与卸载」。
- `onecmd doctor` 只读诊断运行环境、配置、lint、目录一致性、状态文件与受管文件状态；`onecmd new` 生成符合本规范且自动带上小类护栏关键词的命令骨架。

命令是纯 Markdown 文件，不依赖 CLI 也可以手动复制：

| 目标           | 放置位置                              | 说明                                   |
| -------------- | ------------------------------------- | -------------------------------------- |
| Claude Code    | `~/.claude/commands/<小类>/<name>.md` | 支持子目录命名空间                     |
| Codex CLI      | `~/.codex/prompts/<name>.md`          | 需扁平放置；frontmatter 只保留通用字段 |
| Cursor         | `.cursor/commands/<name>.md`          | 项目级命令                             |
| GitHub Copilot | `.github/prompts/<name>.prompt.md`    | 注意扩展名                             |
| Gemini CLI     | `~/.gemini/commands/<name>.toml`      | 需转成 TOML 的 `prompt` 字段           |

各家格式仍在演进，以最新官方文档为准；`onecmd sync` 的目标适配集中在 `src/compile.mjs`，调整时只改这一处。

# 安全政策

## 支持的版本

| 版本  | 是否接受安全修复            |
| ----- | --------------------------- |
| 0.3.x | 是                          |
| 0.2.x | 否（请升级到 0.3.x 或更新） |

本项目仍处于 0.x 阶段，安全修复会尽量以补丁版本发布，但只维护最新的次版本。

## 报告漏洞

**请不要通过公开 issue 报告安全问题。**

请使用 GitHub 的私密漏洞报告：

[报告安全漏洞](https://github.com/ai-magpie/onecmd/security/advisories/new)

报告中请尽量包含：

- 受影响的版本（`onecmd --version`）、Node 版本与操作系统；
- 复现步骤或 PoC；
- 影响的目标（CLI 本身 / 某个同步目标 / 命令内容）；
- 你认为合适的修复方向（可选）。

维护者会尽力在 72 小时内确认收到，7 天内给出初步判断与处理计划；修复发布后会在 Release Notes 与 `CHANGELOG.md` 中致谢（除非你希望匿名）。本项目是志愿维护项目，不提供漏洞赏金。

## 威胁模型与在范围内的风险

onecmd 是一个本地 CLI，不运行任何服务端代码。安全边界主要在这些地方：

1. **`context` 自动执行**：命令文件 frontmatter 的 `context` 会被编译进提示词。Claude Code 目标使用 `` !`cmd` `` 让目标工具**自动执行**这些命令；其他目标会要求模型先只读执行。`context` 内容来自可能由他人提交的 Markdown，因此任何能绕过「只读白名单」（[src/context.mjs](src/context.mjs)）的输入——写文件、执行任意程序、命令连接、重定向、读取仓库外敏感文件——都属于安全漏洞。lint 与编译期会各校验一次。
2. **恶意命令内容**：一条命令的正文本身是给 AI 的指令，可能诱导 AI 执行危险操作、泄露数据或绕过护栏。这类内容按贡献审查处理；明显的强制删除、强制推送、跳过 hooks 等已由 lint 拦截，但无法穷尽。发现仓库中已有的可疑命令请私密报告。
3. **同步写入**：`onecmd sync` 会向 `~/.claude/commands`、`~/.codex/prompts`、`~/.gemini/commands`、`.cursor/commands`、`.github/prompts` 写入文件，并向 `~/.onecmd/state.json` 记录受管清单。默认不覆盖本地修改过的文件；`--force` 才会覆盖。`onecmd uninstall` 只删除清单中、仍与生成内容一致的文件（`--force` 除外），并拒绝删除目标目录之外的路径。
4. **发布供应链**：运行时零第三方依赖；开发依赖由 `package-lock.json` 锁定精确版本；GitHub Actions 固定到完整 commit SHA，并由 Dependabot 跟进更新；npm 发布通过 GitHub Actions OIDC Trusted Publishing 并附带 provenance。仓库中不保存任何 npm token 或私钥。

## 不在范围内

- Claude Code、Codex、Cursor、Copilot、Gemini CLI 等目标工具自身的漏洞与行为；
- 用户主动执行、且已阅读并批准的破坏性命令造成的后果；
- 仅影响命令措辞质量、不涉及安全边界的问题（请按普通 bug 或命令改进提交）；
- 需要先拥有本地 root/用户同等权限、或需要诱导用户手动修改受信任配置文件才能成立的攻击。

如果你不确定某个问题是否在范围内，请走私密渠道，我们会一起判断。

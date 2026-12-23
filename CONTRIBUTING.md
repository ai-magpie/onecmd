# 参与贡献

感谢你愿意改进 onecmd！这个项目首先是**一份可以 fork 成自己命令库的模板**，其次才是一个可以直接安装的 CLI。因此我们既欢迎命令内容贡献，也欢迎引擎、文档、测试与格式适配方面的贡献。

参与前请先阅读 [行为准则](CODE_OF_CONDUCT.md)、[安全政策](SECURITY.md) 和 [命令文件规范](docs/spec.md)。

## 可以贡献什么

- **新命令**：只收真实、反复会用、能用一句话说清输入输出的一类问题。
- **改进现有命令**：澄清步骤、补全边界、修正护栏、对齐输入输出措辞。
- **翻译与文档**：英文 README 的同步更新、示例、使用经验。
- **CLI / 同步引擎**：`sync`、`uninstall`、`doctor`、`new`、`search` 等子命令的修复与测试。
- **新目标工具适配**：请先开 issue 讨论目标工具的格式、目录与参数占位符，再提交实现。

以下内容通常不会合并：

- 重复或高度换皮的命令；已有命令能改好的，优先改已有的。
- 必须依赖额外脚本、服务或私有数据才能工作的命令（本项目运行时零第三方依赖）。
- 宣称自动触发、自动猜测路由的命令；onecmd 坚持显式调用。
- 未经讨论新增小类、群组或重命名、删除现有命令——这些会破坏已有用户的同步文件或配置。
- 包含真实密钥、个人隐私数据或来源不明的大段第三方文本。

## 开始之前

- 小修正、单条命令可以直接提 PR。
- **新增小类/群组、破坏性变更（重命名、删除命令、改 frontmatter 字段）、新增同步目标**：请先开 issue 说明动机和影响，维护者确认方向后再动手。
- 发现安全问题时不要公开提 issue，请按 [SECURITY.md](SECURITY.md) 私密报告。

## 本地开发

要求 Node.js >= 22（与 `package.json` 的 `engines` 一致）。

```bash
git clone https://github.com/ai-magpie/onecmd.git
cd onecmd
npm ci                 # 只安装开发依赖 Prettier；CLI 运行时零依赖
npm run check          # lint + 格式检查 + 单元测试
npm run test:pack      # 打包安装冒烟测试（改到发布相关文件时执行）
npm run index          # 刷新 docs/catalog.md
```

## 新增一条命令

1. **过准入三问**：每周至少用一次？输入能一句话说清？输出有固定形状？任一为否就先别建。
2. **查重**：用 `node bin/onecmd.mjs search <关键词>` 或翻 [docs/catalog.md](docs/catalog.md)，已有相似命令时改进已有的。
3. **生成骨架**：

   ```bash
   node bin/onecmd.mjs new <name> --category <小类> --title "<标题>" --description "<一句话描述>"
   ```

   等价于手动创建 `commands/<小类>/<name>.md`。小类必须已在 `onecmd.toml` 的 `[groups]` 中声明。

4. **写正文**：按 `Task / Inputs / Steps / Output / Guardrails` 五段写；正文不超过 80 行、参数最多 3 个、`title` 不超过 30 字符、`description` 不超过 80 字符。
5. **过校验**：`npm run check` 必须全绿；再运行 `npm run index` 刷新 `docs/catalog.md` 并一起提交。
6. **提交 PR**：使用 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/v1.0.0/) 风格，例如 `feat(commands): add csv-diff`、`fix(sync): keep modified files`，并填写 PR 模板。

### 命令内容的硬性要求

- frontmatter 字段只允许 `name / title / description / args / tags / context / targets`，见 [schema/command.schema.json](schema/command.schema.json)。
- 声明的每个参数必须在正文里以 `{{args}}` 或 `{{n}}` 使用；不声明参数就不能用占位符。
- 群组或小类要求的护栏关键词（`onecmd.toml` 的 `[guardrails]`）必须出现在 `Guardrails` 段。
- `context` 会被注入提示词，Claude 目标会**直接执行**。它只允许只读白名单命令（`git status/diff/log/show/branch/tag/reflog/rev-parse/ls-files/blame`、`ls`、`pwd`、`df`、`du`），禁止管道、重定向、命令连接符与任意脚本。不要为了提高自动化程度去放宽白名单；规则实现在 [src/context.mjs](src/context.mjs)，新增白名单项必须附带测试。
- 不要在正文中要求 AI 删除数据、强制推送、跳过 hooks 或泄露密钥；lint 会拦截已知危险模式，但审查仍以人工判断为准。

## 修改 CLI、规则或测试

- 规则（护栏关键词、未知字段、模板变量、`context`、正文结构等）的纯函数在 [src/lint.mjs](src/lint.mjs)，单测在 `tests/lint.test.mjs`，改规则请同步补测试。
- 五个同步目标的编译输出有 golden 快照（`tests/golden/`）。有意改动输出格式后运行：

  ```bash
  UPDATE_GOLDEN=1 npm test
  ```

  并逐行审阅 diff，确认只是预期变化。

- 运行时（`src/` 与 `bin/`）**不引入第三方依赖**；新增开发依赖需固定精确版本并说明理由。
- 保持 Node >= 22、UTF-8、LF、两空格缩进，提交前运行 `npm run format` 或确认 `npm run format:check` 通过。
- 命令行参数与帮助文本在 [bin/onecmd.mjs](bin/onecmd.mjs)；新增或修改选项时更新 `--help`、README、README.en.md 与测试。

## 提交、评审与许可

- 保持提交聚焦；可以多个提交，也可以在 PR 中说明 squash 需求。破坏性变更请在提交标题加 `!` 并在 `CHANGELOG.md` 的 `[Unreleased]` 中说明。
- 评审是尽力而为的开源协作，维护者会尽快响应，但不承诺固定时限。
- 不需要签署 CLA。你提交的贡献将按本仓库的 [MIT 许可](LICENSE) 发布；请确保内容为你原创，或你有权以 MIT 许可提交，并在 PR 中注明引用来源。由 AI 辅助生成的内容请在 PR 中如实说明并自行审核其准确性。
- 参与贡献即表示你同意遵守 [行为准则](CODE_OF_CONDUCT.md)。

## 发布

发布流程见 [RELEASING.md](RELEASING.md)。维护者负责版本号、标签、GitHub Release 与 npm 发布。

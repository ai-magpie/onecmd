## 改了什么

<!-- 用一两句话说明这个 PR 的目的与行为变化。关联 issue 时写 Closes #123。 -->

## 变更类型

- [ ] 新增 / 改进命令（`commands/`）
- [ ] CLI 或同步引擎（`bin/`、`src/`）
- [ ] lint 规则、测试或 CI
- [ ] 文档、模板或翻译
- [ ] 破坏性变更（重命名/删除命令、修改 frontmatter 或同步格式等；请说明迁移方式并在 `CHANGELOG.md` 的 `[Unreleased]` 记录）

## 命令类 PR 自查

- [ ] 通过了准入三问，并用 `onecmd search` 确认没有可改进的重复命令
- [ ] 使用 `onecmd new` 或等价骨架创建，五个二级标题顺序正确，正文 ≤ 80 行、参数 ≤ 3 个
- [ ] 声明的参数都在正文使用；`description` ≤ 80 字符、`title` ≤ 30 字符
- [ ] `context` 只用只读白名单命令，没有管道、重定向或命令连接符
- [ ] `Guardrails` 包含该小类/群组要求的全部护栏关键词
- [ ] 已运行 `npm run index` 并提交了更新后的 `docs/catalog.md`

## 本地验证

- [ ] `npm run check` 通过（lint + 格式 + 测试）
- [ ] 如改动发布相关文件，`npm run test:pack` 通过
- [ ] 如改动编译输出，已运行 `UPDATE_GOLDEN=1 npm test` 并审阅 `tests/golden/` 的 diff
- [ ] 如修改 CLI 选项，已同步更新 `--help`、README、README.en.md 与测试

## 许可与来源

- [ ] 我确认本次贡献为我原创，或我有权按 MIT 许可提交，并在下方注明了参考来源（如有）
- [ ] 如包含 AI 辅助生成的内容，我已在下方说明并已自行核对

参考来源 / AI 使用说明：

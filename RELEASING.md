# 发布流程（维护者）

本文档说明如何为 onecmd 发布新版本。项目使用语义化版本与 Keep a Changelog；从 `0.3.1` 的**首次发布引导完成之后**开始，npm 发布通过 GitHub Actions 的 npm Trusted Publishing（OIDC + provenance）完成，仓库不保存 npm token。

## 版本规则（0.x 阶段）

- **patch**：向后兼容的 bug 修复、文档修正、测试补充。
- **minor**：新增功能、新命令、新平台适配；如果包含破坏性变更（重命名/删除命令、修改 frontmatter 或同步格式、提高 Node 最低版本），同样提升 minor，并在 CHANGELOG 中明确标注。
- **major**：1.0 之后按常规语义化版本执行；0.x 阶段暂不发布 1.0，除非公共契约已稳定并明确承诺。

版本号的唯一来源是 `package.json`；`package-lock.json` 由 npm 同步；`onecmd.toml` 不记录版本。git 标签格式为 `vX.Y.Z`。

## 一次性准备：首次发布引导与 Trusted Publisher

> **为什么需要这一步**：npm 的 Trusted Publisher 只能配置在**已经存在**的包上，所以一个全新的包名无法直接用 OIDC 发布首版（参见 [npm/documentation#1926](https://github.com/npm/documentation/issues/1926)）。首次发布（当前 `0.3.1`，`0.3.0` 因 Windows CI 测试问题未发布）需要维护者手动完成；之后的版本全部自动带 provenance 发布。

1. **先生成标签但不发布**：按下面「常规发布步骤」的 1–5 步准备好 `vX.Y.Z` 标签并推送。此时仓库变量 `NPM_PUBLISH_ENABLED` 尚未设置，release 工作流会校验版本一致性但**跳过发布作业**，不会失败。
2. **手动发布首版**（只做一次，需对 npm scope `@ai-magpie` 有发布权限的账号）：

   ```bash
   git checkout vX.Y.Z                  # 在干净的发布标签上操作
   npm login                            # 交互式登录，按提示完成 2FA
   npm ci
   npm run check
   npm run test:pack
   npm run release:check -- --tag vX.Y.Z
   npm publish --access public          # 首次发布没有 OIDC / provenance，这是 npm 的限制
   npm view @ai-magpie/onecmd version   # 应输出刚发布的版本
   ```

   不要为了首版把长期 npm token 写进 GitHub Secrets 或提交到仓库；手动发布完成后也不要保留不必要的 token。

3. **在 npm 上配置 Trusted Publisher**：打开 `https://www.npmjs.com/package/@ai-magpie/onecmd` → **Settings → Publishing access / Trusted Publisher** → 添加 GitHub Actions：

   | 字段              | 值                                      |
   | ----------------- | --------------------------------------- |
   | Provider          | GitHub Actions                          |
   | GitHub repository | `ai-magpie/onecmd`                      |
   | Workflow filename | `release.yml`                           |
   | Environment       | 留空（工作流未使用 GitHub Environment） |

4. **打开仓库开关**：在 GitHub 仓库 **Settings → Secrets and variables → Actions → Variables** 新建仓库变量 `NPM_PUBLISH_ENABLED`，值为 `true`。release 工作流只在 `vars.NPM_PUBLISH_ENABLED == 'true'` 时运行发布作业。

5. **（可选）启用文档站**：仓库 **Settings → Pages → Build and deployment → Source** 选 **GitHub Actions**。之后每次推送 `main`，`pages` 工作流会运行 `npm run site` 并部署可搜索的命令文档。

首次发布（`0.3.1`）已经手动完成后，**不需要**为它重新运行发布工作流；从下一个版本开始走下面的常规自动化流程。

## 常规发布步骤

1. 确保 `main` 分支的 CI 全绿，工作区干净：

   ```bash
   git switch main
   git pull --ff-only
   npm ci
   npm run check
   npm run test:pack
   ```

2. 确定新版本号（例如 `0.4.0`），只更新 `package.json` 与 lockfile，不自动打标签：

   ```bash
   npm version 0.4.0 --no-git-tag-version
   ```

3. 更新 `CHANGELOG.md`：把 `## [Unreleased]` 改为 `## [0.4.0] - YYYY-MM-DD`（若没有 Unreleased 段则新增），补全底部的版本链接；破坏性变更写入并说明迁移方式。

4. 本地校验发布一致性：

   ```bash
   npm run release:check -- --tag v0.4.0
   npm run check
   ```

5. 提交并创建带说明的标签，然后推送：

   ```bash
   git add package.json package-lock.json CHANGELOG.md
   git commit -m "chore(release): v0.4.0"
   git tag -a v0.4.0 -m "onecmd v0.4.0"
   git push origin main
   git push origin v0.4.0
   ```

6. 在 GitHub 上查看 **Actions → release** 工作流：

   - 校验标签与 `package.json`、`package-lock.json`、`CHANGELOG.md` 一致（`release:check`）；
   - 运行 `npm run check`；
   - 执行 `npm publish --provenance --access public`，通过 OIDC 发布到 npm 并生成 provenance。

   如果 `NPM_PUBLISH_ENABLED` 不是 `true`，发布作业会被跳过（工作流显示 skipped），不会报错也不会上传 npm；按上面的「一次性准备」完成后，之后的标签才会真正发布。

7. 发布成功后，在 GitHub 的 **Releases** 页面为该标签创建 Release，正文直接复制 `CHANGELOG.md` 对应小节。文档站（如已启用 Pages）会在 `main` 更新后自动部署。

8. 验证：

   ```bash
   npm view @ai-magpie/onecmd@latest version dist.provenance
   npx @ai-magpie/onecmd@latest --version
   ```

   在 npm 包页面确认出现 provenance 标记。

## 回滚与补救

- npm 发布后 **不能覆盖已发布的版本号**。发现问题时修复并发布新的 patch 版本（例如 `0.4.1`）。
- 若发布工作流因 npm 侧配置失败，不要临时在本地用长期 token 直接发布绕过规范；先修复 Trusted Publisher 配置与 `NPM_PUBLISH_ENABLED`，再重新运行失败的工作流。只有在**首次发布引导**这一种情况下才手动 `npm publish`。
- 若标签打错且**尚未发布到 npm、也未对外公告**：可以删除远端与本地标签（`git push origin :refs/tags/vX.Y.Z`、`git tag -d vX.Y.Z`）、重新打标签并重建 GitHub Release，建议在 CHANGELOG 中如实记录。**一旦版本已发布到 npm 或已公告，标签不要强行移动**，应发布新版本。
- GitHub Release 说明可以随时编辑，但请不要修改已发布版本 `CHANGELOG.md` 历史小节的含义；如需更正可追加说明。

## 发布检查清单

- [ ] `npm run check` 与 `npm run test:pack` 本地通过
- [ ] `package.json` / `package-lock.json` / `CHANGELOG.md` / 标签版本一致
- [ ] CHANGELOG 的日期、分类（Added / Changed / Fixed / Security）与破坏性变更说明完整
- [ ] 涉及的命令计数、README 数字由测试校验通过
- [ ] 新增或移除的文件已反映在 `package.json` 的 `files` 与 `scripts/smoke-pack.mjs` 清单中
- [ ] 首次发布：已按「一次性准备」手动发布首版、配置 Trusted Publisher 并设置 `NPM_PUBLISH_ENABLED=true`
- [ ] 后续发布：标签推送后 release 工作流成功，npm provenance 可见
- [ ] 已创建 GitHub Release，且（可选）Pages 文档站已部署

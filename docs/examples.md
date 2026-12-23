# 裁剪与自定义示例

以下示例都假设你已经按 [README 的方式 A](../README.md#两种用法) 把仓库复制成了自己的命令库，并在仓库根目录操作。示例配置可直接从 [`examples/`](../examples) 复制为 `onecmd.toml`。

> 重要：`onecmd.toml` 的 `[groups]` 必须覆盖 `commands/` 下所有现存的小类目录，否则 lint 会报「未知小类目录」。换用精简配置时，请同时删除（或移到仓库外）不再需要的小类目录。`lint` 会列出每个问题，`npm run lint` 可用于检查。

## 1. 只保留研发常用命令

适合只把 onecmd 当作开发助手的场景：保留 git / code / debug / docs / thinking 五个小类，只同步到 Claude Code 与 Codex。

```bash
cp examples/solo-dev.toml onecmd.toml
# 只保留这些 commands/ 子目录，其余移除：
#   git code debug docs thinking
npm run lint                 # 应显示 5 个小类、0 个问题
node bin/onecmd.mjs sync --dry-run
node bin/onecmd.mjs sync
```

对应的 `examples/solo-dev.toml`：

```toml
[repo]
name = "my-dev-commands"
schema = "schema/command.schema.json"

[sync]
targets = ["claude", "codex"]

[groups]
dev = ["git", "code", "debug", "docs"]
meta = ["thinking"]

[group_titles]
dev = "研发"
meta = "元与思维"

[profiles]
everything = ["dev", "meta"]

[guardrails]
```

## 2. 只同步到自己在用的工具

不需要改命令库，只改 `[sync]` 的默认目标即可：

```toml
[sync]
targets = ["claude"]
```

- `claude` / `codex` / `gemini` 是全局目录，写入 `~/.claude/commands`、`~/.codex/prompts`、`~/.gemini/commands`；
- `cursor` / `copilot` 是项目目录，写到当前项目（`--cwd`）下的 `.cursor/commands`、`.github/prompts`；
- 临时同步到别处用 `onecmd sync --dest claude=/tmp/my-commands`，不会改动默认目录与清单里的其他记录。

## 3. 给自己配一个 profile

`[profiles]` 决定「这台设备/这个场景启用哪些群组」。群组是启用单位，小类才是目录。

```toml
[profiles]
# 工作电脑：研发、办公、商业、文件产出、元与思维
work-laptop = ["dev", "work", "growth", "output", "meta"]
# 家里：学习、投资、电脑、生活、法务财务、文件产出、人物框架、元与思维、办公
home = ["learning", "invest", "system", "life", "affairs", "output", "minds", "meta", "work"]
# 全部
everything = ["*"]
```

```bash
onecmd sync --profile work-laptop
onecmd list --profile home
onecmd sync --profile work-laptop --group dev   # 与 profile 取交集
```

profile 名称可以随意增加（例如 `minimal = ["meta"]`）；`["*"]` 表示所有群组。

## 4. 团队版：办公 + 营销 + 产品

适合把命令库定为团队工作流的人：保留 `office / writing / docs / marketing / sales / product`，同步到 Claude Code 与项目级 Cursor 命令，并额外约束营销与销售类的护栏。

见 [`examples/product-team.toml`](../examples/product-team.toml)。复制后需要删除其他 `commands/` 子目录，并且只保留 groups 中列出的小类。

## 5. 新增自己的小类与命令

小类扩张是最容易失控的部分，先问自己：现有 40 个小类真的都放不下吗？确认后：

1. 在 `onecmd.toml` 的 `[groups]` 里把新小类加入某个群组，例如：

   ```toml
   [groups]
   dev = ["git", "code", "debug", "ops", "data", "docs", "my-work"]
   ```

2. 用 CLI 生成第一条命令骨架（命令名小写字母开头，只含小写字母、数字、连字符）：

   ```bash
   node bin/onecmd.mjs new daily-notes \
     --category my-work \
     --title "整理每日工作笔记" \
     --description "把当天零散记录整理成可回顾的要点与明日行动"
   ```

3. 补全正文里的「待补充」段落，`npm run index` 刷新目录，`npm run check` 全绿后提交。

`new` 会自动带上该小类在 `[guardrails]` 中要求的关键词。如果要改已有命令的护栏，请先确认它仍通过 lint。

## 6. 写一条带只读现场数据的命令

`context` 会在提示词前注入现场数据。它必须是只读白名单命令，不支持管道、重定向或命令连接符：

```yaml
context:
  - "git status --short"
  - "git diff --staged --stat"
```

允许的范围与原因见 [docs/spec.md](spec.md#context-白名单) 与 [SECURITY.md](../SECURITY.md)。为了让更多现场数据可用而修改 `src/context.mjs` 的白名单并不推荐；确实需要时请附带安全说明与测试。

## 7. 改一个自己项目的同步目标目录

所有目标目录在 `src/compile.mjs` 的 `TARGETS` 中定义（`dir` 函数）。临时覆盖优先使用 `onecmd sync --dest claude=/path/to/dir`。如果目标工具官方目录发生变化，直接改 `TARGETS` 并更新 `tests/golden/` 与 README 的「同步到各工具」表格即可。

## 8. 卸载与迁移

不再使用 onecmd 管理的命令时：

```bash
onecmd doctor                   # 先看哪些文件被管理、哪些被本地改过
onecmd uninstall --dry-run
onecmd uninstall                # 本地改过的文件保留
```

若换了机器，带上 `onecmd.toml`、`commands/`，在新机器重新 `sync` 即可；不需要复制 `~/.onecmd/state.json`。

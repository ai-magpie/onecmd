# onecmd

[![check](https://github.com/ai-magpie/onecmd/actions/workflows/check/badge.svg)](https://github.com/ai-magpie/onecmd/actions/workflows/check)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![node >= 22](https://img.shields.io/badge/node-%3E%3D22-5fa04e.svg)](package.json)

[简体中文](README.md) | **English**

**A command library template that becomes yours**: turn the instructions you keep retyping to an AI into one Markdown file that solves one class of problem, then sync it to Claude Code, Codex CLI, Cursor, GitHub Copilot, or Gemini CLI.

It is not yet another prompt dump — it is **your own copy**: enable only what you need, trim what you don't, validate it, and maintain it over time. Commands are plain Markdown with no runtime dependency; the sync CLI also has zero third-party runtime dependencies.

<!-- stats:start -->

**12 groups, 40 categories, and 288 ready-to-use commands** covering software development, office work, marketing and sales, design and content, file outputs, kids' learning, investing, disk and local environment care, daily life, legal and finance, personas and frameworks, and thinking tools.
<!-- stats:end -->

> This is an independent open-source project, not affiliated with or endorsed by Anthropic, OpenAI, Cursor, GitHub, or Google. Product names are used only to describe compatibility targets.
>
> The command texts, specifications, and most docs are written in Chinese; this English README mirrors the main [Chinese README](README.md).

## Two ways to use it

### Option A: use it as your own command-library template (recommended)

This repository is first and foremost a template. Every person and team should keep the commands they actually use, not all of them.

1. On GitHub, click **Use this template → Create a new repository** to make your own copy (forking works too if you don't see the template button).
2. Clone your repository and install the only dev dependency (Prettier, used for format checks):

   ```bash
   git clone <your-repo-url> my-commands
   cd my-commands
   npm ci
   ```

3. Trim what you don't need:
   - edit `onecmd.toml`: remove groups, categories, and profiles you don't use, or change which groups a profile enables;
   - delete unneeded category directories or command files under `commands/`;
   - write your own commands with `node bin/onecmd.mjs new ...`.
4. Preview, then write:

   ```bash
   node bin/onecmd.mjs sync --dry-run   # show which files would be written
   node bin/onecmd.mjs sync             # compile and sync to claude / codex / gemini
   ```

5. After each change, run `npm run check` and commit the refreshed `docs/catalog.md` from `npm run index`.

To type the shorter `onecmd` command inside the repository, run `npm link` once. More trimming examples are in [docs/examples.md](docs/examples.md) (Chinese).

### Option B: install the ready-made library

The npm package [@ai-magpie/onecmd](https://www.npmjs.com/package/@ai-magpie/onecmd) has an automated release pipeline prepared; **until the first automated release is complete, use Option A or run `node bin/onecmd.mjs` from a checkout**. Once published:

```bash
npm install -g @ai-magpie/onecmd   # or: npx @ai-magpie/onecmd
onecmd --version
onecmd sync --dry-run
onecmd sync
```

An npm installation is a read-only copy of the library: `sync`, `list`, `show`, `search`, `uninstall`, and `doctor` work directly. To use `new` for your own commands, clone the repository or point `--root <dir>` at your command-library directory.

## Why onecmd

Agent Skills are great when the Agent should discover a capability itself: a directory with `SKILL.md` plus optional scripts and resources, suited to complex multi-step work. Most everyday needs are different — **I already know what I want, I just don't want to type it again**: commit my changes, explain an error, tidy my weekly notes, quiz my kid, skim an annual report, clean up a full disk.

Skills are too heavy for this, and generic prompt collections are messy — and every tool uses its own format: Claude Code uses `.claude/commands/*.md`, Codex uses `~/.codex/prompts/*.md`, Cursor uses `.cursor/commands/*.md`, Copilot uses `.github/prompts/*.prompt.md`, and Gemini CLI uses `.gemini/commands/*.toml`.

onecmd's approach:

- **One file, zero dependencies**: each command is one Markdown file with frontmatter and a fixed five-section structure: `Task / Inputs / Steps / Output / Guardrails`.
- **One command solves one class of problem**: names are verbs or verb-object phrases, globally unique; invoke them as `/commit`, `/polish`, `/disk-report`.
- **Explicit invocation**: no automatic routing, no guessing whether you need it.
- **Groups are the enablement unit; categories are the directory layout**: a work laptop syncs only `dev + work + growth + creative + output + meta`; a home machine syncs `learning + invest + system + life + affairs + output + minds + meta + work`.
- **Safety boundaries live inside commands**: investing commands must say "not investment advice", kids' learning must say "do not write for the child", disk commands must state "read-only", persona commands must say "do not impersonate", marketing/sales/media must say "do not exaggerate", framework commands must say "do not force-fit", health must say "not medical advice", legal must say "not legal advice", finance must say "not financial advice", file-output commands must say "do not pretend success" and "do not fabricate data", visual/audio/video commands must say "do not infringe copyright", automation must say "review before running", and privacy commands must say "never ask for passwords" — all enforced by lint.
- **Quality gates**: body ≤ 80 lines, ≤ 3 arguments, `description` ≤ 80 characters; when a command outgrows this, split it or promote it to a skill.

## What's inside

| Group                   | Categories                                    | Count | Examples                                                                                                |
| ----------------------- | --------------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------- |
| `dev` Development       | git · code · debug · ops · data · docs        | 40    | `commit` `review` `trace-error` `incident-runbook` `explain-sql` `design-doc`                           |
| `work` Office           | office · writing · career · speaking · people | 37    | `weekly-report` `meeting-to-todos` `excel-formula` `resume` `pitch` `hiring-interview`                  |
| `growth` Marketing      | marketing · sales · product                   | 30    | `campaign-plan` `stp` `aida-copy` `funnel-audit` `cold-email` `prd`                                     |
| `learning` Learning     | kid · learn                                   | 16    | `explain-kid` `quiz` `wrong-book` `essay-review` `feynman` `flashcards`                                 |
| `invest` Investing      | invest · portfolio                            | 17    | `annual-report` `valuation` `stock-thesis` `pre-trade-check` `position-size` `loss-review`              |
| `system` Computer       | disk · files · env · privacy · automation     | 33    | `disk-report` `cleanup-plan` `dup-files` `backup-plan` `env-fix` `secret-audit` `make-script`           |
| `life` Life             | travel · health · home · shopping             | 23    | `trip-plan` `packing-list` `checkup-report` `meal-plan` `price-compare` `subscription-audit`            |
| `affairs` Legal/Finance | legal · finance                               | 13    | `contract-review` `complaint-letter` `budget-plan` `loan-compare` `tax-checklist` `insurance-check`     |
| `creative` Design       | design · media                                | 13    | `design-critique` `ux-copy` `wechat-article` `xiaohongshu-note` `short-video-script` `headline-options` |
| `output` File outputs   | doc · sheet · visual · audio · video          | 31    | `make-csv` `make-pdf` `make-xlsx` `make-pptx` `make-chart` `make-srt` `make-tts` `video-edit`           |
| `minds` Personas        | persona · framework                           | 24    | `persona-chat` `jobs` `musk` `munger` `swot` `mckinsey-7s`                                              |
| `meta` Thinking         | thinking · meta                               | 11    | `brainstorm` `decide` `premortem` `handoff` `new-cmd` `repo-onboard`                                    |

See the full list with inputs, outputs, and arguments in [`docs/catalog.md`](docs/catalog.md) (Chinese).

## Quick start (30 seconds)

```bash
node scripts/lint.mjs               # validate all commands (zero deps, Node >= 22)
node bin/onecmd.mjs sync --dry-run  # preview which files would be written
node bin/onecmd.mjs sync            # compile and sync to claude / codex / gemini
node bin/onecmd.mjs list --group dev --category git   # list commands
node bin/onecmd.mjs search 提交 --group work          # search commands (query may be Chinese)
```

## Syncing to each tool: `onecmd sync`

There is a single source of truth. `onecmd sync` compiles it into each tool's format, writes it to that tool's directory, and records what it generated in `~/.onecmd/state.json`.

| Target    | Location                                  | Scope   | Format notes                                                                                            |
| --------- | ----------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------- |
| `claude`  | `~/.claude/commands/<category>/<name>.md` | Global  | Keeps category namespaces; `description` + `argument-hint`; `context` injected via `` !`cmd` ``         |
| `codex`   | `~/.codex/prompts/<name>.md`              | Global  | Flat; `description` + `argument-hint`; `context` becomes an instruction to run read-only commands first |
| `gemini`  | `~/.gemini/commands/<name>.toml`          | Global  | Flat; `description` + `prompt = """..."""`; arguments use `{{args}}`                                    |
| `cursor`  | `.cursor/commands/<name>.md`              | Project | Plain Markdown, no frontmatter; `$ARGUMENTS`                                                            |
| `copilot` | `.github/prompts/<name>.prompt.md`        | Project | Frontmatter only has `description`; arguments use `${input:args}`                                       |

By default only the global targets `claude,codex,gemini` are synced (see `[sync]` in `onecmd.toml`). `cursor` and `copilot` are project-level directories, so pass `--target cursor,copilot` or `--target all` explicitly.

```bash
onecmd sync --profile work-laptop          # pick groups by profile (work-laptop / home / everything)
onecmd sync --group dev --category git     # only a group / category
onecmd sync --target claude --dry-run      # show the plan without writing
onecmd sync --check                        # for CI / scripts: exit 1 when anything differs
onecmd sync --prune                        # remove previously generated files no longer selected (keeps local edits)
onecmd sync --force                        # overwrite generated files modified locally
onecmd sync --dest claude=/tmp/commands    # temporarily override a target's output directory
onecmd sync --root ../my-commands          # operate on another command library (or set ONECMD_ROOT)
```

Sync has four actions: `+ create`, `~ update` (the file still matches the last output), `unchanged`, and `! conflict` (modified locally; skipped by default, use `--force` after confirming). `--prune` only removes files whose content still matches the last output; locally modified files are kept and reported.

## Security model and uninstalling

onecmd is a local CLI and **makes no network requests** (except the npm installation itself). `sync` writes only two kinds of files:

1. the target command directories listed above, and
2. the managed-file manifest `~/.onecmd/state.json`.

By default, target files modified locally are skipped rather than overwritten; `--prune` also only removes managed files that are not locally modified. Only `--force` overwrites them.

**`context` commands get executed.** The `context` field in a command's frontmatter is "live data": for Claude Code it is compiled into auto-executed `` !`cmd` ``; for other targets the model is asked to run them read-only first. Since command files may come from other contributors, `context` only allows read-only allow-listed commands (`git status/diff/log/show/branch/tag/reflog/rev-parse/ls-files/blame`, `ls`, `pwd`, `df`, `du`) and rejects pipes, redirection, command chaining, command substitution, and arbitrary scripts. Both lint and compile time validate this (see [src/context.mjs](src/context.mjs) and [SECURITY.md](SECURITY.md)). **Do not relax the allow-list for convenience.**

### Uninstalling and rolling back

`onecmd uninstall` removes the files onecmd generated, based on `~/.onecmd/state.json`:

```bash
onecmd uninstall --dry-run       # preview what would be removed
onecmd uninstall                 # remove managed, unmodified files; locally modified files are kept and reported
onecmd uninstall --target claude # only one target (other targets' records and files stay)
onecmd uninstall --force         # also remove managed files that were modified locally
```

- Uninstall only deletes files recorded in the manifest; your own command files are untouched. Empty category subdirectories are removed, but target root directories (e.g. `~/.claude/commands`) are kept.
- Locally modified files are kept by default and are no longer managed by onecmd; delete them manually or use `--force` if you don't need them.
- If the state file is missing or corrupt, uninstall cannot tell which files onecmd generated: with a missing file it does nothing and says so; with a corrupt file it refuses to run and leaves files intact — back up the state file and inspect manually.
- Per-parameter rollback: restore an old profile in `onecmd.toml` and run `onecmd sync --prune` to remove only unmodified commands that left the profile.

Diagnostics (read-only; modifies nothing):

```bash
onecmd doctor
```

It checks the Node version, `onecmd.toml`, lint for every command, whether `docs/catalog.md` is stale, whether the state file is corrupt, and how many managed / locally modified / missing files each target has. Exit code is 1 when something needs attention.

Other subcommands:

```bash
onecmd list --group dev --category git   # list commands; supports --profile / --json
onecmd search 提交 --group work           # search names, titles, descriptions, tags; supports --json
onecmd show commit --target codex        # show a command compiled for a target
onecmd show commit --render "强调并发修复"  # render a paste-ready plain-text prompt
onecmd lint                              # validate the library; --index refreshes catalog, --check-index verifies it
onecmd new prd --category product --title "写一页 PRD" --description "把零散需求整理成一页可评审的 PRD"
```

`onecmd new` needs a writable command-library checkout: with a global npm install, pass `--root <your-repo>` (or clone the repository instead). Every subcommand accepts `--root <dir>` (or `ONECMD_ROOT`) to point at another library; `--home` / `--cwd` override the home directory used for global targets/state and the project directory used for project targets.

## What a command looks like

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

## Repository layout

```text
onecmd/
├── commands/              # all commands, one directory per category (the main thing you edit)
├── onecmd.toml            # groups, profiles, sync targets, guardrail keywords
├── bin/onecmd.mjs         # CLI: sync / list / show / search / uninstall / doctor / new / lint
├── src/                   # compiler, sync engine, validation rules (zero-dependency ESM)
│   ├── toml.mjs frontmatter.mjs config.mjs commands.mjs
│   ├── render.mjs compile.mjs sync.mjs context.mjs lint.mjs
│   └── scaffold.mjs doctor.mjs markdown.mjs
├── scripts/
│   ├── lint.mjs           # validation + catalog generation (zero deps)
│   ├── smoke-pack.mjs     # npm pack + temp install smoke test
│   ├── check-release.mjs  # tag / package / lock / CHANGELOG consistency
│   └── site.mjs           # generates a searchable static command docs site
├── tests/                 # node --test unit, golden snapshot, and CLI end-to-end tests
│   └── golden/            # compiled output snapshots for all five targets
├── schema/command.schema.json
├── docs/                  # spec.md, taxonomy.md, catalog.md, examples.md (Chinese)
├── examples/              # ready-to-copy trimmed configurations
├── .github/               # workflows (CI, release, pages), issue/PR templates, dependabot
├── CONTRIBUTING.md · CODE_OF_CONDUCT.md · SECURITY.md · MAINTAINERS.md · RELEASING.md · CHANGELOG.md
├── README.md / README.en.md
├── package.json · package-lock.json
└── LICENSE
```

## Formatting and checks

Editor and formatter settings are aligned with `ai-magpie/magpie`: `.editorconfig` standardizes UTF-8, LF, final newline, and two-space indentation; `.gitattributes` enforces LF checkout so Windows CRLF doesn't break formatting checks; `.prettierrc.json5` pins Prettier 3 options. `docs/catalog.md` is generated by `lint --index` and is listed in `.prettierignore` so the two formatting systems don't fight.

Dependency policy: **zero third-party runtime dependencies**; `npm ci` only installs the dev dependency Prettier (exact version + `package-lock.json`); GitHub Actions are pinned to full commit SHAs and kept up to date by Dependabot. Numbers in the README and command library are verified by tests, and the single version source is `package.json` (the release script verifies the tag, lockfile, and CHANGELOG agree).

```bash
npm ci              # installs Prettier only; CLI and commands still have zero third-party runtime deps
npm run format      # prettier --write .
npm run format:check
npm run test        # node --test; requires Node >= 22
npm run test:pack   # npm pack -> install into a temp prefix -> run the installed CLI
npm run check       # lint + format:check + test; this is what CI runs
npm run site        # generate the searchable static docs site into site/ (not committed; built by Pages workflow)
```

## Adding a command

1. **Pass the three admission questions**: will you use it at least weekly? can its input be described in one sentence? does its output have a fixed shape? If any answer is no, don't add it.
2. **Check for duplicates**: use `onecmd search <keyword>` or `docs/catalog.md`; if a similar command exists, improve that one instead.
3. **Create the file**: `onecmd new <name> --category <category> --title "<title>" --description "<one-sentence description>"` (or ask AI to generate it with `/new-cmd`).
4. **Pass validation**: `npm run check` (lint + format + tests) must be clean.
5. **Refresh the catalog**: run `npm run index` and commit the updated `docs/catalog.md`.

Adding categories/groups, renaming or removing commands, and changing frontmatter fields are breaking changes — open an issue first. See [CONTRIBUTING.md](CONTRIBUTING.md) (Chinese).

## Docs and community

- [Command file specification](docs/spec.md) · [Groups and categories](docs/taxonomy.md) · [Complete catalog](docs/catalog.md) · [Examples](docs/examples.md) (Chinese)
- [Contributing](CONTRIBUTING.md) · [Code of Conduct](CODE_OF_CONDUCT.md) · [Security Policy](SECURITY.md) · [Maintainers](MAINTAINERS.md) · [Releasing](RELEASING.md) · [Changelog](CHANGELOG.md)
- Questions and feature requests: [GitHub Issues](https://github.com/ai-magpie/onecmd/issues). Security reports: use the private channel in [SECURITY.md](SECURITY.md).

## Roadmap

- [x] 288 commands + spec + JSON Schema + lint + CI
- [x] `onecmd` CLI: `sync` / `list` / `show` / `lint`
- [x] Compile targets: Claude Code, Codex, Cursor, Copilot, Gemini CLI
- [x] Template-first positioning: contributing guide, governance files, issue/PR templates, Dependabot
- [x] Security hardening: read-only `context` allow-list, injection tests, `SECURITY.md`
- [x] Release pipeline: single version source, CHANGELOG, npm Trusted Publishing + provenance, pack smoke test
- [x] Quality gates: lint rule unit tests, five-target golden snapshots, Node 22/24/26 on Ubuntu and Node 24 on Windows CI
- [x] More subcommands: `search` / `uninstall` / `doctor` / `new`
- [x] Searchable static docs site (GitHub Pages workflow)
- [ ] `archive` and other future subcommands, more target tools, and community maintainers

## License

[MIT](LICENSE) © ai-magpie

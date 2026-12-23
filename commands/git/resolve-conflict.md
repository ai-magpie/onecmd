---
name: resolve-conflict
title: 解决 rebase 或 merge 冲突
description: 逐块说明 rebase 或 merge 冲突的取舍理由并给出解决结果
args:
  - name: strategy
    required: false
    description: 倾向保留哪一边，ours 或 theirs，缺省按意图判断
tags: [git, daily]
context:
  - "git status --short"
  - "git diff --name-only --diff-filter=U"
  - "git log --oneline -5"
---

## Task

解决当前 rebase 或 merge 留下的冲突，每个冲突块都给出取舍理由。

## Inputs

- 用户补充：{{args}}（`strategy` 可选：ours / theirs）
- 现场数据：由 `context` 注入的冲突文件列表与近期提交

## Steps

1. 列出所有冲突文件，判断当前处于 merge、rebase 还是 cherry-pick。
2. 理解双方意图：分别查看 `git log --oneline -3 HEAD` 与对方分支（`MERGE_HEAD` / `REBASE_HEAD`）的提交信息。
3. 逐个冲突块决策：保留 ours、保留 theirs、两边合并、或手工改写；每块写一句理由。
4. 修改文件，确认不残留 `<<<<<<<`、`=======`、`>>>>>>>` 标记。
5. 若仓库有测试或构建命令，运行相关检查并报告结果。
6. 给出后续命令：`git add <files>` 后接 `git rebase --continue` 或 `git merge --continue`。

## Output

冲突取舍表（文件 / 位置 / 选择 / 理由）→ 解决后的文件 → 后续命令与预期结果。

## Guardrails

- 不执行 `--abort`、不跳过 hooks、不 force push。
- 语义拿不准时保留双方代码并标 `TODO(conflict)`，交给用户决定，不猜业务。
- 不改动与冲突无关的代码。

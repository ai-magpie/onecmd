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
  - "git log -10 --pretty=format:%s"
---

## Task

根据暂存区改动，生成一条符合仓库现有风格的提交信息，并完成一次提交。

## Inputs

- 用户补充：{{args}}
- 现场数据：由 `context` 注入的暂存区 diff 与最近 10 条提交标题

## Steps

1. 若暂存区为空，停止并提示用户，不要自动 `git add`。
2. 从最近 10 条提交归纳格式（Conventional Commits / 中文 / 英文），沿用其风格。
3. 生成标题：≤ 72 字符，祈使语气；用户 `hint` 里的意图优先体现。
4. 必要时写正文，只写"为什么"，不重复 diff 中肉眼可见的内容。
5. 执行 `git commit`，不要 push。

## Output

三行以内：提交哈希、标题、变更文件数。

## Guardrails

- 不 push、不改写历史、不跳过 hooks、不添加 AI 署名行。
- 改动意图不明确时先提问，不要编造。

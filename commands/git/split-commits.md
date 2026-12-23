---
name: split-commits
title: 把混杂改动拆成原子提交
description: 把一次说不清的改动按逻辑拆成多个各自可回滚的原子提交
args:
  - name: mode
    required: false
    description: plan 只给方案（默认），apply 按方案逐个提交
tags: [git, daily]
context:
  - "git status --short"
  - "git diff --stat"
  - "git diff"
---

## Task

把当前工作区里混在一起的改动，按"一个提交只做一件事"拆成多个原子提交。

## Inputs

- 用户补充：{{args}}（`mode` 缺省为 plan）
- 现场数据：由 `context` 注入的 status 与完整 diff

## Steps

1. 通读 diff，按意图分组：功能、修复、重构、测试、文档、格式化各自独立成组。
2. 输出拆分方案表：顺序 / 提交信息 / 涉及文件（或 hunk 范围）/ 归组理由。
3. 若同一文件内的不同改动必须拆开，标出需要 `git add -p` 选择的 hunk。
4. `mode=plan`：给出方案后停下，等待用户确认。
5. `mode=apply`：按方案逐个提交——每次只暂存对应文件或 hunk，核对 `git diff --cached --stat` 后再提交。
6. 全部完成后运行 `git status`，确认工作区干净，输出 `git log --oneline -n <提交数>`。

## Output

拆分方案表；apply 时追加每个提交的哈希与最终 `git status` 结论。

## Guardrails

- 不丢弃、不修改任何代码内容，只改变提交的切分方式。
- 不 push、不使用 force、不改写已有历史提交。
- 同一 hunk 混了多个意图且无法干净拆分时，说明原因并交给用户决定，不硬拆。

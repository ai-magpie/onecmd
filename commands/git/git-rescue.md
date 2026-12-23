---
name: git-rescue
title: git 误操作恢复
description: 诊断误 reset、误提交或丢分支等 git 事故并给出安全恢复步骤
args:
  - name: symptom
    required: false
    description: 发生了什么，例如误 reset --hard 或删了分支
tags: [git, rescue]
context:
  - "git status"
  - "git log --oneline -10"
  - "git reflog -15"
  - "git branch -vv"
---

## Task

诊断一次 git 误操作，并给出按风险从低到高排序的恢复步骤。

## Inputs

- 用户补充：{{args}}（描述做了什么、想回到哪里）
- 现场数据：由 `context` 注入的 status、提交、reflog 与分支状态

## Steps

1. 判断当前状态：分离头指针、进行中的 rebase/merge、误 reset、误 commit、删除分支、丢失提交等。
2. 在 reflog 里定位事故前的提交或分支位置，列出候选哈希与时间。
3. 先给只读诊断命令（`git show`、`git log --graph`、`git fsck --lost-found`），让用户确认目标。
4. 再给恢复步骤：每步写明命令、预期效果、失败时的替代方案；写入前先建备份分支（如 `git branch backup/<日期>`）。
5. 恢复完成后如何验证：对比 `git log`、`git diff` 与文件内容。

## Output

诊断结论 → 候选恢复点 → 编号步骤（标注"只读"或"写入"）→ 验证方式。

## Guardrails

- 不执行破坏性命令：不 `reset --hard`、不 `gc --prune=now`、不 force push、不删备份分支。
- 每条写入命令执行前必须得到用户确认。
- 信息不足时先让用户补充，不盲目给恢复命令。

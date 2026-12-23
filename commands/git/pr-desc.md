---
name: pr-desc
title: 生成 PR 标题与描述
description: 根据分支改动生成可直接粘贴的 PR 标题与描述
args:
  - name: base
    required: false
    description: 对比基线分支，缺省用仓库默认主分支
  - name: issue
    required: false
    description: 关联的 issue 编号或链接
tags: [git, daily]
context:
  - "git branch --show-current"
  - "git log --oneline -15"
---

## Task

为当前分支生成一份可直接粘贴的 PR 标题与描述。

## Inputs

- 用户补充：{{args}}（`base` 缺省为 main/master，`issue` 可选）
- 现场数据：由 `context` 注入的当前分支与近期提交

## Steps

1. 确定基线分支：用户给的 `base`，否则用仓库默认主分支。
2. 读取 `git log --oneline <base>..HEAD` 与 `git diff --stat <base>..HEAD`，必要时看关键 diff。
3. 写标题：≤ 72 字符，说清"做了什么"，沿用仓库既有风格。
4. 写描述，固定五节：背景与动机 / 改了什么 / 怎么验证 / 风险与回滚 / 关联 issue。
5. "怎么验证"只写真实做过的步骤或可复现的验证命令，没有就明确写"未验证"。
6. 若改动包含破坏性变更或需要配置/迁移，单独用醒目段落标出。

## Output

一个 Markdown 代码块，内含 PR 标题与描述，可直接粘贴；末尾附一条 `gh pr create` 参考命令。

## Guardrails

- 不编造测试结果、截图或未发生的验证。
- 不夸大改动范围；不确定的动机写成"待确认"。
- 不自动创建 PR，除非用户明确要求。

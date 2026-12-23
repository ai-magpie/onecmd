---
name: changelog
title: 生成版本变更日志
description: 把指定提交区间整理成分组的、面向用户的变更日志
args:
  - name: from
    required: false
    description: 起始版本 tag 或提交，缺省为最近一个 tag
  - name: to
    required: false
    description: 结束版本 tag 或提交，缺省为 HEAD
tags: [git, release]
context:
  - "git tag --sort=-creatordate | head -5"
  - "git log --oneline -30"
---

## Task

把两个版本之间的提交整理成一份面向用户的变更日志。

## Inputs

- 区间：`{{args}}`（`from` 缺省为最近 tag，`to` 缺省为 HEAD）
- 现场数据：由 `context` 注入的最近 tag 与提交

## Steps

1. 确定区间，读取 `git log --oneline <from>..<to>` 与必要的提交正文。
2. 按类型分组：新增、变更、修复、移除、安全；有破坏性变更时置顶单列。
3. 用用户能看懂的话描述变化（"现在可以…"），不照抄 commit message，不写哈希。
4. 合并重复项；跳过纯内部重构、CI、依赖升级，除非影响用户。
5. 版本号与日期留占位符，等用户填写或按仓库规范推导。

## Output

一个 Markdown 代码块：`## [版本] - 日期` 加分组条目；破坏性变更单独标注迁移方式。

## Guardrails

- 不编造区间内不存在的变更。
- 不把内部重构包装成新功能。
- 无法判断是否用户可见时，归入"其他"并标注原文，交给用户取舍。

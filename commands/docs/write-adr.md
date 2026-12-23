---
name: write-adr
title: 记录架构决策
description: 把一次技术选型写成标准 ADR，含背景、决策、备选与后果
args:
  - name: id
    required: false
    description: ADR 编号，缺省自动取下一个可用编号
tags: [docs, adr]
---

## Task

把一次技术决策写成一份可追溯的 Architecture Decision Record。

## Inputs

- 决策内容：选了什么、为什么、考虑过哪些备选、有什么约束
- 指定编号：{{args}}（`id` 可选，缺省按现有目录取下一个编号）
- 现有 ADR 目录：`docs/adr/` 或用户指定位置（用于确定编号与风格）

## Steps

1. 检查现有 ADR 编号与格式，取下一个编号（如 `0007`）。
2. 写标题：动词短语，如"采用 PostgreSQL 作为主数据库"。
3. 写 Status：Proposed / Accepted / Deprecated / Superseded（缺省 Proposed）。
4. 写 Context：问题、约束、相关背景，只写影响决策的事实。
5. 写 Decision：决定是什么，用"我们将…"陈述。
6. 写 Alternatives：备选方案与放弃理由，至少一个。
7. 写 Consequences：正面后果、负面代价、后续行动项。
8. 给建议文件名：`docs/adr/<编号>-<短横线标题>.md`。

## Output

一份完整的 ADR Markdown，附建议保存路径。

## Guardrails

- 一次只记录一个决策，不把多个决策混在一篇。
- 不修改已有 ADR；需要变更时新建一篇并标注 Superseded。
- 不编造备选方案或讨论过程；缺失信息标"待补充"。

---
name: swot
title: SWOT 分析
description: 用 SWOT 梳理优势、劣势、机会、威胁，并交叉产出策略
args:
  - name: subject
    required: false
    description: 要分析的产品、业务、项目或个人
tags: [framework, strategy, swot]
---

## Task

用 SWOT 把一个对象的内部条件与外部环境梳理清楚，并转成可执行的策略。

## Inputs

- 分析对象、目标与时间范围：{{args}}
- 可用的数据与事实：市场、竞争、自身资源

## Steps

1. 明确分析对象、目标与时间范围，写清适用前提与所需证据。
2. 列内部因素：Strengths 优势、Weaknesses 劣势，每条尽量带事实或数据，各不超过 5 条。
3. 列外部因素：Opportunities 机会、Threats 威胁，区分事实与预测。
4. 交叉配对：SO 增长策略、WO 补短策略、ST 防御策略、WT 避险策略各给 1–2 条。
5. 选出最值得优先执行的 2–3 条策略，写清行动与验证方式。
6. 写清模型的局限与反例：SWOT 容易变成罗列清单，若关键因素无法验证需先补调研。

## Output

SWOT 四象限表 → 交叉策略（SO / WO / ST / WT）→ 优先行动 → 局限与待验证假设。

## Guardrails

- 不硬套模型：若对象不适合 SWOT，先说明并改用更合适的框架。
- 每条判断给出依据，不编造数据；假设明确标注。
- 不把 SWOT 当成结论，必须落到可执行的策略与验证方式。

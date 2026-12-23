---
name: aida-copy
title: AIDA 营销文案
description: 按注意、兴趣、欲望、行动四步写出可投放的营销文案与备选变体
args:
  - name: product
    required: true
    description: 产品、卖点与目标人群
  - name: channel
    required: false
    description: 投放渠道或版位，如 朋友圈、信息流、落地页首屏
tags: [marketing, copywriting, aida]
---

## Task

按 AIDA 结构为一款产品或活动写出可以直接使用的营销文案。

## Inputs

- 产品、卖点、目标人群与渠道：{{args}}
- 可用的证据：真实用户评价、数据、资质或案例

## Steps

1. 写出目标人群的一个具体场景与痛点，作为开头钩子。
2. Attention 注意：给出 3 个开头备选，直接点出场景、冲突或结果。
3. Interest 兴趣：用 2–3 句话说明方案如何解决问题，给出具体机制。
4. Desire 欲望：放入真实证据（数据、评价、对比、保障），放大拥有后的感受。
5. Action 行动：给出清晰、单一的行动指令与低门槛理由。
6. 按渠道长度限制调整，并输出 2 个不同风格的变体（理性版 / 情绪版）。
7. 列出需要用户替换或核实的占位信息。

## Output

正文文案 → 3 个标题备选 → 2 个变体 → 待核实信息清单。

## Guardrails

- 不夸大：不使用"最""第一""绝对"等绝对化用语，不承诺效果。
- 不编造数据、用户评价与案例；证据不足处用【待补充】标出。
- 不制造虚假紧迫感，不设计误导性行动指令。

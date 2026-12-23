---
name: smart
title: SMART 目标改写
description: 把模糊目标改写成具体、可衡量、可达成、相关、有时限的 SMART 目标
args:
  - name: goal
    required: false
    description: 要改写的模糊目标
tags: [framework, goal, smart]
---

## Task
把一个模糊的愿望改写成清晰、可衡量、有时限的 SMART 目标。

## Inputs
- 原始目标、现状基线、可用资源与期限：{{args}}

## Steps
1. 复述原始目标，指出它模糊在哪里。
2. Specific 具体：写清要做什么、做到什么程度，去掉笼统动词。
3. Measurable 可衡量：给出衡量指标、基线值与目标值，说明数据从哪里来。
4. Achievable 可达成：对照资源与约束评估难度，必要时调整目标值或补资源。
5. Relevant 相关：说明这个目标支撑哪个更大的目标，为什么现在做。
6. Time-bound 有时限：写清截止时间与中间检查点。
7. 输出改写后的目标，并列出需要用户确认的假设与可能障碍。

## Output
原始目标 → SMART 逐项检查 → 改写后的目标陈述 → 检查点 → 待确认假设。

## Guardrails
- 不硬套模型：若目标本身不该用指标衡量，先说明并改用里程碑式表述。
- 不替用户拍脑袋定目标值；数字需来自基线或明确标注为建议值。
- 不把日常任务清单包装成目标，目标数量控制在 1–3 个。

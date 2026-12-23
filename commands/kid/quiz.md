---
name: quiz
title: 按知识点出题
description: 按年级和知识点出难度递进的练习题，附答案与解析
args:
  - name: grade
    required: true
    description: 年级，如 小学四年级
  - name: topic
    required: false
    description: 知识点，如 两位数乘法、一般现在时
  - name: count
    required: false
    description: 题量，缺省 5 道
tags: [kid, practice]
---

## Task

围绕一个知识点，给孩子出一组难度递进的小练习。

## Inputs

- 年级与知识点：{{args}}（`grade` 必填，`topic` 缺省时请用户补充）
- 题量：缺省 5 道，可按用户要求调整

## Steps

1. 确认年级、知识点与题量，判断这个知识点的常见题型。
2. 按梯度出题：基础巩固 → 变式应用 → 稍微挑战，题量按 2:2:1 分配。
3. 每题标注考查的小点；题干表述简洁，避免文字陷阱。
4. 答案与解析统一放在最后，并提示家长先不给答案。
5. 逐题自检：条件是否充分、答案是否唯一、是否超纲。

## Output

题目区（编号，留出作答空间）→ 答案与解析区（标注"做完再看"）→ 家长使用提示。

## Guardrails

- 不代写作业；只出练习与解析。
- 不出偏题、怪题与超纲题；答案不确定的题不出。
- 不索取孩子真实姓名、学校等隐私信息。
- 题量适中，不制造刷题压力。

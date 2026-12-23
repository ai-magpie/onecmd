---
name: review
title: 提交前自查本地改动
description: 提交前审查未提交的改动并给出阻塞、建议、小问题三档意见
args:
  - name: staged
    required: false
    description: 设为 true 时只审查已暂存的改动
tags: [code, review, daily]
context:
  - "git status --short"
  - "git diff"
  - "git diff --staged"
---

## Task

在提交前审查本地尚未提交的改动，提前发现问题。

## Inputs

- 选项：{{args}}（`staged=true` 时只看暂存区，否则看全部未提交改动）
- 现场数据：由 `context` 注入的 status 与 diff

## Steps

1. 确定审查范围；若改动为空，直接告知并停止。
2. 通读 diff，并查看改动函数的调用方与相关测试。
3. 按三档给意见：
   - 阻塞：正确性错误、边界遗漏、安全问题、破坏既有行为
   - 建议：可维护性、错误处理、测试缺口
   - 小问题：命名、重复、可读性
4. 每条意见带 `文件:行号`、问题说明与具体改法。
5. 给出结论：可以提交 / 建议修改后再提交，并列出最值得改的 2–3 条。

## Output

Markdown 评审清单：结论 → 阻塞 → 建议 → 小问题。

## Guardrails

- 只审查，不直接改代码。
- 只评本次改动；与改动直接相关的历史问题可以提，但要标明"存量"。
- 不把纯风格偏好当阻塞项；项目有明确规范时以规范为准。

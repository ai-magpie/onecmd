---
name: dep-upgrade
title: 依赖升级评估
description: 评估并执行一次依赖升级，包含破坏性变更、步骤与回滚
args:
  - name: target
    required: false
    description: 要升级的包名与目标版本，缺省从清单中找可升级项
tags: [code, dependencies]
---

## Task

评估并安全地执行一次依赖升级，不跳步、不失控。

## Inputs

- 目标：{{args}}（包名与版本；未给出时先看清单里有哪些可升级项）
- 当前依赖清单与 lockfile

## Steps

1. 确认当前版本、目标版本与两者之间跨越了哪些主版本。
2. 读官方 changelog / release notes / 迁移指南，列出破坏性变更与废弃 API。
3. 在代码库中检索受影响 API 的使用位置，评估改动面。
4. 给出升级步骤：一次只升一个主版本；改代码 → 跑测试 → 提交，再进入下一个。
5. 给出回滚方式（还原 lockfile 与代码提交）。
6. 升级后运行构建、测试与类型检查，报告结果。

## Output

版本跨度与破坏性变更表 → 影响面 → 分步升级方案 → 执行结果与测试结论 → 回滚方式。

## Guardrails

- 不一次跨多个主版本，不忽略 lockfile。
- 测试或构建失败时停下说明，不强行升级、不跳过检查。
- 不编造 changelog 内容；查不到就明确说"需要联网核对官方发布说明"。
- 不为通过编译而静默改业务行为。

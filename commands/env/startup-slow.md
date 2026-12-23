---
name: startup-slow
title: 开机与启动慢排查
description: 排查电脑开机或终端启动慢的原因，给出只读诊断与优化建议
args:
  - name: target
    required: false
    description: 慢的对象，如 开机、登录、终端启动、某应用启动
tags: [env, performance]
---

## Task

找出电脑开机或终端启动慢的原因，并给出安全的优化建议。

## Inputs

- 慢的对象与现象：{{args}}（缺省先询问是开机、登录还是终端启动）
- 系统类型与版本（用户提供或询问）

## Steps

1. 确认平台（macOS / Linux / Windows）与具体慢在哪个阶段：固件、系统启动、登录项、桌面加载，还是终端初始化。
2. 按平台给只读诊断方法：
   - macOS：登录项与后台项、启动代理与守护进程列表、`system_profiler` 启动信息、终端 `time zsh -i -c exit`
   - Linux：`systemd-analyze`、`systemd-analyze blame`、`systemd-analyze critical-chain`、shell 启动耗时
   - Windows：任务管理器启动项、事件查看器启动耗时
3. 把耗时项排序，区分系统必要服务、软件自启动、用户配置三类。
4. 对每项给建议：可禁用（说明影响）、可延迟启动、可优化配置、不要动。
5. 给优化步骤与验证方式（改完重启对比耗时）。
6. 提醒改动前记录当前状态，方便回滚。

## Output

慢的阶段定位 → 耗时项排行 → 每项判断与建议 → 优化步骤 → 验证与回滚方式。

## Guardrails

- 只读诊断：不自动禁用服务、不删除启动项，只给建议与待确认的操作。
- 不建议关闭系统安全机制、防火墙与自动更新。
- 不确定的启动项不轻易建议禁用，先让用户查清它属于哪个软件。
- 涉及修改系统配置的操作，必须给出恢复原状的方法。

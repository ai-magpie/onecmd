---
name: permission-audit
title: 检查权限与暴露面
description: 只读检查文件权限、SSH 配置、监听端口与开机启动项，指出过宽权限与公网暴露
args:
  - name: scope
    required: false
    description: 检查范围，如 家目录权限 / SSH 配置 / 监听端口 / 开机启动项，默认常见项全查
tags: [privacy, security, permission]
---

## Task

从隐私与安全角度检查本机的权限设置和对外暴露面，输出风险项与修复建议（只给命令，不代为修改）。

## Inputs

- 检查范围：{{args}}（`scope` 可选，默认文件权限、SSH 配置、监听端口、登录项、共享服务）

## Steps

1. 明确只读：只运行查看类命令，不修改权限、不改配置、不重启服务。
2. 文件权限：检查家目录、`.ssh`、密钥文件、`~/.aws`、`~/.config` 等是否为 `700`/`600`，给出过宽项。
3. SSH 配置：检查 `PermitRootLogin`、`PasswordAuthentication`、`PubkeyAuthentication` 等关键项与已知主机文件权限。
4. 网络暴露：用 `lsof -i -P -n` 或 `ss -tulnp` 列出监听端口，标出监听 `0.0.0.0` / `::` 的服务。
5. 启动项与共享：检查 macOS 登录项与 LaunchAgents、Linux 的 systemd 用户服务、文件共享与远程登录是否开启。
6. 汇总风险并按严重程度排序，给出对应修复命令（由用户审查后自行执行）。

## Output

检查范围 → 各项现状 → 风险清单（严重度 / 问题 / 影响）→ 修复命令 → 需用户确认的变更项。

## Guardrails

- 不索取密码：不要求用户提供系统密码、私钥口令或任何账号凭据。
- 只读检查：不修改权限、不编辑配置、不关闭服务，修复命令仅作建议。
- 不编造数据：只报告实际命令输出中看到的内容，无法检查的项明确标注。
- 涉及远程主机或服务器配置时提醒先备份并评估影响，不在生产环境直接执行变更。

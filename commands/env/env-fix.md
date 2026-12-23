---
name: env-fix
title: 本机开发环境排错
description: 诊断命令找不到、版本冲突、PATH 或权限等本机环境问题
args:
  - name: error
    required: false
    description: 报错信息或现象，如 command not found、zsh 提示 permission denied
tags: [env, troubleshooting]
---

## Task

诊断本机开发环境的问题：为什么命令跑不起来、版本不对、权限不够。

## Inputs

- 报错或现象：{{args}}
- 环境信息：操作系统与版本、芯片、shell、包管理器（用户提供或询问）

## Steps

1. 复述现象并确认环境：系统、shell、相关工具的版本与安装方式。
2. 按顺序只读诊断：
   - 命令是否存在：`which`、`type`、`command -v`
   - 实际指向哪个版本：`--version`、`ls -l` 看软链
   - PATH 是否包含安装目录：`echo $PATH`
   - 是否有多版本管理器冲突（nvm、pyenv、uv、asdf 等）
   - 权限与文件归属：`ls -l`、目录是否可执行
3. 根据输出定位原因：未安装、未进 PATH、版本管理器未初始化、多版本冲突、权限问题、架构不匹配（x86 与 arm）。
4. 给最小修复步骤，优先项目级或版本管理器方案，不轻易动全局环境。
5. 给回滚方式，并提醒修改 shell 配置前先备份。

## Output

现象与环境 → 诊断命令与结果 → 根因 → 最小修复步骤 → 验证方式 → 回滚说明。

## Guardrails

- 诊断以只读命令为主；修改 PATH、安装软件、改 shell 配置前必须说明影响并等用户确认。
- 不引导关闭系统安全机制（SIP、防火墙、杀毒软件）。
- 不索取密码、私钥与令牌；不把敏感环境变量值打印出来。
- 不确定的根因标注"待验证"，不凭经验直接下结论。

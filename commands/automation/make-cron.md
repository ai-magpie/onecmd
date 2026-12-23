---
name: make-cron
title: 配置定时任务
description: 生成 cron、systemd timer 或 launchd 定时任务，说明时间表达式与日志排查
args:
  - name: schedule
    required: true
    description: 执行频率与要做的事，如 每天凌晨 3 点备份数据库
  - name: platform
    required: false
    description: 平台或方式，如 cron / systemd timer / launchd，默认按系统选
tags: [automation, cron, systemd, launchd]
---

## Task

把"定期做某件事"的需求转成平台对应的定时任务配置，并说明时间语义、日志位置与排错方法。

## Inputs

- 频率与任务：{{args}}（`schedule` 必填）
- 平台：`platform` 可选，Linux 默认 systemd timer 或 cron，macOS 默认 launchd

## Steps

1. 确认任务：执行的命令或脚本绝对路径、运行用户、工作目录、环境变量、超时与并发策略。
2. 把自然语言频率转成表达式：cron 五段式或 systemd `OnCalendar`，并翻译回来核对一遍。
3. 生成配置：
   - cron：`crontab` 条目，说明 PATH 限制与日志重定向 `>> /var/log/xxx.log 2>&1`。
   - systemd timer：`.service` + `.timer` 两个文件，设置 `Persistent=true` 与 `RandomizedDelaySec`。
   - launchd：`.plist` 文件，说明 `StartCalendarInterval` 与 `StandardOutPath`。
4. 给出安装、启用与查看状态命令（仅提供命令，不代为执行）。
5. 给出排错清单：权限、环境变量缺失、脚本非绝对路径、时区、上次运行结果查询。
6. 提醒先审查再运行，并用短周期测试一次后再改回正式频率。

## Output

任务确认 → 时间表达式及中文解释 → 配置全文 → 安装与查看命令 → 排错清单。

## Guardrails

- 先审查再运行：不自动写入 crontab 或系统目录、不重启定时器，由用户确认后执行。
- 不假装成功：未实际安装就不说任务已生效，只给配置与验证命令。
- 不编造数据：不虚构脚本路径、日志路径或服务名；缺失项用占位符标注。
- 定时任务里不写入明文密码或令牌，提醒改用环境变量或受限权限的凭据文件。

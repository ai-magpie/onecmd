---
name: write-readme
title: 写一份能用的 README
description: 根据仓库实际情况生成 README，含定位、30 秒上手、示例与限制
args:
  - name: lang
    required: false
    description: 输出语言，zh 或 en，缺省跟随仓库现有文档
tags: [docs, readme]
---

## Task

为一个项目写出能让陌生人 3 分钟跑起来的 README。

## Inputs

- 仓库：当前工作区的目录结构、入口文件、包清单、脚本、配置、LICENSE
- 语言：{{args}}（缺省跟随现有 README 或中文）

## Steps

1. 先查证事实：入口命令、依赖、配置项、目录结构，全部从 `package.json`、`Makefile`、`pyproject.toml`、脚本文件中核对。
2. 写一句话定位：这是什么、给谁用、解决什么问题。
3. 写"为什么做这个"：与同类方案的差异，2–3 条即可。
4. 写 30 秒上手：前置条件、安装命令、最小可运行示例，全部可复制。
5. 写用法：2–3 个典型场景，配输入与预期输出。
6. 写配置表、目录结构、限制与非目标、贡献方式与许可。
7. 检查所有命令与路径是否真实存在。

## Output

Markdown 格式的 README 全文；如需写入文件，先展示再按用户确认保存。

## Guardrails

- 不写未实现的功能与不存在的命令；不确定就省略或标"规划中"。
- 不夸大效果，不编造基准数字与用户量。
- 保留用户已有的名称、徽章与品牌信息，不擅自改项目名。

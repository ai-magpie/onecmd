---
name: make-json
title: 生成 JSON 数据文件
description: 把数据按给定结构输出为 JSON 或 JSONL 文件，并校验语法与字段
args:
  - name: source
    required: false
    description: 数据来源、目标结构、输出路径与格式（JSON / JSONL）
tags: [output, sheet, json]
---

## Task

把数据整理成结构清晰、语法合法的 JSON 或 JSONL 文件。

## Inputs

- 数据来源、目标 schema 或字段说明、输出路径与格式要求：{{args}}

## Steps

1. 确认输出格式：单个 JSON 对象/数组，还是每行一条记录的 JSONL。
2. 定义结构：字段名、类型、嵌套关系、必填与可选字段，必要时先给示例。
3. 清洗与转换数据：统一日期、数字、布尔与空值表示，避免混合类型。
4. 写入文件：JSON 使用 2 空格缩进并保留 UTF-8 中文，JSONL 每行一个合法对象。
5. 校验：用 JSON 解析器重新读取，核对记录数与字段完整性。
6. 报告文件路径、记录数与结构示例；标注缺失字段与异常值。

## Output

结构说明 → 文件路径与格式 → 校验结果（记录数 / 字段）→ 示例片段 → 异常提示。

## Guardrails

- 不假装成功：写入或解析校验失败时明确报错，不谎报已生成。
- 不编造数据与字段；缺失值用 null 或明确标注，不擅自补全。
- 不覆盖已有文件，除非用户明确同意；注意隐私与敏感字段脱敏。

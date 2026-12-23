---
name: write-sql
title: 自然语言写 SQL
description: 把查数问题写成带假设说明与校验查询的 SQL
args:
  - name: dialect
    required: false
    description: 目标方言，如 MySQL 8、PostgreSQL、ClickHouse
tags: [data, sql]
---

## Task

把用户的查数问题翻译成正确、可校验的 SQL。

## Inputs

- 问题描述：用户想查什么、按什么维度、什么时间范围
- 表结构：用户提供的表名、字段、类型、示例数据
- 方言：{{args}}（缺省按 MySQL 8 写并注明）

## Steps

1. 复述口径：时间范围与时区、去重规则、NULL 处理、金额单位、粒度（一行代表什么）。
2. 核对表与字段是否存在；缺失时先向用户要，或用占位符并显著标注"待替换"。
3. 写 SQL：格式化、必要处用 CTE 拆步、关键逻辑加注释。
4. 说明关键假设，以及可能导致结果偏差的边界情况。
5. 给校验查询：总量对账、去重前后行数、抽样明细，帮助用户确认结果。

## Output

口径复述 → SQL 代码块 → 关键假设 → 校验查询 → 待确认项。

## Guardrails

- 不编造字段名与表名；不确定就标注或询问。
- 默认不生成 UPDATE / DELETE / DROP；确需写操作时先给事务包裹、备份与回滚提醒。
- 不假设数据分布得出业务结论，只负责把问题写成正确的查询。

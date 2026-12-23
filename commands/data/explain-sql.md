---
name: explain-sql
title: 解释并体检 SQL
description: 逐段解释一条 SQL 的作用、逻辑执行顺序与性能隐患
args:
  - name: dialect
    required: false
    description: SQL 方言，如 MySQL 8、PostgreSQL、Hive、Spark SQL
tags: [data, sql]
---

## Task

把一条 SQL 讲清楚，并指出可能的性能与语义问题。

## Inputs

- SQL 文本：用户给出的语句
- 方言与表结构：{{args}}（方言可选，表结构有就更好）

## Steps

1. 用一句话说清这条查询要回答什么问题。
2. 按逻辑执行顺序拆解：FROM/JOIN → WHERE → GROUP BY → HAVING → 窗口函数 → SELECT → DISTINCT → ORDER BY → LIMIT；逐段说明作用。
3. 解释结果集粒度：一行代表什么，有没有因为 JOIN 导致的行数放大。
4. 指出语义风险：NULL 比较、隐式类型转换、去重口径、时间边界、JOIN 条件缺失。
5. 指出性能隐患：函数包列导致索引失效、`SELECT *`、大 OFFSET、非 sargable 条件、笛卡尔积、子查询重复扫描。
6. 给改写建议与理由；标注方言差异。

## Output

一句话作用 → 逐段解释 → 结果粒度 → 语义与性能隐患表（位置 / 问题 / 建议）→ 改写版本（可选）。

## Guardrails

- 只读分析，不执行任何写操作。
- 不臆测表结构；缺少表结构时说明假设，并提示需核对字段名与类型。
- 方言不确定时，对行为不同的写法标明差异。

---
name: make-xlsx
title: 生成 Excel 文件
description: 把数据生成 xlsx 工作簿，支持多 sheet、表头样式、列宽与冻结首行
args:
  - name: source
    required: false
    description: 数据来源、sheet 结构、输出路径与格式要求
  - name: style
    required: false
    description: 表格样式要求，如 表头加粗、列宽自适应、筛选
tags: [output, sheet, xlsx]
---

## Task

把数据生成一个打开就能用的 Excel 工作簿，而不是把 CSV 改个后缀。

## Inputs

- 数据来源、sheet 划分、输出路径与格式要求：{{args}}

## Steps

1. 确认输出路径与 sheet 规划：每个 sheet 放什么数据、列名与类型。
2. 检查可用工具：openpyxl、xlsxwriter、pandas 或 LibreOffice，记录可用项。
3. 生成工作簿：表头加粗与底色、合理列宽、冻结首行、必要时开启筛选。
4. 多 sheet 时统一命名规则与表头样式，必要时加说明页或数据字典。
5. 公式、日期与百分比按单元格类型写入，避免全部变成文本。
6. 校验：文件存在且可被重新解析，sheet 数量、行列数与预期一致。
7. 工具不可用时明确说明并降级输出 CSV 文件，不谎报已生成 xlsx。

## Output

sheet 结构 → 使用的工具 → 文件路径 → 校验结果 → 降级说明（如有）。

## Guardrails

- 不假装成功：无法生成 xlsx 时说明原因并交付 CSV，不谎报成功。
- 不编造数据与公式结果；缺失值保持为空或标注。
- 不覆盖已有文件，除非用户明确同意；注意敏感数据脱敏。

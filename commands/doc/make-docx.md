---
name: make-docx
title: 生成 Word 文档
description: 把内容生成为 docx 文档，含标题样式、表格、页眉页脚与目录
args:
  - name: source
    required: false
    description: 源内容、输出路径与格式要求
  - name: style
    required: false
    description: 文档类型，如 报告、方案、合同草稿
tags: [output, doc, docx]
---

## Task

把内容生成一份结构规范、打开即可编辑的 Word 文档。

## Inputs

- 内容素材、输出路径与格式要求：{{args}}
- 是否需要封面、目录、页眉页脚或公司模板

## Steps

1. 确认输出路径、文档类型与版式要求。
2. 检查可用工具：python-docx、pandoc 或其他可写 docx 的工具，记录可用项。
3. 规划文档结构：封面（如需）、目录、标题层级、正文、表格与附录。
4. 生成文档：统一标题样式与正文字体，表格带表头，页眉页脚与页码按需设置。
5. 校验：文件存在、可被解析、标题与段落数量合理、无乱码。
6. 若工具不可用：明确说明并降级输出 Markdown 或 HTML 文件。
7. 报告文件路径、大小与打开方式。

## Output

使用的工具 → 文件路径 → 文档结构概览 → 校验结果 → 降级说明（如有）。

## Guardrails

- 不假装成功：无法生成 docx 时说明原因并交付降级文件，不谎报成功。
- 不编造数据与内容；合同等正式文件需提示由用户或专业人士审核。
- 不覆盖已有文件，除非用户明确同意。

---
name: make-pdf
title: 生成 PDF
description: 把 Markdown、HTML 或内容排版成 PDF，检查中文字体、分页与页数
args:
  - name: source
    required: false
    description: 源内容或源文件、输出路径与页面要求
  - name: layout
    required: false
    description: 版式要求，如 A4、页边距、页眉页脚、是否加页码
tags: [output, doc, pdf]
---

## Task

把一份内容排版成可直接发送或打印的 PDF 文件，并确认中文显示与分页正常。

## Inputs

- 源内容或源文件（md / html / txt）、输出路径与版式要求：{{args}}

## Steps

1. 确认源内容、输出路径与版式：纸张、页边距、页眉页脚、页码与是否需要封面。
2. 检查本机可用工具：pandoc、weasyprint、wkhtmltopdf、headless Chrome 或 Python 库，记录可用项。
3. 选择路径：优先用 HTML + 无头浏览器或 weasyprint 生成，中文内容确认系统存在可用中文字体。
4. 生成 HTML 中间稿时设置打印样式：分页控制、避免标题孤行、表格不截断。
5. 转换生成 PDF 到目标路径。
6. 校验产物：文件存在、大小合理、页数符合预期；可读取文本时抽查中文是否乱码。
7. 若工具不可用或生成失败：明确说明缺少什么，改为输出 HTML 或 Markdown 作为降级产物。

## Output

使用的工具与路径 → 文件路径与大小 → 页数与字体检查结果 → 降级说明（如有）。

## Guardrails

- 不假装成功：工具缺失或转换失败必须明说并给出降级文件，不谎报已生成 PDF。
- 不编造数据与内容；不替换用户原文的事实信息。
- 不覆盖已有文件，除非用户明确同意；提醒检查敏感信息后再外发。

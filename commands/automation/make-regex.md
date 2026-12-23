---
name: make-regex
title: 编写与解释正则
description: 按需求写正则并逐段解释，给出测试样例与常见边界情况
args:
  - name: need
    required: true
    description: 要匹配或提取的内容，如 日志里所有带毫秒的 ISO 时间
  - name: flavor
    required: false
    description: 正则方言，如 JS / Python / PCRE / ripgrep，默认 JS
tags: [automation, regex]
---

## Task

根据描述写出一条可用的正则表达式，解释每个部分的含义，并用样例验证。

## Inputs

- 匹配需求：{{args}}（`need` 必填）
- 方言：`flavor` 可选，默认 JavaScript；`rg` 用 Rust/PCRE，`grep -P` 用 PCRE

## Steps

1. 明确匹配目标：要整行匹配还是提取片段、是否多行、是否忽略大小写、是否全局替换。
2. 写出正则，优先用可读写法：命名分组、`(?:...)` 非捕获组、避免灾难性回溯（如嵌套量词 `(a+)+`）。
3. 逐段拆解：每个分组、量词、锚点、字符类的作用，说明为什么这样写。
4. 给出 3–5 条测试样例：应匹配的、不应匹配的、边界情况（空串、特殊字符、超长输入）。
5. 给出在目标工具中的使用方式：`rg 'pattern'`、`grep -P`、JS `new RegExp`、Python `re` 转义差异。
6. 提醒方言差异：lookbehind、`\d` Unicode 语义、贪婪与懒惰、`^$` 在 multiline 下的行为。

## Output

正则本体 → 逐段解释 → 正反测试样例（标明是否匹配）→ 在目标工具中的用法 → 方言注意事项。

## Guardrails

- 先审查再运行：给出的替换或批量处理命令需用户确认后再执行，不擅自改写文件。
- 不假装成功：没有实际运行测试就说明是手工推演，不谎称已验证。
- 不编造数据：测试样例要标明是构造的，不冒充真实日志或数据。
- 提示风险：涉及批量替换的命令先备份，或先用 `--dry-run` / `-n` 预览匹配结果。

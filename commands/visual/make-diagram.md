---
name: make-diagram
title: 生成流程图与架构图
description: 用 Mermaid、Graphviz 或 SVG 生成流程图、架构图与时序图并校验语法
args:
  - name: source
    required: false
    description: 要画的内容、图类型与输出路径
  - name: format
    required: false
    description: 输出格式，如 SVG、PNG、Mermaid 源码
tags: [output, visual, diagram]
---

## Task

把流程、架构或时序关系画成一张结构清楚、可直接使用的图。

## Inputs

- 描述或素材、图类型（流程图 / 架构图 / 时序图 / 思维导图）与输出路径：{{args}}
- 期望的输出格式与风格

## Steps

1. 理清关系：节点、连线方向、分组与层次，先列节点清单再画图。
2. 选择工具：优先 Mermaid（文本可维护），复杂布局用 Graphviz，需要精细样式用 SVG。
3. 编写源码：命名清晰、分组合理、避免连线交叉，节点文字简短。
4. 渲染输出：有渲染工具时生成 SVG 或 PNG，同时保留源码文件方便修改。
5. 校验：语法可解析、图片可打开、节点与连线数量与设计一致。
6. 没有渲染工具时交付源码文件并给出可复制的预览方式。
7. 报告文件路径、源码与图片路径。

## Output

节点与关系清单 → 使用的工具 → 源码与图片路径 → 校验结果 → 预览或渲染说明。

## Guardrails

- 不假装成功：渲染失败或工具缺失时说明原因并交付源码，不谎报已生成图片。
- 不编造数据与系统组件；不确定的关系标注为推测。
- 不侵犯版权：不照搬他人受版权保护的图表，不使用未授权素材。

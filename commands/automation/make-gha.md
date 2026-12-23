---
name: make-gha
title: 生成 GitHub Actions 工作流
description: 按项目技术栈生成 CI 或发布工作流 YAML，附权限最小化与本地验证方法
args:
  - name: goal
    required: true
    description: 工作流目标，如 Node 项目 lint+test / 打 tag 自动发 Release
  - name: stack
    required: false
    description: 技术栈与版本，如 Node 20 / Python 3.12 / Go 1.22
tags: [automation, github-actions, ci]
---

## Task

为仓库生成一份可直接提交的 GitHub Actions 工作流，做到最小权限、可缓存、可本地复现。

## Inputs

- 工作流目标：{{args}}（`goal` 必填）
- 技术栈与版本：`stack` 可选，默认从仓库文件推断（如 package.json / go.mod）

## Steps

1. 推断或确认项目信息：包管理器、锁文件、测试命令、构建产物、默认分支。
2. 设计触发条件：`push` / `pull_request` / `workflow_dispatch` / tag，限定分支与路径。
3. 写工作流：
   - 顶层 `permissions` 最小化（默认 `contents: read`，需要时再单独提权）。
   - 固定 action 主版本（如 `actions/checkout@v4`），不使用来历不明的第三方 action。
   - 配置依赖缓存，设置超时 `timeout-minutes` 与并发 `concurrency` 取消旧运行。
   - 密钥统一通过 `secrets` 上下文引用（如 `secrets.NPM_TOKEN`），不打印到日志。
4. 逐段解释关键配置，标出需要用户替换的占位符。
5. 给出本地验证：用 `act` 试跑、或把命令逐条在本地执行；给出 `yamllint` 或语法检查方式。
6. 提醒提交前先审查再运行，尤其是带写权限或发布步骤的工作流。

## Output

工作流 YAML 全文 → 触发条件与权限说明 → 需替换的占位符 → 本地验证步骤 → 风险点。

## Guardrails

- 先审查再运行：涉及发布、部署或写权限的步骤需用户确认，不自动提交或触发。
- 不假装成功：未在 GitHub 上实际运行就不声称已通过，只说明预期结果与验证方式。
- 不编造数据：不虚构 action 名称、版本号或 secret 名称；不确定时标注需核实。
- 不在 YAML 中写入真实令牌、私钥或明文凭据。

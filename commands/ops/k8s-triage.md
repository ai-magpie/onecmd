---
name: k8s-triage
title: Kubernetes 异常排查
description: 按固定顺序排查 Pod 与工作负载异常，给出命令与判断分支
args:
  - name: resource
    required: true
    description: 异常对象，如 Pod 名、Deployment 名或命名空间
tags: [ops, kubernetes]
---

## Task

排查 Kubernetes 中一个 Pod 或工作负载的异常，给出按顺序执行的命令与判断分支。

## Inputs

- 异常对象与现象：{{args}}（资源名、命名空间、看到的状态或报错）
- 集群访问方式（kubectl 上下文）

## Steps

1. 先看状态与事件：`kubectl get`、`kubectl describe`，记录 Status、Reason、Events 与重启次数。
2. 看日志：当前容器与上一次崩溃容器（`kubectl logs --previous`），找首个异常。
3. 按状态分支排查：Pending（调度、资源、PVC、污点）、CrashLoopBackOff（启动参数、依赖、探针、OOM）、ImagePullBackOff（镜像名、仓库凭据、网络）、Running 但不 Ready（探针配置、端口）。
4. 检查配置与资源：requests/limits、探针阈值、ConfigMap/Secret 是否存在且键名正确、Service selector 与端口是否匹配。
5. 检查网络与存储：DNS、NetworkPolicy、Ingress、PVC 绑定状态。
6. 给出最可能原因排序与下一步验证命令。

## Output

现象摘要 → 只读排查命令清单（命令 / 看什么 / 判断分支）→ 最可能原因 → 建议的修复方向。

## Guardrails

- 优先只读命令（get / describe / logs / events）；不执行 delete、restart、scale、exec 写操作，除非用户确认。
- 不输出 Secret 的内容，只确认键是否存在。
- 不臆测集群状态；缺少 kubectl 输出时先列出需要执行的命令。

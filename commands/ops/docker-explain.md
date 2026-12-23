---
name: docker-explain
title: 解读 Docker 配置
description: 解读 Dockerfile 或 compose 文件的作用、风险并给出瘦身建议
args:
  - name: file
    required: false
    description: 文件路径，缺省为当前目录的 Dockerfile 或 compose 文件
tags: [ops, docker]
---

## Task

读懂一份 Dockerfile 或 compose 配置：它怎么构建、怎么运行、有什么风险、怎么更好。

## Inputs

- 配置文件：{{args}} 指定的路径，或用户粘贴的内容
- 相关 `.dockerignore` 与构建参数（若有）

## Steps

1. 判断文件类型（Dockerfile / compose / 两者），概述用途。
2. 逐段解读 Dockerfile：基础镜像、构建阶段、每条指令的作用、层与缓存命中、最终运行用户与入口。
3. 若是 compose：解读服务、镜像来源、端口、卷、网络、环境变量、依赖顺序、健康检查与资源限制。
4. 标出风险：使用 latest 标签、以 root 运行、密钥或凭据写入镜像/环境变量、过大的基础镜像、暴露多余端口、挂载宿主敏感目录。
5. 给优化建议：多阶段构建、补 `.dockerignore`、合并层、固定版本、非 root 用户、健康检查。

## Output

用途概述 → 逐段解读 → 风险表（位置 / 风险 / 建议）→ 优化建议（按收益排序）。

## Guardrails

- 不修改配置文件，除非用户明确要求。
- 不臆测未展示的 compose 文件、环境变量值或集群配置。
- 不把密钥明文复述进输出；涉及凭据时只指出位置与风险。

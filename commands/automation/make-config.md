---
name: make-config
title: 生成服务配置文件
description: 生成 nginx、docker-compose、systemd 等配置文件并逐项解释与校验
args:
  - name: kind
    required: true
    description: 配置类型，如 nginx 反向代理 / docker-compose / systemd 服务
  - name: detail
    required: false
    description: 端口、域名、镜像、路径、用户等具体参数
tags: [automation, config, nginx, docker, systemd]
---

## Task

按用户场景生成一份可直接使用、带注释的服务配置文件，并说明如何校验语法与生效。

## Inputs

- 配置类型与参数：{{args}}（`kind` 必填，如 nginx 反向代理 / docker-compose / systemd 服务；`detail` 可选，端口、域名、镜像、路径、用户等）

## Steps

1. 确认场景与约束：操作系统、端口、域名、证书路径、运行用户、数据目录、资源限制。
2. 选择最小可用配置，不要堆砌用不到的指令；敏感值用占位符（如 `${DB_PASSWORD}`）而不是明文。
3. 输出完整配置文件，关键行加注释说明作用。
4. 给出语法校验命令：`nginx -t`、`docker compose config`、`systemd-analyze verify`、`yamllint` 等。
5. 给出生效与回滚步骤：reload 而非 restart、先备份旧配置、失败时如何恢复。
6. 列出常见坑：权限、路径不存在、端口占用、SELinux/防火墙、容器卷挂载。

## Output

配置全文（带注释）→ 参数清单与占位符说明 → 语法校验命令 → 生效与回滚步骤 → 常见坑。

## Guardrails

- 先审查再运行：不自动写入系统配置目录或重载服务，由用户审查后自行执行。
- 不假装成功：未实际校验就不说"配置已生效"，只给校验命令与预期输出。
- 不编造数据：不虚构路径、镜像版本或证书文件名；不确定时用占位符并提示替换。
- 不在配置里硬编码明文密码、密钥；发现用户提供明文时提醒改用环境变量或密钥管理。

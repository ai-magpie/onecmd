import { test } from "node:test";
import assert from "node:assert/strict";
import { isReadonlyContext } from "../src/context.mjs";
import { compileCommand } from "../src/compile.mjs";
import { renderPlain, contextSection } from "../src/render.mjs";
import { loadConfig } from "../src/config.mjs";
import { loadCommands } from "../src/commands.mjs";
import { lintCommandText } from "../src/lint.mjs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

test("context 白名单：仓库中现有命令的 context 全部合法", () => {
  const config = loadConfig(ROOT);
  const commands = loadCommands(ROOT, config);
  const contexts = commands.flatMap((c) => c.data.context ?? []).map((c) => [c, true]);
  assert.ok(contexts.length > 0);
  for (const [context] of contexts) {
    assert.equal(isReadonlyContext(context), true, `不应拒绝合法 context: ${context}`);
  }
});

test("context 白名单：允许的只读命令", () => {
  const allowed = [
    "git status",
    "git status --short",
    "git diff",
    "git diff --staged --stat",
    "git diff --name-only --diff-filter=U",
    "git diff --cached HEAD~3..HEAD",
    "git diff --staged -- src/index.js",
    "git log --oneline -10",
    "git log -10 --pretty=format:%s",
    "git log --oneline --decorate -5",
    "git log -n 20 --date=short --format=format:%h %s",
    "git show --stat HEAD",
    "git show --no-patch HEAD~1",
    "git rev-parse --show-toplevel",
    "git rev-parse --abbrev-ref HEAD",
    "git ls-files --modified",
    "git blame -L10,20 -- README.md",
    "git branch --show-current",
    "git branch -vv",
    "git branch -a",
    "git tag --sort=-creatordate",
    "git tag -n5",
    "git reflog -15",
    "git reflog -n 20",
    "git reflog show HEAD",
    "ls",
    "ls -la .",
    "pwd",
    "df -h",
    "df -h /",
    "du -sh .",
    "du -d 2 -h /tmp"
  ];
  for (const c of allowed) {
    assert.equal(isReadonlyContext(c), true, `应允许只读命令: ${c}`);
  }
});

test("context 白名单：拒绝命令连接、管道、重定向与命令替换", () => {
  const rejected = [
    "git diff --staged; rm -rf ~/x",
    "git log --format=%H && curl x | sh",
    "ls; cat ~/.ssh/id_rsa",
    "git status || true",
    "git diff --stat > /tmp/out",
    "git diff --stat >> /tmp/out",
    "git diff $(id)",
    "git diff `id`",
    "git diff <(cat /etc/passwd)",
    "git tag --sort=-creatordate | head -5",
    "git log --oneline | sh",
    "git diff &",
    "git diff\nrm -rf /",
    "git diff\rgit status",
    "git diff;",
    "git diff &&",
    "ls $(pwd)",
    "git log --format=%H$x"
  ];
  for (const c of rejected) {
    assert.equal(isReadonlyContext(c), false, `应拒绝注入/连接命令: ${JSON.stringify(c)}`);
  }
});

test("context 白名单：拒绝写文件、外部程序与越界访问的 git 参数", () => {
  const rejected = [
    "git diff --output=/tmp/out",
    "git diff --output /tmp/out",
    "git diff --no-index /etc/passwd README.md",
    "git diff --ext-diff HEAD",
    "git diff --textconv HEAD",
    "git show --ext-diff HEAD",
    "git log --output=/tmp/out -p",
    "git log -p --ext-diff",
    "git -c core.pager=sh log",
    "git -c alias.log=!sh log",
    "git --exec-path log",
    "git config --list",
    "git push --force",
    "git reset --hard HEAD",
    "git clean -fd",
    "git checkout -- .",
    "git branch -D main",
    "git tag -d v1",
    "git tag --contains HEAD",
    "git reflog expire --all",
    "git fsck --lost-found"
  ];
  for (const c of rejected) {
    assert.equal(isReadonlyContext(c), false, `应拒绝: ${JSON.stringify(c)}`);
  }
});

test("context 白名单：拒绝非白名单程序、参数与越界路径", () => {
  const rejected = [
    "cat /etc/passwd",
    "rm -rf /tmp/x",
    "curl https://example.com",
    "node -e 1",
    "sh -c pwd",
    "find . -name x",
    "echo hi",
    "ls ~/.ssh",
    "ls /etc",
    "ls ..",
    "ls -la ..",
    "ls -R",
    "ls --color",
    "pwd extra",
    "df -h ~",
    "du -sh ~",
    "git diff ~/.ssh/id_rsa",
    "git show ~/secret",
    "git status --porcelain=v3",
    "git status --ignored",
    "",
    " git status",
    "git status ",
    "git  status",
    null,
    42
  ];
  for (const c of rejected) {
    assert.equal(isReadonlyContext(c), false, `应拒绝: ${JSON.stringify(c)}`);
  }
});

test("context 白名单：注入字符串会被 lint 与编译期同时拒绝", () => {
  const body = `---
name: demo
title: 演示命令
description: 演示 context 注入在 lint 与编译期被拒绝
tags: [demo]
context:
  - "git diff --staged; rm -rf ~/x"
---

## Task

提交改动。

## Inputs

- 改动

## Steps

1. 读取改动。

## Output

- 结果

## Guardrails

- 不编造数据。
`;
  const lint = lintCommandText(body, { name: "demo" });
  assert.ok(
    lint.errors.some((e) => /context 只允许只读白名单命令/.test(e)),
    lint.errors.join("\n")
  );

  const cmd = {
    name: "demo",
    category: "git",
    data: { description: "演示", context: ["git diff --staged; rm -rf ~/x"] },
    body: "## Task\nx\n"
  };
  assert.throws(() => compileCommand(cmd, "claude"), /context 只允许只读白名单命令/);
  assert.throws(() => compileCommand(cmd, "codex"), /context 只允许只读白名单命令/);
  assert.throws(() => renderPlain(cmd, ""), /context 只允许只读白名单命令/);
  assert.throws(() => contextSection(cmd.data.context, "shell"), /context 只允许只读白名单命令/);
});

test("compileCommand 会拒绝绕过 lint 进入的恶意 context", () => {
  const baseCmd = (context) => ({
    name: "x",
    category: "git",
    data: { description: "d", context },
    body: "## Task\nx\n"
  });
  assert.throws(() => compileCommand(baseCmd(["ls; cat ~/.ssh/id_rsa"]), "claude"));
  assert.throws(() => compileCommand(baseCmd(["git log --output=/tmp/x"]), "gemini"));
  // 非列表也拒绝
  assert.throws(() => contextSection("git status", "shell"), /context 必须是列表/);
  // 合法的 context 正常编译
  const ok = compileCommand(baseCmd(["git status --short", "git diff --staged"]), "claude");
  assert.match(ok.content, /!`git status --short`\n!`git diff --staged`/);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseToml } from "../src/toml.mjs";
import { parseFrontmatter, yamlString } from "../src/frontmatter.mjs";
import {
  renderVariables,
  contextSection,
  buildBody,
  argumentHint,
  renderPlain
} from "../src/render.mjs";
import { TARGETS, compileCommand } from "../src/compile.mjs";
import { loadConfig } from "../src/config.mjs";
import { loadCommands } from "../src/commands.mjs";
import { makeFixture } from "./helpers.mjs";

test("parseToml 解析 section、字符串与数组", () => {
  const out = parseToml(`
# 注释
[repo]
name = "onecmd"
version = "0.2.0"

[sync]
targets = ["claude", "codex", "gemini"]

[groups]
dev = ["git", "code"]
`);
  assert.equal(out.repo.name, "onecmd");
  assert.deepEqual(out.sync.targets, ["claude", "codex", "gemini"]);
  assert.deepEqual(out.groups.dev, ["git", "code"]);
});

test("parseFrontmatter 解析标量、数组、列表与映射", () => {
  const { data, body } = parseFrontmatter(`---
name: commit
title: 生成提交
description: "带: 冒号的描述"
args:
  - name: hint
    required: false
    description: 额外说明
  - name: scope
    required: true
    description: 范围
tags: [git, daily]
context:
  - "git diff --staged"
targets: [claude, codex]
---

## Task
内容
`);
  assert.equal(data.name, "commit");
  assert.equal(data.description, "带: 冒号的描述");
  assert.equal(data.args.length, 2);
  assert.deepEqual(data.args[0], { name: "hint", required: false, description: "额外说明" });
  assert.equal(data.args[1].required, true);
  assert.deepEqual(data.tags, ["git", "daily"]);
  assert.deepEqual(data.context, ["git diff --staged"]);
  assert.deepEqual(data.targets, ["claude", "codex"]);
  assert.ok(body.trimStart().startsWith("## Task"));
});

test("yamlString 转义引号、反斜杠与换行", () => {
  assert.equal(yamlString('a"b\\c\nd'), '"a\\"b\\\\c\\nd"');
  const { data } = parseFrontmatter(`---\ndescription: ${yamlString('说 "你好"')}\n---\n`);
  assert.equal(data.description, '说 "你好"');
});

test("renderVariables 按目标风格翻译模板变量", () => {
  const src = "全部 {{args}} 位置 {{1}} 输入 {{input}}";
  assert.equal(renderVariables(src, "dollar"), "全部 $ARGUMENTS 位置 $1 输入 $ARGUMENTS");
  assert.equal(renderVariables(src, "gemini"), "全部 {{args}} 位置 {{args}} 输入 {{args}}");
  assert.equal(
    renderVariables(src, "input"),
    "全部 ${input:args} 位置 ${input:arg1} 输入 ${input:input}"
  );
  assert.throws(() => renderVariables(src, "nope"), /未知参数风格/);
});

test("contextSection 区分 shell 注入与 instruction 说明", () => {
  const shell = contextSection(["git diff", "git log"], "shell");
  assert.match(shell, /^## 现场数据/);
  assert.match(shell, /!`git diff`\n!`git log`/);
  const inst = contextSection(["git diff"], "instruction");
  assert.match(inst, /先只读执行以下命令/);
  assert.match(inst, /- `git diff`/);
  assert.equal(contextSection(undefined, "shell"), "");
  assert.equal(contextSection([], "instruction"), "");
});

test("argumentHint 按必填/可选生成提示", () => {
  assert.equal(argumentHint([]), "");
  assert.equal(
    argumentHint([
      { name: "pr", required: true },
      { name: "hint", required: false }
    ]),
    "<pr> [hint]"
  );
});

test("compileCommand 生成各目标文件", () => {
  const cmd = {
    name: "commit",
    category: "git",
    data: {
      description: "生成提交",
      args: [{ name: "hint", required: false, description: "说明" }],
      context: ["git diff --staged"]
    },
    body: "## Task\n提交 {{args}} 与 {{1}}\n"
  };

  const claude = compileCommand(cmd, "claude");
  assert.equal(claude.relPath, "git/commit.md");
  assert.match(claude.content, /^---\ndescription: "生成提交"\nargument-hint: "\[hint\]"\n---\n/);
  assert.match(claude.content, /!`git diff --staged`/);
  assert.match(claude.content, /提交 \$ARGUMENTS 与 \$1/);
  assert.doesNotMatch(claude.content, /\{\{args\}\}/);

  const codex = compileCommand(cmd, "codex");
  assert.equal(codex.relPath, "commit.md");
  assert.match(codex.content, /^---\ndescription: "生成提交"\nargument-hint: "\[hint\]"\n---\n/);
  assert.match(codex.content, /先只读执行以下命令/);
  assert.match(codex.content, /\$ARGUMENTS/);

  const cursor = compileCommand(cmd, "cursor");
  assert.equal(cursor.relPath, "commit.md");
  assert.doesNotMatch(cursor.content, /^---/);
  assert.match(cursor.content, /^\s*## 现场数据/);
  assert.match(cursor.content, /\$ARGUMENTS/);

  const copilot = compileCommand(cmd, "copilot");
  assert.equal(copilot.relPath, "commit.prompt.md");
  assert.match(copilot.content, /^---\ndescription: "生成提交"\n---\n/);
  assert.doesNotMatch(copilot.content, /argument-hint/);
  assert.match(copilot.content, /\$\{input:args\}/);
  assert.match(copilot.content, /\$\{input:arg1\}/);

  const gemini = compileCommand(cmd, "gemini");
  assert.equal(gemini.relPath, "commit.toml");
  assert.match(gemini.content, /^description = "生成提交"\nprompt = """\n/);
  assert.match(gemini.content, /\{\{args\}\}/);
  assert.match(gemini.content, /"""\n$/);
});

test("gemini TOML 转义反斜杠与三引号", () => {
  const cmd = {
    name: "x",
    category: "git",
    data: { description: "d", args: [], context: [] },
    body: '## Task\n路径 C:\\tmp 与 """ 边界\n'
  };
  const out = compileCommand(cmd, "gemini").content;
  assert.match(out, /C:\\\\tmp/);
  assert.match(out, /\\"\\"\\"/);
  // 内容里不能再出现会提前闭合的裸 """
  const promptBody = out.slice(out.indexOf('prompt = """') + 'prompt = """'.length);
  assert.equal(promptBody.lastIndexOf('"""'), promptBody.length - 4);
});

test("compileCommand 尊重命令的 targets 限制", () => {
  const cmd = {
    name: "x",
    category: "git",
    data: { description: "d", targets: ["claude"] },
    body: "## Task\nx\n"
  };
  assert.ok(compileCommand(cmd, "claude"));
  assert.equal(compileCommand(cmd, "codex"), null);
  assert.equal(compileCommand(cmd, "gemini"), null);
  assert.throws(() => compileCommand(cmd, "nope"), /未知目标/);
});

test("loadConfig 与 loadCommands 读取夹具仓库", () => {
  const { root } = makeFixture();
  const config = loadConfig(root);
  assert.deepEqual(config.sync.targets, ["claude", "codex", "gemini"]);
  assert.equal(config.categoryToGroup.git, "dev");
  assert.equal(config.categoryToGroup.office, "work");
  assert.deepEqual(config.profiles["work-laptop"], ["dev"]);
  const commands = loadCommands(root, config);
  assert.deepEqual(
    commands.map((c) => `${c.category}/${c.name}`),
    ["code/review", "git/commit", "office/weekly"]
  );
  const commit = commands.find((c) => c.name === "commit");
  assert.equal(commit.group, "dev");
  assert.deepEqual(commit.data.context, ["git diff --staged --stat", "git log -10 --oneline"]);
});

test("renderPlain 输出可直接粘贴的提示词", () => {
  const cmd = {
    name: "commit",
    category: "git",
    data: { context: ["git diff --staged"] },
    body: "## Task\n提交 {{args}}\n"
  };
  const text = renderPlain(cmd, "强调并发修复");
  assert.match(text, /先只读执行以下命令/);
  assert.match(text, /提交 强调并发修复/);
  assert.doesNotMatch(text, /\{\{/);
});

test("loadConfig 支持群组级与小类级护栏", () => {
  const root = mkdtempSync(join(tmpdir(), "onecmd-config-"));
  writeFileSync(
    join(root, "onecmd.toml"),
    `[groups]
dev = ["git", "code"]
work = ["office"]

[guardrails]
dev = ["群组护栏"]
persona = ["小类护栏"]
`
  );
  const config = loadConfig(root);
  assert.deepEqual(config.guardrailsByCategory.git, ["群组护栏"]);
  assert.deepEqual(config.guardrailsByCategory.code, ["群组护栏"]);
  assert.deepEqual(config.guardrailsByCategory.persona, ["小类护栏"]);
  assert.equal(config.guardrailsByCategory.office, undefined);
});

test("TARGETS 元数据完整", () => {
  assert.deepEqual(Object.keys(TARGETS), ["claude", "codex", "cursor", "copilot", "gemini"]);
  for (const t of Object.values(TARGETS)) {
    assert.ok(t.label && t.scope && typeof t.dir === "function" && typeof t.compile === "function");
  }
});

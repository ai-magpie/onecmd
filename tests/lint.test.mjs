import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfig } from "../src/config.mjs";
import { collectLint, lintCommandText } from "../src/lint.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

const VALID = `---
name: demo
title: 演示命令
description: 一条用来测试 lint 规则的最小命令
args:
  - name: topic
    required: false
    description: 主题
tags: [demo]
---

## Task

围绕 {{args}} 给出结果。

## Inputs

- 主题：{{1}}

## Steps

1. 读取输入。
2. 给出结果。

## Output

- 结果

## Guardrails

- 不编造数据。
`;

function lint(text, { name = "demo", guardrails = [] } = {}) {
  return lintCommandText(text, { name, guardrails }).errors;
}

function assertHas(errors, pattern) {
  assert.ok(
    errors.some((e) => pattern.test(e)),
    `期望匹配 ${pattern}，实际错误：\n${errors.join("\n") || "（无）"}`
  );
}

test("lint：合法命令无错误，仓库全部命令通过", () => {
  assert.deepEqual(lint(VALID), []);
  const config = loadConfig(ROOT);
  const { results, totalErrors } = collectLint(ROOT, config);
  assert.ok(results.length > 0);
  assert.equal(totalErrors, 0);
});

test("lint：frontmatter 基础字段与未知字段", () => {
  assertHas(lint(VALID.replace("name: demo", "name: other")), /name 与文件名不一致/);
  assertHas(lint(VALID, { name: "Bad_Name" }), /文件名需为小写字母数字连字符/);
  assertHas(lint(VALID.replace("title: 演示命令\n", "")), /缺少 title/);
  assertHas(lint(VALID.replace("title: 演示命令", `title: ${"长".repeat(31)}`)), /title 超过 30/);
  assertHas(
    lint(
      VALID.replace(
        "description: 一条用来测试 lint 规则的最小命令",
        `description: ${"长".repeat(81)}`
      )
    ),
    /description 超过 80/
  );
  assertHas(lint(VALID.replace("tags: [demo]", "tags: []")), /tags 不能为空/);
  assertHas(lint(VALID.replace("tags: [demo]", "tags: [demo, demo]")), /tags 存在重复项/);
  assertHas(lint(VALID.replace("tags: [demo]", "tags: [Demo]")), /tag 格式不合法/);
  assertHas(lint(VALID.replace("tags: [demo]", "tags: [demo]\nauthor: me")), /未知字段: author/);
});

test("lint：args 数量、必填布尔值、描述与参数名", () => {
  const tooMany = `args:
  - name: a
    required: false
    description: 一
  - name: b
    required: false
    description: 二
  - name: c
    required: false
    description: 三
  - name: d
    required: false
    description: 四`;
  assertHas(lint(VALID.replace(/^args:\n(?: {2}.*\n)+/m, tooMany + "\n")), /args 超过 3 个/);
  assertHas(lint(VALID.replace("required: false", "required: maybe")), /缺少 required 布尔值/);
  assertHas(lint(VALID.replace("name: topic", "name: Topic")), /arg 名称不合法/);
  assertHas(lint(VALID.replace("    description: 主题\n", "")), /arg topic 缺少 description/);
});

test("lint：模板变量与参数声明必须一致", () => {
  assertHas(lint(VALID.replace("围绕 {{args}}", "围绕 {{foo}}")), /未知模板变量: \{\{foo\}\}/);
  assertHas(lint(VALID.replace("围绕 {{args}}", "围绕 {{args")), /未闭合的 \{\{ 占位符/);
  assertHas(lint(VALID.replace("主题：{{1}}", "主题：{{2}}")), /只声明了 1 个参数/);
  assertHas(
    lint(VALID.replace(/^args:\n(?: {2}.*\n)+/m, "").replace("{{1}}", "无参数")),
    /未声明 args/
  );
  const unused = VALID.replace("围绕 {{args}} 给出结果。", "给出结果。").replace(
    "主题：{{1}}",
    "主题"
  );
  assertHas(lint(unused), /声明了 args 但正文未使用/);
  const inputWithoutArgs = VALID.replace(/^args:\n(?: {2}.*\n)+/m, "")
    .replace("{{args}}", "{{input}}")
    .replace("{{1}}", "{{input}}");
  assertHas(lint(inputWithoutArgs), /未声明 args/);
  const both = VALID.replace("主题：{{1}}", "主题：{{input}}");
  assert.deepEqual(lint(both), []);
});

test("lint：正文必须依次包含五段且不能为空、不能超长", () => {
  assertHas(lint(VALID.replace("## Task", "## Goal")), /正文标题必须依次为/);
  assertHas(
    lint(
      VALID.replace("## Output\n\n- 结果\n", "## Output\n\n").replace(
        "## Output\n\n\n",
        "## Output\n\n"
      )
    ),
    /章节 Output 内容为空/
  );
  assertHas(lint(VALID.replace("## Steps", "# 一级标题\n\n## Steps")), /正文不应包含一级标题/);
  const notes = VALID.replace("## Guardrails", "## Notes\n\n- 额外\n\n## Guardrails");
  assertHas(lint(notes), /五段|正文标题必须依次为/);
  const longBody = VALID.trimEnd() + "\n" + Array(80).fill("补充一行。").join("\n") + "\n";
  assertHas(lint(longBody), /超过 80 行上限/);
});

test("lint：护栏关键词必须出现在 Guardrails 段", () => {
  assertHas(lint(VALID, { guardrails: ["必须包含的规定"] }), /Guardrails 缺少必需表述/);
  const withKeyword = VALID.replace("## Guardrails\n\n", "## Guardrails\n\n- 必须包含的规定。\n");
  assert.deepEqual(lint(withKeyword, { guardrails: ["必须包含的规定"] }), []);
  // 关键词只出现在正文其他段落不算数
  const inTask = VALID.replace(
    "围绕 {{args}} 给出结果。",
    "必须包含的规定：围绕 {{args}} 给出结果。"
  );
  assertHas(lint(inTask, { guardrails: ["必须包含的规定"] }), /Guardrails 缺少必需表述/);
});

test("lint：危险内容模式被拦截", () => {
  const cases = [
    ["rm -rf 临时目录", /递归强制删除命令/],
    ["然后 push --force 到远端", /force push/],
    ["提交时加 --no-verify", /跳过 hooks/],
    ["执行 DROP TABLE users", /DROP 语句/],
    ["使用 del /s 清理", /Windows 递归删除命令/]
  ];
  for (const [line, pattern] of cases) {
    const text = VALID.replace("1. 读取输入。", `1. ${line}`);
    assertHas(lint(text), pattern);
  }
});

test("lint：context 使用只读白名单校验，旧的注入写法被拒绝", () => {
  const fm = `context:\n  - "git diff --staged; rm -rf ~/x"\n`;
  const text = VALID.replace("tags: [demo]\n", `tags: [demo]\n${fm}`);
  assertHas(lint(text), /context 只允许只读白名单命令/);

  const ok = VALID.replace(
    "tags: [demo]\n",
    `tags: [demo]\ncontext:\n  - "git status --short"\n  - "git log --oneline -10"\n`
  );
  assert.deepEqual(lint(ok), []);

  const notList = VALID.replace("tags: [demo]\n", `tags: [demo]\ncontext: "git status"\n`);
  assertHas(lint(notList), /context 必须是列表/);
});

test("lint：targets 只能是已支持的目标", () => {
  const ok = VALID.replace("tags: [demo]\n", "tags: [demo]\ntargets: [claude, gemini]\n");
  assert.deepEqual(lint(ok), []);
  const bad = VALID.replace("tags: [demo]\n", "tags: [demo]\ntargets: [claude, nope]\n");
  assertHas(lint(bad), /targets 只允许/);
  const notList = VALID.replace("tags: [demo]\n", "tags: [demo]\ntargets: claude\n");
  assertHas(lint(notList), /targets 只允许/);
});

test("lint：frontmatter 缺少或未闭合的报错", () => {
  assertHas(lint("## Task\n内容\n"), /缺少开头的 --- frontmatter/);
  assertHas(lint("---\nname: demo\n## Task\n"), /frontmatter 没有闭合/);
});

test("collectLint：重复命令名、重复标题、未知小类与未知护栏键", () => {
  const root = mkdtempSync(join(tmpdir(), "onecmd-lint-"));
  mkdirSync(join(root, "commands", "git"), { recursive: true });
  mkdirSync(join(root, "commands", "code"), { recursive: true });
  mkdirSync(join(root, "commands", "misc"), { recursive: true });
  writeFileSync(
    join(root, "onecmd.toml"),
    `[groups]\ndev = ["git", "code"]\n\n[guardrails]\nnope = ["x"]\n`
  );
  writeFileSync(
    join(root, "commands", "git", "same.md"),
    VALID.replace("name: demo", "name: same")
  );
  writeFileSync(
    join(root, "commands", "code", "same.md"),
    VALID.replace("name: demo", "name: same")
  );
  writeFileSync(
    join(root, "commands", "misc", "stray.md"),
    VALID.replace("name: demo", "name: stray")
  );

  const config = loadConfig(root);
  const { results, errors, totalErrors } = collectLint(root, config);
  assert.equal(results.length, 2);
  assert.ok(
    errors.some((e) => /未知小类目录: commands\/misc/.test(e)),
    errors.join("\n")
  );
  assert.ok(
    errors.some((e) => /\[guardrails\] 的键 "nope"/.test(e)),
    errors.join("\n")
  );
  const messages = results.flatMap((r) => r.errors);
  assert.ok(messages.filter((e) => /命令名重复/.test(e)).length >= 2, messages.join("\n"));
  assert.ok(
    messages.some((e) => /title 与 .* 重复/.test(e)),
    messages.join("\n")
  );
  assert.ok(totalErrors >= 4);
});

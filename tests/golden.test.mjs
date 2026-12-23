// 五个同步目标的编译输出 golden 快照。
//
// 有意改动编译输出后运行：
//   UPDATE_GOLDEN=1 npm test
// 然后逐行审阅 tests/golden/ 的 diff，确认只是预期的变化。

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfig } from "../src/config.mjs";
import { loadCommands } from "../src/commands.mjs";
import { TARGETS, compileCommand } from "../src/compile.mjs";
import { renderPlain } from "../src/render.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const GOLDEN_DIR = fileURLToPath(new URL("./golden/", import.meta.url));
const UPDATE = process.env.UPDATE_GOLDEN === "1";

const CASES = ["git/commit", "code/review", "git/changelog", "audio/make-tts", "fixture/limited"];

// 合成命令：覆盖真实命令里没有的 targets 限制、必填参数与只读 context
const SYNTHETIC = {
  name: "limited",
  category: "fixture",
  data: {
    description: "仅同步到 Claude 的合成命令，用来锁定 targets 与参数输出格式",
    args: [{ name: "topic", required: true, description: "主题" }],
    context: ["git status --short"],
    targets: ["claude"]
  },
  body: "## Task\n\n处理 {{args}}，并聚焦 {{1}}。\n"
};

function commandsById() {
  const config = loadConfig(ROOT);
  const map = new Map(loadCommands(ROOT, config).map((c) => [`${c.category}/${c.name}`, c]));
  map.set("fixture/limited", SYNTHETIC);
  return map;
}

function targetSnapshot(target, map) {
  return {
    target,
    entries: CASES.map((id) => {
      const cmd = map.get(id);
      assert.ok(cmd, `golden 用例引用了不存在的命令: ${id}`);
      const out = compileCommand(cmd, target);
      return { id, relPath: out?.relPath ?? null, content: out?.content ?? null };
    })
  };
}

function renderSnapshot(map) {
  return {
    entries: [
      {
        id: "git/commit",
        args: "强调并发修复",
        content: renderPlain(map.get("git/commit"), "强调并发修复")
      },
      {
        id: "git/changelog",
        args: "v0.2.0 v0.3.0",
        content: renderPlain(map.get("git/changelog"), "v0.2.0 v0.3.0")
      }
    ]
  };
}

function compareGolden(name, actual) {
  const file = join(GOLDEN_DIR, name);
  if (UPDATE) {
    mkdirSync(GOLDEN_DIR, { recursive: true });
    writeFileSync(file, JSON.stringify(actual, null, 2) + "\n");
    return;
  }
  assert.ok(
    existsSync(file),
    `缺少 golden 文件 ${file}；运行 UPDATE_GOLDEN=1 npm test 生成后审阅再提交`
  );
  const expected = JSON.parse(readFileSync(file, "utf8"));
  assert.deepEqual(
    actual,
    expected,
    `golden 不一致：${name}（有意改动请运行 UPDATE_GOLDEN=1 npm test 并审阅 diff）`
  );
}

test("golden：五个目标的编译输出快照", () => {
  const map = commandsById();
  for (const target of Object.keys(TARGETS)) {
    compareGolden(`${target}.json`, targetSnapshot(target, map));
  }
});

test("golden：renderPlain 渲染快照", () => {
  compareGolden("render.json", renderSnapshot(commandsById()));
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfig } from "../src/config.mjs";
import { collectLint } from "../src/lint.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

// 示例配置里保留的小类（必须和 docs/examples.md 的说明一致）
const EXAMPLES = [
  {
    config: "examples/solo-dev.toml",
    categories: ["git", "code", "debug", "docs", "thinking"]
  },
  {
    config: "examples/product-team.toml",
    categories: ["office", "writing", "docs", "marketing", "sales", "product"]
  }
];

for (const ex of EXAMPLES) {
  test(`示例配置 ${ex.config} 与对应裁剪后的命令库通过 lint`, () => {
    const root = mkdtempSync(join(tmpdir(), "onecmd-example-"));
    mkdirSync(join(root, "commands"));
    cpSync(join(ROOT, ex.config), join(root, "onecmd.toml"));
    for (const c of ex.categories) {
      cpSync(join(ROOT, "commands", c), join(root, "commands", c), { recursive: true });
    }
    // 临时根目录没有 package.json 不影响 lint
    writeFileSync(join(root, ".keep"), "");
    const config = loadConfig(root);
    const { results, errors, totalErrors } = collectLint(root, config);
    assert.ok(results.length > 0);
    assert.equal(totalErrors, 0, [...errors, ...results.flatMap((r) => r.errors)].join("\n"));
    assert.deepEqual(
      [...new Set(results.map((r) => r.category))].sort(),
      [...ex.categories].sort()
    );
  });
}

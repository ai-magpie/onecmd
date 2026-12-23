#!/usr/bin/env node
// onecmd 命令库校验与目录生成（零依赖，Node >= 22）
// 用法：
//   node scripts/lint.mjs [--root <dir>]               校验全部命令与目录一致性
//   node scripts/lint.mjs --index [--root <dir>]       校验并重新生成 docs/catalog.md
//   node scripts/lint.mjs --check-index [--root <dir>] 校验并确认 docs/catalog.md 是否为最新
//
// 根目录优先级：--root <dir> > 环境变量 ONECMD_ROOT > 本脚本所在仓库。

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildCatalog, collectLint } from "../src/lint.mjs";
import { loadConfig } from "../src/config.mjs";

const DEFAULT_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const KNOWN_FLAGS = new Set(["--index", "--check-index", "--root"]);

function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

function parseArgv(argv) {
  const flags = new Set();
  let root;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--root") {
      root = argv[++i];
      if (!root) fail("--root 需要一个目录");
      continue;
    }
    if (arg.startsWith("--root=")) {
      root = arg.slice("--root=".length);
      if (!root) fail("--root 需要一个目录");
      continue;
    }
    if (!KNOWN_FLAGS.has(arg))
      fail(`未知选项: ${arg}（可用：--index / --check-index / --root <dir>）`);
    flags.add(arg);
  }
  return { flags, root };
}

const { flags, root: rootArg } = parseArgv(process.argv.slice(2));
const ROOT = resolve(rootArg || process.env.ONECMD_ROOT || DEFAULT_ROOT);
const CATALOG_PATH = join(ROOT, "docs", "catalog.md");

if (!existsSync(join(ROOT, "onecmd.toml"))) fail(`未找到 onecmd.toml：${ROOT}`);

let cfg;
try {
  cfg = loadConfig(ROOT);
} catch (error) {
  fail(`无法解析 onecmd.toml：${error.message}`);
}

const { results, errors: globalErrors, totalErrors } = collectLint(ROOT, cfg);

for (const g of Object.keys(cfg.groups)) {
  const cats = cfg.groups[g];
  const rows = cats.map((c) => {
    const items = results.filter((r) => r.category === c);
    const bad = items.filter((r) => r.errors.length).length;
    return `${c} ${items.length}${bad ? `(${bad} 错)` : ""}`;
  });
  console.log(`${g.padEnd(9)} ${rows.join(" · ")}`);
}
console.log(`\n共 ${results.length} 条命令，${totalErrors} 个问题`);

for (const e of globalErrors) console.error(`✗ ${e}`);
for (const r of results)
  for (const e of r.errors) console.error(`✗ commands/${r.category}/${r.name}.md: ${e}`);

// 目录生成 / 校验
let failed = totalErrors > 0;
const catalog = buildCatalog(cfg, results);
if (flags.has("--index")) {
  mkdirSync(dirname(CATALOG_PATH), { recursive: true });
  writeFileSync(CATALOG_PATH, catalog);
  console.log(`已生成 docs/catalog.md（${ROOT}）`);
} else if (flags.has("--check-index")) {
  const current = existsSync(CATALOG_PATH) ? readFileSync(CATALOG_PATH, "utf8") : "";
  if (current !== catalog) {
    console.error("✗ docs/catalog.md 不是最新，请运行 node scripts/lint.mjs --index");
    failed = true;
  } else {
    console.log("✓ docs/catalog.md 与命令一致");
  }
}

process.exit(failed ? 1 : 0);

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfig } from "../src/config.mjs";
import { loadCommands } from "../src/commands.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
const config = loadConfig(ROOT);
const commands = loadCommands(ROOT, config);

test("项目：版本号唯一来源为 package.json，lockfile 与标签检查一致", () => {
  const lock = JSON.parse(readFileSync(join(ROOT, "package-lock.json"), "utf8"));
  assert.equal(lock.version, pkg.version);
  assert.equal(lock.packages[""].version, pkg.version);
  assert.equal(config.repo.version, undefined, "onecmd.toml 不应再重复记录 version");

  const changelog = readFileSync(join(ROOT, "CHANGELOG.md"), "utf8");
  assert.ok(changelog.includes(`## [${pkg.version}] - `), "CHANGELOG 缺少当前版本小节");

  const ok = spawnSync(
    process.execPath,
    [join(ROOT, "scripts", "check-release.mjs"), "--tag", `v${pkg.version}`],
    { cwd: ROOT, encoding: "utf8" }
  );
  assert.equal(ok.status, 0, ok.stderr || ok.stdout);
  assert.match(ok.stdout, /发布检查通过/);

  const bad = spawnSync(
    process.execPath,
    [join(ROOT, "scripts", "check-release.mjs"), "--tag", "v9.9.9"],
    { cwd: ROOT, encoding: "utf8" }
  );
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /不一致/);
});

test("项目：package.json 具备开源发布所需元数据", () => {
  assert.equal(pkg.name, "@ai-magpie/onecmd");
  assert.equal(pkg.license, "MIT");
  assert.equal(pkg.type, "module");
  assert.equal(pkg.engines.node, ">=22");
  assert.match(pkg.repository.url, /github\.com\/ai-magpie\/onecmd/);
  assert.match(pkg.homepage, /github\.com\/ai-magpie\/onecmd/);
  assert.match(pkg.bugs.url, /github\.com\/ai-magpie\/onecmd\/issues/);
  assert.ok(Array.isArray(pkg.keywords) && pkg.keywords.length >= 5);
  assert.ok(pkg.author, "缺少 author");
  assert.equal(pkg.publishConfig.access, "public");
  for (const f of ["docs", "CHANGELOG.md", "README.en.md", "bin", "src", "commands"]) {
    assert.ok(pkg.files.includes(f), `files 应包含 ${f}`);
  }
  // 运行时依赖必须保持为空；Prettier 只是开发依赖
  assert.equal(pkg.dependencies, undefined);
  assert.deepEqual(Object.keys(pkg.devDependencies), ["prettier"]);
  assert.match(pkg.devDependencies.prettier, /^\d+\.\d+\.\d+$/, "开发依赖应固定精确版本");
});

test("项目：README 顶部统计与群组表计数和命令库一致", () => {
  const readme = readFileSync(join(ROOT, "README.md"), "utf8");
  const total = commands.length;
  const groupCount = Object.keys(config.groups).length;
  const categoryCount = Object.keys(config.categoryToGroup).length;

  const stats = readme.match(/<!-- stats:start -->([\s\S]*?)<!-- stats:end -->/);
  assert.ok(stats, "中文 README 缺少 stats 标记块");
  const sm = stats[1].match(/(\d+) 个群组、(\d+) 个小类、(\d+) 条/);
  assert.ok(sm, "stats 块中找不到「N 个群组、N 个小类、N 条」");
  assert.deepEqual(
    [Number(sm[1]), Number(sm[2]), Number(sm[3])],
    [groupCount, categoryCount, total]
  );

  const en = readFileSync(join(ROOT, "README.en.md"), "utf8");
  const enStats = en.match(/<!-- stats:start -->([\s\S]*?)<!-- stats:end -->/);
  assert.ok(enStats, "英文 README 缺少 stats 标记块");
  const em = enStats[1].match(/(\d+) groups, (\d+) categories, and (\d+) ready-to-use commands/);
  assert.ok(em, "英文 stats 块格式不符合预期");
  assert.deepEqual(
    [Number(em[1]), Number(em[2]), Number(em[3])],
    [groupCount, categoryCount, total]
  );

  // 解析「现在有什么」里的群组表
  const section = readme.split("## 现在有什么")[1].split("\n## ")[0];
  const rows = new Map();
  for (const line of section.split("\n")) {
    const m = line.match(/^\| `([a-z-]+)` [^|]*\|[^|]*\|\s*(\d+)\s*\|/);
    if (m) rows.set(m[1], Number(m[2]));
  }
  assert.equal(rows.size, groupCount, `README 群组表有 ${rows.size} 行，期望 ${groupCount}`);
  for (const [g, count] of rows) {
    const actual = commands.filter((c) => c.group === g).length;
    assert.equal(count, actual, `README 群组 ${g} 计数应为 ${actual}`);
  }
  assert.equal(
    [...rows.values()].reduce((a, b) => a + b, 0),
    total,
    "README 群组计数之和应等于命令总数"
  );

  // docs/taxonomy.md 顶部的汇总与群组表计数也必须一致
  const taxonomy = readFileSync(join(ROOT, "docs", "taxonomy.md"), "utf8");
  const tm = taxonomy.match(/\*\*(\d+) 个群组 · (\d+) 个小类 · (\d+) 条命令\*\*/);
  assert.ok(tm, "docs/taxonomy.md 缺少汇总统计");
  assert.deepEqual(
    [Number(tm[1]), Number(tm[2]), Number(tm[3])],
    [groupCount, categoryCount, total]
  );
  const taxRows = new Map();
  for (const line of taxonomy.split("\n")) {
    const m = line.match(/^\| `([a-z-]+)` [^|]*\|[^|]*\|[^|]*\|\s*(\d+)\s*\|/);
    if (m) taxRows.set(m[1], Number(m[2]));
  }
  assert.equal(taxRows.size, groupCount, "docs/taxonomy.md 群组表行数不足");
  for (const [g, count] of taxRows) {
    assert.equal(count, rows.get(g), `docs/taxonomy.md 与 README 中群组 ${g} 的计数不一致`);
  }
});

test("项目：中英文 README 互相链接", () => {
  const zh = readFileSync(join(ROOT, "README.md"), "utf8");
  const en = readFileSync(join(ROOT, "README.en.md"), "utf8");
  assert.ok(zh.includes("[English](README.en.md)"));
  assert.ok(en.includes("[简体中文](README.md)"));
  assert.ok(zh.includes("Use this template"), "中文 README 应突出模板用法");
  assert.ok(en.includes("Use this template"), "英文 README 应突出模板用法");
});

test("项目：社区健康文件与 Issue/PR 模板齐全", () => {
  const required = [
    "CONTRIBUTING.md",
    "CODE_OF_CONDUCT.md",
    "SECURITY.md",
    "MAINTAINERS.md",
    "RELEASING.md",
    "CHANGELOG.md",
    "README.en.md",
    "docs/examples.md",
    "examples/solo-dev.toml",
    "examples/product-team.toml",
    ".github/PULL_REQUEST_TEMPLATE.md",
    ".github/dependabot.yml",
    ".github/ISSUE_TEMPLATE/bug_report.yml",
    ".github/ISSUE_TEMPLATE/command_request.yml",
    ".github/ISSUE_TEMPLATE/config.yml",
    ".github/workflows/ci.yml",
    ".github/workflows/release.yml",
    ".github/workflows/pages.yml",
    "tests/golden/claude.json",
    "tests/golden/codex.json",
    "tests/golden/cursor.json",
    "tests/golden/copilot.json",
    "tests/golden/gemini.json"
  ];
  for (const f of required) {
    assert.ok(existsSync(join(ROOT, f)), `缺少文件: ${f}`);
    assert.ok(readFileSync(join(ROOT, f), "utf8").trim().length > 0, `文件为空: ${f}`);
  }
  const workflows = ["ci.yml", "release.yml", "pages.yml"];
  for (const f of workflows) {
    const text = readFileSync(join(ROOT, ".github", "workflows", f), "utf8");
    // 每个 uses 都必须固定到 40 位 commit SHA（允许带版本注释）
    for (const line of text.split("\n").filter((l) => /^\s*-?\s*uses:\s*/.test(l))) {
      const ref = line.match(/uses:\s*([^\s#]+)/)?.[1] ?? "";
      assert.match(ref, /@[0-9a-f]{40}$/, `${f} 中的 action 未固定到完整 SHA: ${line.trim()}`);
    }
  }
  const release = readFileSync(join(ROOT, ".github", "workflows", "release.yml"), "utf8");
  assert.match(release, /tags:\s*\n\s*-\s*"v\*"/);
  assert.match(release, /id-token:\s*write/);
  assert.match(release, /NPM_PUBLISH_ENABLED/);
  assert.match(release, /npm publish --provenance --access public/);
  const dependabot = readFileSync(join(ROOT, ".github", "dependabot.yml"), "utf8");
  assert.match(dependabot, /package-ecosystem:\s*npm/);
  assert.match(dependabot, /package-ecosystem:\s*github-actions/);
  assert.match(readFileSync(join(ROOT, "SECURITY.md"), "utf8"), /security\/advisories\/new/);
});

test("项目：CI 覆盖多个 Node 版本与三个操作系统", () => {
  const ci = readFileSync(join(ROOT, ".github", "workflows", "ci.yml"), "utf8");
  for (const v of ["22", "24", "26"]) assert.match(ci, new RegExp(`\\b${v}\\b`));
  assert.match(ci, /ubuntu-latest/);
  assert.match(ci, /windows-latest/);
  assert.match(ci, /macos-latest/);
  assert.match(ci, /npm run test:pack/);
});

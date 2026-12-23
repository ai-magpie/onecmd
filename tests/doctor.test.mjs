import { test } from "node:test";
import assert from "node:assert/strict";
import {
  appendFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { collectDiagnostics } from "../src/doctor.mjs";
import { loadConfig } from "../src/config.mjs";
import { loadCommands } from "../src/commands.mjs";
import { buildCatalog, collectLint } from "../src/lint.mjs";
import { stateFilePath, sync } from "../src/sync.mjs";
import { makeFixture } from "./helpers.mjs";

function diagnostics(fx, version = "test") {
  return collectDiagnostics({ root: fx.root, home: fx.home, version });
}

function titles(report) {
  return report.checks.map((c) => `${c.level}: ${c.title}`).join("\n");
}

function checksWith(report, pattern) {
  return report.checks.filter((c) => pattern.test(c.title));
}

test("doctor：干净的命令库只有正常与信息项，没有失败或警告", () => {
  const fx = makeFixture();
  const report = diagnostics(fx);
  assert.equal(report.failures, 0, titles(report));
  assert.equal(report.warnings, 0, titles(report));
  assert.match(titles(report), /命令库：3 条命令，0 个 lint 问题/);
  assert.match(titles(report), /未找到 docs\/catalog\.md/);
  assert.match(titles(report), /尚未同步：没有状态文件/);
  assert.ok(report.passed >= 3);
});

test("doctor：同步后报告每个目标的受管文件状态", () => {
  const fx = makeFixture();
  const config = loadConfig(fx.root);
  const commands = loadCommands(fx.root, config);
  sync({ config, commands, targets: ["claude", "codex"], home: fx.home, cwd: fx.cwd });

  const clean = diagnostics(fx);
  assert.equal(clean.failures, 0, titles(clean));
  assert.equal(clean.warnings, 0, titles(clean));
  const claude = checksWith(clean, /^claude:/);
  assert.equal(claude.length, 1);
  assert.match(claude[0].title, /受管 3 · 本地修改 0 · 缺失 0/);
  assert.equal(claude[0].level, "ok");

  const file = join(fx.home, ".claude", "commands", "git", "commit.md");
  appendFileSync(file, "\n本地修改\n");
  const modified = checksWith(diagnostics(fx), /^claude:/)[0];
  assert.equal(modified.level, "warn");
  assert.match(modified.title, /本地修改 1/);
  assert.ok(modified.details.some((d) => /--force/.test(d)));

  // 缺失的文件也给出提示
  rmSync(file);
  const missing = checksWith(diagnostics(fx), /^claude:/)[0];
  assert.equal(missing.level, "warn");
  assert.match(missing.title, /受管 2 · 本地修改 0 · 缺失 1/);
});

test("doctor：状态文件损坏是失败项", () => {
  const fx = makeFixture();
  mkdirSync(join(fx.home, ".onecmd"), { recursive: true });
  writeFileSync(stateFilePath(fx.home), "{ broken");
  const report = diagnostics(fx);
  assert.ok(report.failures >= 1);
  const bad = checksWith(report, /状态文件损坏/)[0];
  assert.ok(bad);
  assert.equal(bad.level, "fail");
  assert.ok(bad.details.some((d) => /原因/.test(d)));
});

test("doctor：docs/catalog.md 最新为正常，过期或缺失为提示", () => {
  const fx = makeFixture();
  const config = loadConfig(fx.root);
  const { results } = collectLint(fx.root, config);
  mkdirSync(join(fx.root, "docs"), { recursive: true });
  const catalogPath = join(fx.root, "docs", "catalog.md");
  writeFileSync(catalogPath, buildCatalog(config, results));
  assert.equal(diagnostics(fx).warnings, 0, titles(diagnostics(fx)));
  assert.match(titles(diagnostics(fx)), /docs\/catalog\.md 与命令一致/);

  writeFileSync(catalogPath, "# stale\n");
  const stale = diagnostics(fx);
  assert.equal(stale.failures, 0);
  assert.ok(stale.warnings >= 1);
  assert.match(titles(stale), /docs\/catalog\.md 与当前命令不一致/);
  assert.ok(stale.checks.some((c) => c.details.some((d) => /npm run index/.test(d))));
});

test("doctor：命令 lint 失败是失败项并列出文件", () => {
  const fx = makeFixture();
  // 合法命令改坏：删掉一个必需章节
  writeFileSync(
    join(fx.root, "commands", "code", "review.md"),
    readFileSync(join(fx.root, "commands", "code", "review.md"), "utf8") +
      "\n## Notes\n\n- 多余段落\n"
  );
  const report = diagnostics(fx);
  assert.ok(report.failures >= 1);
  const bad = checksWith(report, /命令库：3 条命令/)[0];
  assert.equal(bad.level, "fail");
  assert.ok(
    bad.details.some((d) => /commands\/code\/review\.md/.test(d)),
    bad.details.join("\n")
  );
});

test("doctor：找不到 onecmd.toml 时直接给出失败项", () => {
  const root = mkdtempSync(join(tmpdir(), "onecmd-doctor-empty-"));
  const report = collectDiagnostics({ root, home: root, version: "test" });
  assert.equal(report.failures, 1);
  assert.match(titles(report), /未找到命令库/);
  assert.ok(report.checks.some((c) => c.details.some((d) => /--root/.test(d))));
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { loadConfig } from "../src/config.mjs";
import { loadCommands } from "../src/commands.mjs";
import { resolveTargets, sha256, stateFilePath, sync, uninstall, readState } from "../src/sync.mjs";
import { makeFixture } from "./helpers.mjs";

const ALL_TARGETS = ["claude", "codex", "gemini", "cursor", "copilot"];

function setup({ targets = ["claude"], all = false } = {}) {
  const fx = makeFixture();
  const config = loadConfig(fx.root);
  const commands = loadCommands(fx.root, config);
  const resolved = all ? resolveTargets(config, ["all"]) : targets;
  const result = sync({ config, commands, targets: resolved, home: fx.home, cwd: fx.cwd });
  const claudeDir = join(fx.home, ".claude", "commands");
  return { fx, config, commands, result, claudeDir };
}

function listFiles(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) listFiles(p, acc);
    else acc.push(p);
  }
  return acc;
}

test("uninstall：清理全部目标的受管文件、空分类目录并清空清单", () => {
  const { fx, result, claudeDir } = setup({ all: true });
  const created = result.summaries.reduce((n, s) => n + s.counts.create, 0);
  assert.equal(ALL_TARGETS.length, 5);

  const res = uninstall({ home: fx.home });
  assert.equal(res.hadState, true);
  assert.equal(res.totals.remove, created);
  assert.equal(res.totals.keep, 0);
  assert.equal(res.summaries.length, 5);
  assert.equal(res.stateFileWritten, true);

  for (const target of ALL_TARGETS) {
    const s = res.summaries.find((x) => x.target === target);
    assert.equal(s.counts.remove, s.actions.length);
  }
  assert.equal(listFiles(join(fx.home, ".claude")).length, 0);
  assert.equal(listFiles(join(fx.home, ".codex")).length, 0);
  assert.equal(listFiles(join(fx.home, ".gemini")).length, 0);
  assert.equal(listFiles(join(fx.cwd, ".cursor")).length, 0);
  assert.equal(listFiles(join(fx.cwd, ".github")).length, 0);
  // 空分类子目录被清理，但目标根目录本身保留（可能还有用户自己的命令）
  assert.equal(existsSync(claudeDir), true);
  assert.equal(existsSync(join(claudeDir, "git")), false);
  assert.equal(existsSync(join(claudeDir, "office")), false);
  // 目标根目录里用户自己的文件不受影响
  writeFileSync(join(claudeDir, "mine.md"), "user file\n");
  const other = setup();
  other.fx.home = fx.home;
  mkdirSync(join(other.fx.home, ".claude", "commands"), { recursive: true });
  const again = uninstall({ home: fx.home });
  assert.equal(again.summaries.length, 0);

  const state = readState(fx.home);
  assert.equal(state.valid, true);
  assert.deepEqual(state.state.targets, {});
});

test("uninstall：未同步过时什么都不做，也不创建状态文件", () => {
  const fx = makeFixture();
  const res = uninstall({ home: fx.home });
  assert.equal(res.hadState, false);
  assert.equal(res.summaries.length, 0);
  assert.equal(res.stateFileWritten, false);
  assert.equal(existsSync(stateFilePath(fx.home)), false);
});

test("uninstall：默认保留本地修改过的文件，其余文件删除；可重复执行", () => {
  const { fx, claudeDir } = setup();
  const modifiedFile = join(claudeDir, "git", "commit.md");
  writeFileSync(modifiedFile, "我本地改过的内容\n");

  const dry = uninstall({ home: fx.home, dryRun: true });
  assert.equal(dry.dryRun, true);
  assert.equal(dry.totals.keep, 1);
  assert.equal(dry.totals.remove, 2);
  assert.equal(dry.stateFileWritten, false);
  assert.ok(existsSync(modifiedFile));
  assert.equal(listFiles(claudeDir).length, 3);
  assert.ok(readState(fx.home).state.targets[`claude:${claudeDir}`]);

  const res = uninstall({ home: fx.home });
  assert.equal(res.totals.keep, 1);
  assert.equal(res.totals.remove, 2);
  assert.equal(res.stateFileWritten, true);
  assert.equal(readFileSync(modifiedFile, "utf8"), "我本地改过的内容\n");
  assert.equal(existsSync(join(claudeDir, "code", "review.md")), false);
  assert.equal(existsSync(join(claudeDir, "office", "weekly.md")), false);
  assert.equal(existsSync(join(claudeDir, "code")), false);
  assert.equal(existsSync(modifiedFile), true);
  // 清单已不再包含被卸载的目标，保留的文件不再受管理
  assert.deepEqual(readState(fx.home).state.targets, {});

  // 再执行一次：没有可处理的记录，保留的文件仍在
  const again = uninstall({ home: fx.home });
  assert.equal(again.summaries.length, 0);
  assert.ok(existsSync(modifiedFile));
});

test("uninstall --force：连本地修改过的文件也删除", () => {
  const { fx, claudeDir } = setup();
  const modifiedFile = join(claudeDir, "git", "commit.md");
  writeFileSync(modifiedFile, "我本地改过的内容\n");
  const res = uninstall({ home: fx.home, force: true });
  assert.equal(res.totals["force-remove"], 1);
  assert.equal(res.totals.keep, 0);
  assert.equal(res.totals.remove, 2);
  assert.equal(listFiles(claudeDir).length, 0);
  assert.deepEqual(readState(fx.home).state.targets, {});
});

test("uninstall --target：只清理指定目标，其余目标的清单与文件保留", () => {
  const { fx } = setup({ targets: ["claude", "codex"] });
  const codexFile = join(fx.home, ".codex", "prompts", "commit.md");
  const res = uninstall({ home: fx.home, targets: ["claude"] });
  assert.equal(res.summaries.length, 1);
  assert.equal(res.summaries[0].target, "claude");
  assert.equal(listFiles(join(fx.home, ".claude")).length, 0);
  assert.ok(existsSync(codexFile));
  const targets = readState(fx.home).state.targets;
  assert.equal(Object.keys(targets).length, 1);
  assert.match(Object.keys(targets)[0], /^codex:/);
  assert.throws(() => uninstall({ home: fx.home, targets: ["nope"] }), /未知目标: nope/);
});

test("uninstall：记录的文件已被手动删除时报告 missing 并正常清空记录", () => {
  const { fx, claudeDir } = setup();
  rmSync(join(claudeDir, "office", "weekly.md"));
  const res = uninstall({ home: fx.home });
  assert.equal(res.totals.missing, 1);
  assert.equal(res.totals.remove, 2);
  assert.equal(res.totals.keep, 0);
  assert.deepEqual(readState(fx.home).state.targets, {});
});

test("uninstall：状态文件损坏时拒绝执行，文件保持原样", () => {
  const { fx, claudeDir } = setup();
  const stateFile = stateFilePath(fx.home);
  mkdirSync(join(fx.home, ".onecmd"), { recursive: true });
  writeFileSync(stateFile, "{ not json");
  const before = listFiles(claudeDir);
  assert.throws(() => uninstall({ home: fx.home }), /状态文件损坏/);
  assert.equal(readFileSync(stateFile, "utf8"), "{ not json");
  assert.equal(listFiles(claudeDir).length, before.length);
});

test("uninstall：清单中的越界路径不会被删除，记录会保留供检查", () => {
  const { fx, claudeDir } = setup();
  const stateFile = stateFilePath(fx.home);
  const state = JSON.parse(readFileSync(stateFile, "utf8"));
  const key = Object.keys(state.targets)[0];
  const victim = join(fx.home, ".claude", "escape.md");
  writeFileSync(victim, "不要删我\n");
  state.targets[key].files["../escape.md"] = { outputHash: sha256("不要删我\n"), source: "x" };
  writeFileSync(stateFile, JSON.stringify(state, null, 2));

  const res = uninstall({ home: fx.home });
  assert.equal(res.totals.unsafe, 1);
  assert.equal(res.totals.remove, 3);
  assert.equal(res.totals["force-remove"], 0);
  assert.equal(readFileSync(victim, "utf8"), "不要删我\n");
  assert.ok(readState(fx.home).state.targets[key], "含越界路径的记录应保留");
  assert.equal(existsSync(join(claudeDir, "git", "commit.md")), false);
});

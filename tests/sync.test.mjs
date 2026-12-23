import { test } from "node:test";
import assert from "node:assert/strict";
import {
  existsSync,
  readFileSync,
  writeFileSync,
  appendFileSync,
  mkdirSync,
  statSync
} from "node:fs";
import { join, resolve } from "node:path";
import { loadConfig } from "../src/config.mjs";
import { loadCommands } from "../src/commands.mjs";
import {
  sync,
  sha256,
  resolveGroups,
  resolveTargets,
  targetDir,
  stateFilePath
} from "../src/sync.mjs";
import { makeFixture } from "./helpers.mjs";

function setup() {
  const fx = makeFixture();
  const load = () => {
    const config = loadConfig(fx.root);
    return { config, commands: loadCommands(fx.root, config) };
  };
  const initial = load();
  // 每次 sync 都重新加载命令，模拟真实 CLI 每次运行读取最新源文件
  const run = (opts = {}) => {
    const { config, commands } = load();
    return sync({
      config,
      commands: opts.commands ?? commands,
      targets: opts.targets ?? resolveTargets(config, []),
      home: fx.home,
      cwd: fx.cwd,
      ...opts
    });
  };
  return { fx, config: initial.config, commands: initial.commands, run };
}

const claudeDir = (fx) => join(fx.home, ".claude", "commands");
const codexDir = (fx) => join(fx.home, ".codex", "prompts");
const geminiDir = (fx) => join(fx.home, ".gemini", "commands");

test("首次同步：创建各目标文件并记录 manifest", () => {
  const { fx, run } = setup();
  const result = run();
  assert.equal(result.summaries.length, 3);
  const byTarget = Object.fromEntries(result.summaries.map((s) => [s.target, s]));
  assert.deepEqual(byTarget.claude.counts, {
    create: 3,
    update: 0,
    unchanged: 0,
    overwrite: 0,
    conflict: 0
  });
  assert.deepEqual(byTarget.codex.counts, {
    create: 3,
    update: 0,
    unchanged: 0,
    overwrite: 0,
    conflict: 0
  });
  // weekly 声明只同步到 claude/codex
  assert.deepEqual(byTarget.gemini.counts, {
    create: 2,
    update: 0,
    unchanged: 0,
    overwrite: 0,
    conflict: 0
  });

  assert.ok(existsSync(join(claudeDir(fx), "git", "commit.md")));
  assert.ok(existsSync(join(claudeDir(fx), "office", "weekly.md")));
  assert.ok(existsSync(join(codexDir(fx), "commit.md")));
  assert.ok(existsSync(join(geminiDir(fx), "commit.toml")));
  assert.ok(!existsSync(join(geminiDir(fx), "weekly.toml")));

  const state = JSON.parse(readFileSync(stateFilePath(fx.home), "utf8"));
  const key = `claude:${claudeDir(fx)}`;
  assert.equal(state.targets[key].files["git/commit.md"].source, "git/commit");
  assert.equal(
    state.targets[key].files["git/commit.md"].outputHash,
    sha256(readFileSync(join(claudeDir(fx), "git", "commit.md"), "utf8"))
  );
  assert.equal(result.drift, true);
  assert.equal(result.readonly, false);
});

test("再次同步：全部未变，不重写文件", () => {
  const { fx, run } = setup();
  run();
  const file = join(claudeDir(fx), "git", "commit.md");
  const before = statSync(file).mtimeMs;
  const result = run();
  for (const s of result.summaries) {
    assert.equal(s.counts.create, 0);
    assert.equal(s.counts.update, 0);
    assert.equal(s.counts.conflict, 0);
    assert.equal(s.counts.unchanged, s.plan.length);
  }
  assert.equal(result.drift, false);
  assert.equal(statSync(file).mtimeMs, before);
});

test("本地修改：冲突跳过并保留本地内容与旧记录", () => {
  const { fx, run } = setup();
  run();
  const file = join(claudeDir(fx), "git", "commit.md");
  appendFileSync(file, "\n本地加的一行\n");
  const localContent = readFileSync(file, "utf8");

  const result = run();
  const claude = result.summaries.find((s) => s.target === "claude");
  assert.equal(claude.counts.conflict, 1);
  assert.equal(claude.counts.unchanged, 2);
  assert.equal(result.drift, true);
  assert.equal(readFileSync(file, "utf8"), localContent);
  // 其他目标不受影响
  assert.equal(result.summaries.find((s) => s.target === "codex").counts.unchanged, 3);

  // 旧记录仍在，把文件改回生成内容后能被识别为未变
  const state = JSON.parse(readFileSync(stateFilePath(fx.home), "utf8"));
  assert.ok(state.targets[`claude:${claudeDir(fx)}`].files["git/commit.md"]);
  writeFileSync(file, localContent.replace("\n本地加的一行\n", ""));
  const again = run({ targets: ["claude"] });
  assert.equal(again.summaries[0].counts.unchanged, 3);
});

test("--force：覆盖本地修改", () => {
  const { fx, run } = setup();
  run();
  const file = join(claudeDir(fx), "git", "commit.md");
  appendFileSync(file, "\n本地修改\n");
  const result = run({ targets: ["claude"], force: true });
  const claude = result.summaries[0];
  assert.equal(claude.counts.overwrite, 1);
  assert.equal(claude.counts.conflict, 0);
  assert.ok(!readFileSync(file, "utf8").includes("本地修改"));
  assert.equal(result.drift, true);
});

test("源命令变化：识别为更新并写入新内容", () => {
  const { fx, run } = setup();
  run();
  appendFileSync(join(fx.root, "commands", "git", "commit.md"), "\n- 新增约束：先确认分支\n");
  const result = run();
  const claude = result.summaries.find((s) => s.target === "claude");
  assert.equal(claude.counts.update, 1);
  assert.equal(claude.counts.unchanged, 2);
  assert.match(readFileSync(join(claudeDir(fx), "git", "commit.md"), "utf8"), /新增约束/);
  assert.equal(result.summaries.find((s) => s.target === "codex").counts.update, 1);
  assert.equal(result.summaries.find((s) => s.target === "gemini").counts.update, 1);
});

test("源命令与本地同时修改：冲突优先，不覆盖", () => {
  const { fx, run } = setup();
  run();
  const file = join(claudeDir(fx), "git", "commit.md");
  appendFileSync(file, "\n本地修改\n");
  appendFileSync(join(fx.root, "commands", "git", "commit.md"), "\n- 源也改了\n");
  const result = run({ targets: ["claude"] });
  assert.equal(result.summaries[0].counts.conflict, 1);
  assert.equal(result.summaries[0].counts.update, 0);
  assert.ok(!readFileSync(file, "utf8").includes("源也改了"));
});

test("--prune：清理不再选中的未修改文件，保留已修改文件", () => {
  const { fx, commands, run } = setup();
  run();
  const devOnly = commands.filter((c) => c.group === "dev");

  // 未修改的 office/weekly.md 被清理
  const r1 = run({ commands: devOnly, targets: ["claude"], prune: true });
  const s1 = r1.summaries[0];
  assert.equal(s1.pruned, 1);
  assert.equal(s1.kept, 0);
  assert.ok(!existsSync(join(claudeDir(fx), "office", "weekly.md")));
  assert.ok(existsSync(join(claudeDir(fx), "git", "commit.md")));
  const state1 = JSON.parse(readFileSync(stateFilePath(fx.home), "utf8"));
  assert.deepEqual(Object.keys(state1.targets[`claude:${claudeDir(fx)}`].files).sort(), [
    "code/review.md",
    "git/commit.md"
  ]);

  // 重新全量同步后，修改 office/weekly.md，再 prune 应保留并继续被记录
  run({ targets: ["claude"] });
  const weekly = join(claudeDir(fx), "office", "weekly.md");
  appendFileSync(weekly, "\n本地修改\n");
  const r2 = run({ commands: devOnly, targets: ["claude"], prune: true });
  assert.equal(r2.summaries[0].kept, 1);
  assert.equal(r2.summaries[0].pruned, 0);
  assert.ok(existsSync(weekly));
  const state2 = JSON.parse(readFileSync(stateFilePath(fx.home), "utf8"));
  assert.ok(state2.targets[`claude:${claudeDir(fx)}`].files["office/weekly.md"]);

  // 再次 prune 仍然提示保留，而不是静默遗忘
  const r3 = run({ commands: devOnly, targets: ["claude"], prune: true });
  assert.equal(r3.summaries[0].kept, 1);
  assert.equal(r3.summaries[0].pruned, 0);
});

test("不加 --prune 时不会删除不再选中的文件", () => {
  const { fx, commands, run } = setup();
  run();
  const devOnly = commands.filter((c) => c.group === "dev");
  const r = run({ commands: devOnly, targets: ["claude"] });
  assert.equal(r.summaries[0].pruned, 0);
  assert.ok(existsSync(join(claudeDir(fx), "office", "weekly.md")));
});

test("--check 与 --dry-run 不写入任何文件，且能检测差异", () => {
  const { fx, run } = setup();
  const dry = run({ dryRun: true });
  assert.equal(dry.readonly, true);
  assert.equal(dry.drift, true);
  assert.ok(!existsSync(join(fx.home, ".claude")));
  assert.ok(!existsSync(stateFilePath(fx.home)));

  run();
  const clean = run({ check: true });
  assert.equal(clean.drift, false);
  assert.equal(clean.readonly, true);

  // 源变化后 check 应检测到漂移，但不改文件
  appendFileSync(join(fx.root, "commands", "git", "commit.md"), "\n- 改动\n");
  const drifted = run({ check: true, targets: ["claude"] });
  assert.equal(drifted.drift, true);
  assert.equal(drifted.summaries[0].counts.update, 1);
  assert.ok(!readFileSync(join(claudeDir(fx), "git", "commit.md"), "utf8").includes("- 改动"));

  // dry-run + prune 只报告不删除
  const before = readFileSync(stateFilePath(fx.home), "utf8");
  const devOnly = loadCommands(fx.root, loadConfig(fx.root)).filter((c) => c.group === "dev");
  const dryPrune = run({ commands: devOnly, targets: ["claude"], prune: true, dryRun: true });
  assert.equal(dryPrune.summaries[0].pruned, 1);
  assert.ok(existsSync(join(claudeDir(fx), "office", "weekly.md")));
  assert.equal(readFileSync(stateFilePath(fx.home), "utf8"), before);
});

test("--check 时仅保留项不算漂移", () => {
  const { fx, commands, run } = setup();
  run();
  const weekly = join(claudeDir(fx), "office", "weekly.md");
  appendFileSync(weekly, "\n本地修改\n");
  const devOnly = commands.filter((c) => c.group === "dev");
  const r = run({ commands: devOnly, targets: ["claude"], prune: true, check: true });
  assert.equal(r.summaries[0].kept, 1);
  assert.equal(r.drift, false);
});

test("状态文件损坏时按空状态处理", () => {
  const { fx, run } = setup();
  mkdirSync(join(fx.home, ".onecmd"), { recursive: true });
  writeFileSync(stateFilePath(fx.home), "{ not json");
  const r = run({ targets: ["claude"] });
  assert.equal(r.summaries[0].counts.create, 3);
});

test("resolveGroups 处理 profile、群组交集与错误", () => {
  const { config } = setup();
  assert.deepEqual(resolveGroups(config), ["dev", "work"]);
  assert.deepEqual(resolveGroups(config, { profile: "work-laptop" }), ["dev"]);
  assert.deepEqual(resolveGroups(config, { profile: "everything" }), ["dev", "work"]);
  assert.deepEqual(resolveGroups(config, { group: ["work"] }), ["work"]);
  assert.deepEqual(resolveGroups(config, { profile: "work-laptop", group: ["dev"] }), ["dev"]);
  assert.throws(() => resolveGroups(config, { profile: "nope" }), /未知 profile/);
  assert.throws(() => resolveGroups(config, { group: ["nope"] }), /未知群组/);
  assert.throws(
    () => resolveGroups(config, { profile: "work-laptop", group: ["work"] }),
    /不在所选 profile/
  );
});

test("resolveTargets 处理默认值、all 与错误", () => {
  const { config } = setup();
  assert.deepEqual(resolveTargets(config, []), ["claude", "codex", "gemini"]);
  assert.deepEqual(resolveTargets(config, ["claude", "claude"]), ["claude"]);
  assert.deepEqual(resolveTargets(config, ["all"]), [
    "claude",
    "codex",
    "cursor",
    "copilot",
    "gemini"
  ]);
  assert.throws(() => resolveTargets(config, ["nope"]), /未知目标/);
  const empty = { sync: {} };
  assert.equal(resolveTargets(empty, []).length, 5);
});

test("targetDir 解析默认目录与 --dest 覆盖", () => {
  const home = join("/tmp", "fake-home");
  const cwd = join("/tmp", "fake-project");
  const out = join("/tmp", "out");
  assert.equal(targetDir("claude", { home, cwd }), resolve(join(home, ".claude", "commands")));
  assert.equal(targetDir("codex", { home, cwd }), resolve(join(home, ".codex", "prompts")));
  assert.equal(targetDir("gemini", { home, cwd }), resolve(join(home, ".gemini", "commands")));
  assert.equal(targetDir("cursor", { home, cwd }), resolve(join(cwd, ".cursor", "commands")));
  assert.equal(targetDir("copilot", { home, cwd }), resolve(join(cwd, ".github", "prompts")));
  assert.equal(targetDir("claude", { home, cwd, dest: { claude: out } }), resolve(out));
  assert.equal(stateFilePath(home), join(home, ".onecmd", "state.json"));
});

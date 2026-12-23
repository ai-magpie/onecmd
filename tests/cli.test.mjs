import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  appendFileSync,
  writeFileSync
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const BIN = fileURLToPath(new URL("../bin/onecmd.mjs", import.meta.url));
const PKG = JSON.parse(
  readFileSync(fileURLToPath(new URL("../package.json", import.meta.url)), "utf8")
);

function cli(args) {
  const res = spawnSync(process.execPath, [BIN, ...args], { encoding: "utf8" });
  return { code: res.status, out: res.stdout, err: res.stderr };
}

function tempEnv() {
  const root = mkdtempSync(join(tmpdir(), "onecmd-cli-"));
  return { home: join(root, "home"), cwd: join(root, "project"), root };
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

test("--help / --version", () => {
  const help = cli(["--help"]);
  assert.equal(help.code, 0);
  for (const word of [
    "sync",
    "list",
    "show",
    "lint",
    "--category",
    "--prune",
    "--force",
    "--check"
  ]) {
    assert.ok(help.out.includes(word), `help 缺少 ${word}`);
  }
  const version = cli(["--version"]);
  assert.equal(version.code, 0);
  assert.equal(version.out.trim(), PKG.version);
});

test("list 支持群组、小类与 JSON", () => {
  const res = cli(["list", "--group", "dev", "--category", "git", "--json"]);
  assert.equal(res.code, 0);
  const items = JSON.parse(res.out);
  assert.equal(items.length, 7);
  assert.ok(items.every((c) => c.group === "dev" && c.category === "git"));
  assert.ok(items.some((c) => c.name === "commit"));

  const text = cli(["list", "--category", "git"]);
  assert.equal(text.code, 0);
  assert.match(text.out, /dev 研发（7）/);
  assert.match(text.out, /共 7 条命令/);

  assert.match(cli(["list", "--group", "git"]).err, /未知群组: git/);
  assert.match(cli(["list", "--category", "nope"]).err, /未知小类: nope/);
});

test("show 输出各目标编译结果、源文件与纯文本渲染", () => {
  const codex = cli(["show", "commit", "--target", "codex"]);
  assert.equal(codex.code, 0);
  assert.match(codex.out, /^---\ndescription: ".*"\nargument-hint: "\[hint\]"\n---\n/);
  assert.match(codex.out, /\$ARGUMENTS/);
  assert.ok(!codex.out.includes("{{args}}"));

  const gemini = cli(["show", "commit", "--target", "gemini"]);
  assert.equal(gemini.code, 0);
  assert.match(gemini.out, /^description = ".*"\nprompt = """\n/);
  assert.match(gemini.out, /\{\{args\}\}/);

  const rendered = cli(["show", "commit", "--render", "强调并发修复"]);
  assert.equal(rendered.code, 0);
  assert.match(rendered.out, /强调并发修复/);
  assert.ok(!rendered.out.includes("{{args}}"));

  const source = cli(["show", "commit", "--source"]);
  assert.equal(source.code, 0);
  assert.match(source.out, /^---\nname: commit\n/);

  const missing = cli(["show", "nope"]);
  assert.equal(missing.code, 1);
  assert.match(missing.err, /未找到命令: nope/);
  assert.match(cli(["show"]).err, /用法：onecmd show/);
});

test("参数校验：未知选项、--dest 格式、缺少参数值", () => {
  assert.match(cli(["sync", "--nope"]).err, /未知选项: --nope/);
  assert.match(cli(["sync", "--dest", "claude"]).err, /target=dir/);
  assert.match(cli(["sync", "--dest", "nope=/tmp/x"]).err, /目标不存在: nope/);
  assert.match(cli(["sync", "--group"]).err, /需要一个值/);
  assert.match(cli(["nope"]).err, /未知子命令: nope/);
});

test("sync 端到端：创建、检查、冲突、覆盖、清理", () => {
  const { home, cwd } = tempEnv();
  const base = ["--home", home, "--cwd", cwd];

  const first = cli(["sync", ...base, "--target", "claude", "--category", "git"]);
  assert.equal(first.code, 0, first.err);
  assert.match(first.out, /创建 7 · 更新 0 · 未变 0/);
  const dir = join(home, ".claude", "commands", "git");
  assert.equal(readdirSync(dir).length, 7);
  assert.ok(existsSync(join(home, ".onecmd", "state.json")));
  // 项目级目标未指定时不会写入
  assert.ok(!existsSync(join(cwd, ".cursor")));
  assert.ok(!existsSync(join(home, ".codex")));

  const checkClean = cli(["sync", ...base, "--target", "claude", "--category", "git", "--check"]);
  assert.equal(checkClean.code, 0, checkClean.err);
  assert.match(checkClean.out, /所有目标均为最新/);

  // 本地修改 → 冲突，check 退出码 1
  appendFileSync(join(dir, "commit.md"), "\n本地修改\n");
  const checkDirty = cli(["sync", ...base, "--target", "claude", "--category", "git", "--check"]);
  assert.equal(checkDirty.code, 1);
  assert.match(checkDirty.out, /检测到差异/);

  const skipped = cli(["sync", ...base, "--target", "claude", "--category", "git"]);
  assert.equal(skipped.code, 0, skipped.err);
  assert.match(skipped.out, /! git\/commit\.md（本地已修改，已跳过；--force 可覆盖）/);
  assert.match(skipped.out, /冲突跳过 1/);
  assert.ok(readFileSync(join(dir, "commit.md"), "utf8").includes("本地修改"));

  const forced = cli(["sync", ...base, "--target", "claude", "--category", "git", "--force"]);
  assert.equal(forced.code, 0, forced.err);
  assert.match(forced.out, /覆盖 1/);
  assert.ok(!readFileSync(join(dir, "commit.md"), "utf8").includes("本地修改"));

  // 先全量同步 claude，再用 --prune 只保留 git 小类，其余未修改文件被清理
  const total = JSON.parse(cli(["list", "--json"]).out).length;
  const full = cli(["sync", ...base, "--target", "claude"]);
  assert.equal(full.code, 0, full.err);
  assert.match(full.out, new RegExp(`创建 ${total - 7} · 更新 0 · 未变 7`));
  const pruned = cli(["sync", ...base, "--target", "claude", "--category", "git", "--prune"]);
  assert.equal(pruned.code, 0, pruned.err);
  assert.match(pruned.out, new RegExp(`清理 ${total - 7}`));
  assert.equal(listFiles(join(home, ".claude", "commands")).length, 7);
});

test("sync --dry-run 不落盘，--dest 覆盖输出目录，--profile 过滤群组", () => {
  const { home, cwd, root } = tempEnv();
  const outDir = join(root, "out-claude");

  const dry = cli([
    "sync",
    "--home",
    home,
    "--cwd",
    cwd,
    "--target",
    "claude",
    "--group",
    "dev",
    "--dry-run"
  ]);
  assert.equal(dry.code, 0, dry.err);
  assert.match(dry.out, /dry-run/);
  assert.ok(!existsSync(join(home, ".claude")));
  assert.ok(!existsSync(join(home, ".onecmd")));

  const listed = JSON.parse(cli(["list", "--profile", "work-laptop", "--json"]).out);
  const synced = cli([
    "sync",
    "--home",
    home,
    "--cwd",
    cwd,
    "--target",
    "claude",
    "--profile",
    "work-laptop",
    "--dest",
    `claude=${outDir}`
  ]);
  assert.equal(synced.code, 0, synced.err);
  assert.equal(listFiles(outDir).length, listed.length);
  assert.ok(!existsSync(join(home, ".claude")));

  assert.equal(cli(["sync", "--home", home, "--profile", "nope"]).code, 1);
  assert.equal(
    cli(["sync", "--home", home, "--profile", "work-laptop", "--group", "invest"]).code,
    1
  );
  assert.match(
    cli(["sync", "--home", home, "--profile", "work-laptop", "--group", "invest"]).err,
    /不在所选 profile/
  );
});

test("sync --target all 同时写入项目级目录", () => {
  const { home, cwd } = tempEnv();
  const res = cli(["sync", "--home", home, "--cwd", cwd, "--target", "all", "--category", "git"]);
  assert.equal(res.code, 0, res.err);
  assert.equal(listFiles(join(home, ".claude", "commands")).length, 7);
  assert.equal(listFiles(join(home, ".codex", "prompts")).length, 7);
  assert.equal(listFiles(join(home, ".gemini", "commands")).length, 7);
  assert.equal(listFiles(join(cwd, ".cursor", "commands")).length, 7);
  assert.equal(listFiles(join(cwd, ".github", "prompts")).length, 7);
});

test("lint 子命令透传", () => {
  const res = cli(["lint", "--check-index"]);
  assert.equal(res.code, 0, res.err);
  assert.match(res.out, /共 \d+ 条命令，0 个问题/);
});

test("search 支持关键词、中文、多词与群组/小类筛选", () => {
  const res = cli(["search", "commit", "--json"]);
  assert.equal(res.code, 0, res.err);
  const items = JSON.parse(res.out);
  const names = items.map((c) => c.name);
  assert.ok(names.includes("commit"));
  assert.ok(names.includes("split-commits"));
  // 名称精确匹配排在只是包含关键词的命令前面
  assert.ok(names.indexOf("commit") < names.indexOf("split-commits"));
  const commit = items.find((c) => c.name === "commit");
  assert.equal(commit.group, "dev");
  assert.equal(commit.category, "git");
  assert.ok(commit.description.includes("提交"));

  const zh = cli(["search", "提交", "--group", "dev", "--category", "git", "--json"]);
  assert.equal(zh.code, 0, zh.err);
  const zhItems = JSON.parse(zh.out);
  assert.ok(zhItems.length > 0);
  assert.ok(zhItems.every((c) => c.group === "dev" && c.category === "git"));

  const work = cli(["search", "提交", "--group", "work", "--json"]);
  assert.equal(work.code, 0, work.err);
  assert.ok(JSON.parse(work.out).every((c) => c.group === "work"));

  const text = cli(["search", "commit"]);
  assert.match(text.out, /共 \d+ 条匹配「commit」的命令/);
  assert.match(text.out, /commit\s+dev\/git\s+/);
  assert.ok(!text.out.includes("split-commits  dev/git  生成并执行一次提交"));

  const none = cli(["search", "绝不可能存在的关键词zzz"]);
  assert.equal(none.code, 0);
  assert.match(none.out, /未找到匹配「绝不可能存在的关键词zzz」的命令/);
  assert.match(cli(["search"]).err, /用法：onecmd search/);
});

test("uninstall 端到端：dry-run、保留本地修改、清理清单", () => {
  const { home, cwd } = tempEnv();
  const synced = cli([
    "sync",
    "--home",
    home,
    "--cwd",
    cwd,
    "--target",
    "claude",
    "--category",
    "git"
  ]);
  assert.equal(synced.code, 0, synced.err);
  const dir = join(home, ".claude", "commands", "git");
  assert.equal(listFiles(join(home, ".claude", "commands")).length, 7);
  const keepFile = join(dir, "commit.md");
  appendFileSync(keepFile, "\n本地修改\n");

  const dry = cli(["uninstall", "--home", home, "--dry-run"]);
  assert.equal(dry.code, 0, dry.err);
  assert.match(dry.out, /onecmd uninstall · 目标 claude · dry-run/);
  assert.match(dry.out, /保留 1/);
  assert.match(dry.out, /未删除任何文件、未修改状态文件/);
  assert.ok(existsSync(keepFile));

  const real = cli(["uninstall", "--home", home]);
  assert.equal(real.code, 0, real.err);
  assert.match(real.out, /删除 6 · 保留 1/);
  assert.match(real.out, /已更新状态文件/);
  assert.ok(readFileSync(keepFile, "utf8").includes("本地修改"));
  assert.equal(listFiles(join(home, ".claude", "commands")).length, 1);
  assert.ok(!existsSync(join(dir, "review.md")));

  const again = cli(["uninstall", "--home", home]);
  assert.equal(again.code, 0, again.err);
  assert.match(again.out, /状态文件中没有同步记录/);
  assert.ok(existsSync(keepFile));

  const { home: freshHome } = tempEnv();
  const none = cli(["uninstall", "--home", freshHome]);
  assert.equal(none.code, 0, none.err);
  assert.match(none.out, /未找到同步记录/);
  assert.ok(!existsSync(join(freshHome, ".onecmd")));
});

test("doctor 端到端：干净环境通过，损坏状态失败", () => {
  const { home } = tempEnv();
  const ok = cli(["doctor", "--home", home]);
  assert.equal(ok.code, 0, ok.err);
  assert.match(ok.out, /命令库：288 条命令，0 个 lint 问题/);
  assert.match(ok.out, /尚未同步：没有状态文件/);

  const synced = cli(["sync", "--home", home, "--target", "claude", "--category", "git"]);
  assert.equal(synced.code, 0, synced.err);
  const after = cli(["doctor", "--home", home]);
  assert.equal(after.code, 0, after.err);
  assert.match(after.out, /受管 7 · 本地修改 0 · 缺失 0/);

  mkdirSync(join(home, ".onecmd"), { recursive: true });
  writeFileSync(join(home, ".onecmd", "state.json"), "{ broken");
  const bad = cli(["doctor", "--home", home]);
  assert.equal(bad.code, 1);
  assert.match(bad.out, /状态文件损坏/);
  assert.match(bad.out, /需要处理/);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { scaffoldCommandText } from "../src/scaffold.mjs";
import { lintCommandText } from "../src/lint.mjs";
import { loadConfig } from "../src/config.mjs";
import { loadCommands } from "../src/commands.mjs";
import { makeFixture } from "./helpers.mjs";

const BIN = fileURLToPath(new URL("../bin/onecmd.mjs", import.meta.url));

function cli(args, opts = {}) {
  const res = spawnSync(process.execPath, [BIN, ...args], { encoding: "utf8", ...opts });
  return { code: res.status, out: res.stdout, err: res.stderr };
}

test("scaffoldCommandText：生成合法骨架并注入小类护栏关键词", () => {
  const plain = scaffoldCommandText({
    name: "demo-cmd",
    title: "演示命令",
    description: "验证新命令骨架能通过全部 lint 规则",
    tags: ["demo"]
  });
  const r1 = lintCommandText(plain, { name: "demo-cmd" });
  assert.deepEqual(r1.errors, []);
  assert.match(plain, /^---\nname: demo-cmd\ntitle: "演示命令"\n/);
  assert.match(plain, /## Guardrails\n\n- 不编造数据，不假装成功。/);
  assert.equal(r1.data.tags[0], "demo");

  const guarded = scaffoldCommandText({
    name: "demo-cmd",
    title: "演示命令",
    description: "验证护栏关键词会被写入骨架",
    tags: ["demo"],
    guardrails: ["不构成投资建议", "必须保留的规定"]
  });
  const r2 = lintCommandText(guarded, {
    name: "demo-cmd",
    guardrails: ["不构成投资建议", "必须保留的规定"]
  });
  assert.deepEqual(r2.errors, []);
  assert.match(guarded, /- 不构成投资建议。\n- 必须保留的规定。/);
});

test("new：在指定命令库中创建骨架，并拒绝重复名、重复标题与非法输入", () => {
  const fx = makeFixture();
  const base = [
    "--root",
    fx.root,
    "--category",
    "git",
    "--description",
    "验证 new 子命令生成合规骨架"
  ];

  const created = cli(["new", "demo", ...base, "--title", "演示新命令"]);
  assert.equal(created.code, 0, created.err);
  assert.match(created.out, /已创建 commands\/git\/demo\.md/);
  const file = join(fx.root, "commands", "git", "demo.md");
  assert.ok(existsSync(file));
  const text = readFileSync(file, "utf8");
  assert.match(text, /^---\nname: demo\ntitle: "演示新命令"\n/);
  assert.match(text, /## Task[\s\S]*## Inputs[\s\S]*## Steps[\s\S]*## Output[\s\S]*## Guardrails/);
  assert.doesNotMatch(text, /{{/);
  // 新文件与夹具中已有命令一起通过 lint
  const config = loadConfig(fx.root);
  assert.equal(loadCommands(fx.root, config).length, 4);

  const dupName = cli(["new", "demo", ...base, "--title", "另一个标题"]);
  assert.equal(dupName.code, 1);
  assert.match(dupName.err, /命令名已存在: demo/);

  const dupTitle = cli(["new", "demo2", ...base, "--title", "生成并执行一次提交"]);
  assert.equal(dupTitle.code, 1);
  assert.match(dupTitle.err, /title 已被其他命令使用/);

  assert.match(cli(["new", "Bad", ...base, "--title", "x"]).err, /命令名不合法/);
  assert.match(
    cli([
      "new",
      "demo3",
      "--root",
      fx.root,
      "--category",
      "nope",
      "--title",
      "x",
      "--description",
      "y"
    ]).err,
    /未知小类: nope/
  );
  assert.match(
    cli(["new", "demo3", "--root", fx.root, "--category", "git", "--description", "y"]).err,
    /缺少 --title/
  );
  assert.match(
    cli(["new", "demo3", "--root", fx.root, "--category", "git", "--title", "x"]).err,
    /缺少 --description/
  );
  const tooLong = cli([
    "new",
    "demo4",
    "--root",
    fx.root,
    "--category",
    "git",
    "--title",
    "x",
    "--description",
    "长".repeat(81)
  ]);
  assert.equal(tooLong.code, 1);
  assert.match(tooLong.err, /description 超过 80/);
  assert.ok(!existsSync(join(fx.root, "commands", "git", "demo4.md")));
  assert.match(cli(["new"]).err, /用法：onecmd new/);
});

test("new：--dry-run 只输出内容不写文件，--tags 可自定义", () => {
  const fx = makeFixture();
  const res = cli([
    "new",
    "dry-demo",
    "--root",
    fx.root,
    "--category",
    "code",
    "--title",
    "干跑演示",
    "--description",
    "只打印不落盘的演示命令",
    "--tags",
    "demo, dry-run",
    "--dry-run"
  ]);
  assert.equal(res.code, 0, res.err);
  assert.match(res.out, /^---\nname: dry-demo\n/);
  assert.match(res.out, /tags: \[demo, dry-run\]/);
  assert.ok(!existsSync(join(fx.root, "commands", "code", "dry-demo.md")));
});

test("new：自动带上小类护栏关键词", () => {
  const fx = makeFixture();
  writeFileSync(
    join(fx.root, "onecmd.toml"),
    readFileSync(join(fx.root, "onecmd.toml"), "utf8") + 'git = ["测试专用护栏表述"]\n'
  );
  const res = cli([
    "new",
    "guarded",
    "--root",
    fx.root,
    "--category",
    "git",
    "--title",
    "带护栏的新命令",
    "--description",
    "验证新命令会带上小类要求的护栏关键词"
  ]);
  assert.equal(res.code, 0, res.err);
  const text = readFileSync(join(fx.root, "commands", "git", "guarded.md"), "utf8");
  assert.match(text, /- 测试专用护栏表述。/);
  const check = lintCommandText(text, { name: "guarded", guardrails: ["测试专用护栏表述"] });
  assert.deepEqual(check.errors, []);
});

test("--root：list / lint / sync 均可指向另一个命令库", () => {
  const fx = makeFixture();
  const listed = cli(["list", "--root", fx.root, "--json"]);
  assert.equal(listed.code, 0, listed.err);
  assert.equal(JSON.parse(listed.out).length, 3);

  const lint = cli(["lint", "--root", fx.root]);
  assert.equal(lint.code, 0, lint.err);
  assert.match(lint.out, /共 3 条命令，0 个问题/);

  const synced = cli([
    "sync",
    "--root",
    fx.root,
    "--home",
    fx.home,
    "--cwd",
    fx.cwd,
    "--target",
    "claude"
  ]);
  assert.equal(synced.code, 0, synced.err);
  assert.match(synced.out, /3 条命令/);
  assert.ok(existsSync(join(fx.home, ".claude", "commands", "git", "commit.md")));

  const missing = cli(["sync", "--root", join(fx.root, "nope")]);
  assert.equal(missing.code, 1);
  assert.match(missing.err, /未找到命令库/);
});

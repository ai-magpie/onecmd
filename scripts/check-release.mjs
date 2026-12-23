#!/usr/bin/env node
// 发布前检查：标签、package.json、package-lock.json、CHANGELOG 必须一致。
// 用法：
//   node scripts/check-release.mjs               使用 GITHUB_REF_NAME 或 git 当前精确标签
//   node scripts/check-release.mjs --tag v0.3.0  显式指定标签

import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

let tag = "";
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === "--tag") {
    tag = argv[++i] ?? "";
    if (!tag) fail("--tag 需要一个值，例如 v0.3.0");
  } else if (argv[i].startsWith("--tag=")) {
    tag = argv[i].slice("--tag=".length);
  } else {
    fail(`未知参数: ${argv[i]}`);
  }
}
if (!tag) tag = process.env.GITHUB_REF_NAME ?? "";
if (!tag) {
  const git = spawnSync("git", ["describe", "--tags", "--exact-match"], {
    cwd: ROOT,
    encoding: "utf8"
  });
  if (git.status === 0) tag = git.stdout.trim();
}
if (!tag) fail("当前提交没有精确匹配的 git 标签；请用 --tag vX.Y.Z 或设置 GITHUB_REF_NAME");
if (!/^v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(tag))
  fail(`标签格式不合法: ${tag}（应为 vX.Y.Z）`);

const version = tag.slice(1);
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
if (pkg.version !== version) fail(`标签 ${tag} 与 package.json 版本 ${pkg.version} 不一致`);

const lockPath = join(ROOT, "package-lock.json");
if (!existsSync(lockPath)) fail("缺少 package-lock.json");
const lock = JSON.parse(readFileSync(lockPath, "utf8"));
if (lock.version !== version) fail(`标签 ${tag} 与 package-lock.json 版本 ${lock.version} 不一致`);
if (lock.packages?.[""]?.version !== version)
  fail(`标签 ${tag} 与 package-lock.json packages[""].version 不一致`);

const changelogPath = join(ROOT, "CHANGELOG.md");
if (!existsSync(changelogPath)) fail("缺少 CHANGELOG.md");
const changelog = readFileSync(changelogPath, "utf8");
const escaped = version.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
if (!new RegExp(`^## \\[${escaped}\\]`, "m").test(changelog))
  fail(`CHANGELOG.md 缺少版本小节：## [${version}] - YYYY-MM-DD`);

console.log(`✓ 发布检查通过：${tag} · package.json / package-lock.json / CHANGELOG.md 一致`);

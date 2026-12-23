#!/usr/bin/env node
// 打包冒烟测试：npm pack 出来的 tarball 必须包含完整运行时文件，并且安装后 CLI 可用。
// 需要 npm（随 Node 提供）；会在系统临时目录里创建并清理自己的目录。

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const NPM = process.platform === "win32" ? "npm.cmd" : "npm";
const PKG = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));

function fail(message, detail = "") {
  console.error(`✗ ${message}${detail ? `\n${detail}` : ""}`);
  process.exit(1);
}

function run(cmd, args, options = {}) {
  const res = spawnSync(cmd, args, { encoding: "utf8", cwd: ROOT, ...options });
  if (res.error) fail(`无法执行 ${cmd} ${args.join(" ")}：${res.error.message}`);
  if (res.status !== 0) {
    fail(
      `${cmd} ${args.join(" ")} 失败（退出码 ${res.status}）`,
      `${res.stdout ?? ""}\n${res.stderr ?? ""}`.trim()
    );
  }
  return res;
}

function countCommands(dir) {
  let n = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) n += countCommands(join(dir, entry.name));
    else if (entry.name.endsWith(".md")) n++;
  }
  return n;
}

const work = mkdtempSync(join(tmpdir(), "onecmd-pack-"));
try {
  // 1. 打包
  const packed = run(NPM, ["pack", "--json", "--pack-destination", work]);
  let report;
  try {
    report = JSON.parse(packed.stdout);
  } catch {
    fail("无法解析 npm pack --json 的输出", packed.stdout);
  }
  const info = Array.isArray(report) ? report[0] : report;
  if (!info?.filename) fail("npm pack 没有返回 tarball 文件名", packed.stdout);
  const tarball = join(work, info.filename);
  if (!existsSync(tarball)) fail(`找不到打包产物：${tarball}`);

  const packedFiles = new Set((info.files ?? []).map((f) => f.path));
  const mustHave = [
    "package.json",
    "bin/onecmd.mjs",
    "src/commands.mjs",
    "src/compile.mjs",
    "src/config.mjs",
    "src/context.mjs",
    "src/frontmatter.mjs",
    "src/render.mjs",
    "src/sync.mjs",
    "src/toml.mjs",
    "src/lint.mjs",
    "src/scaffold.mjs",
    "src/doctor.mjs",
    "src/markdown.mjs",
    "scripts/lint.mjs",
    "scripts/site.mjs",
    "scripts/smoke-pack.mjs",
    "scripts/check-release.mjs",
    "schema/command.schema.json",
    "onecmd.toml",
    "README.md",
    "README.en.md",
    "CHANGELOG.md",
    "LICENSE",
    "docs/spec.md",
    "docs/catalog.md",
    "docs/examples.md",
    "examples/solo-dev.toml",
    "examples/product-team.toml"
  ];
  const missing = mustHave.filter((f) => !packedFiles.has(f));
  if (missing.length) fail(`tarball 缺少运行时或文档文件：${missing.join(", ")}`);

  const packedCommands = [...packedFiles].filter(
    (f) => f.startsWith("commands/") && f.endsWith(".md")
  ).length;
  const repoCommands = countCommands(join(ROOT, "commands"));
  if (packedCommands !== repoCommands)
    fail(`tarball 中命令数 ${packedCommands} 与仓库 ${repoCommands} 不一致`);

  for (const unwanted of ["tests/", ".github/", "node_modules/"]) {
    if ([...packedFiles].some((f) => f.startsWith(unwanted))) fail(`tarball 不应包含 ${unwanted}`);
  }

  // 2. 安装到临时前缀（零运行时依赖，不会联网拉依赖）
  const prefix = join(work, "prefix");
  run(
    NPM,
    ["install", "--prefix", prefix, "--ignore-scripts", "--no-audit", "--no-fund", tarball],
    {
      cwd: work
    }
  );
  const installedBin = join(prefix, "node_modules", ...PKG.name.split("/"), "bin", "onecmd.mjs");
  if (!existsSync(installedBin)) fail(`安装后找不到 CLI：${installedBin}`);

  const version = run(process.execPath, [installedBin, "--version"], { cwd: work }).stdout.trim();
  if (version !== PKG.version) fail(`安装后 --version 输出 ${version}，期望 ${PKG.version}`);

  const listed = run(process.execPath, [installedBin, "list", "--json"], { cwd: work }).stdout;
  let listJson;
  try {
    listJson = JSON.parse(listed);
  } catch {
    fail("安装后 onecmd list --json 输出不是合法 JSON", listed);
  }
  if (listJson.length !== repoCommands)
    fail(`安装后 list 返回 ${listJson.length} 条命令，期望 ${repoCommands}`);

  // 已安装包里的 docs/catalog.md 必须随包可校验，避免 lint --check-index 在安装版上误报
  const lint = run(process.execPath, [installedBin, "lint", "--check-index"], { cwd: work });
  if (!/0 个问题/.test(lint.stdout)) fail("安装后 lint --check-index 未报告 0 个问题");

  console.log(
    `✓ 打包冒烟测试通过：${info.filename}（${info.entryCount ?? packedFiles.size} 个文件，` +
      `${packedCommands} 条命令，安装后 CLI 可用）`
  );
} finally {
  rmSync(work, { recursive: true, force: true });
}

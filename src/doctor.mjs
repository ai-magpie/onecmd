// onecmd doctor：只读诊断运行环境、命令库、目录一致性与同步状态
// 返回结构化的检查项，由 CLI 负责渲染。

import { existsSync, readFileSync } from "node:fs";
import { isAbsolute, join, relative, resolve } from "node:path";
import { loadConfig } from "./config.mjs";
import { buildCatalog, collectLint } from "./lint.mjs";
import { readState, sha256 } from "./sync.mjs";

export const MIN_NODE_MAJOR = 22;

function summarizeErrors(errors, limit = 8) {
  const lines = errors.slice(0, limit);
  if (errors.length > limit) lines.push(`… 另有 ${errors.length - limit} 个问题，见 onecmd lint`);
  return lines;
}

/**
 * @param {{ root: string, home: string, cwd?: string, version: string }} opts
 */
export function collectDiagnostics({ root, home, version }) {
  const checks = [];
  const add = (level, title, details = []) => checks.push({ level, title, details });

  // 1. 运行环境
  const nodeMajor = Number(process.versions.node.split(".")[0]);
  if (nodeMajor < MIN_NODE_MAJOR) {
    add("fail", `Node ${process.version} 过低，onecmd 需要 Node >= ${MIN_NODE_MAJOR}`, [
      "请升级 Node 后重试"
    ]);
  } else {
    add("ok", `运行环境：Node ${process.version} · onecmd ${version}`);
  }

  // 2. 配置与命令库
  let config;
  try {
    if (!existsSync(join(root, "onecmd.toml"))) {
      add("fail", `未找到命令库：${root} 下没有 onecmd.toml`, [
        "请确认在仓库根目录运行，或用 --root <dir> 指定命令库"
      ]);
      return finish(checks);
    }
    config = loadConfig(root);
  } catch (error) {
    add("fail", `无法读取 onecmd.toml：${error.message}`);
    return finish(checks);
  }

  const categories = Object.keys(config.categoryToGroup);
  add(
    "ok",
    `配置：${Object.keys(config.groups).length} 个群组 · ${categories.length} 个小类 · ${Object.keys(config.profiles).length} 个 profile`
  );

  let lint;
  try {
    lint = collectLint(root, config);
  } catch (error) {
    add("fail", `无法检查命令库：${error.message}`);
    return finish(checks);
  }

  const commandErrors = lint.results.reduce((n, r) => n + r.errors.length, 0);
  if (lint.totalErrors > 0) {
    const details = [
      ...lint.errors,
      ...lint.results.flatMap((r) =>
        r.errors.map((e) => `commands/${r.category}/${r.name}.md: ${e}`)
      )
    ];
    add(
      "fail",
      `命令库：${lint.results.length} 条命令，${lint.totalErrors} 个 lint 问题（其中命令正文 ${commandErrors} 个）`,
      summarizeErrors(details)
    );
  } else {
    add("ok", `命令库：${lint.results.length} 条命令，0 个 lint 问题`);
  }

  if (lint.missingCategoryDirs.length > 0) {
    add("warn", `onecmd.toml 声明了但没有命令目录的小类：${lint.missingCategoryDirs.join(", ")}`, [
      "如果暂时不需要这些分类，可从 [groups] 中移除；或运行 onecmd new 创建第一条命令"
    ]);
  }

  // 3. 目录（catalog）一致性
  const catalogPath = join(root, "docs", "catalog.md");
  if (existsSync(catalogPath)) {
    const expected = buildCatalog(config, lint.results);
    if (readFileSync(catalogPath, "utf8") !== expected) {
      add("warn", "docs/catalog.md 与当前命令不一致", ["运行 npm run index 刷新目录"]);
    } else {
      add("ok", "docs/catalog.md 与命令一致");
    }
  } else {
    add("info", "未找到 docs/catalog.md，跳过目录一致性检查", [
      "在命令库仓库中运行 npm run index 可生成"
    ]);
  }

  // 4. 同步状态与受管文件
  const state = readState(home);
  if (!state.exists) {
    add("info", "尚未同步：没有状态文件", [
      "运行 onecmd sync --dry-run 预览，再运行 onecmd sync 落盘"
    ]);
  } else if (!state.valid) {
    add("fail", "状态文件损坏，onecmd sync 会按空状态处理", [
      state.file,
      `原因：${state.error}`,
      "建议：备份后删除该文件并重新 sync；已经生成的文件会先被判为冲突，确认后再用 --force"
    ]);
  } else {
    const entries = Object.entries(state.state.targets);
    if (entries.length === 0) {
      add("info", "状态文件中没有已同步的记录", [state.file]);
    }
    for (const [key, record] of entries) {
      const dir = resolve(record.dir ?? "");
      let managed = 0;
      let modified = 0;
      let missing = 0;
      let unsafe = 0;
      for (const [relPath, meta] of Object.entries(record.files ?? {})) {
        const destPath = resolve(dir, relPath);
        const rel = relative(dir, destPath);
        if (rel === "" || rel.startsWith("..") || isAbsolute(rel)) {
          unsafe++;
          continue;
        }
        if (!existsSync(destPath)) {
          missing++;
          continue;
        }
        const hash = sha256(readFileSync(destPath, "utf8"));
        if (hash === meta?.outputHash) managed++;
        else modified++;
      }
      const counts = [
        `受管 ${managed}`,
        `本地修改 ${modified}`,
        `缺失 ${missing}`,
        ...(unsafe ? [`清单异常 ${unsafe}`] : [])
      ].join(" · ");
      const level = unsafe > 0 ? "fail" : modified + missing > 0 ? "warn" : "ok";
      const details = [dir];
      if (modified > 0)
        details.push("本地修改的文件在 sync 时会被跳过，--force 可覆盖；uninstall 默认保留");
      if (missing > 0) details.push("缺失的文件重新运行 onecmd sync 会补回");
      if (unsafe > 0) details.push("清单中记录了指向目标目录之外的路径，请检查状态文件");
      add(level, `${key}（${counts}）`, details);
    }
  }

  return finish(checks);
}

function finish(checks) {
  return {
    checks,
    failures: checks.filter((c) => c.level === "fail").length,
    warnings: checks.filter((c) => c.level === "warn").length,
    passed: checks.filter((c) => c.level === "ok").length
  };
}

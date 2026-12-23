// sync 引擎：选择命令 → 编译 → 对比现状 → 写入 → 记录 manifest

import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmdirSync,
  rmSync,
  writeFileSync
} from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { TARGETS, compileCommand } from "./compile.mjs";

export function sha256(text) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

export function resolveGroups(config, { group = [], profile } = {}) {
  let groups;
  if (profile) {
    const picked = config.profiles[profile];
    if (!picked) {
      throw new Error(
        `未知 profile: ${profile}（可选：${Object.keys(config.profiles).join(", ")}）`
      );
    }
    groups = picked.includes("*") ? Object.keys(config.groups) : [...picked];
  } else {
    groups = Object.keys(config.groups);
  }
  if (group.length > 0) {
    for (const g of group) {
      if (!config.groups[g]) {
        throw new Error(`未知群组: ${g}（可选：${Object.keys(config.groups).join(", ")}）`);
      }
    }
    groups = groups.filter((g) => group.includes(g));
    if (groups.length === 0) throw new Error(`群组 ${group.join(", ")} 不在所选 profile 中`);
  }
  return groups;
}

export function resolveTargets(config, targetList = []) {
  const all = Object.keys(TARGETS);
  const defaults = config.sync.targets?.length ? config.sync.targets : all;
  let list;
  if (targetList.length === 0) list = defaults;
  else if (targetList.length === 1 && targetList[0] === "all") list = all;
  else list = targetList;
  for (const t of list) {
    if (!TARGETS[t]) throw new Error(`未知目标: ${t}（可选：${all.join(", ")} 或 all）`);
  }
  return [...new Set(list)];
}

export function targetDir(targetName, { home, cwd, dest = {} }) {
  const override = dest[targetName];
  if (override) return resolve(override);
  return resolve(TARGETS[targetName].dir({ home, cwd }));
}

export function stateFilePath(home) {
  return join(home, ".onecmd", "state.json");
}

/**
 * 读取状态文件，结构损坏时返回 valid=false、空状态，并且不抛异常。
 * sync 对损坏状态保持「按空状态处理」的宽容策略；doctor / uninstall 则据此明确报告。
 */
export function readState(home) {
  const file = stateFilePath(home);
  if (!existsSync(file)) {
    return { state: { version: 1, targets: {} }, exists: false, valid: true, file };
  }
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8"));
    if (
      !parsed ||
      typeof parsed !== "object" ||
      Array.isArray(parsed) ||
      (parsed.targets !== undefined &&
        (typeof parsed.targets !== "object" ||
          parsed.targets === null ||
          Array.isArray(parsed.targets)))
    )
      throw new Error("结构不是 { version, targets }");
    parsed.targets ??= {};
    return { state: parsed, exists: true, valid: true, file };
  } catch (error) {
    return {
      state: { version: 1, targets: {} },
      exists: true,
      valid: false,
      error: error.message,
      file
    };
  }
}

export function sync({
  config,
  commands,
  targets,
  home,
  cwd,
  dest = {},
  dryRun = false,
  check = false,
  prune = false,
  force = false
}) {
  const readonly = dryRun || check;
  const stateInfo = readState(home);
  const state = stateInfo.state;
  const summaries = [];

  for (const targetName of targets) {
    const dir = targetDir(targetName, { home, cwd, dest });
    const key = `${targetName}:${dir}`;
    const prevFiles = state.targets[key]?.files ?? {};
    const nextFiles = {};
    const plan = [];

    for (const cmd of commands) {
      const out = compileCommand(cmd, targetName);
      if (!out) continue;
      const source = `${cmd.category}/${cmd.name}`;
      const destPath = join(dir, out.relPath);
      const current = existsSync(destPath) ? readFileSync(destPath, "utf8") : null;
      let type;
      if (current === null) type = "create";
      else if (current === out.content) type = "unchanged";
      else if (prevFiles[out.relPath] && sha256(current) === prevFiles[out.relPath].outputHash)
        type = "update";
      else type = "conflict";

      plan.push({ type, relPath: out.relPath, destPath, content: out.content, source });
      nextFiles[out.relPath] = { outputHash: sha256(out.content), source };
    }

    // 清理上次生成、本次不再包含的文件（只删内容仍与上次生成一致的）
    const prunes = [];
    if (prune) {
      for (const [relPath, record] of Object.entries(prevFiles)) {
        if (nextFiles[relPath]) continue;
        const destPath = join(dir, relPath);
        if (!existsSync(destPath)) {
          prunes.push({ type: "prune-gone", relPath });
          continue;
        }
        const current = readFileSync(destPath, "utf8");
        if (sha256(current) === record.outputHash)
          prunes.push({ type: "prune", relPath, destPath });
        else prunes.push({ type: "prune-keep", relPath, destPath });
      }
    }

    if (!readonly) {
      for (const action of plan) {
        if (action.type === "create" || action.type === "update") {
          mkdirSync(dirname(action.destPath), { recursive: true });
          writeFileSync(action.destPath, action.content);
        } else if (action.type === "conflict" && force) {
          mkdirSync(dirname(action.destPath), { recursive: true });
          writeFileSync(action.destPath, action.content);
          action.type = "overwrite";
        }
      }
      for (const p of prunes) {
        if (p.type === "prune") rmSync(p.destPath, { force: true });
      }
    }

    // manifest：跳过的冲突与保留的清理项保留旧记录，
    // 用户把文件改回旧版本后仍可被识别，下次 --prune 也会继续提示
    if (!readonly) {
      const manifest = {};
      for (const action of plan) {
        if (action.type === "conflict") {
          if (prevFiles[action.relPath]) manifest[action.relPath] = prevFiles[action.relPath];
        } else {
          manifest[action.relPath] = nextFiles[action.relPath];
        }
      }
      for (const p of prunes) {
        if (p.type === "prune-keep" && prevFiles[p.relPath])
          manifest[p.relPath] = prevFiles[p.relPath];
      }
      state.targets[key] = { target: targetName, dir, files: manifest };
    }

    const counts = { create: 0, update: 0, unchanged: 0, overwrite: 0, conflict: 0 };
    for (const action of plan) counts[action.type]++;
    const pruned = prunes.filter((p) => p.type === "prune").length;
    const kept = prunes.filter((p) => p.type === "prune-keep").length;
    const drift = counts.create + counts.update + counts.overwrite + counts.conflict + pruned > 0;

    summaries.push({ target: targetName, dir, plan, prunes, counts, pruned, kept, drift });
  }

  if (!readonly) {
    mkdirSync(dirname(stateFilePath(home)), { recursive: true });
    writeFileSync(stateFilePath(home), JSON.stringify(state, null, 2) + "\n");
  }

  return {
    summaries,
    drift: summaries.some((s) => s.drift),
    readonly,
    dryRun,
    check,
    stateFile: stateFilePath(home),
    stateWarning:
      stateInfo.exists && !stateInfo.valid
        ? `状态文件无法解析，已按空状态处理（${stateInfo.error}）：${stateInfo.file}`
        : null
  };
}

function isInsideDir(dir, target) {
  const rel = relative(dir, target);
  return rel !== "" && !rel.startsWith("..") && !isAbsolute(rel);
}

// 删除文件后，自底向上删除空的子目录；目标目录本身（可能还有用户自己的命令）绝不动
// 删除文件后，自底向上删除空的子目录；目标目录本身（可能还有用户自己的命令）绝不动
function removeEmptyParents(rootDir, deletedFile) {
  let current = dirname(deletedFile);
  while (current !== rootDir && isInsideDir(rootDir, current)) {
    try {
      if (readdirSync(current).length > 0) break;
      rmdirSync(current);
    } catch {
      break;
    }
    current = dirname(current);
  }
}

/**
 * 卸载 onecmd 曾经生成的文件（依赖 ~/.onecmd/state.json 的清单）。
 *
 * - 只删除内容仍与上次生成一致的受管文件；被本地修改过的文件默认保留并提示。
 * - force=true 时连本地修改过的文件也一起删除。
 * - dryRun=true 只返回计划，不改文件与状态。
 * - 处理到的目标会从清单中移除（表示不再管理）；保留的本地修改文件由用户自行处置。
 */
export function uninstall({ home, targets = [], dryRun = false, force = false }) {
  const stateInfo = readState(home);
  if (stateInfo.exists && !stateInfo.valid) {
    throw new Error(
      `状态文件损坏，无法确定哪些文件由 onecmd 生成：${stateInfo.file}（${stateInfo.error}）。` +
        "请先备份并手动检查，或删除该文件后重新运行 onecmd sync。"
    );
  }

  for (const t of targets) {
    if (!TARGETS[t]) {
      throw new Error(`未知目标: ${t}（可选：${Object.keys(TARGETS).join(", ")}）`);
    }
  }

  const state = stateInfo.state;
  const entries = Object.entries(state.targets).filter(
    ([, record]) => targets.length === 0 || targets.includes(record.target)
  );

  const summaries = [];
  let stateChanged = false;
  for (const [key, record] of entries) {
    const dir = resolve(record.dir);
    const actions = [];
    const files = record.files && typeof record.files === "object" ? record.files : {};

    for (const [relPath, meta] of Object.entries(files)) {
      const destPath = resolve(dir, relPath);
      if (!isInsideDir(dir, destPath)) {
        actions.push({ type: "unsafe", relPath, destPath });
        continue;
      }
      if (!existsSync(destPath)) {
        actions.push({ type: "missing", relPath, destPath });
        continue;
      }
      const current = readFileSync(destPath);
      const expected = meta?.outputHash;
      const modified = !expected || sha256(current) !== expected;
      if (modified && !force) {
        actions.push({ type: "keep", relPath, destPath });
        continue;
      }
      actions.push({ type: modified ? "force-remove" : "remove", relPath, destPath });
    }

    if (!dryRun) {
      for (const action of actions) {
        if (action.type === "remove" || action.type === "force-remove") {
          rmSync(action.destPath, { force: true });
          removeEmptyParents(dir, action.destPath);
        }
      }
      // 清单里有越界路径时保留该记录，方便用户检查状态文件，不静默遗忘
      if (!actions.some((a) => a.type === "unsafe")) {
        delete state.targets[key];
        stateChanged = true;
      }
    }

    const counts = { remove: 0, "force-remove": 0, keep: 0, missing: 0, unsafe: 0 };
    for (const action of actions) counts[action.type]++;
    summaries.push({ target: record.target, dir, key, actions, counts });
  }

  let stateFileWritten = false;
  if (!dryRun && stateChanged) {
    mkdirSync(dirname(stateInfo.file), { recursive: true });
    writeFileSync(stateInfo.file, JSON.stringify(state, null, 2) + "\n");
    stateFileWritten = true;
  }

  const totals = { remove: 0, "force-remove": 0, keep: 0, missing: 0, unsafe: 0 };
  for (const s of summaries) for (const k of Object.keys(totals)) totals[k] += s.counts[k];

  return {
    summaries,
    totals,
    dryRun,
    force,
    stateFile: stateInfo.file,
    stateFileWritten,
    hadState: stateInfo.exists
  };
}

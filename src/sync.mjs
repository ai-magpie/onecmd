// sync 引擎：选择命令 → 编译 → 对比现状 → 写入 → 记录 manifest

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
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

function loadState(home) {
  const file = stateFilePath(home);
  if (!existsSync(file)) return { version: 1, targets: {} };
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8"));
    if (!parsed || typeof parsed !== "object") throw new Error("bad state");
    parsed.targets ??= {};
    return parsed;
  } catch {
    return { version: 1, targets: {} };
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
  const state = loadState(home);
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
    stateFile: stateFilePath(home)
  };
}

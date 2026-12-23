#!/usr/bin/env node
// onecmd CLI：sync / list / show / lint

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import os from "node:os";
import { loadConfig } from "../src/config.mjs";
import { loadCommands } from "../src/commands.mjs";
import { TARGETS, compileCommand } from "../src/compile.mjs";
import { renderPlain } from "../src/render.mjs";
import { resolveGroups, resolveTargets, sync } from "../src/sync.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const HELP = `onecmd — 个人命令库

用法:
  onecmd sync [选项]            编译并同步命令到各工具目录
  onecmd list [选项]            列出命令
  onecmd show <name> [选项]     查看命令（默认输出 Claude 编译结果）
  onecmd lint                   校验命令库
  onecmd --help | --version

sync 选项:
  --target <t1,t2|all>   目标，缺省取 onecmd.toml 的 sync.targets（claude, codex, gemini）
  --group <g1,g2>        只同步指定群组（可与 --profile 组合取交集）
  --category <c1,c2>     只同步指定小类，如 git,code
  --profile <name>       按 profile 选择群组（work-laptop / home / everything）
  --dest <target=dir>    覆盖某目标的输出目录，可重复
  --home <dir>           覆盖 home 目录（默认 ~），影响全局目标与状态文件
  --cwd <dir>            覆盖项目目录（默认当前目录），影响 cursor / copilot
  --dry-run              只显示计划，不写入任何文件
  --check                不写入；有任何变更、冲突或待清理项时退出码为 1
  --prune                清理上次同步生成、本次不再包含的命令文件
  --force                覆盖被本地修改过的文件

list 选项:
  --group <g1,g2>  --category <c1,c2>  --profile <name>  --json

show 选项:
  --target <name>   按指定目标编译后输出（claude / codex / cursor / copilot / gemini）
  --source          输出源文件
  --render [文本]   渲染成纯文本提示词，可直接粘贴到任意聊天窗口

目标与默认目录:
  claude   ~/.claude/commands/<小类>/<name>.md   （全局）
  codex    ~/.codex/prompts/<name>.md             （全局，扁平）
  cursor   .cursor/commands/<name>.md             （项目）
  copilot  .github/prompts/<name>.prompt.md       （项目）
  gemini   ~/.gemini/commands/<name>.toml         （全局，扁平）
`;

function parseArgs(argv) {
  const out = { _: [], target: [], group: [], category: [], dest: {}, flags: {}, options: {} };
  const valueFlags = new Set(["target", "group", "category", "profile", "dest", "home", "cwd"]);
  const boolFlags = new Set([
    "dry-run",
    "check",
    "prune",
    "force",
    "source",
    "help",
    "version",
    "json",
    "render"
  ]);
  for (let i = 0; i < argv.length; i++) {
    let token = argv[i];
    if (token === "-h") token = "--help";
    if (token === "-v") token = "--version";
    if (token === "--") {
      out._.push(...argv.slice(i + 1));
      break;
    }
    if (!token.startsWith("--")) {
      out._.push(token);
      continue;
    }
    const eq = token.indexOf("=");
    const name = eq === -1 ? token.slice(2) : token.slice(2, eq);
    let value = eq === -1 ? undefined : token.slice(eq + 1);
    if (valueFlags.has(name)) {
      if (value === undefined) value = argv[++i];
      if (value === undefined) throw new Error(`--${name} 需要一个值`);
      if (name === "target")
        out.target.push(
          ...value
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        );
      else if (name === "group")
        out.group.push(
          ...value
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        );
      else if (name === "category")
        out.category.push(
          ...value
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        );
      else if (name === "dest") {
        const idx = value.indexOf("=");
        if (idx === -1)
          throw new Error("--dest 需要写成 target=dir，例如 --dest claude=/tmp/commands");
        const t = value.slice(0, idx).trim();
        const d = value.slice(idx + 1).trim();
        if (!TARGETS[t])
          throw new Error(`--dest 的目标不存在: ${t}（可选：${Object.keys(TARGETS).join(", ")}）`);
        if (!d) throw new Error("--dest 的目录不能为空");
        out.dest[t] = d;
      } else out.options[name] = value;
    } else if (boolFlags.has(name)) {
      out.flags[name] = true;
    } else {
      throw new Error(`未知选项: --${name}`);
    }
  }
  return out;
}

function displayDir(dir, home) {
  if (dir === home) return "~";
  if (dir.startsWith(home + sep)) return "~" + dir.slice(home.length);
  return dir;
}

function buildContext(args) {
  const config = loadConfig(ROOT);
  const commands = loadCommands(ROOT, config);
  const home = resolve(args.options.home || os.homedir());
  const cwd = resolve(args.options.cwd || process.cwd());
  return { config, commands, home, cwd };
}

function selectCommands(config, commands, args, groups) {
  if (args.category.length) {
    for (const c of args.category) {
      if (!config.categoryToGroup[c]) {
        throw new Error(
          `未知小类: ${c}（可选：${Object.keys(config.categoryToGroup).join(", ")}）`
        );
      }
    }
  }
  return commands.filter(
    (c) =>
      groups.includes(c.group) && (args.category.length === 0 || args.category.includes(c.category))
  );
}

function runSync(args) {
  const { config, commands, home, cwd } = buildContext(args);
  const targets = resolveTargets(config, args.target);
  const groups = resolveGroups(config, { group: args.group, profile: args.options.profile });
  const selected = selectCommands(config, commands, args, groups);
  if (selected.length === 0)
    throw new Error("筛选后没有命令可同步，请检查 --group / --category / --profile");
  const dryRun = !!args.flags["dry-run"];
  const check = !!args.flags.check;
  const result = sync({
    config,
    commands: selected,
    targets,
    home,
    cwd,
    dest: args.dest,
    dryRun,
    check,
    prune: !!args.flags.prune,
    force: !!args.flags.force
  });

  console.log(
    `onecmd sync · 目标 ${targets.join(", ")} · 群组 ${groups.join(", ")} · ${selected.length} 条命令` +
      (dryRun ? " · dry-run" : check ? " · check" : "")
  );

  let totalCreate = 0;
  let totalUpdate = 0;
  let totalOverwrite = 0;
  let totalUnchanged = 0;
  let totalConflict = 0;
  let totalPruned = 0;

  for (const s of result.summaries) {
    console.log(`\n[${s.target}] → ${displayDir(s.dir, home)}`);
    for (const a of s.plan) {
      if (a.type === "create") console.log(`  + ${a.relPath}`);
      else if (a.type === "update") console.log(`  ~ ${a.relPath}`);
      else if (a.type === "overwrite") console.log(`  ~ ${a.relPath}（已覆盖本地修改）`);
      else if (a.type === "conflict")
        console.log(`  ! ${a.relPath}（本地已修改，已跳过；--force 可覆盖）`);
    }
    for (const p of s.prunes) {
      if (p.type === "prune") console.log(`  - ${p.relPath}（已清理）`);
      else if (p.type === "prune-keep") console.log(`  ! ${p.relPath}（本地已修改，保留未清理）`);
    }
    const { create, update, unchanged, overwrite, conflict } = s.counts;
    const parts = [
      `创建 ${create}`,
      `更新 ${update}`,
      ...(overwrite ? [`覆盖 ${overwrite}`] : []),
      `未变 ${unchanged}`,
      ...(conflict ? [`冲突 ${conflict}`] : []),
      ...(s.pruned ? [`清理 ${s.pruned}`] : []),
      ...(s.kept ? [`保留 ${s.kept}`] : [])
    ];
    console.log(`  ${parts.join(" · ")}`);
    totalCreate += create;
    totalUpdate += update;
    totalOverwrite += overwrite;
    totalUnchanged += unchanged;
    totalConflict += conflict;
    totalPruned += s.pruned;
  }

  console.log("");
  if (check) {
    if (result.drift) {
      console.log("✗ 检测到差异：运行 onecmd sync 进行同步");
      return 1;
    }
    console.log("✓ 所有目标均为最新");
    return 0;
  }
  if (dryRun) {
    console.log("（dry-run）以上为计划，未写入任何文件");
    return 0;
  }
  const changed = totalCreate + totalUpdate + totalOverwrite + totalPruned;
  console.log(
    `完成：创建 ${totalCreate} · 更新 ${totalUpdate}` +
      (totalOverwrite ? ` · 覆盖 ${totalOverwrite}` : "") +
      ` · 清理 ${totalPruned} · 未变 ${totalUnchanged}` +
      (totalConflict ? ` · 冲突跳过 ${totalConflict}` : "")
  );
  if (totalConflict) console.log("提示：被跳过的文件是本地修改过的内容，确认后可加 --force 覆盖。");
  return 0;
}

function runList(args) {
  const { config, commands } = buildContext(args);
  const groups = resolveGroups(config, { group: args.group, profile: args.options.profile });
  const selected = selectCommands(config, commands, args, groups);
  if (args.flags.json) {
    console.log(
      JSON.stringify(
        selected.map((c) => ({
          name: c.name,
          group: c.group,
          category: c.category,
          title: c.data.title,
          description: c.data.description,
          args: c.data.args ?? [],
          tags: c.data.tags ?? []
        })),
        null,
        2
      )
    );
    return 0;
  }
  for (const g of groups) {
    const inGroup = selected.filter((c) => c.group === g);
    console.log(`\n${g} ${config.groupTitles[g] ?? ""}（${inGroup.length}）`);
    for (const category of config.groups[g]) {
      const items = inGroup.filter((c) => c.category === category);
      if (!items.length) continue;
      console.log(`  ${category.padEnd(9)} ${items.map((c) => c.name).join("  ")}`);
    }
  }
  console.log(`\n共 ${selected.length} 条命令`);
  return 0;
}

function runShow(args) {
  const { commands } = buildContext(args);
  const name = args._[0];
  if (!name)
    throw new Error("用法：onecmd show <name> [--target <t> | --source | --render [文本]]");
  const cmd = commands.find((c) => c.name === name);
  if (!cmd) throw new Error(`未找到命令: ${name}（可用 onecmd list 查看全部）`);

  if (args.flags.source) {
    process.stdout.write(readFileSync(cmd.path, "utf8"));
    return 0;
  }
  if (args.flags.render) {
    const text = args._[1] ?? "";
    process.stdout.write(renderPlain(cmd, text));
    return 0;
  }
  const target = args.target[0] ?? "claude";
  if (!TARGETS[target])
    throw new Error(`未知目标: ${target}（可选：${Object.keys(TARGETS).join(", ")}）`);
  const out = compileCommand(cmd, target);
  if (!out) {
    throw new Error(`命令 ${name} 未声明同步到目标 ${target}（见其 targets 字段）`);
  }
  process.stdout.write(out.content);
  return 0;
}

function runLint(argv) {
  const res = spawnSync(process.execPath, [join(ROOT, "scripts", "lint.mjs"), ...argv], {
    stdio: "inherit"
  });
  return res.status ?? 1;
}

function main() {
  const argv = process.argv.slice(2);
  if (argv.length === 0 || argv[0] === "--help" || argv[0] === "-h" || argv[0] === "help") {
    console.log(HELP);
    return 0;
  }
  if (argv[0] === "--version" || argv[0] === "-v") {
    const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
    console.log(pkg.version);
    return 0;
  }
  const command = argv[0];
  if (command === "lint") return runLint(argv.slice(1));

  const args = parseArgs(argv.slice(1));
  if (args.flags.help) {
    console.log(HELP);
    return 0;
  }
  if (command === "sync") return runSync(args);
  if (command === "list") return runList(args);
  if (command === "show") return runShow(args);
  throw new Error(`未知子命令: ${command}（可用：sync / list / show / lint）`);
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(`✗ ${error.message}`);
  process.exitCode = 1;
}

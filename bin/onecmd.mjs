#!/usr/bin/env node
// onecmd CLI：sync / list / show / search / uninstall / doctor / new / lint

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import os from "node:os";
import { loadConfig } from "../src/config.mjs";
import { loadCommands } from "../src/commands.mjs";
import { TARGETS, compileCommand } from "../src/compile.mjs";
import { renderPlain } from "../src/render.mjs";
import { resolveGroups, resolveTargets, sync, uninstall } from "../src/sync.mjs";
import { lintCommandText, NAME_RE } from "../src/lint.mjs";
import { scaffoldCommandText } from "../src/scaffold.mjs";
import { collectDiagnostics } from "../src/doctor.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PKG = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));

const HELP = `onecmd — 个人命令库（v${PKG.version}）

用法:
  onecmd sync [选项]            编译并同步命令到各工具目录
  onecmd list [选项]            列出命令
  onecmd show <name> [选项]     查看命令（默认输出 Claude 编译结果）
  onecmd search <关键词...>     按名称、标题、描述、标签搜索命令
  onecmd uninstall [选项]       移除 onecmd 生成的文件（保留本地修改，除非 --force）
  onecmd doctor                 只读诊断环境、命令库与同步状态
  onecmd new <name> [选项]      在命令库中创建一条新命令骨架
  onecmd lint [--check-index]   校验命令库
  onecmd --help | --version

通用选项（用于选择命令库与数据目录）:
  --root <dir>           指定命令库根目录（含 onecmd.toml；默认本仓库或 ONECMD_ROOT）
  --home <dir>           覆盖 home 目录（默认 ~），影响全局目标与状态文件
  --cwd <dir>            覆盖项目目录（默认当前目录），影响 cursor / copilot

sync 选项:
  --target <t1,t2|all>   目标，缺省取 onecmd.toml 的 sync.targets（claude, codex, gemini）
  --group <g1,g2>        只同步指定群组（可与 --profile 组合取交集）
  --category <c1,c2>     只同步指定小类，如 git,code
  --profile <name>       按 profile 选择群组（work-laptop / home / everything）
  --dest <target=dir>    覆盖某目标的输出目录，可重复
  --dry-run              只显示计划，不写入任何文件
  --check                不写入；有任何变更、冲突或待清理项时退出码为 1
  --prune                清理上次同步生成、本次不再包含的命令文件
  --force                覆盖被本地修改过的文件

list / search 选项:
  --group <g1,g2>  --category <c1,c2>  --profile <name>  --json

show 选项:
  --target <name>   按指定目标编译后输出（claude / codex / cursor / copilot / gemini）
  --source          输出源文件
  --render [文本]   渲染成纯文本提示词，可直接粘贴到任意聊天窗口

uninstall 选项:
  --target <t1,t2>  只清理指定目标（缺省清理状态文件中全部目标）
  --dry-run         只显示计划，不删除文件、不改状态
  --force           连本地修改过的受管文件也删除

new 选项:
  --category <小类>  必填，命令所属小类（见 onecmd list）
  --title <标题>     必填，不超过 30 字符
  --description <描述> 必填，一句话说明，不超过 80 字符
  --tags <a,b>       可选，缺省为 [小类名]
  --dry-run          只把生成的 Markdown 打到标准输出，不写文件

lint 选项:
  --root <dir>  --index  --check-index

目标与默认目录:
  claude   ~/.claude/commands/<小类>/<name>.md   （全局）
  codex    ~/.codex/prompts/<name>.md             （全局，扁平）
  cursor   .cursor/commands/<name>.md             （项目）
  copilot  .github/prompts/<name>.prompt.md       （项目）
  gemini   ~/.gemini/commands/<name>.toml         （全局，扁平）
`;

function parseArgs(argv) {
  const out = { _: [], target: [], group: [], category: [], dest: {}, flags: {}, options: {} };
  const valueFlags = new Set([
    "target",
    "group",
    "category",
    "profile",
    "dest",
    "home",
    "cwd",
    "root",
    "title",
    "description",
    "tags"
  ]);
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
      if (name === "target" || name === "group" || name === "category")
        out[name].push(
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

function resolveRoot(args = { flags: {}, options: {} }) {
  return resolve(args.options?.root || process.env.ONECMD_ROOT || ROOT);
}

function contextPaths(args) {
  const root = resolveRoot(args);
  if (!existsSync(join(root, "onecmd.toml"))) {
    throw new Error(`未找到命令库：${root}（缺少 onecmd.toml，可用 --root <dir> 指定）`);
  }
  const home = resolve(args.options.home || os.homedir());
  const cwd = resolve(args.options.cwd || process.cwd());
  return { root, home, cwd };
}

function buildContext(args) {
  const { root, home, cwd } = contextPaths(args);
  const config = loadConfig(root);
  const commands = loadCommands(root, config);
  return { config, commands, home, cwd, root };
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

function commandJson(c) {
  return {
    name: c.name,
    group: c.group,
    category: c.category,
    title: c.data.title,
    description: c.data.description,
    args: c.data.args ?? [],
    tags: c.data.tags ?? []
  };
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
  if (result.stateWarning) console.error(`! ${result.stateWarning}`);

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
    console.log(JSON.stringify(selected.map(commandJson), null, 2));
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

function runSearch(args) {
  const { config, commands } = buildContext(args);
  const query = args._.join(" ").trim();
  if (!query)
    throw new Error(
      "用法：onecmd search <关键词...> [--group ...] [--category ...] [--profile ...] [--json]"
    );
  const groups = resolveGroups(config, { group: args.group, profile: args.options.profile });
  const selected = selectCommands(config, commands, args, groups);
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);

  const scored = [];
  for (const c of selected) {
    const name = String(c.name).toLowerCase();
    const title = String(c.data.title ?? "").toLowerCase();
    const description = String(c.data.description ?? "").toLowerCase();
    const tags = (c.data.tags ?? []).map((t) => String(t).toLowerCase());
    const haystack = [name, title, description, ...tags].join("\n");
    if (!terms.every((t) => haystack.includes(t))) continue;
    let score = 0;
    for (const t of terms) {
      if (name === t) score += 10;
      else if (name.includes(t)) score += 5;
      if (title.includes(t)) score += 3;
      if (description.includes(t)) score += 1;
      if (tags.includes(t)) score += 2;
    }
    scored.push({ c, score });
  }
  scored.sort((a, b) => b.score - a.score || a.c.name.localeCompare(b.c.name));

  if (args.flags.json) {
    console.log(
      JSON.stringify(
        scored.map(({ c }) => commandJson(c)),
        null,
        2
      )
    );
    return 0;
  }
  if (scored.length === 0) {
    console.log(`未找到匹配「${query}」的命令`);
    return 0;
  }
  console.log(`共 ${scored.length} 条匹配「${query}」的命令\n`);
  const nameWidth = Math.max(...scored.map(({ c }) => c.name.length));
  const categoryWidth = Math.max(...scored.map(({ c }) => `${c.group}/${c.category}`.length));
  for (const { c } of scored) {
    console.log(
      `  ${c.name.padEnd(nameWidth)}  ${`${c.group}/${c.category}`.padEnd(categoryWidth)}  ${c.data.title} — ${c.data.description}`
    );
  }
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

function runUninstall(args) {
  const home = resolve(args.options.home || os.homedir());
  const result = uninstall({
    home,
    targets: args.target,
    dryRun: !!args.flags["dry-run"],
    force: !!args.flags.force
  });

  if (!result.hadState) {
    console.log(`未找到同步记录：${result.stateFile}\n没有需要卸载的受管文件。`);
    return 0;
  }
  if (result.summaries.length === 0) {
    console.log(
      `状态文件中没有${args.target.length ? `目标 ${args.target.join(", ")} 的` : ""}同步记录。`
    );
    return 0;
  }

  console.log(
    `onecmd uninstall · 目标 ${result.summaries.map((s) => s.target).join(", ")}` +
      (result.dryRun ? " · dry-run" : "")
  );
  for (const s of result.summaries) {
    console.log(`\n[${s.target}] → ${displayDir(s.dir, home)}`);
    for (const a of s.actions) {
      if (a.type === "remove") console.log(`  - ${a.relPath}（已删除）`);
      else if (a.type === "force-remove") console.log(`  - ${a.relPath}（已删除，含本地修改）`);
      else if (a.type === "keep")
        console.log(`  ! ${a.relPath}（本地已修改，保留；确认后可用 --force）`);
      else if (a.type === "missing") console.log(`  · ${a.relPath}（已不存在）`);
      else if (a.type === "unsafe")
        console.log(`  ! ${a.relPath}（路径越界，已跳过；请检查状态文件）`);
    }
    const { remove, "force-remove": forced, keep, missing, unsafe } = s.counts;
    console.log(
      `  ${[
        `删除 ${remove}`,
        ...(forced ? [`强制删除 ${forced}`] : []),
        ...(keep ? [`保留 ${keep}`] : []),
        ...(missing ? [`已不存在 ${missing}`] : []),
        ...(unsafe ? [`异常 ${unsafe}`] : [])
      ].join(" · ")}`
    );
  }

  console.log("");
  if (result.dryRun) {
    console.log("（dry-run）以上为计划，未删除任何文件、未修改状态文件");
  } else {
    console.log(
      `完成：删除 ${result.totals.remove}` +
        (result.totals["force-remove"] ? ` + 强制删除 ${result.totals["force-remove"]}` : "") +
        ` · 保留 ${result.totals.keep} · 已不存在 ${result.totals.missing}` +
        (result.stateFileWritten ? `\n已更新状态文件：${result.stateFile}` : "")
    );
  }
  if (result.totals.keep > 0)
    console.log(
      "提示：保留的是被本地修改过的文件，不再受 onecmd 管理；确认不需要后可手动删除或加 --force。"
    );
  if (result.totals.unsafe > 0) console.log("提示：状态文件中有越界路径，已跳过；请检查该文件。");
  return result.totals.unsafe > 0 ? 1 : 0;
}

function runDoctor(args) {
  const { root, home } = contextPaths(args);
  const report = collectDiagnostics({ root, home, version: PKG.version });
  console.log(`onecmd doctor · ${root}`);
  const icon = { ok: "✓", warn: "!", info: "·", fail: "✗" };
  for (const c of report.checks) {
    console.log(`${icon[c.level]} ${c.title}`);
    for (const d of c.details) console.log(`    ${d}`);
  }
  console.log(
    `\n${report.failures ? "✗" : "✓"} ${report.passed} 项正常 · ${report.warnings} 项提示 · ${report.failures} 项需要处理`
  );
  return report.failures > 0 ? 1 : 0;
}

function runNew(args) {
  const name = args._[0];
  if (!name)
    throw new Error(
      "用法：onecmd new <name> --category <小类> --title <标题> --description <描述> [--tags a,b] [--dry-run]"
    );
  const { config, commands, root } = buildContext(args);
  if (!NAME_RE.test(name))
    throw new Error(`命令名不合法: ${name}（小写字母开头，只含小写字母、数字与连字符）`);
  const category = args.options.category || args.category[0];
  if (!category) throw new Error("缺少 --category（命令所属小类，见 onecmd list）");
  if (!config.categoryToGroup[category])
    throw new Error(
      `未知小类: ${category}（可选：${Object.keys(config.categoryToGroup).join(", ")}）`
    );
  const title = args.options.title;
  const description = args.options.description;
  if (!title) throw new Error("缺少 --title");
  if (!description) throw new Error("缺少 --description");
  const tags = args.options.tags
    ? String(args.options.tags)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [category];

  if (root.split(sep).includes("node_modules")) {
    throw new Error(
      "当前命令库位于 node_modules 中（npm 安装的包副本）。请先 fork/clone 仓库，或用 --root <dir> 指向你自己的命令库后再运行 new。"
    );
  }
  if (commands.some((c) => c.name === name)) throw new Error(`命令名已存在: ${name}`);

  const guardrails = config.guardrailsByCategory[category] ?? [];
  const text = scaffoldCommandText({ name, title, description, tags, guardrails });
  const checked = lintCommandText(text, { name, guardrails });
  if (checked.errors.length) {
    throw new Error(`生成的命令骨架未通过校验：\n  - ${checked.errors.join("\n  - ")}`);
  }
  if (commands.some((c) => c.data.title === checked.data.title)) {
    throw new Error(`title 已被其他命令使用: ${title}`);
  }

  const rel = `commands/${category}/${name}.md`;
  if (existsSync(join(root, rel))) throw new Error(`文件已存在: ${rel}`);
  if (args.flags["dry-run"]) {
    process.stdout.write(text);
    return 0;
  }
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), text);
  console.log(`✓ 已创建 ${rel}`);
  console.log("下一步：");
  console.log("  1. 补全正文里的「待补充」段落，写清输入、步骤与输出形状");
  console.log("  2. npm run index   # 刷新 docs/catalog.md");
  console.log("  3. npm run check   # lint + 格式 + 测试");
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
    console.log(PKG.version);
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
  if (command === "search") return runSearch(args);
  if (command === "uninstall") return runUninstall(args);
  if (command === "doctor") return runDoctor(args);
  if (command === "new") return runNew(args);
  throw new Error(
    `未知子命令: ${command}（可用：sync / list / show / search / uninstall / doctor / new / lint）`
  );
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(`✗ ${error.message}`);
  process.exitCode = 1;
}

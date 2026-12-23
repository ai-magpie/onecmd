#!/usr/bin/env node
// onecmd 命令库校验与目录生成（零依赖，Node >= 20）
// 用法：
//   node scripts/lint.mjs               校验全部命令
//   node scripts/lint.mjs --index       校验并重新生成 docs/catalog.md
//   node scripts/lint.mjs --check-index 校验并确认 docs/catalog.md 是否为最新

import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { parseFrontmatter } from "../src/frontmatter.mjs";
import { loadConfig } from "../src/config.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const COMMANDS_DIR = join(ROOT, "commands");
const CATALOG_PATH = join(ROOT, "docs", "catalog.md");

const SECTIONS = ["Task", "Inputs", "Steps", "Output", "Guardrails"];
const MAX_BODY_LINES = 80;
const MAX_DESC = 80;
const MAX_TITLE = 30;
const MAX_ARGS = 3;
const NAME_RE = /^[a-z][a-z0-9-]*$/;
const READONLY_CONTEXT_RE =
  /^(git (status|diff|log|branch|tag|reflog|show|rev-parse|ls-files|blame)\b|df\b|du\b|ls\b|pwd\b)/;
const FORBIDDEN_PATTERNS = [
  { re: /\brm\s+-[a-z]*r[a-z]*f\b|\brm\s+-[a-z]*f[a-z]*r\b/i, label: "递归强制删除命令" },
  { re: /\bdel\s+\/[sq]\b/i, label: "Windows 递归删除命令" },
  { re: /\bDROP\s+(TABLE|DATABASE)\b/i, label: "DROP 语句" },
  { re: /push\s+(--force|-f)\b/i, label: "force push" },
  { re: /--no-verify\b/, label: "跳过 hooks" }
];

function lintCommand(file, category, guardrailsByCategory) {
  const errors = [];
  const name = basename(file, ".md");
  const text = readFileSync(file, "utf8");
  let data, body;
  try {
    ({ data, body } = parseFrontmatter(text));
  } catch (e) {
    return { name, category, data: {}, body: "", errors: [e.message] };
  }

  const allowedKeys = new Set([
    "name",
    "title",
    "description",
    "args",
    "tags",
    "context",
    "targets"
  ]);
  for (const k of Object.keys(data)) if (!allowedKeys.has(k)) errors.push(`未知字段: ${k}`);

  if (data.name !== name) errors.push(`name 与文件名不一致: ${data.name} != ${name}`);
  if (!NAME_RE.test(name)) errors.push(`文件名需为小写字母数字连字符: ${name}`);
  if (!data.title) errors.push("缺少 title");
  else if ([...String(data.title)].length > MAX_TITLE) errors.push(`title 超过 ${MAX_TITLE} 字符`);
  if (!data.description) errors.push("缺少 description");
  else if ([...String(data.description)].length > MAX_DESC)
    errors.push(
      `description 超过 ${MAX_DESC} 字符（当前 ${[...String(data.description)].length}）`
    );
  if (!Array.isArray(data.tags) || data.tags.length === 0) errors.push("tags 不能为空");
  else {
    if (new Set(data.tags).size !== data.tags.length) errors.push("tags 存在重复项");
    for (const t of data.tags) if (!NAME_RE.test(String(t))) errors.push(`tag 格式不合法: ${t}`);
  }

  // 模板变量：只能使用 {{args}}、{{input}}、{{1}}..{{n}}，且声明的参数必须被正文用到
  const argCount = Array.isArray(data.args) ? data.args.length : 0;
  let usedTemplate = false;
  const tplRe = /\{\{\s*([^{}]*?)\s*\}\}/g;
  let tplMatch;
  while ((tplMatch = tplRe.exec(body))) {
    const token = tplMatch[1];
    if (token === "args" || token === "input") {
      usedTemplate = true;
      continue;
    }
    if (/^\d+$/.test(token)) {
      usedTemplate = true;
      const n = Number(token);
      if (n < 1 || n > argCount) errors.push(`正文使用了 {{${n}}}，但只声明了 ${argCount} 个参数`);
      continue;
    }
    errors.push(`未知模板变量: {{${token}}}`);
  }
  if (/\{\{/.test(body.replace(tplRe, ""))) errors.push("正文存在未闭合的 {{ 占位符");
  if (argCount > 0 && !usedTemplate) errors.push("声明了 args 但正文未使用任何 {{args}} / {{n}}");
  if (argCount === 0 && usedTemplate) errors.push("正文使用了参数占位符但未声明 args");

  if (data.args !== undefined) {
    if (!Array.isArray(data.args)) errors.push("args 必须是列表");
    else {
      if (data.args.length > MAX_ARGS) errors.push(`args 超过 ${MAX_ARGS} 个`);
      for (const a of data.args) {
        if (typeof a !== "object" || a === null) {
          errors.push("args 项必须是映射");
          continue;
        }
        if (!NAME_RE.test(a.name ?? "")) errors.push(`arg 名称不合法: ${a.name}`);
        if (typeof a.required !== "boolean") errors.push(`arg ${a.name} 缺少 required 布尔值`);
        if (!a.description) errors.push(`arg ${a.name} 缺少 description`);
      }
    }
  }

  if (data.context !== undefined) {
    if (!Array.isArray(data.context)) errors.push("context 必须是列表");
    else
      for (const c of data.context) {
        if (!READONLY_CONTEXT_RE.test(c)) errors.push(`context 只允许只读命令: ${c}`);
      }
  }

  if (data.targets !== undefined) {
    const allowedTargets = ["claude", "codex", "cursor", "copilot", "gemini"];
    if (!Array.isArray(data.targets) || data.targets.some((t) => !allowedTargets.includes(t))) {
      errors.push(`targets 只允许: ${allowedTargets.join(", ")}`);
    }
  }

  // 正文结构
  const lines = body.replace(/^\n+/, "").replace(/\s+$/, "").split("\n");
  if (lines.length > MAX_BODY_LINES)
    errors.push(`正文 ${lines.length} 行，超过 ${MAX_BODY_LINES} 行上限`);
  if (/^#\s+/m.test(body)) errors.push("正文不应包含一级标题");
  const headings = lines.filter((l) => /^##\s+/.test(l)).map((l) => l.replace(/^##\s+/, "").trim());
  if (headings.join(",") !== SECTIONS.join(",")) {
    errors.push(
      `正文标题必须依次为 ${SECTIONS.join(" / ")}，当前为 ${headings.join(" / ") || "无"}`
    );
  }
  for (const sec of SECTIONS) {
    const idx = lines.findIndex((l) => l.trim() === `## ${sec}`);
    if (idx !== -1) {
      const next = lines.findIndex((l, i) => i > idx && /^##\s+/.test(l));
      const content = lines
        .slice(idx + 1, next === -1 ? lines.length : next)
        .join("")
        .trim();
      if (!content) errors.push(`章节 ${sec} 内容为空`);
    }
  }

  // 护栏（群组级或小类级）
  const guardStart = lines.findIndex((l) => l.trim() === "## Guardrails");
  const guard = guardStart === -1 ? "" : lines.slice(guardStart).join("\n");
  for (const kw of guardrailsByCategory[category] ?? []) {
    if (!guard.includes(kw)) errors.push(`Guardrails 缺少必需表述: "${kw}"`);
  }

  // 危险模式
  for (const { re, label } of FORBIDDEN_PATTERNS) {
    if (re.test(body)) errors.push(`正文包含禁止内容: ${label}`);
  }

  return { name, category, data, body, errors };
}

function buildCatalog(cfg, results) {
  const lines = [];
  const groupOrder = Object.keys(cfg.groups);
  const categoryCount = Object.values(cfg.groups).flat().length;
  const total = results.length;
  lines.push(`# onecmd 命令目录（${total} 条）`);
  lines.push("");
  lines.push("> 由 `node scripts/lint.mjs --index` 从 `commands/` 自动生成，请勿手改。");
  lines.push("");
  lines.push(`**${groupOrder.length} 个群组 · ${categoryCount} 个小类 · ${total} 条命令**`);
  lines.push("");
  lines.push("| 群组 | 小类 | 命令数 |");
  lines.push("|---|---|---|");
  for (const g of groupOrder) {
    const cats = cfg.groups[g];
    const n = results.filter((r) => cats.includes(r.category)).length;
    lines.push(
      `| \`${g}\` ${cfg.groupTitles[g] ?? ""} | ${cats.map((c) => "`" + c + "`").join(" · ")} | ${n} |`
    );
  }
  lines.push(`| **合计** | **${categoryCount} 个小类** | **${total}** |`);
  lines.push("");
  for (const g of groupOrder) {
    lines.push(`## ${g} ${cfg.groupTitles[g] ?? ""}`);
    lines.push("");
    for (const c of cfg.groups[g]) {
      const items = results
        .filter((r) => r.category === c)
        .sort((a, b) => a.name.localeCompare(b.name));
      lines.push(`### ${c}（${items.length}）`);
      lines.push("");
      lines.push("| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |");
      lines.push("|---|---|---|---|---|");
      for (const it of items) {
        const args =
          Array.isArray(it.data.args) && it.data.args.length
            ? it.data.args.map((a) => `\`${a.name}${a.required ? "" : "?"}\``).join(" ")
            : "—";
        const tags = (it.data.tags ?? []).map((t) => "`" + t + "`").join(" ");
        lines.push(
          `| \`${it.name}\` | ${it.data.title} | ${it.data.description} | ${args} | ${tags} |`
        );
      }
      lines.push("");
    }
  }
  return lines.join("\n");
}

// ---------- 主流程 ----------

const args = new Set(process.argv.slice(2));
const cfg = loadConfig(ROOT);

const dirs = readdirSync(COMMANDS_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();
const results = [];
let failed = false;

for (const dir of dirs) {
  if (!cfg.categoryToGroup[dir]) {
    console.error(`✗ 未知小类目录: commands/${dir}（未在 onecmd.toml 的 groups 中声明）`);
    failed = true;
    continue;
  }
  const files = readdirSync(join(COMMANDS_DIR, dir))
    .filter((f) => f.endsWith(".md"))
    .sort();
  for (const f of files) {
    results.push(lintCommand(join(COMMANDS_DIR, dir, f), dir, cfg.guardrailsByCategory));
  }
}

// 全局唯一性
const seen = new Map();
const seenTitles = new Map();
for (const r of results) {
  if (seen.has(r.name)) {
    seen.get(r.name).errors.push(`命令名重复: 与 commands/${r.category}/${r.name}.md 冲突`);
    r.errors.push(
      `命令名重复: 与 commands/${seen.get(r.name).category}/${seen.get(r.name).name}.md 冲突`
    );
  } else seen.set(r.name, r);
  const title = r.data.title;
  if (title) {
    if (seenTitles.has(title))
      r.errors.push(`title 与 commands/${seenTitles.get(title)} 重复: ${title}`);
    else seenTitles.set(title, `${r.category}/${r.name}.md`);
  }
}

// 护栏键必须对应已有群组或小类
for (const key of Object.keys(cfg.guardrails)) {
  if (!cfg.groups[key] && !cfg.categoryToGroup[key]) {
    console.error(`✗ onecmd.toml [guardrails] 的键 "${key}" 既不是群组也不是小类`);
    failed = true;
  }
}

const totalErrors = results.reduce((n, r) => n + r.errors.length, 0);
for (const g of Object.keys(cfg.groups)) {
  const cats = cfg.groups[g];
  const rows = cats.map((c) => {
    const items = results.filter((r) => r.category === c);
    const bad = items.filter((r) => r.errors.length).length;
    return `${c} ${items.length}${bad ? `(${bad} 错)` : ""}`;
  });
  console.log(`${g.padEnd(9)} ${rows.join(" · ")}`);
}
console.log(`\n共 ${results.length} 条命令，${totalErrors} 个问题`);
for (const r of results)
  for (const e of r.errors) console.error(`✗ commands/${r.category}/${r.name}.md: ${e}`);

// 目录生成 / 校验
const catalog = buildCatalog(cfg, results);
if (args.has("--index")) {
  writeFileSync(CATALOG_PATH, catalog);
  console.log("已生成 docs/catalog.md");
} else if (args.has("--check-index")) {
  const current = existsSync(CATALOG_PATH) ? readFileSync(CATALOG_PATH, "utf8") : "";
  if (current !== catalog) {
    console.error("✗ docs/catalog.md 不是最新，请运行 node scripts/lint.mjs --index");
    failed = true;
  } else {
    console.log("✓ docs/catalog.md 与命令一致");
  }
}

if (totalErrors > 0) failed = true;
process.exit(failed ? 1 : 0);

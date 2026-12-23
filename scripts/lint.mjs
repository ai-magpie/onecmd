#!/usr/bin/env node
// onecmd 命令库校验与目录生成（零依赖，Node >= 20）
// 用法：
//   node scripts/lint.mjs           校验全部命令
//   node scripts/lint.mjs --index   校验并重新生成 docs/catalog.md
//   node scripts/lint.mjs --check-index  校验并检查 docs/catalog.md 是否为最新

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const COMMANDS_DIR = join(ROOT, 'commands');
const CATALOG_PATH = join(ROOT, 'docs', 'catalog.md');

const SECTIONS = ['Task', 'Inputs', 'Steps', 'Output', 'Guardrails'];
const MAX_BODY_LINES = 80;
const MAX_DESC = 80;
const MAX_TITLE = 30;
const MAX_ARGS = 3;
const NAME_RE = /^[a-z][a-z0-9-]*$/;
const READONLY_CONTEXT_RE = /^(git (status|diff|log|branch|tag|reflog|show|rev-parse|ls-files|blame)\b|df\b|du\b|ls\b|pwd\b)/;
const FORBIDDEN_PATTERNS = [
  { re: /\brm\s+-[a-z]*r[a-z]*f\b|\brm\s+-[a-z]*f[a-z]*r\b/i, label: '递归强制删除命令' },
  { re: /\bdel\s+\/[sq]\b/i, label: 'Windows 递归删除命令' },
  { re: /\bDROP\s+(TABLE|DATABASE)\b/i, label: 'DROP 语句' },
  { re: /push\s+(--force|-f)\b/i, label: 'force push' },
  { re: /--no-verify\b/, label: '跳过 hooks' },
];

// ---------- 极简配置解析（只覆盖 onecmd.toml 用到的结构） ----------

function parseToml(text) {
  const out = {};
  let section = null;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const sec = line.match(/^\[([\w-]+)\]$/);
    if (sec) { section = sec[1]; out[section] ??= {}; continue; }
    const kv = line.match(/^([\w-]+)\s*=\s*(.+)$/);
    if (!kv || !section) continue;
    const [, key, rawVal] = kv;
    let val = rawVal.trim();
    if (val.startsWith('[') && val.endsWith(']')) {
      val = val.slice(1, -1).split(',').map(s => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    } else {
      val = val.replace(/^["']|["']$/g, '');
    }
    out[section][key] = val;
  }
  return out;
}

// ---------- 极简 frontmatter 解析 ----------

function parseScalar(v) {
  v = v.trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) return v.slice(1, -1);
  if (v === 'true') return true;
  if (v === 'false') return false;
  return v;
}

function parseFrontmatter(text) {
  if (!text.startsWith('---\n')) throw new Error('缺少开头的 --- frontmatter');
  const end = text.indexOf('\n---\n', 4);
  if (end === -1) throw new Error('frontmatter 没有闭合的 ---');
  const fmLines = text.slice(4, end).split('\n');
  const body = text.slice(end + 5);
  const data = {};
  let i = 0;
  while (i < fmLines.length) {
    const line = fmLines[i];
    if (!line.trim() || line.trim().startsWith('#')) { i++; continue; }
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) { i++; continue; }
    const key = kv[1];
    const rest = kv[2].trim();
    if (rest.startsWith('[') && rest.endsWith(']')) {
      data[key] = rest.slice(1, -1).split(',').map(s => parseScalar(s)).filter(s => s !== '');
      i++; continue;
    }
    if (rest !== '') { data[key] = parseScalar(rest); i++; continue; }
    // 嵌套块：列表（标量或映射）
    const items = [];
    i++;
    let current = null;
    while (i < fmLines.length) {
      const l = fmLines[i];
      if (!l.trim()) { i++; continue; }
      if (!/^\s+/.test(l)) break;
      const item = l.match(/^\s+-\s+(.*)$/);
      if (item) {
        const m = item[1].match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
        if (m) {
          current = { [m[1]]: parseScalar(m[2]) };
          items.push(current);
        } else {
          current = null;
          items.push(parseScalar(item[1]));
        }
      } else if (current) {
        const m = l.trim().match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
        if (m) current[m[1]] = parseScalar(m[2]);
      }
      i++;
    }
    data[key] = items;
  }
  return { data, body };
}

// ---------- 校验 ----------

function lintCommand(file, category, cfg) {
  const errors = [];
  const name = basename(file, '.md');
  const text = readFileSync(file, 'utf8');
  let data, body;
  try {
    ({ data, body } = parseFrontmatter(text));
  } catch (e) {
    return { name, category, data: {}, body: '', errors: [e.message] };
  }

  const allowedKeys = new Set(['name', 'title', 'description', 'args', 'tags', 'context', 'targets']);
  for (const k of Object.keys(data)) if (!allowedKeys.has(k)) errors.push(`未知字段: ${k}`);

  if (data.name !== name) errors.push(`name 与文件名不一致: ${data.name} != ${name}`);
  if (!NAME_RE.test(name)) errors.push(`文件名需为小写字母数字连字符: ${name}`);
  if (!data.title) errors.push('缺少 title');
  else if ([...String(data.title)].length > MAX_TITLE) errors.push(`title 超过 ${MAX_TITLE} 字符`);
  if (!data.description) errors.push('缺少 description');
  else if ([...String(data.description)].length > MAX_DESC) errors.push(`description 超过 ${MAX_DESC} 字符（当前 ${[...String(data.description)].length}）`);
  if (!Array.isArray(data.tags) || data.tags.length === 0) errors.push('tags 不能为空');

  if (data.args !== undefined) {
    if (!Array.isArray(data.args)) errors.push('args 必须是列表');
    else {
      if (data.args.length > MAX_ARGS) errors.push(`args 超过 ${MAX_ARGS} 个`);
      for (const a of data.args) {
        if (typeof a !== 'object' || a === null) { errors.push('args 项必须是映射'); continue; }
        if (!NAME_RE.test(a.name ?? '')) errors.push(`arg 名称不合法: ${a.name}`);
        if (typeof a.required !== 'boolean') errors.push(`arg ${a.name} 缺少 required 布尔值`);
        if (!a.description) errors.push(`arg ${a.name} 缺少 description`);
      }
    }
  }

  if (data.context !== undefined) {
    if (!Array.isArray(data.context)) errors.push('context 必须是列表');
    else for (const c of data.context) {
      if (!READONLY_CONTEXT_RE.test(c)) errors.push(`context 只允许只读命令: ${c}`);
    }
  }

  // 正文结构
  const lines = body.replace(/^\n+/, '').replace(/\s+$/, '').split('\n');
  if (lines.length > MAX_BODY_LINES) errors.push(`正文 ${lines.length} 行，超过 ${MAX_BODY_LINES} 行上限`);
  if (/^#\s+/m.test(body)) errors.push('正文不应包含一级标题');
  const headings = lines.filter(l => /^##\s+/.test(l)).map(l => l.replace(/^##\s+/, '').trim());
  if (headings.join(',') !== SECTIONS.join(',')) {
    errors.push(`正文标题必须依次为 ${SECTIONS.join(' / ')}，当前为 ${headings.join(' / ') || '无'}`);
  }
  for (const sec of SECTIONS) {
    const idx = lines.findIndex(l => l.trim() === `## ${sec}`);
    if (idx !== -1) {
      const next = lines.findIndex((l, i) => i > idx && /^##\s+/.test(l));
      const content = lines.slice(idx + 1, next === -1 ? lines.length : next).join('').trim();
      if (!content) errors.push(`章节 ${sec} 内容为空`);
    }
  }

  // 群组级护栏
  const guard = lines.slice(lines.findIndex(l => l.trim() === '## Guardrails')).join('\n');
  for (const kw of cfg.guardrails[category] ?? []) {
    if (!guard.includes(kw)) errors.push(`Guardrails 缺少群组必需表述: "${kw}"`);
  }

  // 危险模式
  for (const { re, label } of FORBIDDEN_PATTERNS) {
    if (re.test(body)) errors.push(`正文包含禁止内容: ${label}`);
  }

  return { name, category, data, body, errors };
}

// ---------- 目录生成 ----------

function buildCatalog(cfg, results) {
  const lines = [];
  const groupOrder = Object.keys(cfg.groups);
  lines.push('# onecmd 命令目录（131 条）');
  lines.push('');
  lines.push('> 由 `node scripts/lint.mjs --index` 从 `commands/` 自动生成，请勿手改。');
  lines.push('');
  lines.push('**6 个群组 · 18 个小类 · 131 条命令**');
  lines.push('');
  lines.push('| 群组 | 小类 | 命令数 |');
  lines.push('|---|---|---|');
  let total = 0;
  for (const g of groupOrder) {
    const cats = cfg.groups[g];
    const n = results.filter(r => cats.includes(r.category)).length;
    total += n;
    lines.push(`| \`${g}\` ${cfg.group_titles[g] ?? ''} | ${cats.map(c => '`' + c + '`').join(' · ')} | ${n} |`);
  }
  lines.push(`| **合计** | **${Object.values(cfg.groups).flat().length} 个小类** | **${total}** |`);
  lines.push('');
  for (const g of groupOrder) {
    lines.push(`## ${g} ${cfg.group_titles[g] ?? ''}`);
    lines.push('');
    for (const c of cfg.groups[g]) {
      const items = results.filter(r => r.category === c).sort((a, b) => a.name.localeCompare(b.name));
      lines.push(`### ${c}（${items.length}）`);
      lines.push('');
      lines.push('| 命令 | 标题 | 解决的一类问题 | 参数 | 标签 |');
      lines.push('|---|---|---|---|---|');
      for (const it of items) {
        const args = Array.isArray(it.data.args) && it.data.args.length
          ? it.data.args.map(a => `\`${a.name}${a.required ? '' : '?'}\``).join(' ')
          : '—';
        const tags = (it.data.tags ?? []).map(t => '`' + t + '`').join(' ');
        lines.push(`| \`${it.name}\` | ${it.data.title} | ${it.data.description} | ${args} | ${tags} |`);
      }
      lines.push('');
    }
  }
  return lines.join('\n');
}

// ---------- 主流程 ----------

const args = new Set(process.argv.slice(2));
const cfgRaw = parseToml(readFileSync(join(ROOT, 'onecmd.toml'), 'utf8'));
const cfg = {
  groups: cfgRaw.groups ?? {},
  group_titles: cfgRaw.group_titles ?? {},
  guardrails: cfgRaw.guardrails ?? {},
};
const categoryToGroup = {};
for (const [g, cats] of Object.entries(cfg.groups)) for (const c of cats) categoryToGroup[c] = g;
const guardrailsByCategory = {};
for (const [g, kws] of Object.entries(cfg.guardrails)) {
  for (const c of cfg.groups[g] ?? []) guardrailsByCategory[c] = kws;
}

const dirs = readdirSync(COMMANDS_DIR, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort();
const results = [];
let failed = false;

for (const dir of dirs) {
  if (!categoryToGroup[dir]) { console.error(`✗ 未知小类目录: commands/${dir}（未在 onecmd.toml 的 groups 中声明）`); failed = true; continue; }
  const files = readdirSync(join(COMMANDS_DIR, dir)).filter(f => f.endsWith('.md')).sort();
  for (const f of files) {
    results.push(lintCommand(join(COMMANDS_DIR, dir, f), dir, { guardrails: guardrailsByCategory }));
  }
}

// 全局唯一性
const seen = new Map();
for (const r of results) {
  if (seen.has(r.name)) {
    seen.get(r.name).errors.push(`命令名重复: 与 commands/${r.category}/${r.name}.md 冲突`);
    r.errors.push(`命令名重复: 与 commands/${seen.get(r.name).category}/${seen.get(r.name).name}.md 冲突`);
  } else seen.set(r.name, r);
}

// 输出
const totalErrors = results.reduce((n, r) => n + r.errors.length, 0);
for (const g of Object.keys(cfg.groups)) {
  const cats = cfg.groups[g];
  const rows = cats.map(c => {
    const items = results.filter(r => r.category === c);
    const bad = items.filter(r => r.errors.length).length;
    return `${c} ${items.length}${bad ? `(${bad} 错)` : ''}`;
  });
  console.log(`${g.padEnd(9)} ${rows.join(' · ')}`);
}
console.log(`\n共 ${results.length} 条命令，${totalErrors} 个问题`);
for (const r of results) for (const e of r.errors) console.error(`✗ commands/${r.category}/${r.name}.md: ${e}`);

// 目录生成 / 校验
const catalog = buildCatalog(cfg, results);
if (args.has('--index')) {
  writeFileSync(CATALOG_PATH, catalog);
  console.log('已生成 docs/catalog.md');
} else if (args.has('--check-index')) {
  const current = existsSync(CATALOG_PATH) ? readFileSync(CATALOG_PATH, 'utf8') : '';
  if (current !== catalog) { console.error('✗ docs/catalog.md 不是最新，请运行 node scripts/lint.mjs --index'); failed = true; }
  else console.log('✓ docs/catalog.md 与命令一致');
}

if (totalErrors > 0) failed = true;
process.exit(failed ? 1 : 0);

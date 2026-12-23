#!/usr/bin/env node
// 生成可搜索的静态命令文档站（单文件 HTML，零依赖）。
// 用法：
//   node scripts/site.mjs [--out <dir>] [--root <命令库目录>]
// 缺省输出到仓库根的 site/index.html，由 GitHub Pages 工作流构建并部署；site/ 不提交。

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfig } from "../src/config.mjs";
import { buildCatalog, collectLint } from "../src/lint.mjs";
import { escapeHtml, renderMarkdown } from "../src/markdown.mjs";

const DEFAULT_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPO_URL = "https://github.com/ai-magpie/onecmd";

function parseArgv(argv) {
  let out = join(DEFAULT_ROOT, "site");
  let root = process.env.ONECMD_ROOT || DEFAULT_ROOT;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--out" || a === "--root") {
      const v = argv[++i];
      if (!v) throw new Error(`${a} 需要一个目录`);
      if (a === "--out") out = v;
      else root = v;
      continue;
    }
    if (a.startsWith("--out=")) out = a.slice("--out=".length);
    else if (a.startsWith("--root=")) root = a.slice("--root=".length);
    else if (a === "--help" || a === "-h") {
      console.log("用法：node scripts/site.mjs [--out <dir>] [--root <命令库目录>]");
      process.exit(0);
    } else throw new Error(`未知参数: ${a}`);
  }
  return { out: resolve(out), root: resolve(root) };
}

const CSS = `
:root { color-scheme: light dark; --bg:#f7f7f5; --panel:#fff; --ink:#1f2328; --muted:#5b6470; --line:#dcdfe4; --accent:#2563eb; --code:#f1f3f5; --mark:#fff3bf; }
@media (prefers-color-scheme: dark) { :root { --bg:#101217; --panel:#181b22; --ink:#e6e8ec; --muted:#9aa3af; --line:#2d323d; --accent:#7aa2ff; --code:#232833; --mark:#4a3f10; } }
* { box-sizing: border-box; }
html { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif; }
body { margin:0; background:var(--bg); color:var(--ink); line-height:1.65; }
a { color:var(--accent); }
.wrap { max-width: 980px; margin: 0 auto; padding: 28px 20px 80px; }
header h1 { font-size: 1.7rem; margin: 0 0 6px; }
header p { color: var(--muted); margin: 6px 0; }
header nav { margin-top: 10px; display:flex; flex-wrap:wrap; gap:14px; font-size:.92rem; }
.controls { position: sticky; top: 0; z-index: 2; background: var(--bg); padding: 14px 0 12px; border-bottom: 1px solid var(--line); display:flex; flex-wrap:wrap; gap:10px; }
.controls input[type=search] { flex: 1 1 260px; font: inherit; padding: 9px 12px; border:1px solid var(--line); border-radius: 8px; background: var(--panel); color: var(--ink); }
.controls select { font: inherit; padding: 9px 8px; border:1px solid var(--line); border-radius: 8px; background: var(--panel); color: var(--ink); }
.controls button { font: inherit; padding: 9px 12px; border:1px solid var(--line); border-radius: 8px; background: var(--panel); color: var(--ink); cursor: pointer; }
.count { color: var(--muted); font-size: .9rem; padding: 10px 2px 0; }
details.cmd { background: var(--panel); border:1px solid var(--line); border-radius: 10px; margin: 10px 0; overflow: hidden; }
details.cmd[hidden] { display:none; }
details.cmd > summary { cursor: pointer; padding: 12px 16px; display:flex; flex-wrap:wrap; align-items:baseline; gap: 6px 12px; list-style:none; }
details.cmd > summary::-webkit-details-marker { display:none; }
details.cmd > summary::before { content: "▸"; color: var(--muted); width: 1em; }
details.cmd[open] > summary::before { content: "▾"; }
.cmd-name { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; color: var(--accent); font-weight: 600; }
.cmd-title { font-weight: 600; }
.cmd-meta { color: var(--muted); font-size: .85rem; margin-left: auto; white-space: nowrap; }
.cmd-body { padding: 4px 20px 18px; border-top: 1px solid var(--line); }
.cmd-body h3 { font-size: 1.02rem; margin: 18px 0 4px; }
.cmd-body h4 { font-size: .96rem; margin: 14px 0 4px; }
.cmd-body p { margin: 8px 0; }
.cmd-body ul, .cmd-body ol { padding-left: 1.4em; margin: 6px 0; }
.cmd-body li { margin: 3px 0; }
code { background: var(--code); padding: 1px 5px; border-radius: 4px; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: .9em; overflow-wrap: anywhere; }
.args { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: .92rem; }
.args th, .args td { border: 1px solid var(--line); padding: 6px 9px; text-align: left; vertical-align: top; }
.args th { color: var(--muted); font-weight: 600; white-space: nowrap; }
.desc { margin: 14px 0 4px; }
.tags { display:flex; flex-wrap:wrap; gap:6px; margin: 10px 0 0; }
.tag { font-size: .78rem; color: var(--muted); border:1px solid var(--line); border-radius: 999px; padding: 1px 8px; }
.source-link { font-size: .85rem; }
.empty { padding: 40px 0; text-align:center; color: var(--muted); }
footer { margin-top: 36px; color: var(--muted); font-size: .85rem; }
.hit { background: var(--mark); }
`;

// 客户端过滤脚本：不依赖模板字符串，避免和外层模板冲突
const CLIENT_JS = `
(function () {
  var q = document.getElementById("q");
  var groupSel = document.getElementById("group");
  var catSel = document.getElementById("category");
  var reset = document.getElementById("reset");
  var count = document.getElementById("count");
  var empty = document.getElementById("empty");
  var cards = Array.prototype.slice.call(document.querySelectorAll("details.cmd"));
  function apply() {
    var terms = (q.value || "").toLowerCase().split(/\\s+/).filter(Boolean);
    var g = groupSel.value;
    var c = catSel.value;
    var shown = 0;
    cards.forEach(function (el) {
      var hay = el.getAttribute("data-search") || "";
      var ok = (!g || el.getAttribute("data-group") === g) && (!c || el.getAttribute("data-category") === c);
      if (ok) for (var i = 0; i < terms.length; i++) if (hay.indexOf(terms[i]) === -1) { ok = false; break; }
      el.hidden = !ok;
      if (ok) shown++;
    });
    count.textContent = "显示 " + shown + " / " + cards.length + " 条命令";
    empty.hidden = shown !== 0;
  }
  q.addEventListener("input", apply);
  groupSel.addEventListener("change", apply);
  catSel.addEventListener("change", apply);
  reset.addEventListener("click", function () { q.value = ""; groupSel.value = ""; catSel.value = ""; apply(); q.focus(); });
  cards.forEach(function (el) {
    el.addEventListener("toggle", function () {
      if (el.open) {
        cards.forEach(function (other) { if (other !== el) other.open = false; });
        try { history.replaceState(null, "", "#" + el.getAttribute("data-name")); } catch (e) {}
        el.scrollIntoView({ block: "nearest" });
      }
    });
  });
  function openHash() {
    var name = decodeURIComponent(location.hash.replace(/^#/, ""));
    if (!name) return;
    var el = cards.filter(function (x) { return x.getAttribute("data-name") === name; })[0];
    if (el) { el.open = true; el.scrollIntoView({ block: "start" }); }
  }
  window.addEventListener("hashchange", openHash);
  apply();
  openHash();
})();
`;

export function buildSite({ root, out }) {
  const config = loadConfig(root);
  const lint = collectLint(root, config);
  if (lint.totalErrors > 0) {
    throw new Error(`命令库有 ${lint.totalErrors} 个 lint 问题，先修复再构建文档站（onecmd lint）`);
  }
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const results = lint.results.slice().sort((a, b) => a.name.localeCompare(b.name));
  const groupTitles = config.groupTitles;

  const groupOptions = Object.keys(config.groups)
    .map(
      (g) =>
        `<option value="${escapeHtml(g)}">${escapeHtml(g)} ${escapeHtml(groupTitles[g] ?? "")}</option>`
    )
    .join("");
  const seenCats = new Set();
  const catOptions = [];
  for (const g of Object.keys(config.groups)) {
    for (const c of config.groups[g]) {
      if (seenCats.has(c)) continue;
      seenCats.add(c);
      catOptions.push(
        `<option value="${escapeHtml(c)}">${escapeHtml(c)}（${escapeHtml(gTitles(groupTitles, g))}）</option>`
      );
    }
  }

  const cards = results.map((r) => {
    const d = r.data;
    const group = config.categoryToGroup[r.category];
    const args = Array.isArray(d.args) ? d.args : [];
    const tags = Array.isArray(d.tags) ? d.tags : [];
    const searchText = [
      r.name,
      d.title ?? "",
      d.description ?? "",
      ...tags,
      r.category,
      group,
      groupTitles[group] ?? "",
      r.body
    ]
      .join(" ")
      .toLowerCase();
    const argsHtml = args.length
      ? `<table class="args"><thead><tr><th>参数</th><th>必填</th><th>说明</th></tr></thead><tbody>${args
          .map(
            (a) =>
              `<tr><td><code>${escapeHtml(a.name)}</code></td><td>${a.required ? "是" : "否"}</td><td>${escapeHtml(a.description)}</td></tr>`
          )
          .join("")}</tbody></table>`
      : "";
    const tagsHtml = tags.length
      ? `<div class="tags">${tags.map((t) => `<span class="tag">#${escapeHtml(t)}</span>`).join("")}</div>`
      : "";
    const sourceLink = `${REPO_URL}/blob/main/commands/${encodeURIComponent(r.category)}/${encodeURIComponent(r.name)}.md`;
    return (
      `<details class="cmd" data-name="${escapeHtml(r.name)}" data-group="${escapeHtml(group)}" data-category="${escapeHtml(r.category)}" data-search="${escapeHtml(searchText)}">` +
      `<summary><span class="cmd-name">/${escapeHtml(r.name)}</span> <span class="cmd-title">${escapeHtml(d.title ?? "")}</span>` +
      `<span class="cmd-meta">${escapeHtml(group)} · ${escapeHtml(r.category)}</span></summary>` +
      `<div class="cmd-body"><p class="desc">${escapeHtml(d.description ?? "")}</p>${argsHtml}${tagsHtml}` +
      `<div class="rendered">${renderMarkdown(r.body)}</div>` +
      `<p class="source-link"><a href="${escapeHtml(sourceLink)}">查看源文件（GitHub）</a></p></div></details>`
    );
  });

  const stats = `${Object.keys(config.groups).length} 个群组 · ${Object.keys(config.categoryToGroup).length} 个小类 · ${results.length} 条命令`;
  const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>onecmd 命令文档（${results.length} 条）</title>
<meta name="description" content="onecmd 命令库的静态文档站：${stats}，支持即时搜索与按群组/小类筛选。">
<style>${CSS}</style>
</head>
<body>
<div class="wrap">
<header>
<h1>onecmd 命令文档</h1>
<p>${escapeHtml(stats)} · v${escapeHtml(pkg.version)} · 一个 Markdown 文件解决一类问题，同步到 Claude Code / Codex / Cursor / Copilot / Gemini CLI。</p>
<nav><a href="${REPO_URL}">GitHub 仓库</a><a href="${REPO_URL}#readme">README</a><a href="${REPO_URL}/blob/main/docs/catalog.md">catalog.md</a><a href="${REPO_URL}/blob/main/CONTRIBUTING.md">参与贡献</a></nav>
</header>
<div class="controls">
<input id="q" type="search" placeholder="搜索命令名、标题、描述、标签或正文…（空格分隔多个关键词）" aria-label="搜索命令" autocomplete="off">
<select id="group" aria-label="按群组筛选"><option value="">全部群组</option>${groupOptions}</select>
<select id="category" aria-label="按小类筛选"><option value="">全部小类</option>${catOptions.join("")}</select>
<button id="reset" type="button">清除</button>
</div>
<p class="count" id="count">共 ${results.length} 条命令</p>
<p class="empty" id="empty" hidden>没有匹配的命令，试试更宽泛的关键词或清除筛选。</p>
<noscript><p class="empty">启用 JavaScript 后可以即时搜索与筛选；现在也可以直接展开下面的全部命令。</p></noscript>
<main>
${cards.join("\n")}
</main>
<footer>由 <code>scripts/site.mjs</code> 从 <code>commands/</code> 自动生成，请勿手改。内容以仓库中的 Markdown 源文件为准；与各 AI 工具厂商无关联。</footer>
</div>
<script>${CLIENT_JS}</script>
</body>
</html>
`;

  const outFile = join(out, "index.html");
  mkdirSync(out, { recursive: true });
  writeFileSync(outFile, html);
  return { outFile, count: results.length, bytes: Buffer.byteLength(html) };
}

function gTitles(groupTitles, g) {
  return `${g} ${groupTitles[g] ?? ""}`.trim();
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  try {
    const { out, root } = parseArgv(process.argv.slice(2));
    if (!existsSync(join(root, "onecmd.toml"))) throw new Error(`未找到命令库：${root}`);
    const res = buildSite({ root, out });
    console.log(
      `✓ 已生成文档站：${res.outFile}（${res.count} 条命令，${(res.bytes / 1024).toFixed(1)} KB）`
    );
  } catch (error) {
    console.error(`✗ ${error.message}`);
    process.exit(1);
  }
}

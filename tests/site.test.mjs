import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { escapeHtml, renderInline, renderMarkdown } from "../src/markdown.mjs";
import { buildSite } from "../scripts/site.mjs";
import { makeFixture } from "./helpers.mjs";

test("markdown：转义原始 HTML 并渲染标题、段落、行内代码与粗体", () => {
  assert.equal(
    escapeHtml(`<script>"x" & 'y'</script>`),
    "&lt;script&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/script&gt;"
  );
  assert.equal(
    renderInline("用 `git commit` 并 **注意** <b>x</b>"),
    "用 <code>git commit</code> 并 <strong>注意</strong> &lt;b&gt;x&lt;/b&gt;"
  );

  const html = renderMarkdown(
    "## Steps\n\n1. 第一步 `a < b`\n2. 第二步 **重点**\n   - 子项\n\n## Output\n\n- 结果 <script>alert(1)</script>\n"
  );
  assert.match(html, /<h3>Steps<\/h3>/);
  assert.match(html, /<ol>/);
  assert.match(html, /<ul>/);
  assert.match(html, /<li>第一步 <code>a &lt; b<\/code><\/li>/);
  assert.match(html, /<strong>重点<\/strong>/);
  assert.match(html, /<li>子项<\/li>/);
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
});

test("site：从命令库生成可搜索的静态文档页，内容经过 HTML 转义", () => {
  const fx = makeFixture();
  writeFileSync(join(fx.root, "package.json"), JSON.stringify({ version: "0.0.0-test" }));
  // 在合法命令里放一点 HTML 与粗体，验证站点输出安全且被渲染
  const file = join(fx.root, "commands", "git", "commit.md");
  writeFileSync(
    file,
    readFileSync(file, "utf8").replace(
      "## Output\n",
      "## Output\n\n注意 <img src=x onerror=alert(1)> 与 **重点**。\n"
    )
  );
  const out = join(fx.root, "site-out");
  const res = buildSite({ root: fx.root, out });
  assert.equal(res.count, 3);
  assert.equal(res.outFile, join(out, "index.html"));
  const html = readFileSync(res.outFile, "utf8");
  assert.match(html, /^<!doctype html>/);
  assert.match(html, /<html lang="zh-CN">/);
  assert.equal((html.match(/<details class="cmd"/g) ?? []).length, 3);
  assert.match(html, /data-name="commit"/);
  assert.match(html, /data-name="review"/);
  assert.match(html, /data-search="[^"]*读取输入/);
  assert.match(html, /<strong>重点<\/strong>/);
  assert.ok(!html.includes("<img src=x"), "原始 HTML 必须被转义");
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.match(html, /id="q"/);
  assert.match(html, /github\.com\/ai-magpie\/onecmd\/blob\/main\/commands\/git\/commit\.md/);
  assert.ok(existsSync(res.outFile));
});

test("site：命令库有 lint 错误时拒绝构建", () => {
  const fx = makeFixture();
  writeFileSync(join(fx.root, "package.json"), JSON.stringify({ version: "0.0.0-test" }));
  writeFileSync(
    join(fx.root, "commands", "git", "broken.md"),
    "---\nname: broken\n---\n\n## Task\n\nx\n"
  );
  const out = join(fx.root, "site-out");
  assert.throws(() => buildSite({ root: fx.root, out }), /lint 问题/);
  assert.ok(!existsSync(join(out, "index.html")));
  assert.ok(tmpdir());
});

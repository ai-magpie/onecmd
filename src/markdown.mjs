// 极简 Markdown → HTML 渲染器，只覆盖命令正文与文档需要的子集（零依赖、全量转义 HTML）。
// 支持：##/### 标题、段落、有序/无序（可嵌套）列表、**粗体**、`行内代码`。
// 命令正文受 lint 约束，不允许原始 HTML；这里仍然先转义，再生成标签，避免 XSS。

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderInline(text) {
  const escaped = escapeHtml(text);
  return escaped
    .replace(/`([^`]+)`/g, (_, code) => `<code>${code}</code>`)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

const LIST_LINE_RE = /^(\s*)([-*]|\d+\.)\s+(.*)$/;
const HEADING_RE = /^(#{1,3})\s+(.*)$/;

function renderList(items, start, indent) {
  const ordered = items[start].ordered;
  let html = ordered ? "<ol>" : "<ul>";
  let openLi = false;
  let i = start;
  while (i < items.length) {
    const it = items[i];
    if (it.indent < indent) break;
    if (it.indent > indent) {
      if (openLi) {
        const nested = renderList(items, i, it.indent);
        html += nested.html;
        i = nested.next;
        continue;
      }
      // 理论上不会走到这里：列表首项的缩进就是 indent
    }
    if (openLi) html += "</li>";
    html += `<li>${renderInline(it.text)}`;
    openLi = true;
    i++;
  }
  if (openLi) html += "</li>";
  html += ordered ? "</ol>" : "</ul>";
  return { html, next: i };
}

export function renderMarkdown(markdown) {
  const lines = String(markdown).replace(/\r\n?/g, "\n").split("\n");
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    const heading = line.match(HEADING_RE);
    if (heading) {
      const level = heading[1].length;
      const tag = level === 1 ? "h2" : level === 2 ? "h3" : "h4";
      out.push(`<${tag}>${renderInline(heading[2].trim())}</${tag}>`);
      i++;
      continue;
    }
    if (LIST_LINE_RE.test(line)) {
      const items = [];
      let m;
      while (i < lines.length && (m = lines[i].match(LIST_LINE_RE))) {
        items.push({
          indent: m[1].replace(/\t/g, "  ").length,
          ordered: /\d/.test(m[2]),
          text: m[3]
        });
        i++;
      }
      out.push(renderList(items, 0, items[0].indent).html);
      continue;
    }
    // 段落：收集到空行、标题或列表开始为止
    const para = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !HEADING_RE.test(lines[i]) &&
      !LIST_LINE_RE.test(lines[i])
    ) {
      para.push(lines[i].trim());
      i++;
    }
    out.push(`<p>${renderInline(para.join(" "))}</p>`);
  }
  return out.join("\n");
}

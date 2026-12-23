// 命令文件 frontmatter 解析：只支持本项目用到的 YAML 子集
// （标量、行内数组 [a, b]、缩进列表、列表中的映射）

function parseScalar(v) {
  v = v.trim();
  if (v.length >= 2 && v.startsWith('"') && v.endsWith('"')) {
    return v
      .slice(1, -1)
      .replace(/\\(["\\ntr])/g, (_, c) => ({ n: "\n", t: "\t", r: "\r", '"': '"', "\\": "\\" })[c]);
  }
  if (v.length >= 2 && v.startsWith("'") && v.endsWith("'")) return v.slice(1, -1);
  if (v === "true") return true;
  if (v === "false") return false;
  return v;
}

export function parseFrontmatter(text) {
  if (!text.startsWith("---\n")) throw new Error("缺少开头的 --- frontmatter");
  const end = text.indexOf("\n---\n", 4);
  if (end === -1) throw new Error("frontmatter 没有闭合的 ---");
  const fmLines = text.slice(4, end).split("\n");
  const body = text.slice(end + 5);
  const data = {};
  let i = 0;
  while (i < fmLines.length) {
    const line = fmLines[i];
    if (!line.trim() || line.trim().startsWith("#")) {
      i++;
      continue;
    }
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) {
      i++;
      continue;
    }
    const key = kv[1];
    const rest = kv[2].trim();
    if (rest.startsWith("[") && rest.endsWith("]")) {
      data[key] = rest
        .slice(1, -1)
        .split(",")
        .map((s) => parseScalar(s))
        .filter((s) => s !== "");
      i++;
      continue;
    }
    if (rest !== "") {
      data[key] = parseScalar(rest);
      i++;
      continue;
    }
    // 嵌套块：列表（标量或映射）
    const items = [];
    i++;
    let current = null;
    while (i < fmLines.length) {
      const l = fmLines[i];
      if (!l.trim()) {
        i++;
        continue;
      }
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

// 生成 YAML 双引号字符串（用于编译输出的 frontmatter）
export function yamlString(value) {
  return (
    '"' + String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n") + '"'
  );
}

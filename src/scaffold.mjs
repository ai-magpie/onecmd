// 生成新命令的骨架文本（只负责文本，不读写文件）

import { yamlString } from "./frontmatter.mjs";

export function scaffoldCommandText({ name, title, description, tags = [], guardrails = [] }) {
  const tagList = tags.length ? tags : ["uncategorized"];
  const lines = [
    "---",
    `name: ${name}`,
    `title: ${yamlString(title)}`,
    `description: ${yamlString(description)}`,
    `tags: [${tagList.join(", ")}]`,
    "---",
    "",
    "## Task",
    "",
    "待补充：一句话说明这类问题是什么，以及完成的标准。",
    "",
    "## Inputs",
    "",
    "- 待补充：任务所需的文件、报错、链接或上下文",
    "",
    "## Steps",
    "",
    "1. 待补充：先确认范围与约束。",
    "2. 待补充：按顺序执行，并在关键处给出验证方式。",
    "",
    "## Output",
    "",
    "- 待补充：固定的输出结构（摘要 / 表格 / 清单等）。",
    "",
    "## Guardrails",
    "",
    "- 不编造数据，不假装成功。",
    "- 不越过用户授权修改文件或执行命令。"
  ];
  for (const kw of guardrails) lines.push(`- ${kw}。`);
  lines.push("");
  return lines.join("\n");
}

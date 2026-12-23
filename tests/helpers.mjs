// 测试辅助：构造一个最小 onecmd 仓库夹具

import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CONFIG = `[repo]
name = "fixture"

[sync]
targets = ["claude", "codex", "gemini"]

[groups]
dev = ["git", "code"]
work = ["office"]

[group_titles]
dev = "研发"
work = "办公"

[profiles]
work-laptop = ["dev"]
everything = ["*"]

[guardrails]
`;

function command({ name, title, description, args = [], context, tags = ["test"], targets, task }) {
  const fm = ["---", `name: ${name}`, `title: ${title}`, `description: ${description}`];
  if (args.length) {
    fm.push("args:");
    for (const a of args) {
      fm.push(`  - name: ${a.name}`);
      fm.push(`    required: ${a.required ? "true" : "false"}`);
      fm.push(`    description: ${a.description}`);
    }
  }
  fm.push(`tags: [${tags.join(", ")}]`);
  if (context) {
    fm.push("context:");
    for (const c of context) fm.push(`  - "${c}"`);
  }
  if (targets) fm.push(`targets: [${targets.join(", ")}]`);
  fm.push("---", "");
  const body = [
    "## Task",
    task ?? `${title}。`,
    "",
    "## Inputs",
    args.length ? "- 用户补充：{{args}}" : "- 用户提供的上下文与补充信息",
    "",
    "## Steps",
    "1. 读取输入。",
    "2. 给出结果。",
    "",
    "## Output",
    "- 结果",
    "",
    "## Guardrails",
    "- 不编造。",
    ""
  ].join("\n");
  return fm.join("\n") + "\n" + body;
}

export function makeFixture() {
  const root = mkdtempSync(join(tmpdir(), "onecmd-fixture-"));
  const home = join(root, "home");
  const cwd = join(root, "project");
  mkdirSync(join(root, "commands", "git"), { recursive: true });
  mkdirSync(join(root, "commands", "code"), { recursive: true });
  mkdirSync(join(root, "commands", "office"), { recursive: true });
  mkdirSync(home, { recursive: true });
  mkdirSync(cwd, { recursive: true });
  writeFileSync(join(root, "onecmd.toml"), CONFIG);
  writeFileSync(
    join(root, "commands", "git", "commit.md"),
    command({
      name: "commit",
      title: "生成并执行一次提交",
      description: "按仓库现有风格生成提交信息并提交暂存区改动",
      args: [
        { name: "hint", required: false, description: "额外意图说明" },
        { name: "scope", required: true, description: "提交范围" }
      ],
      context: ["git diff --staged --stat", "git log -10 --oneline"]
    })
  );
  writeFileSync(
    join(root, "commands", "code", "review.md"),
    command({
      name: "review",
      title: "评审一次改动",
      description: "从正确性、可维护性与风险三方面评审代码改动",
      args: [{ name: "focus", required: false, description: "关注点" }]
    })
  );
  writeFileSync(
    join(root, "commands", "office", "weekly.md"),
    command({
      name: "weekly",
      title: "整理周报",
      description: "把本周零散记录整理成结构化周报",
      targets: ["claude", "codex"]
    })
  );
  return { root, home, cwd };
}

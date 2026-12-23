// 模板变量与现场数据的渲染

import { isReadonlyContext, READONLY_CONTEXT_HELP } from "./context.mjs";

const ARGS_STYLES = new Set(["dollar", "gemini", "input"]);

export function renderVariables(text, style) {
  if (!ARGS_STYLES.has(style)) throw new Error(`未知参数风格: ${style}`);
  return text
    .replace(/\{\{\s*args\s*\}\}/g, () => {
      if (style === "dollar") return "$ARGUMENTS";
      if (style === "gemini") return "{{args}}";
      return "${input:args}";
    })
    .replace(/\{\{\s*input\s*\}\}/g, () => {
      if (style === "dollar") return "$ARGUMENTS";
      if (style === "gemini") return "{{args}}";
      return "${input:input}";
    })
    .replace(/\{\{\s*(\d+)\s*\}\}/g, (_, n) => {
      if (style === "dollar") return `$${n}`;
      if (style === "gemini") return "{{args}}";
      return `\${input:arg${n}}`;
    });
}

// shell: 目标支持直接执行只读命令并把输出注入提示词（如 Claude Code 的 !`cmd`）
// instruction: 目标不支持，改写为让模型先执行只读命令的说明
export function contextSection(context, mode) {
  if (context === undefined || context === null) return "";
  if (!Array.isArray(context)) throw new Error("context 必须是列表");
  if (context.length === 0) return "";
  // 编译期再校验一次，避免绕过 lint 的命令进入 Claude 的自动执行位
  for (const c of context) {
    if (!isReadonlyContext(c)) throw new Error(`${READONLY_CONTEXT_HELP}：${JSON.stringify(c)}`);
  }
  if (mode === "shell") {
    const lines = context.map((c) => "!`" + c + "`").join("\n");
    return (
      "## 现场数据\n\n" +
      "以下命令的输出已由系统自动注入，直接使用，不要重复执行：\n\n" +
      lines +
      "\n\n"
    );
  }
  const lines = context.map((c) => "- `" + c + "`").join("\n");
  return (
    "## 现场数据\n\n" +
    "先只读执行以下命令，并以其输出作为输入，不要修改任何文件：\n\n" +
    lines +
    "\n\n"
  );
}

export function buildBody(cmd, { argsStyle, contextMode }) {
  const rendered = renderVariables(cmd.body.replace(/^\n+/, "").replace(/\s+$/, ""), argsStyle);
  const prefix = contextSection(cmd.data.context, contextMode);
  return (prefix + rendered + "\n").replace(/\n{3,}/g, "\n\n");
}

export function argumentHint(args) {
  if (!Array.isArray(args) || args.length === 0) return "";
  return args.map((a) => (a.required ? `<${a.name}>` : `[${a.name}]`)).join(" ");
}

// 把命令渲染成一段纯文本提示词，可直接粘贴到任意聊天窗口
export function renderPlain(cmd, argsText = "") {
  const text = renderVariables(cmd.body.replace(/^\n+/, "").replace(/\s+$/, ""), "gemini");
  const withArgs = text.replace(/\{\{\s*args\s*\}\}/g, () => argsText);
  const prefix = contextSection(cmd.data.context, "instruction");
  return (prefix + withArgs + "\n").replace(/\n{3,}/g, "\n\n");
}

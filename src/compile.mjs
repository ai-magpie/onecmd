// 把中立格式的命令编译成各目标工具的落盘文件

import { join } from 'node:path';
import { yamlString } from './frontmatter.mjs';
import { argumentHint, buildBody } from './render.mjs';

function mdFrontmatter(fields) {
  const lines = ['---'];
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === '') continue;
    lines.push(`${key}: ${yamlString(value)}`);
  }
  lines.push('---', '');
  return lines.join('\n');
}

function tomlEscape(text) {
  return text.replace(/\\/g, '\\\\').replace(/"""/g, '\\"\\"\\"');
}

export const TARGETS = {
  claude: {
    label: 'Claude Code',
    scope: 'global',
    dir: ({ home }) => join(home, '.claude', 'commands'),
    compile(cmd) {
      const fm = mdFrontmatter({
        description: cmd.data.description,
        'argument-hint': argumentHint(cmd.data.args),
      });
      const body = buildBody(cmd, { argsStyle: 'dollar', contextMode: 'shell' });
      return { relPath: `${cmd.category}/${cmd.name}.md`, content: fm + body };
    },
  },

  codex: {
    label: 'Codex CLI',
    scope: 'global',
    dir: ({ home }) => join(home, '.codex', 'prompts'),
    compile(cmd) {
      const fm = mdFrontmatter({
        description: cmd.data.description,
        'argument-hint': argumentHint(cmd.data.args),
      });
      const body = buildBody(cmd, { argsStyle: 'dollar', contextMode: 'instruction' });
      return { relPath: `${cmd.name}.md`, content: fm + body };
    },
  },

  cursor: {
    label: 'Cursor',
    scope: 'project',
    dir: ({ cwd }) => join(cwd, '.cursor', 'commands'),
    compile(cmd) {
      const body = buildBody(cmd, { argsStyle: 'dollar', contextMode: 'instruction' });
      return { relPath: `${cmd.name}.md`, content: body };
    },
  },

  copilot: {
    label: 'GitHub Copilot',
    scope: 'project',
    dir: ({ cwd }) => join(cwd, '.github', 'prompts'),
    compile(cmd) {
      const fm = mdFrontmatter({ description: cmd.data.description });
      const body = buildBody(cmd, { argsStyle: 'input', contextMode: 'instruction' });
      return { relPath: `${cmd.name}.prompt.md`, content: fm + body };
    },
  },

  gemini: {
    label: 'Gemini CLI',
    scope: 'global',
    dir: ({ home }) => join(home, '.gemini', 'commands'),
    compile(cmd) {
      const body = buildBody(cmd, { argsStyle: 'gemini', contextMode: 'instruction' });
      const content =
        `description = ${JSON.stringify(cmd.data.description)}\n` +
        `prompt = """\n${tomlEscape(body)}"""\n`;
      return { relPath: `${cmd.name}.toml`, content };
    },
  },
};

export const TARGET_NAMES = Object.keys(TARGETS);

// 命令的 targets 字段可以限制只同步到部分目标；不匹配时返回 null
export function compileCommand(cmd, targetName) {
  const target = TARGETS[targetName];
  if (!target) throw new Error(`未知目标: ${targetName}`);
  const only = cmd.data.targets;
  if (Array.isArray(only) && only.length > 0 && !only.includes(targetName)) return null;
  return target.compile(cmd);
}

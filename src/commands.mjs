import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseFrontmatter } from './frontmatter.mjs';

export function loadCommands(root, config) {
  const base = join(root, 'commands');
  const commands = [];
  const categories = readdirSync(base, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  for (const category of categories) {
    const group = config.categoryToGroup[category];
    if (!group) continue;
    const files = readdirSync(join(base, category))
      .filter((f) => f.endsWith('.md'))
      .sort();
    for (const file of files) {
      const path = join(base, category, file);
      const text = readFileSync(path, 'utf8');
      const { data, body } = parseFrontmatter(text);
      commands.push({
        name: file.replace(/\.md$/, ''),
        category,
        group,
        data,
        body,
        path,
      });
    }
  }
  return commands;
}

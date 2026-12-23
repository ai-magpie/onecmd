import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseToml } from './toml.mjs';

export function loadConfig(root) {
  const raw = parseToml(readFileSync(join(root, 'onecmd.toml'), 'utf8'));
  const groups = raw.groups ?? {};
  const categoryToGroup = {};
  for (const [group, categories] of Object.entries(groups)) {
    for (const category of categories) categoryToGroup[category] = group;
  }
  const guardrailsByCategory = {};
  for (const [group, keywords] of Object.entries(raw.guardrails ?? {})) {
    for (const category of groups[group] ?? []) guardrailsByCategory[category] = keywords;
  }
  return {
    raw,
    repo: raw.repo ?? {},
    sync: raw.sync ?? {},
    groups,
    groupTitles: raw.group_titles ?? {},
    profiles: raw.profiles ?? {},
    guardrails: raw.guardrails ?? {},
    guardrailsByCategory,
    categoryToGroup,
  };
}

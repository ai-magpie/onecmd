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
  // 护栏键可以是群组（作用于群组下所有小类）或小类（只作用于该小类）
  const guardrailsByCategory = {};
  for (const [key, keywords] of Object.entries(raw.guardrails ?? {})) {
    if (groups[key]) {
      for (const category of groups[key]) guardrailsByCategory[category] = keywords;
    } else {
      guardrailsByCategory[key] = keywords;
    }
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

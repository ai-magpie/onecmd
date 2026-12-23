// context 字段的只读白名单校验。
//
// context 会被编译成目标工具里的「现场数据」：Claude Code 用 !`cmd` 直接执行，
// 其他目标则要求模型先只读执行。它最终来自仓库里可能被他人提交的 Markdown，
// 所以这里采用「字符白名单 + 逐个子命令参数白名单」的双层校验，而不是仅做前缀匹配：
//
//   - 只允许字母、数字、空格和少量标点，彻底拒绝 ; & | < > ` $ ( ) { } * ? ! 引号 换行等；
//   - 不允许命令以 ~ 开头（避免 shell 展开到 home 目录）；
//   - git 只允许只读子命令，并且只允许已知安全的参数；
//   - ls / du / df 只允许无路径或仓库内相对路径，避免把 ~/.ssh 之类的目录读进提示词。
//
// 新增白名单项前请先问：这条命令能不能写文件、执行外部程序、访问网络或读到仓库之外的内容？

const SAFE_TEXT_RE = /^[A-Za-z0-9 @%+=:,./_~-]+$/;
const SAFE_TOKEN_RE = /^[A-Za-z0-9_@%+=:,./~-]+$/;
const MAX_LENGTH = 200;

const OPTION_SETS = {
  status: new Set([
    "-s",
    "-b",
    "-sb",
    "-bs",
    "--short",
    "--branch",
    "--long",
    "--porcelain",
    "--porcelain=v1",
    "--porcelain=v2"
  ]),
  diff: new Set([
    "--staged",
    "--cached",
    "--stat",
    "--name-only",
    "--name-status",
    "--numstat",
    "--shortstat",
    "--summary",
    "--no-color",
    "--no-ext-diff",
    "--no-textconv",
    "--word-diff",
    "--check",
    "--quiet",
    "--exit-code"
  ]),
  log: new Set([
    "--oneline",
    "--stat",
    "--shortstat",
    "--graph",
    "--decorate",
    "--all",
    "--no-merges",
    "--first-parent",
    "--reverse",
    "--name-only",
    "--name-status",
    "--no-color",
    "--abbrev-commit",
    "--no-abbrev-commit",
    "--date-order",
    "--topo-order"
  ]),
  show: new Set([
    "--stat",
    "--name-only",
    "--name-status",
    "--summary",
    "--oneline",
    "--no-patch",
    "-s",
    "--no-color",
    "--no-ext-diff",
    "--no-textconv",
    "--abbrev-commit"
  ]),
  branch: new Set([
    "--show-current",
    "--list",
    "-l",
    "-v",
    "-vv",
    "-av",
    "-va",
    "-a",
    "-r",
    "--all",
    "--remotes",
    "--no-color"
  ]),
  tag: new Set(["--list", "-l"]),
  reflog: new Set(["--oneline", "--no-abbrev"]),
  revParse: new Set([
    "--show-toplevel",
    "--show-prefix",
    "--show-cdup",
    "--abbrev-ref",
    "--short",
    "--verify",
    "--symbolic-full-name",
    "--is-inside-work-tree",
    "--is-inside-git-dir",
    "--is-bare-repository",
    "--git-dir",
    "--git-common-dir",
    "--absolute-git-dir"
  ]),
  lsFiles: new Set([
    "--cached",
    "--deleted",
    "--modified",
    "--others",
    "--exclude-standard",
    "--ignored",
    "--unmerged",
    "--stage",
    "--directory",
    "--no-empty-directory",
    "--full-name",
    "--error-unmatch"
  ]),
  blame: new Set([
    "-w",
    "-b",
    "-s",
    "-e",
    "-f",
    "-n",
    "--porcelain",
    "--line-porcelain",
    "--color-lines",
    "--color-by-age"
  ])
};

const PRETTY_RE = /^--(?:pretty|format)=(?:format:)?[A-Za-z0-9%:+=,._-]+$/;
const DIFF_FILTER_RE = /^--diff-filter=[ACDMRTUXB]+$/;

function isPlainArg(token) {
  // 位置参数只允许 ref 与仓库内路径：不能以 - 或 ~ 开头，也不能带 .. 以外的花哨字符
  return !token.startsWith("-") && !token.startsWith("~") && SAFE_TOKEN_RE.test(token);
}

function validateGitDiff(tokens) {
  let optionsEnded = false;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (!optionsEnded && t === "--") {
      optionsEnded = true;
      continue;
    }
    if (optionsEnded || !t.startsWith("-")) {
      if (!isPlainArg(t)) return false;
      continue;
    }
    if (OPTION_SETS.diff.has(t) || DIFF_FILTER_RE.test(t) || /^-[0-9]+$/.test(t)) continue;
    return false;
  }
  return true;
}

function validateGitLog(tokens) {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (!t.startsWith("-")) {
      if (!isPlainArg(t)) return false;
      continue;
    }
    if (t === "-n") {
      if (!/^[0-9]{1,4}$/.test(tokens[++i] ?? "")) return false;
      continue;
    }
    if (OPTION_SETS.log.has(t) || /^-[0-9]{1,4}$/.test(t)) continue;
    if (PRETTY_RE.test(t) || /^--date=(?:short|relative|iso|iso-strict|local|human|unix)$/.test(t))
      continue;
    return false;
  }
  return true;
}

function validateGitShow(tokens) {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (!t.startsWith("-")) {
      if (!isPlainArg(t)) return false;
      continue;
    }
    if (OPTION_SETS.show.has(t) || PRETTY_RE.test(t)) continue;
    if (/^--date=(?:short|relative|iso|iso-strict|local|human|unix)$/.test(t)) continue;
    return false;
  }
  return true;
}

function validateGitReflog(tokens) {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (!t.startsWith("-")) {
      // 只允许可选的 show 子命令与普通 ref
      if (t !== "show" && !isPlainArg(t)) return false;
      continue;
    }
    if (t === "-n") {
      if (!/^[0-9]{1,4}$/.test(tokens[++i] ?? "")) return false;
      continue;
    }
    if (OPTION_SETS.reflog.has(t) || /^-[0-9]{1,4}$/.test(t)) continue;
    if (/^--date=(?:short|relative|iso|iso-strict|local|human|unix)$/.test(t)) continue;
    return false;
  }
  return true;
}

function validateGitTag(tokens) {
  for (const t of tokens) {
    if (OPTION_SETS.tag.has(t)) continue;
    if (/^--sort=-?[a-z]+$/.test(t)) continue;
    if (/^-n[0-9]*$/.test(t)) continue;
    if (!isPlainArg(t)) return false;
  }
  return true;
}

function validateGitBranch(tokens) {
  for (const t of tokens) {
    if (OPTION_SETS.branch.has(t)) continue;
    if (!isPlainArg(t)) return false;
  }
  return true;
}

function validateGitLsFiles(tokens) {
  for (const t of tokens) {
    if (OPTION_SETS.lsFiles.has(t)) continue;
    if (!isPlainArg(t)) return false;
  }
  return true;
}

function validateGitBlame(tokens) {
  let optionsEnded = false;
  for (const t of tokens) {
    if (!optionsEnded && t === "--") {
      optionsEnded = true;
      continue;
    }
    if (!optionsEnded && OPTION_SETS.blame.has(t)) continue;
    if (!optionsEnded && /^-L[0-9]+,[0-9+]+$/.test(t)) continue;
    if (!optionsEnded && t.startsWith("-")) return false;
    if (!isPlainArg(t)) return false;
  }
  return true;
}

function validateGitRevParse(tokens) {
  for (const t of tokens) {
    if (OPTION_SETS.revParse.has(t)) continue;
    if (!isPlainArg(t)) return false;
  }
  return true;
}

const GIT_VALIDATORS = {
  status(tokens) {
    return tokens.every((t) => OPTION_SETS.status.has(t));
  },
  diff: validateGitDiff,
  log: validateGitLog,
  show: validateGitShow,
  branch: validateGitBranch,
  tag: validateGitTag,
  reflog: validateGitReflog,
  "rev-parse": validateGitRevParse,
  "ls-files": validateGitLsFiles,
  blame: validateGitBlame
};

function isSafePath(token, { dotOnly = false } = {}) {
  if (dotOnly) return token === ".";
  return (
    !token.startsWith("-") &&
    !token.startsWith("~") &&
    !token.split("/").includes("..") &&
    SAFE_TOKEN_RE.test(token)
  );
}

function isShortFlags(token, letters) {
  return new RegExp(`^-[${letters}]+$`).test(token);
}

export function isReadonlyContext(command) {
  if (typeof command !== "string") return false;
  // 不自动 trim：前后空白、连续空格在多处解释可能不同，直接视为不合规
  if (!command || command.length > MAX_LENGTH) return false;
  if (command !== command.trim() || command.includes("  ")) return false;
  if (!SAFE_TEXT_RE.test(command)) return false;

  const tokens = command.split(" ");
  if (tokens.some((t) => !t || t.length > 120)) return false;
  const [bin, ...rest] = tokens;

  if (bin === "pwd") return rest.length === 0;

  if (bin === "ls") {
    // 只允许当前目录，避免 ls ~/.ssh 之类的读取
    return rest.every((t) => isShortFlags(t, "alh1dA") || t === ".");
  }

  if (bin === "df") {
    return rest.every(
      (t, i) => isShortFlags(t, "hiPkT") || (i === rest.length - 1 && isSafePath(t))
    );
  }

  if (bin === "du") {
    let sawPath = false;
    for (let i = 0; i < rest.length; i++) {
      const t = rest[i];
      if (isShortFlags(t, "ahskc")) continue;
      if (/^--max-depth=[0-9]+$/.test(t)) continue;
      if (t === "-d") {
        if (!/^[0-9]+$/.test(rest[++i] ?? "")) return false;
        continue;
      }
      if (sawPath || !isSafePath(t)) return false;
      sawPath = true;
    }
    return true;
  }

  if (bin === "git") {
    const [sub, ...args] = rest;
    const validator = GIT_VALIDATORS[sub];
    if (!validator) return false;
    return validator(args);
  }

  return false;
}

// 用来给 lint 报错提供可维护的说明
export const READONLY_CONTEXT_HELP =
  "context 只允许只读白名单命令：git status/diff/log/show/branch/tag/reflog/rev-parse/ls-files/blame、ls、pwd、df、du；不支持管道、重定向、命令连接符或任意脚本";

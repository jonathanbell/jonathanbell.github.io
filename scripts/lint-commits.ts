import { execFileSync } from "node:child_process";
import fs from "node:fs";

/**
 * Check commit messages against Conventional Commits. Takes a message file (the
 * `commit-msg` hook) or a Git range:
 *
 * node scripts/lint-commits.ts .git/COMMIT_EDITMSG
 * node scripts/lint-commits.ts HEAD~1..HEAD
 */
const TYPES = "build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test";
const HEADER = new RegExp(
  `^(${TYPES})(\\(.+\\))?!?: [^\\s\\p{Lu}](.*[^\\s.])?$`,
  "u",
);
const MAX_LINE_LENGTH = 100;

// Lines that cannot be wrapped: URLs and `Name <email>` trailers.
const UNWRAPPABLE = /https?:\/\/\S|^[\w-]+: .*<\S+@\S+>$/;

// Messages written by Git, GitHub or Dependabot.
const GENERATED =
  /^(Merge (branch|commit|pull request|remote-tracking|tag)|[Rr]evert |[Rr]eapply |(amend|fixup|squash)!)|Signed-off-by: dependabot\[bot\]/;

// `git commit --verbose` puts the diff below this line.
const SCISSORS = /^. -+ >8 -+$/m;

const git = (args: string[], input?: string): string =>
  execFileSync("git", args, { encoding: "utf8", input });

const readMessages = (target: string): string[] => {
  if (!fs.existsSync(target)) {
    return git(["log", "--format=%B%x00", target]).split("\0").slice(0, -1);
  }

  const [message] = fs.readFileSync(target, "utf8").split(SCISSORS);
  return [git(["stripspace", "--strip-comments"], message)];
};

const lint = (message: string): string[] => {
  if (GENERATED.test(message)) return [];

  const [header, ...body] = message.split("\n");
  const errors: string[] = [];

  if (!HEADER.test(header)) {
    errors.push(
      `Header must be "type(scope): subject", with a lowercase subject and no trailing period. Types: ${TYPES}`,
    );
  }

  if (header.length > MAX_LINE_LENGTH) {
    errors.push(`Header is over ${MAX_LINE_LENGTH} characters`);
  }

  if (body.some((l) => l.length > MAX_LINE_LENGTH && !UNWRAPPABLE.test(l))) {
    errors.push(`Body has a line over ${MAX_LINE_LENGTH} characters`);
  }

  return errors;
};

const [target] = process.argv.slice(2);
if (!target) {
  console.error("Usage: node scripts/lint-commits.ts <message-file|range>");
  process.exit(1);
}

for (const message of readMessages(target).map((m) => m.trim())) {
  const errors = lint(message);
  if (errors.length === 0) continue;

  console.error(`✖ ${message.split("\n")[0]}\n  ${errors.join("\n  ")}`);
  process.exitCode = 1;
}

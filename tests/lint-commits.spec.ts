import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { expect, test } from "@playwright/test";

const LONG = "a".repeat(101);

const VALID = [
  "feat: add uses page",
  "fix(header)!: correct 2 links\n\nBody text.",
  `docs: link spec\n\nhttps://example.com/${LONG}`,
  "Merge branch 'main' into feature",
  `build(deps): bump astro\n\n${LONG}\n\nSigned-off-by: dependabot[bot] <support@github.com>`,
  "fix: drop comments\n\n# Please enter the commit message",
  `fix: cut diff\n# ------------------------ >8 ------------------------\n${LONG}`,
];

const INVALID = [
  "add uses page",
  "feature: add uses page",
  "feat add uses page",
  "feat: Add uses page",
  "feat: add uses page.",
  "feat: ",
  `feat: ${LONG}`,
  `feat: add uses page\n\n${LONG}`,
  "Merge the old page",
  "add page\n\nMerge branch 'main' into feature",
];

for (const [messages, status] of [
  [VALID, 0],
  [INVALID, 1],
] as const) {
  test(`commit lint exits ${status} for ${status ? "invalid" : "valid"} messages`, () => {
    const file = test.info().outputPath("message");
    fs.mkdirSync(test.info().outputDir, { recursive: true });

    for (const message of messages) {
      fs.writeFileSync(file, message);
      const result = spawnSync("node", ["scripts/lint-commits.ts", file]);
      expect(result.status, message).toBe(status);
    }
  });
}

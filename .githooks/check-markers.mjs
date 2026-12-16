import { execFileSync, spawnSync } from "node:child_process";

const check = spawnSync(
  "git",
  [
    "-c",
    "core.whitespace=-blank-at-eol,-blank-at-eof,-space-before-tab",
    "diff",
    "--cached",
    "--check",
  ],
  { encoding: "utf8", env: { ...process.env, LC_ALL: "C" } },
);
if (check.status === 0) process.exit(0);

// Git also flags a seven-character Setext heading underline. Only exempt
// that line in staged Markdown. Other diagnostics must still block the commit.
function heading(line) {
  const match = /^(.+\.md):(\d+): leftover conflict marker$/i.exec(line);
  if (!match) return false;
  const lines = execFileSync("git", ["show", ":" + match[1]], {
    encoding: "utf8",
  }).split(/\r?\n/);
  const index = Number(match[2]) - 1;
  return lines[index] === "=======" && !!lines[index - 1]?.trim();
}

if (
  check.status !== 2 ||
  check.stderr ||
  !check.stdout.trimEnd().split("\n").every(heading)
) {
  console.error(check.error ?? check.stderr + check.stdout);
  process.exit(1);
}

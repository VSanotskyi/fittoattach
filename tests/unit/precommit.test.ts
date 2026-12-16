import { execFileSync, spawnSync } from "node:child_process";
import {
  chmodSync,
  copyFileSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { expect, it } from "vitest";

// Exercise a real local remote and index, even when Vitest runs inside git commit.
it("rejects stale branches, failed fetches and unresolved conflicts, then accepts a resolved merge", () => {
  const root = mkdtempSync(join(tmpdir(), "fit-hook-"));
  const remote = join(root, "remote");
  const work = join(root, "work");
  const env = { ...process.env };
  for (const key of Object.keys(env))
    if (key.startsWith("GIT_")) delete env[key];
  env.GIT_CONFIG_GLOBAL = "/dev/null";
  env.GIT_CONFIG_NOSYSTEM = "1";
  env.PATH = root + ":" + env.PATH;
  const git = (cwd: string, ...args: string[]) =>
    execFileSync("git", args, {
      env,
      cwd,
      encoding: "utf8",
      stdio: "pipe",
    }).trim();
  function commit(cwd: string, content: string) {
    writeFileSync(join(cwd, "sample"), content);
    git(cwd, "add", "sample");
    git(
      cwd,
      "-c",
      "user.name=Test",
      "-c",
      "user.email=test@example.org",
      "commit",
      "-m",
      content,
    );
  }
  const hook = () =>
    spawnSync("sh", [".git/hooks/pre-commit"], {
      cwd: work,
      env,
      encoding: "utf8",
    });
  try {
    git(root, "init", "-b", "main", remote);
    commit(remote, "base");
    git(root, "clone", remote, work);
    git(work, "switch", "-c", "feature");
    commit(work, "local");
    for (const file of ["pre-commit", "pre-merge-commit", "check-markers.mjs"])
      copyFileSync(resolve(".githooks", file), join(work, ".git/hooks", file));
    const stub = join(root, "pnpm");
    writeFileSync(stub, "#!/bin/sh\nexit 0\n");
    chmodSync(stub, 0o755);
    expect(hook().status).toBe(0);
    git(work, "config", "user.name", "Test");
    git(work, "config", "user.email", "test@example.org");
    writeFileSync(join(work, "README.md"), "Heading\n=======\n");
    git(work, "add", "README.md");
    git(work, "commit", "-m", "valid heading");
    writeFileSync(join(work, "README.md"), "Heading\n=======\n>>>>>>> other\n");
    git(work, "add", "README.md");
    expect(hook().stderr).toContain("conflict markers");
    git(work, "restore", "--staged", "--worktree", "README.md");

    git(work, "branch", "stale", "main");
    writeFileSync(join(remote, "extra"), "new");
    git(remote, "add", "extra");
    git(
      remote,
      "-c",
      "user.name=Test",
      "-c",
      "user.email=test@example.org",
      "commit",
      "-m",
      "advance",
    );
    git(work, "fetch", "origin");
    git(work, "merge", "--no-ff", "origin/main", "-m", "sync");
    expect(git(work, "rev-parse", "HEAD^2")).toBe(
      git(remote, "rev-parse", "HEAD"),
    );
    git(work, "branch", "old-feature", "HEAD^1");
    git(work, "switch", "stale");
    expect(() =>
      git(work, "merge", "--no-ff", "old-feature", "-m", "stale merge"),
    ).toThrow(/missing commits/);
    git(work, "merge", "--abort");
    git(work, "switch", "feature");
    commit(remote, "upstream");
    writeFileSync(join(work, "staged"), "pending");
    git(work, "add", "staged");
    const before = git(work, "write-tree");
    const stale = hook();
    expect(stale.status).not.toBe(0);
    expect(stale.stderr).toContain("missing commits");
    expect(git(work, "write-tree")).toBe(before);
    git(work, "restore", "--staged", "staged");
    expect(() =>
      git(
        work,
        "-c",
        "user.name=Test",
        "-c",
        "user.email=test@example.org",
        "merge",
        "origin/main",
      ),
    ).toThrow();
    expect(git(work, "ls-files", "-u")).toContain("sample");
    expect(hook().stderr).toContain("Resolve conflicts");
    git(work, "add", "sample");
    const markers = hook();
    expect(markers.status).not.toBe(0);
    expect(markers.stderr).toContain("conflict markers");
    commit(work, "resolved");
    expect(git(work, "rev-parse", "HEAD^2")).toBe(
      git(remote, "rev-parse", "HEAD"),
    );
    // Simulate main advancing during the last pnpm command.
    writeFileSync(
      stub,
      `#!/bin/sh
if [ "$1" = test:all ]; then
  git -C ../remote -c user.name=Test -c user.email=test@example.org commit --quiet --allow-empty -m advanced
fi
`,
    );
    expect(hook().stderr).toContain("missing commits");
    git(work, "remote", "set-url", "origin", join(root, "missing"));
    const offline = hook();
    expect(offline.status).not.toBe(0);
    expect(offline.stderr).toContain("Cannot verify");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}, 30000);

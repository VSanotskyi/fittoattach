import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
const script = resolve("tests/release-sandbox.mjs");
const run = (...args: string[]) =>
  spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
let tmp: string;
let root: string;
const contents = (path: string) => readFileSync(path, "utf8").trim();
const state = () => contents(join(root, "state"));
const current = () => join(root, "stages", contents(join(root, "current")));
beforeEach(() => {
  tmp = mkdtempSync(join(tmpdir(), "release-sandbox-test-"));
  root = join(tmp, "store");
  for (const name of ["old", "new"]) {
    const dir = join(tmp, name);
    mkdirSync(join(dir, "_next/static"), { recursive: true });
    writeFileSync(join(dir, "index.html"), name);
    writeFileSync(join(dir, `_next/static/${name}.js`), name);
  }
  expect(run("init", root, join(tmp, "old"), join(tmp, "new")).status).toBe(0);
});
afterEach(() => rmSync(tmp, { recursive: true, force: true }));
describe("local release simulation", () => {
  it("blocks a missing gate and a held lock, then retains both assets through rollback", () => {
    expect(run("stage1", root).status).toBe(0);
    expect(contents(join(current(), "index.html"))).toBe("old");
    expect(run("promote", root).status).not.toBe(0);
    expect(state()).toBe("stage1");
    mkdirSync(join(root, "lock"));
    expect(run("promote", root, "SIMULATED-CONVERGENCE").status).not.toBe(0);
    expect(state()).toBe("stage1");
    rmSync(join(root, "lock"), { recursive: true });
    expect(run("promote", root, "SIMULATED-CONVERGENCE").status).toBe(0);
    expect(contents(join(current(), "index.html"))).toBe("new");
    expect(run("rollback", root).status).toBe(0);
    expect(state()).toBe("rolled-back");
    expect(contents(join(current(), "index.html"))).toBe("old");
    for (const name of ["old", "new"])
      expect(contents(join(current(), `_next/static/${name}.js`))).toBe(name);
  });
  it("refuses changed bytes and an interrupted intent", () => {
    expect(run("stage1", root).status).toBe(0);
    writeFileSync(join(root, "stages/stage2/index.html"), "corrupt");
    expect(run("promote", root, "SIMULATED-CONVERGENCE").status).not.toBe(0);
    expect(state()).toBe("stage1");
    expect(contents(join(current(), "index.html"))).toBe("old");
    writeFileSync(join(root, "state"), "intent-stage2\n");
    expect(run("promote", root, "SIMULATED-CONVERGENCE").status).not.toBe(0);
    expect(run("rollback", root).status).not.toBe(0);
    expect(state()).toBe("intent-stage2");
  });
});

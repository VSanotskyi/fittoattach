import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const script = resolve("scripts/stage-next-assets.mjs");
let root: string;
const put = (path: string, value: string) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, value);
};
const run = (dest = join(root, "release")) =>
  spawnSync(
    process.execPath,
    [script, join(root, "old"), join(root, "new"), dest],
    {
      encoding: "utf8",
    },
  );
const read = (path: string) => readFileSync(path, "utf8");

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "staged-assets-"));
  for (const version of ["old", "new"]) {
    const base = join(root, version);
    put(join(base, "index.html"), `${version} html`);
    put(join(base, "route", "index.html"), `${version} route`);
    put(join(base, "sw.js"), `${version} sw`);
    put(join(base, "_next/static/chunks/shared.js"), "same bytes");
    put(join(base, `_next/static/chunks/${version}.js`), `${version} chunk`);
  }
  put(join(root, "old/_next/static/chunks/retained.js"), "older chunk");
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe("staging Next assets", () => {
  it("keeps each release document and unions immutable assets in both stages", () => {
    expect(run().status).toBe(0);
    for (const [stage, version] of [
      ["stage1", "old"],
      ["stage2", "new"],
    ]) {
      const base = join(root, "release", stage);
      expect(read(join(base, "index.html"))).toBe(`${version} html`);
      expect(read(join(base, "route/index.html"))).toBe(`${version} route`);
      expect(read(join(base, "sw.js"))).toBe(`${version} sw`);
      for (const name of ["old", "new", "retained", "shared"]) {
        expect(existsSync(join(base, `_next/static/chunks/${name}.js`))).toBe(
          true,
        );
      }
      expect(read(join(base, "_next/static/chunks/old.js"))).toBe("old chunk");
      expect(read(join(base, "_next/static/chunks/new.js"))).toBe("new chunk");
    }
  });

  it("fails closed on a same-name static content collision", () => {
    put(join(root, "new/_next/static/chunks/shared.js"), "changed bytes");
    const result = run();
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("Static content collision");
    expect(existsSync(join(root, "release"))).toBe(false);
  });
  it("rejects file/directory collisions before writing output", () => {
    put(join(root, "old/_next/static/chunks/conflict"), "file");
    put(join(root, "new/_next/static/chunks/conflict/nested.js"), "file");
    const result = run();
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("file/directory collision");
    expect(existsSync(join(root, "release"))).toBe(false);
  });
  it("refuses symlinks, nested destinations, missing exports and existing output", () => {
    expect(run(join(root, "old/output")).status).not.toBe(0);
    mkdirSync(join(root, "release"));
    put(join(root, "release/keep"), "do not overwrite");
    expect(run().status).not.toBe(0);
    expect(read(join(root, "release/keep"))).toBe("do not overwrite");
    rmSync(join(root, "release"), { recursive: true });
    symlinkSync(join(root, "old/index.html"), join(root, "new/link"));
    expect(run().stderr).toContain("Unsupported entry");
    rmSync(join(root, "new/link"));
    rmSync(join(root, "new/index.html"));
    expect(run().stderr).toContain("Missing index.html");
    expect(existsSync(join(root, "release"))).toBe(false);
  });
});

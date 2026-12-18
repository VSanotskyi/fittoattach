import { spawnSync } from "node:child_process";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

describe("release manifest", () => {
  let root: string;
  let output: string;
  let manifest: string;
  const put = (path: string, content: string) => {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  };
  const run = (mode: string, tree = output, target = manifest) =>
    spawnSync(
      process.execPath,
      ["scripts/release-manifest.mjs", mode, tree, target],
      { encoding: "utf8" },
    );

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "release-manifest-"));
    output = join(root, "out");
    manifest = join(root, "manifest.json");
    put(join(output, "index.html"), "old HTML");
    put(join(output, "_next/static/chunk.js"), "chunk");
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it("records all file bytes and verifies a copied export without overwriting", () => {
    expect(run("create").status).toBe(0);
    const original = readFileSync(manifest, "utf8");
    expect(
      JSON.parse(original).files.map((file: { path: string }) => file.path),
    ).toEqual(["_next/static/chunk.js", "index.html"]);
    const copy = join(root, "copy");
    cpSync(output, copy, { recursive: true });
    expect(run("verify", copy).status).toBe(0);
    expect(run("create").status).not.toBe(0);
    expect(readFileSync(manifest, "utf8")).toBe(original);
  });

  it("detects changed bytes, additions and removals", () => {
    expect(run("create").status).toBe(0);
    put(join(output, "index.html"), "new HTML");
    expect(run("verify").status).not.toBe(0);
    put(join(output, "index.html"), "old HTML");
    put(join(output, "extra"), "x");
    expect(run("verify").status).not.toBe(0);
    unlinkSync(join(output, "extra"));
    unlinkSync(join(output, "_next/static/chunk.js"));
    expect(run("verify").status).not.toBe(0);
  });

  it("rejects symlinks, nested manifests and missing inputs", () => {
    expect(
      run("create", output, join(output, "manifest.json")).status,
    ).not.toBe(0);
    symlinkSync(join(output, "index.html"), join(output, "link"));
    expect(run("create").status).not.toBe(0);
    unlinkSync(join(output, "link"));
    expect(run("verify").status).not.toBe(0);
    expect(run("create", join(root, "missing")).status).not.toBe(0);
    symlinkSync(output, join(root, "alias"));
    expect(run("create", join(root, "alias")).status).not.toBe(0);
  });
});

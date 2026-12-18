import { createHash } from "node:crypto";
import {
  lstat,
  readFile,
  readdir,
  realpath,
  writeFile,
} from "node:fs/promises";
import {
  basename,
  dirname,
  isAbsolute,
  join,
  relative,
  resolve,
  sep,
} from "node:path";

async function inventory(root) {
  const files = [];
  async function walk(dir) {
    for (const name of (await readdir(dir)).sort()) {
      const path = join(dir, name);
      const info = await lstat(path);
      if (info.isDirectory()) {
        await walk(path);
      } else if (info.isFile()) {
        const bytes = await readFile(path);
        files.push({
          path: relative(root, path).split(sep).join("/"),
          size: bytes.length,
          sha256: createHash("sha256").update(bytes).digest("hex"),
        });
      } else {
        throw new Error(`Unsupported entry: ${path}`);
      }
    }
  }
  await walk(root);
  if (!files.length) throw new Error("Empty export");
  return JSON.stringify({ format: 1, files }, null, 2) + "\n";
}

async function main(mode, rootArg, manifestArg) {
  if (!["create", "verify"].includes(mode) || !rootArg || !manifestArg) {
    throw new Error(
      "Usage: node scripts/release-manifest.mjs create|verify EXPORT MANIFEST",
    );
  }
  const rootInput = resolve(rootArg);
  if (!(await lstat(rootInput)).isDirectory())
    throw new Error("Export must be a directory");
  const root = await realpath(rootInput);
  const manifestInput = resolve(manifestArg);
  const manifest = join(
    await realpath(dirname(manifestInput)),
    basename(manifestInput),
  );
  const rel = relative(root, manifest);
  if (
    rel === "" ||
    (rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel))
  ) {
    throw new Error("Manifest must be outside the export");
  }
  const actual = await inventory(root);
  if (mode === "create") {
    await writeFile(manifest, actual, { flag: "wx" });
    console.log(`Created ${manifest}`);
  } else {
    if (!(await lstat(manifest)).isFile())
      throw new Error("Manifest must be a file");
    if ((await readFile(manifest, "utf8")) !== actual)
      throw new Error("Export differs from manifest");
    console.log("Export matches manifest");
  }
}

try {
  if (process.argv.length !== 5)
    throw new Error("Expected mode, export and manifest");
  await main(...process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

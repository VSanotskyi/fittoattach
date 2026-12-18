import { cp, mkdir, readdir, readFile, realpath, stat } from "node:fs/promises";
import { basename, dirname, join, relative, resolve, sep } from "node:path";

// Build two release directories from exact, immutable export snapshots.
async function tree(root, prefix = "") {
  const files = new Set();
  const dirs = new Set();
  for (const entry of await readdir(join(root, prefix), {
    withFileTypes: true,
  })) {
    const name = join(prefix, entry.name);
    if (entry.isDirectory()) {
      dirs.add(name);
      const nested = await tree(root, name);
      for (const file of nested.files) files.add(file);
      for (const dir of nested.dirs) dirs.add(dir);
    } else if (entry.isFile()) files.add(name);
    else throw new Error(`Unsupported entry: ${join(root, name)}`);
  }
  return { files, dirs };
}

const inside = (parent, child) => {
  const rel = relative(parent, child);
  return rel === "" || (!rel.startsWith(`..${sep}`) && rel !== "..");
};

async function prepare(oldArg, nextArg, outputArg) {
  const old = await realpath(oldArg);
  const next = await realpath(nextArg);
  const outputPath = resolve(outputArg);
  const output = join(
    await realpath(dirname(outputPath)),
    basename(outputPath),
  );
  if (
    inside(old, next) ||
    inside(next, old) ||
    inside(old, output) ||
    inside(next, output)
  ) {
    throw new Error("Use distinct snapshots and an output outside both inputs");
  }
  for (const root of [old, next]) {
    if (!(await stat(root)).isDirectory())
      throw new Error(`Not a directory: ${root}`);
    const all = await tree(root); // Reject symlinks and special files.
    if (!all.files.has("index.html"))
      throw new Error(`Missing index.html: ${root}`);
  }
  const staticPath = join("_next", "static");
  const a = await tree(join(old, staticPath));
  const b = await tree(join(next, staticPath));
  if (!a.files.size || !b.files.size) throw new Error("Empty _next/static");
  for (const file of a.files) {
    if (b.dirs.has(file))
      throw new Error(`Static file/directory collision: ${file}`);
    if (b.files.has(file)) {
      const [left, right] = await Promise.all([
        readFile(join(old, staticPath, file)),
        readFile(join(next, staticPath, file)),
      ]);
      if (!left.equals(right))
        throw new Error(`Static content collision: ${file}`);
    }
  }
  for (const file of b.files) {
    if (a.dirs.has(file))
      throw new Error(`Static file/directory collision: ${file}`);
  }

  // mkdir without recursive refuses an existing output rather than overwriting it.
  await mkdir(output);
  const stage1 = join(output, "stage1");
  const stage2 = join(output, "stage2");
  await cp(old, stage1, { recursive: true, errorOnExist: true, force: false });
  await cp(next, stage2, { recursive: true, errorOnExist: true, force: false });
  for (const [source, target, files, existing] of [
    [next, stage1, b.files, a.files],
    [old, stage2, a.files, b.files],
  ]) {
    for (const file of files) {
      if (existing.has(file)) continue;
      const dest = join(target, staticPath, file);
      await mkdir(dirname(dest), { recursive: true });
      await cp(join(source, staticPath, file), dest, {
        errorOnExist: true,
        force: false,
      });
    }
  }
  console.log(`Prepared ${stage1} and ${stage2}; no deployment was performed.`);
}

if (process.argv.length !== 5) {
  console.error(
    "Usage: node scripts/stage-next-assets.mjs OLD_EXPORT NEW_EXPORT NEW_OUTPUT_DIR",
  );
  process.exitCode = 1;
} else {
  try {
    await prepare(...process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

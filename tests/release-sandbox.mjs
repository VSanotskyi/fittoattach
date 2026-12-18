// Local filesystem simulation only. This never contacts a deployment provider.
import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const [action, rootArg, ...args] = process.argv.slice(2);
if (!rootArg) throw new Error("sandbox root required");
const root = resolve(rootArg);
const scripts = join(dirname(fileURLToPath(import.meta.url)), "../scripts");
const run = (script, ...a) =>
  execFileSync(process.execPath, [join(scripts, script), ...a], {
    stdio: "inherit",
  });
const stage = (name) => join(root, "stages", name);
const manifest = (name) => join(root, `${name}.json`);
const atomic = (name, value) => {
  const tmp = join(root, `${name}.tmp`);
  writeFileSync(tmp, `${value}\n`, { flag: "wx" });
  renameSync(tmp, join(root, name));
};
const state = () => readFileSync(join(root, "state"), "utf8").trim();
const verify = (name) =>
  run("release-manifest.mjs", "verify", stage(name), manifest(name));
const transition = (expected, next, target) => {
  if (state() !== expected)
    throw new Error(`expected ${expected}, got ${state()}`);
  verify(target);
  atomic("state", `intent-${next}`);
  atomic("current", target);
  atomic("state", next);
};
if (action === "init") {
  if (args.length !== 2) throw new Error("init requires old and new exports");
  mkdirSync(root);
  run("stage-next-assets.mjs", args[0], args[1], join(root, "stages"));
  for (const name of ["stage1", "stage2"])
    run("release-manifest.mjs", "create", stage(name), manifest(name));
  atomic("state", "prepared");
} else {
  const lock = join(root, "lock");
  mkdirSync(lock);
  try {
    if (action === "stage1" && args.length === 0)
      transition("prepared", "stage1", "stage1");
    else if (
      action === "promote" &&
      args.length === 1 &&
      args[0] === "SIMULATED-CONVERGENCE"
    )
      transition("stage1", "stage2", "stage2");
    else if (action === "rollback" && args.length === 0)
      transition("stage2", "rolled-back", "stage1");
    else if (action === "status" && args.length === 0) console.log(state());
    else throw new Error("invalid action or simulated gate absent");
  } finally {
    rmSync(lock, { recursive: true });
  }
}

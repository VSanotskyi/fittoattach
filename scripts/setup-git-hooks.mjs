import { spawnSync } from "node:child_process";
import { realpathSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = realpathSync(fileURLToPath(new URL("../", import.meta.url)));
const git = (...args) =>
  spawnSync("git", args, { cwd: root, encoding: "utf8" });

function install() {
  if (["true", "1"].includes(process.env.CI ?? "")) return;

  const repository = git("rev-parse", "--show-toplevel");
  if (
    repository.status !== 0 ||
    realpathSync(repository.stdout.trim()) !== root
  )
    return;

  const existing = git("config", "--get", "core.hooksPath");
  if (existing.status === 0) {
    if (existing.stdout.trim() !== ".githooks") {
      console.warn(
        "Existing core.hooksPath left unchanged. See README.md to enable the Fit to Attach checks.",
      );
    }
    return;
  }
  if (existing.status !== 1)
    throw new Error("Could not read Git hook configuration.");

  const legacy = git("rev-parse", "--git-path", "hooks");
  if (legacy.status !== 0)
    throw new Error("Could not locate Git's hooks directory.");
  const legacyHooks = readdirSync(resolve(root, legacy.stdout.trim()), {
    throwIfNoEntry: false,
  });
  if (
    legacyHooks?.some(
      (name) => !name.endsWith(".sample") && !name.startsWith("."),
    )
  ) {
    console.warn(
      "Existing Git hooks left unchanged. See README.md to enable the Fit to Attach checks.",
    );
    return;
  }

  const result = git("config", "--local", "core.hooksPath", ".githooks");
  if (result.status !== 0)
    throw new Error(result.stderr || "Could not set core.hooksPath.");
  console.log("Enabled Fit to Attach Git hooks.");
}

install();

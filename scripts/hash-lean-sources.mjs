import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// These fix the versions of Lean and mathlib.
const PROJECT_FILES = ["lean-toolchain", "lakefile.toml", "lake-manifest.json"];

/** Paths of the .lean and project files under `dir`, relative to it, with `/` separators. */
function sourceFiles(dir, prefix = "") {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = prefix + entry.name;
    if (entry.isDirectory()) {
      return entry.name === ".lake" ? [] : sourceFiles(join(dir, entry.name), `${path}/`);
    }
    return entry.name.endsWith(".lean") || PROJECT_FILES.includes(path) ? [path] : [];
  });
}

/** SHA-256 (hex) over the project files and every .lean file outside .lake/, in sorted path order. */
export function hashLeanSources(leanDir) {
  const hash = createHash("sha256");
  for (const path of sourceFiles(leanDir).sort()) {
    hash.update(`${path}\0`).update(readFileSync(join(leanDir, path))).update("\0");
  }
  return hash.digest("hex");
}

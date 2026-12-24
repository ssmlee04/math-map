import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** Paths of the .lean files under `dir`, relative to it, with `/` separators. */
function leanFiles(dir, prefix = "") {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = prefix + entry.name;
    if (entry.isDirectory()) {
      return entry.name === ".lake" ? [] : leanFiles(join(dir, entry.name), `${path}/`);
    }
    return entry.name.endsWith(".lean") ? [path] : [];
  });
}

/** SHA-256 (hex) over every .lean file outside .lake/, in sorted path order. */
export function hashLeanSources(leanDir) {
  const hash = createHash("sha256");
  for (const path of leanFiles(leanDir).sort()) {
    hash.update(`${path}\0`).update(readFileSync(join(leanDir, path))).update("\0");
  }
  return hash.digest("hex");
}

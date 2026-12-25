// Builds the Lean project and writes data/graph.json. Usage: node scripts/export.mjs
import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { hashLeanSources } from "./hash-lean-sources.mjs";
import { hasPages } from "./has-pages.mjs";

const leanDir = fileURLToPath(new URL("../lean", import.meta.url));
const graphFile = fileURLToPath(new URL("../data/graph.json", import.meta.url));
const tempFile = `${graphFile}.tmp`;
// After a successful run it has already been renamed.
process.on("exit", () => rmSync(tempFile, { force: true }));

function lake(...args) {
  const { status, error } = spawnSync("lake", args, { cwd: leanDir, stdio: "inherit" });
  if (error) console.error(`cannot run lake: ${error.message}`);
  if (status !== 0) process.exit(1);
}

/** Fails if a module with pages is not imported in MathMap.lean: its pages would be left out. */
function checkImports() {
  const root = readFileSync(`${leanDir}/MathMap.lean`, "utf8");
  const imported = new Set([...root.matchAll(/^import (\S+)/gm)].map((match) => match[1]));
  const missing = readdirSync(`${leanDir}/MathMap`).filter(
    (file) =>
      file.endsWith(".lean") &&
      hasPages(readFileSync(`${leanDir}/MathMap/${file}`, "utf8")) &&
      !imported.has(`MathMap.${file.slice(0, -".lean".length)}`),
  );
  for (const file of missing) {
    console.error(`lean/MathMap/${file} has pages but is not imported in lean/MathMap.lean`);
  }
  if (missing.length > 0) process.exit(1);
}

checkImports();
// Hashed first, so that a source edited during the build leaves the export stale.
const sourceHash = hashLeanSources(leanDir);
mkdirSync(fileURLToPath(new URL("../data", import.meta.url)), { recursive: true });
lake("build");
lake("exe", "export", tempFile);

const { pages } = JSON.parse(readFileSync(tempFile, "utf8"));
writeFileSync(tempFile, `${JSON.stringify({ sourceHash, pages }, null, 2)}\n`);
renameSync(tempFile, graphFile);

// Builds the Lean project and writes data/graph.json. Usage: node scripts/export.mjs
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { hashLeanSources } from "./hash-lean-sources.mjs";

const leanDir = fileURLToPath(new URL("../lean", import.meta.url));
const graphFile = fileURLToPath(new URL("../data/graph.json", import.meta.url));

function lake(...args) {
  const { status, error } = spawnSync("lake", args, { cwd: leanDir, stdio: "inherit" });
  if (error) console.error(`cannot run lake: ${error.message}`);
  if (status !== 0) process.exit(1);
}

mkdirSync(fileURLToPath(new URL("../data", import.meta.url)), { recursive: true });
lake("build");
lake("exe", "export", "../data/graph.json");

const { pages } = JSON.parse(readFileSync(graphFile, "utf8"));
const graph = { sourceHash: hashLeanSources(leanDir), pages };
writeFileSync(graphFile, `${JSON.stringify(graph, null, 2)}\n`);

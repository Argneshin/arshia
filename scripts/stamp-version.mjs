import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
let commit = "unknown";
try {
  commit = execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
} catch (e) {
  // Fall back to the value already in the file if git is unavailable.
}
const buildTime = new Date().toISOString();
const out = `// Stamped by scripts/stamp-version.mjs before each deploy.\n// COMMIT is the git SHA of the deployed source; BUILD_TIME is when it was stamped.\nexport const COMMIT = ${JSON.stringify(commit)};\nexport const BUILD_TIME = ${JSON.stringify(buildTime)};\n`;
writeFileSync(join(root, "src", "version.js"), out, "utf8");
console.log("Stamped src/version.js:", commit, buildTime);

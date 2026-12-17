// Checks the synced data the app depends on (run `npm run sync` first):
// - every chapter in site.json exists in src/data/manual/
// - every endpoint doc reference (file#anchor) resolves to a heading id the viewer generates
// Exit 1 on any failure, so a MIDAS-API format change is caught before a build ships.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { anchorsOf } from "../src/slug.js";

const data = join(resolve(dirname(fileURLToPath(import.meta.url)), ".."), "src", "data");
if (!existsSync(join(data, "site.json"))) {
  console.error("src/data/site.json missing. Run `npm run sync` first.");
  process.exit(1);
}
const site = JSON.parse(readFileSync(join(data, "site.json"), "utf8"));
const anchors = new Map();
const anchorsFor = (file) => {
  if (!anchors.has(file)) {
    const path = join(data, "manual", file);
    anchors.set(file, existsSync(path) ? new Set(anchorsOf(readFileSync(path, "utf8"))) : null);
  }
  return anchors.get(file);
};

const problems = [];
for (const c of site.chapters) if (!anchorsFor(c.file)) problems.push(`chapter file missing: ${c.file}`);
let refs = 0;
for (const ep of site.endpoints) {
  for (const a of ep.a) {
    for (const ref of a.d) {
      refs++;
      const [file, anchor] = ref.split("#");
      const set = anchorsFor(file);
      if (!set) problems.push(`${ep.e}: file missing ${file}`);
      else if (anchor && !set.has(anchor)) problems.push(`${ep.e}: anchor not found ${ref}`);
    }
  }
}

console.log(`chapters ${site.chapters.length}, endpoints ${site.endpoints.length}, doc refs ${refs}, problems ${problems.length}`);
for (const p of problems.slice(0, 30)) console.log("  " + p);
process.exit(problems.length ? 1 : 0);

// The second manual (Civil Designer): kept apart from the NX manual, and optional.
// The tests over synced data run when `npm run sync` found docs/civil-designer.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { MANUALS, availableManuals, imageSrc, manualFiles } from "../src/manuals.js";
import { resolveManualLink } from "../src/links.js";
import { search } from "../src/search.js";
import { checkData } from "./check-data.mjs";

const read = (path) => {
  const url = new URL(`../src/${path}`, import.meta.url);
  return existsSync(url) ? JSON.parse(readFileSync(url, "utf8")) : null;
};
const source = read("data/source.json");
const skip = !source?.civilDesigner && "no Civil Designer manual synced";

test("without the folder only the NX manual is offered", () => {
  assert.deepEqual(availableManuals(null), ["nx"]);
  assert.deepEqual(availableManuals({ files: [] }), ["nx"]);
  assert.deepEqual(availableManuals({ civilDesigner: null }), ["nx"]);
  assert.deepEqual(availableManuals({ civilDesigner: { files: [], images: [] } }), ["nx", "civil-designer"]);
  assert.deepEqual(manualFiles({ files: ["a.md"], civilDesigner: null }, "civil-designer"), []);
});

test("links and images stay inside their manual", () => {
  assert.deepEqual(resolveManualLink("101_DB.md#db-node", "", "001_DOC.md", "civil-designer"),
    { file: "101_DB.md", lang: "", anchor: "db-node" });
  assert.equal(resolveManualLink("../manual/001_DOC.md", "", "001_DOC.md", "civil-designer"), null);
  assert.equal(resolveManualLink("../civil-designer/001_DOC.md", "", "001_DOC.md"), null);
  assert.equal(imageSrc(MANUALS["civil-designer"], "images/a.png"), "data/civil-designer/images/a.png");
  assert.equal(imageSrc(MANUALS["civil-designer"], "https://x.test/a.png"), "https://x.test/a.png");
});

test("synced manuals: chapters, anchors, links and images resolve", { skip: !source && "run npm run sync" }, () => {
  const results = checkData();
  assert.deepEqual(results.map((r) => r.id), availableManuals(source));
  for (const r of results) assert.deepEqual(r.problems, [], r.id);
});

test("search returns only the selected manual's entries", { skip }, () => {
  const node = (id) => {
    const site = read(`${MANUALS[id].base}site.json`);
    const { list } = search(site.endpoints, "node");
    for (const ep of list) assert.ok(site.endpoints.includes(ep));
    const files = new Set(manualFiles(source, id));
    for (const ep of list) for (const a of ep.a) for (const ref of a.d) assert.ok(files.has(ref.split("#")[0]), `${id} ${ref}`);
    return list.find((ep) => ep.e === "DB/NODE");
  };
  const nx = node("nx");
  const cd = node("civil-designer");
  assert.ok(nx && cd);
  assert.notDeepEqual(nx.a, cd.a);
});

test("every Civil Designer area has a chip, a chapter group and endpoints", { skip }, () => {
  const site = read("data/civil-designer/site.json");
  const chips = MANUALS["civil-designer"].areas.map(([, chip]) => chip);
  for (const ep of site.endpoints) assert.ok(chips.includes(ep.e.split("/")[0]), ep.e);
  for (const c of site.chapters) assert.ok(MANUALS["civil-designer"].groups.some(([, re]) => re.test(c.file)), c.file);
  const html = readFileSync(new URL("../src/index.html", import.meta.url), "utf8");
  for (const chip of chips) assert.ok(html.includes(`data-prefix="${chip}"`), chip);
});

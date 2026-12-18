// Link resolution inside manual files (src/links.js) and section-id anchors (src/slug.js).
import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveManualLink } from "../src/links.js";
import { anchorsOf, createSlugger } from "../src/slug.js";

test("links from canonical chapters", () => {
  assert.deepEqual(resolveManualLink("105_DB_Static_Loads.md#db-bmld", "", "101_DB_Project_Structure.md"),
    { file: "105_DB_Static_Loads.md", lang: "", anchor: "db-bmld" });
  assert.deepEqual(resolveManualLink("#contents", "", "105_DB_Static_Loads.md"),
    { file: "105_DB_Static_Loads.md", lang: "", anchor: "contents" });
  assert.equal(resolveManualLink("../MULTILINGUAL_PLAN.md", "", "001_DOC.md"), null);
});

test("links from translated chapters", () => {
  assert.deepEqual(resolveManualLink("105_DB_Static_Loads.md#db-bmld", "zh-CN", "101_DB_Project_Structure.md"),
    { file: "105_DB_Static_Loads.md", lang: "zh-CN", anchor: "db-bmld" });
  assert.deepEqual(resolveManualLink(".././502_Design_RC_KDS41202022.md#design-rc-drc", "zh-CN", "406_POST_Design.md"),
    { file: "502_Design_RC_KDS41202022.md", lang: "", anchor: "design-rc-drc" });
  assert.deepEqual(resolveManualLink("../jp_only.json", "en", "001_DOC.md"),
    { file: "jp_only.json", lang: "", anchor: "" });
  assert.equal(resolveManualLink("../../scripts/x.py", "en", "001_DOC.md"), null);
});

test("section ids win over slugs; suffixes count headings without the tag", () => {
  const md = [
    "## 4. `/db/BMLD` — Beam Loads<a id=\"db-bmld\"></a>",
    "### Input URI",
    "### Input URI<a id=\"x-uri\"></a>",
    "### Input URI",
    "```",
    "## not a heading",
    "```",
  ].join("\n");
  assert.deepEqual(anchorsOf(md), ["db-bmld", "input-uri", "x-uri", "input-uri-2"]);
  const next = createSlugger();
  assert.equal(next("## 목차<a id=\"contents\"></a>"), "contents");
  assert.equal(next("## 목차"), "목차-1");
});

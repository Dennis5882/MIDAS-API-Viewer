import assert from "node:assert/strict";
import { test } from "node:test";
import { anchorsOf, slug } from "../src/slug.js";
import { search } from "../src/search.js";

test("slug matches GitHub/build_index.py anchors", () => {
  assert.equal(slug("## 4. /db/BMLD — Beam Loads"), "4-dbbmld--beam-loads");
  assert.equal(slug("## 전체 워크플로우 예제"), "전체-워크플로우-예제");
  assert.equal(slug("### `ELEM_LIST` 사용"), "elem_list-사용");
});

test("repeated headings get -1, -2 and fenced lines are skipped", () => {
  const md = "# A\n## Same\n```\n## Same\n```\n## Same\n## Same";
  assert.deepEqual(anchorsOf(md), ["a", "same", "same-1", "same-2"]);
});

const EP = [
  { e: "DB/NODE", m: ["GET"], a: [{ t: "Node", s: "current", k: ["X", "Y"], d: [] }] },
  { e: "DB/ELEM", m: ["GET"], a: [{ t: "Element", s: "current", k: ["NODE"], d: [] }] },
  { e: "RATING/PSC/X", m: ["POST"], a: [{ t: "Rating", s: "current", k: [], d: [] }] },
  { e: "DB/OLD", m: ["GET"], a: [{ t: "Old node", s: "legacy", k: [], d: [] }] },
];

test("URI match ranks above key match", () => {
  const { list } = search(EP, "node");
  assert.deepEqual(list.map((e) => e.e), ["DB/NODE", "DB/ELEM"]);
});

test("legacy articles only match when shown", () => {
  assert.equal(search(EP, "old node").list.length, 0);
  assert.equal(search(EP, "old node", { showLegacy: true }).list[0].e, "DB/OLD");
});

test("prefix filter covers RATING under DESIGN chip", () => {
  const { list } = search(EP, "", { prefixes: new Set(["DESIGN", "RATING"]) });
  assert.deepEqual(list.map((e) => e.e), ["RATING/PSC/X"]);
});

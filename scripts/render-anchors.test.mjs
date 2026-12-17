// The viewer renders headings with marked; their ids must equal the anchors that
// MIDAS-API's index (site.json) links to. Runs over the synced chapters when present.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { Marked } from "marked";
import { anchorsOf, createSlugger } from "../src/slug.js";

const dir = new URL("../src/data/manual/", import.meta.url);

test("rendered heading ids equal reference anchors", { skip: !existsSync(dir) && "run npm run sync" }, () => {
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".md"))) {
    const md = readFileSync(new URL(file, dir), "utf8");
    const next = createSlugger();
    const ids = [];
    const renderer = {
      heading({ tokens, depth, raw }) {
        ids.push(next(raw.replace(/\n[\s\S]*$/, "")));
        return `<h${depth}>${this.parser.parseInline(tokens)}</h${depth}>`;
      },
    };
    new Marked({ gfm: true, renderer }).parse(md);
    assert.deepEqual(ids, anchorsOf(md), file);
  }
});

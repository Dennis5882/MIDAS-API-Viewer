// The viewer renders headings with marked; their ids must equal the anchors that
// MIDAS-API's index (site.json) links to. Runs over the synced chapters when present.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { Marked } from "marked";
import { anchorsOf, createSlugger } from "../src/slug.js";

const dir = new URL("../src/data/manual/", import.meta.url);

// Canonical chapters plus every translated folder (src/data/manual/<lang>/), and the Civil
// Designer chapters when synced.
const manualFiles = () => {
  const out = [];
  const designer = new URL("../src/data/civil-designer/", import.meta.url);
  if (existsSync(designer)) for (const f of readdirSync(designer)) if (f.endsWith(".md")) out.push(new URL(f, designer));
  for (const d of readdirSync(dir, { withFileTypes: true })) {
    if (d.isFile() && d.name.endsWith(".md")) out.push(new URL(d.name, dir));
    else if (d.isDirectory()) {
      const sub = new URL(d.name + "/", dir);
      for (const f of readdirSync(sub)) if (f.endsWith(".md")) out.push(new URL(f, sub));
    }
  }
  return out;
};

test("rendered heading ids equal reference anchors", { skip: !existsSync(dir) && "run npm run sync" }, () => {
  for (const file of manualFiles()) {
    const md = readFileSync(file, "utf8");
    const next = createSlugger();
    const ids = [];
    const renderer = {
      heading({ tokens, depth, raw }) {
        ids.push(next(raw.replace(/\n[\s\S]*$/, "")));
        return `<h${depth}>${this.parser.parseInline(tokens)}</h${depth}>`;
      },
    };
    new Marked({ gfm: true, renderer }).parse(md);
    assert.deepEqual(ids, anchorsOf(md), file.pathname);
  }
});

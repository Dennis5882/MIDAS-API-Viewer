// Timing of src/app.js: switching manuals, changing the language and opening pages while files
// are still loading. app.js runs against a stand-in DOM (no extra dependency) and a fetch whose
// responses can be held back. Needs src/vendor/ (`npm run sync`).
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";

const vendor = new URL("../src/vendor/purify.es.mjs", import.meta.url);
const skip = !existsSync(vendor) && "run npm run sync";

const endpoint = (file) => ({ e: "DB/NODE", m: ["GET"], a: [{ id: "db-node", t: "Node", l: "zh-cn", s: "current", k: [], d: [`${file}#db-node`] }] });
const site = (file, extra = {}) => ({
  chapters: [{ file: "001_DOC.md", name: "DOC" }, { file, name: "DB" }],
  translations: {},
  endpoints: [endpoint(file)],
  ...extra,
});
const FILES = {
  "data/site.json": JSON.stringify(site("102_DB.md")),
  "data/source.json": JSON.stringify({
    commit: "0000000", date: "2026-01-01", files: ["001_DOC.md", "102_DB.md"], translated: {},
    civilDesigner: { files: ["001_DOC.md", "101_DB.md"], images: [] },
  }),
  "data/app.json": JSON.stringify({ version: "0.0.0", date: "", notes: [] }),
  "data/manual/001_DOC.md": "# NX DOC",
  "data/manual/102_DB.md": '# NX DB\n\n## Node<a id="db-node"></a>',
  "data/civil-designer/site.json": JSON.stringify(site("101_DB.md", { product: "midas Civil Designer", baseUrl: "https://example.invalid/cdn" })),
  "data/civil-designer/001_DOC.md": "# CD DOC",
  "data/civil-designer/101_DB.md": '# CD DB\n\n## Node<a id="db-node"></a>',
};

function element() {
  const listeners = {};
  const attrs = {};
  const children = {};
  return {
    hidden: false, value: "", checked: false, innerHTML: "", textContent: "", title: "", lang: "", scrollTop: 0,
    dataset: {}, style: { setProperty() {} },
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    addEventListener(type, fn) { (listeners[type] ??= []).push(fn); },
    emit(type, event = {}) { for (const fn of listeners[type] || []) fn({ preventDefault() {}, ...event }); },
    querySelector(selector) { return (children[selector] ??= element()); },
    querySelectorAll: () => [],
    get parentElement() { return (children.parent ??= element()); },
    setAttribute(name, value) { attrs[name] = String(value); },
    getAttribute: (name) => attrs[name] ?? null,
    removeAttribute(name) { delete attrs[name]; if (name === "lang") this.lang = ""; },
    getBoundingClientRect: () => ({ top: 0, left: 0, width: 400 }),
    focus() {}, select() {}, remove() {}, showModal() {}, close() {},
    closest: () => null, scrollIntoView() {},
    append(...nodes) { this.nodes = nodes; },
  };
}

const target = (dataset) => ({ target: { closest: () => ({ dataset, classList: element().classList }) } });
const settle = () => new Promise((r) => setTimeout(r, 20));
let run = 0;

async function start({ stored = {} } = {}) {
  const els = new Map();
  const byId = (id) => els.get(id) || els.set(id, element()).get(id);
  const menu = element();
  const storage = new Map(Object.entries({ lang: "en", ...stored }));
  const gates = new Map();
  const failing = new Set();
  const doc = element();
  Object.assign(doc, {
    documentElement: element(), body: element(), activeElement: null,
    getElementById: byId,
    querySelector: (s) => (s === "#doc .endpoint" ? (byId("doc").innerHTML.includes('class="endpoint"') ? element() : null) : byId(s)),
    querySelectorAll: (s) => (s === "#menubar .menu" ? [menu] : []),
  });
  const globals = {
    document: doc,
    window: { matchMedia: () => ({ matches: false }), addEventListener() {}, open() {}, innerWidth: 1200 },
    matchMedia: () => ({ matches: false }),
    navigator: { userAgent: "Windows", language: "en" },
    history: { pushState() {}, back() {}, state: null },
    localStorage: { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v) },
    fetch: async (url) => {
      await gates.get(url)?.promise;
      const body = FILES[url];
      if (failing.has(url) || body === undefined) return { ok: false, status: 404 };
      return { ok: true, status: 200, text: async () => body, json: async () => JSON.parse(body) };
    },
  };
  for (const [name, value] of Object.entries(globals)) Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  const { default: DOMPurify } = await import(vendor.href);
  DOMPurify.sanitize = (html) => html; // no real DOM here; sanitizing is not what is under test
  await import(new URL(`../src/app.js?run=${++run}`, import.meta.url).href);
  await settle();

  const command = (dataset) => menu.querySelector(".menu-pop").emit("click", target(dataset));
  return {
    $: byId,
    failing,
    stored: () => storage.get("manual") ?? "nx",
    shown: () => (byId("manual-name").textContent === "Civil Designer" ? "civil-designer" : "nx"),
    choose: (manual) => command({ cmd: "manual", manual }),
    language: (lang) => command({ cmd: "lang", lang }),
    openChapter: (file) => byId("chapters").emit("click", target({ file })),
    openEndpoint: () => {
      byId("q").value = "node";
      byId("legacy").emit("change");
      byId("results").onclick(target({ i: "0" }));
    },
    hold(url) {
      let release;
      gates.set(url, { promise: new Promise((r) => { release = r; }) });
      return async () => { gates.delete(url); release(); await settle(); };
    },
  };
}

const CD_SITE = "data/civil-designer/site.json";

test("choosing NX again cancels a pending switch", { skip }, async () => {
  const app = await start();
  const release = app.hold(CD_SITE);
  app.choose("civil-designer");
  app.choose("nx");
  await release();
  assert.equal(app.shown(), "nx");
  assert.equal(app.stored(), "nx");
});

test("Designer, NX, Designer in quick succession ends on Designer", { skip }, async () => {
  const app = await start();
  const release = app.hold(CD_SITE);
  app.choose("civil-designer");
  app.choose("nx");
  app.choose("civil-designer");
  await release();
  assert.equal(app.shown(), "civil-designer");
  assert.equal(app.stored(), "civil-designer");
});

test("choosing the current manual does not cancel a chapter being opened", { skip }, async () => {
  const app = await start();
  const release = app.hold("data/manual/001_DOC.md");
  app.openChapter("001_DOC.md");
  app.choose("nx");
  await release();
  assert.match(app.$("doc").innerHTML, /NX DOC/);
});

test("a language change while an endpoint loads keeps that endpoint", { skip }, async () => {
  const app = await start();
  app.openChapter("001_DOC.md");
  await settle();
  const release = app.hold("data/manual/102_DB.md");
  app.openEndpoint();
  app.language("ko");
  await release();
  assert.match(app.$("doc").innerHTML, /class="endpoint"/);
  assert.match(app.$("doc").innerHTML, /NX DB/);
  assert.doesNotMatch(app.$("doc").innerHTML, /NX DOC/);
});

test("a language change while a chapter loads keeps that chapter", { skip }, async () => {
  const app = await start();
  app.openChapter("001_DOC.md");
  await settle();
  const release = app.hold("data/manual/102_DB.md");
  app.openChapter("102_DB.md");
  app.language("ko");
  await release();
  assert.match(app.$("doc").innerHTML, /NX DB/);
});

test("a failed switch says so, stays put, is not stored and can be retried", { skip }, async () => {
  const app = await start();
  app.failing.add(CD_SITE);
  app.choose("civil-designer");
  await settle();
  assert.equal(app.shown(), "nx");
  assert.equal(app.stored(), "nx");
  assert.equal(app.$("notice").hidden, false);
  assert.match(app.$("notice").innerHTML, /Could not load Civil Designer/);
  app.failing.delete(CD_SITE);
  app.choose("civil-designer");
  await settle();
  assert.equal(app.shown(), "civil-designer");
  assert.equal(app.stored(), "civil-designer");
  assert.equal(app.$("notice").hidden, true);
});

for (const [what, act] of [
  ["a language change", (app) => app.language("ko")],
  ["opening a chapter", (app) => app.openChapter("102_DB.md")],
]) {
  test(`${what} during a pending switch does not cancel it`, { skip }, async () => {
    const app = await start();
    app.openChapter("001_DOC.md");
    await settle();
    const release = app.hold(CD_SITE);
    app.choose("civil-designer");
    act(app);
    await settle();
    assert.equal(app.stored(), app.shown()); // nothing stored ahead of the screen
    await release();
    assert.equal(app.shown(), "civil-designer");
    assert.equal(app.stored(), "civil-designer");
    assert.doesNotMatch(app.$("doc").innerHTML, /NX /);
  });
}

test("NX server addresses: China first in Simplified Chinese only, also after a language change", { skip }, async () => {
  const app = await start({ stored: { lang: "zh-CN" } });
  const order = () => app.$("base-nx").nodes;
  const global = app.$("base-global");
  const china = app.$("base-cn");
  assert.deepEqual(order(), [china, global]);
  for (const lang of ["ko", "en", "zh-TW"]) {
    app.language(lang);
    assert.equal(order()[0], global, lang);
    app.language("zh-CN");
    assert.equal(order()[0], china, lang);
  }
});

test("the stored manual is reopened; if it fails to load, NX shows with a notice", { skip }, async () => {
  const ok = await start({ stored: { manual: "civil-designer" } });
  assert.equal(ok.shown(), "civil-designer");
  const body = FILES[CD_SITE];
  delete FILES[CD_SITE];
  try {
    const failed = await start({ stored: { manual: "civil-designer" } });
    assert.equal(failed.shown(), "nx");
    assert.match(failed.$("notice").innerHTML, /Could not load Civil Designer/);
    assert.equal(failed.stored(), "civil-designer"); // the preference is kept for next time
  } finally {
    FILES[CD_SITE] = body;
  }
});

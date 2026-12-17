import { Marked } from "./vendor/marked.esm.js";
import DOMPurify from "./vendor/purify.es.mjs";
import { createSlugger } from "./slug.js";
import { search } from "./search.js";

const REPO_BLOB = "https://github.com/Dennis5882/MIDAS-API/blob/main";
const SUPPORT = "https://support.midasuser.com/hc/";
const OFFICIAL = "https://support.midasuser.com/hc/en-us/articles/33016922742937-MIDAS-API-Online-Manual";
const RESULT_LIMIT = 100;
// Heading ids carry a prefix so a heading such as "Title" cannot clobber a DOM property.
const ID_PREFIX = "h-";

const I18N = {
  ko: {
    unofficial: "비공식 참조본", language: "언어",
    "tab.results": "검색 결과", "tab.chapters": "챕터",
    "welcome.title": "MIDAS NX Open API JSON 매뉴얼",
    "welcome.body": "왼쪽에서 엔드포인트 URI, Key, 제목을 영어로 검색하거나 챕터를 고르세요. 인터넷 없이 동작하며, 공식 원문 링크는 브라우저로 열립니다.",
    footer: `MIDAS 공식 온라인 매뉴얼을 정리한 비공식 참조본입니다. 원문의 권리는 MIDASIT에 있습니다. 정본은 <a href="${OFFICIAL}">공식 매뉴얼</a>을 확인하세요.`,
    source: "데이터 {commit} · {date}",
    "group.DOC": "DOC", "group.DB": "DB · 모델 입력", "group.OPE": "OPE · 기능 실행", "group.VIEW": "VIEW · 화면",
    "group.POST": "POST · 해석 결과", "group.DESIGN": "설계 · 평가", "group.OTHER": "기타",
  },
  en: {
    unofficial: "Unofficial", language: "Language",
    "tab.results": "Results", "tab.chapters": "Chapters",
    "welcome.title": "MIDAS NX Open API JSON manual",
    "welcome.body": "Search an endpoint URI, key or title on the left, or pick a chapter. Works offline; official article links open in your browser.",
    footer: `Unofficial reference compiled from the MIDAS online manual. Original content © MIDASIT. Check the <a href="${OFFICIAL}">official manual</a> for the authoritative text.`,
    source: "Data {commit} · {date}",
    "group.DOC": "DOC", "group.DB": "DB · Model input", "group.OPE": "OPE · Operations", "group.VIEW": "VIEW · Display",
    "group.POST": "POST · Results", "group.DESIGN": "Design · Rating", "group.OTHER": "Other",
  },
  "zh-TW": {
    unofficial: "非官方參考版", language: "語言",
    "tab.results": "搜尋結果", "tab.chapters": "章節",
    "welcome.title": "MIDAS NX Open API JSON 手冊",
    "welcome.body": "在左側以英文搜尋端點 URI、Key 或標題，或選擇章節。可離線使用，官方文章連結會以瀏覽器開啟。",
    footer: `本工具整理自 MIDAS 官方線上手冊，為非官方參考版，原文權利歸 MIDASIT 所有。正式內容請以<a href="${OFFICIAL}">官方手冊</a>為準。`,
    source: "資料 {commit} · {date}",
    "group.DOC": "DOC", "group.DB": "DB · 模型輸入", "group.OPE": "OPE · 功能操作", "group.VIEW": "VIEW · 顯示",
    "group.POST": "POST · 分析結果", "group.DESIGN": "設計 · 評估", "group.OTHER": "其他",
  },
  "zh-CN": {
    unofficial: "非官方参考版", language: "语言",
    "tab.results": "搜索结果", "tab.chapters": "章节",
    "welcome.title": "MIDAS NX Open API JSON 手册",
    "welcome.body": "在左侧用英文搜索端点 URI、Key 或标题，或选择章节。可离线使用，官方文章链接会在浏览器中打开。",
    footer: `本工具整理自 MIDAS 官方在线手册，为非官方参考版，原文权利归 MIDASIT 所有。正式内容请以<a href="${OFFICIAL}">官方手册</a>为准。`,
    source: "数据 {commit} · {date}",
    "group.DOC": "DOC", "group.DB": "DB · 模型输入", "group.OPE": "OPE · 功能操作", "group.VIEW": "VIEW · 显示",
    "group.POST": "POST · 分析结果", "group.DESIGN": "设计 · 评估", "group.OTHER": "其他",
  },
};

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (n) => Number(n).toLocaleString("en-US");
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* not saved */ } },
};

let LANG = "ko";
let DATA = null;
let SOURCE = null;
let current = { file: null, ep: null };
const prefixes = new Set();
const rendered = new Map(); // file -> sanitized HTML

/* ---------- external links ---------- */
function openExternal(url) {
  const opener = window.__TAURI__?.opener;
  if (opener) opener.openUrl(url).catch((e) => console.error("openUrl failed", url, e));
  else window.open(url, "_blank", "noopener");
}

/* ---------- language ---------- */
function pickLang() {
  const saved = store.get("lang");
  if (saved && I18N[saved]) return saved;
  const nav = (navigator.language || "ko").toLowerCase();
  if (nav.startsWith("ko")) return "ko";
  if (/^zh-(tw|hk|mo|hant)/.test(nav)) return "zh-TW";
  if (nav.startsWith("zh")) return "zh-CN";
  return nav.startsWith("en") ? "en" : "ko";
}

function applyLang(lang) {
  LANG = lang;
  const t = I18N[lang];
  document.documentElement.lang = lang;
  $("lang").value = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t[el.dataset.i18n] ?? ""; });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = t[el.dataset.i18nHtml] ?? ""; });
  renderSource();
  renderChapters();
}

function renderSource() {
  if (!SOURCE?.commit) { $("source").textContent = ""; return; }
  $("source").textContent = I18N[LANG].source
    .replace("{commit}", SOURCE.commit.slice(0, 7) + (SOURCE.dirty ? "+" : ""))
    .replace("{date}", SOURCE.date || "");
  $("source").title = `${SOURCE.repo} ${SOURCE.commit}`;
}

/* ---------- search ---------- */
function highlight(text, terms) {
  const parts = terms.filter((t) => t.length >= 2).sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!parts.length) return esc(text);
  const re = new RegExp(parts.join("|"), "gi");
  const s = String(text);
  let out = "", last = 0;
  for (const m of s.matchAll(re)) {
    out += esc(s.slice(last, m.index)) + `<mark>${esc(m[0])}</mark>`;
    last = m.index + m[0].length;
  }
  return out + esc(s.slice(last));
}

const visibleArticles = (ep) => ep.a.filter((a) => $("legacy").checked || a.s !== "legacy");

function runSearch() {
  if (!DATA) return;
  const text = $("q").value;
  const { terms, list } = search(DATA.endpoints, text, { prefixes, showLegacy: $("legacy").checked });
  const active = terms.length || prefixes.size;
  $("meta").textContent = active
    ? `${fmt(list.length)} endpoint${list.length === 1 ? "" : "s"}${list.length > RESULT_LIMIT ? ` · showing first ${RESULT_LIMIT}` : ""}`
    : `${fmt(DATA.endpoints.length)} endpoints indexed. Type to search.`;
  if (!active) { $("results").innerHTML = ""; return; }
  $("results").innerHTML = list.length
    ? list.slice(0, RESULT_LIMIT).map((ep, i) => {
        const titles = [...new Set(visibleArticles(ep).map((a) => a.t))].slice(0, 3).join(" · ");
        return `<div class="result${current.ep === ep ? " active" : ""}" data-i="${i}">
          <span class="uri">/${highlight(ep.e, terms)}</span>${ep.m.map((m) => `<span class="m">${esc(m)}</span>`).join("")}
          ${ep.jp ? `<span class="m jp">JP</span>` : ""}
          <span class="t">${highlight(titles, terms)}</span></div>`;
      }).join("")
    : `<div class="empty">No endpoint matches. Try a URI segment (e.g. <code>NODE</code>) or a key.</div>`;
  $("results").onclick = (e) => {
    const card = e.target.closest(".result");
    if (!card) return;
    $("results").querySelectorAll(".result.active").forEach((el) => el.classList.remove("active"));
    card.classList.add("active");
    showEndpoint(list[Number(card.dataset.i)], terms);
  };
}

function endpointHtml(ep, terms) {
  const arts = visibleArticles(ep).map((a) => {
    const url = a.u || `${SUPPORT}${a.l}/articles/${a.id}`;
    const hits = a.k.filter((k) => terms.includes(k.toUpperCase()) || terms.some((t) => t.length >= 3 && k.toUpperCase().startsWith(t)));
    const rest = a.k.filter((k) => !hits.includes(k));
    const shown = [...hits, ...rest.slice(0, Math.max(0, 24 - hits.length))];
    const docs = a.d.map((ref) => {
      const [file, anchor = ""] = ref.split("#");
      return `<a href="#" data-file="${esc(file)}" data-anchor="${esc(anchor)}">${esc(file.replace(/\.md$/, ""))}</a>`;
    }).join(" · ");
    const variants = a.v ? Object.entries(a.v).map(([k, vals]) => `<span class="key">${esc(k)} = ${vals.map(esc).join(" | ")}</span>`).join("") : "";
    return `<div class="art"><strong>${highlight(a.t, terms)}</strong>
      ${a.l !== "en-us" ? `<span class="tag">${esc(a.l)} only</span>` : ""}${a.s === "legacy" ? ` <span class="tag">legacy</span>` : ""}
      <div class="links"><a href="${esc(url)}" data-external>Official article ${esc(a.id)} ↗</a>${docs ? `<span>Docs: ${docs}</span>` : ""}</div>
      ${variants ? `<div class="keys">${variants}</div>` : ""}
      ${shown.length ? `<div class="keys">${shown.map((k) => `<span class="key${hits.includes(k) ? " hit" : ""}">${esc(k)}</span>`).join("")}${a.k.length > shown.length ? `<span class="key">+${a.k.length - shown.length}</span>` : ""}</div>` : ""}
    </div>`;
  }).join("");
  return `<div class="endpoint"><span class="uri">/${esc(ep.e)}</span>
    ${ep.m.map((m) => `<span class="m key">${esc(m)}</span>`).join(" ")}${ep.jp ? ` <span class="tag">JP version only</span>` : ""}
    ${arts}</div>`;
}

async function showEndpoint(ep, terms) {
  current.ep = ep;
  const first = visibleArticles(ep).flatMap((a) => a.d)[0] || ep.a.flatMap((a) => a.d)[0];
  const [file, anchor = ""] = (first || "").split("#");
  await openChapter(file || null, anchor, endpointHtml(ep, terms));
}

/* ---------- chapters ---------- */
function renderChapters() {
  if (!DATA) return;
  const t = I18N[LANG];
  // First digit of a chapter file is its API area: 0 DOC, 1 DB, 2 OPE, 3 VIEW, 4 POST, 5 design/rating, 6 other.
  const groups = [["DOC", /^0/], ["DB", /^1/], ["OPE", /^2/], ["VIEW", /^3/], ["POST", /^4/], ["DESIGN", /^5/], ["OTHER", /^6/]];
  const used = new Set();
  const item = (c) => `<li><a href="#" data-file="${esc(c.file)}"${current.file === c.file ? ' class="active"' : ""}>
    <span class="f">${esc(c.file.slice(0, 3))}</span><span>${esc(c.name)}</span></a></li>`;
  const html = groups.map(([key, re]) => {
    const list = DATA.chapters.filter((c) => !used.has(c.file) && re.test(c.file));
    list.forEach((c) => used.add(c.file));
    return list.length ? `<div class="group"><h3>${esc(t["group." + key])}</h3><ul>${list.map(item).join("")}</ul></div>` : "";
  }).join("");
  const rest = DATA.chapters.filter((c) => !used.has(c.file));
  $("chapters").innerHTML = html + (rest.length ? `<div class="group"><ul>${rest.map(item).join("")}</ul></div>` : "");
}

async function chapterHtml(file) {
  if (rendered.has(file)) return rendered.get(file);
  const res = await fetch(`data/manual/${encodeURIComponent(file)}`);
  if (!res.ok) throw new Error(`${file}: ${res.status}`);
  const md = await res.text();
  const next = createSlugger();
  const renderer = {
    heading({ tokens, depth, raw }) {
      const id = ID_PREFIX + next(raw.replace(/\n[\s\S]*$/, ""));
      return `<h${depth} id="${esc(id)}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
    },
  };
  const html = DOMPurify.sanitize(new Marked({ gfm: true, renderer }).parse(md));
  rendered.set(file, html);
  return html;
}

async function openChapter(file, anchor = "", header = "") {
  $("welcome").hidden = true;
  const doc = $("doc");
  doc.hidden = false;
  if (!file) {
    doc.innerHTML = header;
    current.file = null;
  } else {
    try {
      doc.innerHTML = header + (await chapterHtml(file));
    } catch (e) {
      doc.innerHTML = header + `<p class="empty">Could not load ${esc(file)}: ${esc(e.message)}</p>`;
    }
    current.file = file;
  }
  renderChapters();
  scrollToAnchor(anchor);
}

function scrollToAnchor(anchor) {
  const doc = $("doc");
  doc.querySelectorAll(".target").forEach((el) => el.classList.remove("target"));
  const el = anchor ? document.getElementById(ID_PREFIX + decodeURIComponent(anchor)) : null;
  if (el) {
    el.classList.add("target");
    el.scrollIntoView({ block: "start" });
  } else {
    $("content").scrollTop = 0;
  }
}

// Links inside the rendered manual: stay in the app for other manual chapters,
// open everything else (official articles, GitHub files) in the browser.
function onDocClick(e) {
  const a = e.target.closest("a");
  if (!a) return;
  e.preventDefault();
  if (a.dataset.file) { openChapter(a.dataset.file, a.dataset.anchor || ""); return; }
  const href = a.getAttribute("href") || "";
  if (href.startsWith("#")) { scrollToAnchor(href.slice(1)); return; }
  if (/^(https?:|mailto:)/i.test(href)) { openExternal(href); return; }
  const url = new URL(href, "https://repo.invalid/docs/manual/");
  const name = decodeURIComponent(url.pathname.replace(/^\/docs\/manual\//, ""));
  if (url.pathname.startsWith("/docs/manual/") && !name.includes("/") && SOURCE?.files?.includes(name)) {
    openChapter(name, url.hash.slice(1));
  } else {
    openExternal(REPO_BLOB + url.pathname + url.hash);
  }
}

/* ---------- wiring ---------- */
function selectTab(name) {
  const results = name === "results";
  $("tab-results").setAttribute("aria-selected", results);
  $("tab-chapters").setAttribute("aria-selected", !results);
  $("results").hidden = !results;
  $("meta").hidden = !results;
  $("chapters").hidden = results;
}

let timer;
$("q").addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(runSearch, 120); selectTab("results"); });
$("legacy").addEventListener("change", runSearch);
$("filters").addEventListener("click", (e) => {
  const b = e.target.closest(".chip");
  if (!b) return;
  const on = b.getAttribute("aria-pressed") !== "true";
  b.setAttribute("aria-pressed", on);
  // One chip may cover several first segments: DESIGN also covers RATING.
  b.dataset.prefix.split(" ").forEach((p) => (on ? prefixes.add(p) : prefixes.delete(p)));
  selectTab("results");
  runSearch();
});
$("tab-results").addEventListener("click", () => selectTab("results"));
$("tab-chapters").addEventListener("click", () => selectTab("chapters"));
$("chapters").addEventListener("click", (e) => {
  const a = e.target.closest("a[data-file]");
  if (!a) return;
  e.preventDefault();
  openChapter(a.dataset.file);
});
$("doc").addEventListener("click", onDocClick);
document.querySelector(".bottom").addEventListener("click", (e) => {
  const a = e.target.closest("a[href]");
  if (a) { e.preventDefault(); openExternal(a.href); }
});
$("lang").addEventListener("change", (e) => { store.set("lang", e.target.value); applyLang(e.target.value); });
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey && e.key.toLowerCase() === "k") || (e.key === "/" && document.activeElement !== $("q"))) {
    e.preventDefault();
    $("q").focus();
    $("q").select();
  }
});

applyLang(pickLang());
Promise.all([
  fetch("data/site.json").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }),
  fetch("data/source.json").then((r) => (r.ok ? r.json() : null)).catch(() => null),
])
  .then(([site, source]) => {
    DATA = site;
    SOURCE = source;
    renderSource();
    renderChapters();
    runSearch();
    $("q").focus();
  })
  .catch(() => { $("meta").textContent = "Could not load data/site.json. Run `npm run sync` first."; });

import { Marked } from "./vendor/marked.esm.js";
import DOMPurify from "./vendor/purify.es.mjs";
import { createSlugger, HEADING_ID_RE } from "./slug.js";
import { resolveManualLink } from "./links.js";
import { search } from "./search.js";
import { MANUALS, availableManuals, imageSrc, manualFiles } from "./manuals.js";
import { useSvgIcons } from "./icons.js";

const REPO_BLOB = "https://github.com/Dennis5882/MIDAS-API/blob/main";
const SUPPORT = "https://support.midasuser.com/hc/";
const OFFICIAL = "https://support.midasuser.com/hc/en-us/articles/33016922742937-MIDAS-API-Online-Manual";
const RESULT_LIMIT = 100;
// Heading ids carry a prefix so a heading such as "Title" cannot clobber a DOM property.
const ID_PREFIX = "h-";

const I18N = {
  ko: {
    "menu.notes": "릴리스 노트", "notes.tip": "클릭하면 릴리스 노트",
    "menu.view": "보기", "menu.search": "검색", "menu.source": "소스 코드 (GitHub)", "menu.data": "매뉴얼 데이터 (GitHub)", "menu.about": "버전 정보", "menu.homeTip": "시작 화면 (Alt+Home)", "home.start": "검색 시작", "update.check": "업데이트 확인", "update.auto": "시작할 때 업데이트 확인", "update.available": "새 버전 v{v}이 나왔습니다.", "update.install": "지금 업데이트", "update.download": "다운로드", "update.skip": "이 버전 건너뛰기", "update.later": "나중에", "update.downloading": "내려받는 중… {p}", "update.installing": "설치하는 중입니다. 잠시 후 다시 시작합니다.", "update.failed": "자동 업데이트에 실패했습니다.", "update.openPage": "다운로드 페이지 열기", "update.latest": "최신 버전입니다 (v{v}).", "update.checkFail": "업데이트를 확인하지 못했습니다. 인터넷 연결을 확인하세요.", "update.portable": "무설치 실행 파일은 새 파일을 받아 바꿔 주세요.", "body.translated": "번역본입니다. 정본은 한국어 원문입니다.", "body.toOriginal": "원문(한국어) 보기", "body.original": "한국어 원문입니다.", "body.toTranslated": "번역본 보기", "splitter.tip": "드래그해서 너비 조절 · 더블클릭하면 원래대로", "back.tip": "목록으로",
    "menu.manual": "매뉴얼", "cd.title": "{name} API JSON 매뉴얼", "cd.key": "Civil Designer에서 발급받은 키", "cd.footer": "비공식 참조본입니다. 원문의 권리는 MIDASIT에 있습니다.", "group.OPRT": "OPRT · 기능 실행", "group.START": "시작하기",
    "label.official": "공식 문서", "label.chapter": "챕터", "label.keys": "Key", "label.variants": "변형",
    "home.button": "시작 화면",
    "about.button": "정보", "about.note": "비공식 참조본입니다. Gen NX · Civil NX 내용은 MIDAS 공식 온라인 매뉴얼을 정리한 것입니다. MIDASIT이 만들거나 보증한 도구가 아닙니다.", "about.version": "버전", "about.author": "만든 사람", "about.source": "소스 코드", "about.data": "매뉴얼 데이터", "about.web": "웹 버전", "about.official": "공식 매뉴얼", "about.license": "라이선스", "about.licenseText": "뷰어 코드 MIT. 매뉴얼 원문의 권리는 MIDASIT에 있습니다.", "about.close": "닫기",
    placeholder: "검색", legacy: "Legacy 포함",
    "meta.count": "엔드포인트 {n}개", "meta.limit": " · 상위 {limit}개 표시", "meta.idle": "엔드포인트 {n}개. 검색어를 입력하세요.",
    "meta.dataFail": "data/site.json을 불러오지 못했습니다. 먼저 `npm run sync`를 실행하세요.",
    empty: "일치하는 엔드포인트가 없습니다. URI 일부(예: <code>NODE</code>)나 Key로 검색해 보세요.",
    only: "{lang} 전용", jpOnly: "JP 버전 전용",
    loadFail: "{file}을(를) 불러오지 못했습니다: {err}",
    language: "언어",
    "tab.results": "검색 결과", "tab.chapters": "챕터",
    "welcome.title": "MIDAS NX Open API JSON 매뉴얼",
    "welcome.body": "MIDAS Civil NX · Gen NX를 REST API(JSON)로 다루는 Endpoint, Method, JSON 구조를 인터넷 없이 찾아보는 비공식 참조 뷰어입니다.",
    "home.api": "MIDAS API 기본",
    "home.gen": "Gen NX",
    "home.civil": "Civil NX",
    "home.global": "해외",
    "home.china": "중국",
    "home.headers": "요청 헤더",
    "home.key": "NX 앱에서 발급받은 키",
    "home.request": "요청 형식",
    "home.requestBody": "Endpoint마다 GET·POST·PUT·DELETE 중 지원하는 Method가 정해져 있고, 바디는 JSON입니다. 자세한 구조는 각 챕터를 확인하세요.",
    "home.how": "사용법",
    "home.step1": "왼쪽 검색창에 URI, Key, 제목을 영어로 입력합니다. 예: <code>NODE</code>, <code>BEAMFORCE</code>. 단축키 <kbd>Ctrl</kbd>+<kbd>K</kbd>",
    "home.step2": "결과를 누르면 Endpoint 상세와 해당 챕터 섹션이 열립니다. <b>챕터</b> 탭에서 매뉴얼 전체를 읽을 수도 있습니다.",
    "home.step3": "<b>공식 문서 ↗</b> 링크는 브라우저에서 MIDAS 공식 매뉴얼을 엽니다. 정본은 항상 공식 문서입니다.",
    "home.areas": "API 영역",
    "home.count": "{n}개",
    "home.meta": "매뉴얼 데이터 {commit} · {date} · 챕터 {chapters}개 · Endpoint {endpoints}개",
    footer: `MIDAS 공식 온라인 매뉴얼을 정리한 비공식 참조본입니다. 원문의 권리는 MIDASIT에 있습니다. 정본은 <a href="${OFFICIAL}">공식 매뉴얼</a>을 확인하세요.`,
    source: "데이터 {commit} · {date}",
    "group.DOC": "DOC", "group.DB": "DB · 모델 입력", "group.OPE": "OPE · 기능 실행", "group.VIEW": "VIEW · 화면",
    "group.POST": "POST · 해석 결과", "group.DESIGN": "설계 · 평가", "group.OTHER": "기타",
  },
  en: {
    "menu.notes": "Release notes", "notes.tip": "Click for release notes",
    "menu.view": "View", "menu.search": "Search", "menu.source": "Source code (GitHub)", "menu.data": "Manual data (GitHub)", "menu.about": "Version info", "menu.homeTip": "Home (Alt+Home)", "home.start": "Start searching", "update.check": "Check for updates", "update.auto": "Check for updates at startup", "update.available": "Version v{v} is available.", "update.install": "Update now", "update.download": "Download", "update.skip": "Skip this version", "update.later": "Later", "update.downloading": "Downloading… {p}", "update.installing": "Installing. The app will restart shortly.", "update.failed": "The update could not be installed.", "update.openPage": "Open download page", "update.latest": "You're on the latest version (v{v}).", "update.checkFail": "Couldn't check for updates. Check your internet connection.", "update.portable": "For the portable exe, download the new file and replace the old one.", "body.translated": "Translated from the Korean original, which is authoritative.", "body.toOriginal": "View original (Korean)", "body.original": "Showing the Korean original.", "body.toTranslated": "View English translation", "splitter.tip": "Drag to resize · double-click to reset", "back.tip": "Back to list",
    "menu.manual": "Manual", "cd.title": "{name} API JSON manual", "cd.key": "key issued in Civil Designer", "cd.footer": "Unofficial reference. Original content © MIDASIT.", "group.OPRT": "OPRT · Operations", "group.START": "Getting started",
    "label.official": "Official article", "label.chapter": "Chapter", "label.keys": "Keys", "label.variants": "Variants",
    "home.button": "Home",
    "about.button": "About", "about.note": "Unofficial reference. The Gen NX · Civil NX content is compiled from the official MIDAS online manual. Not made or endorsed by MIDASIT.", "about.version": "Version", "about.author": "Author", "about.source": "Source code", "about.data": "Manual data", "about.web": "Web version", "about.official": "Official manual", "about.license": "License", "about.licenseText": "Viewer code MIT. Rights to the manual content remain with MIDASIT.", "about.close": "Close",
    placeholder: "Search", legacy: "Include legacy",
    "meta.count": "{n} endpoints", "meta.count1": "{n} endpoint", "meta.limit": " · showing first {limit}", "meta.idle": "{n} endpoints indexed. Type to search.",
    "meta.dataFail": "Could not load data/site.json. Run `npm run sync` first.",
    empty: "No endpoint matches. Try a URI segment (e.g. <code>NODE</code>) or a key.",
    only: "{lang} only", jpOnly: "JP version only",
    loadFail: "Could not load {file}: {err}",
    language: "Language",
    "tab.results": "Results", "tab.chapters": "Chapters",
    "welcome.title": "MIDAS NX Open API JSON manual",
    "welcome.body": "An unofficial offline viewer for the endpoints, methods and JSON structures used to drive MIDAS Civil NX and Gen NX through the REST API.",
    "home.api": "MIDAS API basics",
    "home.gen": "Gen NX",
    "home.civil": "Civil NX",
    "home.global": "International",
    "home.china": "China",
    "home.headers": "Request headers",
    "home.key": "key issued in the NX app",
    "home.request": "Requests",
    "home.requestBody": "Each endpoint supports a fixed set of GET, POST, PUT and DELETE; bodies are JSON. See each chapter for the full structure.",
    "home.how": "How to use",
    "home.step1": "Type a URI, key or title in the search box on the left, e.g. <code>NODE</code> or <code>BEAMFORCE</code>. Shortcut <kbd>Ctrl</kbd>+<kbd>K</kbd>.",
    "home.step2": "Pick a result to see the endpoint detail and its chapter section. Use the <b>Chapters</b> tab to read the whole manual.",
    "home.step3": "<b>Official article ↗</b> links open the official MIDAS manual in your browser. The official article is always authoritative.",
    "home.areas": "API areas",
    "home.count": "{n}",
    "home.meta": "Manual data {commit} · {date} · {chapters} chapters · {endpoints} endpoints",
    footer: `Unofficial reference compiled from the MIDAS online manual. Original content © MIDASIT. Check the <a href="${OFFICIAL}">official manual</a> for the authoritative text.`,
    source: "Data {commit} · {date}",
    "group.DOC": "DOC", "group.DB": "DB · Model input", "group.OPE": "OPE · Operations", "group.VIEW": "VIEW · Display",
    "group.POST": "POST · Results", "group.DESIGN": "Design · Rating", "group.OTHER": "Other",
  },
  "zh-TW": {
    "menu.notes": "版本說明", "notes.tip": "點選查看版本說明",
    "menu.view": "檢視", "menu.search": "搜尋", "menu.source": "原始碼 (GitHub)", "menu.data": "手冊資料 (GitHub)", "menu.about": "版本資訊", "menu.homeTip": "首頁 (Alt+Home)", "home.start": "開始搜尋", "update.check": "檢查更新", "update.auto": "啟動時檢查更新", "update.available": "新版本 v{v} 已推出。", "update.install": "立即更新", "update.download": "下載", "update.skip": "略過此版本", "update.later": "稍後", "update.downloading": "下載中… {p}", "update.installing": "正在安裝，稍後將重新啟動。", "update.failed": "無法自動更新。", "update.openPage": "開啟下載頁面", "update.latest": "目前已是最新版本（v{v}）。", "update.checkFail": "無法檢查更新，請確認網路連線。", "update.portable": "免安裝版請下載新檔案並取代舊檔案。", "body.translated": "本章為譯文，以韓文原文為準。", "body.toOriginal": "查看原文（韓文）", "body.original": "目前為韓文原文。", "body.toTranslated": "查看中文譯文", "splitter.tip": "拖曳調整寬度 · 按兩下還原", "back.tip": "返回清單",
    "menu.manual": "手冊", "cd.title": "{name} API JSON 手冊", "cd.key": "在 Civil Designer 中取得的金鑰", "cd.footer": "本工具為非官方參考版，原文權利歸 MIDASIT 所有。", "group.OPRT": "OPRT · 功能操作", "group.START": "入門學習",
    "label.official": "官方文章", "label.chapter": "章節", "label.keys": "Key", "label.variants": "變體",
    "home.button": "首頁",
    "about.button": "關於", "about.note": "非官方參考版。Gen NX · Civil NX 的內容整理自 MIDAS 官方線上手冊。並非由 MIDASIT 製作或背書。", "about.version": "版本", "about.author": "作者", "about.source": "原始碼", "about.data": "手冊資料", "about.web": "網頁版", "about.official": "官方手冊", "about.license": "授權", "about.licenseText": "檢視器程式碼採 MIT 授權。手冊原文權利歸 MIDASIT 所有。", "about.close": "關閉",
    placeholder: "搜尋", legacy: "顯示 Legacy",
    "meta.count": "{n} 個端點", "meta.limit": " · 顯示前 {limit} 個", "meta.idle": "共 {n} 個端點，請輸入關鍵字搜尋。",
    "meta.dataFail": "無法載入 data/site.json，請先執行 `npm run sync`。",
    empty: "找不到符合的端點。請試試 URI 片段（例：<code>NODE</code>）或 Key。",
    only: "僅 {lang}", jpOnly: "僅 JP 版",
    loadFail: "無法載入 {file}：{err}",
    language: "語言",
    "tab.results": "搜尋結果", "tab.chapters": "章節",
    "welcome.title": "MIDAS NX Open API JSON 手冊",
    "welcome.body": "非官方離線檢視器，可查詢以 REST API（JSON）操作 MIDAS Civil NX · Gen NX 時使用的端點、Method 與 JSON 結構。",
    "home.api": "MIDAS API 基本資訊",
    "home.gen": "Gen NX",
    "home.civil": "Civil NX",
    "home.global": "國際",
    "home.china": "中國大陸",
    "home.headers": "請求標頭",
    "home.key": "在 NX 程式中取得的金鑰",
    "home.request": "請求格式",
    "home.requestBody": "每個端點支援的 Method（GET、POST、PUT、DELETE）各不相同，主體為 JSON。完整結構請參閱各章節。",
    "home.how": "使用方式",
    "home.step1": "在左側搜尋框以英文輸入 URI、Key 或標題，例如 <code>NODE</code>、<code>BEAMFORCE</code>。快捷鍵 <kbd>Ctrl</kbd>+<kbd>K</kbd>",
    "home.step2": "點選結果即可查看端點詳細資訊與對應章節段落。也可在<b>章節</b>分頁閱讀整份手冊。",
    "home.step3": "<b>官方文章 ↗</b> 連結會以瀏覽器開啟 MIDAS 官方手冊。內容一律以官方文件為準。",
    "home.areas": "API 類別",
    "home.count": "{n} 個",
    "home.meta": "手冊資料 {commit} · {date} · {chapters} 個章節 · {endpoints} 個端點",
    footer: `本工具整理自 MIDAS 官方線上手冊，為非官方參考版，原文權利歸 MIDASIT 所有。正式內容請以<a href="${OFFICIAL}">官方手冊</a>為準。`,
    source: "資料 {commit} · {date}",
    "group.DOC": "DOC", "group.DB": "DB · 模型輸入", "group.OPE": "OPE · 功能操作", "group.VIEW": "VIEW · 顯示",
    "group.POST": "POST · 分析結果", "group.DESIGN": "設計 · 評估", "group.OTHER": "其他",
  },
  "zh-CN": {
    "menu.notes": "版本说明", "notes.tip": "点击查看版本说明",
    "menu.view": "视图", "menu.search": "搜索", "menu.source": "源代码 (GitHub)", "menu.data": "手册数据 (GitHub)", "menu.about": "版本信息", "menu.homeTip": "首页 (Alt+Home)", "home.start": "开始搜索", "update.check": "检查更新", "update.auto": "启动时检查更新", "update.available": "新版本 v{v} 已发布。", "update.install": "立即更新", "update.download": "下载", "update.skip": "跳过此版本", "update.later": "稍后", "update.downloading": "下载中… {p}", "update.installing": "正在安装，稍后将重新启动。", "update.failed": "无法自动更新。", "update.openPage": "打开下载页面", "update.latest": "当前已是最新版本（v{v}）。", "update.checkFail": "无法检查更新，请检查网络连接。", "update.portable": "免安装版请下载新文件并替换旧文件。", "body.translated": "本章为译文，以韩文原文为准。", "body.toOriginal": "查看原文（韩文）", "body.original": "当前为韩文原文。", "body.toTranslated": "查看中文译文", "splitter.tip": "拖动调整宽度 · 双击还原", "back.tip": "返回列表",
    "menu.manual": "手册", "cd.title": "{name} API JSON 手册", "cd.key": "在 Civil Designer 中获取的密钥", "cd.footer": "本工具为非官方参考版，原文权利归 MIDASIT 所有。", "group.OPRT": "OPRT · 功能操作", "group.START": "入门学习",
    "label.official": "官方文章", "label.chapter": "章节", "label.keys": "Key", "label.variants": "变体",
    "home.button": "首页",
    "about.button": "关于", "about.note": "非官方参考版。Gen NX · Civil NX 的内容整理自 MIDAS 官方在线手册。并非由 MIDASIT 制作或背书。", "about.version": "版本", "about.author": "作者", "about.source": "源代码", "about.data": "手册数据", "about.web": "网页版", "about.official": "官方手册", "about.license": "许可", "about.licenseText": "查看器代码采用 MIT 许可。手册原文权利归 MIDASIT 所有。", "about.close": "关闭",
    placeholder: "搜索", legacy: "显示 Legacy",
    "meta.count": "{n} 个端点", "meta.limit": " · 显示前 {limit} 个", "meta.idle": "共 {n} 个端点，请输入关键词搜索。",
    "meta.dataFail": "无法加载 data/site.json，请先运行 `npm run sync`。",
    empty: "没有匹配的端点。请尝试 URI 片段（例：<code>NODE</code>）或 Key。",
    only: "仅 {lang}", jpOnly: "仅 JP 版",
    loadFail: "无法加载 {file}：{err}",
    language: "语言",
    "tab.results": "搜索结果", "tab.chapters": "章节",
    "welcome.title": "MIDAS NX Open API JSON 手册",
    "welcome.body": "非官方离线查看器，可查询通过 REST API（JSON）操作 MIDAS Civil NX · Gen NX 时使用的端点、Method 和 JSON 结构。",
    "home.api": "MIDAS API 基本信息",
    "home.gen": "Gen NX",
    "home.civil": "Civil NX",
    "home.global": "海外",
    "home.china": "中国",
    "home.headers": "请求头",
    "home.key": "在 NX 软件中获取的密钥",
    "home.request": "请求格式",
    "home.requestBody": "每个端点支持的 Method（GET、POST、PUT、DELETE）各不相同，请求体为 JSON。完整结构请查看各章节。",
    "home.how": "使用方法",
    "home.step1": "在左侧搜索框中用英文输入 URI、Key 或标题，例如 <code>NODE</code>、<code>BEAMFORCE</code>。快捷键 <kbd>Ctrl</kbd>+<kbd>K</kbd>",
    "home.step2": "点击结果即可查看端点详情和对应章节段落。也可以在<b>章节</b>标签页阅读整本手册。",
    "home.step3": "<b>官方文章 ↗</b> 链接会在浏览器中打开 MIDAS 官方手册。内容一律以官方文档为准。",
    "home.areas": "API 类别",
    "home.count": "{n} 个",
    "home.meta": "手册数据 {commit} · {date} · {chapters} 个章节 · {endpoints} 个端点",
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

const tr = (key, vars = {}) => Object.entries(vars).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v), I18N[LANG][key] ?? I18N.en[key] ?? key);
const METHOD_ORDER = ["GET", "POST", "PUT", "DELETE"];
const methods = (ep) => [...ep.m].sort((a, b) => (METHOD_ORDER.indexOf(a) + 1 || 99) - (METHOD_ORDER.indexOf(b) + 1 || 99));

let LANG = "ko";
let MANUAL = MANUALS.nx;
let DATA = null; // site.json of the current manual
const sites = new Map(); // manual id -> site.json
let viewSeq = 0; // bumped on every page change, so a slow load cannot overwrite a newer page
let switchSeq = 0; // bumped on every manual choice: the manual chosen last wins
let pending = null; // chapter still loading: what a language change has to open instead
let notice = null; // { name, err } of a manual that failed to load
let SOURCE = null;
let current = { file: null, ep: null, terms: [] };
const prefixes = new Set();
const rendered = new Map(); // "<manual>/<lang>/<file>" (lang "" = canonical) -> sanitized HTML
// The desktop app runs in Tauri; the same files also run as the web version (GitHub Pages).
const IS_APP = Boolean(window.__TAURI__);

/* ---------- narrow screens: list and document take turns ---------- */
// Below 760px the list and the reading pane share the screen: body[data-pane] says which one
// shows. Opening a document from the list adds a history entry, so the phone's Back button and
// the back arrow in the menu bar return to the list.
const NARROW = window.matchMedia("(max-width: 760px)");
function setPane(pane) {
  if (document.body.dataset.pane === pane) return;
  document.body.dataset.pane = pane;
  if (pane === "doc" && NARROW.matches) history.pushState({ pane: "doc" }, "");
}
window.addEventListener("popstate", () => { if (document.body.dataset.pane === "doc") document.body.dataset.pane = "list"; });
function paneBack() {
  if (history.state?.pane === "doc") history.back();
  else document.body.dataset.pane = "list";
}

/* ---------- external links ---------- */
function openExternal(url) {
  const opener = window.__TAURI__?.opener;
  if (opener) opener.openUrl(url).catch((e) => console.error("openUrl failed", url, e));
  else window.open(url, "_blank", "noopener");
}

/* ---------- language ---------- */
// First launch opens in Chinese: Traditional on Taiwan/Hong Kong/Macau Windows, Simplified
// everywhere else. After that the language chosen in the menu is remembered.
const DEFAULT_LANG = "zh-CN";
function pickLang() {
  const saved = store.get("lang");
  if (saved && I18N[saved]) return saved;
  const nav = (navigator.language || "").toLowerCase();
  return /^zh-(tw|hk|mo|hant)/.test(nav) ? "zh-TW" : DEFAULT_LANG;
}

function applyLang(lang) {
  LANG = lang;
  const t = I18N[lang];
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-cmd="lang"]').forEach((b) => b.setAttribute("aria-checked", b.dataset.lang === lang));
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t[el.dataset.i18n] ?? ""; });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = t[el.dataset.i18nHtml] ?? ""; });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => { el.title = t[el.dataset.i18nTitle] ?? ""; });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { el.placeholder = t[el.dataset.i18nPlaceholder] ?? ""; });
  renderSource();
  renderChapters();
  renderManual();
  renderHome();
  runSearch();
  renderUpdate();
  renderNotice();
  if (current.notes) showReleaseNotes();
  else if (pending) {
    // The page asked for last, not the one still on screen; its header in the new language.
    const { file, anchor, header, options } = pending;
    openChapter(file, anchor, header ? endpointHtml(current.ep, current.terms) : "", options);
  } else if (current.file) reopenChapter(false);
  else if (current.ep) {
    const head = document.querySelector("#doc .endpoint");
    if (head) head.outerHTML = endpointHtml(current.ep, current.terms);
  }
}

// Header: viewer version and release date; the manual data commit is in the tooltip.
function renderSource() {
  // Narrow screens hide the date to leave room for the menus.
  $("source").innerHTML = APP_VERSION ? `v${esc(APP_VERSION)}${APP_DATE ? `<span class="date"> · ${esc(APP_DATE)}</span>` : ""}` : "";
  const data = SOURCE?.commit
    ? I18N[LANG].source.replace("{commit}", SOURCE.commit.slice(0, 7) + (SOURCE.dirty ? "+" : "")).replace("{date}", SOURCE.date || "")
    : "";
  $("source").title = [tr("notes.tip"), data].filter(Boolean).join(" · ");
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
    ? tr(list.length === 1 && I18N[LANG]["meta.count1"] ? "meta.count1" : "meta.count", { n: fmt(list.length) }) + (list.length > RESULT_LIMIT ? tr("meta.limit", { limit: RESULT_LIMIT }) : "")
    : tr("meta.idle", { n: fmt(DATA.endpoints.length) });
  if (!active) { $("results").innerHTML = ""; return; }
  $("results").innerHTML = list.length
    ? list.slice(0, RESULT_LIMIT).map((ep, i) => {
        const titles = [...new Set(visibleArticles(ep).map((a) => a.t))].slice(0, 3).join(" · ");
        return `<div class="result${current.ep === ep ? " active" : ""}" data-i="${i}">
          <span class="uri">/${highlight(ep.e, terms)}</span><span class="ms">${methods(ep).map(esc).join(" ")}${ep.jp ? " · JP" : ""}</span>
          <span class="t">${highlight(titles, terms)}</span></div>`;
      }).join("")
    : `<div class="empty">${tr("empty")}</div>`;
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
    // Only the NX manual has official articles behind its ids.
    const official = MANUAL.id === "nx";
    const url = official ? a.u || `${SUPPORT}${a.l}/articles/${a.id}` : "";
    const hits = a.k.filter((k) => terms.includes(k.toUpperCase()) || terms.some((t) => t.length >= 3 && k.toUpperCase().startsWith(t)));
    const rest = a.k.filter((k) => !hits.includes(k));
    const shown = [...hits, ...rest.slice(0, Math.max(0, 24 - hits.length))];
    const docs = a.d.map((ref) => {
      const [file, anchor = ""] = ref.split("#");
      return `<a href="#" data-file="${esc(file)}" data-anchor="${esc(anchor)}">${esc(file.replace(/\.md$/, "").replace(/_/g, " "))}</a>`;
    }).join(", ");
    const variants = a.v ? Object.entries(a.v).map(([k, vals]) => `${esc(k)} = ${vals.map(esc).join(" | ")}`).join("<br>") : "";
    const notes = [official && a.l !== "en-us" ? tr("only", { lang: a.l }) : "", a.s === "legacy" ? "legacy" : ""].filter(Boolean).join(" · ");
    const keys = shown.map((k) => (hits.includes(k) ? `<span class="hit">${esc(k)}</span>` : esc(k))).join(", ")
      + (a.k.length > shown.length ? ` <span class="more">+${a.k.length - shown.length}</span>` : "");
    return `<div class="art"><span class="title">${highlight(a.t, terms)}</span>${notes ? `<span class="note">${esc(notes)}</span>` : ""}
      <dl>
        ${official ? `<dt>${esc(tr("label.official"))}</dt><dd><a href="${esc(url)}" data-external>${esc(a.id)} ↗</a></dd>` : ""}
        ${docs ? `<dt>${esc(tr("label.chapter"))}</dt><dd>${docs}</dd>` : ""}
        ${variants ? `<dt>${esc(tr("label.variants"))}</dt><dd class="keys">${variants}</dd>` : ""}
        ${shown.length ? `<dt>${esc(tr("label.keys"))}</dt><dd class="keys">${keys}</dd>` : ""}
      </dl></div>`;
  }).join("");
  return `<div class="endpoint"><div class="head"><span class="uri">/${esc(ep.e)}</span>
    <span class="ms">${methods(ep).map(esc).join(" · ")}${ep.jp ? ` · ${esc(tr("jpOnly"))}` : ""}</span></div>
    ${arts}</div>`;
}

async function showEndpoint(ep, terms) {
  current.ep = ep;
  current.terms = terms;
  const first = visibleArticles(ep).flatMap((a) => a.d)[0] || ep.a.flatMap((a) => a.d)[0];
  const [file, anchor = ""] = (first || "").split("#");
  await openChapter(file || null, anchor, endpointHtml(ep, terms));
}

/* ---------- about ---------- */
let APP_VERSION = "";
let APP_DATE = "";
let APP_NOTES = [];

function renderAbout() {
  $("about-version").textContent = APP_VERSION ? `v${APP_VERSION}${APP_DATE ? ` (${APP_DATE})` : ""}` : "-";
  $("about-data").textContent = SOURCE?.commit ? `(${SOURCE.commit.slice(0, 7)} · ${SOURCE.date || ""})` : "";
}

/* ---------- start page ---------- */
// API areas shown on the start page come from the manual (manuals.js); each maps to one filter
// chip (DESIGN also covers RATING).
// Segoe Fluent Icons glyph per area tile.
const AREA_ICONS = { DOC: "\uE8A5", DB: "\uE80A", OPE: "\uE768", OPRT: "\uE768", VIEW: "\uE7B3", POST: "\uE9D2", DESIGN: "\uE8FB" };

function renderHome() {
  if (!DATA) { $("areas").innerHTML = ""; $("home-meta").textContent = ""; return; }
  const t = I18N[LANG];
  const counts = {};
  for (const ep of DATA.endpoints) {
    const seg = ep.e.split("/")[0].toUpperCase();
    counts[seg] = (counts[seg] || 0) + 1;
  }
  $("areas").innerHTML = MANUAL.areas.map(([group, chip]) => {
    const n = chip.split(" ").reduce((sum, p) => sum + (counts[p] || 0), 0);
    return `<button class="area" data-chip="${esc(chip)}"><i class="ico" aria-hidden="true">${AREA_ICONS[group]}</i>
      <span class="area-name">${esc(t["group." + group])}</span>
      <span class="area-count">${esc(tr("home.count", { n: fmt(n) }))}</span></button>`;
  }).join("");
  $("home-meta").textContent = (APP_VERSION ? `v${APP_VERSION} · ` : "") + (SOURCE?.commit
    ? tr("home.meta", { commit: SOURCE.commit.slice(0, 7), date: SOURCE.date || "", chapters: fmt(DATA.chapters.length), endpoints: fmt(DATA.endpoints.length) })
    : "");
}

// Everything on screen that names or belongs to the current manual and is not list content.
function renderManual() {
  const t = I18N[LANG];
  const nx = MANUAL.id === "nx";
  const offered = availableManuals(SOURCE);
  $("manual-menu").hidden = offered.length < 2;
  $("manual-name").textContent = nx ? MANUAL.name : MANUAL.title;
  $("manual-short").textContent = MANUAL.short;
  document.querySelectorAll('[data-cmd="manual"]').forEach((b) => b.setAttribute("aria-checked", b.dataset.manual === MANUAL.id));
  const chips = MANUAL.areas.map(([, chip]) => chip);
  document.querySelectorAll("#filters .chip").forEach((b) => { b.hidden = !chips.includes(b.dataset.prefix); });
  $("legacy-box").hidden = !nx;
  $("hero-title").textContent = nx ? t["welcome.title"] : tr("cd.title", { name: DATA.product });
  $("hero-lead").hidden = !nx;
  $("how").hidden = !nx;
  $("how").parentElement.classList.toggle("single", !nx);
  $("other-manual").hidden = !(nx && LANG === "zh-CN" && offered.includes("civil-designer"));
  $("base-nx").hidden = !nx;
  // China first in Simplified Chinese. The nodes move, so reading order follows too.
  const regions = [$("base-global"), $("base-cn")];
  $("base-nx").append(...(LANG === "zh-CN" ? regions.reverse() : regions));
  $("base-other").hidden = nx;
  $("base-other").querySelector("code").textContent = nx ? "" : DATA.baseUrl;
  $("key-note").textContent = t[nx ? "home.key" : "cd.key"];
  $("footer").innerHTML = t[nx ? "footer" : "cd.footer"];
}

async function loadSite(manual) {
  if (!sites.has(manual.id)) {
    const res = await fetch(`${manual.base}site.json`);
    if (!res.ok) throw new Error(`${manual.id}: ${res.status}`);
    sites.set(manual.id, await res.json());
  }
  return sites.get(manual.id);
}

function renderNotice() {
  const box = $("notice");
  box.hidden = !notice;
  box.innerHTML = notice
    ? `<p>${esc(tr("loadFail", { file: notice.name, err: notice.err }))}</p>
      <button class="x" aria-label="${esc(tr("about.close"))}">&#xE711;</button>`
    : "";
}

function setNotice(next) {
  notice = next;
  renderNotice();
}

// Show another manual from its start page: query, filters and the open page are dropped.
// The manual chosen last wins: a later choice, the current manual included, replaces one that is
// still loading; opening a page or changing the language does not. The choice is stored once it
// is on screen.
async function switchManual(id) {
  const manual = MANUALS[id];
  if (!manual || !availableManuals(SOURCE).includes(id)) return;
  const seq = ++switchSeq;
  setNotice(null);
  if (manual === MANUAL) { store.set("manual", id); return; }
  let site;
  try {
    site = await loadSite(manual);
  } catch (e) {
    if (seq === switchSeq) setNotice({ name: manual.name, err: e.message });
    return;
  }
  if (seq !== switchSeq) return;
  store.set("manual", id);
  MANUAL = manual;
  DATA = site;
  clearTimeout(timer);
  $("q").value = "";
  $("legacy").checked = false;
  prefixes.clear();
  document.querySelectorAll("#filters .chip").forEach((b) => b.setAttribute("aria-pressed", "false"));
  $("results").scrollTop = 0;
  $("chapters").scrollTop = 0;
  goHome();
  renderManual();
  renderHome();
  runSearch();
  if (!IS_APP && navigator.serviceWorker?.controller) warmChapters();
}

function filterArea(chip) {
  prefixes.clear();
  chip.split(" ").forEach((p) => prefixes.add(p));
  document.querySelectorAll("#filters .chip").forEach((b) => b.setAttribute("aria-pressed", b.dataset.prefix === chip));
  selectTab("results");
  runSearch();
  $("q").focus();
}

// Release notes: every docs/release_notes/vX.Y.Z.md, newest first, showing only the section
// for the interface language ("## 한국어", "## English", ...).
const NOTE_HEADINGS = { ko: "한국어", en: "English", "zh-TW": "繁體中文", "zh-CN": "简体中文" };
const notesCache = new Map();

function noteSection(md, lang) {
  const sections = md.replace(/\r\n/g, "\n").split(/^## /m).slice(1);
  const pick = (name) => sections.find((s) => s.split("\n", 1)[0].trim() === name);
  const body = pick(NOTE_HEADINGS[lang]) || pick("English") || "";
  return body.slice(body.indexOf("\n") + 1).trim();
}

async function showReleaseNotes() {
  closeMenus();
  const seq = ++viewSeq;
  pending = null;
  current = { file: null, ep: null, terms: [], notes: true };
  setPane("doc");
  const parts = await Promise.all(APP_NOTES.map(async (v) => {
    if (!notesCache.has(v)) {
      const res = await fetch(`data/release_notes/${v}.md`).catch(() => null);
      notesCache.set(v, res?.ok ? await res.text() : "");
    }
    const title = v === `v${APP_VERSION}` && APP_DATE ? `${v} · ${APP_DATE}` : v;
    return `## ${title}\n\n${noteSection(notesCache.get(v), LANG)}`;
  }));
  if (seq !== viewSeq) return;
  $("doc").removeAttribute("lang");
  $("welcome").hidden = true;
  $("doc").hidden = false;
  $("doc").innerHTML = `<div class="notes"><h1>${esc(tr("menu.notes"))}</h1>`
    + DOMPurify.sanitize(new Marked({ gfm: true }).parse(parts.join("\n\n"))) + "</div>";
  $("content").scrollTop = 0;
  renderChapters();
}

function goHome() {
  viewSeq++;
  pending = null;
  setPane("doc");
  current = { file: null, ep: null, terms: [] };
  $("doc").hidden = true;
  $("doc").innerHTML = "";
  $("welcome").hidden = false;
  $("content").scrollTop = 0;
  $("results").querySelectorAll(".result.active").forEach((el) => el.classList.remove("active"));
  renderChapters();
}

/* ---------- chapters ---------- */
function renderChapters() {
  if (!DATA) return;
  const t = I18N[LANG];
  const used = new Set();
  const item = (c) => `<li><a href="#" data-file="${esc(c.file)}"${current.file === c.file ? ' class="active"' : ""}>
    <span class="f">${esc(c.file.slice(0, 3))}</span><span>${esc(c.name)}</span></a></li>`;
  const html = MANUAL.groups.map(([key, re]) => {
    const list = DATA.chapters.filter((c) => !used.has(c.file) && re.test(c.file));
    list.forEach((c) => used.add(c.file));
    return list.length ? `<div class="group"><h3>${esc(t["group." + key])}</h3><ul>${list.map(item).join("")}</ul></div>` : "";
  }).join("");
  const rest = DATA.chapters.filter((c) => !used.has(c.file));
  $("chapters").innerHTML = html + (rest.length ? `<div class="group"><ul>${rest.map(item).join("")}</ul></div>` : "");
}

/* ---------- chapter body language ---------- */
// The body follows the interface language: docs/manual/<lang>/<file> when MIDAS-API has that
// translation (source.json "translated"), else the canonical Korean chapter. ko is canonical.
function bodyLang(file) {
  return MANUAL.id === "nx" && LANG !== "ko" && SOURCE?.translated?.[LANG]?.includes(file) ? LANG : "";
}

async function chapterHtml(file, lang = "") {
  const manual = MANUAL;
  const key = `${manual.id}/${lang}/${file}`;
  if (rendered.has(key)) return rendered.get(key);
  const res = await fetch(`${manual.md}${lang ? lang + "/" : ""}${encodeURIComponent(file)}`);
  if (!res.ok) throw new Error(`${file}: ${res.status}`);
  const md = await res.text();
  const next = createSlugger();
  const renderer = {
    heading({ tokens, depth, raw }) {
      const id = ID_PREFIX + next(raw.replace(/\n[\s\S]*$/, ""));
      // The section id tag at the end of the heading becomes the (prefixed) heading id above;
      // drop the tag itself so it does not add a second, unprefixed id.
      const inner = this.parser.parseInline(tokens).replace(HEADING_ID_RE, "");
      return `<h${depth} id="${esc(id)}">${inner}</h${depth}>\n`;
    },
  };
  // The NX chapters have no local images; the other manual's are relative to its folder.
  if (manual.id !== "nx") {
    renderer.image = ({ href, title, text }) =>
      `<img src="${esc(imageSrc(manual, href))}" alt="${esc(text)}"${title ? ` title="${esc(title)}"` : ""}>`;
  }
  const html = DOMPurify.sanitize(new Marked({ gfm: true, renderer }).parse(md));
  rendered.set(key, html);
  return html;
}

// One line above a chapter that has a translation for the interface language: say which
// version is shown and offer the other one.
function bodyNote(file, lang) {
  if (lang) {
    return `<p class="body-note">${esc(tr("body.translated"))} <a href="#" data-body="original">${esc(tr("body.toOriginal"))}</a></p>`;
  }
  if (bodyLang(file)) {
    return `<p class="body-note">${esc(tr("body.original"))} <a href="#" data-body="translated">${esc(tr("body.toTranslated"))}</a></p>`;
  }
  return "";
}

// Id (without prefix) of the section heading at the top of the reading pane.
function visibleAnchor() {
  const top = $("content").getBoundingClientRect().top + 8;
  let id = "";
  for (const h of $("doc").querySelectorAll("h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]")) {
    if (h.getBoundingClientRect().top > top) break;
    id = h.id.slice(ID_PREFIX.length);
  }
  return id;
}

// Open the current chapter again (another language, or original/translation), keeping the
// endpoint header and the section in view.
function reopenChapter(original) {
  const head = document.querySelector("#doc .endpoint");
  const header = head && current.ep ? endpointHtml(current.ep, current.terms) : "";
  openChapter(current.file, visibleAnchor(), header, { original, highlight: false });
}

async function openChapter(file, anchor = "", header = "", { original = false, highlight = true } = {}) {
  const seq = ++viewSeq;
  pending = file ? { file, anchor, header: Boolean(header), options: { original, highlight } } : null;
  current.notes = false;
  setPane("doc");
  $("welcome").hidden = true;
  const doc = $("doc");
  doc.hidden = false;
  if (MANUAL.bodyLang) doc.lang = MANUAL.bodyLang;
  else doc.removeAttribute("lang");
  if (!file) {
    doc.innerHTML = header;
    current.file = null;
    current.lang = "";
  } else {
    const lang = original ? "" : bodyLang(file);
    let body;
    try {
      body = bodyNote(file, lang) + (await chapterHtml(file, lang));
    } catch (e) {
      body = `<p class="empty">${esc(tr("loadFail", { file, err: e.message }))}</p>`;
    }
    if (seq !== viewSeq) return;
    pending = null;
    doc.innerHTML = header + body;
    current.file = file;
    current.lang = lang;
  }
  renderChapters();
  scrollToAnchor(anchor, highlight);
  keepAnchor(anchor, seq);
}

// Images above the target section push it down as they load. Browsers with scroll anchoring
// correct for that; where the position has not moved, scroll to the section again.
function keepAnchor(anchor, seq) {
  const pending = [...$("doc").querySelectorAll("img")].filter((i) => !i.complete);
  if (!anchor || !pending.length) return;
  const at = $("content").scrollTop;
  Promise.all(pending.map((i) => new Promise((done) => { i.onload = i.onerror = done; }))).then(() => {
    if (seq === viewSeq && $("content").scrollTop === at) scrollToAnchor(anchor, false);
  });
}

function scrollToAnchor(anchor, highlight = true) {
  const doc = $("doc");
  doc.querySelectorAll(".target").forEach((el) => el.classList.remove("target"));
  const el = anchor ? document.getElementById(ID_PREFIX + decodeURIComponent(anchor)) : null;
  el?.closest("details")?.setAttribute("open", "");
  if (el) {
    if (highlight) el.classList.add("target");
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
  if (a.dataset.body) { reopenChapter(a.dataset.body === "original"); return; }
  const href = a.getAttribute("href") || "";
  if (href.startsWith("#")) { scrollToAnchor(href.slice(1)); return; }
  if (/^(https?:|mailto:)/i.test(href)) { openExternal(href); return; }
  // A translated file links inside its language folder and to canonical-only files with ../.
  // Either way a chapter opens in the interface language when translated, else canonical.
  const target = resolveManualLink(href, current.lang || "", current.file || "", MANUAL.repoDir);
  if (target && manualFiles(SOURCE, MANUAL.id).includes(target.file)) {
    openChapter(target.file, target.anchor);
  } else {
    const url = new URL(href, `https://repo.invalid/docs/${MANUAL.repoDir}/${current.lang ? current.lang + "/" : ""}`);
    openExternal(REPO_BLOB + url.pathname + url.hash);
  }
}

/* ---------- wiring ---------- */
function selectTab(name) {
  setPane("list");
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
$("other-manual").addEventListener("click", () => switchManual("civil-designer"));
$("areas").addEventListener("click", (e) => {
  const b = e.target.closest(".area");
  if (b) filterArea(b.dataset.chip);
});
$("about").addEventListener("click", (e) => {
  const a = e.target.closest("a[data-external]");
  if (a) { e.preventDefault(); openExternal(a.href); return; }
  if (e.target === $("about")) $("about").close(); // click on the backdrop
});
$("footer").addEventListener("click", (e) => {
  const a = e.target.closest("a[href]");
  if (a) { e.preventDefault(); openExternal(a.href); }
});

$("source").addEventListener("click", showReleaseNotes);

/* ---------- menu bar ---------- */
const menus = [...document.querySelectorAll("#menubar .menu")];
let openMenu = null;
let altAlone = false;

// The manual menu is hidden when there is only one manual; keyboard moves skip it.
const nextMenu = (menu, step) => {
  const shown = menus.filter((m) => !m.hidden);
  return shown[(shown.indexOf(menu) + step + shown.length) % shown.length];
};
const menuItems = (menu) => [...menu.querySelectorAll(".menu-pop button")];
const popOf = (menu) => menu.querySelector(".menu-pop");
function closeMenus() {
  menus.forEach((m) => {
    if (!popOf(m)) return;
    popOf(m).hidden = true;
    m.querySelector(".menu-title").setAttribute("aria-expanded", "false");
  });
  openMenu = null;
}
function showMenu(menu, focusFirst = false) {
  closeMenus();
  // A title without a drop-down (Home) is a plain command: just take focus.
  if (!popOf(menu)) { menu.querySelector(".menu-title").focus(); return; }
  popOf(menu).hidden = false;
  menu.querySelector(".menu-title").setAttribute("aria-expanded", "true");
  openMenu = menu;
  if (focusFirst) menuItems(menu)[0].focus();
}
function focusSearch() { setPane("list"); $("q").focus(); $("q").select(); }
function runCommand(b) {
  closeMenus();
  switch (b.dataset.cmd) {
    case "home": goHome(); break;
    case "back": paneBack(); break;
    case "search": focusSearch(); break;
    case "results": selectTab("results"); break;
    case "chapters": selectTab("chapters"); break;
    case "lang":
      store.set("lang", b.dataset.lang);
      applyLang(b.dataset.lang);
      if (!IS_APP && navigator.serviceWorker?.controller) warmChapters();
      break;
    case "manual": switchManual(b.dataset.manual); break;
    case "url": openExternal(b.dataset.url); break;
    case "about": renderAbout(); $("about").showModal(); break;
    case "notes": showReleaseNotes(); break;
    case "update": checkUpdate(true); break;
    case "autoCheck": setAutoCheck(!autoCheckOn()); break;
  }
}

// Buttons outside the menu bar that run a menu command (help icon, start page tile).
document.querySelectorAll(".cmd[data-cmd]").forEach((b) => b.addEventListener("click", () => runCommand(b)));

menus.forEach((menu) => {
  const title = menu.querySelector(".menu-title");
  const pop = popOf(menu);
  title.addEventListener("click", () => {
    if (!pop) { runCommand(title); return; }
    openMenu === menu ? closeMenus() : showMenu(menu);
  });
  // Like a native menu bar: once one menu is open, hovering another title switches to it.
  title.addEventListener("mouseenter", () => { if (openMenu && openMenu !== menu) (pop ? showMenu(menu) : closeMenus()); });
  title.addEventListener("keydown", (e) => {
    if (["ArrowDown", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      if (pop) showMenu(menu, true);
      else if (e.key !== "ArrowDown") runCommand(title);
    }
    else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      nextMenu(menu, e.key === "ArrowRight" ? 1 : -1).querySelector(".menu-title").focus();
    } else if (e.key === "Escape") { closeMenus(); title.blur(); }
  });
  if (!pop) return;
  pop.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) runCommand(b);
  });
  pop.addEventListener("keydown", (e) => {
    const items = menuItems(menu);
    const at = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      items[(at + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length].focus();
    } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      showMenu(nextMenu(menu, e.key === "ArrowRight" ? 1 : -1), true);
    } else if (e.key === "Escape" || e.key === "Tab") {
      e.preventDefault();
      closeMenus();
      title.focus();
    }
  });
});
document.addEventListener("pointerdown", (e) => { if (openMenu && !e.target.closest("#menubar")) closeMenus(); });
window.addEventListener("blur", closeMenus);

document.addEventListener("keydown", (e) => {
  altAlone = e.key === "Alt" && !e.ctrlKey && !e.shiftKey;
  if ((e.ctrlKey && e.key.toLowerCase() === "k") || (e.key === "/" && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName))) {
    e.preventDefault();
    closeMenus();
    focusSearch();
  } else if (e.ctrlKey && (e.key === "1" || e.key === "2")) {
    e.preventDefault();
    selectTab(e.key === "1" ? "results" : "chapters");
  } else if (e.altKey && e.key === "Home") {
    e.preventDefault();
    goHome();
  }
});
// Pressing and releasing Alt alone moves focus to the menu bar, as in Windows apps.
document.addEventListener("keyup", (e) => {
  if (e.key === "Alt" && altAlone) {
    e.preventDefault();
    if (document.activeElement?.classList.contains("menu-title")) { closeMenus(); document.activeElement.blur(); }
    else menus[0].querySelector(".menu-title").focus();
  }
  altAlone = false;
});

/* ---------- side pane width ---------- */
// Drag the line between the list and the content; arrow keys work when it has focus,
// double-click restores the default. The width is remembered.
const SIDE_DEFAULT = 400, SIDE_MIN = 260;
const layout = document.querySelector(".layout");
const splitter = $("splitter");
function setSide(w, save = true) {
  const max = Math.max(SIDE_MIN, window.innerWidth - 420);
  const px = Math.round(Math.min(max, Math.max(SIDE_MIN, w)));
  layout.style.setProperty("--side-w", px + "px");
  if (save) store.set("sideWidth", String(px));
}
setSide(Number(store.get("sideWidth")) || SIDE_DEFAULT, false);
splitter.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  splitter.setPointerCapture(e.pointerId);
  document.body.classList.add("resizing");
  const left = layout.getBoundingClientRect().left;
  const move = (ev) => setSide(ev.clientX - left, false);
  const up = (ev) => {
    setSide(ev.clientX - left);
    document.body.classList.remove("resizing");
    splitter.removeEventListener("pointermove", move);
    splitter.removeEventListener("pointerup", up);
  };
  splitter.addEventListener("pointermove", move);
  splitter.addEventListener("pointerup", up);
});
splitter.addEventListener("dblclick", () => setSide(SIDE_DEFAULT));
splitter.addEventListener("keydown", (e) => {
  const cur = document.querySelector(".side").getBoundingClientRect().width;
  if (e.key === "ArrowLeft") setSide(cur - 20);
  else if (e.key === "ArrowRight") setSide(cur + 20);
  else if (e.key === "Home") setSide(SIDE_DEFAULT);
  else return;
  e.preventDefault();
});
window.addEventListener("resize", () => setSide(Number(store.get("sideWidth")) || SIDE_DEFAULT, false));

/* ---------- splash ---------- */
// Shown for about a second at launch while the data loads; any key or click skips it.
const SPLASH_MIN = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1100;
const splashStart = performance.now();
let splashGone = false;
function hideSplash() {
  if (splashGone) return;
  splashGone = true;
  const el = $("splash");
  el.classList.add("out");
  setTimeout(() => el.remove(), 350);
}
function hideSplashSoon() {
  setTimeout(hideSplash, Math.max(0, SPLASH_MIN - (performance.now() - splashStart)));
}
$("splash").addEventListener("pointerdown", hideSplash);
document.addEventListener("keydown", hideSplash, { once: true });

/* ---------- updates ---------- */
// On launch (and from About → Check for updates) the updater plugin reads latest.json from the
// newest GitHub release. The installed app downloads, installs and restarts itself; the portable
// exe only says that a new version exists and opens the release page.
const RELEASES = "https://github.com/Dennis5882/MIDAS-API-Viewer/releases/latest";
let upd = { state: "", version: "", progress: "", update: null, kind: "portable" };

// Startup update check, on unless the user turned it off. Check for updates always works.
const autoCheckOn = () => store.get("autoCheck") !== "off";
function setAutoCheck(on) {
  store.set("autoCheck", on ? "on" : "off");
  document.querySelector('[data-cmd="autoCheck"]').setAttribute("aria-checked", on);
}
setAutoCheck(autoCheckOn());

async function installKind() {
  try { return await window.__TAURI__.core.invoke("install_kind"); } catch { return "portable"; }
}

async function checkUpdate(manual = false) {
  const updater = window.__TAURI__?.updater;
  if (!updater) { if (manual) setUpdate({ state: "checkFail" }); return; }
  if (["downloading", "installing"].includes(upd.state)) return;
  try {
    const update = await updater.check();
    if (!update) { if (manual) setUpdate({ state: "latest", version: APP_VERSION }); return; }
    if (!manual && store.get("skipVersion") === update.version) return;
    setUpdate({ state: "available", version: update.version, update, kind: await installKind() });
  } catch {
    if (manual) setUpdate({ state: "checkFail" });
  }
}

function setUpdate(patch) {
  upd = { ...upd, ...patch };
  renderUpdate();
  if (upd.state === "latest") setTimeout(() => { if (upd.state === "latest") setUpdate({ state: "" }); }, 4000);
}

function renderUpdate() {
  const box = $("update");
  if (!box) return;
  box.hidden = !upd.state;
  if (!upd.state) { box.innerHTML = ""; return; }
  const btn = (act, key, primary = false) => `<button data-upd="${act}"${primary ? ' class="primary"' : ""}>${esc(tr(key))}</button>`;
  const close = `<button class="x" data-upd="close" aria-label="${esc(tr("about.close"))}">&#xE711;</button>`;
  let text = "", actions = "";
  switch (upd.state) {
    case "available":
      text = tr("update.available", { v: upd.version }) + (upd.kind === "installed" ? "" : " " + tr("update.portable"));
      actions = (upd.kind === "installed" ? btn("install", "update.install", true) : btn("page", "update.download", true))
        + btn("skip", "update.skip");
      break;
    case "downloading": text = tr("update.downloading", { p: upd.progress }); break;
    case "installing": text = tr("update.installing"); break;
    case "failed": text = tr("update.failed"); actions = btn("page", "update.openPage", true); break;
    case "checkFail": text = tr("update.checkFail"); actions = btn("page", "update.openPage"); break;
    case "latest": text = tr("update.latest", { v: upd.version }); break;
  }
  const busy = upd.state === "downloading" || upd.state === "installing";
  box.innerHTML = `<p>${esc(text)}</p>${actions ? `<div class="acts">${actions}</div>` : ""}${busy ? "" : close}`;
}

async function installUpdate() {
  const update = upd.update;
  if (!update) return;
  let total = 0, got = 0;
  setUpdate({ state: "downloading", progress: "" });
  try {
    await update.downloadAndInstall((ev) => {
      if (ev.event === "Started") total = ev.data.contentLength || 0;
      else if (ev.event === "Progress") {
        got += ev.data.chunkLength;
        setUpdate({ progress: total ? Math.min(100, Math.round((got / total) * 100)) + "%" : (got / 1048576).toFixed(1) + " MB" });
      } else if (ev.event === "Finished") setUpdate({ state: "installing" });
    });
    // Windows closes the app when the installer starts; relaunch covers the other cases.
    await window.__TAURI__.process.relaunch();
  } catch {
    setUpdate({ state: "failed" });
  }
}

$("notice").addEventListener("click", (e) => { if (e.target.closest(".x")) setNotice(null); });
$("update").addEventListener("click", (e) => {
  const b = e.target.closest("[data-upd]");
  if (!b) return;
  switch (b.dataset.upd) {
    case "install": installUpdate(); break;
    case "page": openExternal(RELEASES); setUpdate({ state: "" }); break;
    case "skip": store.set("skipVersion", upd.version); setUpdate({ state: "" }); break;
    case "close": setUpdate({ state: "" }); break;
  }
});

/* ---------- web version: offline copy ---------- */
// The web version registers sw.js (written by scripts/build-web.mjs; the desktop app has none),
// which keeps every file it serves. Once per version and language the chapters for the
// interface language and the Korean originals are fetched in the background, so the whole
// manual reads offline after the first visit.
async function startOffline() {
  if (!("serviceWorker" in navigator) || !window.isSecureContext) return;
  try {
    await navigator.serviceWorker.register("sw.js");
    await navigator.serviceWorker.ready;
  } catch { return; }
  // The first visit is not controlled until the worker claims the page.
  if (!navigator.serviceWorker.controller) {
    await new Promise((r) => { navigator.serviceWorker.addEventListener("controllerchange", r, { once: true }); setTimeout(r, 5000); });
  }
  if (!navigator.serviceWorker.controller) return;
  warmChapters();
}
// The NX chapters are always fetched; the second manual (chapters and images) only while it is
// the selected one.
async function warmChapters() {
  if (!SOURCE?.files) return;
  const nx = SOURCE.files.map((f) => `data/manual/${encodeURIComponent(f)}`);
  for (const f of SOURCE.translated?.[LANG] || []) if (LANG !== "ko") nx.push(`data/manual/${LANG}/${encodeURIComponent(f)}`);
  await warm("warm", LANG, nx);
  if (MANUAL.id === "nx") return;
  const images = SOURCE.civilDesigner.images.map((f) => `${MANUAL.md}images/${encodeURIComponent(f)}`);
  const chapters = manualFiles(SOURCE, MANUAL.id).map((f) => MANUAL.md + encodeURIComponent(f));
  await warm(`warm.${MANUAL.id}`, MANUAL.id, [`${MANUAL.base}site.json`, ...chapters, ...images]);
}
async function warm(slot, what, urls) {
  const key = `warm:${APP_VERSION}:${SOURCE.commit || ""}:${what}`;
  if (store.get(slot) === key) return;
  let failed = false;
  for (let i = 0; i < urls.length; i += 4) {
    const res = await Promise.all(urls.slice(i, i + 4).map((u) => fetch(u).then((r) => r.ok).catch(() => false)));
    if (res.includes(false)) failed = true;
  }
  if (!failed) store.set(slot, key);
}

if (!IS_APP) document.querySelectorAll('[data-cmd="update"], [data-cmd="autoCheck"]').forEach((b) => b.remove());
useSvgIcons();
applyLang(pickLang());
Promise.all([
  fetch("data/site.json").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }),
  fetch("data/source.json").then((r) => (r.ok ? r.json() : null)).catch(() => null),
  fetch("data/app.json").then((r) => (r.ok ? r.json() : null)).catch(() => null),
])
  .then(([site, source, app]) => {
    sites.set("nx", site);
    DATA = site;
    SOURCE = source;
    APP_VERSION = app?.version || "";
    APP_DATE = app?.date || "";
    APP_NOTES = app?.notes || [];
    renderSource();
    renderChapters();
    renderManual();
    renderHome();
    runSearch();
    $("q").focus();
    if (APP_VERSION) $("splash-ver").textContent = "v" + APP_VERSION;
    hideSplashSoon();
    if (IS_APP && autoCheckOn()) setTimeout(() => checkUpdate(false), 3000);
    if (!IS_APP) startOffline();
    // Reopen the manual used last. It stays stored if it cannot be loaded this time.
    const saved = store.get("manual");
    if (saved && saved !== MANUAL.id) switchManual(saved);
  })
  .catch(() => { $("meta").textContent = tr("meta.dataFail"); hideSplash(); });

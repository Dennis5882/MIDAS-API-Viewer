// Resolves a link found in a manual file to the manual file it points at.
// `dir` is the manual's folder under docs/ (see manuals.js); only "manual" has language folders.
// Canonical chapters live in docs/manual/, translations in docs/manual/<lang>/; translated
// files link to each other inside their folder and to canonical-only files with ../.
// Returns { file, lang, anchor } (lang "" = canonical folder), or null for a link that leaves
// docs/manual/ or goes deeper than one language folder.
export function resolveManualLink(href, lang, fromFile, dir = "manual") {
  const root = `/docs/${dir}/`;
  const base = `https://repo.invalid${root}${lang ? lang + "/" : ""}${fromFile || ""}`;
  let url;
  try { url = new URL(href, base); } catch { return null; }
  if (url.origin !== "https://repo.invalid" || !url.pathname.startsWith(root)) return null;
  const parts = decodeURIComponent(url.pathname.slice(root.length)).split("/");
  if (parts.length > (dir === "manual" ? 2 : 1) || !parts[parts.length - 1]) return null;
  const anchor = decodeURIComponent(url.hash.slice(1));
  return parts.length === 2 ? { file: parts[1], lang: parts[0], anchor } : { file: parts[0], lang: "", anchor };
}

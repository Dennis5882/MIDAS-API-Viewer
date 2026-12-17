// Endpoint search over site.json, ported from MIDAS-API's index.html so both rank alike.
// Scores per term: URI exact 100, URI ends with /term 80, URI contains 50, variant value 60,
// key exact 40, article title 30, key prefix (3+ chars) 15. Every term must hit something.

export const norm = (s) => String(s).toUpperCase().replace(/^\/+/, "").trim();

export function parseQuery(text) {
  const raw = norm(text);
  return { raw, terms: raw.split(/[\s,]+/).map(norm).filter(Boolean) };
}

function score(ep, terms, raw, showLegacy) {
  const uri = ep.e.toUpperCase();
  let total = 0;
  for (const term of terms) {
    let best = 0;
    if (uri === term) best = 100;
    else if (uri.endsWith("/" + term)) best = 80;
    else if (uri.includes(term)) best = 50;
    for (const a of ep.a) {
      if (!showLegacy && a.s === "legacy") continue;
      if (a.k.some((k) => k.toUpperCase() === term)) best = Math.max(best, 40);
      else if (term.length >= 3 && a.k.some((k) => k.toUpperCase().startsWith(term))) best = Math.max(best, 15);
      if (a.t.toUpperCase().includes(term)) best = Math.max(best, 30);
      if (a.v && Object.values(a.v).some((vals) => vals.some((v) => String(v).toUpperCase() === term))) best = Math.max(best, 60);
    }
    if (!best) return 0;
    total += best;
  }
  for (const a of ep.a) if (a.t.toUpperCase().includes(raw)) { total += 25; break; }
  return total;
}

// prefixes: Set of first URI segments (DB, OPE, ...); empty means all.
export function search(endpoints, text, { prefixes = new Set(), showLegacy = false } = {}) {
  const { raw, terms } = parseQuery(text);
  let list = endpoints.filter((ep) => !prefixes.size || prefixes.has(ep.e.split("/")[0].toUpperCase()));
  if (terms.length) {
    list = list.map((ep) => [score(ep, terms, raw, showLegacy), ep]).filter(([s]) => s > 0)
      .sort((x, y) => y[0] - x[0] || x[1].e.localeCompare(y[1].e)).map(([, ep]) => ep);
  } else {
    list = list.slice().sort((x, y) => x.e.localeCompare(y.e));
  }
  return { terms, list };
}

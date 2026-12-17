// GitHub-style heading anchors, matching MIDAS-API's build_index.py `slug()` and `anchor()`:
// strip leading #s, lowercase, drop backticks, keep word characters, '-' and ' ',
// then turn each whitespace into '-'. Repeated anchors in one file get -1, -2, ...
export function slug(heading) {
  const text = heading.replace(/^#+\s*/, "").toLowerCase().replace(/`/g, "");
  return text.replace(/[^\p{L}\p{N}\p{M}_\- ]/gu, "").replace(/\s/g, "-");
}

export function createSlugger() {
  const seen = new Map();
  return (heading) => {
    const base = slug(heading);
    const n = seen.has(base) ? seen.get(base) + 1 : 0;
    seen.set(base, n);
    return n ? `${base}-${n}` : base;
  };
}

// Anchors of every ATX heading outside ``` fences, in file order (same rule as build_index.py).
export function anchorsOf(markdown) {
  const next = createSlugger();
  const out = [];
  let fenced = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (line.startsWith("```")) fenced = !fenced;
    else if (!fenced && /^#{1,6} /.test(line)) out.push(next(line));
  }
  return out;
}

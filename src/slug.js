// Heading anchors, matching MIDAS-API's build_index.py `slug()` and `anchor()`:
// - A heading may end with a language-neutral section id, `<a id="db-bmld"></a>` (no space
//   before it). When present, that id is the anchor.
// - Otherwise the anchor is GitHub's: strip leading #s and the id tag, lowercase, drop
//   backticks, keep word characters, '-' and ' ', then turn each whitespace into '-'.
//   Repeated anchors in one file get -1, -2, ... counted over the heading text without the tag,
//   for every heading, including those that carry an id.

// Same pattern as MIDAS-API scripts/manual_sync/common.py HEADING_ID_RE.
export const HEADING_ID_RE = /<a id="([a-z0-9][a-z0-9_\-]*)"><\/a>\s*$/;

export function headingId(heading) {
  const m = HEADING_ID_RE.exec(heading);
  return m ? m[1] : null;
}

export function stripHeadingId(heading) {
  return heading.replace(HEADING_ID_RE, "");
}

export function slug(heading) {
  const text = stripHeadingId(heading).replace(/^#+\s*/, "").toLowerCase().replace(/`/g, "");
  return text.replace(/[^\p{L}\p{N}\p{M}_\- ]/gu, "").replace(/\s/g, "-");
}

export function createSlugger() {
  const seen = new Map();
  return (heading) => {
    const base = slug(heading);
    const n = seen.has(base) ? seen.get(base) + 1 : 0;
    seen.set(base, n);
    return headingId(heading) || (n ? `${base}-${n}` : base);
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

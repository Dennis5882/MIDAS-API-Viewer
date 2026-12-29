// The manuals the viewer can show. One is current at a time: search, filters, chapters, links
// and the start page all come from that one, so entries of two products never mix.
//   base      folder of its site.json
//   md        folder of its chapter files
//   repoDir   folder under MIDAS-API/docs/, used to resolve links and for the GitHub fallback
//   areas     [group, filter chip] for the start page tiles and the chips
//   groups    [group, file name pattern] for the chapter list
export const MANUALS = {
  nx: {
    id: "nx",
    name: "Gen NX · Civil NX",
    short: "NX",
    base: "data/",
    md: "data/manual/",
    repoDir: "manual",
    areas: [["DOC", "DOC"], ["DB", "DB"], ["OPE", "OPE"], ["VIEW", "VIEW"], ["POST", "POST"], ["DESIGN", "DESIGN RATING"]],
    // First digit of a chapter file is its API area: 0 DOC, 1 DB, 2 OPE, 3 VIEW, 4 POST, 5 design/rating, 6 other.
    groups: [["DOC", /^0/], ["DB", /^1/], ["OPE", /^2/], ["VIEW", /^3/], ["POST", /^4/], ["DESIGN", /^5/], ["OTHER", /^6/]],
  },
  // Simplified Chinese only: the chapters are shown as they are in every interface language.
  "civil-designer": {
    id: "civil-designer",
    name: "Civil Designer (简体中文)",
    short: "Designer",
    title: "Civil Designer",
    base: "data/civil-designer/",
    md: "data/civil-designer/",
    repoDir: "civil-designer",
    bodyLang: "zh-CN",
    areas: [["DOC", "DOC"], ["DB", "DB"], ["OPRT", "OPRT"], ["VIEW", "VIEW"], ["POST", "POST"]],
    groups: [["DOC", /^0/], ["DB", /^1/], ["OPRT", /^2/], ["VIEW", /^3/], ["POST", /^4/], ["START", /^6/]],
  },
};

// The second manual is offered only when `npm run sync` found it (source.json "civilDesigner").
export function availableManuals(source) {
  return source?.civilDesigner ? ["nx", "civil-designer"] : ["nx"];
}

// Chapter files of a manual, as recorded in source.json.
export function manualFiles(source, id) {
  return (id === "nx" ? source?.files : source?.civilDesigner?.files) || [];
}

// Image paths in chapter files are relative to the chapter's folder, but the page showing them
// is index.html. Absolute and data: URLs stay as they are.
export function imageSrc(manual, href) {
  return /^([a-z][a-z0-9+.-]*:|\/|#)/i.test(href) ? href : manual.md + href;
}

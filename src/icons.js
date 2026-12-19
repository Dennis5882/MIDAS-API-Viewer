// Icons use the Segoe Fluent Icons font, which only Windows has. Elsewhere (the web version on
// Android, iOS, macOS, Linux) each glyph is swapped for an inline SVG of the same meaning.
const PATHS = {
  "\uE80F": "M4 11l8-7 8 7M6 9.5V20h4.5v-6h3v6H18V9.5",                       // home
  "\uE721": "M10.5 4.5a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM15 15l5 5",              // search
  "\uE8FD": "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",          // list
  "\uE8F1": "M4 4h4v16H4zM10 4h4v16h-4zM15.5 5.5l3.8-1 3.7 14.5-3.8 1z",        // library
  "\uE946": "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 11v6M12 7.5h.01",          // info
  "\uE895": "M19.5 12a7.5 7.5 0 0 1-13.3 4.7M4.5 12a7.5 7.5 0 0 1 13.3-4.7M18 3.5v4h-4M6 20.5v-4h4", // sync
  "\uE81C": "M12 3a9 9 0 1 1-9 9M3 4v4h4M12 7v5l3.5 2",                         // history
  "\uE82D": "M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11",  // book
  "\uE774": "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z", // globe
  "\uE943": "M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 4.5l-3 15",                 // code
  "\uE8B7": "M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z", // folder
  "\uE8A7": "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5", // open in new
  "\uE73E": "M4.5 12.5l5 5 10-11",                                              // check
  "\uE8A5": "M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h7",                         // document
  "\uE80A": "M4 4h16v16H4zM4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16",              // grid
  "\uE768": "M7 4.5v15l12-7.5z",                                                // play
  "\uE7B3": "M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z", // view
  "\uE9D2": "M4 4v16h16M7 16l4-5 3 3 5-7",                                      // chart
  "\uE8FB": "M4.5 12.5l5 5 10-11",                                              // accept
  "\uE711": "M5 5l14 14M19 5L5 19",                                             // close
  "\uE72B": "M15 4.5L7.5 12l7.5 7.5",                                           // back
};

export const needSvgIcons = !/Windows/i.test(navigator.userAgent);

function svgFor(ch) {
  const d = PATHS[ch];
  return d ? `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${d}"/></svg>` : null;
}

function swap(root) {
  root.querySelectorAll(".ico, kbd.ext, .x").forEach((el) => {
    const ch = el.textContent.trim();
    if (ch.length !== 1 || ch.charCodeAt(0) < 0xe000 || ch.charCodeAt(0) > 0xf8ff) return;
    const svg = svgFor(ch);
    if (svg) el.innerHTML = svg;
  });
}

// Swap the glyphs already on the page and any that later renders add (area tiles, the update notice).
export function useSvgIcons() {
  if (!needSvgIcons) return;
  document.documentElement.classList.add("svg-icons");
  swap(document);
  new MutationObserver((records) => {
    for (const r of records) r.addedNodes.forEach((n) => { if (n.nodeType === 1) swap(n.parentElement || n); });
  }).observe(document.body, { childList: true, subtree: true });
}

"use strict";

// Regression: stale getSectionInfo must not repaint a figure with a
// neighbouring figure's image and caption.
//
// GitHub report (2026-08): in Reading view a just-pasted figure showed the
// PREVIOUS figure's image and caption; Editing view was correct, and a full
// re-render fixed it "for a while". Reading view re-renders incrementally and
// runs postprocessors asynchronously, so right after an edit the section info
// can describe an older revision whose lines at [lineStart, lineEnd] still
// hold the previous figure. The figures module extracts markdown from that
// slice and REPLACES the callout's DOM with it, so a stale slice repainted
// Fig. N with Fig. N-1's content (while the label, taken from the DOM title,
// stayed correct — the report's exact fingerprint).
//
// The guard (sectionSliceMatchesDom) discards an extraction that disagrees
// with the rendered DOM — callout title or embed targets — and lets the
// DOM-reconstruction fallbacks take over; a matching extraction keeps using
// the source path unchanged. Each case runs on the ORIGINAL plugin and the
// SUITE and asserts byte-identical DOM, like t2.

const { loadSuite, loadOriginal, assert, fixtures } = require("./harness");
const { ok, eq, htmlEq } = assert;
const { build } = fixtures;

// Reading-view DOM for the CURRENT figure (Fig. 3, img-three.png) — what
// Obsidian actually rendered, mirroring the t2 golden fixture's shape.
// `embedAttrs` lets a case add e.g. a native width attribute.
function fig3Html(titleInner, embedAttrs) {
  return (
    "<div>" +
    '<div class="callout" data-callout="figure">' +
    '<div class="callout-title"><div class="callout-title-inner">' +
    titleInner +
    "</div></div>" +
    '<div class="callout-content">' +
    '<p><span class="internal-embed image-embed" src="img-three.png" alt="Alt"' +
    (embedAttrs ? " " + embedAttrs : "") +
    ">" +
    '<img src="app://x/img-three.png" alt="Alt"></span></p>' +
    "<p>Third caption.</p>" +
    "</div></div>" +
    "<p>^fig-3</p>" +
    "</div>"
  );
}

// Section info describing an OLDER revision: the slice at [lineStart,
// lineEnd] still holds the previous figure's block.
const STALE_SINGLE = [
  "> [!figure] Fig. 2.",
  "> ![[img-two.png|Alt]]",
  "> Second caption.",
  "",
  "^fig-2"
].join("\n");

// Same staleness, but the older block is a multi-image figure — without the
// guard this would repaint the single figure as the neighbour's image row.
const STALE_MULTI = [
  "> [!figure] Fig. 2.",
  "> ![[img-two-a.png|300]] (a) first",
  "> ![[img-two-b.png|300]] (b) second",
  "> Overall caption.",
  "",
  "^fig-2"
].join("\n");

// Untitled neighbour: no title to compare, so the embed-target check must
// catch the mismatch on its own.
const STALE_UNTITLED = [
  "> [!figure]",
  "> ![[img-two.png|Alt]]",
  "> Second caption.",
  "",
  "^fig-2"
].join("\n");

// Fresh info for the same figure — the guard must NOT discard this; the
// source-extraction path (visible as the harness's __stub-rendered marker)
// must keep being used.
const FRESH_SINGLE = [
  "> [!figure] Fig. 3.",
  "> ![[img-three.png|Alt]]",
  "> Third caption.",
  "",
  "^fig-3"
].join("\n");

// Fresh info whose title carries markdown: the source reads "**Fig. 3.**
// Detail" while the DOM's rendered title text is "Fig. 3. Detail". The
// title comparison must see through the formatting and keep the source path.
const FRESH_MD_TITLE = [
  "> [!figure] **Fig. 3.** Detail",
  "> ![[img-three.png|Alt]]",
  "> Third caption.",
  "",
  "^fig-3"
].join("\n");

// Stale info against an explicitly-sized figure: the discarded extraction
// must not strip `tufte-fig-sized` — the DOM's own width attribute carries
// the sizing signal through the fallback.
const STALE_VS_SIZED = [
  "> [!figure] Fig. 2.",
  "> ![[img-two.png|400]]",
  "> Second caption.",
  "",
  "^fig-2"
].join("\n");

function makeCtx(text) {
  return function () {
    return {
      sourcePath: "Test.md",
      frontmatter: null,
      getSectionInfo: () => ({
        lineStart: 0,
        lineEnd: text.split("\n").length - 1,
        text
      }),
      addChild() {}
    };
  };
}

const CASES = [
  {
    name: "stale-single",
    html: fig3Html("Fig. 3."),
    ctx: makeCtx(STALE_SINGLE),
    check(html, label) {
      ok(!/img-two/.test(html), label + ": neighbour's image must not appear");
      ok(/img-three\.png/.test(html), label + ": own image survives");
      ok(!/Second caption\./.test(html), label + ": neighbour's caption must not appear");
      ok(/Third caption\./.test(html), label + ": own caption survives");
      ok(/Fig\. 3\./.test(html), label + ": own label present");
      ok(
        /tufte-fig-image-holder/.test(html) && /tufte-fig-caption-holder/.test(html),
        label + ": figure still gets the decorated layout"
      );
    }
  },
  {
    name: "stale-multi",
    html: fig3Html("Fig. 3."),
    ctx: makeCtx(STALE_MULTI),
    check(html, label) {
      ok(!/img-two-a|img-two-b/.test(html), label + ": neighbour's row must not appear");
      ok(!/tufte-fig-multi/.test(html), label + ": single figure must not become a row");
      ok(/img-three\.png/.test(html), label + ": own image survives");
      ok(/Third caption\./.test(html), label + ": own caption survives");
    }
  },
  {
    name: "stale-untitled",
    html: fig3Html("Figure"),
    ctx: makeCtx(STALE_UNTITLED),
    check(html, label) {
      ok(!/img-two/.test(html), label + ": embed check alone must catch the mismatch");
      ok(/img-three\.png/.test(html), label + ": own image survives");
      ok(/Third caption\./.test(html), label + ": own caption survives");
    }
  },
  {
    name: "fresh-single",
    html: fig3Html("Fig. 3."),
    ctx: makeCtx(FRESH_SINGLE),
    check(html, label) {
      ok(
        /__stub-rendered/.test(html),
        label + ": matching info keeps the source-extraction path"
      );
      ok(
        html.indexOf("![[img-three.png|Alt]]") >= 0,
        label + ": image re-rendered from the section source"
      );
      ok(/Third caption\./.test(html), label + ": caption from the section source");
      ok(!/img-two/.test(html), label + ": sanity");
    }
  },
  {
    name: "fresh-md-title",
    html: fig3Html("<strong>Fig. 3.</strong> Detail"),
    ctx: makeCtx(FRESH_MD_TITLE),
    check(html, label) {
      ok(
        /__stub-rendered/.test(html),
        label + ": a markdown-formatted title must not trip the guard"
      );
      ok(
        html.indexOf("![[img-three.png|Alt]]") >= 0,
        label + ": image re-rendered from the section source"
      );
    }
  },
  {
    name: "stale-vs-sized",
    html: fig3Html("Fig. 3.", 'width="400"'),
    ctx: makeCtx(STALE_VS_SIZED),
    check(html, label) {
      ok(!/img-two/.test(html), label + ": neighbour's image must not appear");
      ok(/img-three\.png/.test(html), label + ": own image survives");
      ok(
        /tufte-fig-sized/.test(html),
        label + ": explicit size survives a guarded pass via the DOM width attribute"
      );
    }
  }
];

async function runFigures(env, record, testCase) {
  const built = build(env, { name: "t12/" + testCase.name, html: testCase.html });
  const ctx = testCase.ctx();
  const result = record.fn(built.el, ctx);
  if (result && typeof result.then === "function") await result;
  await env.settle();
  return built.root.outerHTML;
}

module.exports = async function t12() {
  for (const testCase of CASES) {
    const a = await loadOriginal("figures");
    const procA = a.env.registries.markdownPostProcessors[0];
    eq(procA.pluginId, "tufte-figures", testCase.name + ": original processor owner");

    const b = await loadSuite();
    const procB = b.env.registries.markdownPostProcessors.find(
      (p) => p.pluginId === "tufte-figures"
    );
    ok(!!procB, testCase.name + ": suite exposes the figures processor");

    const ha = await runFigures(a.env, procA, testCase);
    const hb = await runFigures(b.env, procB, testCase);

    testCase.check(ha, testCase.name + " (original)");
    testCase.check(hb, testCase.name + " (suite)");
    htmlEq(ha, hb, testCase.name + ": original vs suite DOM must be byte-equal");
  }

  return CASES.length + " cases";
};

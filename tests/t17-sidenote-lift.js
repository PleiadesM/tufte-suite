"use strict";

// Notes level with their text (the NoteLeveler of tufte-sidenotes). jsdom has
// no layout, so this pins the arithmetic and the wiring:
//
//   A. stackMarginItems(): targets, stacking, captions, margin figures, wide
//      blocks, and random stacks without overlap;
//   B. a pass over a Reading view with stubbed rects: which line a sidenote
//      and a margin note take, writes only on change, one pass per frame;
//   C. where nothing may be lifted: collapsed pane, print, Live Preview,
//      hover preview, theme off;
//   D. unload: no lift, observer or listener left, nothing revived.

const { loadOriginal, load, makeEnv, assert } = require("./harness");
const { ok, eq, deepEq } = assert;

// ---- A. arithmetic --------------------------------------------------------

function arithmetic() {
  const stack = load.loadPluginClass("sidenotes", makeEnv()).stackMarginItems;
  const note = (want, flow, height) => ({ kind: "note", want, flow, height, before: 5, after: 16 });
  const caption = (flow, height) => ({ kind: "caption", flow, height, before: 2, after: 16 });
  const figure = (flow, height) => ({ kind: "figure", flow, height, before: 5, after: 16 });
  const block = (top, bottom) => ({ kind: "block", top, bottom });
  const margins = (items, floor) => stack(items, floor).map((r) => r.margin);

  deepEq(margins([]), [], "nothing to stack");
  deepEq(margins([note(40, 200, 50)]), [-160], "raised to its line");
  deepEq(margins([note(300, 200, 50)]), [100], "lowered to its line when written above");
  deepEq(margins([note(null, 200, 50)]), [null], "no target: the stylesheet's margin");
  // First at 40..90; the second waits until 106; its margin counts from there
  // or from its own place in the text, whichever is lower.
  deepEq(margins([note(40, 200, 50), note(60, 200, 30)]), [-160, -94], "the later one goes below");
  deepEq(margins([note(40, 200, 200), note(60, 210, 30)]), [-160, 0], "pushed by a long note");
  deepEq(margins([note(40, 200, 50), note(150, 200, 30)]), [-160, -50], "room for both");
  deepEq(margins([caption(100, 80), note(110, 400, 30)]), [null, -202], "below a caption");
  // The caption is never moved, and what it is pushed to counts for the next.
  deepEq(margins([note(40, 200, 300), caption(210, 80), note(220, 400, 30)]), [-160, null, 0], "note, caption, note");
  deepEq(margins([note(null, 200, 50), note(210, 220, 30)]), [null, 0], "an unlifted note holds its place");
  deepEq(margins([block(0, 90), note(100, 300, 30)]), [null, -200], "level right under a wide block");
  deepEq(margins([block(0, 120), note(100, 300, 30)]), [null, -164], "clear of a wide block above");
  deepEq(margins([note(180, 230, 100), block(240, 400)]), [-106, null], "ends above a wide block below");
  deepEq(margins([block(0, 170), note(180, 230, 100), block(240, 400)]), [null, 186, null], "no room above it: below");
  deepEq(margins([note(180, 230, 50), block(240, 400)]), [-50, null], "fits above without help");
  deepEq(margins([note(40, 200, 50)], 70), [-130], "a queue that scrolled away still holds");

  // Every block passed on the way down bounds the way back up.
  deepEq(margins([block(0, 60), note(120, 160, 200), block(180, 380), block(420, 620)]), [null, 476, null, null], "not back over a passed block");
  deepEq(margins([note(100, 160, 50), block(120, 200), block(210, 260), block(270, 300)], 90), [156, null, null, null], "blocks closer than the note is high");
  deepEq(margins([note(100, 160, 50), block(155, 200)], 110), [56, null], "a floor leaves no room above");
  deepEq(margins([note(null, 100, 50), block(120, 200)]), [-46, null], "a note without a target avoids a block as well");

  // A margin figure moves only out of a block's way.
  deepEq(margins([figure(100, 50), block(160, 300)]), [null, null], "a margin figure keeps its place");
  deepEq(margins([figure(100, 80), block(160, 300)]), [-36, null], "or ends above the block");
  deepEq(margins([block(0, 90), figure(100, 80), block(160, 300)]), [null, 216, null], "or starts below it");
  deepEq(margins([note(20, 100, 60), figure(110, 80), block(194, 300)]), [-80, -12, null], "above it, under a note");
  deepEq(margins([note(60, 100, 60), figure(110, 80), block(200, 300)]), [-40, 180, null], "below it, no room under the note");

  // A caption stays with its image; the notes above make the room.
  deepEq(margins([caption(100, 80), block(160, 300)]), [null, null], "a caption is never moved");
  deepEq(margins([note(40, 90, 60), caption(100, 50), block(160, 300)]), [-58, null, null], "a note moves up for a caption");
  deepEq(margins([note(20, 80, 20), note(56, 80, 40), caption(100, 50), block(160, 300)]), [-64, -28, null, null], "and so do those above it");
  deepEq(margins([block(0, 35), note(40, 90, 60), caption(100, 50), block(160, 300)]), [null, -50, null, null], "not without room to do so");
  deepEq(
    margins([note(40, 60, 60), note(50, 60, 40), block(120, 170), caption(180, 80), block(300, 400)]),
    [-72, 0, null, null, null],
    "a note goes back above a block when a caption needs it"
  );
  random(stack);

  eq(stack([note(40, 200, 50), note(60, 200, 30)])[1].floor, 106, "reports where the queue above ended");
}

// Nothing in the margin overlaps anything, but for a caption over a block.
function random(stack) {
  let seed = 7;
  let curable = 0;
  let pushed = 0;
  const int = (a, b) => {
    seed = (seed * 48271) % 2147483647;
    return a + (seed % (b - a + 1));
  };
  for (let run = 0; run < 5000; run++) {
    const items = [];
    let y = 0;
    for (let n = int(2, 12); n > 0; n--) {
      const kind = ["note", "figure", "caption", "block"][int(0, 3)];
      const height = int(10, 300);
      if (kind === "block") items.push({ kind, top: (y += int(1, 40)), bottom: (y += height) });
      else {
        y += int(0, 120);
        const want = kind === "note" && int(0, 5) ? y + int(-150, 100) : null;
        items.push({ kind, want, height, flow: y, before: 5, after: 16 });
      }
    }
    const floored = !int(0, 3);
    const placed = stack(items, floored ? int(0, 200) : undefined);
    let clear = -Infinity;
    const boxes = items.map((item, i) => {
      if (item.kind === "block") return item;
      const start = Math.max(item.flow, clear);
      const top = start + (placed[i].margin ?? item.before);
      ok(item.kind !== "caption" || placed[i].margin === null, "a caption is never styled");
      clear = Math.max(clear, top + item.height + item.after);
      return { kind: item.kind, top, bottom: top + item.height };
    });
    // A caption pushed over a block it clears on its own: only when even the
    // highest possible stack above it would push it there.
    if (!floored) {
      let highest = -Infinity;
      items.forEach((item, i) => {
        if (item.kind === "block") return;
        const later = items.filter((other, k) => k > i && other.kind === "block");
        const wall = Math.max(-Infinity, ...items.slice(0, i).filter((other) => other.kind === "block").map((b) => b.bottom));
        const clears = (top) => later.every((b) => top + item.height <= b.top || top >= b.bottom);
        let top = Math.max(item.flow, highest) + item.before;
        if (item.kind === "note" || (item.kind === "figure" && !clears(top))) {
          top = Math.max(highest, wall === -Infinity ? -1e4 : wall);
          for (const b of later) if (top < b.bottom && top + item.height + item.after > b.top) top = b.bottom + item.after;
        }
        if (item.kind === "caption" && later.length && item.flow + item.before + item.height <= later[0].top) {
          curable++;
          if (boxes[i].bottom > later[0].top) {
            pushed++;
            ok(top + item.height > later[0].top, `run ${run}: item ${i} could have kept its place: ${JSON.stringify(items)}`);
          }
        }
        highest = Math.max(highest, top + item.height + item.after);
      });
    }
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => {
        if ([a.kind, b.kind].includes("caption") && [a.kind, b.kind].includes("block")) return;
        const by = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        ok(by < 0.001, `run ${run}: ${a.kind} and ${b.kind} overlap by ${by}: ${JSON.stringify(items)}`);
      })
    );
  }
  ok(curable > 100 && pushed < curable, "the random stacks exercise captions");
  if (process.env.T17_STATS) console.log({ curable, pushed });
}

// ---- B-D. wiring ----------------------------------------------------------

// A section is a rect; a float's rect follows its inline margin. Every
// character box is 10px high with its baseline 8px down.
async function makeView({ html, wrap }) {
  const observers = [];
  const stats = { passes: 0, writes: 0, tufte: true };
  const { env, plugin } = await loadOriginal("sidenotes", {
    seed(env) {
      const { window, document } = env;
      window.ResizeObserver = class {
        constructor(cb) { this.cb = cb; this.targets = new Set(); observers.push(this); }
        observe(el) { this.targets.add(el); }
        disconnect() { this.targets.clear(); this.off = true; }
      };
      const style = (el) => {
        const float = el.matches(".callout") && !el.closest(".flat") ? "right" : "none";
        return {
          float,
          display: el.matches("sup") ? "inline" : "block",
          verticalAlign: el.matches("sup") ? "super" : "baseline",
          fontSize: "30px",
          get marginTop() { return el.style.marginTop || (float === "right" ? "5px" : "0px"); }, // live, as in a browser
          marginBottom: float === "right" ? "16px" : "0px",
          paddingTop: "0px",
          getPropertyValue: (name) => (name === "--tufte-accent" && stats.tufte ? "#b2381f" : "")
        };
      };
      window.getComputedStyle = style;
      const rect = (top, height, width = 200) => ({ top, bottom: top + height, height, width, left: 0, right: width });
      window.Element.prototype.getBoundingClientRect = function () {
        const section = this.closest("[data-top]");
        const top = section ? Number(section.dataset.top) : 0;
        if (this.matches(".callout")) return rect(top + parseFloat(style(this).marginTop), 40);
        if (this.matches("[data-height]")) return rect(top, Number(this.dataset.height));
        return rect(top, 0);
      };
      window.Range.prototype.getClientRects = function () {
        const el = this.startContainer.parentElement;
        const own = el.closest(".callout");
        const at = own ? own.getBoundingClientRect().top : el.getBoundingClientRect().top;
        return [rect(at + Number(el.dataset.line || 0), 10)];
      };
      window.HTMLCanvasElement.prototype.getContext = () => ({
        measureText: () => ({ fontBoundingBoxAscent: 8, fontBoundingBoxDescent: 2 })
      });
      Object.defineProperty(window.Element.prototype, "clientWidth", {
        configurable: true,
        get() { return this.closest(".leaf") ? Number(this.closest(".leaf").dataset.width) : 0; }
      });
      const listeners = new Set();
      document.fonts = {
        listeners,
        addEventListener: (type, fn) => listeners.add(fn),
        removeEventListener: (type, fn) => listeners.delete(fn)
      };
      document.body.innerHTML = (wrap || ((x) => x))(
        '<div class="leaf" data-width="1000"><div class="markdown-reading-view">' +
          '<div class="markdown-preview-view"><div class="markdown-preview-sizer">' +
          '<div class="markdown-preview-pusher"></div>' + html + "</div></div></div></div>"
      );
      document.querySelectorAll(".callout").forEach((el) => {
        const own = el.style.setProperty.bind(el.style);
        el.style.setProperty = (...args) => { stats.writes++; own(...args); };
      });
      env.fixtures.leaves.set("markdown", [
        { view: { containerEl: document.querySelector(".leaf"), getViewData: () => "" } }
      ]);
    }
  });
  const run = plugin.leveler.run;
  plugin.leveler.run = function (view) { stats.passes++; return run.call(this, view); };
  const doc = env.document;
  return {
    env, plugin, observers, stats, doc,
    leaf: doc.querySelector(".leaf"),
    note: (i = 0) => doc.querySelectorAll(".callout")[i],
    margin: (i = 0) => doc.querySelectorAll(".callout")[i].style.getPropertyValue("margin-top"),
    resize: () => observers.filter((o) => !o.off).forEach((o) => o.cb([]))
  };
}

const para = (top, body, height = 100) => `<div class="el-p" data-top="${top}" data-height="${height}">${body}</div>`;
const callout = (top, type, title) =>
  `<div class="el-div" data-top="${top}"><div class="callout" data-callout="${type}"><div class="callout-title">` +
  `<div class="callout-title-inner">${title}</div></div><div class="callout-content"><p>Note</p></div></div></div>`;
const SIDENOTE = para(0, '<p>One <sup class="tufte-sidenote-ref" data-line="50">1</sup></p>') + callout(110, "sidenote", "1");

async function wiring() {
  // The mark's box is at 50, so its baseline is 58 and its line's 58 + 30/3 + 1
  // = 69. The note's first baseline is 8 below its top: top 61, from 110.
  let v = await makeView({ html: SIDENOTE });
  eq(v.margin(), "-49px", "a sidenote is level with its number's line");
  eq(v.note().style.getPropertyPriority("margin-top"), "important", "and outranks the stylesheet");

  const { writes } = v.stats;
  v.stats.passes = 0;
  v.resize();
  eq(v.stats.passes, 1, "a size change runs one pass, at once");
  eq(v.stats.writes, writes, "a pass that changes nothing writes nothing");

  // Several causes in one frame: one pass.
  v.stats.passes = 0;
  v.plugin.leveler.scheduleAll();
  v.plugin.leveler.scheduleAll();
  v.doc.fonts.listeners.forEach((fn) => fn());
  await v.env.settle();
  eq(v.stats.passes, 1, "causes within a frame coalesce");
  v.stats.passes = 0;
  v.plugin.leveler.scheduleAll();
  v.resize();
  await v.env.settle();
  eq(v.stats.passes, 1, "a resize pass takes over the scheduled one");

  // New sections are observed; an edit inside a section schedules a pass.
  const sizer = v.doc.querySelector(".markdown-preview-sizer");
  const added = v.doc.createElement("div");
  sizer.appendChild(added);
  await v.env.settle();
  ok(v.observers[0].targets.has(added), "an attached section is observed");
  v.stats.passes = 0;
  v.doc.querySelector("p").appendChild(v.doc.createElement("em"));
  await v.env.settle();
  eq(v.stats.passes, 1, "a change inside a section runs a pass");
  v.doc.querySelector("sup").dataset.line = "20";
  v.resize();
  eq(v.margin(), "-79px", "the note follows its line");
  v.doc.querySelector("sup").remove();
  v.resize();
  eq(v.note().hasAttribute("style"), false, "no mark on the page: back to the stylesheet");

  // Margin notes. Baselines are both 8 down: the tops coincide.
  const M = (top) => callout(top, "marginnote", "Marginnote");
  v = await makeView({ html: para(0, "<p>A</p>") + para(110, "<p>B</p>") + M(220) + para(220, "<p>C</p>") });
  eq(v.margin(), "-110px", "a margin note takes the block above");
  v = await makeView({ html: para(0, "<p>A</p>") + para(110, "<h2>B</h2>", 30) + M(150) + para(170, "<p>C</p>") });
  eq(v.margin(), "20px", "under a heading it takes the block below");
  v = await makeView({ html: para(0, "<p>A</p>") + M(110) + M(110) + para(110, "<p>C</p>") });
  deepEq([v.margin(0), v.margin(1)], ["-110px", "-54px"], "two on one block stack");

  // The source decides when the note touches only the block below.
  for (const [text, expected] of [["A\n\n> note\n- C", "20px"], ["A\n> note\n- C", "-110px"], ["A\n\n> note\n\n- C", "-110px"]]) {
    v = await makeView({ html: para(0, "<p>A</p>") + M(110) + para(130, "<p>C</p>") });
    const line = text.split("\n").indexOf("> note");
    v.env.registries.markdownPostProcessors[0].fn(v.note().parentElement, {
      sourcePath: "x.md",
      getSectionInfo: () => ({ text, lineStart: line, lineEnd: line })
    });
    v.resize();
    eq(v.margin(), expected, "source " + JSON.stringify(text));
  }

  // Sections above detached by scrolling: the note keeps its place.
  v = await makeView({ html: SIDENOTE });
  v.doc.querySelector(".el-p").remove();
  v.doc.querySelector(".markdown-preview-pusher").style.marginBottom = "110px";
  v.resize();
  eq(v.margin(), "-49px", "its line scrolled out of the page: unchanged");
}

async function exclusions() {
  let v = await makeView({ html: SIDENOTE });
  v.leaf.dataset.width = "760";
  v.resize();
  eq(v.note().hasAttribute("style"), false, "collapsed at 760px: lift removed");
  v.leaf.dataset.width = "761";
  v.resize();
  eq(v.margin(), "-49px", "lifted again above it");

  v = await makeView({ html: SIDENOTE.replace(/class="callout"/, 'class="callout flat"') });
  eq(v.margin(), "", "a callout that does not float is left alone");

  // A note inside another callout floats in that callout, not in the margin.
  const outer = (body) => `<div class="el-div" data-top="0" data-height="200"><div class="callout" data-callout="note"><div class="callout-content">${body}</div></div></div>`;
  v = await makeView({ html: outer(SIDENOTE) });
  eq(v.doc.querySelector('[data-callout="sidenote"]').hasAttribute("style"), false, "nested in a callout: left alone");
  v = await makeView({ html: `<div class="el-ul" data-top="0" data-height="200"><ul><li>${SIDENOTE}</li></ul></div>` });
  eq(v.margin(), "-49px", "in a list item: leveled");

  for (const [name, wrap] of [
    ["print", (x) => `<div class="print">${x}</div>`],
    ["Live Preview", (x) => `<div class="markdown-source-view mod-cm6">${x}</div>`]
  ]) {
    v = await makeView({ html: SIDENOTE, wrap });
    v.resize();
    eq(v.margin(), "", name + ": never lifted");
  }
  // Hover previews and canvas cards have no .markdown-reading-view.
  v = await makeView({ html: SIDENOTE, wrap: (x) => x.replace('class="markdown-reading-view"', 'class="markdown-embed-content"') });
  eq(v.observers.length, 0, "no margin: not even observed");

  v = await makeView({ html: SIDENOTE });
  v.env.app.vault.getConfig = () => "Other";
  v.stats.tufte = false;
  v.plugin.refreshLivePreview();
  eq(v.note().hasAttribute("style"), false, "another theme: lifts removed");
  ok(v.observers.every((o) => o.off), "and no longer observed");
}

async function unload() {
  const v = await makeView({ html: SIDENOTE });
  eq(v.doc.fonts.listeners.size, 1, "listens for fonts");
  const note = v.note();
  const section = note.parentElement;
  section.remove(); // scrolled out: still to be cleaned
  v.plugin.scheduleRefresh();
  v.plugin.leveler.scheduleAll();
  v.stats.passes = 0;
  v.plugin.unload();
  eq(note.hasAttribute("style"), false, "a detached note's lift is removed");
  eq(v.doc.fonts.listeners.size, 0, "font listener removed");
  ok(v.observers.every((o) => o.off), "size observers disconnected");
  v.doc.querySelector(".markdown-preview-sizer").appendChild(section);
  await v.env.settle();
  eq(v.stats.passes, 0, "no pass after unload");
  eq(v.plugin.leveler.views.size, 0, "a refresh under way does not track again");
  eq(note.hasAttribute("style"), false, "and nothing is lifted");
}

module.exports = async function t17() {
  arithmetic();
  await wiring();
  await exclusions();
  await unload();
  return "arithmetic, targets, coalescing, exclusions, unload";
};

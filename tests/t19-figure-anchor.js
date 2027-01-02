"use strict";

// The `^fig-N` line under a figure, in Live Preview: folded away with the
// blank lines above it, back while the selection touches the figure.

const { loadSuite, assert } = require("./harness");
const { ok, eq, deepEq } = assert;

const FIG = "> [!figure] Fig. 1.\n> ![[a.png]]\n> Caption";

const notCode = { resolveInner: () => null };
// The document after `mark` is code.
const codeFrom = (text, mark) => ({
  resolveInner: (pos) =>
    pos >= text.indexOf(mark) ? { type: { name: "x" }, parent: { type: { name: "HyperMD-codeblock" }, parent: null } } : null
});

let editorField;
function makeState(text, opts = {}) {
  return {
    field: (f) => (f === editorField ? { hasFocus: opts.focus !== false } : opts.live !== false),
    selection: { ranges: (opts.sel || [[0, 0]]).map(([from, to]) => ({ from, to })) },
    doc: { iterLines: () => text.split("\n") },
    tree: opts.tree || notCode
  };
}

module.exports = async function t19() {
  const a = await loadSuite();
  editorField = a.env.obsidian.editorEditorField;
  const record = a.env.registries.editorExtensions.find((r) => r.pluginId === "tufte-figures");
  ok(record && record.ext[0].spec, "the figures module registers a state field");
  const [field, watcher] = record.ext;
  const { spec } = field;
  const folds = (value) => spec.provide(field).get(value);

  // What a document folds, as text.
  const folded = (text, opts) =>
    folds(spec.create(makeState(text, opts))).map((d) => {
      eq(d.value.replace.block, true, "whole lines");
      return text.slice(d.from, d.to);
    });

  // ---- which lines ----
  const doc = "Text.\n\n" + FIG + "\n\n^fig-1\n\nAfter.";
  deepEq(folded(doc), ["\n^fig-1"], "the blank line and the anchor; the blank line after stays");
  deepEq(folded("T\n" + FIG + "\n\n\n  \n ^fig-12 \nAfter"), ["\n\n  \n ^fig-12 "], "all blank lines above it");
  deepEq(folded("T\n" + FIG + "\n\n^fig-1"), ["\n^fig-1"], "at the end of the note");
  for (const type of ["figure-full", "figure-margin", "marginnote", "Figure"]) {
    deepEq(folded("T\n> [!" + type + "]\n> ![[a.png]]\n\n^fig-2\n"), ["\n^fig-2"], type);
  }
  deepEq(folded("T\n" + FIG + "\n\n^fig-1\n\n" + FIG + "\n\n^fig-2\n"), ["\n^fig-1", "\n^fig-2"], "two figures");
  const stays = {
    "no figure above": "T\n\n^fig-1\n",
    "text between": "T\n" + FIG + "\n\nText\n\n^fig-1\n",
    "no blank line: part of the callout": "T\n" + FIG + "\n^fig-1\n",
    "another callout": "T\n> [!note] N\n> Text\n\n^fig-1\n",
    "a plain quotation after the figure": "T\n" + FIG + "\n\n> Quote\n\n^fig-1\n",
    "another id": "T\n" + FIG + "\n\n^other\n",
    "more on the line": "T\n" + FIG + "\n\n^fig-1 x\n",
    "an indented sample": "T\n    > [!figure] F\n    > ![[a.png]]\n\n    ^fig-1\n"
  };
  for (const why of Object.keys(stays)) deepEq(folded(stays[why]), [], "stays: " + why);
  deepEq(folded(""), [], "an empty note");

  // ---- mode, code, selection ----
  deepEq(folded(doc, { live: false }), [], "Source mode shows it");
  deepEq(folded(doc, { tree: codeFrom(doc, "> [!") }), [], "code shows it");
  deepEq(folded(doc, { tree: codeFrom(doc, "^fig") }), [], "…also when only the anchor is code");
  const fig = doc.indexOf("> [!");
  const end = doc.indexOf("^fig-1") + 6;
  const open = (...sel) => folded(doc, { sel }).length === 0;
  eq(open([fig - 1, fig - 1]), false, "folded with the cursor before the figure");
  eq(open([fig, fig]), true, "open with the cursor in the figure");
  eq(open([end - 7, end - 7]), true, "…on the blank line");
  eq(open([end, end]), true, "…at the end of the anchor");
  eq(open([end + 1, end + 1]), false, "folded with the cursor after it");
  eq(open([0, doc.length]), true, "open inside a selection");
  eq(open([0, 0], [end, end]), true, "every cursor counts");
  eq(folded(doc, { sel: [[fig, fig]], focus: false }).length, 1, "folded when the editor is not focused");

  // ---- worked out again when it has to be, and only then ----
  const state = makeState(doc);
  const first = spec.create(state);
  const step = (value, next, more) =>
    spec.update(value, Object.assign({ startState: state, state: next, effects: [], isUserEvent: () => false }, more));
  ok(step(first, makeState(doc)) === first, "nothing relevant: the same value");
  const inside = makeState(doc, { sel: [[fig, fig]] });
  eq(folds(step(first, inside, { selection: {} })).length, 0, "a cursor move");
  const pressed = step(first, inside, { selection: {}, isUserEvent: (e) => e === "select.pointer" });
  ok(pressed === first, "nothing moves under a pressed mouse");
  eq(folds(step(pressed, inside, { selection: {} })).length, 0, "the release");
  const scrollDOM = a.env.document.createElement("div");
  const press = (button) => scrollDOM.dispatchEvent(new a.env.window.MouseEvent("mousedown", { button }));
  const pointer = { selection: {}, isUserEvent: (e) => e === "select.pointer" };
  const watching = new watcher.cls({ scrollDOM });
  press(2);
  eq(folds(step(first, inside, pointer)).length, 0, "a right-click has no such release: at once");
  press(0);
  ok(step(first, inside, pointer) === first, "the left button again");
  watching.destroy();
  press(2);
  ok(step(first, inside, pointer) === first, "no listener left behind");
  const away = makeState(doc, { sel: [[fig, fig]], focus: false });
  eq(folds(step(step(first, inside, { selection: {} }), away, { effects: [{}] })).length, 1, "the focus leaves");
  eq(folds(step(first, makeState(doc, { live: false }))).length, 0, "a switch to Source mode");
  eq(folds(step(first, makeState(doc, { tree: codeFrom(doc, "> [!") }))).length, 0, "a late parse");
  const longer = "More. " + doc;
  const moved = folds(step(first, makeState(longer), { docChanged: true }));
  deepEq(moved.map((d) => longer.slice(d.from, d.to)), ["\n^fig-1"], "an edit above");

  a.plugin.unload();
  eq(a.env.registries.editorExtensions.length, 0, "unloading removes the extension");
  return "folded away from the cursor";
};

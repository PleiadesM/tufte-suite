"use strict";

// The suite-level "Tables (Tufte theme)" section: one toggle that puts the
// class the Tufte theme draws table borders for on <body>, and keeps the
// choice in the suite's data.json as "__tableBorders" (absent when off).

const { loadSuite, assert } = require("./harness");
const { ok, eq, deepEq } = assert;

const SUITE_DATA = ".obsidian/plugins/tufte-suite/data.json";
const CLASS = "tufte-table-borders";
const KEY = "__tableBorders";

const hasClass = (res) => res.env.document.body.classList.contains(CLASS);
const saved = (res) => JSON.parse(res.env.adapter.__text(SUITE_DATA));
const withData = (data) => ({
  seed: (env) => env.adapter.__seed(SUITE_DATA, JSON.stringify(data))
});

// The settings page's top-level rows, in order.
function openPage(res) {
  const tab = res.env.registries.settingTabs[0];
  tab.containerEl = res.env.document.createElement("div");
  tab.display();
  return Array.from(tab.containerEl.querySelectorAll(":scope > .setting-item")).map((el) => ({
    el,
    name: el.querySelector(".setting-item-name").textContent,
    desc: el.querySelector(".setting-item-description").textContent,
    heading: el.classList.contains("setting-item-heading"),
    control: res.env.registries.settings.find((s) => s.settingEl === el).components[0]
  }));
}

module.exports = async function t18() {
  // ---- off by default ----
  const a = await loadSuite();
  eq(hasClass(a), false, "no class by default");
  eq(KEY in saved(a), false, "no key saved by default");

  const page = openPage(a);
  const at = page.findIndex((r) => r.name === "Table borders");
  ok(at > 0, "the page has a 'Table borders' row");
  const row = page[at];
  eq(row.desc, "Frame the tables in your notes, with thin lines between rows and a tint behind the headings and the first column.", "its description");
  eq(row.control.getValue(), false, "the toggle shows off");
  deepEq(
    page.filter((r) => r.heading).slice(-2).map((r) => r.name),
    ["Tables (Tufte theme)", "Typefaces (Tufte theme)"],
    "the Tables section comes directly before Typefaces"
  );
  eq(page[at - 1].name, "Tables (Tufte theme)", "the row stands under the Tables heading");

  // ---- on: applied and saved, with the page and the modules left alone ----
  const pageEl = row.el.parentElement;
  const subs = a.plugin.loadedSubs.slice();
  await row.control.fireChange(true);
  await a.env.settle();
  eq(hasClass(a), true, "turning it on sets the class");
  eq(saved(a)[KEY], true, "…and saves the key");
  ok(row.el.parentElement === pageEl, "the page is not redrawn");
  ok(
    a.plugin.loadedSubs.length === subs.length && a.plugin.loadedSubs.every((s, i) => s === subs[i]),
    "the modules are not reloaded"
  );
  a.plugin.unload();
  eq(hasClass(a), false, "unloading the Suite removes the class");
  eq(saved(a)[KEY], true, "…and keeps the choice");

  // ---- a load with the key saved, then off, beside other saved data ----
  const others = {
    __modules: { inline: false },
    __typefaces: { serifWeight: "500" },
    figures: { labelPrefix: "X." }
  };
  const b = await loadSuite(withData(Object.assign({ [KEY]: true }, others)));
  eq(hasClass(b), true, "a saved key sets the class at load");
  const before = saved(b);
  const rowB = openPage(b).find((r) => r.name === "Table borders");
  eq(rowB.control.getValue(), true, "the toggle shows on");
  await rowB.control.fireChange(false);
  await b.env.settle();
  eq(hasClass(b), false, "turning it off removes the class");
  delete before[KEY];
  deepEq(saved(b), before, "…and only its key; the other saved data is kept");
  eq(saved(b).figures.labelPrefix, "X.", "a module's saved setting is still there");
  eq(saved(b).__typefaces.serifWeight, "500", "a saved typeface is still there");

  // ---- translated ----
  const de = await loadSuite({
    seed: (env) =>
      Object.defineProperty(env.window, "localStorage", {
        configurable: true,
        value: { getItem: (k) => (k === "language" ? "de" : null) }
      })
  });
  const rowDe = openPage(de).find((r) => r.name === "Tabellenrahmen");
  ok(rowDe, "the row's name is German under German");
  eq(rowDe.desc, "Rahmt die Tabellen der Notizen ein, mit feinen Linien zwischen den Zeilen und einem hellen Farbton hinter der Kopfzeile und der ersten Spalte.", "…and its description");

  return "off by default; on, reload, off, unload; other data kept; German";
};

"use strict";

// The suite-level "Typefaces (Tufte theme)" section: a Latin/Companions
// in-page tab bar. The Latin pane keeps the four knobs (serif/sans face +
// weight). The Companions pane holds ordered per-script SLOTS from the
// COMPANION_SCRIPTS catalog — each slot a serif face, a sans face and two
// FIXED weights (synthesized @font-face remap families injected in a
// suite-owned <style>) — plus an add-a-script row. Slots compose into the
// two --tufte-cjk-* properties in order (the Han-shape preference), with
// intermediate generics stripped so later slots stay reachable; a composed
// chain equal to the theme's own default is REMOVED, keeping a pristine
// setup on pure theme CSS. Pre-companion data (flat cjk* keys) reads as a
// single Chinese slot and migrates on the first companions save. The
// "Other…" picker lists system fonts — filtered per script for companion
// slots. (jsdom has no FontFace, so the filters exercise their
// name-heuristic path here; the blank-font probe is validated in the
// Chrome harness.)

const { loadSuite, assert } = require("./harness");
const { ok, eq, deepEq } = assert;

const SUITE_DATA = ".obsidian/plugins/tufte-suite/data.json";
const PROPS = [
  "--tufte-serif-latin",
  "--tufte-serif-weight",
  "--tufte-sans-latin",
  "--tufte-sans-weight",
  "--tufte-cjk-serif",
  "--tufte-cjk-sans"
];
const STYLE_ID = "tufte-suite-cjk-weights";

function pane(container) {
  return container.querySelector(".tufte-suite-typeface-content");
}
// Every setting row inside the typeface pane, slot boxes included.
function paneSettings(env, container) {
  const p = pane(container);
  if (!p) return [];
  return Array.from(p.querySelectorAll(".setting-item")).map((el) =>
    env.registries.settings.find((s) => s.settingEl === el)
  );
}
// Dropdown-bearing rows (slot headings and text rows drop out).
function typefaceSettings(env, container) {
  return paneSettings(env, container).filter(
    (s) => s && s.components.some((c) => c.kind === "dropdown")
  );
}
function rowByName(env, container, name) {
  return paneSettings(env, container).find((s) => s && s.name === name);
}
function clickTab(container, which) {
  const btns = container.querySelectorAll(".tufte-suite-typeface-tabs button");
  btns[which === "companions" ? 1 : 0].click();
}
function optionValues(setting) {
  return Array.from(setting.components[0].selectEl.querySelectorAll("option")).map((o) =>
    o.getAttribute("value")
  );
}
function renderTab(res) {
  const tab = res.env.registries.settingTabs[0];
  tab.containerEl = res.env.document.createElement("div");
  tab.display();
  return tab;
}
// A slot heading's extra button by its icon name (stubbed as data-icon).
function slotButton(headingSetting, icon) {
  return headingSetting.components.find(
    (c) => c.kind === "extra-button" && c.buttonEl.getAttribute("data-icon") === icon
  );
}

const ZH_ROWS = [
  "Chinese — serif companion (宋体)",
  "Serif companion — fixed weight",
  "Chinese — sans companion (黑体)",
  "Sans companion — fixed weight"
];

module.exports = async function t10() {
  // ---- defaults: no inline knob styles; Latin tab renders first ----
  const a = await loadSuite();
  for (const p of PROPS) {
    eq(a.env.document.body.style.getPropertyValue(p), "", p + " unset by default");
  }
  eq(a.env.document.getElementById(STYLE_ID), null, "no synthesized weight css by default");

  const tab = renderTab(a);
  const bar = tab.containerEl.querySelector(".tufte-suite-typeface-tabs");
  ok(bar, "the Latin/Companions tab bar renders");
  eq(bar.querySelectorAll("button").length, 2, "two tabs");
  ok(bar.querySelectorAll("button")[0].classList.contains("is-active"), "Latin tab active by default");

  let dds = typefaceSettings(a.env, tab.containerEl);
  eq(dds.length, 4, "Latin tab: four dropdowns");
  deepEq(
    dds.map((s) => s.name),
    [
      "Serif — reading face",
      "Serif — reading weight",
      "Sans — data & interface face",
      "Sans — data & interface weight"
    ],
    "Latin rows in series order"
  );
  eq(optionValues(dds[0]).length, 8, "serif faces: default + 6 + Other");
  eq(optionValues(dds[1]).length, 10, "serif weights: default + 9");
  eq(optionValues(dds[2]).length, 6, "sans faces: default + 4 + Other");
  eq(optionValues(dds[3]).length, 10, "sans weights: default + 9");
  const sansValues = optionValues(dds[2]);
  ok(sansValues.some((v) => v && v.indexOf("Cabin, ") === 0), "Cabin is offered as the bundled face");

  // ---- the Companions tab: one default Chinese slot + the add row ----
  clickTab(tab.containerEl, "companions");
  ok(
    tab.containerEl.querySelectorAll(".tufte-suite-typeface-tabs button")[1].classList.contains("is-active"),
    "Companions tab activates on click"
  );
  eq(
    tab.containerEl.querySelectorAll(".tufte-suite-companion-slot").length,
    1,
    "one slot box by default"
  );
  ok(rowByName(a.env, tab.containerEl, "Chinese (Simplified) · 简体中文"), "…headed as the Chinese slot");
  let zh = typefaceSettings(a.env, tab.containerEl);
  deepEq(
    zh.slice(0, 4).map((s) => s.name),
    ZH_ROWS,
    "the Chinese slot's four rows in series order"
  );
  const addRow = rowByName(a.env, tab.containerEl, "Add a companion script");
  ok(addRow, "the add-a-script row is present");
  const addable = optionValues(addRow);
  ok(addable.indexOf("ja") !== -1, "Japanese is offered");
  ok(addable.indexOf("zh") === -1, "the Chinese script already in use is not re-offered");
  eq(optionValues(zh[0]).length, 4, "Chinese serifs: default + 2 + Other");
  eq(optionValues(zh[1]).length, 10, "serif weights: follow-Latin + 9");
  eq(optionValues(zh[2]).length, 3, "Chinese sans: default + 1 + Other");
  ok(
    optionValues(zh[0]).some((v) => v && v.indexOf('"Source Han Serif SC"') === 0 && v.indexOf('"Songti SC"') !== -1),
    "Source Han Serif preset keeps the system chain behind it"
  );

  // A preset applies byte-identically to its own property and nothing else.
  const sourceHanSans = optionValues(zh[2]).find((v) => v && v.indexOf('"Source Han Sans SC"') === 0);
  await zh[2].components[0].fireChange(sourceHanSans);
  await a.env.settle();
  eq(a.env.document.body.style.getPropertyValue("--tufte-cjk-sans"), sourceHanSans, "Chinese sans preset applied byte-equal");
  eq(a.env.document.body.style.getPropertyValue("--tufte-cjk-serif"), "", "the serif side stays at theme default (property removed)");
  eq(a.env.document.body.style.getPropertyValue("--tufte-sans-latin"), "", "the Latin sans knob is untouched");
  const persistedP = JSON.parse(a.env.adapter.__text(SUITE_DATA));
  deepEq(
    persistedP.__typefaces.companions,
    [{ script: "zh", sans: sourceHanSans }],
    "the slot persists in the companions shape"
  );
  zh = typefaceSettings(a.env, tab.containerEl);
  await zh[2].components[0].fireChange("");
  await a.env.settle();
  eq(a.env.document.body.style.getPropertyValue("--tufte-cjk-sans"), "", "back to theme default (property removed)");
  const persistedP2 = JSON.parse(a.env.adapter.__text(SUITE_DATA));
  ok(!("__typefaces" in persistedP2), "a lone untouched Chinese slot stores nothing");

  // ---- the FIXED weight: synthesized remap family + style element ----
  zh = typefaceSettings(a.env, tab.containerEl);
  await zh[3].components[0].fireChange("600");
  await a.env.settle();
  const fronted = a.env.document.body.style.getPropertyValue("--tufte-cjk-sans");
  ok(fronted.indexOf('"Tufte Companion Sans zh", ') === 0, "the synthesized family fronts the sans chain");
  ok(fronted.indexOf('"PingFang SC"') !== -1, "…over the theme's default chain");
  const styleEl = a.env.document.getElementById(STYLE_ID);
  ok(styleEl, "the suite injects its weight style element");
  ok(styleEl.textContent.indexOf('font-family: "Tufte Companion Sans zh"') !== -1, "…declaring the synthesized family");
  ok(styleEl.textContent.indexOf("font-weight: 100 500") !== -1, "…with a base range");
  ok(styleEl.textContent.indexOf("font-weight: 600 900") !== -1, "…and a bold range");
  ok(styleEl.textContent.indexOf('local("PingFang SC Semibold")') !== -1, "…mapped to the named 600 cut");
  const persistedW = JSON.parse(a.env.adapter.__text(SUITE_DATA));
  deepEq(persistedW.__typefaces.companions, [{ script: "zh", sansWeight: "600" }], "the weight persists on the slot");

  // Weight + non-default face compose: Source Han Serif at 700.
  zh = typefaceSettings(a.env, tab.containerEl);
  const sourceHanSerif = optionValues(zh[0]).find((v) => v && v.indexOf('"Source Han Serif SC"') === 0);
  await zh[0].components[0].fireChange(sourceHanSerif);
  await a.env.settle();
  zh = typefaceSettings(a.env, tab.containerEl);
  await zh[1].components[0].fireChange("700");
  await a.env.settle();
  const serifFronted = a.env.document.body.style.getPropertyValue("--tufte-cjk-serif");
  ok(
    serifFronted.indexOf('"Tufte Companion Serif zh", "Source Han Serif SC", ') === 0,
    "serif chain fronted over the chosen preset"
  );
  const styleTxt = a.env.document.getElementById(STYLE_ID).textContent;
  ok(styleTxt.indexOf('local("Source Han Serif SC Bold")') !== -1, "serif base range maps to the named 700 cut");
  ok(styleTxt.indexOf('local("Source Han Serif SC Heavy")') !== -1, "serif bold range maps to the named 900 cut");
  ok(styleTxt.indexOf('font-family: "Tufte Companion Sans zh"') !== -1, "both series coexist in the style element");

  // Back to follow-Latin: style pruned, chain returns to the plain preset.
  zh = typefaceSettings(a.env, tab.containerEl);
  await zh[1].components[0].fireChange("");
  await zh[3].components[0].fireChange("");
  await a.env.settle();
  eq(a.env.document.getElementById(STYLE_ID), null, "style element removed when no fixed weights remain");
  eq(a.env.document.body.style.getPropertyValue("--tufte-cjk-serif"), sourceHanSerif, "serif chain back to the plain preset stack");

  // ---- a second slot: order composes, reorder flips it, removal restores ----
  let add = rowByName(a.env, tab.containerEl, "Add a companion script");
  await add.components[0].fireChange("ja");
  await a.env.settle();
  eq(tab.containerEl.querySelectorAll(".tufte-suite-companion-slot").length, 2, "two slot boxes after adding Japanese");
  ok(rowByName(a.env, tab.containerEl, "Japanese — serif companion (明朝)"), "the Japanese serif row renders");
  const composedSerif = a.env.document.body.style.getPropertyValue("--tufte-cjk-serif");
  const zhAt = composedSerif.indexOf('"Source Han Serif SC"');
  const jaAt = composedSerif.indexOf('"Hiragino Mincho ProN"');
  ok(zhAt !== -1 && jaAt !== -1, "both scripts' chains compose into the serif property");
  ok(zhAt < jaAt, "…in slot order (Chinese first)");
  eq(
    composedSerif.indexOf("serif,"),
    -1,
    "no generic survives mid-chain — later slots stay reachable"
  );
  const composedSans = a.env.document.body.style.getPropertyValue("--tufte-cjk-sans");
  ok(
    composedSans.indexOf('"PingFang SC"') !== -1 && composedSans.indexOf('"Hiragino Sans"') !== -1,
    "the sans property composes both scripts' default chains"
  );
  const persistedJ = JSON.parse(a.env.adapter.__text(SUITE_DATA));
  deepEq(
    persistedJ.__typefaces.companions,
    [{ script: "zh", serif: sourceHanSerif }, { script: "ja" }],
    "both slots persist in order"
  );
  ok(
    optionValues(rowByName(a.env, tab.containerEl, "Add a companion script")).indexOf("ja") === -1,
    "an in-use script leaves the add dropdown"
  );

  // Reorder: move Japanese up — its chain now leads.
  const jaHead = rowByName(a.env, tab.containerEl, "Japanese · 日本語");
  ok(jaHead, "the Japanese slot heading renders");
  const upBtn = slotButton(jaHead, "arrow-up");
  ok(upBtn, "…with a move-up button");
  await upBtn.clickCb();
  await a.env.settle();
  const flipped = a.env.document.body.style.getPropertyValue("--tufte-cjk-serif");
  ok(
    flipped.indexOf('"Hiragino Mincho ProN"') < flipped.indexOf('"Source Han Serif SC"'),
    "after moving up, the Japanese chain leads (Han shapes follow slot order)"
  );

  // Remove Japanese: back to the Chinese slot alone.
  const jaHead2 = rowByName(a.env, tab.containerEl, "Japanese · 日本語");
  const trash = slotButton(jaHead2, "trash");
  await trash.clickCb();
  await a.env.settle();
  eq(tab.containerEl.querySelectorAll(".tufte-suite-companion-slot").length, 1, "one slot box after removal");
  eq(a.env.document.body.style.getPropertyValue("--tufte-cjk-serif"), sourceHanSerif, "the serif chain is the Chinese preset again");
  zh = typefaceSettings(a.env, tab.containerEl);
  await zh[0].components[0].fireChange("");
  await a.env.settle();
  const persistedR = JSON.parse(a.env.adapter.__text(SUITE_DATA));
  ok(!("__typefaces" in persistedR), "all-default companions prune away entirely");

  // Removing the last slot resets to the default Chinese slot.
  const zhHead = rowByName(a.env, tab.containerEl, "Chinese (Simplified) · 简体中文");
  const zhTrash = slotButton(zhHead, "trash");
  await zhTrash.clickCb();
  await a.env.settle();
  eq(tab.containerEl.querySelectorAll(".tufte-suite-companion-slot").length, 1, "the last slot cannot be removed away");
  ok(rowByName(a.env, tab.containerEl, "Chinese (Simplified) · 简体中文"), "…and is the default Chinese slot");

  // ---- Latin flows (Cabin preset; persistence; pruning) ----
  clickTab(tab.containerEl, "latin");
  dds = typefaceSettings(a.env, tab.containerEl);
  const cabin = optionValues(dds[2]).find((v) => v && v.indexOf("Cabin, ") === 0);
  await dds[2].components[0].fireChange(cabin);
  await a.env.settle();
  eq(a.env.document.body.style.getPropertyValue("--tufte-sans-latin"), cabin, "sans face applied as an inline body style");

  clickTab(tab.containerEl, "latin");
  dds = typefaceSettings(a.env, tab.containerEl);
  await dds[3].components[0].fireChange("600");
  await a.env.settle();
  eq(a.env.document.body.style.getPropertyValue("--tufte-sans-weight"), "600", "sans weight applied");

  const persisted = JSON.parse(a.env.adapter.__text(SUITE_DATA));
  eq(persisted.__typefaces.sansFace, cabin, "sans face persisted");
  eq(persisted.__typefaces.sansWeight, "600", "sans weight persisted");
  ok(!("serifFace" in persisted.__typefaces), "untouched knobs are not persisted");
  ok("__modules" in persisted, "__modules remains beside __typefaces");

  dds = typefaceSettings(a.env, tab.containerEl);
  await dds[3].components[0].fireChange("");
  await dds[2].components[0].fireChange("");
  await a.env.settle();
  const persisted3 = JSON.parse(a.env.adapter.__text(SUITE_DATA));
  ok(!("__typefaces" in persisted3), "an all-default section is pruned from data.json");
  eq(a.env.document.body.style.getPropertyValue("--tufte-sans-latin"), "", "face knob removed too");

  // ---- "Other…": custom family composes over the default chain ----
  clickTab(tab.containerEl, "latin");
  dds = typefaceSettings(a.env, tab.containerEl);
  await dds[2].components[0].fireChange("__custom__");
  await a.env.settle();
  const customRow = rowByName(a.env, tab.containerEl, "Sans — your own font");
  ok(customRow, "the 'Sans — your own font' row appears while Other is active");
  eq(customRow.components[0].kind, "text", "…as a typed-name field where fonts cannot be enumerated");
  eq(a.env.document.body.style.getPropertyValue("--tufte-sans-latin"), "", "an empty custom name applies nothing yet");

  await customRow.components[0].fireChange("Verlag");
  await a.env.settle();
  const applied = a.env.document.body.style.getPropertyValue("--tufte-sans-latin");
  ok(applied.indexOf("Verlag, ") === 0, "the custom family leads the applied stack");
  ok(applied.indexOf('"Gill Sans"') !== -1, "the theme's default chain rides behind it");
  const persisted4 = JSON.parse(a.env.adapter.__text(SUITE_DATA));
  eq(persisted4.__typefaces.sansFace, "__custom__", "custom sentinel persisted");
  eq(persisted4.__typefaces.sansFaceCustom, "Verlag", "custom family persisted");

  dds = typefaceSettings(a.env, tab.containerEl);
  await dds[2].components[0].fireChange("");
  await a.env.settle();
  eq(a.env.document.body.style.getPropertyValue("--tufte-sans-latin"), "", "back to theme default");
  const persisted5 = JSON.parse(a.env.adapter.__text(SUITE_DATA));
  ok(!("__typefaces" in persisted5), "leaving Other clears the custom name and prunes the section");

  // ---- legacy cjk* data: applies at load, migrates on the first save ----
  const legacy = await loadSuite({
    seed: (env) =>
      env.adapter.__seed(
        SUITE_DATA,
        JSON.stringify({
          __modules: {},
          __typefaces: {
            serifWeight: "500",
            cjkSerif: '"LXGW WenKai", "LXGW WenKai GB", "LXGW WenKai Screen", ' +
              '"Songti SC", STSong, "Noto Serif CJK SC", "Source Han Serif SC", SimSun, serif',
            cjkSansWeight: "600"
          }
        })
      )
  });
  eq(legacy.env.document.body.style.getPropertyValue("--tufte-serif-weight"), "500", "Latin knob re-applied at load");
  ok(
    legacy.env.document.body.style.getPropertyValue("--tufte-cjk-serif").indexOf('"LXGW WenKai", ') === 0,
    "legacy Chinese face read as the zh slot and applied at load"
  );
  ok(
    legacy.env.document.body.style.getPropertyValue("--tufte-cjk-sans").indexOf('"Tufte Companion Sans zh", ') === 0,
    "legacy Chinese weight re-fronted at load through the zh slot"
  );
  ok(legacy.env.document.getElementById(STYLE_ID), "…with its style element re-injected");
  const preMigrate = JSON.parse(legacy.env.adapter.__text(SUITE_DATA));
  ok("cjkSerif" in preMigrate.__typefaces, "legacy keys are NOT rewritten by a mere load");

  const legacyTab = renderTab(legacy);
  clickTab(legacyTab.containerEl, "companions");
  const legacyAdd = rowByName(legacy.env, legacyTab.containerEl, "Add a companion script");
  await legacyAdd.components[0].fireChange("ja");
  await legacy.env.settle();
  const migrated = JSON.parse(legacy.env.adapter.__text(SUITE_DATA));
  ok(!("cjkSerif" in migrated.__typefaces), "the first companions save drops the legacy keys");
  ok(!("cjkSansWeight" in migrated.__typefaces), "…all of them");
  eq(migrated.__typefaces.serifWeight, "500", "…while the Latin knobs stay");
  eq(migrated.__typefaces.companions.length, 2, "…and the zh slot + the new one persist");
  eq(migrated.__typefaces.companions[0].script, "zh", "zh slot first");
  eq(migrated.__typefaces.companions[0].sansWeight, "600", "legacy weight carried into the slot");

  legacy.plugin.unload();
  await legacy.env.settle();
  for (const p of PROPS) {
    eq(legacy.env.document.body.style.getPropertyValue(p), "", p + " removed on unload");
  }
  eq(legacy.env.document.getElementById(STYLE_ID), null, "weight style element removed on unload");

  // ---- "Other…" pickers: unfiltered for Latin, per-script for slots ----
  const listed = await loadSuite({
    seed: (env) => {
      env.window.queryLocalFonts = async () => [
        { family: "Optima" },
        { family: "Avenir Next" },
        { family: "Avenir Next" },
        { family: "Gill Sans" },
        { family: "Songti SC" },
        { family: "LXGW WenKai" },
        { family: "Hiragino Mincho ProN" },
        { family: "Yu Gothic" },
        { family: "Nanum Myeongjo" }
      ];
    }
  });
  const tab2 = renderTab(listed);
  const dds3 = typefaceSettings(listed.env, tab2.containerEl);
  await dds3[0].components[0].fireChange("__custom__");
  await listed.env.settle();
  const pick = rowByName(listed.env, tab2.containerEl, "Serif — your own font");
  ok(pick, "the serif companion row appears");
  eq(pick.components[0].kind, "dropdown", "…as a PICKER when the system list is readable");
  deepEq(
    optionValues(pick),
    ["", "Avenir Next", "Gill Sans", "Hiragino Mincho ProN", "LXGW WenKai", "Nanum Myeongjo", "Optima", "Songti SC", "Yu Gothic"],
    "the Latin picker lists EVERY family, deduplicated and sorted"
  );
  await pick.components[0].fireChange("Avenir Next");
  await listed.env.settle();
  ok(
    listed.env.document.body.style.getPropertyValue("--tufte-serif-latin").indexOf("Avenir Next, ") === 0,
    "the picked system family leads the serif stack"
  );

  // The Chinese slot's picker: only Chinese-capable families (heuristic path).
  clickTab(tab2.containerEl, "companions");
  const zhSerifRow = rowByName(listed.env, tab2.containerEl, "Chinese — serif companion (宋体)");
  await zhSerifRow.components[0].fireChange("__custom__");
  await listed.env.settle();
  const zhPick = rowByName(listed.env, tab2.containerEl, "Serif companion — your own font");
  ok(zhPick, "the slot's own-font row appears");
  eq(zhPick.components[0].kind, "dropdown", "…as a picker");
  deepEq(optionValues(zhPick), ["", "LXGW WenKai", "Songti SC"], "only Chinese-capable families are listed for zh");
  await zhPick.components[0].fireChange("LXGW WenKai");
  await listed.env.settle();
  const zhApplied = listed.env.document.body.style.getPropertyValue("--tufte-cjk-serif");
  ok(zhApplied.indexOf("LXGW WenKai, ") === 0, "the picked family leads the composed serif chain");
  ok(zhApplied.indexOf('"Songti SC"') !== -1, "…with the script's chain riding behind it");

  // A picked custom family + fixed weight synthesize from the custom name.
  const zhWeightRow = rowByName(listed.env, tab2.containerEl, "Serif companion — fixed weight");
  await zhWeightRow.components[0].fireChange("500");
  await listed.env.settle();
  const styleTxt2 = listed.env.document.getElementById(STYLE_ID).textContent;
  ok(styleTxt2.indexOf('local("LXGW WenKai Medium")') !== -1, "custom family's named 500 cut in the base range");
  ok(
    listed.env.document.body.style.getPropertyValue("--tufte-cjk-serif").indexOf('"Tufte Companion Serif zh", LXGW WenKai, ') === 0,
    "synthesized family fronts the composed custom stack"
  );

  // The Japanese slot's picker filters with the ja heuristic instead.
  let tab2add = rowByName(listed.env, tab2.containerEl, "Add a companion script");
  await tab2add.components[0].fireChange("ja");
  await listed.env.settle();
  const jaSerifRow = rowByName(listed.env, tab2.containerEl, "Japanese — serif companion (明朝)");
  ok(jaSerifRow, "the Japanese serif row renders");
  await jaSerifRow.components[0].fireChange("__custom__");
  await listed.env.settle();
  const jaPicks = paneSettings(listed.env, tab2.containerEl).filter(
    (s) => s && s.name === "Serif companion — your own font"
  );
  const jaPick = jaPicks[jaPicks.length - 1];
  ok(jaPick, "the Japanese slot's own-font row appears");
  deepEq(
    optionValues(jaPick),
    ["", "Hiragino Mincho ProN", "Yu Gothic"],
    "only Japanese-capable families are listed for ja"
  );

  return "Latin/Companions tabs; slot CRUD + ordering; fixed weights via synthesized faces; legacy cjk* migration; per-script pickers";
};

# Tufte Suite equivalence harness

A Node + jsdom harness that proves the generated **Tufte Suite** plugin behaves
identically to the four standalone plugins it bundles.

```
npm install              # first run only — jsdom is not vendored into the vault
node run-all.js          # all tests
node run-all.js t2       # substring filter
```

Node v20.19.4, jsdom 29.1.1. No network, no real timers, no wall-clock
dependence. Full run ≈ 0.6 s.

`node_modules/` is deliberately absent — this folder lives inside an
iCloud-synced vault, and a vendored dependency tree would sync thousands of
files. Install locally when you want to run the suite; delete it afterwards.

**The vault is treated as strictly read-only.** Plugin sources are read as text
and evaluated with `new Function(...)`; nothing under the vault is ever written.

---

## Layout

| Path | What |
|---|---|
| `harness/env.js` | `makeEnv(opts)` — one isolated fake Obsidian + jsdom world (the `obsidian` module stub, the `app` object, all registries, deterministic timers/rAF, `settle()`). |
| `harness/sugar.js` | Obsidian's DOM sugar polyfilled onto the env's `HTMLElement`/`Document`/`DocumentFragment` prototypes. |
| `harness/adapter.js` | In-memory vault adapter with a write log. |
| `harness/load.js` | Reads plugin files as text, evaluates them in sloppy mode with the fake `require` and the shadowed globals. |
| `harness/fixtures.js` | The fixture corpus (pure data; each env builds its own identical copy). |
| `harness/assert.js` | Tiny assertion helpers with readable diffs. |
| `t1…t19`, `run-all.js` | The tests. |

---

## How plugin code is loaded

Every source — originals **and** the suite — is compiled with the *same*
parameter list, so the shadowing is invisible and identical on both sides:

```
module, exports, require,
document, window, requestAnimationFrame, getComputedStyle, MutationObserver,
Node, NodeFilter, Image, URL, setTimeout, clearTimeout, navigator, performance,
Element, HTMLElement, HTMLImageElement, Blob
```

`new Function` bodies are sloppy-mode, which the sources rely on. The fake
`require` resolves only `obsidian` and the three CodeMirror stubs; anything else
throws with a clear message. Plugin files are never `require()`d by Node.

`Component.load()` is synchronous while the plugins' `onload()` is `async`, so
`harness/load.js#loadComponent` captures the returned promise exactly the way the
suite runtime does, and awaits it.

### Determinism

* `window.setTimeout`/`clearTimeout` are a sortable virtual queue with a manual
  pump and a virtual clock. No real timers anywhere.
* `window.requestAnimationFrame` is a flushable queue.
* `settle(env)` loops 25×: flush rAF → 4 microtask ticks → pump timers → 4 ticks.
  The identical procedure runs in every environment.
* `MutationObserver` is jsdom's real one (microtask-delivered, so the tick
  drains cover it).
* `MarkdownRenderer.render` is a deterministic stub: it appends
  `<div class="__stub-rendered">` whose `textContent` is the markdown.

### Theme detection

Both `tufte-figures` and `tufte-sidenotes` gate everything on
`isTufteThemeActive()`, which tries `vault.getConfig("cssTheme") === "Tufte"`
first and falls back to probing `--tufte-accent` via `getComputedStyle`. The
stub satisfies **both**: `getConfig` returns `"Tufte"`, and `getComputedStyle` is
wrapped so `getPropertyValue("--tufte-accent")` returns `#b2381f`. Verified
independently — with `cssTheme: "Default"` the `getComputedStyle` fallback alone
still enables the module.

`t2` asserts that after every processor run `document.body` carries
`tufte-figures-enabled` / `tufte-sidenotes-enabled`, so a broken theme stub can
never make the golden comparisons vacuous.

---

## Deviations from the requested stub sketch

Where the sketch and the actual plugin code disagreed, the code won.

1. **`PluginSettingTab` sets `this.plugin`.** The sketch said to leave `plugin`
   to the tab itself. But `TufteSuiteSettingTab.display()` reads `this.plugin`
   and never assigns it, and `FigureSettingTab`'s constructor calls
   `super(app, plugin)`. So the base `SettingTab` constructor assigns both `app`
   and `plugin`, as real Obsidian does. `Plugin.addSettingTab` still only sets
   `tab.app`, per the sketch.
2. **`adapter.readBinary` returns an `ArrayBuffer`** (real Obsidian semantics).
   Everything is stored internally as `Uint8Array`, so a text-seeded file can be
   read binary — which is exactly what the suite's quilt copy does.
3. **Four extra evaluator parameters** (`Element`, `HTMLElement`,
   `HTMLImageElement`, `Blob`) beyond the sketch's list. The sources reference
   these (`target instanceof Element`, `instanceof HTMLImageElement`, …) and
   Node has no such globals. The list is byte-identical for originals and suite,
   which is what the equivalence argument requires.
4. **`Modal`** nests `titleEl`/`contentEl` under a `containerEl` > `modalEl`,
   rather than being three loose divs. Nothing under test depends on the shape.
5. **`window.setInterval`** returns an id and never fires; no code under test
   uses one. `registerInterval` records/clears normally.
6. **`getComputedStyle`** returns a minimal object exposing `getPropertyValue`
   (delegating to jsdom for everything but `--tufte-accent`) rather than a real
   `CSSStyleDeclaration` — jsdom's brand checks make subclassing unsafe, and
   `getPropertyValue` is the only member any source touches.
7. **Harness-only provenance tags.** `registerMarkdownPostProcessor` and
   `registerEditorExtension` records carry a `pluginId` taken from
   `this.manifest.id`. This is the "per-module tagging" t2/t6 need to identify
   which registration belongs to which module; the mechanism is identical in
   every environment and invisible to the plugin sources.

---

## Test-design notes

* **`t2` body-class comparison is a delta.** Comparing absolute
  `document.body.className` between envA and envB would always fail: envB has
  *all four* modules loaded, so it legitimately carries both
  `tufte-figures-enabled` and `tufte-sidenotes-enabled`. The test therefore
  compares the *set of classes added/removed by the processor run*, plus the
  presence of the module's own enabled class in both envs.
* **Fixtures are detached** from `document.body` (t7's backlink pane is the
  deliberate exception). Attaching them would let `tufte-sidenotes`'
  `MutationObserver` fire and let one fixture's processing bleed into the next.
  Detached fixtures behave identically on both sides and keep `settle()`
  convergence trivial. `.closest()` and the tree walkers all work on detached
  trees, so no code path is skipped by this.
* **Processor index mapping** (`figures 0, inline 1, sidenotes 2`) is asserted
  against the `pluginId` tags rather than assumed.
* **Per-fixture fresh environments** in t2 — a new envA *and* envB per fixture,
  so no fixture can be affected by a previous one.

## Coverage limitations

* **`tufte-sidenotes`' `refreshLivePreview` path** (marginnote `role="button"`
  decoration, `ensureSidenoteTitleLabel`) is reached only from the plugin's own
  `MutationObserver` over *attached* `.markdown-preview-view` roots, not from the
  markdown post-processor. The t2 corpus therefore exercises the post-processor
  branches (inline-ref wrapping, callout title/`data-tufte-footnote-id`
  stamping) but not the observer-driven relabelling. Registration/cleanup parity
  for that observer is covered by t3 and t7.
* **`quiltDir()`'s patched literal** is verified statically (t8 diffs the
  embedded source against the original and asserts that this one line is the
  only difference) and by the copy destination in t4. It is not exercised at
  runtime, because it is only reached from the figure modal's quilt tab.
* **`warnAboutStandalonePlugins()`** runs (via `onLayoutReady`) with an empty
  `app.plugins.enabledPlugins`, so it produces no `Notice`. Its message text is
  not asserted.
* `MarkdownRenderer` is stubbed, so nothing proves how real rendered markdown
  would look — only that both sides get *identically* rendered content.

## Negative controls

The harness was validated against deliberately mutated inputs to confirm it has
teeth:

* Reversing the suite's module load order → t1/t3's order assertions fail.
* Renaming one class in the figures source → t2's byte-equal comparison fails.
* Removing `cssTheme` → the `getComputedStyle` fallback still enables the module
  (both theme probes independently verified).

---

## Findings (both found by this harness / the verifier pass, both since fixed)

Fixes were made in `../build-tufte-suite.js` and the bundle regenerated — never
by hand-editing `main.js`. Each finding now has a test pinning the fixed
behaviour, so a regression fails the run.

### Finding 1 — first-run `data.json` omitted `__modules` — FIXED

`onload()` saved the imported settings *before* seeding the `MODULES_KEY` map,
so the file written on first run carried the per-module sections but no
`__modules` key (it only reached disk on the first `setModuleEnabled()`).
Impact was benign — `isModuleEnabled()` treats a missing map as "all enabled" —
but the on-disk shape was inconsistent with the in-memory one.

Fixed by seeding `__modules` before the first-run save (a `firstRun` flag now
orders the two steps). **t4** asserts the first-run file *contains* `__modules`.

### Finding 2 — concurrent module toggles duplicated every module — FIXED

Reported by the independent verifier pass. `setModuleEnabled()` awaited a real
`data.json` write before calling `reloadModules()`, which sets
`this.loadedSubs = []` and then awaits each module's async `onload()`. A second
toggle entering that window tore down only what had been pushed so far, then
pushed its own instances into the same array — leaving **two instances of every
module**: figures' capture-phase `drop`/`dragstart`/`dragend` handlers firing
twice per image drop (double-saving the image), inline's CodeMirror extension
registered twice, and the Figures settings section rendered twice. Reachable
from the plugin's own settings UI by clicking two toggles in quick succession,
and *easier* to hit in Obsidian than here, since the window spans a disk write.

Fixed with a promise-chain queue (`queueReloadModules()`) so reloads serialize;
a failed reload does not poison the chain. **t9** drives the real settings-tab
toggles concurrently — two different modules off, both back on, then one module
off+on with no gap — and asserts one instance per module, canonical order, exact
command/listener/extension counts, and `_children` agreeing with `loadedSubs`.

**t10** covers the suite-level "Typefaces (Tufte theme)" section (added
2026-08-14): a Latin/Chinese in-page tab bar (a plugin gets exactly one
sidebar settings entry, so sub-navigation lives inside the page) over eight
settings — Latin serif/sans faces and weights, plus the two Chinese
companions (宋体/黑体; Kaiti is deliberately not settable), each with a face
row and a FIXED-weight row. A fixed Chinese weight is implemented as a
synthesized @font-face remap family in a suite-owned `<style>` — local()
references to named cuts serving run weights 100–500 with the chosen cut
and 600–900 with the cut two steps up (so strong keeps its step) — and t10
asserts the fronted knob value, the injected css (named cuts from the
weight tables), coexistence of both series, pruning when weights return to
follow-Latin, re-injection on a seeded load, and removal on unload. It also
asserts the defaults
(no inline body styles, every control at "Theme default", the full option
counts including all nine weights and the "Other…" rows), that bundled Cabin
is offered and the removed Johnston / Gill Sans Nova options are gone, that
the Source Han presets keep the system chains behind them and apply only to
their own knob, that choosing a value writes the knob as an inline body
style and persists it under the reserved `__typefaces` key (beside
`__modules`, never colliding with a module namespace), the whole "Other…"
flow in both shapes — a PICKER of the user's installed fonts when they can
be enumerated (a stubbed `window.queryLocalFonts` env: deduplicated, sorted
families; a pick leads the applied stack; the CHINESE knobs' picker filters
to Chinese-capable families, exercised here via the name heuristic since
jsdom has no FontFace — the primary probe, a 636-byte embedded blank font
that turns glyph coverage into a width-zero test, is validated against real
fonts in the Chrome replication harness) and the typed-name fallback where
they cannot (the plain jsdom env), each composing the family over the
theme's default chain, with leaving Other clearing the name and its row —
that returning to "Theme default" removes the style and prunes the storage,
that saved knobs — composed customs included — re-apply on a fresh load, and
that unloading the plugin removes every inline knob.

**t11** covers the Simplified Chinese localization (added 2026-08-14). Each
module and the suite runtime carry their own `TUFTE_ZH` table plus a
`tzh(s)` helper that reads `window.localStorage`'s `"language"` LAZILY, per
call, matches it as a *prefix* (`zh`, `zh-CN`, `zh-TW`, any case), and falls
back to its own input — so the English surface is byte-identical by
construction and t3/t5 keep guarding it at the DOM level. jsdom refuses
localStorage on the env's opaque origin, so each case installs a tiny store
of its own and the unseeded default also exercises tzh()'s try/catch escape
hatch. t11 asserts, with no language set (three ways: no localStorage at
all, an empty store, `"en"`), the exact English text of the suite tab's two
headings, the bilingual "Latin · 西文" / "Chinese · 中文" typeface tab bar,
the first typeface row's name/description/theme-default option, the four
module toggle rows and the sidenotes blurb, the figures modal's tab labels,
one command name per module, and the renumber Notice; then, under `"zh"`,
the Chinese counterparts — including the typeface tab bar collapsing to
西文/中文, the four Chinese typeface rows, the embedded figures settings
section, seven figures-modal field labels, and a Chinese Notice — while the
module DISPLAY names ("Tufte Figures", …) stay English, being product
names. `zh-TW`/`zh-CN`/`ZH` are checked to hit the same table and `"hzh"` to
miss it (prefix, not substring). Finally it mirrors the original-vs-suite
equivalence pattern: the figures module loaded STANDALONE under each
language must render the same modal tabs, modal field labels, settings rows
and command names as the suite build does.

**t13** covers Roam Research Sidebar Mode (`tufte-roam-sidebar`, added
2026-11-27) — the Suite-era fifth module, which has no standalone history
to be equivalent to and is the one module that is OFF by default. It
asserts, in the Suite, that the module is not loaded by default, that an
existing `data.json` without an entry for it keeps it off (an upgrade must
never switch a workspace-changing mode on), and that toggling it on and off
registers and removes its one command (`tufte-roam-sidebar:toggle-sidebars`)
and persists. The rest runs the module against a MODEL of the workspace
internals it wraps — `splitLeaf`, `createLeafBySplit`, `createLeafInTabGroup`,
`getLeaf`, `removeChild`, `Keymap.isModEvent` and the stacked-tab layout
methods, ported from Obsidian 1.15.1's app.js — since the plain harness env
has no workspace tree: the two-panel cap and the 6 : 4 ratio (and a custom
width), folding a layout that already holds more (nothing closed, reading
order kept, rows turned into columns), the sidebar panel stacking itself and
a manual unstack being respected, the flat stack's one-open-pane rule
including the path a pre-existing group's bound ResizeObserver takes,
drop placement by height, Mod+Shift+Click routing (single-use arming; what
must not arm), the same click on results in Omnisearch's windows (which read
only `ctrlKey`; pop-out windows and "Always focus new tabs" off included), the
file-explorer row handler, the both-sidebars command, the
settings section, a localized command name, feature detection (one missing
internal switches off one behaviour; phones get the command only), and that
every wrapped method is the identical original again after unload — while a
wrapper someone else added later is left in place.

**t14** covers Explorer Pins and Icons (`tufte-explorer`, added 2026-11-27),
the Suite-era sixth module, which is ON by default. In the
Suite it checks the default, the load order, the settings section and an
off/on cycle. The rest runs the module against a MODEL of the file explorer
view (`getSortedFolderItems` on the prototype, `sort()` through every folder
item and the root, a 20 ms `requestSort()`, `fileItems` re-keyed on rename,
and a recording `infinityScroll`), plus a vault model with rename and delete
events: the stable pinned-first partition at the root and in folders, the
pinned and gap classes (none when all or nothing is pinned), re-measurement
of exactly the rows that changed, icon placement, colours (palette, hex,
refused values), emoji as text, idempotent redraws, hostile `data.json`
shapes, key migration on file and folder renames (with or without per-child
events), pruning on delete, the menu items per source and selection, the two
commands, the icon picker (chunked grid, search, colours, emoji, Enter), the
import from File Explorer++ and Iconize, a deferred leaf, a throwing
internal, and an unload that restores the method and strips every trace
while leaving a later wrapper in place.

**t16** covers Note Banner (`tufte-banner`, added 2026-12-30), ON by default
and last in the load order. It checks the property's value formats and what
is refused, the CSS escaping of the address, and then runs the module against
a model of Markdown views (both scrollers, an embedded note, a popout, a
sidebar leaf) and of the vault and metadata events: updates in every view, a
mode switch, missing and unloadable images, the stand-aside for other banner
plugins, settings and the Simple Banner import, a clean unload, and that no
note, frontmatter or network call is ever made.

**t17** covers the notes that stand level with their text in Reading view
(`NoteLeveler` in `tufte-sidenotes`, added 2026-12-30). It checks the pure
arithmetic (`stackMarginItems`: targets, stacking in source order, captions,
margin figures and full-width blocks, a queue that scrolled away, and 5000
random stacks in which nothing may overlap) and then the wiring over
stubbed rects and a stubbed ResizeObserver: which line a sidenote and a margin
note take, no write without a change, one pass per frame, no lift in a
collapsed pane, print, Live Preview, a hover preview or under another theme,
and an unload that leaves no lift, observer or listener. jsdom has no
ResizeObserver, so in every other group the leveler stays idle. Real layout is
not covered here.

**t18** covers the suite-level "Tables (Tufte theme)" section (added
2026-12-30): the one "Table borders" toggle, off by default with no key
saved. It checks that turning it on puts `tufte-table-borders` on `<body>`
and saves `__tableBorders` without a redraw or a module reload, that a load
with the key saved sets the class, that turning it off removes both and
keeps all other saved data, that unloading the Suite removes the class, and
that the row is translated (German). How the borders look is the theme's
CSS and is not covered here.

**t19** covers the `^fig-N` line in Live Preview (`tufte-figures`, added
2027-01-01): which lines are folded away with which anchor, that an anchor
without a figure stays, that the fold opens while the selection touches the
figure or its anchor in a focused editor, that Source mode and code show
everything, and when the folds are worked out again (not while the mouse is
down). The real editor is not covered here.

### No behavioural differences found

Across every comparison performed — rendered DOM for ten fixtures spanning
three modules, command ids and display names, registration counts and ordering,
DOM-listener and workspace-event sequences, the figures settings subtree, and
the unload/restore cascade — the suite is indistinguishable from the four
standalone plugins.

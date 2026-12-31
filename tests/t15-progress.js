"use strict";

// Progress Property (tufte-progress) — the Suite-era seventh module, on by
// default. It registers one entry, "progress", in the app's property-type
// registry (app.metadataTypeManager.registeredTypeWidgets, a plain object in
// Obsidian 1.15.1) and draws properties of that type as a bar. Pinned here:
//
//   A. registration: on load, name() and icon, refresh triggers for the
//      properties assigned the type, removal on unload only while the entry
//      is still its own, a foreign entry left alone, no manager → inert;
//   B. validate() at the edges;
//   C. the widget: DOM, dots, fill, figure, data-done / data-empty, the
//      0% dot rule, a stored non-integer, setValue();
//   D. writing: input draws only, a pointer release writes once and as an
//      integer, snapping only while a pointer drags and only when enabled,
//      keyboard changes debounced and flushed on blur and on unload,
//      Enter / Escape blur, presses kept from the cell's own handlers;
//   E. settings: sanitized on load, persisted, live redraw at 20 and 10;
//   F. in the Suite: on by default, before Note Banner, its section joins the settings,
//      toggled off and on cleanly, and the same DOM as standalone;
//   G. tt() routing for the type's name.

const fs = require("fs");
const path = require("path");
const { loadSuite, loadOriginal, load, assert } = require("./harness");
const { ok, eq, deepEq } = assert;

const DATA = ".obsidian/plugins/tufte-progress/data.json";
const SUITE_DATA = ".obsidian/plugins/tufte-suite/data.json";

function manager(env) {
  return env.app.metadataTypeManager;
}
function entryOf(env) {
  const m = manager(env);
  return m && m.registeredTypeWidgets ? m.registeredTypeWidgets.progress : undefined;
}

async function loadProgress(opts) {
  const o = opts || {};
  return loadOriginal("progress", {
    seed(env) {
      if (o.data !== undefined) {
        env.adapter.__seed(DATA, typeof o.data === "string" ? o.data : JSON.stringify(o.data));
      }
      if (o.assigned) manager(env).assignedWidgets = o.assigned;
      if (typeof o.seed === "function") o.seed(env);
    }
  });
}

// Render a value the way the app does: into a value container, with a ctx
// whose onChange / blur calls are recorded.
function mount(env, value, opts) {
  const o = opts || {};
  const doc = env.document;
  const host = doc.createElement("div");
  host.className = o.bases ? "bases-td" : "metadata-property";
  const el = doc.createElement("div");
  el.className = o.bases
    ? "bases-table-cell bases-metadata-value metadata-property-value"
    : "metadata-property-value";
  host.appendChild(el);
  doc.body.appendChild(host);
  const changes = [];
  const blurs = [];
  const ctx = {
    app: env.app,
    key: "done",
    sourcePath: "Note.md",
    onChange: (v) => changes.push(v),
    blur: () => blurs.push(true)
  };
  if (o.bases) ctx.hoverSource = "bases";
  const widget = entryOf(env).render(el, value, ctx);
  return { host, el, widget, changes, blurs, ctx };
}

function parts(el) {
  const root = el.querySelector(".tufte-progress");
  return {
    root,
    input: root.querySelector("input.tufte-progress-input"),
    fill: root.querySelector(".tufte-progress-fill"),
    dots: Array.from(root.querySelectorAll(".tufte-progress-dot")),
    thumb: root.querySelector(".tufte-progress-thumb"),
    figure: root.querySelector(".tufte-progress-figure")
  };
}

function reached(el) {
  return parts(el).dots.map((d) => d.classList.contains("is-reached"));
}

function fire(env, target, type) {
  target.dispatchEvent(new env.window.Event(type, { bubbles: true }));
}
function key(env, target, k, opts) {
  target.dispatchEvent(
    new env.window.KeyboardEvent("keydown", { key: k, bubbles: true, repeat: !!(opts && opts.repeat) })
  );
}
function keyUp(env, target, k) {
  target.dispatchEvent(new env.window.KeyboardEvent("keyup", { key: k, bubbles: true }));
}
// What the app does to re-render a value: empty the container, render anew.
function rerender(env, m, value) {
  while (m.el.firstChild) m.el.removeChild(m.el.firstChild);
  const changes = [];
  const ctx = { app: env.app, key: "done", sourcePath: "Other.md", onChange: (v) => changes.push(v), blur() {} };
  const widget = entryOf(env).render(m.el, value, ctx);
  return { el: m.el, host: m.host, widget, changes, ctx };
}
// A value the range input takes from the user, then its input event.
function slide(env, input, v) {
  input.value = String(v);
  fire(env, input, "input");
}
function pointerDown(env, input) {
  fire(env, input, "pointerdown");
}
function pointerUp(env) {
  env.document.dispatchEvent(new env.window.Event("pointerup", { bubbles: true }));
}

function settingNamed(env, container, name) {
  return env.registries.settings.find(
    (s) => container.contains(s.settingEl) && s.nameEl.textContent === name
  );
}

module.exports = async function t15() {
  let cases = 0;

  // ======================================================================
  // A. registration
  // ======================================================================

  // ---- A1: registers on load, with name() and the custom icon -----------
  {
    const { env, plugin } = await loadProgress();
    const e = entryOf(env);
    ok(e, "the progress type is registered");
    eq(e.type, "progress", "entry.type");
    eq(typeof e.name, "function", "name is a function (every type menu calls it)");
    eq(e.name(), "Progress", "name() is the English label");
    eq(e.icon, "tufte-progress-icon", "the custom icon id is used (not the bar's own class name)");
    ok(
      env.registries.icons.some((i) => i.op === "addIcon" && i.name === "tufte-progress-icon"),
      "the icon is registered through addIcon"
    );
    ok(manager(env).registeredTypeWidgets.text && manager(env).registeredTypeWidgets.number, "built-ins untouched");
    eq(env.registries.commands.size, 0, "no commands");
    eq(env.registries.workspaceEvents.length, 1, "one workspace subscription: layout changes, while no Bases view has been found");
    eq(env.registries.workspaceEvents[0].name, "layout-change", "…and it is layout-change");
    eq(env.registries.settingTabs.length, 1, "one settings tab");
    eq(env.adapter.__writeLog.length, 0, "loading writes nothing");
    plugin.unload();
    eq(entryOf(env), undefined, "unload removes the entry");
    ok(manager(env).registeredTypeWidgets.number, "…and only that entry");
    cases++;
  }

  // ---- A2: refresh triggers for assigned keys, on load and on unload ----
  {
    const assigned = {
      done: { name: "Done", widget: "progress" },
      title: { name: "title", widget: "text" },
      pct: { name: "pct", widget: "progress" }
    };
    const { env, plugin } = await loadProgress({ assigned });
    deepEq(
      manager(env).triggers,
      [["changed", "done"], ["changed", "pct"]],
      "load triggers 'changed' for each property assigned the type, only those"
    );
    manager(env).triggers.length = 0;
    plugin.unload();
    deepEq(
      manager(env).triggers,
      [["changed", "done"], ["changed", "pct"]],
      "unload triggers the same refresh after removing the entry"
    );
    cases++;
  }

  // ---- A3: a foreign entry already registered is left alone ------------
  {
    const foreign = { type: "progress", name: () => "Theirs", icon: "x", validate: () => true, render() {} };
    const { env, plugin } = await loadProgress({
      assigned: { done: { name: "done", widget: "progress" } },
      seed(env) {
        manager(env).registeredTypeWidgets.progress = foreign;
      }
    });
    ok(entryOf(env) === foreign, "the foreign entry is kept");
    eq(manager(env).triggers.length, 0, "no refresh for a type that is not ours");
    eq(env.registries.icons.filter((i) => i.op === "addIcon").length, 0, "no icon registered");
    plugin.unload();
    ok(entryOf(env) === foreign, "unload leaves the foreign entry in place");
    eq(manager(env).triggers.length, 0, "…and triggers nothing");
    cases++;
  }

  // ---- A4: replaced by someone else after load → not deleted on unload --
  {
    const { env, plugin } = await loadProgress({ assigned: { done: { name: "done", widget: "progress" } } });
    const other = { type: "progress", name: () => "Other", icon: "x", validate: () => true, render() {} };
    manager(env).registeredTypeWidgets.progress = other;
    manager(env).triggers.length = 0;
    plugin.unload();
    ok(entryOf(env) === other, "an entry that is no longer ours survives unload");
    eq(manager(env).triggers.length, 0, "no refresh for it");
    cases++;
  }

  // ---- A5: no manager, or a manager without the registry → inert --------
  {
    for (const [label, seed] of [
      ["no metadataTypeManager", (env) => delete env.app.metadataTypeManager],
      ["no registeredTypeWidgets", (env) => delete env.app.metadataTypeManager.registeredTypeWidgets]
    ]) {
      const { env, plugin } = await loadProgress({ seed });
      ok(plugin._loaded, label + ": loads without throwing");
      eq(env.registries.settingTabs.length, 0, label + ": no settings tab for a type it cannot offer");
      plugin.unload();
      ok(!plugin._loaded, label + ": unloads without throwing");
      eq(env.registries.settingTabs.length, 0, label + ": nothing left behind");
    }
    cases++;
  }

  // ---- A6: addIcon missing → the Lucide fallback icon --------------------
  {
    const { env } = await loadProgress({
      seed(env) {
        delete env.obsidian.addIcon;
      }
    });
    eq(entryOf(env).icon, "lucide-percent", "without addIcon the icon falls back to lucide-percent");
    cases++;
  }

  // ======================================================================
  // B. validate()
  // ======================================================================
  {
    const { env } = await loadProgress();
    const v = entryOf(env).validate;
    const cases_ = [
      [0, true],
      [100, true],
      [37.5, true],
      [-1, false],
      [101, false],
      [NaN, false],
      [Infinity, false],
      ["40", false],
      [null, false],
      [undefined, false],
      [true, false]
    ];
    for (const [value, expected] of cases_) {
      eq(v(value), expected, "validate(" + String(value) + (typeof value === "string" ? " as string" : "") + ")");
    }
    cases++;
  }

  // ======================================================================
  // C. the widget
  // ======================================================================
  {
    const { env } = await loadProgress();

    // ---- C1: the structure and the component surface ------------------
    const m = mount(env, 40);
    const p = parts(m.el);
    ok(p.root && p.root.parentNode === m.el, "the widget root sits in the value container");
    ok(m.widget.containerEl === m.el, "containerEl is the value container");
    eq(m.widget.type, "progress", "component type");
    eq(typeof m.widget.focus, "function", "focus()");
    eq(typeof m.widget.setValue, "function", "setValue()");
    ok(p.root.querySelector(".tufte-progress-track > .tufte-progress-rule"), "the rule is in the track");
    ok(p.fill.parentNode.classList.contains("tufte-progress-track"), "the fill is in the track");
    ok(p.thumb.parentNode.classList.contains("tufte-progress-track"), "the thumb is in the track");
    eq(p.input.type, "range", "the input is a range");
    deepEq([p.input.min, p.input.max, p.input.step], ["0", "100", "1"], "range limits");
    eq(p.input.getAttribute("aria-label"), "Progress", "aria-label");
    eq(p.input.getAttribute("aria-valuetext"), "40%", "aria-valuetext");
    eq(p.dots.length, 5, "five dots at every 25%");
    deepEq(
      p.dots.map((d) => d.style.getPropertyValue("inset-inline-start")),
      ["0%", "25%", "50%", "75%", "100%"],
      "dot positions are logical (RTL-safe)"
    );
    eq(p.fill.style.width, "40%", "fill width");
    eq(p.thumb.style.getPropertyValue("inset-inline-start"), "40%", "thumb position");
    eq(p.figure.textContent, "40%", "figure");
    deepEq(reached(m.el), [true, true, false, false, false], "40: dots at 0 and 25 reached");
    eq(p.root.getAttribute("data-done"), null, "40 is not done");
    eq(p.root.getAttribute("data-empty"), null, "40 is not empty");
    ok(!m.el.innerHTML.includes("<script"), "no markup from data");
    cases++;

    // ---- C2: null, 0, 25, 100 ----------------------------------------
    const empty = mount(env, null);
    eq(parts(empty.el).figure.textContent, "", "null: empty figure");
    eq(parts(empty.el).root.getAttribute("data-empty"), "true", "null: data-empty");
    deepEq(reached(empty.el), [false, false, false, false, false], "null: no dot reached");
    eq(parts(empty.el).fill.style.width, "0%", "null: no fill");
    eq(parts(empty.el).input.getAttribute("aria-valuetext"), null, "null: no aria-valuetext");

    const zero = mount(env, 0);
    eq(parts(zero.el).figure.textContent, "0%", "0: figure 0%");
    eq(parts(zero.el).root.getAttribute("data-empty"), null, "0 is a value, not empty");
    deepEq(reached(zero.el), [false, false, false, false, false], "0: the 0% dot counts only above 0");

    const quarter = mount(env, 25);
    deepEq(reached(quarter.el), [true, true, false, false, false], "25: dots 0 and 25 reached");
    eq(parts(quarter.el).root.getAttribute("data-done"), null, "25: not done");

    const full = mount(env, 100);
    deepEq(reached(full.el), [true, true, true, true, true], "100: every dot reached");
    eq(parts(full.el).root.getAttribute("data-done"), "true", "100: data-done");
    eq(parts(full.el).figure.textContent, "100%", "100: figure");
    cases++;

    // ---- C3: a stored non-integer is kept, the figure rounds -----------
    const frac = mount(env, 37.5);
    eq(parts(frac.el).figure.textContent, "38%", "37.5 shows as 38%");
    eq(parts(frac.el).fill.style.width, "37.5%", "…but is drawn at 37.5");
    deepEq(reached(frac.el), [true, true, false, false, false], "37.5: dots 0 and 25");
    eq(frac.changes.length, 0, "rendering writes nothing");
    cases++;

    // ---- C4: setValue() redraws from outside, null empties -------------
    m.widget.setValue(100);
    eq(parts(m.el).root.getAttribute("data-done"), "true", "setValue(100): done");
    eq(parts(m.el).figure.textContent, "100%", "setValue(100): figure");
    m.widget.setValue(null);
    eq(parts(m.el).root.getAttribute("data-empty"), "true", "setValue(null): empty");
    eq(parts(m.el).figure.textContent, "", "setValue(null): no figure");
    m.widget.setValue(60);
    eq(parts(m.el).input.value, "60", "setValue moves the input");
    eq(m.changes.length, 0, "setValue writes nothing");
    cases++;
  }

  // ======================================================================
  // D. writing
  // ======================================================================
  {
    const { env } = await loadProgress();

    // ---- D1: input draws only; a pointer release writes once, an integer
    {
      const m = mount(env, 10);
      const p = parts(m.el);
      pointerDown(env, p.input);
      eq(p.root.getAttribute("data-active"), "true", "dragging marks the widget active");
      slide(env, p.input, 33);
      slide(env, p.input, 61);
      eq(m.changes.length, 0, "input events never write");
      eq(p.figure.textContent, "61%", "…but redraw");
      deepEq(reached(m.el), [true, true, true, false, false], "61: three dots");
      fire(env, p.input, "change");
      deepEq(m.changes, [61], "change during the drag writes once");
      pointerUp(env);
      deepEq(m.changes, [61], "the release does not write the same value again");
      ok(Number.isInteger(m.changes[0]), "the written value is an integer");
      eq(p.root.getAttribute("data-active"), null, "release clears the active mark");
      await env.settle();
      deepEq(m.changes, [61], "nothing more is written later");

      // A release without a change event (pointerup first) still writes.
      pointerDown(env, p.input);
      slide(env, p.input, 70);
      pointerUp(env);
      deepEq(m.changes, [61, 70], "pointerup alone commits the dragged value");
      fire(env, p.input, "change");
      await env.settle();
      deepEq(m.changes, [61, 70], "a late change event does not write it twice");

      // A drag back to the value it started from writes nothing.
      pointerDown(env, p.input);
      slide(env, p.input, 20);
      slide(env, p.input, 70);
      pointerUp(env);
      deepEq(m.changes, [61, 70], "a drag that ends where it began writes nothing");
    }
    cases++;

    // ---- D2: snapping — only while a pointer drags, only when enabled --
    {
      const m = mount(env, 0);
      const p = parts(m.el);
      pointerDown(env, p.input);
      slide(env, p.input, 48);
      eq(p.input.value, "50", "48 snaps to the 50 milestone while dragging");
      eq(p.figure.textContent, "50%", "…and is drawn at 50");
      slide(env, p.input, 52);
      eq(p.input.value, "50", "52 snaps back to 50");
      slide(env, p.input, 47);
      eq(p.input.value, "47", "47 is 3 points away: no snap");
      slide(env, p.input, 99);
      eq(p.input.value, "100", "99 snaps to 100");
      eq(p.root.getAttribute("data-done"), "true", "…and draws done");
      pointerUp(env);
      deepEq(m.changes, [100], "the snapped value is what is written");

      // Keyboard: no snap.
      slide(env, p.input, 49);
      eq(p.input.value, "49", "a keyboard step to 49 does not snap");
      eq(p.figure.textContent, "49%", "…and is drawn at 49");
      eq(m.changes.length, 1, "…the input event alone writes nothing");
      fire(env, p.input, "change");
      deepEq(m.changes, [100, 49], "…and is written with its change event");
    }
    {
      const off = await loadProgress({ data: { step: 25, snap: false } });
      const m = mount(off.env, 0);
      const p = parts(m.el);
      pointerDown(off.env, p.input);
      slide(off.env, p.input, 48);
      eq(p.input.value, "48", "snap off: 48 stays 48 while dragging");
      pointerUp(off.env);
      deepEq(m.changes, [48], "snap off: 48 is written");
    }
    cases++;

    // ---- D3: a key press writes at once, a held key on keyup, never a timer
    {
      const m = mount(env, 40);
      const p = parts(m.el);
      key(env, p.input, "ArrowRight");
      slide(env, p.input, 41);
      eq(m.changes.length, 0, "the input event alone does not write");
      fire(env, p.input, "change");
      deepEq(m.changes, [41], "a key press is written with its change event, at once");
      keyUp(env, p.input, "ArrowRight");
      deepEq(m.changes, [41], "…and keyup does not write it again");

      // A held key repeats: its run is written once, when it is let go.
      key(env, p.input, "ArrowRight");
      slide(env, p.input, 42);
      fire(env, p.input, "change");
      deepEq(m.changes, [41, 42], "the first press of a held key is written");
      for (const v of [43, 44, 45]) {
        key(env, p.input, "ArrowRight", { repeat: true });
        slide(env, p.input, v);
        fire(env, p.input, "change");
      }
      deepEq(m.changes, [41, 42], "its repeats are not written one by one");
      env.pumpTimers();
      await env.settle();
      deepEq(m.changes, [41, 42], "…and no timer writes them: only the user's own event does");
      keyUp(env, p.input, "ArrowRight");
      deepEq(m.changes, [41, 42, 45], "keyup writes the value the run ended on");

      // Blur writes what a still-held key left behind.
      key(env, p.input, "ArrowRight", { repeat: true });
      slide(env, p.input, 46);
      fire(env, p.input, "change");
      p.input.dispatchEvent(new env.window.Event("blur"));
      deepEq(m.changes, [41, 42, 45, 46], "blur writes the pending value");
      keyUp(env, p.input, "ArrowRight");
      deepEq(m.changes, [41, 42, 45, 46], "…once");
    }
    cases++;

    // ---- D4: Enter and Escape blur through ctx, flushing first ---------
    {
      const m = mount(env, 40);
      const p = parts(m.el);
      slide(env, p.input, 45);
      key(env, p.input, "Enter");
      deepEq(m.changes, [45], "Enter flushes the pending value");
      eq(m.blurs.length, 1, "Enter calls ctx.blur()");
      key(env, p.input, "Escape");
      eq(m.blurs.length, 2, "Escape calls ctx.blur()");
      key(env, p.input, "ArrowRight");
      eq(m.blurs.length, 2, "other keys do not blur");
    }
    cases++;

    // ---- D4b: the thumb shows from the first key until the bar loses focus
    // (a mouse press followed by arrow keys leaves no :focus-visible) ------
    {
      const m = mount(env, 40);
      const p = parts(m.el);
      const root = m.el.querySelector("div.tufte-progress");
      ok(!root.hasAttribute("data-active"), "at rest the bar is not marked active");
      key(env, p.input, "Tab");
      ok(!root.hasAttribute("data-active"), "Tab alone does not mark it active");
      key(env, p.input, "ArrowRight");
      eq(root.getAttribute("data-active"), "true", "an arrow key marks the bar active (thumb shown)");
      fire(env, root, "pointerleave");
      eq(root.getAttribute("data-active"), "true", "it stays active while the keyboard is in use");
      fire(env, p.input, "blur");
      ok(!root.hasAttribute("data-active"), "losing the focus clears it");
    }
    cases++;

    // ---- D5: presses on the bar stay out of the cell's own handlers ----
    {
      const m = mount(env, 40, { bases: true });
      const p = parts(m.el);
      const seen = [];
      for (const type of ["pointerdown", "pointermove", "mousedown", "touchstart", "click", "dblclick"]) {
        m.host.addEventListener(type, () => seen.push(type));
      }
      for (const type of ["pointerdown", "pointermove", "mousedown", "touchstart", "click", "dblclick"]) fire(env, p.input, type);
      deepEq(seen, [], "pointer, mouse and click events on the input do not reach the cell");
      pointerUp(env);
      const drag = new env.window.Event("dragstart", { bubbles: true, cancelable: true });
      p.input.dispatchEvent(drag);
      ok(drag.defaultPrevented, "a native drag from the bar is refused");
    }
    cases++;
  }

  // ---- D6: unload writes nothing and the widget goes quiet --------------
  // (by the time a widget is destroyed its ctx may belong to another note)
  {
    const { env, plugin } = await loadProgress();
    const m = mount(env, 40);
    const p = parts(m.el);
    key(env, p.input, "ArrowRight", { repeat: true });
    slide(env, p.input, 47);
    fire(env, p.input, "change");
    eq(m.changes.length, 0, "a held key's value is unwritten before unload");
    plugin.unload();
    deepEq(m.changes, [], "unload does not write it");
    keyUp(env, p.input, "ArrowRight");
    slide(env, p.input, 80);
    fire(env, p.input, "change");
    p.input.dispatchEvent(new env.window.Event("blur"));
    env.pumpTimers();
    eq(p.figure.textContent, "47%", "after unload the widget no longer redraws");
    deepEq(m.changes, [], "…nor writes");
    cases++;
  }

  // ---- D7: a widget the app re-rendered over never writes again ----------
  // A Bases cell is re-rendered into the same element after its row has
  // been pointed at another note: the old widget's ctx now writes there.
  {
    const { env, plugin } = await loadProgress();
    const m = mount(env, 40, { bases: true });
    const p = parts(m.el);
    // mid-drag…
    pointerDown(env, p.input);
    slide(env, p.input, 55);
    const docListeners = () => m.widget.listeners.filter((l) => l[0] === env.document).length;
    eq(docListeners(), 2, "a drag holds two document listeners");
    const next = rerender(env, m, 10);
    ok(m.widget.dead, "the superseded widget is destroyed");
    eq(m.widget.listeners.length, 0, "…with no listeners left, the document's included");
    pointerUp(env);
    fire(env, p.input, "change");
    deepEq(m.changes, [], "the release of the old drag writes nothing through the old ctx");
    deepEq(next.changes, [], "…and nothing through the new one");
    eq(plugin.live().length, 1, "one live widget for one container");

    // …and with a held key's value pending.
    const m2 = mount(env, 40, { bases: true });
    const p2 = parts(m2.el);
    key(env, p2.input, "ArrowRight", { repeat: true });
    slide(env, p2.input, 41);
    fire(env, p2.input, "change");
    const next2 = rerender(env, m2, 70);
    keyUp(env, p2.input, "ArrowRight");
    p2.input.dispatchEvent(new env.window.Event("blur"));
    env.pumpTimers();
    await env.settle();
    deepEq(m2.changes, [], "a pending key value is dropped when the widget is superseded");
    deepEq(next2.changes, [], "…not written to the note the cell shows now");
    cases++;
  }

  // ---- D8: a Bases table's row pool --------------------------------------
  // A row that scrolls out is detached and kept; it may come back showing
  // another note, and the cell keeps this very widget when the two values
  // are equal. What was unwritten when the row left must not survive.
  {
    const { env } = await loadProgress();

    // (a) mid-drag: released while the row is out of the document.
    let m = mount(env, 40, { bases: true });
    let p = parts(m.el);
    pointerDown(env, p.input);
    slide(env, p.input, 60);
    m.host.remove();
    pointerUp(env);
    deepEq(m.changes, [], "released after its row left the document: nothing written");

    // (b) mid-drag: the row is pooled, comes back (for another note with the
    // same stored value, so the widget is kept), and only then the button
    // is released.
    m = mount(env, 40, { bases: true });
    p = parts(m.el);
    // The cell's ctx writes to whichever note its row shows at that moment.
    let shown = "A.md";
    const landed = [];
    m.ctx.onChange = (v) => {
      landed.push([shown, v]);
      m.changes.push(v);
    };
    pointerDown(env, p.input);
    slide(env, p.input, 60);
    eq(p.figure.textContent, "60%", "the drag shows 60");
    m.host.remove();
    await env.settle();
    shown = "B.md"; // the pool hands the row to another note, same stored value
    env.document.body.appendChild(m.host);
    eq(p.figure.textContent, "40%", "back from the pool the bar shows the stored value, not the old drag");
    eq(p.input.value, "40", "…and so does the slider under it");
    // …should the native slider carry the old drag on, it is ignored too.
    slide(env, p.input, 62);
    eq(p.figure.textContent, "40%", "what is left of the old drag draws nothing");
    fire(env, p.input, "change");
    pointerUp(env);
    fire(env, p.input, "change");
    deepEq(landed, [], "the release writes nothing into the note the row shows now");
    // A new press is a new gesture, on the note now shown.
    pointerDown(env, p.input);
    slide(env, p.input, 70);
    pointerUp(env);
    deepEq(landed, [["B.md", 70]], "a fresh drag writes to the note the row shows");
    m.changes.length = 0;
    eq(m.widget.listeners.filter((l) => l[0] === env.document).length, 0, "no document listeners left");
    ok(!p.root.hasAttribute("data-active"), "…and the bar is not left marked active");

    // (c) the same, detached and put back within one turn.
    m = mount(env, 40, { bases: true });
    p = parts(m.el);
    pointerDown(env, p.input);
    slide(env, p.input, 60);
    m.host.remove();
    env.document.body.appendChild(m.host);
    pointerUp(env); // released in the same turn, before the observer is called
    deepEq(m.changes, [], "out and back and released in one turn: nothing written");
    eq(p.figure.textContent, "40%", "…and the drag is dropped");
    await env.settle();
    fire(env, p.input, "change");
    deepEq(m.changes, [], "…for good");

    m = mount(env, 20, { bases: true });
    p = parts(m.el);
    key(env, p.input, "ArrowRight", { repeat: true });
    slide(env, p.input, 27);
    fire(env, p.input, "change");
    m.host.remove();
    env.document.body.appendChild(m.host);
    p.input.dispatchEvent(new env.window.Event("blur")); // a blur from script, same turn
    keyUp(env, p.input, "ArrowRight");
    deepEq(m.changes, [], "a held key's run, out and back and blurred in one turn: nothing written");

    // (d) a held key's run, then the pool, then some later key or blur.
    m = mount(env, 20, { bases: true });
    p = parts(m.el);
    key(env, p.input, "ArrowRight", { repeat: true });
    slide(env, p.input, 27);
    fire(env, p.input, "change");
    eq(p.figure.textContent, "27%", "the held key shows 27, unwritten");
    m.host.remove();
    await env.settle();
    env.document.body.appendChild(m.host);
    eq(p.figure.textContent, "20%", "back from the pool it shows the stored 20");
    keyUp(env, p.input, "Tab");
    p.input.dispatchEvent(new env.window.Event("blur"));
    deepEq(m.changes, [], "a later keyup or blur writes nothing");

    // (e) a pooled bar is still a working bar when it comes back.
    m = mount(env, 40, { bases: true });
    p = parts(m.el);
    m.host.remove();
    await env.settle();
    env.pumpTimers();
    await env.settle();
    const { plugin: owner } = { plugin: m.widget.plugin };
    ok(owner.live().indexOf(m.widget) !== -1, "a parked widget is still tracked");
    await owner.setSetting("step", 20);
    eq(parts(m.el).dots.length, 6, "…and a settings change reaches it while it is parked");
    await owner.setSetting("step", 25);
    env.document.body.appendChild(m.host);
    ok(!m.widget.dead, "time in the pool does not shut the widget down");
    pointerDown(env, p.input);
    slide(env, p.input, 80);
    eq(p.figure.textContent, "80%", "it redraws");
    pointerUp(env);
    deepEq(m.changes, [80], "…and writes");
    cases++;
  }

  // ---- D9: the live registry does not grow with re-renders ----------------
  {
    const { env, plugin } = await loadProgress();
    const m = mount(env, 0);
    for (let i = 1; i <= 2000; i++) rerender(env, m, i % 101);
    eq(plugin.live().length, 1, "2000 re-renders into one container leave one live widget");
    ok(plugin.refs.size <= 257, "…and the reference set is swept as it goes (" + plugin.refs.size + ")");
    const more = [mount(env, 10), mount(env, 20), mount(env, 30)];
    eq(plugin.live().length, 4, "three more containers, three more widgets");
    await plugin.setSetting("step", 10);
    ok(more.every((g) => parts(g.el).dots.length === 11), "a settings change reaches every live widget");
    plugin.unload();
    ok(more.every((g) => g.widget.dead) && m.widget.dead === true, "unload shuts down every tracked widget");
    cases++;
  }

  // ---- D9b: a write the app refused is tried again ------------------------
  {
    const { env } = await loadProgress();
    const m = mount(env, 40);
    const p = parts(m.el);
    let fail = true;
    const written = [];
    m.ctx.onChange = (v) => {
      if (fail) throw new Error("disk");
      written.push(v);
    };
    const quiet = console.error;
    console.error = () => {};
    try {
      key(env, p.input, "ArrowRight");
      slide(env, p.input, 41);
      fire(env, p.input, "change");
    } finally {
      console.error = quiet;
    }
    deepEq(written, [], "the first attempt failed");
    fail = false;
    keyUp(env, p.input, "ArrowRight");
    deepEq(written, [41], "the next event of the user writes it");
    cases++;
  }

  // ---- D10: a second press before the first release leaks no listeners ---
  {
    const { env } = await loadProgress();
    const m = mount(env, 40);
    const p = parts(m.el);
    pointerDown(env, p.input);
    pointerDown(env, p.input);
    eq(m.widget.listeners.filter((l) => l[0] === env.document).length, 2, "still one pair of document listeners");
    slide(env, p.input, 44);
    pointerUp(env);
    eq(m.widget.listeners.filter((l) => l[0] === env.document).length, 0, "none after the release");
    deepEq(m.changes, [44], "one write");
    cases++;
  }

  // ---- D11: a press on an empty bar sets it, even without a move ----------
  {
    const { env } = await loadProgress();
    const m = mount(env, null);
    const p = parts(m.el);
    eq(p.root.getAttribute("data-empty"), "true", "empty to begin with");
    pointerDown(env, p.input);
    pointerUp(env);
    deepEq(m.changes, [0], "a click at the start of an empty bar writes 0");
    eq(p.figure.textContent, "0%", "…and draws it");
    ok(!p.root.hasAttribute("data-empty"), "…no longer empty");
    cases++;
  }

  // ---- D12: Obsidian 1.16 asks every widget to finish its popover ---------
  // The app's own loop (finishPendingEdits, run before a tab changes file)
  // calls the method unguarded; a throw there keeps the tab on the old note.
  // The bar has no popover: nothing is written and it goes on working.
  {
    const { env, plugin } = await loadProgress();
    const m = mount(env, 40);
    const p = parts(m.el);
    const row = { rendered: m.widget };
    for (const e of [row]) e.rendered.finishPopoverEdit();
    deepEq(m.changes, [], "finishPopoverEdit(): writes nothing");
    eq(p.figure.textContent, "40%", "…and leaves the bar as it was");
    slide(env, p.input, 55);
    fire(env, p.input, "change");
    deepEq(m.changes, [55], "…which still writes afterwards");

    const empty = mount(env, null);
    empty.widget.finishPopoverEdit();
    deepEq(empty.changes, [], "an empty bar is left empty");

    plugin.unload();
    m.widget.finishPopoverEdit();
    ok(true, "a destroyed widget still answers the call");
    cases++;
  }

  // ======================================================================
  // E. settings
  // ======================================================================
  {
    for (const [data, expected, label] of [
      [undefined, { step: 25, snap: true }, "no data.json → defaults"],
      [{ step: 33, snap: "yes" }, { step: 25, snap: true }, "invalid values → defaults"],
      ["not json", { step: 25, snap: true }, "corrupt data.json → defaults"],
      [[1, 2], { step: 25, snap: true }, "an array → defaults"],
      [{ step: "10", snap: false }, { step: 25, snap: false }, "a step given as a string is not trusted"],
      [{ step: 10, snap: false, extra: 1 }, { step: 10, snap: false }, "valid values kept, unknown keys dropped"]
    ]) {
      const { plugin } = await loadProgress({ data });
      deepEq(plugin.settings, expected, label);
    }
    cases++;
  }
  {
    const { env, plugin } = await loadProgress();
    const m = mount(env, 40);
    const tab = env.registries.settingTabs[0];
    tab.display();
    const intro = tab.containerEl.querySelector("p.setting-item-description");
    eq(
      intro && intro.textContent,
      "Set a property's type to Progress to turn its number into a bar. The value is stored as a number from 0 to 100.",
      "the intro sentence"
    );
    const milestones = settingNamed(env, tab.containerEl, "Milestones");
    const snap = settingNamed(env, tab.containerEl, "Snap to milestones");
    ok(milestones && snap, "both settings render");
    eq(milestones.descEl.textContent, "A dot marks each milestone on the bar.", "milestones description");
    eq(
      snap.descEl.textContent,
      "While you drag, the bar catches on a milestone when it comes close.",
      "snap description"
    );
    const dd = milestones.components.find((c) => c.kind === "dropdown");
    deepEq(
      Array.from(dd.selectEl.querySelectorAll("option")).map((o) => [o.getAttribute("value"), o.textContent]),
      [["25", "Every 25%"], ["20", "Every 20%"], ["10", "Every 10%"]],
      "the three milestone options"
    );
    eq(dd.selectEl.value, "25", "default 25%");
    const toggle = snap.components.find((c) => c.kind === "toggle");
    eq(toggle.value, true, "snap is on by default");

    await dd.fireChange("20");
    await env.settle();
    eq(parts(m.el).dots.length, 6, "step 20: a live widget redraws with six dots");
    deepEq(reached(m.el), [true, true, true, false, false, false], "40 at step 20: 0, 20, 40 reached");
    deepEq(JSON.parse(env.adapter.__text(DATA)), { step: 20, snap: true }, "step 20 persisted");

    await dd.fireChange("10");
    await env.settle();
    eq(parts(m.el).dots.length, 11, "step 10: eleven dots");
    eq(reached(m.el).filter(Boolean).length, 5, "40 at step 10: five dots reached");
    const later = mount(env, 40);
    eq(parts(later.el).dots.length, 11, "a widget rendered afterwards uses the new step");

    await toggle.fireChange(false);
    await env.settle();
    eq(plugin.settings.snap, false, "snap off");
    deepEq(JSON.parse(env.adapter.__text(DATA)), { step: 10, snap: false }, "snap off persisted");
    const p = parts(m.el);
    pointerDown(env, p.input);
    slide(env, p.input, 49);
    eq(p.input.value, "49", "snap off takes effect on a live widget");
    pointerUp(env);
    cases++;
  }

  // ======================================================================
  // F. in the Suite
  // ======================================================================
  {
    const { env, plugin } = await loadSuite({
      seed(env) {
        env.app.metadataTypeManager.assignedWidgets = { done: { name: "done", widget: "progress" } };
      }
    });
    eq(plugin.isModuleEnabled("progress"), true, "progress is on by default");
    const ids = plugin.loadedSubs.map((s) => s.manifest.id);
    eq(ids[ids.length - 2], "tufte-progress", "progress loads second to last, before Note Banner");
    ok(entryOf(env), "the type is registered by the Suite");
    eq(entryOf(env).name(), "Progress", "name() in the Suite");
    deepEq(manager(env).triggers, [["changed", "done"]], "the Suite load refreshes assigned properties");
    eq(
      plugin.settingSections.map((s) => s.def.id).join(","),
      "tufte-figures,tufte-explorer,tufte-progress,tufte-banner",
      "its settings section follows explorer's"
    );
    eq(env.adapter.__has(DATA), false, "nothing is written into a standalone folder");

    // Settings go to the Suite's data.json under the module's key.
    const tab = env.registries.settingTabs[0];
    tab.containerEl = env.document.createElement("div");
    tab.display();
    const milestones = settingNamed(env, tab.containerEl, "Milestones");
    ok(milestones, "the Milestones setting renders inside the Suite tab");
    await milestones.components.find((c) => c.kind === "dropdown").fireChange("10");
    await env.settle();
    deepEq(
      JSON.parse(env.adapter.__text(SUITE_DATA)).progress,
      { step: 10, snap: true },
      "the setting is stored under the Suite's progress key"
    );

    // Off and on again.
    manager(env).triggers.length = 0;
    await plugin.setModuleEnabled("progress", false);
    await env.settle();
    eq(entryOf(env), undefined, "off: the type is removed");
    deepEq(manager(env).triggers, [["changed", "done"]], "off: assigned properties refresh");
    eq(JSON.parse(env.adapter.__text(SUITE_DATA)).__modules.progress, false, "off is persisted");
    await plugin.setModuleEnabled("progress", true);
    await env.settle();
    ok(entryOf(env), "on: the type is back");
    eq(plugin.settingSections.length, 4, "on: one progress section, not two");

    plugin.unload();
    await env.settle();
    eq(entryOf(env), undefined, "Suite unload removes the type");
    ok(manager(env).registeredTypeWidgets.text, "…and keeps the built-ins");
    cases++;
  }

  // ---- F2: the Suite draws the same DOM as the standalone module --------
  {
    const solo = await loadProgress();
    const suite = await loadSuite();
    for (const v of [null, 0, 37.5, 40, 100]) {
      const a = mount(solo.env, v);
      const b = mount(suite.env, v);
      eq(b.el.innerHTML, a.el.innerHTML, "value " + v + ": the Suite's widget DOM equals the standalone's");
    }
    const soloTab = solo.env.registries.settingTabs[0];
    soloTab.display();
    const suiteTab = suite.env.registries.settingTabs[0];
    suiteTab.containerEl = suite.env.document.createElement("div");
    suiteTab.display();
    const section = suite.plugin.settingSections.find((s) => s.def.key === "progress");
    ok(section, "the Suite holds a progress section");
    const names = (c) =>
      Array.from(c.querySelectorAll(".setting-item-name")).map((n) => n.textContent);
    const soloNames = names(soloTab.containerEl);
    deepEq(soloNames, ["Milestones", "Snap to milestones"], "standalone settings rows");
    ok(suiteTab.containerEl.contains(section.tab.containerEl), "the section renders inside the Suite tab");
    eq(
      section.tab.containerEl.innerHTML,
      soloTab.containerEl.innerHTML,
      "the Suite's progress section is the standalone tab, byte for byte"
    );
    cases++;
  }

  // ======================================================================
  // G. tt() routing: the type's name follows the language, through the
  //    generated table (compared with strings-progress.json itself, so the
  //    check holds before and after the translations land).
  // ======================================================================
  {
    const strings = JSON.parse(
      fs.readFileSync(path.join(load.SUITE_ROOT, "l10n", "strings-progress.json"), "utf8")
    );
    const withLanguage = (lang) => (env) => {
      const store = { language: lang };
      Object.defineProperty(env.window, "localStorage", {
        configurable: true,
        value: { getItem: (k) => (k in store ? store[k] : null), setItem() {}, removeItem() {} }
      });
    };
    for (const [lang, code] of [["zh", "zh"], ["ja", "ja"], ["zh-TW", "zh-TW"], ["de-AT", "de"]]) {
      const { env } = await loadProgress({ seed: withLanguage(lang) });
      eq(entryOf(env).name(), strings.Progress[code], lang + ": name() comes from strings-progress.json");
      const m = mount(env, 40);
      eq(
        parts(m.el).input.getAttribute("aria-label"),
        strings.Progress[code],
        lang + ": the input's aria-label too"
      );
    }
    const xx = await loadProgress({ seed: withLanguage("xx") });
    eq(entryOf(xx.env).name(), "Progress", "an unshipped locale falls back to English");
    cases++;
  }

  // ======================================================================
  // H. Bases cards, list and kanban: the read-only bar
  // ======================================================================
  // Those views draw every value through one read-only renderer class,
  // reached through any view's createRenderer(). The stand-in below keeps
  // the two habits of the real one that matter: it draws again only when
  // the value changed, and it empties its element when it does.
  function fakeBases(env) {
    const stats = { draws: 0 };
    class Renderer {
      constructor(view, prop, el) {
        this.view = view;
        this.prop = prop;
        this.el = el;
        this.value = null;
        this.error = null;
        el.classList.add("bases-rendered-value");
      }
      render(entry) {
        const name = this.prop.replace(/^(note|formula)\./, "");
        const v = entry.getRawProperty(name);
        const boxed = v == null ? null : { data: v };
        if (this.value && boxed && this.value.data === boxed.data) return;
        if (!this.value && !boxed && this.el.dataset.drawn) return;
        this.value = boxed;
        while (this.el.firstChild) this.el.removeChild(this.el.firstChild);
        this.el.dataset.drawn = "1";
        this.el.textContent = v == null ? "" : String(v);
        stats.draws++;
      }
      showFormulaEditor() {}
    }
    const makeView = (tag) => {
      const containerEl = env.document.createElement("div");
      env.document.body.appendChild(containerEl);
      const view = {
        containerEl,
        cells: [],
        createRenderer(prop, el) {
          return new Renderer(view, prop, el);
        },
        add(prop, front) {
          const el = env.document.createElement(tag || "div");
          containerEl.appendChild(el);
          const entry = { front, getRawProperty: (k) => front[k] };
          const cell = { renderer: view.createRenderer(prop, el), entry, el };
          view.cells.push(cell);
          return cell;
        },
        updateVirtualDisplay() {
          for (const c of view.cells) c.renderer.render(c.entry);
        }
      };
      return view;
    };
    return { Renderer, makeView, stats, leaf: (view) => ({ view: { controller: { view } } }) };
  }
  const barOf = (el) => el.querySelector(".tufte-progress.is-readonly");
  const assignedProgress = { progress: { name: "progress", widget: "progress" } };

  // ---- H1: an open view is hooked on load; a typed number becomes the bar
  {
    let fb, view, a, b, c, d, f;
    const { env, plugin } = await loadProgress({
      assigned: assignedProgress,
      seed(env) {
        fb = fakeBases(env);
        view = fb.makeView();
        a = view.add("note.progress", { progress: 40 });
        b = view.add("note.progress", { progress: 100 });
        c = view.add("note.pages", { pages: 300 });
        d = view.add("note.progress", { progress: 150 });
        f = view.add("formula.done", { done: 50 });
        view.updateVirtualDisplay();
        env.fixtures.leaves.set("bases", [fb.leaf(view)]);
      }
    });
    ok(plugin.rendererHook && plugin.rendererHook.proto === fb.Renderer.prototype, "the renderer prototype is wrapped");
    eq(env.registries.workspaceEvents.length, 0, "a view was open: no need to watch layout changes");
    eq(plugin.factoryHooks.length, 0, "…and no factory needed wrapping");
    const bar = barOf(a.el);
    ok(bar, "a property typed Progress is drawn as a bar");
    eq(a.el.childNodes.length, 1, "…alone in its element");
    eq(bar.tagName, "SPAN", "…built of spans (it sits in running text in a list)");
    eq(bar.querySelector(".tufte-progress-figure").textContent, "40%", "figure");
    eq(bar.querySelector(".tufte-progress-fill").style.width, "40%", "fill");
    deepEq(
      Array.from(bar.querySelectorAll(".tufte-progress-dot")).map((x) => x.classList.contains("is-reached")),
      [true, true, false, false, false],
      "dots reached"
    );
    ok(!bar.querySelector("input") && !bar.querySelector(".tufte-progress-thumb"), "no slider, no thumb");
    ok(!bar.hasAttribute("data-done"), "40 is not done");
    eq(barOf(b.el).getAttribute("data-done"), "true", "100 is done");
    eq(c.el.textContent, "300", "a number of another type is left as the app drew it");
    ok(!barOf(c.el), "…no bar");
    eq(d.el.textContent, "150", "a value outside 0–100 is left as the app drew it");
    eq(f.el.textContent, "50", "a formula is left alone, whatever its name");
    eq(view.containerEl.querySelectorAll("div").length, 5, "the probe element was never put in the view");

    // A second pass with nothing changed neither redraws nor rebuilds.
    const draws = fb.stats.draws;
    view.updateVirtualDisplay();
    eq(fb.stats.draws, draws, "nothing changed: the app's renderer does not draw again");
    ok(barOf(a.el) === bar, "…and the bar is the same element");

    // The value changes: the app draws its number, the bar replaces it.
    a.entry.front.progress = 75;
    view.updateVirtualDisplay();
    eq(barOf(a.el).getAttribute("data-value"), "75", "a changed value is drawn as a new bar");
    eq(a.el.childNodes.length, 1, "…with nothing left beside it");
    a.entry.front.progress = "soon";
    view.updateVirtualDisplay();
    ok(!barOf(a.el), "a value that is no longer a number loses the bar");
    eq(a.el.textContent, "soon", "…and shows what the app draws");
    a.entry.front.progress = 75;
    view.updateVirtualDisplay();

    // Settings: the dots follow, without the value changing.
    await plugin.setSetting("step", 10);
    eq(barOf(a.el).querySelectorAll(".tufte-progress-dot").length, 11, "a settings change redraws the bars");
    await plugin.setSetting("step", 25);
    eq(barOf(a.el).querySelectorAll(".tufte-progress-dot").length, 5, "…and back");

    // The type is taken away, then given back.
    const m = manager(env);
    delete m.assignedWidgets.progress;
    m.trigger("changed", "progress");
    env.pumpTimers();
    ok(!barOf(a.el), "type unassigned: the bar goes");
    eq(a.el.textContent, "75", "…and the app's own number is back");
    m.assignedWidgets.progress = { name: "progress", widget: "progress" };
    m.trigger("changed", "progress");
    env.pumpTimers();
    ok(barOf(a.el), "type assigned again: the bar is back");

    // Unload: the prototype is restored and the bars become plain numbers.
    plugin.unload();
    ok(!Object.prototype.hasOwnProperty.call(fb.Renderer.prototype, "render") ||
      fb.Renderer.prototype.render.toString().indexOf("getRawProperty(name)") !== -1,
      "unload restores the renderer's own render");
    ok(!barOf(a.el) && !barOf(b.el), "unload leaves no bar behind");
    eq(a.el.textContent, "75", "…the number stands in its place");
    eq(b.el.textContent, "100", "…for every bar");
    a.entry.front.progress = 80;
    view.updateVirtualDisplay();
    eq(a.el.textContent, "80", "after unload the app's renderer works undisturbed");
    eq(m.handlers.length, 0, "the type-change listener is gone");
    cases++;
  }

  // ---- H2: no view open at load → the first view created is the way in ---
  {
    let fb, reg;
    const { env, plugin } = await loadProgress({
      assigned: assignedProgress,
      seed(env) {
        fb = fakeBases(env);
        reg = {
          cards: { factory: () => fb.makeView() },
          list: { factory: () => fb.makeView("span") },
          broken: { factory: () => ({}) }
        };
        env.app.internalPlugins = { getPluginById: (id) => (id === "bases" ? { instance: { registrations: reg } } : null) };
      }
    });
    ok(!plugin.rendererHook, "nothing to hook yet");
    eq(plugin.factoryHooks.length, 3, "the view factories are wrapped meanwhile");
    eq(env.registries.workspaceEvents.length, 1, "…and layout changes are watched");
    const own = { cards: reg.cards.factory, list: reg.list.factory };
    const odd = reg.broken.factory();
    ok(odd && !plugin.rendererHook, "a view without createRenderer passes through untouched");
    const view = reg.list.factory();
    ok(plugin.rendererHook, "the first real view gives the renderer away");
    eq(plugin.factoryHooks.length, 0, "…and the factories are unwrapped again");
    eq(env.registries.workspaceEvents.length, 0, "…and the layout watch is dropped");
    ok(reg.cards.factory !== own.cards && reg.list.factory !== own.list, "the registry no longer holds our wrappers");
    const cell = view.add("note.progress", { progress: 10 });
    view.updateVirtualDisplay();
    eq(barOf(cell.el).getAttribute("data-value"), "10", "a list cell (a span) gets its bar");
    plugin.unload();
    eq(cell.el.textContent, "10", "unload: plain number");
    cases++;
  }

  // ---- H3: unloaded while still waiting → the factories are put back -----
  {
    let fb, reg, original;
    const { env, plugin } = await loadProgress({
      assigned: assignedProgress,
      seed(env) {
        fb = fakeBases(env);
        original = () => fb.makeView();
        reg = { cards: { factory: original } };
        env.app.internalPlugins = { getPluginById: () => ({ instance: { registrations: reg } }) };
      }
    });
    ok(reg.cards.factory !== original, "wrapped while waiting");
    plugin.unload();
    ok(reg.cards.factory === original, "unload puts the app's factory back");
    const view = reg.cards.factory();
    const cell = view.add("note.progress", { progress: 10 });
    view.updateVirtualDisplay();
    eq(cell.el.textContent, "10", "…and nothing is drawn by an unloaded module");
    cases++;
  }

  // ---- H4: someone wrapped after us → we go inert, their chain survives --
  {
    let fb, view, a;
    const { env, plugin } = await loadProgress({
      assigned: assignedProgress,
      seed(env) {
        fb = fakeBases(env);
        view = fb.makeView();
        a = view.add("note.progress", { progress: 40 });
        env.fixtures.leaves.set("bases", [fb.leaf(view)]);
      }
    });
    const ours = fb.Renderer.prototype.render;
    let theirs = 0;
    fb.Renderer.prototype.render = function (entry) {
      theirs++;
      return ours.call(this, entry);
    };
    const later = fb.Renderer.prototype.render;
    plugin.unload();
    ok(fb.Renderer.prototype.render === later, "a later wrapper is not overwritten on unload");
    a.entry.front.progress = 55;
    view.updateVirtualDisplay();
    ok(theirs > 0, "their wrapper still runs");
    eq(a.el.textContent, "55", "…and ours, still in the chain, draws nothing");
    cases++;
  }

  // ---- H5: a foreign "progress" type → no hook at all ---------------------
  {
    let fb, view, a;
    const foreign = { type: "progress", name: () => "Theirs", icon: "x", validate: () => true, render() {} };
    const { env, plugin } = await loadProgress({
      assigned: assignedProgress,
      seed(env) {
        manager(env).registeredTypeWidgets.progress = foreign;
        fb = fakeBases(env);
        view = fb.makeView();
        a = view.add("note.progress", { progress: 40 });
        view.updateVirtualDisplay();
        env.fixtures.leaves.set("bases", [fb.leaf(view)]);
      }
    });
    ok(!plugin.rendererHook, "the type is someone else's: the views are not touched");
    eq(a.el.textContent, "40", "…and the number stays a number");
    cases++;
  }

  // ---- H6: Bases switched on after the module loaded ----------------------
  // As the core plugin does it: the plugin object is always there; its
  // registrations object is empty while it is off, is FILLED IN PLACE when
  // it comes on, and is replaced by a new empty one when it goes off.
  {
    let fb;
    const bases = { instance: { registrations: {} } };
    const { env, plugin } = await loadProgress({
      assigned: assignedProgress,
      seed(env) {
        fb = fakeBases(env);
        env.app.internalPlugins = { getPluginById: (id) => (id === "bases" ? bases : null) };
      }
    });
    ok(!plugin.rendererHook && plugin.factoryHooks.length === 0, "Bases off at load: nothing hooked, nothing to wrap");
    env.app.workspace.trigger("layout-change");
    eq(plugin.factoryHooks.length, 0, "still off: still nothing");

    // Switched on: the same object gains its view types.
    const cardsFactory = () => fb.makeView();
    bases.instance.registrations.cards = { factory: cardsFactory };
    bases.instance.registrations.list = { factory: () => fb.makeView("span") };
    env.app.workspace.trigger("layout-change");
    eq(plugin.factoryHooks.length, 2, "filled in place: the next layout change wraps the new factories");
    env.app.workspace.trigger("layout-change");
    eq(plugin.factoryHooks.length, 2, "…once each, however often it looks");

    // Off and on again: a new object, filled in place.
    const old = bases.instance.registrations;
    bases.instance.registrations = {};
    env.app.workspace.trigger("layout-change");
    ok(old.cards.factory === cardsFactory, "switched off: the old registrations get their own factories back");
    eq(plugin.factoryHooks.length, 0, "…and nothing is wrapped while it is off");
    bases.instance.registrations.cards = { factory: cardsFactory };
    bases.instance.registrations.kanban = { factory: () => fb.makeView() };
    env.app.workspace.trigger("layout-change");
    eq(plugin.factoryHooks.length, 2, "on again: wrapped again");

    // A note embedding a base is opened: a view is created, with no bases
    // leaf anywhere.
    const view = bases.instance.registrations.kanban.factory();
    ok(plugin.rendererHook, "the first view created gives the renderer away, tab or no tab");
    const cell = view.add("note.progress", { progress: 40 });
    view.updateVirtualDisplay();
    eq(barOf(cell.el).getAttribute("data-value"), "40", "…and its number is drawn as the bar");
    eq(env.registries.workspaceEvents.length, 0, "the layout watch is dropped once hooked");
    eq(plugin.factoryHooks.length, 0, "…and the factories are unwrapped");
    ok(bases.instance.registrations.cards.factory === cardsFactory, "…back to the app's own");
    plugin.unload();
    cases++;
  }

  // ---- H6b: a base opened in a tab while waiting is found by the layout change
  {
    let fb;
    const { env, plugin } = await loadProgress({
      assigned: assignedProgress,
      seed(env) {
        fb = fakeBases(env);
      }
    });
    ok(!plugin.rendererHook, "nothing open, nothing hooked");
    const view = fb.makeView();
    const cell = view.add("note.progress", { progress: 40 });
    view.updateVirtualDisplay();
    eq(cell.el.textContent, "40", "drawn as a number before the hook");
    env.fixtures.leaves.set("bases", [{ view: {} }, fb.leaf(view)]); // a deferred tab has no controller
    env.app.workspace.trigger("layout-change");
    ok(plugin.rendererHook, "the open view is found on the layout change");
    eq(barOf(cell.el).getAttribute("data-value"), "40", "…and its number becomes the bar");
    eq(env.registries.workspaceEvents.length, 0, "the layout watch is dropped once hooked");
    plugin.unload();
    cases++;
  }

  // ---- H7: a base embedded in a note (no leaf of its own) -----------------
  // It cannot be asked to redraw; its bars are put right where they stand.
  {
    let fb, opened, a;
    const { env, plugin } = await loadProgress({
      assigned: assignedProgress,
      seed(env) {
        fb = fakeBases(env);
        opened = fb.makeView();
        a = opened.add("note.progress", { progress: 40 });
        env.fixtures.leaves.set("bases", [fb.leaf(opened)]);
      }
    });
    const embedded = fb.makeView(); // never among the leaves
    const e1 = embedded.add("note.progress", { progress: 60 });
    const e2 = embedded.add("note.Done So Far", { "Done So Far": 20 });
    manager(env).assignedWidgets["done so far"] = { name: "Done So Far", widget: "progress" };
    embedded.updateVirtualDisplay();
    eq(barOf(e1.el).getAttribute("data-value"), "60", "an embedded base gets its bars when it renders");
    eq(barOf(e2.el).getAttribute("data-name"), "Done So Far", "a name with capitals and spaces is matched to its type");

    await plugin.setSetting("step", 10);
    eq(barOf(e1.el).querySelectorAll(".tufte-progress-dot").length, 11, "a settings change reaches the embedded bars");
    eq(barOf(e1.el).getAttribute("data-value"), "60", "…value kept");
    await plugin.setSetting("step", 25);

    const m = manager(env);
    delete m.assignedWidgets["done so far"];
    m.trigger("changed", "done so far");
    env.pumpTimers();
    ok(!barOf(e2.el), "type unassigned: the embedded bar goes too");
    eq(e2.el.textContent, "20", "…leaving the number");
    ok(barOf(e1.el), "…and the other property keeps its bar");

    plugin.unload();
    eq(e1.el.textContent, "60", "unload: the embedded bar becomes its number");
    eq(a.el.textContent, "40", "…like the one in the open view");
    e1.entry.front.progress = 61;
    embedded.updateVirtualDisplay();
    eq(e1.el.textContent, "61", "and the app's renderer carries on from there");
    cases++;
  }

  return cases + " cases";
};

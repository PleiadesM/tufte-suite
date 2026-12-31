"use strict";

// Roam Research Sidebar Mode (tufte-roam-sidebar) — the Suite-era fifth
// module. Unlike the four, it has no standalone history to be equivalent to;
// what is pinned here is its own contract:
//
//   A. in the Suite it is OFF by default (an upgrade must never switch a
//      workspace-changing mode on), toggles on and off cleanly, and persists;
//   B. loaded against a model of Obsidian's workspace internals (the handful
//      of methods it wraps, ported from app.js 1.15.1), it keeps the root to
//      two panels at the set ratio, routes Mod+Shift clicks to the sidebar
//      panel, lays stacked groups out flat, stacks the sidebar panel on its
//      own, toggles both sidebars with one command — and puts every wrapped
//      method back, identically, on unload;
//   C. with an internal missing it degrades one behaviour at a time and
//      never throws.
//
// The workspace model below is deliberately a PORT, not an invention: the
// bodies of splitLeaf / createLeafBySplit / createLeafInTabGroup / getLeaf /
// removeChild follow Obsidian's own, so the module is exercised against the
// control flow it will meet in the app.

const { loadSuite, loadOriginal, assert } = require("./harness");
const { ok, eq, deepEq } = assert;
// Identity of two workspace objects (eq() would print both object graphs).
const same = (a, b, msg) => ok(a === b, msg);

const SUITE_DATA = ".obsidian/plugins/tufte-suite/data.json";
const ROAM_DATA = ".obsidian/plugins/tufte-roam-sidebar/data.json";
const COMMAND = "tufte-roam-sidebar:toggle-sidebars";
const PANEL_COMMAND = "tufte-roam-sidebar:toggle-sidebar-panel";
const HIDDEN_CLASS = "tufte-roam-panel-hidden";
const MODE_CLASS = "tufte-roam-sidebar-mode";

// ── a model of the workspace internals ───────────────────────────────────

function makeModel(env) {
  const doc = env.document;
  let clock = 0;
  let serial = 0;

  class Item {
    constructor(ws) {
      this.workspace = ws;
      this.id = "item" + ++serial; // Obsidian persists these in workspace.json
      this.parent = null;
      this.dimension = null;
      this.containerEl = doc.createElement("div");
    }
    setDimension(d) {
      if (d !== null && (d <= 0 || d >= 100)) d = null;
      this.dimension = d;
    }
    getRoot() {
      let e = this;
      while (e.parent) e = e.parent;
      return e;
    }
  }

  class ParentItem extends Item {
    constructor(ws) {
      super(ws);
      this.children = [];
      this.allowSingleChild = false;
    }
    insertChild(index, item) {
      const kids = this.children;
      if (index < 0 || index >= kids.length) index = kids.length;
      kids.splice(index, 0, item);
      item.parent = this;
      this.workspace.onLayoutChange(this);
    }
    replaceChild(index, item) {
      const old = this.children[index];
      if (old) old.parent = null;
      this.children[index] = item;
      item.parent = this;
    }
    removeChild(item) {
      const parent = this.parent;
      const kids = this.children;
      const at = kids.indexOf(item);
      if (at >= 0) kids.splice(at, 1);
      item.parent = null;
      if (parent) {
        if (kids.length === 1 && !this.allowSingleChild) {
          const only = kids[0];
          kids.splice(0, 1);
          only.parent = null;
          parent.replaceChild(parent.children.indexOf(this), only);
          only.setDimension(this.dimension);
        } else if (kids.length === 0) {
          parent.removeChild(this);
          return;
        }
      }
      this.workspace.onLayoutChange(this);
    }
    recomputeChildrenDimensions() {}
  }

  class Split extends ParentItem {
    constructor(ws, direction) {
      super(ws);
      this.direction = direction || "vertical";
    }
    recomputeChildrenDimensions() {
      let sum = 0;
      for (const c of this.children) {
        if (c.dimension == null) {
          sum = null;
          break;
        }
        sum += c.dimension;
      }
      for (const c of this.children) {
        if (sum == null) c.setDimension(null);
        else c.setDimension((100 * c.dimension) / sum);
      }
    }
  }

  class Tabs extends ParentItem {
    constructor(ws) {
      if (Tabs.refuseNew) throw new Error("model: no new tab groups");
      super(ws);
      this.allowSingleChild = true;
      this.isStacked = false;
      this.currentTab = 0;
      this.tabsContainerEl = doc.createElement("div");
      this.tabHeaderContainerEl = doc.createElement("div"); // the tab strip
      this.calls = []; // which STOCK layout methods actually ran
    }
    static createFrom(ws, leaf) {
      const t = new Tabs(ws);
      t.insertChild(0, leaf);
      return t;
    }
    setStacked(v) {
      if (this.isStacked === v) return;
      this.isStacked = v;
      this.containerEl.classList.toggle("mod-stacked", v);
      if (this.children.length > 0) {
        this.updateSlidingTabs();
        this.scrollIntoView(this.currentTab);
      }
    }
    selectTabIndex(i) {
      i = Math.max(0, Math.min(i, this.children.length - 1));
      if (this.currentTab === i) return;
      this.currentTab = i;
      if (this.isStacked) {
        this.children[i].containerEl.classList.remove("is-hidden");
        this.scrollIntoView(i);
      }
    }
    selectTab(leaf) {
      const i = this.children.indexOf(leaf);
      if (i !== -1) this.selectTabIndex(i);
    }
    removeChild(item) {
      const at = this.children.indexOf(item);
      const cur = this.currentTab;
      const curLeaf = this.children[cur];
      super.removeChild(item);
      if (this.children.length > 0 && at === cur) {
        this.currentTab = Math.min(at, this.children.length - 1);
      } else {
        this.currentTab = Math.max(0, this.children.indexOf(curLeaf));
      }
    }
    updateSlidingTabs() {
      this.calls.push("update");
      // the stock horizontal bookkeeping: offsets and widths, inline
      for (const leaf of this.children) {
        leaf.tabHeaderEl.style.left = "10px";
        leaf.containerEl.style.maxWidth = "300px";
      }
      this.onContainerScroll();
    }
    onContainerScroll() {
      this.calls.push("scroll");
    }
    scrollIntoView(i) {
      this.calls.push("into:" + i);
    }
    getTabInsertLocation(x) {
      return { stock: true, x };
    }
  }

  class Leaf extends Item {
    constructor(ws, name) {
      super(ws);
      this.name = name || "leaf";
      this.tabHeaderEl = doc.createElement("div");
      this.activeTime = 0;
      this.file = null;
    }
    openFile(file) {
      this.file = file;
      return Promise.resolve();
    }
  }

  class Sidedock {
    constructor() {
      this.collapsed = false;
      this.log = [];
    }
    collapse() {
      this.collapsed = true;
      this.log.push("collapse");
    }
    expand() {
      this.collapsed = false;
      this.log.push("expand");
    }
  }

  class Workspace {
    constructor(app) {
      this.app = app;
      this.layoutReady = true;
      this.activeLeaf = null;
      this.rootSplit = new Split(this, "vertical");
      this.rootSplit.allowSingleChild = true;
      this.leftSplit = new Sidedock();
      this.rightSplit = new Sidedock();
      this._pending = false;
      // Obsidian's own sidebar toggle buttons, the strips of the two real
      // sidebars (where the buttons live while a sidebar is expanded), and
      // how often Obsidian itself had to MOVE a button — each such move is
      // animated in the app, with a clone left behind for 140 ms.
      this.rightSidebarToggleButtonEl = doc.createElement("div");
      this.rightSidebarToggleButtonEl.className = "sidebar-toggle-button mod-secondary mod-right";
      this.leftSidebarToggleButtonEl = doc.createElement("div");
      this.leftSidebarToggleButtonEl.className = "sidebar-toggle-button mod-primary mod-left";
      const dock = () => ({ containerEl: doc.createElement("div"), tabHeaderContainerEl: doc.createElement("div") });
      this.leftDock = dock();
      this.rightDock = dock();
      this.clones = [];
      this.toggleMoves = 0;
      this.resizes = 0;
    }
    onLayoutChange() {
      if (this._pending) return;
      this._pending = true;
      env.window.setTimeout(() => {
        this._pending = false;
        if (typeof this.updateFrameless === "function") this.updateFrameless(); // as updateLayout does
        this.trigger("layout-change");
      }, 0);
    }
    requestResize() {
      this.resizes++;
    }
    // A port of Obsidian's updateFrameless(): tree-based (the root's top tab
    // groups; for a row split only its first child), the corner classes, and
    // the helper that moves a sidebar toggle button — which, when the button
    // leaves a strip, puts a CLONE of it there for the exit animation and
    // detaches the clone when that ends.
    updateFrameless() {
      if (!this.layoutReady) return;
      const all = [];
      (function walk(item) {
        if (item instanceof Tabs) all.push(item);
        else if (item.children) item.children.forEach(walk);
      })(this.rootSplit);
      all.push(this.leftDock, this.rightDock);
      for (const g of all) g.containerEl.classList.remove("mod-top", "mod-top-left-space", "mod-top-right-space");
      const top = [];
      const collect = (item) => {
        if (item instanceof Tabs) top.push(item);
        else if (item instanceof Split) {
          if (item.direction === "vertical") item.children.forEach(collect);
          else if (item.children[0]) collect(item.children[0]);
        }
      };
      collect(this.rootSplit);
      for (const g of top) g.containerEl.classList.add("mod-top");
      let first = top.length ? top[0] : null;
      let last = top.length ? top[top.length - 1] : null;
      let leftSpace = first;
      let rightSpace = last;
      this.leftDock.containerEl.classList.add("mod-top", "mod-top-left-space");
      if (!this.leftSplit.collapsed) leftSpace = this.leftDock;
      this.rightDock.containerEl.classList.add("mod-top", "mod-top-right-space");
      if (!this.rightSplit.collapsed) rightSpace = this.rightDock;
      const move = (button, strip, opts) => {
        const from = button.parentElement;
        if (strip === from) return;
        if (from && opts.oldStyle !== "") {
          const clone = button.cloneNode(true);
          button.replaceWith(clone);
          this.clones.push(clone);
          env.window.setTimeout(() => clone.remove(), 140);
        }
        if (opts.prepend) strip.prepend(button);
        else strip.appendChild(button);
        this.toggleMoves++;
      };
      const left = this.leftSidebarToggleButtonEl;
      const right = this.rightSidebarToggleButtonEl;
      if (!this.leftSplit.collapsed) move(left, this.leftDock.tabHeaderContainerEl, { oldStyle: "offset", newStyle: "" });
      else if (first) move(left, first.tabHeaderContainerEl, { prepend: true, oldStyle: "none", newStyle: "offset" });
      if (!this.rightSplit.collapsed) move(right, this.rightDock.tabHeaderContainerEl, { newStyle: "" });
      else if (last) move(right, last.tabHeaderContainerEl, { oldStyle: "none", newStyle: "" });
      if (leftSpace) leftSpace.containerEl.classList.add("mod-top-left-space");
      if (rightSpace) rightSpace.containerEl.classList.add("mod-top-right-space");
    }
    setActiveLeaf(leaf) {
      if (!leaf || leaf.getRoot() !== this.rootSplit) return;
      if (this.activeLeaf === leaf) return;
      this.activeLeaf = leaf;
      leaf.activeTime = ++clock;
      if (leaf.parent instanceof Tabs) leaf.parent.selectTab(leaf);
      // as Obsidian: a zero-delay debounce, fired once with the leaf that is
      // active by then
      if (this._activePending) return;
      this._activePending = true;
      env.window.setTimeout(() => {
        this._activePending = false;
        if (typeof this.trigger === "function") this.trigger("active-leaf-change", this.activeLeaf);
      }, 0);
    }
    getMostRecentLeaf() {
      return this.activeLeaf;
    }
    getUnpinnedLeaf() {
      return this.activeLeaf;
    }
    splitLeaf(e, i, r = "vertical", n) {
      let a, s;
      let l = e;
      for (; l; ) {
        if (l instanceof Split) {
          a = l;
          s = a.children.indexOf(e);
          break;
        }
        e = l;
        l = l.parent;
      }
      if (!(i instanceof Tabs)) i = Tabs.createFrom(this, i);
      const c = e.dimension;
      if (r !== a.direction) {
        e.setDimension(null);
        const d = new Split(this, r);
        a.replaceChild(s, d);
        d.setDimension(c);
        if (n) {
          d.insertChild(0, i);
          d.insertChild(1, e);
        } else {
          d.insertChild(0, e);
          d.insertChild(1, i);
        }
      } else {
        if (c !== null) {
          e.setDimension(c / 2);
          i.setDimension(c / 2);
        }
        if (n) a.insertChild(s, i);
        else a.insertChild(s + 1, i);
      }
    }
    createLeafBySplit(e, i, r) {
      const n = new Leaf(this, "split");
      this.splitLeaf(e, n, i, r);
      this.setActiveLeaf(n);
      return n;
    }
    splitActiveLeaf(direction) {
      return this.createLeafBySplit(this.getMostRecentLeaf(), direction);
    }
    createLeafInTabGroup(e) {
      if (!e) e = this.getMostRecentLeaf().parent;
      let i = e.children.length - 1;
      let r = e.children[i];
      for (let a = 0; a < e.children.length; a++) {
        const s = e.children[a];
        if (s.activeTime > r.activeTime) {
          r = s;
          i = a;
        }
      }
      const n = new Leaf(this, "tab");
      e.insertChild(i + 1, n);
      if (this.app.vault.getConfig("focusNewTab")) this.setActiveLeaf(n);
      return n;
    }
    getLeaf(e, i) {
      return e === "split"
        ? this.splitActiveLeaf(i)
        : e === "tab" || e === true
          ? this.createLeafInTabGroup()
          : this.getUnpinnedLeaf();
    }
  }

  class Keymap {
    static isModifier(evt, mod) {
      if (mod === "Mod") return !!(evt.ctrlKey || evt.metaKey);
      if (mod === "Alt") return !!evt.altKey;
      if (mod === "Shift") return !!evt.shiftKey;
      return false;
    }
    static isModEvent(evt) {
      if (!evt) return false;
      if (evt.button === 1) return "tab";
      if (!Keymap.isModifier(evt, "Mod")) return false;
      if (Keymap.isModifier(evt, "Alt")) return Keymap.isModifier(evt, "Shift") ? "window" : "split";
      return "tab";
    }
  }

  return { Item, ParentItem, Split, Tabs, Leaf, Sidedock, Workspace, Keymap };
}

// Swap the env's plain workspace for the model, keeping the env's own event
// plumbing (on / trigger / onLayoutReady …) so registries stay truthful.
function installModel(env, options) {
  const opts = options || {};
  const M = makeModel(env);
  const ws = new M.Workspace(env.app);
  Object.assign(ws, env.app.workspace);
  env.app.workspace = ws;
  env.obsidian.WorkspaceTabs = M.Tabs;
  env.obsidian.Keymap = M.Keymap;
  if (opts.phone) env.obsidian.Platform = Object.assign({}, env.obsidian.Platform, { isPhone: true });
  // the starting layout: one tab group holding one leaf
  const first = new M.Leaf(ws, "first");
  ws.rootSplit.insertChild(0, M.Tabs.createFrom(ws, first));
  ws.setActiveLeaf(first);
  return { M, ws, first };
}

// Snapshot of every method the module may wrap, for identity checks.
function originals(ctx) {
  const { M, ws } = ctx;
  return {
    splitLeaf: Object.getPrototypeOf(ws).splitLeaf,
    getLeaf: Object.getPrototypeOf(ws).getLeaf,
    isModEvent: M.Keymap.isModEvent,
    updateSlidingTabs: M.Tabs.prototype.updateSlidingTabs,
    onContainerScroll: M.Tabs.prototype.onContainerScroll,
    scrollIntoView: M.Tabs.prototype.scrollIntoView,
    getTabInsertLocation: M.Tabs.prototype.getTabInsertLocation,
    updateFrameless: Object.getPrototypeOf(ws).updateFrameless
  };
}

function groupsOf(ctx) {
  const out = [];
  (function walk(item) {
    if (item instanceof ctx.M.Tabs) out.push(item);
    else if (item.children) item.children.forEach(walk);
  })(ctx.ws.rootSplit);
  return out;
}

function shape(ctx) {
  const root = ctx.ws.rootSplit;
  return root.children.map((c) => (c instanceof ctx.M.Tabs ? "tabs:" + c.children.length : "split:" + c.direction));
}

// Run fn with console.warn / console.error collected instead of printed
// (the degradation cases log on purpose); returns what was logged.
async function hushed(fn) {
  const logged = [];
  const warn = console.warn;
  const error = console.error;
  console.warn = (...a) => logged.push(String(a[0]));
  console.error = (...a) => logged.push(String(a[0]));
  try {
    await fn();
  } finally {
    console.warn = warn;
    console.error = error;
  }
  return logged;
}

async function loadRoam(build, envOpts) {
  let ctx;
  const res = await loadOriginal(
    "roam",
    Object.assign({}, envOpts || {}, {
      seed(env) {
        if (envOpts && typeof envOpts.seed === "function") envOpts.seed(env);
        ctx = installModel(env, envOpts);
        if (typeof build === "function") build(ctx, env);
      }
    })
  );
  ctx.env = res.env;
  ctx.plugin = res.plugin;
  return ctx;
}

function click(type, mods) {
  return Object.assign({ type: type || "click", button: 0, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false }, mods || {});
}

// ── the cases ────────────────────────────────────────────────────────────

module.exports = async function t13() {
  let cases = 0;

  // ---- A1: in the Suite the module is off by default ---------------------
  {
    const { env, plugin } = await loadSuite();
    eq(plugin.isModuleEnabled("roam"), false, "roam is off by default");
    for (const key of ["backlinks", "figures", "inline", "sidenotes"]) {
      eq(plugin.isModuleEnabled(key), true, key + " stays on by default");
    }
    ok(!plugin.loadedSubs.some((s) => s.manifest.id === "tufte-roam-sidebar"), "roam is not loaded by default");
    ok(!env.registries.commands.has(COMMAND), "no sidebars command while the mode is off");
    ok(!env.document.body.classList.contains(MODE_CLASS), "no mode class while the mode is off");
    const commandsBefore = env.registries.commands.size;
    const listenersBefore = env.registries.domListeners.length;

    // ---- A2: on → loaded, command present, persisted ----
    await plugin.setModuleEnabled("roam", true);
    await env.settle();
    eq(plugin.isModuleEnabled("roam"), true, "roam reports on after the toggle");
    const sub = plugin.loadedSubs.find((s) => s.manifest.id === "tufte-roam-sidebar");
    ok(sub, "roam is loaded after the toggle");
    // Canonical order: the four, then roam, then Explorer Pins and Icons,
    // Progress Property and Note Banner (the later Suite-era modules, on by default).
    deepEq(
      plugin.loadedSubs.map((s) => s.manifest.id),
      ["tufte-backlinks", "tufte-figures", "tufte-inline", "tufte-sidenotes", "tufte-roam-sidebar", "tufte-explorer", "tufte-progress", "tufte-banner"],
      "roam loads after the four, before explorer and progress"
    );
    ok(env.registries.commands.has(COMMAND), "the sidebars command is registered under the module's own id");
    eq(env.registries.commands.size, commandsBefore + 1, "exactly one command added");
    eq(JSON.parse(env.adapter.__text(SUITE_DATA)).__modules.roam, true, "the choice is persisted");
    // The harness env has no workspace internals at all: the module must sit
    // inert rather than throw, and must not add listeners it cannot serve.
    eq(env.registries.domListeners.length, listenersBefore, "no DOM listener without workspace internals");
    deepEq(sub.features, { cap: false, click: false, stack: false }, "every panel behaviour reports off");
    eq(
      plugin.settingSections.map((s) => s.def.id).join(","),
      "tufte-figures,tufte-roam-sidebar,tufte-explorer,tufte-progress,tufte-banner",
      "its settings section joins the figures one, in load order"
    );

    // ---- A3: off again → fully unwound ----
    await plugin.setModuleEnabled("roam", false);
    await env.settle();
    ok(!env.registries.commands.has(COMMAND), "the command is gone after switching off");
    eq(env.registries.commands.size, commandsBefore, "command count back to baseline");
    eq(JSON.parse(env.adapter.__text(SUITE_DATA)).__modules.roam, false, "off is persisted too");
    cases += 3;
  }

  // ---- A4: an existing install upgrading must not get the mode -----------
  {
    const { plugin } = await loadSuite({
      seed(env) {
        env.adapter.__seed(SUITE_DATA, JSON.stringify({ __modules: { figures: false } }));
      }
    });
    eq(plugin.isModuleEnabled("roam"), false, "upgrade: roam stays off when __modules has no entry for it");
    eq(plugin.isModuleEnabled("figures"), false, "upgrade: a stored false still wins");
    eq(plugin.isModuleEnabled("inline"), true, "upgrade: an unlisted old module stays on");
    const again = await loadSuite({
      seed(env) {
        env.adapter.__seed(SUITE_DATA, JSON.stringify({ __modules: { roam: true } }));
      }
    });
    ok(
      again.plugin.loadedSubs.some((s) => s.manifest.id === "tufte-roam-sidebar"),
      "a stored true loads the module at startup"
    );
    cases += 1;
  }

  // ---- B1: hooks go in, and come out identical ---------------------------
  {
    let before;
    const ctx = await loadRoam((c) => {
      before = originals(c);
    });
    const { plugin, ws, M, env } = ctx;
    deepEq(plugin.features, { cap: true, click: true, stack: true }, "all three behaviours available on the model");
    const during = originals(ctx);
    for (const name of Object.keys(before)) {
      ok(during[name] !== before[name], name + " is wrapped while the module is on");
    }
    ok(env.document.body.classList.contains(MODE_CLASS), "the mode class is on the body");
    ok(env.registries.commands.has(COMMAND), "standalone: the command is registered");

    plugin.unload();
    await env.settle();
    const after = originals(ctx);
    for (const name of Object.keys(before)) {
      ok(after[name] === before[name], name + " is the original again after unload");
    }
    ok(!Object.prototype.hasOwnProperty.call(ws, "splitLeaf"), "nothing left behind on the workspace instance");
    ok(!env.document.body.classList.contains(MODE_CLASS), "the mode class is removed on unload");
    eq(env.registries.commands.size, 0, "commands cleared on unload");
    eq(env.registries.domListeners.length, 0, "DOM listeners cleared on unload");
    eq(env.registries.workspaceEvents.length, 0, "workspace subscriptions cleared on unload");
    ok(M.Keymap.isModEvent(click("click", { ctrlKey: true })) === "tab", "the restored isModEvent still works");
    cases += 1;
  }

  // ---- B1b: a cold start — the module loads before the layout exists ------
  // As in Obsidian 1.15.1: plugins load while workspace.rootSplit is still
  // null (it is built by setLayout() afterwards), and onLayoutReady holds
  // its callbacks until then. The sidebar panel already holds two tabs, as
  // restored from workspace.json, so a mode that came on would stack it.
  const coldStart = (c) => {
    const { M, ws } = c;
    const sb = M.Tabs.createFrom(ws, new M.Leaf(ws, "s1"));
    sb.insertChild(1, new M.Leaf(ws, "s2"));
    ws.rootSplit.insertChild(1, sb);
    c.before = originals(c);
    const root = ws.rootSplit;
    const waiting = [];
    ws.rootSplit = null;
    ws.layoutReady = false;
    ws.onLayoutReady = (cb) => {
      if (ws.layoutReady) cb();
      else waiting.push(cb);
    };
    c.layoutReady = () => {
      ws.rootSplit = root;
      ws.layoutReady = true;
      for (const cb of waiting.splice(0)) cb();
    };
  };
  {
    const ctx = await loadRoam(coldStart);
    const { plugin, ws, env } = ctx;
    deepEq(plugin.features, { cap: false, click: false, stack: false }, "cold start: nothing is decided before the layout");
    ok(env.registries.commands.has(COMMAND), "cold start: the sidebars command is there from the start");
    ok(!env.registries.commands.has(PANEL_COMMAND), "cold start: the panel command waits for the layout");
    eq(env.registries.domListeners.length, 0, "cold start: no DOM listener before the layout");
    ok(!env.document.body.classList.contains(MODE_CLASS), "cold start: no mode class before the layout");

    ctx.layoutReady();
    await env.settle();
    deepEq(plugin.features, { cap: true, click: true, stack: true }, "cold start: every behaviour is on once the layout is ready");
    const during = originals(ctx);
    for (const name of Object.keys(ctx.before)) {
      ok(during[name] !== ctx.before[name], "cold start: " + name + " is wrapped once the layout is ready");
    }
    ok(env.registries.commands.has(PANEL_COMMAND), "cold start: the panel command is registered");
    ok(env.registries.domListeners.length > 0, "cold start: the click listeners are in");
    ok(env.registries.workspaceEvents.length > 0, "cold start: the workspace events are subscribed");
    ok(env.document.body.classList.contains(MODE_CLASS), "cold start: the mode class is on the body");
    eq(groupsOf(ctx)[1].isStacked, true, "cold start: the two-tab sidebar panel is auto-stacked");
    ws.getLeaf("split");
    await env.settle();
    deepEq(shape(ctx), ["tabs:1", "tabs:3"], "cold start: a later split is capped into the sidebar panel");

    plugin.unload();
    await env.settle();
    const after = originals(ctx);
    for (const name of Object.keys(ctx.before)) {
      ok(after[name] === ctx.before[name], "cold start: " + name + " is the original again after unload");
    }
    ok(!env.document.body.classList.contains(MODE_CLASS), "cold start: the mode class is removed on unload");
    eq(groupsOf(ctx)[1].isStacked, false, "cold start: the module's own stack is undone on unload");
    eq(env.registries.commands.size, 0, "cold start: commands cleared on unload");
    eq(env.registries.domListeners.length, 0, "cold start: DOM listeners cleared on unload");
    eq(env.registries.workspaceEvents.length, 0, "cold start: workspace subscriptions cleared on unload");
    cases += 1;
  }
  // …and switched off again before the layout was ever ready.
  {
    const ctx = await loadRoam(coldStart);
    const { plugin, ws, env } = ctx;
    const logged = await hushed(async () => {
      plugin.unload();
      await env.settle();
      ctx.layoutReady(); // the held callback still fires, after the unload
      await env.settle();
    });
    eq(logged.length, 0, "early unload: nothing is logged");
    deepEq(plugin.features, { cap: false, click: false, stack: false }, "early unload: nothing is installed later");
    const now = originals(ctx);
    for (const name of Object.keys(ctx.before)) {
      ok(now[name] === ctx.before[name], "early unload: " + name + " is never wrapped");
    }
    ok(!Object.prototype.hasOwnProperty.call(ws, "splitLeaf"), "early unload: nothing left on the workspace instance");
    eq(ws.resizes, 0, "early unload: no corner work for hooks that were never installed");
    ok(!env.document.body.classList.contains(MODE_CLASS), "early unload: no mode class");
    eq(groupsOf(ctx)[1].isStacked, false, "early unload: the layout is left as it was");
    eq(env.registries.commands.size, 0, "early unload: no command remains");
    eq(env.registries.domListeners.length, 0, "early unload: no DOM listener remains");
    eq(env.registries.workspaceEvents.length, 0, "early unload: no workspace subscription remains");
    cases += 1;
  }

  // ---- B2: the two-panel cap and the 6 : 4 ratio --------------------------
  {
    const ctx = await loadRoam();
    const { ws, env, first } = ctx;
    const a = ws.getLeaf("split"); // "Split right" on a single panel
    await env.settle();
    deepEq(shape(ctx), ["tabs:1", "tabs:1"], "the first split makes the sidebar panel");
    let g = groupsOf(ctx);
    same(a.parent, g[1], "the new leaf is in the second panel");
    eq(g[0].dimension, 60, "main panel takes 60");
    eq(g[1].dimension, 40, "sidebar panel takes 40");

    const b = ws.getLeaf("split", "horizontal"); // "Split down" with two panels open
    const c = ws.createLeafBySplit(first, "vertical", true); // a split to the LEFT of main
    await env.settle();
    g = groupsOf(ctx);
    deepEq(shape(ctx), ["tabs:1", "tabs:3"], "later splits become sidebar tabs, never a third group");
    ok(b.parent === g[1] && c.parent === g[1], "both later leaves landed in the sidebar panel");
    same(g[0].children[0], first, "the main panel still holds its own leaf");
    eq(g[0].dimension, 60, "the ratio is not re-applied by later splits");
    same(ws.activeLeaf, c, "the newest leaf is active, as after any split");
    same(g[1].children[g[1].currentTab], c, "…and it is the sidebar panel's current tab");
    cases += 1;
  }

  // ---- B3: a custom width; "Split down" on one panel still makes a column -
  {
    const ctx = await loadRoam();
    const { ws, env, plugin } = ctx;
    plugin.settings.sidebarWidth = 30;
    ws.getLeaf("split", "horizontal");
    await env.settle();
    deepEq(shape(ctx), ["tabs:1", "tabs:1"], "a downward split on one panel becomes a column, not a row");
    eq(ws.rootSplit.direction, "vertical", "the root stays a row of columns");
    const g = groupsOf(ctx);
    eq(g[0].dimension, 70, "custom width: main 70");
    eq(g[1].dimension, 30, "custom width: sidebar 30");
    plugin.settings.sidebarWidth = 95; // out of range → clamped on use
    cases += 1;
  }

  // ---- B3b: columns that predate the mode ---------------------------------
  {
    // an even pair nobody has resized takes the default ratio at switch-on…
    const ctx = await loadRoam((c) => {
      const { M, ws } = c;
      ws.rootSplit.insertChild(1, M.Tabs.createFrom(ws, new M.Leaf(ws, "older")));
    });
    await ctx.env.settle();
    const g = groupsOf(ctx);
    eq(g[0].dimension, 60, "an unsized pair of columns takes 60…");
    eq(g[1].dimension, 40, "…and 40 when the mode comes on");
  }
  {
    // …but a divider the reader has placed is left where it is
    const ctx = await loadRoam((c) => {
      const { M, ws } = c;
      const older = M.Tabs.createFrom(ws, new M.Leaf(ws, "older"));
      ws.rootSplit.insertChild(1, older);
      ws.rootSplit.children[0].setDimension(75);
      older.setDimension(25);
    });
    await ctx.env.settle();
    const g = groupsOf(ctx);
    eq(g[0].dimension, 75, "a placed divider is kept (main)");
    eq(g[1].dimension, 25, "a placed divider is kept (sidebar)");
    cases += 1;
  }

  // ---- B4: a layout that already holds more is folded, nothing closed -----
  {
    let leaves;
    const ctx = await loadRoam((c) => {
      // root: [ main | split(h){ B / C } | D ]  — three columns, one of rows
      const { M, ws, first } = c;
      const mk = (n) => new M.Leaf(ws, n);
      const B1 = mk("B1");
      const B2 = mk("B2");
      const C1 = mk("C1");
      const D1 = mk("D1");
      const B = M.Tabs.createFrom(ws, B1);
      B.insertChild(1, B2);
      const rows = new M.Split(ws, "horizontal");
      rows.insertChild(0, B);
      rows.insertChild(1, M.Tabs.createFrom(ws, C1));
      ws.rootSplit.insertChild(1, rows);
      ws.rootSplit.insertChild(2, M.Tabs.createFrom(ws, D1));
      ws.setActiveLeaf(C1);
      leaves = { first, B1, B2, C1, D1 };
    });
    const { ws, env } = ctx;
    await env.settle();
    deepEq(shape(ctx), ["tabs:1", "tabs:4"], "three columns and a row fold into two panels");
    const g = groupsOf(ctx);
    same(g[0].children[0], leaves.first, "main keeps its leaf");
    deepEq(
      g[1].children.map((l) => l.name),
      ["D1", "B1", "B2", "C1"],
      "the kept column leads; the folded leaves follow in reading order"
    );
    for (const name of Object.keys(leaves)) {
      same(leaves[name].getRoot(), ws.rootSplit, name + " is still attached — nothing was closed");
    }
    same(ws.activeLeaf, leaves.C1, "the active leaf survives the fold");
    cases += 1;
  }

  // ---- B5: two ROWS become two columns ------------------------------------
  {
    let below;
    const ctx = await loadRoam((c) => {
      const { M, ws } = c;
      const main = ws.rootSplit.children[0];
      below = new M.Leaf(ws, "below");
      const rows = new M.Split(ws, "horizontal");
      ws.rootSplit.replaceChild(0, rows);
      rows.insertChild(0, main);
      rows.insertChild(1, M.Tabs.createFrom(ws, below));
    });
    await ctx.env.settle();
    deepEq(shape(ctx), ["tabs:1", "tabs:1"], "a top/bottom pair becomes main | sidebar");
    const g = groupsOf(ctx);
    same(g[1].children[0], below, "the lower leaf is now the sidebar panel's");
    eq(g[0].dimension, 60, "the rebuilt column takes the default ratio");
    cases += 1;
  }

  // ---- B6: the sidebar panel stacks itself; a manual unstack is respected -
  {
    const ctx = await loadRoam();
    const { ws, env, plugin } = ctx;
    ws.getLeaf("split");
    await env.settle();
    let g = groupsOf(ctx);
    eq(g[1].isStacked, false, "one tab: not stacked");
    ws.getLeaf("split");
    await env.settle();
    g = groupsOf(ctx);
    eq(g[1].children.length, 2, "two tabs in the sidebar panel");
    eq(g[1].isStacked, true, "two tabs: stacked automatically");
    eq(g[0].isStacked, false, "the main panel is never stacked for you");

    const stored = () => (JSON.parse(env.adapter.__text(ROAM_DATA)).stacks || {});
    deepEq(stored().ours, [g[1].id], "the module records which stack is its own");

    g[1].setStacked(false); // the reader undoes it
    ws.getLeaf("split");
    await env.settle();
    eq(groupsOf(ctx)[1].isStacked, false, "a manual unstack is left alone while the panel stays full");
    deepEq(stored().ours, [], "…the stack is no longer counted as the module's");
    deepEq(stored().left, [g[1].id], "…and the reader's unstack is remembered");

    g[0].setStacked(true); // the reader stacks the main panel themself
    g[1].setStacked(true);
    plugin.unload();
    await env.settle();
    g = groupsOf(ctx);
    eq(g[0].isStacked, true, "a stack the reader chose survives switching the mode off");
    eq(g[1].isStacked, true, "…including one they re-made after undoing ours");
    cases += 1;
  }
  {
    const ctx = await loadRoam();
    const { ws, env, plugin } = ctx;
    ws.getLeaf("split");
    ws.getLeaf("split");
    await env.settle();
    eq(groupsOf(ctx)[1].isStacked, true, "auto-stacked");
    plugin.unload();
    await env.settle();
    eq(groupsOf(ctx)[1].isStacked, false, "a stack the module made is undone when the mode goes off");
    deepEq(
      groupsOf(ctx)[1].children.map((l) => l.containerEl.classList.contains("is-hidden")),
      [false, false],
      "…and no pane keeps the flat stack's hidden mark"
    );
    deepEq(JSON.parse(env.adapter.__text(ROAM_DATA)).stacks.ours, [], "…and it is forgotten, so the next load decides afresh");
    cases += 1;
  }
  // A later session (or a Suite reload): what was remembered still holds.
  const twoTabSidebar = (stackedAlready, marks) => (c, env) => {
    const { M, ws } = c;
    const sb = M.Tabs.createFrom(ws, new M.Leaf(ws, "s1"));
    sb.insertChild(1, new M.Leaf(ws, "s2"));
    ws.rootSplit.insertChild(1, sb);
    if (stackedAlready) sb.setStacked(true); // as restored from workspace.json
    const data = { stacks: {} };
    for (const kind of Object.keys(marks)) data.stacks[kind] = marks[kind] ? [sb.id] : [];
    env.adapter.__seed(ROAM_DATA, JSON.stringify(data));
  };
  {
    const ctx = await loadRoam(twoTabSidebar(false, { left: true }));
    await ctx.env.settle();
    eq(groupsOf(ctx)[1].isStacked, false, "restart: a panel the reader unstacked is not re-stacked");
    // …until it empties to one tab and fills again
    const sb = groupsOf(ctx)[1];
    sb.removeChild(sb.children[1]);
    await ctx.env.settle();
    ctx.ws.setActiveLeaf(sb.children[0]);
    ctx.ws.getLeaf("split");
    await ctx.env.settle();
    eq(groupsOf(ctx)[1].isStacked, true, "…but once it has emptied to one tab, refilling stacks it again");
    cases += 1;
  }
  {
    const ctx = await loadRoam(twoTabSidebar(true, { ours: true }));
    await ctx.env.settle();
    eq(groupsOf(ctx)[1].isStacked, true, "restart: a stack of the module's is restored stacked");
    ctx.plugin.unload();
    await ctx.env.settle();
    eq(groupsOf(ctx)[1].isStacked, false, "…and is still undone when the mode goes off in the later session");
    cases += 1;
  }
  {
    const ctx = await loadRoam(twoTabSidebar(true, {}));
    await ctx.env.settle();
    const sb = groupsOf(ctx)[1];
    eq(sb.isStacked, true, "a stack found at startup that is not on record is the reader's");
    sb.setStacked(false); // the reader undoes their own stack
    ctx.ws.trigger("layout-change");
    await ctx.env.settle();
    eq(sb.isStacked, false, "…and undoing it is respected too");
    sb.setStacked(true);
    ctx.plugin.unload();
    await ctx.env.settle();
    eq(sb.isStacked, true, "…as is re-making it: unload leaves the reader's stacks alone");
    cases += 1;
  }
  {
    // a fresh switch-on over an existing two-tab second column: stack it
    const ctx = await loadRoam(twoTabSidebar(false, {}));
    await ctx.env.settle();
    eq(groupsOf(ctx)[1].isStacked, true, "switching the mode on stacks a second column that already holds two tabs");
    cases += 1;
  }

  // ---- B7: flat stacks — one pane laid out, stock bookkeeping bypassed ----
  {
    const ctx = await loadRoam();
    const { ws, env, plugin, M } = ctx;
    ws.getLeaf("split");
    ws.getLeaf("split");
    ws.getLeaf("split");
    await env.settle();
    const sb = groupsOf(ctx)[1];
    eq(sb.isStacked, true, "sidebar panel is stacked");
    deepEq(sb.calls, [], "the stock layout methods never ran for a flat stack");
    const hidden = () => sb.children.map((l) => l.containerEl.classList.contains("is-hidden"));
    deepEq(hidden(), [true, true, false], "only the current tab's pane is laid out");

    sb.selectTabIndex(0);
    deepEq(hidden(), [false, true, true], "choosing another bar swaps which pane is open");
    deepEq(sb.calls, [], "…still without the stock scroll bookkeeping");
    ok(plugin.isFlat(sb) && !plugin.isFlat(groupsOf(ctx)[0]), "flat applies to stacked root groups only");
    cases += 1;
  }
  {
    // A tab group that existed before the mode came on has a ResizeObserver
    // bound to the STOCK updateSlidingTabs: it writes its inline offsets and
    // then calls onContainerScroll, which is looked up late (so: wrapped).
    let stockUpdate;
    const ctx = await loadRoam((c) => {
      stockUpdate = c.M.Tabs.prototype.updateSlidingTabs;
    });
    const { ws, env } = ctx;
    ws.getLeaf("split");
    ws.getLeaf("split");
    await env.settle();
    const sb = groupsOf(ctx)[1];
    stockUpdate.call(sb); // what a bound ResizeObserver callback does
    eq(sb.children[0].tabHeaderEl.style.left, "", "stock inline offsets are cleared again by the wrapped scroll hook");
    eq(sb.children[0].containerEl.style.maxWidth, "", "…and the stock max-width");
    deepEq(
      sb.children.map((l) => l.containerEl.classList.contains("is-hidden")),
      [true, false],
      "…and the one-pane rule is re-asserted"
    );

    // a stacked group OUTSIDE the root (a pop-out) keeps the stock layout
    const { M } = ctx;
    const floating = new M.Split(ws, "vertical");
    floating.allowSingleChild = true;
    const loose = M.Tabs.createFrom(ws, new M.Leaf(ws, "popout"));
    floating.insertChild(0, loose);
    loose.setStacked(true);
    ok(loose.calls.indexOf("update") !== -1, "a stack outside the root split uses Obsidian's own layout");

    // unload: the stock layout takes the stack back
    ctx.plugin.unload();
    await env.settle();
    const main = groupsOf(ctx)[0];
    main.setStacked(true);
    ok(main.calls.indexOf("update") !== -1, "after unload stacked groups use the stock layout again");
    cases += 1;
  }

  // ---- B7b: folding — a click on the open page's own bar ------------------
  // Put a group's bars and panes into the document the way Obsidian's
  // stacked layout does, with Obsidian's delegated click handler on it.
  const mount = (ctx, group) => {
    const { ws, env } = ctx;
    group.containerEl.appendChild(group.tabsContainerEl);
    for (const leaf of group.children) {
      leaf.tabHeaderEl.className = "workspace-tab-header";
      if (!leaf.tabHeaderEl.firstChild) {
        const x = env.document.createElement("div");
        x.className = "workspace-tab-header-inner-close-button";
        leaf.tabHeaderEl.appendChild(x);
      }
      group.tabsContainerEl.appendChild(leaf.tabHeaderEl);
      group.tabsContainerEl.appendChild(leaf.containerEl);
    }
    if (!group._mounted) {
      group._mounted = true;
      env.document.body.appendChild(group.containerEl);
      group.containerEl.addEventListener("click", (evt) => {
        const bar = evt.target.closest(".workspace-tab-header");
        const c = group.children.findIndex((l) => l.tabHeaderEl === bar);
        if (c !== -1) {
          group.selectTabIndex(c);
          ws.setActiveLeaf(group.children[c]);
        }
      });
    }
  };
  const press = (env, el) => {
    const evt = new env.window.MouseEvent("click", { bubbles: true, cancelable: true, button: 0 });
    el.dispatchEvent(evt);
    return evt;
  };
  const hiddenOf = (group) => group.children.map((l) => l.containerEl.classList.contains("is-hidden"));
  {
    const ctx = await loadRoam();
    const { ws, env, first, plugin } = ctx;
    ws.getLeaf("split");
    ws.getLeaf("split");
    const third = ws.getLeaf("split");
    await env.settle();
    const sb = groupsOf(ctx)[1];
    mount(ctx, sb);
    deepEq(hiddenOf(sb), [true, true, false], "the newest page is open");
    same(ws.activeLeaf, third, "…and active");

    // fold: click the open page's own bar
    const evt = press(env, third.tabHeaderEl);
    await env.settle();
    deepEq(hiddenOf(sb), [true, true, true], "a click on the open page's bar folds it: no pane is laid out");
    eq(sb.currentTab, 2, "…the tab itself stays the current one");
    same(ws.activeLeaf, first, "…and the activity goes to the main panel's page");
    eq(evt.defaultPrevented, false, "…without the click being prevented");

    // unfold: click it again
    press(env, third.tabHeaderEl);
    await env.settle();
    deepEq(hiddenOf(sb), [true, true, false], "a second click opens it again");
    same(ws.activeLeaf, third, "…and makes it the active page");

    // fold, then choose another bar: that page opens, the fold is forgotten
    press(env, third.tabHeaderEl);
    await env.settle();
    press(env, sb.children[0].tabHeaderEl);
    await env.settle();
    deepEq(hiddenOf(sb), [false, true, true], "choosing another bar opens that page");
    press(env, third.tabHeaderEl);
    await env.settle();
    deepEq(hiddenOf(sb), [true, true, false], "…and going back opens the first one normally (the fold did not linger)");

    // the bar's close button is not a fold
    press(env, third.tabHeaderEl.querySelector(".workspace-tab-header-inner-close-button"));
    await env.settle();
    deepEq(hiddenOf(sb), [true, true, false], "a click on the bar's close button does not fold");

    // a page arriving while folded opens (the current tab changes)
    press(env, third.tabHeaderEl);
    await env.settle();
    deepEq(hiddenOf(sb), [true, true, true], "folded again");
    sb.selectTabIndex(1);
    deepEq(hiddenOf(sb), [true, false, true], "when another tab becomes current, its page shows");

    // a folded page activated some other way (keyboard) is opened
    press(env, sb.children[1].tabHeaderEl);
    await env.settle();
    deepEq(hiddenOf(sb), [true, true, true], "folded once more");
    same(ws.activeLeaf, first, "activity is with the main panel");
    ws.setActiveLeaf(sb.children[1]);
    await env.settle();
    deepEq(hiddenOf(sb), [true, false, true], "activating the folded page without a click opens it");

    // unstacking forgets the fold; unload leaves no hidden mark
    press(env, sb.children[1].tabHeaderEl);
    await env.settle();
    ok(plugin.folded.has(sb), "folded before unstacking");
    sb.setStacked(false);
    ok(!plugin.folded.has(sb), "a group that leaves the flat layout forgets its fold");
    deepEq(hiddenOf(sb), [false, false, false], "…and its panes carry no hidden mark into the ordinary tab layout");
    sb.setStacked(true);
    mount(ctx, sb);
    press(env, sb.children[sb.currentTab].tabHeaderEl);
    await env.settle();
    deepEq(hiddenOf(sb), [true, true, true], "folded, then the mode goes off…");
    plugin.unload();
    await env.settle();
    deepEq(hiddenOf(sb), [false, false, false], "…and no pane keeps a hidden mark");
    press(env, sb.children[0].tabHeaderEl);
    eq(env.registries.domListeners.length, 0, "the bar-click listeners are gone after unload");
    cases += 1;
  }
  {
    // a single flat stack (the reader stacked the main panel): folding works
    // and stays put although there is no other panel to hand activity to
    const ctx = await loadRoam();
    const { ws, env, first } = ctx;
    const main = groupsOf(ctx)[0];
    const second = ws.getLeaf("tab");
    main.setStacked(true);
    ws.setActiveLeaf(first);
    mount(ctx, main);
    await env.settle();
    deepEq(hiddenOf(main), [false, true], "one stack, first page open");
    press(env, first.tabHeaderEl);
    await env.settle();
    deepEq(hiddenOf(main), [true, true], "a lone stack folds too");
    ws.trigger("active-leaf-change", first); // e.g. the file in it finished loading
    deepEq(hiddenOf(main), [true, true], "…and a repeat notice about the same active leaf does not reopen it");
    press(env, second.tabHeaderEl);
    await env.settle();
    deepEq(hiddenOf(main), [true, false], "…until a bar is chosen");
    cases += 1;
  }

  {
    // The click came from elsewhere: a SIDEBAR leaf (file explorer, outline)
    // was the active one, which Obsidian allows, and there is no other open
    // panel to hand activity to. Obsidian's handler activates the clicked
    // page and its queued notice arrives after the fold — it must not reopen
    // it. (The model's setActiveLeaf only takes root leaves, so the sidebar
    // leaf is put in place by hand.)
    const explorer = { name: "explorer", parent: null };
    const fromSidebar = (ws) => {
      ws.activeLeaf = explorer;
      ws.trigger("active-leaf-change", explorer);
    };
    {
      const ctx = await loadRoam();
      const { ws, env, first } = ctx;
      const main = groupsOf(ctx)[0];
      ws.getLeaf("tab");
      main.setStacked(true);
      ws.setActiveLeaf(first);
      mount(ctx, main);
      await env.settle();
      fromSidebar(ws);
      press(env, first.tabHeaderEl);
      deepEq(hiddenOf(main), [true, true], "lone stack, clicked from a sidebar: folded");
      await env.settle();
      deepEq(hiddenOf(main), [true, true], "…and still folded once Obsidian's activation notice has arrived");
      ok(ctx.plugin.folded.has(main), "…the fold is on record");
      // a later, separate activation still opens it
      fromSidebar(ws);
      ws.setActiveLeaf(first);
      await env.settle();
      deepEq(hiddenOf(main), [false, true], "…while a later activation by other means opens it");
    }
    {
      // two panels, the main one already folded: nothing to hand over to
      const ctx = await loadRoam();
      const { ws, env, first } = ctx;
      const main = groupsOf(ctx)[0];
      ws.getLeaf("tab");
      main.setStacked(true);
      ws.setActiveLeaf(first);
      const s1 = ws.getLeaf("split");
      await env.settle();
      const sb = groupsOf(ctx)[1];
      sb.setStacked(true);
      mount(ctx, main);
      mount(ctx, sb);
      ws.setActiveLeaf(first);
      await env.settle();
      press(env, first.tabHeaderEl); // fold the main panel
      await env.settle();
      ok(ctx.plugin.folded.has(main), "main panel folded");
      fromSidebar(ws);
      press(env, s1.tabHeaderEl); // now fold the sidebar panel, from a sidebar
      await env.settle();
      ok(ctx.plugin.folded.has(sb) && ctx.plugin.folded.has(main), "both panels stay folded");
      deepEq(hiddenOf(sb), [true], "…the sidebar panel's page is not reopened by the queued notice");
    }
    cases += 1;
  }

  // ---- B8: dropping a tab into a flat stack goes by height ---------------
  {
    const ctx = await loadRoam();
    const { ws, env } = ctx;
    ws.getLeaf("split");
    ws.getLeaf("split");
    ws.getLeaf("split");
    await env.settle();
    const sb = groupsOf(ctx)[1];
    // bars at y 0–40, 40–80, 80–120; the open pane (tab 2) fills 120–600
    sb.tabsContainerEl.getBoundingClientRect = () => ({ top: 0, bottom: 600, left: 0, right: 300, width: 300, height: 600 });
    sb.children.forEach((leaf, i) => {
      leaf.tabHeaderEl.getBoundingClientRect = () => ({ top: i * 40, bottom: i * 40 + 40, left: 0, right: 300, width: 300, height: 40 });
    });
    env.document.body.appendChild(sb.tabsContainerEl);
    const at = (y) => {
      let got = null;
      const handler = () => {
        got = sb.getTabInsertLocation(150);
      };
      sb.tabsContainerEl.addEventListener("dragover", handler);
      const evt = new env.window.MouseEvent("dragover", { clientX: 150, clientY: y, bubbles: true });
      sb.tabsContainerEl.dispatchEvent(evt);
      sb.tabsContainerEl.removeEventListener("dragover", handler);
      return got;
    };
    eq(at(5).index, 0, "above the first bar's middle → before it");
    eq(at(35).index, 1, "below the first bar's middle → after it");
    eq(at(50).index, 1, "upper half of the second bar → before it");
    eq(at(100).droppedIndex, 2, "the middle of a bar counts as dropping ON that tab");
    eq(at(400).index, 3, "over the open pane of the last tab → at the end");
    ok(at(35).rect.width === 300 && at(35).rect.height === 10, "the marker is a horizontal rule across the stack");
    deepEq(sb.getTabInsertLocation(150), { stock: true, x: 150 }, "with no pointer event to read, the stock answer stands");
    cases += 1;
  }

  // ---- B9: Mod+Shift+Click opens in the sidebar panel --------------------
  {
    const ctx = await loadRoam();
    const { ws, env, M, first } = ctx;
    const K = M.Keymap;

    // no sidebar panel yet: the click creates it, at the ratio
    eq(K.isModEvent(click("click", { ctrlKey: true, shiftKey: true })), "tab", "isModEvent's own answer is unchanged");
    const a = ws.getLeaf("tab");
    await env.settle();
    let g = groupsOf(ctx);
    eq(g.length, 2, "Mod+Shift+Click made the sidebar panel");
    same(a.parent, g[1], "…and the leaf is in it");
    eq(g[1].dimension, 40, "…at the default width");
    same(ws.activeLeaf, first, "focus stays put, as for a new tab without 'Always focus new tabs'");

    // sidebar panel exists: a new tab there
    K.isModEvent(click("click", { metaKey: true, shiftKey: true }));
    const b = ws.getLeaf("tab");
    same(b.parent, g[1], "a second Mod+Shift+Click adds a tab to the sidebar panel");

    // plain Mod+Click is untouched: a tab beside the active leaf
    eq(K.isModEvent(click("click", { ctrlKey: true })), "tab", "Mod+Click still reads as a new tab");
    const c = ws.getLeaf("tab");
    same(c.parent, g[0], "Mod+Click opens beside the active leaf, in the main panel");

    // the arming is single-use
    K.isModEvent(click("click", { ctrlKey: true, shiftKey: true }));
    ws.getLeaf("tab");
    const d = ws.getLeaf("tab");
    same(d.parent, g[0], "one click arms one getLeaf, not the next");

    // things that must NOT arm
    K.isModEvent(click("mousemove", { ctrlKey: true, shiftKey: true }));
    same(ws.getLeaf("tab").parent, g[0], "a pointer move with the keys held does not arm");
    eq(K.isModEvent(click("click", { ctrlKey: true, shiftKey: true, altKey: true })), "window", "Mod+Alt+Shift is still 'window'");
    same(ws.getLeaf("tab").parent, g[0], "…and does not arm");
    K.isModEvent(click("click", { ctrlKey: true, shiftKey: true }));
    same(ws.getLeaf(false), ws.activeLeaf, "an armed click that asks for no new leaf gets the stock answer");
    same(ws.getLeaf("tab").parent, g[0], "…and the arming is spent");

    // key events never arm (Mod+Shift+Enter has its own meanings in Obsidian)
    K.isModEvent(click("keydown", { ctrlKey: true, shiftKey: true }));
    same(ws.getLeaf("tab").parent, g[0], "a key press with the keys held does not arm");

    // a Mod+Shift click that opened nothing (a tag, a folder row) must not
    // steer the NEXT gesture's new tab: a pointer press or a real key cancels
    const doc = env.document;
    K.isModEvent(click("click", { ctrlKey: true, shiftKey: true }));
    doc.body.dispatchEvent(new env.window.MouseEvent("mousedown", { bubbles: true, detail: 1 }));
    same(ws.getLeaf("tab").parent, g[0], "a new mouse press cancels a stale arming");
    // the second press of a double-click is the SAME gesture: the editor's
    // delayed open (100 ms after the first click) must still find the arming
    K.isModEvent(click("click", { ctrlKey: true, shiftKey: true }));
    doc.body.dispatchEvent(new env.window.MouseEvent("mousedown", { bubbles: true, detail: 2 }));
    same(ws.getLeaf("tab").parent, g[1], "…but the second press of a double-click does not");
    K.isModEvent(click("click", { ctrlKey: true, shiftKey: true }));
    doc.body.dispatchEvent(new env.window.KeyboardEvent("keydown", { key: "t", ctrlKey: true, bubbles: true }));
    same(ws.getLeaf("tab").parent, g[0], "so does a real key (Mod+T straight after)");
    // …but the held modifiers themselves, which auto-repeat on some systems,
    // must not: the editor opens a clicked link 100 ms after the click
    K.isModEvent(click("click", { ctrlKey: true, shiftKey: true }));
    doc.body.dispatchEvent(new env.window.KeyboardEvent("keydown", { key: "Shift", shiftKey: true, bubbles: true }));
    doc.body.dispatchEvent(new env.window.KeyboardEvent("keydown", { key: "Control", ctrlKey: true, repeat: true, bubbles: true }));
    doc.body.dispatchEvent(new env.window.KeyboardEvent("keydown", { key: "a", repeat: true, bubbles: true }));
    same(ws.getLeaf("tab").parent, g[1], "held or repeating modifier keys leave the arming in place");
    cases += 1;
  }

  // ---- B10: the file explorer needs no handler of the module's own --------
  {
    // Obsidian's tree asks isModEvent() twice for one click (once to decide
    // it is not a selection, once for the pane) before its single getLeaf().
    const ctx = await loadRoam();
    const { env, ws, M } = ctx;
    const evt = click("click", { metaKey: true, shiftKey: true });
    ok(M.Keymap.isModEvent(evt) === "tab" && M.Keymap.isModEvent(evt) === "tab", "asked twice, same answer");
    const leaf = ws.getLeaf("tab");
    await env.settle();
    const g = groupsOf(ctx);
    eq(g.length, 2, "the explorer's own route opens the sidebar panel");
    same(leaf.parent, g[1], "…with the leaf in it");
    same(ws.getLeaf("tab").parent, ws.activeLeaf.parent, "…and the double asking armed only one getLeaf");

    // The module must not take clicks away from anything that merely looks
    // like an explorer row (Sync's file list, another plugin's tree).
    const file = new env.obsidian.TFile("Notes/Page.md");
    env.app.vault.getAbstractFileByPath = (p) => (p === "Notes/Page.md" ? file : null);
    const row = env.document.createElement("div");
    row.className = "tree-item-self nav-file-title";
    row.setAttribute("data-path", "Notes/Page.md");
    env.document.body.appendChild(row);
    let reached = 0;
    row.addEventListener("click", () => reached++);
    const fired = new env.window.MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ctrlKey: true, shiftKey: true });
    const before = g[1].children.length;
    row.dispatchEvent(fired);
    await env.settle();
    eq(reached, 1, "a Mod+Shift+Click on a look-alike row reaches that row's own handler");
    eq(fired.defaultPrevented, false, "…unprevented");
    eq(groupsOf(ctx)[1].children.length, before, "…and opens nothing by itself");
    deepEq(
      env.registries.domListeners.map((l) => l.type + (l.capture ? ":capture" : "")).sort(),
      ["click", "click:capture", "click:capture", "keydown:capture", "mousedown:capture"],
      "the module's DOM listeners: two arming-cancellers, the two halves of the bar-click reader, and the Omnisearch reader"
    );
    cases += 1;
  }

  // ---- B10a: results in Omnisearch's windows ------------------------------
  {
    // Omnisearch's own handler, as in 1.28.2: ctrlKey alone decides between
    // a new tab and the current one; Keymap.isModEvent is never asked.
    const ctx = await loadRoam();
    const { ws, env, first } = ctx;
    const doc = env.document;
    const modal = doc.createElement("div");
    modal.className = "omnisearch-modal prompt";
    const row = doc.createElement("div");
    row.className = "suggestion-item omnisearch-result";
    const title = doc.createElement("span");
    row.appendChild(title);
    modal.appendChild(row);
    doc.body.appendChild(modal);
    let leaf = null;
    let jumped = null; // where Omnisearch puts the cursor: the active note
    const omnisearch = (e) => {
      leaf = ws.getLeaf(e.ctrlKey ? true : false);
      jumped = ws.activeLeaf;
    };
    row.addEventListener("click", omnisearch);
    const press = (el, mods) => {
      leaf = null;
      el.dispatchEvent(new env.window.MouseEvent("mousedown", Object.assign({ bubbles: true, detail: 1 }, mods)));
      const evt = new env.window.MouseEvent("click", Object.assign({ bubbles: true, cancelable: true, detail: 1 }, mods));
      el.dispatchEvent(evt);
      return evt;
    };

    // Cmd+Shift on a Mac, with no sidebar panel yet
    const evt = press(title, { metaKey: true, shiftKey: true });
    await env.settle();
    let g = groupsOf(ctx);
    eq(g.length, 2, "Cmd+Shift+Click on an Omnisearch result made the sidebar panel");
    same(leaf.parent, g[1], "…and the result opens in it");
    ok(!env.app.vault.getConfig("focusNewTab"), "('Always focus new tabs' is off here)");
    same(jumped, leaf, "…and the jump to the match lands in the new card, not in the note being read");
    eq(evt.defaultPrevented, false, "…and the click is not taken from Omnisearch");
    const a = leaf;
    press(row, { ctrlKey: true, shiftKey: true });
    ok(leaf !== a && leaf.parent === g[1], "Ctrl+Shift+Click (Windows, Linux) adds a tab there");
    same(jumped, leaf, "…and the jump lands in it too");
    ws.setActiveLeaf(first, { focus: true });
    same(ws.getLeaf("tab").parent, g[0], "…and the arming is spent");

    // every other click keeps Omnisearch's own meaning
    press(row, {});
    same(leaf, ws.activeLeaf, "a plain click still uses the current tab");
    press(row, { metaKey: true });
    same(leaf, ws.activeLeaf, "so does Cmd+Click");
    press(row, { shiftKey: true });
    same(leaf, ws.activeLeaf, "and Shift+Click");
    press(row, { ctrlKey: true });
    same(leaf.parent, g[0], "Ctrl+Click still opens a new tab in the main panel");
    const other = press(row, { metaKey: true, shiftKey: true, altKey: true });
    eq(other.ctrlKey, false, "with Alt held as well, the click is left alone");

    // the same class outside Omnisearch's window is not ours
    const stray = doc.createElement("div");
    stray.className = "omnisearch-result";
    doc.body.appendChild(stray);
    eq(press(stray, { metaKey: true, shiftKey: true }).ctrlKey, false, "a look-alike outside the window is left alone");
    same(ws.getLeaf("tab").parent, g[0], "…and arms nothing");

    // a click that opens nothing cannot steer the next one
    const dead = doc.createElement("div");
    dead.className = "omnisearch-result";
    modal.appendChild(dead);
    press(dead, { metaKey: true, shiftKey: true });
    press(row, { ctrlKey: true });
    same(leaf.parent, g[0], "a result that opened nothing does not arm the next click");
    press(dead, { metaKey: true, shiftKey: true });
    doc.body.dispatchEvent(new env.window.MouseEvent("mousedown", { bubbles: true, detail: 1 }));
    ctx.M.Keymap.isModEvent(click("click", { metaKey: true, shiftKey: true }));
    same(ws.getLeaf("tab").parent, g[1], "an ordinary Mod+Shift+Click after it opens its card");
    same(ws.activeLeaf, first, "…and still leaves the focus where the setting says");

    // a pop-out window opened later has a document of its own
    const other2 = doc.implementation.createHTMLDocument("pop-out");
    env.app.workspace.trigger("window-open", {}, { document: other2 });
    const farModal = other2.createElement("div");
    farModal.className = "omnisearch-modal";
    const farRow = other2.createElement("div");
    farRow.className = "omnisearch-result";
    farRow.addEventListener("click", omnisearch);
    farModal.appendChild(farRow);
    other2.body.appendChild(farModal);
    const cards = g[1].children.length;
    press(farRow, { metaKey: true, shiftKey: true });
    same(leaf.parent, g[1], "in a pop-out window, the result opens in the sidebar panel as well");
    eq(g[1].children.length, cards + 1, "…as one card");

    // gone with the module
    ctx.plugin.unload();
    eq(press(row, { metaKey: true, shiftKey: true }).ctrlKey, false, "after unload, Omnisearch sees the click as it was");
    eq(press(farRow, { metaKey: true, shiftKey: true }).ctrlKey, false, "…in the pop-out window too");
    cases += 1;
  }

  // ---- B10b: an empty main group cannot cost a tab during a fold ---------
  {
    let leaves;
    const ctx = await loadRoam((c) => {
      // root: [ Tabs(no children) | split(h){ B / C } ] — not reachable in
      // Obsidian 1.15.1 as far as known; the fold must be safe regardless.
      const { M, ws, first } = c;
      const empty = new M.Tabs(ws);
      const B1 = new M.Leaf(ws, "B1");
      const C1 = new M.Leaf(ws, "C1");
      const rows = new M.Split(ws, "horizontal");
      rows.insertChild(0, M.Tabs.createFrom(ws, B1));
      rows.insertChild(1, M.Tabs.createFrom(ws, C1));
      ws.rootSplit.insertChild(1, rows);
      const main = first.parent;
      ws.rootSplit.children.splice(ws.rootSplit.children.indexOf(main), 1, empty);
      main.parent = null;
      empty.parent = ws.rootSplit;
      ws.activeLeaf = B1;
      leaves = { B1, C1 };
    });
    await ctx.env.settle();
    for (const name of Object.keys(leaves)) {
      same(leaves[name].getRoot(), ctx.ws.rootSplit, name + " is still attached after folding around an empty group");
    }
    ok(groupsOf(ctx).length <= 2, "…and the root is down to two panels");
    cases += 1;
  }

  // ---- B10c: a "Split down" made before the mode was on ------------------
  // main sits INSIDE a row split beside a group of two tabs; no group is a
  // direct column of the root. The fold must build a root-level column (a
  // split made beside the nested main would never conform) and then rest.
  const quiet = async (ctx) => {
    let n = 0;
    const ref = ctx.ws.on("layout-change", () => n++);
    await ctx.env.settle();
    const first = n;
    await ctx.env.settle();
    ref.off();
    return { first, later: n - first };
  };
  {
    let b1;
    const ctx = await loadRoam((c) => {
      const { M, ws } = c;
      const main = ws.rootSplit.children[0];
      b1 = new M.Leaf(ws, "b1");
      const lower = M.Tabs.createFrom(ws, b1);
      lower.insertChild(1, new M.Leaf(ws, "b2"));
      const rows = new M.Split(ws, "horizontal");
      ws.rootSplit.replaceChild(0, rows);
      rows.insertChild(0, main);
      rows.insertChild(1, lower);
      ws.setActiveLeaf(b1); // the active leaf is among the moved ones
    });
    await ctx.env.settle();
    deepEq(shape(ctx), ["tabs:1", "tabs:2"], "main above a two-tab group folds to main | sidebar");
    ok(ctx.plugin.conforming(), "…and the root conforms");
    const g = groupsOf(ctx);
    deepEq(g[1].children.map((l) => l.name), ["b1", "b2"], "…order kept");
    eq(g[0].dimension, 60, "…at the default ratio");
    same(ctx.ws.activeLeaf, b1, "…with the active leaf still active");
    eq((await quiet(ctx)).later, 0, "…and the layout comes to rest (no layout-change loop)");
    cases += 1;
  }
  {
    const ctx = await loadRoam((c) => {
      // root: [ h{ main / v{ g2(2 tabs) | g3(1 tab) } } ]
      const { M, ws } = c;
      const main = ws.rootSplit.children[0];
      const g2 = M.Tabs.createFrom(ws, new M.Leaf(ws, "x1"));
      g2.insertChild(1, new M.Leaf(ws, "x2"));
      const g3 = M.Tabs.createFrom(ws, new M.Leaf(ws, "y1"));
      const cols = new M.Split(ws, "vertical");
      cols.insertChild(0, g2);
      cols.insertChild(1, g3);
      const rows = new M.Split(ws, "horizontal");
      ws.rootSplit.replaceChild(0, rows);
      rows.insertChild(0, main);
      rows.insertChild(1, cols);
    });
    await ctx.env.settle();
    deepEq(shape(ctx), ["tabs:1", "tabs:3"], "a doubly nested layout folds too");
    deepEq(groupsOf(ctx)[1].children.map((l) => l.name), ["x1", "x2", "y1"], "…in reading order");
    eq((await quiet(ctx)).later, 0, "…and rests");
    cases += 1;
  }
  {
    const logged = await hushed(async () => {
    {
      // If a column cannot be made at all, the fold gives up on that layout:
      // nothing is detached, and its own layout-change does not retry forever.
      let leaves;
      const ctx = await loadRoam((c) => {
        const { M, ws } = c;
        const main = ws.rootSplit.children[0];
        const b1 = new M.Leaf(ws, "b1");
        const b2 = new M.Leaf(ws, "b2");
        const lower = M.Tabs.createFrom(ws, b1);
        lower.insertChild(1, b2);
        const rows = new M.Split(ws, "horizontal");
        ws.rootSplit.replaceChild(0, rows);
        rows.insertChild(0, main);
        rows.insertChild(1, lower);
        leaves = [b1, b2];
        M.Tabs.refuseNew = true;
      });
      await ctx.env.settle();
      deepEq(shape(ctx), ["split:horizontal"], "a fold that cannot build a column leaves the layout as it was");
      for (const leaf of leaves) same(leaf.getRoot(), ctx.ws.rootSplit, leaf.name + " is still attached");
      eq((await quiet(ctx)).later, 0, "…and does not retry in a loop");
      ctx.M.Tabs.refuseNew = false;
      cases += 1;
    }
    });
    ok(logged.some((m) => m.indexOf("could not make the sidebar panel") !== -1), "the failure is reported in the console");
  }
  // ---- B10d: stack bookkeeping at the edges ------------------------------
  {
    // a module-made stack whose panel BECOMES the main panel is undone
    const ctx = await loadRoam();
    const { ws, env, first } = ctx;
    ws.getLeaf("split");
    ws.getLeaf("split");
    await env.settle();
    const sb = groupsOf(ctx)[1];
    eq(sb.isStacked, true, "sidebar panel auto-stacked");
    first.parent.removeChild(first); // the main panel is closed
    ws.setActiveLeaf(sb.children[0]);
    await env.settle();
    same(groupsOf(ctx)[0], sb, "the old sidebar panel is now the main panel");
    eq(sb.isStacked, false, "…and is no longer stacked for the reader");
    deepEq(JSON.parse(env.adapter.__text(ROAM_DATA)).stacks.ours, [], "…nor on record as the module's");
    cases += 1;
  }
  {
    // a malformed "stacks" on disk (an array) must not stop the memory
    const ctx = await loadRoam((c, env) => {
      env.adapter.__seed(ROAM_DATA, JSON.stringify({ sidebarWidth: 40, stacks: [] }));
    });
    ctx.ws.getLeaf("split");
    ctx.ws.getLeaf("split");
    await ctx.env.settle();
    const sb = groupsOf(ctx)[1];
    deepEq(JSON.parse(ctx.env.adapter.__text(ROAM_DATA)).stacks, { ours: [sb.id], left: [] }, "an array is replaced and the marks persist");
    cases += 1;
  }

  // ---- B11: one command for both sidebars --------------------------------
  {
    const ctx = await loadRoam();
    const { ws, env } = ctx;
    const run = () => env.registries.commands.get(COMMAND).cmd.callback();
    eq(env.registries.commands.get(COMMAND).cmd.name, "Toggle left and right sidebars", "command name");
    run();
    ok(ws.leftSplit.collapsed && ws.rightSplit.collapsed, "both open → both hidden");
    run();
    ok(!ws.leftSplit.collapsed && !ws.rightSplit.collapsed, "…and both brought back");

    ws.rightSplit.collapsed = true; // only the left one is open
    run();
    ok(ws.leftSplit.collapsed && ws.rightSplit.collapsed, "one open → it is hidden");
    run();
    ok(!ws.leftSplit.collapsed, "only the one it hid comes back");
    ok(ws.rightSplit.collapsed, "…the one that was already closed stays closed");

    ws.leftSplit.collapsed = true; // both closed by other means
    ctx.plugin.hiddenSides = null;
    run();
    ok(!ws.leftSplit.collapsed && !ws.rightSplit.collapsed, "both closed, nothing remembered → both open");
    cases += 1;
  }

  // ---- B11b: hiding the sidebar panel — a button and a command ------------
  const toggleOf = (ctx) => groupsOf(ctx)[0].tabHeaderContainerEl.querySelector(".tufte-roam-panel-toggle");
  const panelHidden = (g) => g.containerEl.classList.contains(HIDDEN_CLASS);
  const storedPanel = (env) => JSON.parse(env.adapter.__text(ROAM_DATA)).hiddenPanel;
  {
    const ctx = await loadRoam();
    const { ws, env, first } = ctx;
    const run = () => env.registries.commands.get(PANEL_COMMAND).cmd.callback();
    ok(env.registries.commands.has(PANEL_COMMAND), "the panel command is registered");
    eq(env.registries.commands.get(PANEL_COMMAND).cmd.name, "Toggle sidebar panel", "…under its name");
    let btn = toggleOf(ctx);
    ok(btn, "the button is in the main panel's tab strip, even before there is a sidebar panel");
    eq(btn.getAttribute("aria-label"), "Toggle sidebar panel", "…with its tooltip");
    eq(btn.getAttribute("data-icon"), "lucide-panel-right-open", "…offering to open");

    // no sidebar panel yet: the button opens one, with an empty tab
    btn.click();
    await env.settle();
    let g = groupsOf(ctx);
    eq(g.length, 2, "with no sidebar panel, the button opens one");
    eq(g[1].children.length, 1, "…holding one new tab");
    same(ws.activeLeaf, g[1].children[0], "…which is active");
    eq(g[0].dimension, 60, "…at the default ratio");
    eq(toggleOf(ctx).getAttribute("data-icon"), "lucide-panel-right-close", "the button now offers to close");
    eq(env.document.querySelectorAll(".tufte-roam-panel-toggle").length + (toggleOf(ctx).isConnected ? 0 : 1), 1, "one button only");

    // Obsidian keeps its right-sidebar toggle in the LAST top group's strip
    ws.rightSplit.collapsed = true;
    ws.updateFrameless();
    same(ws.rightSidebarToggleButtonEl.parentElement, g[1].tabHeaderContainerEl, "stock: the right toggle sits in the sidebar panel's strip");
    const moves = ws.toggleMoves;
    const resizes = ws.resizes;

    // hide — the active page is in the panel being hidden
    run();
    await env.settle();
    ok(panelHidden(g[1]) && !panelHidden(g[0]), "the command hides the sidebar panel (and only it)");
    eq(g[1].children.length, 1, "…with its tab kept");
    same(ws.activeLeaf, first, "…and activity handed to the main panel");
    eq(storedPanel(env), g[1].id, "…and the choice on record");
    ok(ws.resizes > resizes, "…and the views asked to re-measure");
    same(ws.rightSidebarToggleButtonEl.parentElement, g[0].tabHeaderContainerEl, "Obsidian's right-sidebar toggle moves to the main panel's strip");
    same(toggleOf(ctx).nextSibling, ws.rightSidebarToggleButtonEl, "…with the module's button just inside it");
    ok(g[0].containerEl.classList.contains("mod-top-right-space"), "…and the corner spacing class with it");
    eq(toggleOf(ctx).getAttribute("data-icon"), "lucide-panel-right-open", "the button offers to open again");
    ws.updateFrameless();
    ws.updateFrameless();
    same(ws.rightSidebarToggleButtonEl.parentElement, g[0].tabHeaderContainerEl, "it stays there across Obsidian's own corner passes");
    eq(ws.toggleMoves, moves, "…which never have to move it themselves (no animation, no ghost button)");

    // show again, with the button
    toggleOf(ctx).click();
    await env.settle();
    ok(!panelHidden(g[1]), "the button shows the panel again");
    same(ws.rightSidebarToggleButtonEl.parentElement, g[1].tabHeaderContainerEl, "…Obsidian's toggle is back in the sidebar panel's strip");
    ok(!g[0].containerEl.classList.contains("mod-top-right-space"), "…and the main panel no longer claims the corner");
    eq(storedPanel(env), null, "…and nothing is on record");
    same(ws.activeLeaf, first, "showing it does not move the activity");
    cases += 1;
  }
  {
    // Obsidian's real sidebar is expanded and collapsed again while the
    // panel is hidden. Each time Obsidian moves its button it leaves a clone
    // behind for the animation; the module must take the real button only.
    const ctx = await loadRoam();
    const { ws, env, plugin } = ctx;
    ws.getLeaf("split");
    ws.rightSplit.collapsed = true;
    ws.leftSplit.collapsed = true;
    await env.settle();
    const g = groupsOf(ctx);
    const strips = () => [g[0].tabHeaderContainerEl, g[1].tabHeaderContainerEl, ws.rightDock.tabHeaderContainerEl, ws.leftDock.tabHeaderContainerEl];
    const count = (sel) => strips().reduce((n, el) => n + el.querySelectorAll(sel).length, 0);
    const inMain = (sel) => g[0].tabHeaderContainerEl.querySelectorAll(sel).length;
    env.registries.commands.get(PANEL_COMMAND).cmd.callback();
    await env.settle();
    eq(inMain(".sidebar-toggle-button.mod-right"), 1, "hidden: one right toggle in the main strip");
    same(g[0].tabHeaderContainerEl.firstElementChild, ws.leftSidebarToggleButtonEl, "…and the left toggle is where Obsidian prepends it, untouched");

    ws.rightSplit.collapsed = false; // the reader opens the real right sidebar
    ws.updateFrameless();
    same(ws.rightSidebarToggleButtonEl.parentElement, ws.rightDock.tabHeaderContainerEl, "expanded: the real button is in the right sidebar's strip");
    ok(ws.clones.length >= 1, "…and Obsidian left a clone behind for the animation");
    ok(!plugin.corner || plugin.corner.moved.indexOf(ws.clones[ws.clones.length - 1]) === -1, "…which the module did not adopt");
    await env.settle();
    eq(count(".sidebar-toggle-button.mod-right"), 1, "…and once the animation is over there is one right toggle, the real one");
    eq(inMain(".sidebar-toggle-button.mod-right"), 0, "…none of them in the main strip");

    ws.rightSplit.collapsed = true; // …and closes it again
    ws.updateFrameless();
    await env.settle();
    same(ws.rightSidebarToggleButtonEl.parentElement, g[0].tabHeaderContainerEl, "collapsed again: the real button is back in the main strip");
    eq(count(".sidebar-toggle-button.mod-right"), 1, "…and it is the only one (no ghost)");
    ws.updateFrameless();
    ws.updateFrameless();
    await env.settle();
    eq(count(".sidebar-toggle-button.mod-right"), 1, "…still the only one after further passes");
    same(toggleOf(ctx).nextSibling, ws.rightSidebarToggleButtonEl, "…with the module's button just inside it");

    plugin.unload();
    await env.settle();
    eq(count(".sidebar-toggle-button.mod-right"), 1, "after unload there is one right toggle…");
    same(ws.rightSidebarToggleButtonEl.parentElement, g[1].tabHeaderContainerEl, "…in the last group's strip, where Obsidian keeps it");
    eq(count(".sidebar-toggle-button.mod-left"), 1, "…and one left toggle");
    cases += 1;
  }
  {
    // a third group that appears while the panel is hidden is folded into
    // it — and must not vanish there
    const ctx = await loadRoam();
    const { ws, env, first, M } = ctx;
    ws.getLeaf("split");
    ws.setActiveLeaf(first);
    await env.settle();
    const sb = groupsOf(ctx)[1];
    env.registries.commands.get(PANEL_COMMAND).cmd.callback();
    ok(panelHidden(sb), "hidden");
    const extra = new M.Leaf(ws, "extra");
    ws.rootSplit.insertChild(2, M.Tabs.createFrom(ws, extra)); // e.g. a layout restored by another plugin
    await env.settle();
    eq(groupsOf(ctx).length, 2, "the third group is folded away");
    same(extra.parent, sb, "…its tab is in the sidebar panel");
    ok(!panelHidden(sb), "…which shows itself rather than swallow it");
    cases += 1;
  }
  {
    // hiding hands activity to the main panel — whose page the reader had
    // folded: that fold ends, so the active page is one that can be seen
    const ctx = await loadRoam();
    const { ws, env, first, plugin } = ctx;
    const main = groupsOf(ctx)[0];
    ws.getLeaf("tab");
    main.setStacked(true);
    ws.setActiveLeaf(first);
    const inPanel = ws.getLeaf("split");
    await env.settle();
    mount(ctx, main);
    ws.setActiveLeaf(first);
    await env.settle();
    press(env, first.tabHeaderEl); // fold the main panel's page
    await env.settle();
    ok(plugin.folded.has(main), "the main panel's page is folded");
    ws.setActiveLeaf(inPanel);
    await env.settle();
    env.registries.commands.get(PANEL_COMMAND).cmd.callback();
    await env.settle();
    same(ws.activeLeaf, first, "activity goes to the main panel's page");
    ok(!plugin.folded.has(main), "…which is unfolded");
    eq(first.containerEl.classList.contains("is-hidden"), false, "…and laid out");
    cases += 1;
  }
  {
    // what brings a hidden panel back by itself
    const ctx = await loadRoam();
    const { ws, env, first, M } = ctx;
    const run = () => env.registries.commands.get(PANEL_COMMAND).cmd.callback();
    ws.getLeaf("split");
    ws.setActiveLeaf(first);
    await env.settle();
    const sb = groupsOf(ctx)[1];

    run();
    ok(panelHidden(sb), "hidden");
    M.Keymap.isModEvent(click("click", { ctrlKey: true, shiftKey: true }));
    same(ws.getLeaf("tab").parent, sb, "a Mod+Shift+Click opens in the sidebar panel…");
    ok(!panelHidden(sb), "…and shows it");

    run();
    ok(panelHidden(sb), "hidden again");
    ws.getLeaf("split");
    ok(!panelHidden(sb), "a split that lands there shows it");

    ws.setActiveLeaf(first);
    await env.settle();
    run();
    await env.settle();
    ok(panelHidden(sb), "hidden a third time");
    ws.setActiveLeaf(sb.children[0]); // e.g. a keyboard move to the other panel
    await env.settle();
    ok(!panelHidden(sb), "activating one of its pages shows it");

    // a fold must not hand activity to a panel that is hidden
    ws.setActiveLeaf(first);
    await env.settle();
    run();
    ok(panelHidden(sb), "hidden a fourth time");
    cases += 1;
  }
  {
    // a later session: a panel hidden before is hidden again
    let sbId;
    const ctx = await loadRoam((c, env) => {
      const { M, ws } = c;
      const leaf = new M.Leaf(ws, "s1");
      const sb = M.Tabs.createFrom(ws, leaf);
      ws.rootSplit.insertChild(1, sb);
      ws.setActiveLeaf(leaf); // the saved layout had the active page in it
      sbId = sb.id;
      env.adapter.__seed(ROAM_DATA, JSON.stringify({ hiddenPanel: sb.id }));
    });
    await ctx.env.settle();
    const g = groupsOf(ctx);
    eq(g[1].id, sbId, "same panel");
    ok(panelHidden(g[1]), "restart: the panel hidden before is hidden again");
    same(ctx.ws.activeLeaf, ctx.first, "…and the activity is with the main panel");

    // the main panel closes: the hidden panel is all there is, so it shows
    ctx.first.parent.removeChild(ctx.first);
    await ctx.env.settle();
    const only = groupsOf(ctx);
    eq(only.length, 1, "one panel left");
    ok(!panelHidden(only[0]), "a hidden panel that becomes the main panel shows itself");
    eq(storedPanel(ctx.env), null, "…and the record is cleared");
    ok(toggleOf(ctx), "…and the button has moved to its strip");
    cases += 1;
  }
  {
    // a record of a panel that no longer exists is dropped, not applied
    const ctx = await loadRoam((c, env) => {
      const { M, ws } = c;
      ws.rootSplit.insertChild(1, M.Tabs.createFrom(ws, new M.Leaf(ws, "s1")));
      env.adapter.__seed(ROAM_DATA, JSON.stringify({ hiddenPanel: "gone" }));
    });
    await ctx.env.settle();
    ok(!panelHidden(groupsOf(ctx)[1]), "a stale record hides nothing");
    eq(storedPanel(ctx.env), null, "…and is cleared");
    cases += 1;
  }
  {
    // unload: the panel shows, the button goes, the corner is Obsidian's again
    const ctx = await loadRoam();
    const { ws, env, plugin } = ctx;
    ws.getLeaf("split");
    ws.rightSplit.collapsed = true;
    await env.settle();
    const g = groupsOf(ctx);
    env.registries.commands.get(PANEL_COMMAND).cmd.callback();
    await env.settle();
    ok(panelHidden(g[1]), "hidden before unload");
    plugin.unload();
    await env.settle();
    ok(!panelHidden(g[1]), "unload shows the panel");
    eq(g[0].tabHeaderContainerEl.querySelectorAll(".tufte-roam-panel-toggle").length, 0, "…removes the button");
    same(ws.rightSidebarToggleButtonEl.parentElement, g[1].tabHeaderContainerEl, "…and Obsidian's toggle is back in the last group's strip");
    ok(!g[0].containerEl.classList.contains("mod-top-right-space"), "…with the corner class where Obsidian puts it");
    eq(storedPanel(env), g[1].id, "that it was hidden stays on record for the next load");
    cases += 1;
  }
  {
    // without updateFrameless to wrap, hiding still works
    const ctx = await loadRoam((c) => {
      delete Object.getPrototypeOf(c.ws).updateFrameless;
    });
    const { ws, env, plugin } = ctx;
    eq(plugin.cornerHook, false, "no corner hook without updateFrameless");
    ws.getLeaf("split");
    await env.settle();
    env.registries.commands.get(PANEL_COMMAND).cmd.callback();
    await env.settle();
    ok(panelHidden(groupsOf(ctx)[1]), "…but the panel still hides");
    toggleOf(ctx).click();
    ok(!panelHidden(groupsOf(ctx)[1]), "…and shows");
    cases += 1;
  }

  // ---- B12: the settings section ------------------------------------------
  {
    const ctx = await loadRoam();
    const { env, plugin } = ctx;
    eq(env.registries.settingTabs.length, 1, "one settings tab");
    const tab = env.registries.settingTabs[0];
    tab.containerEl = env.document.createElement("div");
    tab.display();
    const intro = tab.containerEl.querySelector(":scope > p.setting-item-description");
    ok(intro && intro.textContent.indexOf("at most two panels") !== -1, "an explanatory paragraph leads the section");
    const rows = Array.from(tab.containerEl.querySelectorAll(":scope > .setting-item"));
    deepEq(
      rows.map((el) => el.querySelector(".setting-item-name").textContent),
      ["Sidebar panel width", "Hotkey for hiding both sidebars"],
      "two settings, in order"
    );
    const settings = rows.map((el) => env.registries.settings.find((s) => s.settingEl === el));
    eq(settings[0].components[0].kind, "slider", "the width is a slider");
    eq(settings[0].components[0].getValue(), 40, "…defaulting to 40");
    await settings[0].components[0].fireChange(35);
    await env.settle();
    eq(plugin.settings.sidebarWidth, 35, "moving it updates the setting");
    eq(JSON.parse(env.adapter.__text(ROAM_DATA)).sidebarWidth, 35, "…and persists it");
    eq(settings[1].components[0].kind, "button", "the hotkey row is a button");
    // the harness has no settings window: the button must be a quiet no-op
    settings[1].components[0].clickCb();
    cases += 1;
  }

  // ---- B13: strings are localized through the generated table ------------
  {
    const ctx = await loadRoam(null, {
      seed(env) {
        Object.defineProperty(env.window, "localStorage", {
          configurable: true,
          value: { getItem: (k) => (k === "language" ? "zh" : null) }
        });
      }
    });
    eq(ctx.env.registries.commands.get(COMMAND).cmd.name, "切换左右侧边栏", "the command name is Chinese under zh");
    cases += 1;
  }

  // ---- C1: a missing internal switches off one behaviour, not the module --
  {
    const logged = await hushed(async () => {
    {
      const ctx = await loadRoam((c) => {
        delete c.M.Keymap.isModEvent;
      });
      deepEq(ctx.plugin.features, { cap: true, click: false, stack: true }, "no isModEvent → only the click route is off");
      ctx.ws.getLeaf("split");
      ctx.ws.getLeaf("split");
      await ctx.env.settle();
      deepEq(shape(ctx), ["tabs:1", "tabs:2"], "…and the two-panel cap still holds");
      deepEq(
        ctx.env.registries.domListeners.map((l) => l.type + (l.capture ? ":capture" : "")).sort(),
        ["click", "click:capture"],
        "the arming-cancellers are not registered for a route that is off (only the bar-click reader remains)"
      );
      cases += 1;
    }
    });
    ok(logged.some((m) => m.indexOf("Cmd/Ctrl + Shift + Click is unavailable") !== -1), "the missing piece is named in the console");
  }
  {
    const logged = await hushed(async () => {
    {
      let stockBefore;
      const ctx = await loadRoam((c) => {
        delete c.M.Tabs.prototype.onContainerScroll;
        stockBefore = originals(c);
      });
      deepEq(ctx.plugin.features, { cap: true, click: true, stack: false }, "an incomplete stack API → flat stacks off");
      ok(!ctx.env.document.body.classList.contains(MODE_CLASS), "…so the flat-stack CSS is never armed");
      const stockNow = originals(ctx);
      for (const name of ["updateSlidingTabs", "scrollIntoView", "getTabInsertLocation"]) {
        ok(stockNow[name] === stockBefore[name], "…and " + name + " is not left half-wrapped");
      }
      ctx.ws.getLeaf("split");
      ctx.ws.getLeaf("split");
      await ctx.env.settle();
      eq(groupsOf(ctx)[1].isStacked, false, "…nor is the sidebar panel auto-stacked into the stock sideways layout");
      cases += 1;
    }
    });
    ok(logged.some((m) => m.indexOf("flat stacked tabs is unavailable") !== -1), "the missing piece is named in the console");
  }
  {
    let before;
    const ctx = await loadRoam(
      (c) => {
        before = originals(c);
      },
      { phone: true }
    );
    deepEq(ctx.plugin.features, { cap: false, click: false, stack: false }, "on a phone no panel behaviour is installed");
    const now = originals(ctx);
    for (const name of Object.keys(before)) ok(now[name] === before[name], "phone: " + name + " is never wrapped");
    ok(ctx.env.registries.commands.has(COMMAND), "…but the sidebars command is still offered");
    cases += 1;
  }

  // ---- C2: a wrapper someone adds after ours survives our unload ---------
  {
    const ctx = await loadRoam();
    const { ws, env, plugin } = ctx;
    const proto = Object.getPrototypeOf(ws);
    const ours = proto.splitLeaf;
    let theirs = 0;
    proto.splitLeaf = function () {
      theirs++;
      return ours.apply(this, arguments);
    };
    const outer = proto.splitLeaf;
    plugin.unload();
    await env.settle();
    same(proto.splitLeaf, outer, "a later wrapper is left in place when we unload");
    ws.getLeaf("split");
    ws.getLeaf("split");
    ws.getLeaf("split");
    await env.settle();
    eq(theirs, 3, "…its chain still runs");
    eq(groupsOf(ctx).length, 4, "…and ours underneath is now a plain pass-through (no cap)");
    cases += 1;
  }

  return cases + " cases";
};

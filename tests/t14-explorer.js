"use strict";

// Explorer Pins and Icons (tufte-explorer) — the Suite-era sixth module, on
// by default. Like t13 it has no standalone history to be equivalent to;
// what is pinned here is its own contract:
//
//   A. in the Suite it is ON by default, loads last, and joins the settings;
//   B. loaded against a model of the file explorer view (the one internal it
//      wraps, getSortedFolderItems, with the shape it has in app.js 1.15.1:
//      sort() → each folder item's sort() and the root, all through
//      getSortedFolderItems; requestSort() a 20 ms debounce; fileItems keyed
//      by path; a virtualised tree that caches row heights), it partitions
//      each folder's rows stably (pinned first), marks the rows, draws icons
//      safely, follows renames and deletions, offers its menu items only in
//      the explorer, imports from File Explorer++ and Iconize, and leaves no
//      trace on unload;
//   C. hostile data.json shapes, hostile icon values and a throwing internal
//      are absorbed without damage.

const { loadSuite, loadOriginal, load, assert } = require("./harness");
const { ok, eq, deepEq } = assert;
const same = (a, b, msg) => ok(a === b, msg);

const SUITE_DATA = ".obsidian/plugins/tufte-suite/data.json";
const DATA = ".obsidian/plugins/tufte-explorer/data.json";
const FEP_DATA = ".obsidian/plugins/file-explorer-plus/data.json";
const ICONIZE_DATA = ".obsidian/plugins/obsidian-icon-folder/data.json";
const SOURCE = "file-explorer-context-menu";
const PIN = "tufte-explorer-pinned";
const LAST = "tufte-explorer-pin-last";
const ICON = "tufte-explorer-icon";
const SVGNS = "http://www.w3.org/2000/svg";

// Enough ids for two render chunks (the picker renders 200 at a time).
const ICON_IDS = [
  "lucide-home",
  "lucide-pin",
  "lucide-folder",
  "lucide-file-text",
  "lucide-sheets-in-box",
  "lucide-alarm-clock-check",
  "lucide-table-2",
  "lucide-house-plus"
].concat(Array.from({ length: 300 }, (_, i) => "lucide-gen-" + String(i).padStart(3, "0")));

// ── a model of the vault and the file explorer view ──────────────────────

function makeWorld(env, opts) {
  const o = opts || {};
  const doc = env.document;
  const { TFile, TFolder } = env.obsidian;
  const byPath = new Map();
  const handlers = { rename: [], delete: [] };

  class Folder extends TFolder {
    constructor(path, parent) {
      super(path);
      this.parent = parent || null;
      this.name = path === "/" ? "" : path.slice(path.lastIndexOf("/") + 1);
    }
    isRoot() {
      return this.path === "/";
    }
  }
  class File extends TFile {
    constructor(path, parent) {
      super(path);
      this.parent = parent;
    }
  }

  const root = new Folder("/", null);
  byPath.set("/", root);

  function add(path) {
    const folder = path.endsWith("/");
    const p = folder ? path.slice(0, -1) : path;
    const cut = p.lastIndexOf("/");
    const parent = cut === -1 ? root : byPath.get(p.slice(0, cut));
    const f = folder ? new Folder(p, parent) : new File(p, parent);
    parent.children.push(f);
    byPath.set(p, f);
    return f;
  }

  // Infinity scroll: records every call the module makes.
  class InfinityScroll {
    constructor() {
      this.calls = [];
    }
    invalidate(item) {
      this.calls.push("invalidate:" + item.file.path);
    }
    invalidateAll() {
      this.calls.push("invalidateAll");
    }
    compute() {
      this.calls.push("compute");
    }
  }

  // Obsidian's comparator for "alphabetical": folders first, then by name.
  function cmp(a, b) {
    const fa = a instanceof TFolder;
    const fb = b instanceof TFolder;
    if (fa !== fb) return fa ? -1 : 1;
    return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
  }

  class FileExplorerView {
    constructor() {
      this.fileItems = {};
      this.containerEl = doc.createElement("div");
      this.containerEl.className = "nav-files-container";
      doc.body.appendChild(this.containerEl);
      this.tree = { infinityScroll: new InfinityScroll() };
      this.rootOrder = [];
      this.sorts = 0;
      this.pendingSort = null;
      for (const f of byPath.values()) if (f !== root) this.makeItem(f);
    }
    getViewType() {
      return "file-explorer";
    }
    makeItem(file) {
      const isFolder = file instanceof TFolder;
      const el = doc.createElement("div");
      el.className = "tree-item " + (isFolder ? "nav-folder" : "nav-file");
      const selfEl = el.appendChild(doc.createElement("div"));
      selfEl.className = "tree-item-self";
      const innerEl = selfEl.appendChild(doc.createElement("div"));
      innerEl.className = "tree-item-inner";
      innerEl.textContent = file.name;
      const view = this;
      const item = {
        el,
        selfEl,
        innerEl,
        file,
        parent: null,
        info: { computed: true, height: 28.9 },
        vChildren: []
      };
      if (isFolder) {
        item.childrenEl = el.appendChild(doc.createElement("div"));
        item.childrenEl.className = "tree-item-children";
        item.sort = function () {
          this.vChildren = view.getSortedFolderItems(this.file);
          for (const c of this.vChildren) this.childrenEl.appendChild(c.el);
        };
      }
      this.fileItems[file.path] = item;
      return item;
    }
    getSortedFolderItems(folder) {
      const kids = folder.children.slice();
      kids.sort(cmp);
      const out = [];
      for (const f of kids) {
        const it = this.fileItems[f.path];
        if (it) out.push(it);
      }
      return out;
    }
    sort() {
      this.sorts++;
      for (const path of Object.keys(this.fileItems)) {
        const it = this.fileItems[path];
        if (typeof it.sort === "function") it.sort();
      }
      this.rootOrder = this.getSortedFolderItems(root);
      for (const it of this.rootOrder) this.containerEl.appendChild(it.el);
      const inf = this.tree.infinityScroll;
      if (inf && typeof inf.compute === "function") inf.compute();
    }
    requestSort() {
      if (this.pendingSort) return;
      this.pendingSort = env.window.setTimeout(() => {
        this.pendingSort = null;
        this.sort();
      }, 20);
    }
    // Obsidian re-keys fileItems on rename (items and their DOM survive).
    rekey(oldPath, newPath) {
      const prefix = oldPath + "/";
      for (const k of Object.keys(this.fileItems)) {
        if (k === oldPath || k.startsWith(prefix)) {
          const it = this.fileItems[k];
          delete this.fileItems[k];
          this.fileItems[it.file.path] = it;
          it.innerEl.textContent = it.file.name;
        }
      }
      this.requestSort();
    }
    forget(path) {
      const prefix = path + "/";
      for (const k of Object.keys(this.fileItems)) {
        if (k === path || k.startsWith(prefix)) {
          this.fileItems[k].el.remove();
          delete this.fileItems[k];
        }
      }
      this.requestSort();
    }
  }

  const world = {
    root,
    byPath,
    add,
    View: FileExplorerView,
    // the model's own method, captured before anything can wrap it
    stock: FileExplorerView.prototype.getSortedFolderItems,
    views: [],
    leaves: [],
    get(p) {
      return byPath.get(p) || null;
    },
    on(name, fn) {
      (handlers[name] = handlers[name] || []).push(fn);
      return {
        off() {
          const l = handlers[name];
          const i = l.indexOf(fn);
          if (i >= 0) l.splice(i, 1);
        }
      };
    },
    trigger(name, ...args) {
      for (const fn of (handlers[name] || []).slice()) fn(...args);
    },
    listeners(name) {
      return (handlers[name] || []).length;
    },
    // Faithful to Obsidian 1.15.1's adapter rename: the folder is re-keyed
    // and its event fires first; then each descendant, in the file table's
    // insertion order (an array of old paths overrides the order), has its
    // own path updated AT its own event. perChild: false/undefined → only
    // the folder's event (all paths updated up front); true or an array →
    // folder first, then children; "first" → children first (a hypothetical
    // order: at child-event time the old folder still exists).
    rename(path, newPath, perChild) {
      const f = byPath.get(path);
      const olds = [];
      for (const [p, x] of byPath) if (p === path || p.startsWith(path + "/")) olds.push([p, x]);
      let kids = olds.filter(([, x]) => x !== f);
      if (Array.isArray(perChild)) kids = perChild.map((p) => kids.find(([q]) => q === p));
      const moveOne = (p, x) => {
        byPath.delete(p);
        x.path = newPath + p.slice(path.length);
        x.name = x.path.slice(x.path.lastIndexOf("/") + 1);
        byPath.set(x.path, x);
      };
      const cut = newPath.lastIndexOf("/");
      const parentPath = cut === -1 ? null : newPath.slice(0, cut);
      const relink = () => {
        const parent = parentPath === null ? root : byPath.get(parentPath);
        if (parent !== f.parent) {
          f.parent.children.splice(f.parent.children.indexOf(f), 1);
          parent.children.push(f);
          f.parent = parent;
        }
      };
      const fireKids = () => {
        for (const [p, x] of kids) {
          moveOne(p, x);
          world.trigger("rename", x, p);
        }
      };
      if (!perChild) {
        for (const [p, x] of olds) moveOne(p, x);
        relink();
        world.trigger("rename", f, path);
      } else if (perChild === "first") {
        fireKids();
        moveOne(path, f);
        relink();
        world.trigger("rename", f, path);
      } else {
        moveOne(path, f);
        relink();
        world.trigger("rename", f, path);
        fireKids();
      }
      for (const v of world.views) v.rekey(path, newPath);
    },
    remove(path) {
      const f = byPath.get(path);
      for (const p of Array.from(byPath.keys())) if (p === path || p.startsWith(path + "/")) byPath.delete(p);
      f.parent.children.splice(f.parent.children.indexOf(f), 1);
      for (const v of world.views) v.forget(path);
      world.trigger("delete", f);
    }
  };

  for (const p of o.paths || DEFAULT_PATHS) add(p);

  // The vault and the workspace leaf list, swapped in on the env's app.
  Object.assign(env.app.vault, {
    getAbstractFileByPath: (p) => byPath.get(p) || null,
    on: world.on
  });
  const leaf = { view: null };
  world.leaves.push(leaf);
  if (o.deferred) leaf.view = { getViewType: () => "file-explorer" };
  else {
    leaf.view = new FileExplorerView();
    world.views.push(leaf.view);
  }
  env.fixtures.leaves.set("file-explorer", world.leaves);
  world.leaf = leaf;
  world.view = leaf.view;
  world.realize = () => {
    leaf.view = new FileExplorerView();
    world.views.push(leaf.view);
    world.view = leaf.view;
    return leaf.view;
  };

  // A setIcon that draws an <svg>, as Obsidian's does; getIconIds as above.
  env.obsidian.setIcon = (el, id) => {
    env.registries.icons.push({ op: "setIcon", name: id });
    el.textContent = "";
    const svg = doc.createElementNS(SVGNS, "svg");
    svg.setAttribute("data-icon", id);
    el.appendChild(svg);
  };
  env.obsidian.getIconIds = () => ICON_IDS.slice();
  return world;
}

const DEFAULT_PATHS = [
  "Alpha/",
  "Beta/",
  "a.md",
  "b.md",
  "c.md",
  "Alpha/x.md",
  "Alpha/y.md",
  "Alpha/z.md",
  "Beta/p.md"
];

async function loadExplorer(opts) {
  const o = opts || {};
  let world;
  const res = await loadOriginal("explorer", {
    seed(env) {
      if (o.data !== undefined) {
        env.adapter.__seed(DATA, typeof o.data === "string" ? o.data : JSON.stringify(o.data));
      }
      world = makeWorld(env, o);
      if (typeof o.seed === "function") o.seed(env, world);
    }
  });
  return { env: res.env, plugin: res.plugin, world, view: world.view };
}

// Paths of a folder's rows in the explorer's current order.
function order(world, folder) {
  const v = world.view;
  if (!folder) return v.rootOrder.map((it) => it.file.path);
  return v.fileItems[folder].vChildren.map((it) => it.file.path);
}

function classesOf(world, path) {
  const cl = world.view.fileItems[path].el.classList;
  return [cl.contains(PIN) ? "pinned" : null, cl.contains(LAST) ? "last" : null].filter(Boolean).join(",");
}

function iconSpan(world, path) {
  const self = world.view.fileItems[path].selfEl;
  return Array.from(self.children).find((c) => c.classList.contains(ICON)) || null;
}

function menu() {
  const items = [];
  return {
    items,
    titles: () => items.map((i) => i.title),
    item: (title) => items.find((i) => i.title === title),
    addItem(cb) {
      const it = {
        title: null,
        icon: null,
        click: null,
        setTitle(t) {
          this.title = t;
          return this;
        },
        setIcon(i) {
          this.icon = i;
          return this;
        },
        setSection() {
          return this;
        },
        onClick(fn) {
          this.click = fn;
          return this;
        }
      };
      cb(it);
      items.push(it);
      return this;
    }
  };
}

function fileMenu(env, file, source) {
  const m = menu();
  env.app.workspace.trigger("file-menu", m, file, source === undefined ? SOURCE : source, null);
  return m;
}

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

function persisted(env) {
  return JSON.parse(env.adapter.__text(DATA));
}

// ── the cases ────────────────────────────────────────────────────────────

module.exports = async function t14() {
  let cases = 0;

  // ---- A1: in the Suite it is on by default and loads after the older ---
  // modules (Progress Property and Note Banner follow it)
  {
    const { env, plugin } = await loadSuite();
    eq(plugin.isModuleEnabled("explorer"), true, "explorer is on by default");
    const ids = plugin.loadedSubs.map((s) => s.manifest.id);
    eq(ids[ids.length - 3], "tufte-explorer", "explorer loads third to last");
    eq(ids[ids.length - 2], "tufte-progress", "…before only Progress Property and Note Banner");
    ok(env.registries.commands.has("tufte-explorer:toggle-pin"), "the pin command is registered");
    ok(env.registries.commands.has("tufte-explorer:set-icon"), "the icon command is registered");
    eq(
      plugin.settingSections.map((s) => s.def.id).join(","),
      "tufte-figures,tufte-explorer,tufte-progress,tufte-banner",
      "its settings section follows the figures one"
    );
    eq(env.adapter.__has(DATA), false, "nothing is written into a standalone folder");
    // Off and on again: fully unwound, then back.
    await plugin.setModuleEnabled("explorer", false);
    await env.settle();
    ok(!env.registries.commands.has("tufte-explorer:toggle-pin"), "off: the commands are gone");
    eq(JSON.parse(env.adapter.__text(SUITE_DATA)).__modules.explorer, false, "off is persisted");
    await plugin.setModuleEnabled("explorer", true);
    await env.settle();
    ok(env.registries.commands.has("tufte-explorer:toggle-pin"), "on again: the commands are back");
    cases += 1;
  }

  // ---- B1: stable pinned-first order, at the root and in a folder --------
  {
    const { env, world, view } = await loadExplorer({
      data: { pins: { "c.md": true, Beta: true, "Alpha/z.md": true, "Beta/p.md": true } }
    });
    await env.settle();
    deepEq(order(world), ["Beta", "c.md", "Alpha", "a.md", "b.md"], "root: pinned first, each part in the explorer's order");
    deepEq(order(world, "Alpha"), ["Alpha/z.md", "Alpha/x.md", "Alpha/y.md"], "nested folder: pinned first");
    deepEq(order(world, "Beta"), ["Beta/p.md"], "a folder with only pinned items");
    eq(classesOf(world, "Beta"), "pinned", "a pinned row that is not last has no gap");
    eq(classesOf(world, "c.md"), "pinned,last", "the last pinned row of the root carries the gap");
    eq(classesOf(world, "Alpha"), "", "an unpinned row carries nothing");
    eq(classesOf(world, "Alpha/z.md"), "pinned,last", "the last pinned row of a folder carries the gap");
    eq(classesOf(world, "Beta/p.md"), "pinned", "everything pinned → no gap");
    eq(classesOf(world, "Alpha/x.md"), "", "nothing pinned on that row");
    // the DOM follows
    deepEq(
      Array.from(view.containerEl.children).map((el) => el.querySelector(".tree-item-inner").textContent),
      ["Beta", "c.md", "Alpha", "a.md", "b.md"],
      "the rows are laid out in that order"
    );
    const inv = view.tree.infinityScroll.calls.filter((c) => c.startsWith("invalidate"));
    deepEq(
      inv.slice().sort(),
      ["invalidate:Alpha/z.md", "invalidate:Beta", "invalidate:Beta/p.md", "invalidate:c.md"],
      "only the rows whose height changed are re-measured"
    );
    cases += 1;
  }

  // ---- B2: no pins → no classes; unpin restores order and classes --------
  {
    const { env, world, view, plugin } = await loadExplorer();
    await env.settle();
    deepEq(order(world), ["Alpha", "Beta", "a.md", "b.md", "c.md"], "no pins: the stock order");
    eq(view.containerEl.querySelectorAll("." + PIN + ", ." + LAST).length, 0, "no pins: no classes anywhere");
    eq(view.tree.infinityScroll.calls.filter((c) => c !== "compute").length, 0, "no pins: nothing re-measured");

    // pin two through the menu
    fileMenu(env, world.get("c.md")).item("Pin to top").click();
    fileMenu(env, world.get("Beta")).item("Pin to top").click();
    await env.settle();
    deepEq(order(world), ["Beta", "c.md", "Alpha", "a.md", "b.md"], "pinned through the menu");
    deepEq(persisted(env).pins, { "c.md": true, Beta: true }, "the pins are saved (debounced)");

    view.tree.infinityScroll.calls.length = 0;
    fileMenu(env, world.get("c.md")).item("Unpin").click();
    await env.settle();
    deepEq(order(world), ["Beta", "Alpha", "a.md", "b.md", "c.md"], "unpinned: back in place");
    eq(classesOf(world, "c.md"), "", "unpinned: classes removed");
    eq(classesOf(world, "Beta"), "pinned,last", "the gap moves to the new last pinned row");
    deepEq(
      view.tree.infinityScroll.calls.filter((c) => c.startsWith("invalidate")).sort(),
      ["invalidate:Beta", "invalidate:c.md"],
      "re-measured: the two rows that changed, not the untouched ones"
    );
    fileMenu(env, world.get("Beta")).item("Unpin").click();
    await env.settle();
    deepEq(order(world), ["Alpha", "Beta", "a.md", "b.md", "c.md"], "all unpinned: the stock order again");
    eq(view.containerEl.querySelectorAll("." + PIN + ", ." + LAST).length, 0, "…and no classes");
    deepEq(persisted(env).pins, {}, "…and nothing saved");
    ok(plugin.undo, "the wrapper stays installed (a pass-through over empty data)");
    cases += 1;
  }

  // ---- B3: icons — placement, colours, refusal, emoji, idempotence -------
  {
    const { env, world, view } = await loadExplorer({
      data: {
        icons: {
          "a.md": { icon: "lucide-home", color: "blue" },
          "b.md": { icon: "lucide-pin", color: "#AbC" },
          Alpha: { icon: "lucide-folder", color: "chartreuse" },
          "c.md": { icon: "lucide-not-an-icon", color: "" },
          "Beta/p.md": { icon: "emoji:✈", color: "accent" },
          "Alpha/x.md": { icon: "emoji:<img src=x onerror=1>", color: "" },
          "Alpha/y.md": { icon: "lucide-home", color: "red; background:url(x)" }
        }
      }
    });
    await env.settle();
    const a = iconSpan(world, "a.md");
    ok(a, "a.md has an icon span");
    same(a.nextSibling, view.fileItems["a.md"].innerEl, "the span sits immediately before innerEl");
    eq(a.querySelector("svg").getAttribute("data-icon"), "lucide-home", "drawn with setIcon");
    eq(a.getAttribute("data-color"), "blue", "a palette colour becomes data-color");
    eq(a.getAttribute("style"), null, "…and no inline style");
    const b = iconSpan(world, "b.md");
    eq(b.getAttribute("data-color"), null, "a hex colour is not a data-color");
    eq(b.style.color, "rgb(170, 187, 204)", "a #rgb hex is normalised and set inline");
    const alpha = iconSpan(world, "Alpha");
    eq(alpha.getAttribute("data-color"), null, "an unknown colour name is dropped");
    eq(alpha.getAttribute("style"), null, "…and never reaches the style attribute");
    const y = iconSpan(world, "Alpha/y.md");
    eq(y.getAttribute("style"), null, "a CSS-injection colour never reaches the style attribute");
    eq(iconSpan(world, "c.md"), null, "an unknown icon id is refused (no span)");
    const p = iconSpan(world, "Beta/p.md");
    ok(p.classList.contains("is-emoji"), "an emoji span is marked");
    eq(p.textContent, "✈", "an emoji is set as text");
    eq(p.children.length, 0, "…with no element inside");
    eq(iconSpan(world, "Alpha/x.md"), null, "a hostile emoji value draws nothing");
    eq(view.containerEl.querySelectorAll("img").length, 0, "no <img> anywhere in the explorer");

    // idempotent across repeated sorts
    const drawn = env.registries.icons.filter((i) => i.op === "setIcon").length;
    view.tree.infinityScroll.calls.length = 0;
    view.sort();
    view.sort();
    same(iconSpan(world, "a.md"), a, "the same span survives repeated sorts");
    eq(world.view.fileItems["a.md"].selfEl.querySelectorAll("." + ICON).length, 1, "…and is not duplicated");
    eq(env.registries.icons.filter((i) => i.op === "setIcon").length, drawn, "…and is not redrawn");
    eq(view.tree.infinityScroll.calls.filter((c) => c !== "compute").length, 0, "…and nothing is re-measured");
    cases += 1;
  }

  // ---- C1: hostile data.json shapes are dropped --------------------------
  {
    const hostile =
      '{"pins":{"__proto__":true,"constructor":true,"prototype":true,"/":true,"a.md":"yes","b.md":true,"c.md":1},' +
      '"icons":{"__proto__":{"icon":"lucide-home"},"a.md":{"icon":5},"b.md":"lucide-home",' +
      '"c.md":{"icon":"lucide-home","color":7},"Beta":[1,2],"Alpha":{"icon":"lucide-home","color":"#123456"}}}';
    const { env, plugin } = await loadExplorer({ data: hostile });
    deepEq(Object.keys(plugin.pins), ["b.md"], "only well-formed pins survive");
    deepEq(Object.keys(plugin.icons).sort(), ["Alpha", "c.md"], "only well-formed icons survive");
    eq(plugin.icons["c.md"].color, "", "a non-string colour is reset to the default");
    eq(plugin.icons.Alpha.color, "#123456", "a valid hex is kept");
    eq(Object.getPrototypeOf(plugin.pins), null, "the pin map has no prototype");
    eq({}.polluted, undefined, "Object.prototype untouched");
    eq(env.adapter.__writeLog.length, 0, "loading writes nothing");

    for (const raw of ['["a.md"]', '{"pins":["a.md"],"icons":"x"}', "null", "7", '"text"']) {
      const r = await loadExplorer({ data: raw });
      deepEq([Object.keys(r.plugin.pins), Object.keys(r.plugin.icons)], [[], []], "dropped entirely: " + raw);
    }
    const broken = await loadExplorer({ data: "{not json" });
    deepEq(Object.keys(broken.plugin.pins), [], "unparseable data.json → empty");
    cases += 1;
  }

  // ---- B4: rename follows files and folders ------------------------------
  {
    const { env, world, plugin } = await loadExplorer({
      data: {
        pins: { "a.md": true, "Alpha/z.md": true, Alpha: true },
        icons: { "a.md": { icon: "lucide-home", color: "" }, "Alpha/x.md": { icon: "lucide-pin", color: "green" } }
      }
    });
    await env.settle();
    world.rename("a.md", "Beta/a2.md");
    await env.settle();
    deepEq(Object.keys(plugin.pins).sort(), ["Alpha", "Alpha/z.md", "Beta/a2.md"], "a file rename moves its pin");
    ok(plugin.icons["Beta/a2.md"] && !plugin.icons["a.md"], "…and its icon");
    deepEq(order(world, "Beta"), ["Beta/a2.md", "Beta/p.md"], "…and it sorts first in its new folder");
    ok(iconSpan(world, "Beta/a2.md"), "…with its icon drawn");

    // a folder, with Obsidian also firing rename for each child afterwards
    world.rename("Alpha", "Gamma", true);
    await env.settle();
    deepEq(
      Object.keys(plugin.pins).sort(),
      ["Beta/a2.md", "Gamma", "Gamma/z.md"],
      "a folder rename moves the folder's keys and every key under it"
    );
    deepEq(Object.keys(plugin.icons).sort(), ["Beta/a2.md", "Gamma/x.md"], "…icons included");
    eq(plugin.icons["Gamma/x.md"].color, "green", "…values intact");
    deepEq(order(world, "Gamma"), ["Gamma/z.md", "Gamma/x.md", "Gamma/y.md"], "the moved pin still sorts first");
    deepEq(
      Object.keys(persisted(env).pins).sort(),
      ["Beta/a2.md", "Gamma", "Gamma/z.md"],
      "the migration is saved"
    );
    cases += 1;
  }

  // ---- B5: delete prunes ---------------------------------------------------
  {
    const { env, world, plugin } = await loadExplorer({
      data: {
        pins: { "c.md": true, "Alpha/z.md": true, Alpha: true, "b.md": true },
        icons: { "Alpha/x.md": { icon: "lucide-pin", color: "" }, "b.md": { icon: "lucide-home", color: "" } }
      }
    });
    await env.settle();
    world.remove("Alpha");
    world.remove("c.md");
    await env.settle();
    deepEq(Object.keys(plugin.pins), ["b.md"], "deleting a folder drops it and everything under it; a file drops itself");
    deepEq(Object.keys(plugin.icons), ["b.md"], "…icons too");
    deepEq(persisted(env).pins, { "b.md": true }, "the pruning is saved");
    eq(classesOf(world, "b.md"), "pinned,last", "the gap is recomputed after a deletion");
    cases += 1;
  }

  // ---- B6: menus — only the explorer source, the right titles ------------
  {
    const { env, world, plugin } = await loadExplorer({
      data: { pins: { "a.md": true, "b.md": true }, icons: { "a.md": { icon: "lucide-home", color: "" } } }
    });
    await env.settle();
    deepEq(fileMenu(env, world.get("c.md")).titles(), ["Pin to top", "Set icon…"], "unpinned, no icon");
    const pinnedMenu = fileMenu(env, world.get("a.md"));
    deepEq(pinnedMenu.titles(), ["Unpin", "Set icon…", "Remove icon"], "pinned, with an icon");
    deepEq(
      pinnedMenu.items.map((i) => i.icon),
      ["lucide-pin-off", "lucide-image-plus", "lucide-image-off"],
      "menu icons"
    );
    eq(fileMenu(env, world.get("c.md")).items[0].icon, "lucide-pin", "the pin icon");
    deepEq(fileMenu(env, world.get("c.md"), "editor-menu").titles(), [], "another source adds nothing");
    deepEq(fileMenu(env, world.get("c.md"), "link-context-menu").titles(), [], "…nor does a link menu");
    deepEq(fileMenu(env, world.root).titles(), [], "the vault root gets no items");

    const multi = (paths, source) => {
      const m = menu();
      env.app.workspace.trigger("files-menu", m, paths.map((p) => world.get(p)), source === undefined ? SOURCE : source, null);
      return m;
    };
    deepEq(multi(["a.md", "c.md"]).titles(), ["Pin to top"], "a mixed selection offers Pin to top");
    deepEq(multi(["a.md", "b.md"]).titles(), ["Unpin"], "an all-pinned selection offers Unpin");
    deepEq(multi(["a.md", "c.md"], "bases-context-menu").titles(), [], "files-menu from elsewhere adds nothing");
    deepEq(multi(["/"]).titles(), [], "a selection of only the root adds nothing");
    multi(["a.md", "c.md", "Beta"]).item("Pin to top").click();
    await env.settle();
    deepEq(Object.keys(plugin.pins).sort(), ["Beta", "a.md", "b.md", "c.md"], "applied to every selected item");
    multi(["a.md", "c.md"]).item("Unpin").click();
    deepEq(Object.keys(plugin.pins).sort(), ["Beta", "b.md"], "Unpin applied to all of them");

    fileMenu(env, world.get("a.md")).item("Remove icon").click();
    await env.settle();
    eq(plugin.icons["a.md"], undefined, "Remove icon removes it");
    eq(iconSpan(world, "a.md"), null, "…and its span");

    eq(plugin.setPinned(["/"], true), false, "the root cannot be pinned");
    eq(plugin.setIconFor("/", "lucide-home", ""), false, "…nor given an icon");
    eq(plugin.openPicker(world.root), null, "…nor opened in the picker");
    cases += 1;
  }

  // ---- B7: commands act on the active file ---------------------------------
  {
    const { env, world, plugin } = await loadExplorer();
    const pinCmd = env.registries.commands.get("tufte-explorer:toggle-pin");
    const iconCmd = env.registries.commands.get("tufte-explorer:set-icon");
    eq(pinCmd.cmd.name, "Pin or unpin the current file", "pin command name");
    eq(iconCmd.cmd.name, "Set icon for the current file", "icon command name");
    eq(pinCmd.cmd.checkCallback(true), false, "no active file → unavailable");
    env.fixtures.activeFile = world.get("b.md");
    eq(pinCmd.cmd.checkCallback(true), true, "an active file → available");
    pinCmd.cmd.checkCallback(false);
    eq(plugin.pins["b.md"], true, "running it pins");
    pinCmd.cmd.checkCallback(false);
    eq(plugin.pins["b.md"], undefined, "running it again unpins");
    iconCmd.cmd.checkCallback(false);
    ok(plugin.picker, "the icon command opens the picker");
    plugin.picker.close();
    eq(plugin.picker, null, "closing it clears it");
    cases += 1;
  }

  // ---- B8: the icon picker -----------------------------------------------
  {
    const { env, world, plugin } = await loadExplorer({
      data: { icons: { "a.md": { icon: "lucide-home", color: "" } } }
    });
    await env.settle();
    const W = env.window;
    const fire = (el, type, init) =>
      el.dispatchEvent(type === "keydown" ? new W.KeyboardEvent(type, init) : new W.Event(type, { bubbles: true }));

    // an item without an icon
    let m = plugin.openPicker(world.get("c.md"));
    eq(m.titleEl.textContent, "c.md", "the title is the item's name");
    eq(m.inputEl.getAttribute("placeholder"), "Search icons, or type an emoji", "search placeholder");
    eq(m.contentEl.querySelector(".tufte-explorer-colors-label").textContent, "Icon color", "colour row label");
    deepEq(
      m.swatches.map((s) => s.el.getAttribute("aria-label")),
      ["Default", "Red", "Orange", "Yellow", "Green", "Aqua", "Blue", "Purple"],
      "eight swatches with their names"
    );
    eq(m.customEl.getAttribute("type"), "color", "a custom colour well");
    eq(m.customEl.getAttribute("aria-label"), "Custom color", "…labelled");
    eq(m.contentEl.querySelector(".tufte-explorer-picker-footer"), null, "no Remove icon without an icon");
    const tiles = () => m.gridEl.querySelectorAll(".tufte-explorer-tile");
    eq(tiles().length, 200, "the first chunk renders 200 tiles");
    eq(tiles()[0].getAttribute("aria-label"), "home", "tiles are labelled without the lucide- prefix");
    ok(tiles()[0].querySelector("svg"), "…and drawn with setIcon");
    fire(m.gridEl, "scroll");
    eq(tiles().length, ICON_IDS.length, "scrolling near the end renders the rest");

    m.inputEl.value = "home";
    fire(m.inputEl, "input");
    deepEq(
      Array.from(tiles()).map((t) => t.getAttribute("aria-label")),
      ["home"],
      "the search filters by substring"
    );
    m.inputEl.value = "  house  plus ";
    fire(m.inputEl, "input");
    deepEq(Array.from(tiles()).map((t) => t.getAttribute("aria-label")), ["house-plus"], "every term must match");

    // a colour, then Enter picks the first result
    m.swatches.find((s) => s.color === "aqua").el.click();
    eq(m.gridEl.getAttribute("data-color"), "aqua", "the grid previews the colour");
    ok(m.swatches.find((s) => s.color === "aqua").el.classList.contains("is-selected"), "the chosen swatch is marked");
    eq(plugin.icons["c.md"], undefined, "choosing a colour alone sets no icon");
    fire(m.inputEl, "keydown", { key: "Enter" });
    deepEq(plugin.icons["c.md"], { icon: "lucide-house-plus", color: "aqua" }, "Enter saves the first result with the colour");
    eq(plugin.picker, null, "…and closes the picker");
    await env.settle();
    eq(iconSpan(world, "c.md").getAttribute("data-color"), "aqua", "the row shows it");

    // an item with an icon: recolour immediately; custom hex; remove
    m = plugin.openPicker(world.get("a.md"));
    ok(m.contentEl.querySelector(".tufte-explorer-picker-footer button"), "Remove icon is offered");
    eq(m.contentEl.querySelector(".tufte-explorer-picker-footer button").textContent, "Remove icon", "…by name");
    m.swatches.find((s) => s.color === "blue").el.click();
    deepEq(plugin.icons["a.md"], { icon: "lucide-home", color: "blue" }, "an existing icon is recoloured at once");
    m.customEl.value = "#123456";
    fire(m.customEl, "input");
    eq(plugin.icons["a.md"].color, "#123456", "the custom colour well sets a hex");
    eq(m.gridEl.style.color, "rgb(18, 52, 86)", "…previewed inline");
    m.swatches.find((s) => s.color === "").el.click();
    eq(plugin.icons["a.md"].color, "", "Default returns to the row's ink");
    m.contentEl.querySelector(".tufte-explorer-picker-footer button").click();
    eq(plugin.icons["a.md"], undefined, "Remove icon removes it");
    eq(plugin.picker, null, "…and closes");

    // an emoji typed into the search
    m = plugin.openPicker(world.get("b.md"));
    m.inputEl.value = "✈️ trip";
    fire(m.inputEl, "input");
    const first = m.gridEl.firstElementChild;
    ok(first.classList.contains("is-emoji"), "a leading emoji becomes the first tile");
    eq(first.textContent, "✈️", "…as the whole grapheme");
    first.click();
    deepEq(plugin.icons["b.md"], { icon: "emoji:✈️", color: "" }, "choosing it stores emoji:<grapheme>");

    // markup typed into the search is only ever text
    m = plugin.openPicker(world.get("Beta"));
    m.inputEl.value = "<img src=x onerror=1>";
    fire(m.inputEl, "input");
    eq(m.contentEl.querySelectorAll("img").length, 0, "no element from a typed query");
    eq(m.gridEl.querySelector(".is-emoji"), null, "…and no emoji tile");
    fire(m.inputEl, "keydown", { key: "Enter" });
    eq(plugin.icons.Beta, undefined, "Enter with no result does nothing");
    m.close();
    cases += 1;
  }

  // ---- B9: unload restores the method and strips every trace -------------
  {
    const { env, world, view, plugin } = await loadExplorer({
      data: { pins: { "c.md": true, "Alpha/z.md": true }, icons: { "a.md": { icon: "lucide-home", color: "blue" } } }
    });
    await env.settle();
    const proto = Object.getPrototypeOf(view);
    ok(proto.getSortedFolderItems !== world.stock, "wrapped while loaded");
    ok(view.containerEl.querySelector("." + ICON), "an icon is drawn while loaded");
    plugin.unload();
    await env.settle();
    same(proto.getSortedFolderItems, world.stock, "the prototype method is the original again");
    eq(view.containerEl.querySelectorAll("." + PIN + ", ." + LAST + ", ." + ICON).length, 0, "no class or span left");
    deepEq(order(world), ["Alpha", "Beta", "a.md", "b.md", "c.md"], "the stock order is back");
    deepEq(order(world, "Alpha"), ["Alpha/x.md", "Alpha/y.md", "Alpha/z.md"], "…in folders too");
    eq(env.registries.commands.size, 0, "commands cleared");
    eq(env.registries.workspaceEvents.length, 0, "workspace events cleared");
    eq(world.listeners("rename") + world.listeners("delete"), 0, "vault events cleared");

    // ---- B10: a second load in the same app works (idempotence) ----
    const again = await load.instantiateAndLoad("explorer", env);
    await env.settle();
    deepEq(order(world), ["c.md", "Alpha", "Beta", "a.md", "b.md"], "a second load pins again");
    eq(iconSpan(world, "a.md").getAttribute("data-color"), "blue", "…and draws again");
    again.unload();
    await env.settle();
    same(proto.getSortedFolderItems, world.stock, "…and restores again");
    eq(view.containerEl.querySelectorAll("." + ICON).length, 0, "…and strips again");
    cases += 2;
  }

  // ---- B11: a wrapper installed on top survives our unload ---------------
  {
    const { env, world, view, plugin } = await loadExplorer({ data: { pins: { "c.md": true } } });
    await env.settle();
    const proto = Object.getPrototypeOf(view);
    const ours = proto.getSortedFolderItems;
    let theirs = 0;
    proto.getSortedFolderItems = function () {
      theirs++;
      return ours.apply(this, arguments);
    };
    const outer = proto.getSortedFolderItems;
    plugin.unload();
    await env.settle();
    same(proto.getSortedFolderItems, outer, "a later wrapper is left in place");
    theirs = 0;
    view.sort();
    ok(theirs > 0, "…its chain still runs");
    deepEq(order(world), ["Alpha", "Beta", "a.md", "b.md", "c.md"], "…and ours underneath is a pass-through");
    eq(view.containerEl.querySelectorAll("." + PIN).length, 0, "…that decorates nothing");
    cases += 1;
  }

  // ---- B12: a deferred leaf is patched when it becomes real --------------
  {
    const { env, world, plugin } = await loadExplorer({ deferred: true, data: { pins: { "b.md": true } } });
    await env.settle();
    eq(plugin.undo, null, "a placeholder view is not patched");
    const view = world.realize();
    view.sort(); // the real view builds itself before we hear of it
    deepEq(order(world), ["Alpha", "Beta", "a.md", "b.md", "c.md"], "the fresh view sorts stock");
    env.app.workspace.trigger("layout-change");
    await env.settle();
    ok(plugin.undo, "patched on layout-change");
    deepEq(order(world), ["b.md", "Alpha", "Beta", "a.md", "c.md"], "…and re-sorted through the wrapper");
    const sorts = view.sorts;
    env.app.workspace.trigger("layout-change");
    await env.settle();
    eq(view.sorts, sorts, "a later layout-change does not re-wrap or re-sort");
    cases += 1;
  }

  // ---- C2: a throwing internal returns the original order ----------------
  {
    const logged = await hushed(async () => {
      const { env, world, view } = await loadExplorer({ data: { pins: { "c.md": true } } });
      await env.settle();
      deepEq(order(world), ["c.md", "Alpha", "Beta", "a.md", "b.md"], "pinned before the fault");
      Object.defineProperty(view.fileItems["b.md"], "file", {
        configurable: true,
        get() {
          throw new Error("boom");
        }
      });
      view.sort();
      deepEq(
        view.rootOrder.map((it) => it.innerEl.textContent),
        ["Alpha", "Beta", "a.md", "b.md", "c.md"],
        "a throw inside the wrapper yields Obsidian's own order"
      );
    });
    ok(logged.some((l) => l.indexOf("Explorer Pins and Icons") === 0), "the fault is logged once");
    cases += 1;
  }

  // ---- C3: no invalidate() → invalidateAll(); neither → silent -----------
  {
    const { env, world, view, plugin } = await loadExplorer();
    await env.settle();
    view.tree.infinityScroll.invalidate = undefined;
    plugin.setPinned(["a.md"], true);
    await env.settle();
    ok(view.tree.infinityScroll.calls.indexOf("invalidateAll") !== -1, "falls back to invalidateAll");
    view.tree.infinityScroll = { calls: [] };
    plugin.setPinned(["b.md"], true);
    await env.settle();
    deepEq(order(world), ["a.md", "b.md", "Alpha", "Beta", "c.md"], "with neither, it still sorts");
    cases += 1;
  }

  // ---- B13: import from File Explorer++ and Iconize ----------------------
  {
    const fep = {
      pinFilters: {
        active: true,
        paths: [
          { name: "", active: true, type: "PATH", pattern: "a.md", patternType: "STRICT" },
          { name: "", type: "PATH", pattern: "Alpha", patternType: "STRICT" },
          { name: "", active: true, type: "PATH", pattern: "*.md", patternType: "WILDCARD" },
          { name: "", active: true, type: "PATH", pattern: "^b", patternType: "REGEX" },
          { name: "", active: false, type: "PATH", pattern: "b.md", patternType: "STRICT" },
          { name: "", active: true, type: "PATH", pattern: "missing.md", patternType: "STRICT" },
          { name: "", active: true, type: "PATH", pattern: "", patternType: "STRICT" },
          { name: "", active: true, type: "PATH", pattern: 5, patternType: "STRICT" },
          "junk",
          { name: "", active: true, type: "PATH", pattern: "c.md", patternType: "STRICT" }
        ]
      },
      hideFilters: { paths: [{ pattern: "Beta", patternType: "STRICT" }] }
    };
    const iconize = {
      settings: { iconPacksPath: ".obsidian/icons" },
      "a.md": "LiSheetsInBox",
      "b.md": { iconName: "LiTable2", iconColor: "#F00" },
      Alpha: "✈️",
      Beta: "FabBlackTie",
      "Alpha/x.md": "LiAlarmClockCheck",
      "Alpha/y.md": "LiUnknownThing",
      "missing.md": "LiHome",
      "c.md": "LiHome",
      "Beta/p.md": { iconName: "LiHome", iconColor: "red" },
      "Alpha/z.md": 42
    };
    const { env, world, plugin } = await loadExplorer({
      data: { pins: { "c.md": true }, icons: { "c.md": { icon: "lucide-pin", color: "" } } },
      seed(env) {
        env.adapter.__seed(FEP_DATA, JSON.stringify(fep));
        env.adapter.__seed(ICONIZE_DATA, JSON.stringify(iconize));
      }
    });
    await env.settle();
    const tab = env.registries.settingTabs[0];
    tab.display();
    const intro = tab.containerEl.querySelector("p.setting-item-description");
    ok(intro.textContent.indexOf("Pin files and folders to the top of their folder") === 0, "the intro paragraph");
    const setting = env.registries.settings.find((s) => s.name === "Import from File Explorer++ and Iconize");
    ok(setting, "the import setting");
    ok(setting.desc.indexOf("Copies the pins and icons") === 0, "…with its description");
    const button = setting.components[0];
    eq(button.buttonEl.textContent, "Import", "…and its button");
    eq(plugin.lastImport, null, "nothing is imported until the button is pressed");
    await button.clickCb();
    await env.settle();

    deepEq(Object.keys(plugin.pins).sort(), ["Alpha", "a.md", "c.md"], "pins: STRICT, active, existing paths only");
    deepEq(plugin.icons["a.md"], { icon: "lucide-sheets-in-box", color: "" }, "LiSheetsInBox → lucide-sheets-in-box");
    deepEq(plugin.icons["b.md"], { icon: "lucide-table-2", color: "#ff0000" }, "LiTable2 → lucide-table-2, #F00 → #ff0000");
    deepEq(plugin.icons.Alpha, { icon: "emoji:✈️", color: "" }, "an emoji becomes emoji:<value>");
    deepEq(plugin.icons["Alpha/x.md"], { icon: "lucide-alarm-clock-check", color: "" }, "LiAlarmClockCheck");
    deepEq(plugin.icons["Beta/p.md"], { icon: "lucide-home", color: "" }, "{iconName, iconColor}: a non-hex colour is dropped");
    deepEq(plugin.icons["c.md"], { icon: "lucide-pin", color: "" }, "an existing icon wins");
    eq(plugin.icons.Beta, undefined, "another pack's icon is not imported");
    eq(plugin.icons["missing.md"], undefined, "a path no longer in the vault is skipped");
    const lines = Array.from(tab.containerEl.querySelectorAll(".tufte-explorer-import-result > div")).map((d) => d.textContent);
    deepEq(
      lines,
      ["Pins imported: 2", "Icons imported: 5", "Could not be imported: Beta, Alpha/y.md"],
      "the result lines under the setting"
    );
    eq(
      env.registries.notices[env.registries.notices.length - 1].message,
      lines.join("\n"),
      "…and in a Notice"
    );
    deepEq(order(world), ["Alpha", "a.md", "c.md", "Beta", "b.md"], "the imported pins sort first");
    ok(iconSpan(world, "a.md"), "the imported icons are drawn");
    deepEq(Object.keys(persisted(env).icons).sort(), ["Alpha", "Alpha/x.md", "Beta/p.md", "a.md", "b.md", "c.md"], "…and saved");
    ok(env.adapter.__text(FEP_DATA) === JSON.stringify(fep), "File Explorer++'s own file is untouched");
    cases += 1;
  }
  {
    // malformed JSON and an absent file: nothing to import
    const { env, plugin } = await loadExplorer({
      seed(env) {
        env.adapter.__seed(ICONIZE_DATA, "{not json");
      }
    });
    const r = await plugin.runImport();
    deepEq(r.lines, ["Nothing to import"], "malformed JSON is tolerated");
    deepEq([Object.keys(plugin.pins), Object.keys(plugin.icons)], [[], []], "…and imports nothing");
    const none = await loadExplorer();
    deepEq((await none.plugin.runImport()).lines, ["Nothing to import"], "no files at all → Nothing to import");
    eq(none.env.adapter.__writeLog.length, 0, "…and nothing is written");

    // an Iconize file whose only entries are foreign packs
    const foreign = await loadExplorer({
      seed(env) {
        env.adapter.__seed(ICONIZE_DATA, JSON.stringify({ settings: {}, "a.md": "FabBlackTie", ["__proto__"]: "LiHome" }));
      }
    });
    deepEq(
      (await foreign.plugin.runImport()).lines,
      ["Pins imported: 0", "Icons imported: 0", "Could not be imported: a.md"],
      "only foreign icons → reported, nothing imported"
    );
    cases += 1;
  }

  // ---- C4: the import never resolves a file: URL or a near-miss path -----
  {
    // Obsidian's desktop lookup resolves "file:" URLs to files anywhere on
    // disk; modelled here, along with a lookup that forgives a trailing slash.
    const lookups = [];
    const fep = {
      pinFilters: {
        paths: [
          { active: true, pattern: "file:///etc/hosts", patternType: "STRICT" },
          { active: true, pattern: "FILE://attacker/share/a.md", patternType: "STRICT" },
          { active: true, pattern: "Alpha/", patternType: "STRICT" },
          { active: true, pattern: "b.md", patternType: "STRICT" }
        ]
      }
    };
    const iconize = {
      "file://attacker/share/x.md": "LiHome",
      "file:///etc/hosts": "FabBlackTie",
      "Beta/": "LiHome",
      "a.md": "LiHome"
    };
    const { plugin } = await loadExplorer({
      seed(env) {
        env.adapter.__seed(FEP_DATA, JSON.stringify(fep));
        env.adapter.__seed(ICONIZE_DATA, JSON.stringify(iconize));
        const inVaultOnly = env.app.vault.getAbstractFileByPath;
        env.app.vault.getAbstractFileByPath = (p) => {
          lookups.push(p);
          if (p.toLowerCase().indexOf("file:") === 0) return { path: "/" + p.slice(5).split("/").filter(Boolean).join("/") };
          return inVaultOnly(p) || inVaultOnly(p.replace(/\/+$/, ""));
        };
      }
    });
    const r = await plugin.runImport();
    deepEq(lookups.filter((p) => p.toLowerCase().indexOf("file:") === 0), [], "a file: URL is never looked up");
    deepEq(Object.keys(plugin.pins), ["b.md"], "pins: only an exact vault path");
    deepEq(Object.keys(plugin.icons), ["a.md"], "icons: only an exact vault path");
    deepEq(r.failed, [], "…and neither kind is reported back");
    cases += 1;
  }

  // ---- C5: nothing outlives an unload that races the load ---------------
  {
    // a layout-ready callback that Obsidian still runs after the unload
    const queued = [];
    const { env, world, view, plugin } = await loadExplorer({
      data: { pins: { "c.md": true } },
      seed(env) {
        env.app.workspace.onLayoutReady = (cb) => queued.push(cb);
      }
    });
    await env.settle();
    const proto = Object.getPrototypeOf(view);
    same(proto.getSortedFolderItems, world.stock, "not patched before layout-ready");
    plugin.unload();
    for (const cb of queued) cb();
    await env.settle();
    same(proto.getSortedFolderItems, world.stock, "a layout-ready callback run after the unload patches nothing");
    view.sort();
    eq(view.containerEl.querySelectorAll("." + PIN).length, 0, "…and nothing is drawn");

    // an unload while data.json is still being read
    let release;
    const Cls = load.loadPluginClass("explorer", env);
    const late = new Cls(env.app, Object.assign({}, load.MANIFESTS.explorer));
    late.loadData = () => new Promise((r) => (release = r));
    const loading = load.loadComponent(late);
    late.unload();
    release({ pins: { "c.md": true } });
    await loading;
    await env.settle();
    eq(env.registries.commands.size, 0, "unloaded mid-load: no command is left registered");
    eq(env.registries.workspaceEvents.length, 0, "…no workspace event");
    eq(world.listeners("rename") + world.listeners("delete"), 0, "…no vault event");
    same(proto.getSortedFolderItems, world.stock, "…and no wrapper");
    cases += 1;
  }

  // ---- C6: Object.prototype names, a rename to __proto__, a clean save ---
  {
    const { env, world, plugin } = await loadExplorer({
      paths: DEFAULT_PATHS.concat(["toString", "hasOwnProperty/", "hasOwnProperty/q.md"]),
      data: { pins: { Alpha: true, "Alpha/z.md": true }, icons: { Alpha: { icon: "lucide-home", color: "" } } }
    });
    await env.settle();
    eq(plugin.pins.toString, undefined, "an inherited name is not a pin by default");
    eq(plugin.setPinned(["toString", "hasOwnProperty"], true), true, "a file named toString and a folder named hasOwnProperty pin");
    await env.settle();
    eq(classesOf(world, "toString"), "pinned,last", "…and are drawn as pinned");
    eq(classesOf(world, "hasOwnProperty"), "pinned", "…both of them");

    plugin.onRename({ path: "__proto__" }, "Alpha");
    deepEq(
      Object.keys(plugin.pins).sort(),
      ["__proto__/z.md", "hasOwnProperty", "toString"],
      "a rename to __proto__ drops that key and keeps its children's"
    );
    deepEq(Object.keys(plugin.icons), [], "…and drops the icon on it");
    plugin.onRename({ path: "x".repeat(1001) }, "hasOwnProperty");
    deepEq(Object.keys(plugin.pins).sort(), ["__proto__/z.md", "toString"], "a rename past the length cap drops the key");

    const saved = plugin.serialize();
    same(Object.getPrototypeOf(saved.pins), Object.prototype, "the saved map keeps Object.prototype");
    plugin.saveNow();
    await env.settle();
    deepEq(Object.keys(persisted(env).pins).sort(), ["__proto__/z.md", "toString"], "…and every key is written as data");
    eq({}.icon, undefined, "Object.prototype untouched");
    eq(typeof {}.toString, "function", "…toString intact");
    cases += 1;
  }

  // ---- B14: Iconize's Li names for Obsidian's own unprefixed icons -------
  {
    const { plugin } = await loadExplorer({
      seed(env) {
        // Obsidian 1.15.1 also ships ids without the lucide- prefix.
        env.obsidian.getIconIds = () => ["lucide-home", "home", "sheets-in-box", "vault"];
        env.adapter.__seed(
          ICONIZE_DATA,
          JSON.stringify({ settings: {}, Alpha: "LiSheetsInBox", "a.md": "LiVault", "b.md": "LiHome", "c.md": "LiDice" })
        );
      }
    });
    const r = await plugin.runImport();
    deepEq(plugin.icons.Alpha, { icon: "sheets-in-box", color: "" }, "LiSheetsInBox → the unprefixed sheets-in-box");
    deepEq(plugin.icons["a.md"], { icon: "vault", color: "" }, "LiVault → vault");
    deepEq(plugin.icons["b.md"], { icon: "lucide-home", color: "" }, "the prefixed id wins when both exist");
    deepEq(r.failed, ["c.md"], "an id known in neither form is still reported");
    cases += 1;
  }

  // ---- B15: setIconFor refuses an id that cannot render ------------------
  {
    const { env, world, plugin } = await loadExplorer({
      data: { icons: { "a.md": { icon: "lucide-home", color: "blue" } } }
    });
    await env.settle();
    eq(plugin.setIconFor("a.md", "lucide-no-such-icon-xyz", ""), false, "an unknown id is refused");
    deepEq(plugin.icons["a.md"], { icon: "lucide-home", color: "blue" }, "…and the existing icon is untouched");
    eq(plugin.setIconFor("b.md", "lucide-no-such-icon-xyz", ""), false, "…also where there was none");
    eq(plugin.icons["b.md"], undefined, "…so nothing is stored");
    eq(plugin.setIconFor("b.md", "emoji:✈", ""), true, "an emoji needs no icon id");
    eq(plugin.setIconFor("c.md", "lucide-pin", "green"), true, "a known id is accepted");
    await env.settle();
    eq(iconSpan(world, "a.md").querySelector("svg").getAttribute("data-icon"), "lucide-home", "the row still shows the old icon");
    cases += 1;
  }

  // ---- B16: an import in flight when the module unloads -----------------
  {
    let release;
    const gate = new Promise((r) => (release = r));
    const { env, plugin } = await loadExplorer({
      seed(env) {
        env.adapter.__seed(FEP_DATA, JSON.stringify({ pinFilters: { paths: [{ pattern: "a.md", patternType: "STRICT" }] } }));
        env.adapter.__seed(ICONIZE_DATA, JSON.stringify({ "b.md": "LiHome" }));
        const read = env.adapter.read;
        env.adapter.read = async (p) => {
          if (p === ICONIZE_DATA) await gate;
          return read(p);
        };
      }
    });
    await env.settle();
    const pending = plugin.runImport();
    await env.settle(); // the import is now parked on the Iconize read
    const before = JSON.stringify([Object.keys(plugin.pins), Object.keys(plugin.icons)]);
    plugin.unload();
    await env.settle();
    const writes = env.adapter.__writeLog.length;
    release();
    const r = await pending;
    await env.settle(); // well past the 500 ms debounce
    ok(r.aborted, "the import reports that it stopped");
    eq(r.pins + r.icons, 0, "…having imported nothing");
    eq(JSON.stringify([Object.keys(plugin.pins), Object.keys(plugin.icons)]), before, "the dead instance's maps are unchanged");
    eq(plugin.saveTimer, null, "no save timer is armed");
    eq(env.timers.queue.length, 0, "no timer of any kind is left");
    eq(env.adapter.__writeLog.length, writes, "nothing is written after unload");
    plugin.scheduleSave();
    eq(plugin.saveTimer, null, "backstop: a dead instance never arms a save");
    cases += 1;
  }

  // ---- B17: unload flushes a pending save, closes the picker, re-measures --
  {
    const { env, world, view, plugin } = await loadExplorer({
      data: { pins: { "c.md": true, "Alpha/z.md": true }, icons: { "a.md": { icon: "lucide-home", color: "" } } }
    });
    await env.settle();
    plugin.setPinned(["b.md"], true); // debounced: not yet saved
    ok(plugin.saveTimer, "a save is pending");
    const dataWrites = () => env.adapter.__writeLog.filter((w) => w.path === DATA && w.op === "write").length;
    eq(dataWrites(), 0, "…and nothing written yet");
    const saved = [];
    const realSave = plugin.saveData.bind(plugin);
    plugin.saveData = (d) => {
      saved.push(JSON.parse(JSON.stringify(d)));
      return realSave(d);
    };
    const modal = plugin.openPicker(world.get("c.md"));
    ok(modal.contentEl.children.length > 0, "the picker is open");
    view.tree.infinityScroll.calls.length = 0;

    plugin.unload();
    eq(saved.length, 1, "unload flushes the pending save synchronously into saveData");
    deepEq(Object.keys(saved[0].pins).sort(), ["Alpha/z.md", "b.md", "c.md"], "…with the pending change");
    eq(plugin.picker, null, "unload drops the picker");
    eq(modal.contentEl.children.length, 0, "…having closed it");
    deepEq(
      view.tree.infinityScroll.calls.filter((c) => c.startsWith("invalidate")).sort(),
      // b.md's pin is still waiting for the debounced re-sort, so its row
      // was never decorated and has nothing to strip.
      ["invalidate:Alpha/z.md", "invalidate:a.md", "invalidate:c.md"],
      "every stripped row is re-measured, and only those"
    );
    await env.settle();
    eq(dataWrites(), 1, "exactly one write, the flush");
    deepEq(Object.keys(persisted(env).pins).sort(), ["Alpha/z.md", "b.md", "c.md"], "the flushed data is on disk");
    eq(saved.length, 1, "nothing is saved after unload");
    cases += 1;
  }

  // ---- C7: hostile values written straight into the maps never reach the DOM
  {
    const { env, world, view, plugin } = await loadExplorer();
    await env.settle();
    // bypassing every setter and sanitize()
    plugin.icons["a.md"] = { icon: "lucide-home", color: "red" };
    plugin.icons["Alpha"] = { icon: "lucide-home", color: "red; background:url(x)" };
    plugin.icons["b.md"] = { icon: "emoji:✈<b>x</b>", color: "" };
    plugin.icons["c.md"] = { icon: 'emoji:✈"', color: "" };
    plugin.icons["Beta"] = { icon: "emoji:✈`", color: "" };
    view.sort();
    for (const p of ["a.md", "Alpha"]) {
      const span = iconSpan(world, p);
      ok(span, p + ": the icon itself is drawn");
      eq(span.style.color, "", p + ": a colour that is neither palette nor hex gets no inline colour");
      eq(span.getAttribute("data-color"), null, p + ": …nor a data-color");
    }
    for (const p of ["b.md", "c.md", "Beta"]) eq(iconSpan(world, p), null, p + ": emoji with markup characters draws nothing");
    eq(view.containerEl.querySelectorAll("b").length, 0, "no <b> anywhere");
    cases += 1;
  }

  // ---- B18: a rename onto a path with stale keys replaces, never merges ---
  {
    const noB = DEFAULT_PATHS.filter((p) => p !== "b.md");
    let r = await loadExplorer({
      paths: noB,
      data: { pins: { "a.md": true, "b.md": true }, icons: { "b.md": { icon: "lucide-home", color: "" } } }
    });
    await r.env.settle();
    r.world.rename("a.md", "b.md");
    deepEq(Object.keys(r.plugin.pins), ["b.md"], "the destination is pinned, as its source was");
    eq(r.plugin.icons["b.md"], undefined, "…and carries no stale icon its source never had");

    r = await loadExplorer({
      paths: noB,
      data: { pins: { "b.md": true }, icons: { "a.md": { icon: "lucide-pin", color: "aqua" } } }
    });
    await r.env.settle();
    r.world.rename("a.md", "b.md");
    deepEq(r.plugin.icons["b.md"], { icon: "lucide-pin", color: "aqua" }, "an icon-only source keeps its icon");
    eq(r.plugin.pins["b.md"], undefined, "…and the stale pin is gone");

    for (const mode of [true, "first"]) {
      const paths = ["Alpha/", "Alpha/x.md", "Alpha/y.md", "a.md"];
      const f = await loadExplorer({
        paths,
        data: {
          pins: { "Alpha/x.md": true, "Beta/q.md": true, "Beta/y.md": true },
          icons: { "Alpha/y.md": { icon: "lucide-pin", color: "" }, "Beta/x.md": { icon: "lucide-home", color: "blue" } }
        }
      });
      await f.env.settle();
      f.world.rename("Alpha", "Beta", mode);
      const tag = "folder rename, children " + (mode === "first" ? "before" : "after") + " the folder: ";
      eq(f.plugin.pins["Beta/x.md"], true, tag + "Beta/x.md carries Alpha/x.md's pin");
      eq(f.plugin.icons["Beta/x.md"], undefined, tag + "…and not the stale icon");
      deepEq(f.plugin.icons["Beta/y.md"], { icon: "lucide-pin", color: "" }, tag + "Beta/y.md carries Alpha/y.md's icon");
      eq(f.plugin.pins["Beta/y.md"], undefined, tag + "…and not the stale pin");
      eq(f.plugin.pins["Beta/q.md"], true, tag + "a stale key with no counterpart is left alone");
      deepEq(
        Object.keys(f.plugin.pins).concat(Object.keys(f.plugin.icons)).filter((k) => k.indexOf("Alpha") === 0),
        [],
        tag + "nothing is left at the old paths"
      );
    }
    cases += 1;
  }

  // ---- B19: a root rename clears stale keys at its destination ----------
  {
    const keys = (pl) => [Object.keys(pl.pins).sort(), Object.keys(pl.icons).sort()];
    const home = { icon: "lucide-home", color: "" };
    const run = async (paths, data, from, to, mode, seed) => {
      const r = await loadExplorer({ paths, data, seed });
      await r.env.settle();
      r.world.rename(from, to, mode);
      await r.env.settle();
      return r;
    };

    // an unkeyed file renamed onto stale keys (root level)
    let r = await run(DEFAULT_PATHS.filter((p) => p !== "b.md"), { pins: { "b.md": true }, icons: { "b.md": home } }, "a.md", "b.md");
    deepEq(keys(r.plugin), [[], []], "root: an unkeyed file renamed onto stale keys leaves none");
    eq(r.view.fileItems["b.md"].el.classList.contains(PIN), false, "…and the row is not drawn pinned");

    // …and onto a destination that holds only a stale icon, no pin
    r = await run(DEFAULT_PATHS.filter((p) => p !== "b.md"), { pins: {}, icons: { "b.md": home } }, "a.md", "b.md");
    deepEq(keys(r.plugin), [[], []], "root: an unkeyed file renamed onto a stale icon alone leaves none");

    // an unkeyed folder renamed onto a stale folder key; its keyed child moves
    r = await run(["Alpha/", "Alpha/x.md", "a.md"], { pins: { "Alpha/x.md": true, Beta: true }, icons: { Beta: home } }, "Alpha", "Beta", true);
    deepEq(keys(r.plugin), [["Beta/x.md"], []], "folder: the stale Beta keys go, Beta/x.md keeps Alpha/x.md's pin");

    // nested, in place
    r = await run(["Alpha/", "Alpha/x.md"], { pins: { "Alpha/w.md": true }, icons: { "Alpha/w.md": home } }, "Alpha/x.md", "Alpha/w.md");
    deepEq(keys(r.plugin), [[], []], "nested: a file renamed in place onto stale keys leaves none");

    // moved between folders
    r = await run(["Alpha/", "Beta/", "Alpha/x.md"], { pins: { "Beta/x.md": true }, icons: { "Beta/x.md": home } }, "Alpha/x.md", "Beta/x.md");
    deepEq(keys(r.plugin), [[], []], "a file moved into another folder onto stale keys leaves none");

    // a keyed grandchild's event before its subfolder's: walk ALL ancestors
    r = await run(
      ["Alpha/", "Alpha/sub/", "Alpha/sub/z.md", "a.md"],
      { pins: { "Alpha/sub/z.md": true }, icons: { "Alpha/sub": home } },
      "Alpha",
      "Beta",
      ["Alpha/sub/z.md", "Alpha/sub"]
    );
    deepEq(keys(r.plugin), [["Beta/sub/z.md"], ["Beta/sub"]], "a grandchild's echo before its subfolder's keeps what the folder's event carried");

    // a folder moved into another folder
    r = await run(
      ["A/", "B/", "A/Alpha/", "A/Alpha/x.md", "A/Alpha/y.md"],
      { pins: { "A/Alpha/x.md": true, "B/Alpha": true }, icons: { "A/Alpha": home, "A/Alpha/y.md": home } },
      "A/Alpha",
      "B/Alpha",
      true
    );
    deepEq(keys(r.plugin), [["B/Alpha/x.md"], ["B/Alpha", "B/Alpha/y.md"]], "A/Alpha → B/Alpha: keyed descendants follow, the stale pin goes");

    // case only
    r = await run(["alpha/", "alpha/x.md"], { pins: { "alpha/x.md": true }, icons: { alpha: home } }, "alpha", "Alpha", true);
    deepEq(keys(r.plugin), [["Alpha/x.md"], ["Alpha"]], "a case-only folder rename keeps every key");

    // the vault lookup throwing: as before the change, nothing lost
    r = await loadExplorer({
      paths: ["Alpha/", "Alpha/x.md", "Alpha/y.md"],
      data: { pins: { "Alpha/w.md": true, "Alpha/y.md": true } }
    });
    await r.env.settle();
    r.env.app.vault.getAbstractFileByPath = () => {
      throw new Error("lookup down");
    };
    r.world.rename("Alpha/x.md", "Alpha/w.md");
    r.world.rename("Alpha/y.md", "Alpha/v.md");
    deepEq(keys(r.plugin), [["Alpha/v.md", "Alpha/w.md"], []], "lookup throws: no extra clearing (stale w.md stays), y.md's pin still moves");
    cases += 1;
  }

  // ---- B20: a stylesheet arriving or leaving, or css-change, re-measures --
  // Obsidian inserts the plugin's <style> only after onload and announces
  // nothing, so the rows decorated at load must be measured again then.
  {
    // Count the observers that are watching, so that the disconnect on
    // unload is tested by itself and not through the unloaded guards.
    let watching = 0;
    const { env, view, plugin } = await loadExplorer({
      data: {
        pins: { "c.md": true, "Alpha/z.md": true },
        icons: { "a.md": { icon: "lucide-home", color: "" }, "c.md": { icon: "lucide-pin", color: "" } }
      },
      seed(e) {
        const Real = e.window.MutationObserver;
        e.window.MutationObserver = class extends Real {
          observe(...args) {
            if (!this.__watching) watching += 1;
            this.__watching = true;
            return super.observe(...args);
          }
          disconnect() {
            if (this.__watching) watching -= 1;
            this.__watching = false;
            return super.disconnect();
          }
        };
      }
    });
    await env.settle();
    eq(watching, 1, "one observer watches head while the module is loaded");
    const doc = env.document;
    const calls = view.tree.infinityScroll.calls;
    const measured = () => calls.filter((c) => c !== "compute").sort();
    const DECORATED = ["invalidate:Alpha/z.md", "invalidate:a.md", "invalidate:c.md"];
    // MutationObserver callbacks run as a microtask.
    const observed = async () => {
      await Promise.resolve();
      await Promise.resolve();
    };

    calls.length = 0;
    const style = doc.createElement("style");
    style.textContent = ".tufte-explorer-pinned { font-size: 17px; }";
    doc.head.appendChild(style);
    await observed();
    deepEq(measured(), DECORATED, "a <style> added to head re-measures exactly the pinned or iconed rows, each once");

    calls.length = 0;
    const meta = doc.createElement("meta");
    doc.head.appendChild(meta);
    const script = doc.createElement("script");
    doc.head.appendChild(script);
    await observed();
    deepEq(measured(), [], "a <meta> or <script> added to head re-measures nothing");
    meta.remove();
    script.remove();
    await observed();
    deepEq(measured(), [], "…nor does removing them");

    calls.length = 0;
    style.remove();
    await observed();
    deepEq(measured(), DECORATED, "removing the <style> re-measures the decorated rows again");

    calls.length = 0;
    const link = doc.createElement("link");
    link.setAttribute("rel", "stylesheet");
    doc.head.appendChild(link);
    await observed();
    deepEq(measured(), DECORATED, "a <link> added to head counts as a stylesheet");
    link.remove();
    await observed();

    calls.length = 0;
    env.app.workspace.trigger("css-change");
    deepEq(measured(), DECORATED, "the workspace css-change event re-measures the decorated rows");

    plugin.unload();
    await env.settle();
    eq(watching, 0, "the head observer is disconnected on unload");
    calls.length = 0;
    const late = doc.createElement("style");
    doc.head.appendChild(late);
    await observed();
    env.app.workspace.trigger("css-change");
    deepEq(measured(), [], "after unload neither a <style> nor css-change re-measures anything");
    late.remove();
    await observed();
    eq(calls.length, 0, "…nor removing the <style> again");
    cases += 1;
  }

  // ---- B21: an import names the source plugins still enabled -------------
  {
    const HINT_ICO = "Iconize is still enabled. Turn it off, then reload Obsidian.";
    const HINT_FEP = "File Explorer++ is still enabled. Turn off its pinning, or the plugin, then reload Obsidian.";
    const FEP_ID = "file-explorer-plus";
    const ICO_ID = "obsidian-icon-folder";
    const seeded = (enabled) =>
      loadExplorer({
        seed(env) {
          env.adapter.__seed(FEP_DATA, JSON.stringify({ pinFilters: { paths: [{ pattern: "a.md", patternType: "STRICT" }] } }));
          env.adapter.__seed(ICONIZE_DATA, JSON.stringify({ "b.md": "LiHome" }));
          for (const id of enabled) env.app.plugins.enabledPlugins.add(id);
        }
      });
    const IMPORT_LINES = ["Pins imported: 1", "Icons imported: 1"];
    const lastNotice = (env) => env.registries.notices[env.registries.notices.length - 1].message;

    // both enabled: import lines, then Iconize, then File Explorer++
    {
      const { env, plugin } = await seeded([FEP_ID, ICO_ID]);
      await env.settle();
      const r = await plugin.runImport();
      eq(lastNotice(env), IMPORT_LINES.concat([HINT_ICO, HINT_FEP]).join("\n"), "both enabled → the Notice names both, Iconize first");
      deepEq(r.hints, [HINT_ICO, HINT_FEP], "…and returns them as hints");
      deepEq(r.lines, IMPORT_LINES, "…apart from the import's own lines");
      deepEq(plugin.lastImport, IMPORT_LINES, "lastImport keeps the import's lines only");
    }
    // one or the other, or neither
    {
      const { env, plugin } = await seeded([ICO_ID]);
      await env.settle();
      const r = await plugin.runImport();
      deepEq(r.hints, [HINT_ICO], "only Iconize enabled → only its sentence");
      eq(lastNotice(env), IMPORT_LINES.concat([HINT_ICO]).join("\n"), "…in the Notice");
    }
    {
      const { env, plugin } = await seeded([FEP_ID]);
      await env.settle();
      const r = await plugin.runImport();
      deepEq(r.hints, [HINT_FEP], "only File Explorer++ enabled → only its sentence");
      eq(lastNotice(env), IMPORT_LINES.concat([HINT_FEP]).join("\n"), "…in the Notice");
    }
    {
      const { env, plugin } = await seeded(["some-other-plugin"]);
      await env.settle();
      const r = await plugin.runImport();
      deepEq(r.hints, [], "neither enabled → no hint");
      eq(lastNotice(env), IMPORT_LINES.join("\n"), "…and the Notice is the import's lines alone");
    }
    // Nothing to import: a sentence only when the module already holds the matching mark
    {
      const { env, plugin } = await loadExplorer({
        seed(env) {
          env.app.plugins.enabledPlugins.add(ICO_ID);
        }
      });
      const r = await plugin.runImport();
      eq(lastNotice(env), "Nothing to import", "Nothing to import, Iconize enabled, no icon held → no hint");
      deepEq(r.hints, [], "…and none returned");
    }
    {
      const { env, plugin } = await loadExplorer({
        data: { pins: { "a.md": true }, icons: { "b.md": { icon: "lucide-home", color: "" } } },
        seed(env) {
          env.app.plugins.enabledPlugins.add(ICO_ID);
          env.app.plugins.enabledPlugins.add(FEP_ID);
        }
      });
      await env.settle();
      const r = await plugin.runImport();
      eq(lastNotice(env), ["Nothing to import", HINT_ICO, HINT_FEP].join("\n"), "Nothing to import, marks already held → the hints still follow");
      deepEq(r.hints, [HINT_ICO, HINT_FEP], "…and are returned");
    }
    // the settings tab: current hints, computed at each render
    {
      const { env, plugin } = await loadExplorer({
        data: { pins: { "a.md": true } },
        seed(env) {
          env.app.plugins.enabledPlugins.add(FEP_ID);
        }
      });
      await env.settle();
      const tab = env.registries.settingTabs[0];
      const result = () => tab.containerEl.querySelector(".tufte-explorer-import-result");
      const shown = () => Array.from(result().children).map((d) => d.textContent);
      tab.display();
      deepEq(shown(), [HINT_FEP], "no import yet, a pin held, File Explorer++ enabled → the tab shows the hint");
      env.app.plugins.enabledPlugins.delete(FEP_ID);
      tab.display();
      eq(result().childNodes.length, 0, "the plugin turned off → the result element is empty again");
      eq(result().textContent, "", "…with no text at all");
      env.app.plugins.enabledPlugins.add(ICO_ID);
      env.app.plugins.enabledPlugins.add(FEP_ID);
      plugin.icons["b.md"] = { icon: "lucide-home", color: "" };
      plugin.lastImport = IMPORT_LINES.slice();
      tab.display();
      deepEq(shown(), IMPORT_LINES.concat([HINT_ICO, HINT_FEP]), "with lastImport: import lines first, hints after");
      eq(plugin.lastImport.length, 2, "…and rendering never adds the hints to lastImport");
    }
    // the conditions, probed directly
    {
      const probe = async (o) => {
        const { env, plugin } = await loadExplorer({
          data: { pins: o.pins || {}, icons: o.icons || {} },
          seed(env) {
            for (const id of o.enabled || []) env.app.plugins.enabledPlugins.add(id);
            if (o.has) env.app.plugins.enabledPlugins = { has: o.has };
            if ("fep" in o) env.app.plugins.plugins[FEP_ID] = o.fep;
          }
        });
        await env.settle();
        return plugin.foreignStillOn();
      };
      const PIN = { "a.md": true };
      const ICON = { "b.md": { icon: "lucide-home", color: "" } };
      deepEq(await probe({ enabled: [ICO_ID] }), [], "Iconize enabled, no icon held → no sentence");
      deepEq(await probe({ enabled: [ICO_ID], icons: ICON }), [HINT_ICO], "Iconize enabled, an icon held → its sentence");
      deepEq(await probe({ enabled: [FEP_ID] }), [], "File Explorer++ enabled, no pin held → no sentence");
      deepEq(await probe({ enabled: [FEP_ID], pins: PIN }), [HINT_FEP], "a pin held, no File Explorer++ instance → its sentence");
      deepEq(
        await probe({ enabled: [FEP_ID], pins: PIN, fep: { settings: { pinFilters: { active: false } } } }),
        [],
        "File Explorer++ pinning off (pinFilters.active === false) → no sentence"
      );
      deepEq(
        await probe({ enabled: [FEP_ID], pins: PIN, fep: { settings: { pinFilters: { active: true } } } }),
        [HINT_FEP],
        "pinFilters.active === true → its sentence"
      );
      deepEq(await probe({ enabled: [FEP_ID], pins: PIN, fep: {} }), [HINT_FEP], "settings missing → its sentence");
      deepEq(
        await probe({ enabled: [FEP_ID], pins: PIN, fep: { settings: { pinFilters: "off" } } }),
        [HINT_FEP],
        "pinFilters a string → its sentence"
      );
      deepEq(
        await probe({ enabled: [FEP_ID], pins: PIN, fep: { settings: { pinFilters: { active: "false" } } } }),
        [HINT_FEP],
        "active the string \"false\" → its sentence"
      );
      // Only an explicit `false` counts as off: a missing, null or zero switch is unknown.
      for (const pf of [{}, { paths: [] }, { active: null }, { active: 0 }, { active: "" }]) {
        deepEq(
          await probe({ enabled: [FEP_ID], pins: PIN, fep: { settings: { pinFilters: pf } } }),
          [HINT_FEP],
          "pinFilters " + JSON.stringify(pf) + " (no explicit false) → its sentence"
        );
      }
      const throwing = {};
      Object.defineProperty(throwing, "settings", { get() { throw new Error("boom"); } });
      deepEq(
        await probe({ enabled: [ICO_ID, FEP_ID], pins: PIN, icons: ICON, fep: throwing }),
        [HINT_ICO, HINT_FEP],
        "a settings getter that throws → File Explorer++ sentence shown, Iconize sentence kept"
      );
      deepEq(
        await probe({ has: () => "yes", pins: PIN, icons: ICON }),
        [],
        "has() returning \"yes\" → no sentence"
      );
    }
    // the aborted import returns hints: [] like every other outcome
    {
      let release;
      const gate = new Promise((res) => (release = res));
      const { env, plugin } = await loadExplorer({
        data: { pins: { "a.md": true }, icons: { "b.md": { icon: "lucide-home", color: "" } } },
        seed(env) {
          env.app.plugins.enabledPlugins.add(ICO_ID);
          env.app.plugins.enabledPlugins.add(FEP_ID);
          env.adapter.__seed(ICONIZE_DATA, JSON.stringify({ "b.md": "LiHome" }));
          const read = env.adapter.read;
          env.adapter.read = async (p) => {
            if (p === ICONIZE_DATA) await gate;
            return read(p);
          };
        }
      });
      await env.settle();
      const notices = env.registries.notices.length;
      const pending = plugin.runImport();
      await env.settle();
      plugin.unload();
      release();
      const r = await pending;
      ok(r.aborted, "an import stopped by unload reports it");
      deepEq(r.hints, [], "…with hints: []");
      eq(env.registries.notices.length, notices, "…and shows no Notice");
    }
    cases += 1;
  }

  // ---- C8: a missing or hostile plugin registry yields no hint ------------
  {
    const variants = [
      ["app.plugins undefined", (env) => { env.app.plugins = undefined; }],
      ["enabledPlugins undefined", (env) => { env.app.plugins.enabledPlugins = undefined; }],
      ["enabledPlugins.has throws", (env) => {
        env.app.plugins.enabledPlugins = { has() { throw new Error("boom"); } };
      }]
    ];
    for (const [label, spoil] of variants) {
      const { env, plugin } = await loadExplorer({
        seed(env) {
          env.adapter.__seed(FEP_DATA, JSON.stringify({ pinFilters: { paths: [{ pattern: "a.md", patternType: "STRICT" }] } }));
        }
      });
      await env.settle();
      spoil(env);
      let r = null;
      let threw = null;
      try {
        r = await plugin.runImport();
      } catch (e) {
        threw = e;
      }
      eq(threw, null, label + " → runImport does not throw");
      deepEq(r && r.hints, [], label + " → no hint");
      eq(plugin.pins["a.md"], true, label + " → the import still completes");
      eq(
        env.registries.notices[env.registries.notices.length - 1].message,
        "Pins imported: 1\nIcons imported: 0",
        label + " → the Notice is the import's lines alone"
      );
      const tab = env.registries.settingTabs[0];
      tab.display();
      deepEq(
        Array.from(tab.containerEl.querySelectorAll(".tufte-explorer-import-result > div")).map((d) => d.textContent),
        ["Pins imported: 1", "Icons imported: 0"],
        label + " → the settings tab shows the import lines alone"
      );
    }
    cases += 1;
  }

  return cases + " cases";
};

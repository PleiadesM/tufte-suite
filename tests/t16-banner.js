"use strict";

// Note Banner (tufte-banner) — the Suite-era eighth module, on by default: the
// image named in a note's banner property, drawn as a band across the top of
// the note. Pinned here:
//
//   A. parseValue(): every accepted format, and what is refused;
//   B. cssUrl(): nothing in an address can end the url() token;
//   C. drawing: every open Markdown view, both modes, sidebar and popout, but
//      no embedded note; resolution; nothing for a missing image;
//   D. updates: file open, metadata change, mode switch, image file created,
//      renamed and deleted, an image that does not load;
//   E. standing aside for another banner plugin, and resuming;
//   F. settings: sanitized, live, persisted; the Simple Banner import;
//   G. unload: no trace, including when layout-ready fires afterwards;
//   H. in the Suite: on by default, last, toggled cleanly.
//
// The app model throws on any write to a note and on any network request.

const { JSDOM } = require("jsdom");
const { loadSuite, loadOriginal, load, makeEnv, assert } = require("./harness");
const { ok, eq, deepEq } = assert;

const DATA = ".obsidian/plugins/tufte-banner/data.json";
const SUITE_DATA = ".obsidian/plugins/tufte-suite/data.json";
const SIMPLE_DATA = ".obsidian/plugins/simple-banner/data.json";
const VARS = ["height", "note-offset", "radius", "padding"].map((n) => "--tufte-banner-" + n);

// ---- the app model --------------------------------------------------------

function emitter() {
  const handlers = [];
  return {
    handlers,
    on(name, fn) {
      const rec = { name, fn };
      handlers.push(rec);
      return { off: () => handlers.splice(handlers.indexOf(rec), 1) };
    },
    trigger(name, ...args) {
      for (const h of handlers.slice()) if (h.name === name) h.fn(...args);
    }
  };
}

// Vault files by path, frontmatter by note path, link lookup by path or name,
// and leaves; `calls` records every string handed to getAbstractFileByPath.
function model(env, opts) {
  const o = opts || {};
  const { app, obsidian } = env;
  const w = {
    files: new Map(),
    notes: {},
    leaves: [],
    calls: [],
    vault: emitter(),
    meta: emitter(),
    add(path) {
      const f = new obsidian.TFile(path);
      w.files.set(path, f);
      return f;
    },
    note(path, frontmatter) {
      w.notes[path] = frontmatter;
      return w.files.get(path) || w.add(path);
    }
  };
  const refuse = (what) => () => {
    throw new Error("Note Banner must not call " + what);
  };
  Object.assign(app.vault, {
    on: w.vault.on,
    getAbstractFileByPath(p) {
      w.calls.push(p);
      // As the desktop app does: a file: string opens a file outside the vault.
      if (/^file:/i.test(p)) return new obsidian.TFile(p);
      return w.files.get(p) || null;
    },
    getResourcePath: (f) => "app://vault/" + encodeURI(f.path) + "?1",
    getFiles: refuse("vault.getFiles()"),
    modify: refuse("vault.modify()"),
    process: refuse("vault.process()")
  });
  app.fileManager.processFrontMatter = refuse("processFrontMatter()");
  obsidian.requestUrl = refuse("requestUrl()");
  Object.assign(app.metadataCache, {
    on: w.meta.on,
    getFirstLinkpathDest(link) {
      ok(!/^[a-z]+:/i.test(link), "no address is handed to the link lookup: " + link);
      const name = link.replace(/^.*\//, "");
      return w.files.get(link.replace(/^\.\//, "")) || (link === name
        ? Array.from(w.files.values()).find((f) => f.name === name) || null
        : null);
    },
    getFileCache: (f) => (w.notes[f.path] ? { frontmatter: w.notes[f.path] } : null)
  });
  app.workspace.iterateAllLeaves = (cb) => w.leaves.forEach((leaf) => cb(leaf));
  if (o.queueLayoutReady) {
    w.ready = [];
    app.workspace.onLayoutReady = (cb) => w.ready.push(cb);
  }

  // A Markdown view: both scrollers, each with an embedded note inside.
  w.open = (file, options) => {
    const v = options || {};
    const doc = v.doc || env.document;
    const view = new obsidian.MarkdownView();
    view.file = file;
    view.containerEl = doc.createElement("div");
    view.containerEl.className = "workspace-leaf-content";
    view.containerEl.setAttribute("data-mode", "source");
    view.containerEl.innerHTML =
      '<div class="view-content">' +
      '<div class="markdown-source-view cm-s-obsidian mod-cm6 is-live-preview"><div class="cm-editor">' +
      '<div class="cm-scroller"><div class="cm-sizer"><div class="inline-title"></div>' +
      '<div class="internal-embed markdown-embed"><div class="markdown-embed-content">' +
      '<div class="markdown-preview-view" data-embed></div></div></div>' +
      "</div></div></div></div>" +
      '<div class="markdown-reading-view"><div class="markdown-preview-view markdown-rendered">' +
      '<div class="markdown-preview-sizer"><div class="markdown-reading-view">' +
      '<div class="markdown-preview-view" data-embed></div></div></div></div></div>' +
      "</div>";
    view.contentEl = view.containerEl.firstChild;
    doc.body.appendChild(view.containerEl);
    w.leaves.push({ view });
    return view;
  };
  return w;
}

async function world(opts) {
  const o = opts || {};
  let w;
  const { env, plugin } = await loadOriginal("banner", {
    seed(e) {
      w = model(e, o);
      if (o.data !== undefined) e.adapter.__seed(DATA, JSON.stringify(o.data));
      if (o.seed) o.seed(e, w);
    }
  });
  return { env, plugin, w, layout: () => env.app.workspace.trigger("layout-change") };
}

function hosts(view) {
  return [
    view.containerEl.querySelector(".cm-scroller"),
    view.containerEl.querySelector(".markdown-preview-view.markdown-rendered")
  ];
}
function bands(view) {
  return Array.from(view.containerEl.querySelectorAll(".tufte-banner"));
}
function imageOf(view) {
  const all = bands(view).map((b) => b.style.getPropertyValue("--tufte-banner-image"));
  ok(all.every((u) => u === all[0]), "both modes show the same image");
  return all[0];
}
function shows(view, path, msg) {
  eq(bands(view).length, 2, msg + ": one band per mode");
  for (const h of hosts(view)) {
    ok(h.classList.contains("tufte-banner-host"), msg + ": the scroller is padded");
    eq(h.querySelectorAll(":scope > .tufte-banner").length, 1, msg + ": the band is the scroller's own child");
  }
  eq(imageOf(view), 'url("app://vault/' + path + '?1")', msg + ": the image");
}
function bare(view, msg) {
  eq(bands(view).length, 0, msg + ": no band");
  for (const h of hosts(view)) {
    ok(!h.classList.contains("tufte-banner-host"), msg + ": no class, so no gap");
    ok(!h.hasAttribute("style"), msg + ": no inline variables");
  }
}

module.exports = async function t16() {
  let cases = 0;
  const Banner = load.loadPluginClass("banner", makeEnv());
  const parse = Banner.parseValue;

  // ======================================================================
  // A. the value
  // ======================================================================
  {
    const at = (x, y, repeat) => ({ x, y, repeat: !!repeat });
    const none = at(0, 0);
    const vault = (path, o) => Object.assign({ paths: [path] }, o || none);
    const web = (url, o) => Object.assign({ url }, o || none);
    const accepted = [
      ["[[image.webp]]", vault("image.webp")],
      ["![[image.webp]]", vault("image.webp")],
      ["  [[image.webp]]  ", vault("image.webp")],
      ["[[a/image.webp|20]]", vault("a/image.webp", at(0, 20))],
      ["[[a/image.webp|20x30]]", vault("a/image.webp", at(20, 30))],
      ["[[a/image.webp|-20x-30]]", vault("a/image.webp", at(-20, -30))],
      ["[[a/image.webp|20x30,repeat]]", vault("a/image.webp", at(20, 30, true))],
      ["[[a/image.webp|repeat]]", vault("a/image.webp", at(0, 0, true))],
      ["[[a/image.webp|20 x 30, repeat]]", vault("a/image.webp", at(20, 30, true))],
      ["[[a/image.webp|a repeated pattern 3]]", vault("a/image.webp")],
      ["[text](a/image.webp)", vault("a/image.webp")],
      ["[20x30](a/image.webp)", vault("a/image.webp", at(20, 30))],
      ["![](a/image.webp)", vault("a/image.webp")],
      ["![](<a/my image.webp>)", vault("a/my image.webp")],
      ["![](a/image (1).webp)", vault("a/image (1).webp")],
      ["![](a/my%20image.webp)", { paths: ["a/my%20image.webp", "a/my image.webp"], x: 0, y: 0, repeat: false }],
      ["a/image.webp", vault("a/image.webp")],
      ["image.webp", vault("image.webp")],
      ["<https://example.com/a.png>", web("https://example.com/a.png")],
      ["https://example.com/a.png", web("https://example.com/a.png")],
      ["http://example.com/a.png", web("http://example.com/a.png")],
      ["https://example.com/photo?id=1", web("https://example.com/photo?id=1")],
      ["https://example.com/a.png#20x30,repeat", web("https://example.com/a.png", at(20, 30, true))],
      ["https://example.com/a.svg#icon", web("https://example.com/a.svg#icon")],
      ["![20x30](https://example.com/a.png)", web("https://example.com/a.png", at(20, 30))],
      ["[[https://example.com/a.png|20]]", web("https://example.com/a.png", at(0, 20))],
      ["obsidian://open?vault=V&file=a%2Fmy%20image.webp", vault("a/my image.webp")],
      ["obsidian://open?vault=V&file=a%2Fimage.webp#20x30", vault("a/image.webp", at(20, 30))],
      ["<obsidian://open?file=image.webp>", vault("image.webp")],
      [["[[image.webp]]", "[[other.webp]]"], vault("image.webp")],
      [[["image.webp"]], vault("image.webp")]
    ];
    for (const [value, expected] of accepted) deepEq(parse(value), expected, "accepted: " + JSON.stringify(value));
    cases += accepted.length;

    const refused = [
      "file:///etc/passwd.png",
      "FILE:///etc/a.png",
      "[[file:///etc/a.png]]",
      "![](file:///etc/a.png)",
      "file%3A%2F%2F%2Fetc%2Fa.png#",
      "javascript:alert(1)",
      "JavaScript:alert(1)//a.png",
      "java\nscript:alert(1)",
      "data:image/png;base64,AAAA",
      "<data:image/svg+xml,<svg/>>",
      "blob:https://example.com/1",
      "app://local/etc/a.png",
      "ftp://example.com/a.png",
      "//host/share/a.png",
      "\\\\host\\share\\a.png",
      "C:\\a.png",
      "%5C%5Chost%5Cshare%5Ca.png\u0000",
      "obsidian://open?file=file%3A%2F%2F%2Fetc%2Fa.png",
      "obsidian://open?file=https%3A%2F%2Fexample.com%2Fa.png",
      "obsidian://open?file=%5C%5Chost%5Ca.png",
      "obsidian://open?vault=V",
      "obsidian://advanced-uri?file=a.png",
      "https://",
      "",
      "   ",
      null,
      undefined,
      20,
      true,
      {},
      [],
      [null],
      [20, "image.webp"],
      new Date(0)
    ];
    for (const value of refused) {
      const parsed = parse(value);
      // A percent-encoded address survives as a (harmless) literal file name;
      // its decoded form must not.
      const left = parsed ? parsed.paths || [parsed.url] : [];
      ok(left.every((p) => /^[^:\\]*%[^:\\]*$/.test(p)), "refused: " + JSON.stringify(value) + " → " + JSON.stringify(left));
    }
    cases += refused.length;
  }

  // ======================================================================
  // B. the CSS url
  // ======================================================================
  {
    eq(Banner.cssUrl("app://x/a.png?1"), 'url("app://x/a.png?1")', "an ordinary address is left alone");
    const nasty = 'a"b\\c\nd(e)f\'g';
    eq(
      Banner.cssUrl(nasty),
      'url("a\\22 b\\5c c\\a d\\28 e\\29 f\\27 g")',
      "quotes, backslashes, newlines and parentheses are escaped"
    );
    const body = Banner.cssUrl('x");} body{display:none} /*').slice(5, -2);
    ok(!/["()\n]/.test(body), "nothing can close the token");
    cases += 3;
  }

  // ======================================================================
  // C. drawing
  // ======================================================================
  {
    let one, two, side, pop, plain, gone;
    const other = new JSDOM("<!doctype html><body></body>").window.document;
    const { env, plugin, w } = await world({
      seed(e, m) {
        m.add("img/a.webp");
        m.add("img/b (1).png");
        m.add("a.md");
        one = m.open(m.note("One.md", { banner: "[[img/a.webp|20x30,repeat]]" }));
        two = m.open(m.note("Two.md", { banner: "b (1).png" }));
        side = m.open(m.note("One.md", { banner: "[[img/a.webp|20x30,repeat]]" }));
        pop = m.open(m.note("Two.md", { banner: "b (1).png" }), { doc: other });
        plain = m.open(m.note("Plain.md", { title: "x" }));
        gone = m.open(m.note("Gone.md", { banner: "[[missing.png]]" }));
        m.leaves.push({ view: { file: m.files.get("One.md"), contentEl: e.document.createElement("div") } });
      }
    });
    shows(one, "img/a.webp", "first view");
    shows(side, "img/a.webp", "the same note in another pane");
    eq(imageOf(two), 'url("app://vault/img/b%20\\28 1\\29 .png?1")', "a second note, found by bare name, escaped");
    eq(bands(pop).length, 2, "a popout window");
    ok(bands(pop).every((b) => b.ownerDocument === other), "the popout's bands belong to its own document");
    bare(plain, "no property");
    bare(gone, "an image that does not exist");
    eq(env.document.querySelectorAll("[data-embed] .tufte-banner, [data-embed].tufte-banner-host").length, 0, "embedded notes get nothing");
    const band = bands(one)[0];
    eq(band.style.getPropertyValue("--tufte-banner-x"), "20px", "x offset");
    eq(band.style.getPropertyValue("--tufte-banner-y"), "30px", "y offset");
    ok(band.classList.contains("is-repeating") && band.classList.contains("is-faded"), "repeat and fade");
    ok(!bands(two)[0].classList.contains("is-repeating"), "no repeat by default");
    deepEq(VARS.map((v) => hosts(one)[0].style.getPropertyValue(v)), ["240px", "0px", "8px", "8px"], "default measurements");
    cases += 10;

    // Files that are not images, and a file outside the vault.
    for (const value of ["[[a.md]]", "file:///etc/a.png", "[[file:///etc/a.png]]", "../a.md", 7, { a: 1 }]) {
      w.notes["One.md"] = { banner: value };
      w.meta.trigger("changed", w.files.get("One.md"));
      bare(one, "refused in a note: " + JSON.stringify(value));
      cases += 1;
    }
    ok(w.calls.every((p) => !/^[a-z]+:|\\/i.test(p)), "no address reached getAbstractFileByPath");

    // A web address is handed to the browser as it is.
    w.notes["One.md"] = { banner: "https://example.com/a.png?s=(1)" };
    w.meta.trigger("changed", w.files.get("One.md"));
    eq(imageOf(one), 'url("https://example.com/a.png?s=\\28 1\\29 ")', "an external image");
    eq(env.registries.notices.length, 0, "no notices");
    plugin.unload();
    cases += 2;
  }

  // ======================================================================
  // D. updates
  // ======================================================================
  {
    let one, two;
    const { env, plugin, w, layout } = await world({
      seed(e, m) {
        m.add("a.webp");
        m.add("b.webp");
        one = m.open(m.note("One.md", { banner: "[[a.webp]]" }));
        two = m.open(m.note("Two.md", {}));
      }
    });
    // Metadata, in a view that is not the active one; other notes do nothing.
    w.notes["Two.md"] = { banner: "[[b.webp]]" };
    w.meta.trigger("changed", w.add("Elsewhere.md"));
    bare(two, "a change in a note that is not open");
    w.meta.trigger("changed", w.files.get("Two.md"));
    shows(two, "b.webp", "metadata change");

    // Nothing is rebuilt when nothing changed.
    const kept = bands(one)[0];
    layout();
    ok(bands(one)[0] === kept, "an unchanged band is left alone");

    // Another note in the same view, and back.
    one.file = w.note("Plain.md", {});
    env.app.workspace.trigger("file-open", one.file);
    bare(one, "a note without a banner opens");
    one.file = w.files.get("Two.md");
    env.app.workspace.trigger("file-open", one.file);
    shows(one, "b.webp", "a note with a banner opens");

    // Mode switch: the app may build a mode's DOM anew.
    const old = hosts(two)[1];
    const fresh = old.cloneNode(false);
    fresh.className = "markdown-preview-view markdown-rendered";
    fresh.removeAttribute("style");
    old.replaceWith(fresh);
    two.containerEl.setAttribute("data-mode", "preview");
    layout();
    shows(two, "b.webp", "mode switch");
    eq(plugin.drawn.size, 4, "the scroller that was replaced is forgotten");
    cases += 6;

    // The image file: deleted, created, renamed.
    const file = w.files.get("b.webp");
    w.files.delete("b.webp");
    w.vault.trigger("delete", file);
    await env.settle();
    bare(one, "image deleted");
    bare(two, "image deleted (second view)");
    w.vault.trigger("create", w.add("b.webp"));
    await env.settle();
    shows(one, "b.webp", "image created");
    w.files.delete("b.webp");
    w.add("c.webp");
    w.notes["Two.md"] = { banner: "[[c.webp]]" };
    w.vault.trigger("rename", w.files.get("c.webp"), "b.webp");
    await env.settle();
    shows(two, "c.webp", "image renamed");
    cases += 4;

    // An image that does not load: no band until the note is opened again.
    plugin.probes.get(two).img.onerror();
    bare(two, "the image did not load");
    layout();
    bare(two, "…and is not tried again on every layout change");
    shows(one, "c.webp", "the other view decides for itself");
    two.file = w.files.get("Plain.md");
    layout();
    two.file = w.files.get("Two.md");
    layout();
    shows(two, "c.webp", "tried again when the note is reopened");
    // A failure reported late, for an image no longer shown, is ignored.
    const late = plugin.probes.get(two).img;
    w.add("d.webp");
    w.notes["Two.md"] = { banner: "[[d.webp]]" };
    w.meta.trigger("changed", two.file);
    late.onerror();
    shows(two, "d.webp", "a late failure of the previous image");
    cases += 4;

    // A file without a date gets a new address on every call. It is still one
    // image: asked for once, and after a failure not again.
    let calls = 0;
    const address = env.app.vault.getResourcePath;
    env.app.vault.getResourcePath = (f) => (f.stat && f.stat.mtime ? address(f) : "app://vault/" + f.path + "?" + ++calls);
    w.add("undated.webp").stat = { mtime: 0 };
    w.notes["Two.md"] = { banner: "[[undated.webp]]" };
    w.meta.trigger("changed", two.file);
    const undated = plugin.probes.get(two).img;
    const band = hosts(two)[0].querySelector(".tufte-banner").getAttribute("style");
    layout();
    ok(calls > 1, "the address was asked for again");
    ok(plugin.probes.get(two).img === undated, "an undated image is not loaded again on a refresh");
    eq(hosts(two)[0].querySelector(".tufte-banner").getAttribute("style"), band, "…and its band is left as it is");
    undated.onerror();
    bare(two, "an undated image that did not load");
    layout();
    ok(plugin.probes.get(two).img === undated, "…is not tried again");
    env.app.vault.getResourcePath = address;
    w.notes["Two.md"] = { banner: "[[d.webp]]" };
    w.meta.trigger("changed", two.file);
    shows(two, "d.webp", "a dated image again");
    cases += 5;

    // A closed leaf is let go.
    w.leaves.shift();
    layout();
    eq(plugin.drawn.size, 2, "a closed view is forgotten");
    bare(one, "a closed view");
    // A scrolled note keeps its place when the space above it changes.
    const host = hosts(two)[0];
    Object.defineProperty(host.querySelector(".cm-sizer"), "offsetTop", {
      get: () => (host.classList.contains("tufte-banner-host") ? 208 : 32)
    });
    let measured = 0;
    two.editor = { cm: { requestMeasure: () => measured++ } };
    host.scrollTop = 1000;
    w.notes["Two.md"] = {};
    w.meta.trigger("changed", two.file);
    eq(host.scrollTop, 824, "band removed: the text stays where it was");
    w.notes["Two.md"] = { banner: "d.webp" };
    w.meta.trigger("changed", two.file);
    eq(host.scrollTop, 1000, "band drawn: the text stays where it was");
    eq(measured, 2, "the editor re-measures");
    cases += 3;
  }

  // ======================================================================
  // E. other banner plugins
  // ======================================================================
  for (const id of ["simple-banner", "pretty-properties", "obsidian-banners", "banners-reloaded", "pexels-banner"]) {
    let view;
    const { env, plugin, layout } = await world({
      seed(e, m) {
        m.add("a.webp");
        view = m.open(m.note("One.md", { banner: "a.webp" }));
        e.app.plugins.enabledPlugins.add(id);
        e.app.plugins.manifests = { [id]: { id, name: "The " + id } };
      }
    });
    bare(view, id + " enabled");
    const tab = env.registries.settingTabs[0];
    tab.display();
    ok(
      tab.containerEl.querySelector(".tufte-banner-conflict").textContent.endsWith(": The " + id),
      id + ": the settings name it"
    );
    env.app.plugins.enabledPlugins.delete(id);
    layout();
    shows(view, "a.webp", id + " disabled");
    tab.display();
    eq(tab.containerEl.querySelector(".tufte-banner-conflict"), null, id + ": the line is gone");
    env.app.plugins.enabledPlugins.add(id);
    layout();
    bare(view, id + " enabled again");
    env.app.plugins.manifests = {};
    layout();
    shows(view, "a.webp", id + " listed but not installed");
    eq(env.registries.notices.length, 0, id + ": no notices");
    plugin.unload();
    cases += 1;
  }

  // ======================================================================
  // F. settings
  // ======================================================================
  {
    let view;
    const { env, plugin, w } = await world({
      data: { property: "  cover ", height: 9999, noteOffset: "x", radius: null, padding: 12.4, fade: "no" },
      seed(e, m) {
        m.add("a.webp");
        view = m.open(m.note("One.md", { cover: "a.webp", banner: "b.webp" }));
      }
    });
    deepEq(
      plugin.settings,
      { property: "cover", height: 1000, noteOffset: 0, radius: 8, padding: 12, fade: true, imported: false },
      "stored settings are sanitized"
    );
    shows(view, "a.webp", "a configured property name");
    const tab = env.registries.settingTabs[0];
    tab.display();
    await env.settle();
    const named = (name) =>
      env.registries.settings.filter((s) => s.name === name && tab.containerEl.contains(s.settingEl)).pop();
    eq(named("Import from Simple Banner"), undefined, "no import button without Simple Banner's file");
    await named("Height").components[0].fireChange("300");
    eq(hosts(view)[1].style.getPropertyValue("--tufte-banner-height"), "300px", "height applies live");
    await named("Height").components[0].fireChange("3");
    eq(plugin.settings.height, 300, "a number still being typed is not applied");
    named("Height").components[0].inputEl.dispatchEvent(new env.window.Event("change"));
    eq(named("Height").components[0].getValue(), "300", "…and the field returns to the value in use");
    await named("Fade").components[0].fireChange(false);
    ok(!bands(view)[0].classList.contains("is-faded"), "fade applies live");
    await named("Property name").components[0].fireChange("");
    eq(plugin.settings.property, "banner", "an empty name means the default");
    bare(view, "the other property names a missing image");
    eq(JSON.parse(env.adapter.__text(DATA)).height, 300, "persisted");
    ok(env.adapter.__writeLog.every((l) => !l.path.endsWith(".md")), "only the module's own data is written");
    w.notes["One.md"] = { banner: "a.webp" };
    cases += 9;

    // The import.
    env.adapter.__seed(
      SIMPLE_DATA,
      JSON.stringify({
        desktop: { height: 180, noteOffset: -10, bannerRadius: [4, 5, 6, 7], bannerPadding: 0, bannerFade: true },
        properties: { image: "Hero" }
      })
    );
    const before = env.adapter.__text(SIMPLE_DATA);
    w.notes["One.md"] = { Hero: "a.webp" };
    tab.display();
    await env.settle();
    ok(named("Import from Simple Banner"), "the button is there when the file is");
    await named("Import from Simple Banner").components[0].clickCb();
    await env.settle();
    deepEq(
      plugin.settings,
      { property: "Hero", height: 180, noteOffset: 0, radius: 4, padding: 0, fade: true, imported: true },
      "the desktop measurements and the property name are taken over"
    );
    shows(view, "a.webp", "drawn from the imported property");
    ok(tab.containerEl.textContent.includes("Imported from Simple Banner."), "the outcome is shown");
    eq(named("Import from Simple Banner"), undefined, "the button is offered once");
    eq(env.adapter.__text(SIMPLE_DATA), before, "Simple Banner's file is untouched");
    // It applies its offset only with autohide on.
    const theirs = JSON.parse(before);
    theirs.properties.autohide = true;
    env.adapter.__seed(SIMPLE_DATA, JSON.stringify(theirs));
    await plugin.importSimpleBanner();
    eq(plugin.settings.noteOffset, -10, "the offset is taken over where it was in effect");
    cases += 6;
  }
  for (const text of ["not json", "null", "[]", '{"desktop":5}']) {
    const { env, plugin } = await world({ seed: (e) => e.adapter.__seed(SIMPLE_DATA, text) });
    eq(await plugin.importSimpleBanner(), false, "unreadable: " + text);
    eq(plugin.settings.imported, false, "…so the button stays");
    eq(env.adapter.__has(DATA), false, "…and nothing is saved");
    cases += 1;
  }

  // ======================================================================
  // G. unload
  // ======================================================================
  {
    let view, html;
    const { env, plugin, w, layout } = await world({
      seed(e, m) {
        m.add("a.webp");
        view = m.open(m.note("One.md", { banner: "a.webp" }));
        html = view.containerEl.outerHTML;
      }
    });
    shows(view, "a.webp", "before unload");
    w.vault.trigger("rename", w.files.get("a.webp"), "z.webp"); // a refresh is pending
    plugin.unload();
    await env.settle();
    layout();
    eq(view.containerEl.outerHTML, html, "the view's DOM is exactly what it was");
    eq(env.registries.workspaceEvents.length + w.vault.handlers.length + w.meta.handlers.length, 0, "no subscription left");
    cases += 2;
  }
  {
    // Layout-ready fires after the unload.
    let view;
    const { plugin, w } = await world({
      queueLayoutReady: true,
      seed(e, m) {
        m.add("a.webp");
        view = m.open(m.note("One.md", { banner: "a.webp" }));
      }
    });
    bare(view, "nothing before the layout is ready");
    plugin.unload();
    w.ready.forEach((cb) => cb());
    bare(view, "nothing after an unload");
    eq(w.vault.handlers.length, 0, "no late subscription");
    cases += 1;
  }

  // ======================================================================
  // H. in the Suite
  // ======================================================================
  {
    let view;
    const { env, plugin } = await loadSuite({
      seed(e) {
        const m = model(e);
        m.add("a.webp");
        view = m.open(m.note("One.md", { banner: "a.webp" }));
      }
    });
    eq(plugin.isModuleEnabled("banner"), true, "banner is on by default");
    eq(plugin.loadedSubs[plugin.loadedSubs.length - 1].manifest.id, "tufte-banner", "banner loads last");
    shows(view, "a.webp", "drawn by the Suite");
    const sub = plugin.loadedSubs[plugin.loadedSubs.length - 1];
    await sub.setSettings({ height: 200 });
    eq(JSON.parse(env.adapter.__text(SUITE_DATA)).banner.height, 200, "stored under the Suite's banner key");
    eq(env.adapter.__has(DATA), false, "nothing is written into a standalone folder");
    await plugin.setModuleEnabled("banner", false);
    await env.settle();
    bare(view, "module off");
    await plugin.setModuleEnabled("banner", true);
    await env.settle();
    shows(view, "a.webp", "module on again");
    eq(hosts(view)[0].style.getPropertyValue("--tufte-banner-height"), "200px", "with its setting");
    plugin.unload();
    bare(view, "Suite unloaded");
    cases += 5;
  }

  return cases + " cases";
};

# Tufte Suite

![Obsidian Plugin](https://img.shields.io/badge/Obsidian-Plugin-7B2FBF) ![license MIT](https://img.shields.io/badge/license-MIT-4C9A2A) ![Dark & Light Supported](https://img.shields.io/badge/Dark_%26_Light-Supported-C9A227) ![Mobile Supported](https://img.shields.io/badge/Mobile-Supported-1E88C7)

The companion plugin for the [**Tufte for Obsidian**](https://github.com/PleiadesM/TufteObsidian) theme — sidenotes, figures, inline typography, rendered backlinks, a two-panel workspace, and pins and icons for the file explorer in a single install, each switchable on its own.

This replaces the four separate plugins (Tufte Sidenotes, Tufte Figures, Tufte Inline, Tufte Backlinks). Their code lives on here as four of the Suite's six modules; the standalone repositories are archived and no longer updated. The other two modules, Roam Research Sidebar Mode and Explorer Pins and Icons, were written for the Suite and were never released as separate plugins.

## The six modules

| Module | What it does |
|---|---|
| **Tufte Sidenotes** | Renders `[^…]` footnotes and `[!sidenote]` / `[!marginnote]` callouts as true sidenotes in the margin gutter (Reading view), keeping the editor single-column. Marginalia collapse to tap-to-reveal on narrow panes. |
| **Tufte Figures** | Drop or paste an image to compose column, full-width, and margin figures with proper captions; multi-image rows; an image-quilt generator; click-to-enlarge; auto-numbered clickable references. |
| **Tufte Inline** | Inline shorthands, in Reading view *and* Live Preview: `^^text^^` small-caps openers, `&&text&&` italic run-ins, `@@字@@` two-line CJK drop caps. |
| **Tufte Backlinks** | Renders Linked and Unlinked mention snippets as formatted Markdown — headings at body size, the backlink reference itself bold, underlined, accent red. Search is left untouched. |
| **Roam Research Sidebar Mode** | *Off by default.* A layout after Roam Research: the main area holds at most a main panel and one sidebar panel, at 6 : 4 by default; any further split opens as a tab in the sidebar panel, and Cmd/Ctrl + Shift + Click opens a note there. Stacked tabs become flat bars from top to bottom, and the sidebar panel stacks itself once it holds two tabs; a click on the open page's own bar folds it. A button at the end of the main panel's tab strip (and a command) hides and shows the sidebar panel, and one command hides both of Obsidian's sidebars. On phones, which have no splits, only that last command applies. |
| **Explorer Pins and Icons** | Right-click a file or folder in the file explorer to pin it to the top of its folder or to give it an icon and a color. Pinned rows sort first within their folder, are set one size larger, and are followed by a gap. Icons come from Obsidian's built-in icon set or an emoji; colors are seven named inks or a custom color. Two commands pin or unpin the current file and set its icon, and a button in the module's settings imports the pins and icons of the File Explorer++ and Iconize plugins. |

Every module can be turned off individually in **Settings → Tufte Suite**, so installing the Suite never forces a feature on you. Roam Research Sidebar Mode starts off and must be turned on there; the other five start on. Tufte Figures' own settings (drop interception, label prefix, quilt output folder) live in that same tab, as do the sidebar panel's width and the explorer import.

The plugin renders the structure; the [Tufte theme](https://github.com/PleiadesM/TufteObsidian) supplies the typography. Tufte Sidenotes and Tufte Figures stay dormant unless the Tufte theme is active; the other four modules do not check the theme.

## Install

Tufte Suite is in Obsidian's community plugin directory: Settings → Community plugins → *Browse* → search **Tufte Suite** → Install → Enable. (Or open `obsidian://show-plugin?id=tufte-suite`.) The theme it accompanies is in the community themes directory as **Tufte** (`obsidian://show-theme?name=Tufte`).

Manual install still works: download `main.js`, `manifest.json`, and `styles.css` from the [latest release](../../releases/latest), put all three in `YourVault/.obsidian/plugins/tufte-suite/`, then Settings → Community plugins → enable **Tufte Suite**.

### Coming from the four standalone plugins

**Disable Tufte Sidenotes, Tufte Figures, Tufte Inline, and Tufte Backlinks before enabling the Suite** — running both renders everything twice. The Suite shows a notice if it detects one still enabled.

Nothing else is required. On first load the Suite imports each standalone plugin's settings and copies your existing image-quilt store into its own folder, reading the old folders without writing to them, so uninstalling the four is safe afterwards. Command IDs are unchanged (`tufte-figures:insert-figure` and friends), so hotkeys you had bound keep working.

## Requirements

- Obsidian 1.4.0 or newer.
- Desktop and mobile. No network access, no telemetry, no build step to install.

## How this plugin is built

`main.js` is **generated**, and the six modules are kept as real, separate sources under [`src/modules/`](src/modules). The build embeds each module's `main.js` byte-for-byte inside a CommonJS factory wrapper, then appends the Suite runtime that loads them as sub-plugins:

```bash
node build-tufte-suite.js
```

Do not hand-edit `main.js` — edit the module under `src/modules/<id>/` and rebuild. The build refuses to run if the embedded bytes would not match their source, so the bundle can never silently drift from the modules it claims to contain. There is exactly one deliberate deviation from verbatim embedding: Tufte Figures' quilt-store path, rewritten to live under the Suite's own folder. `styles.css` is the modules' stylesheets concatenated in load order (Tufte Inline has none — its styling belongs to the theme).

Module load order — backlinks, figures, inline, sidenotes — is load-bearing rather than cosmetic: sidenotes and figures both register capture-phase document handlers and both claim `marginnote` callouts, and this order reproduces the behavior the four standalone plugins had. The two Suite-era modules load last, Roam Research Sidebar Mode and then Explorer Pins and Icons; neither registers a post-processor, so neither changes the order of anything above it.

### Tests

An equivalence harness runs each of the four original modules twice — once standalone, once through the Suite — in two isolated fake-Obsidian environments built on jsdom, and requires the rendered DOM to come out byte-identical. The two Suite-era modules have no standalone version to match, so their tests run them against models of the Obsidian internals they wrap:

```bash
cd tests
npm install
node run-all.js
```

Fourteen groups cover rendered output, command identity, registration and event ordering, settings import and persistence, the settings tab, module toggles, the unload cascade, typefaces, localization, and the two Suite-era modules. See [`tests/README.md`](tests/README.md) for what the harness stubs and what it deliberately cannot reach (CodeMirror Live Preview decorations, canvas quilt generation, and real drag-and-drop need a human in Obsidian).

## Credits

Built alongside the [Tufte for Obsidian](https://github.com/PleiadesM/TufteObsidian) theme, adapted from [Tufte CSS](https://edwardtufte.github.io/tufte-css/) and Edward Tufte's book design.

## License

[MIT](LICENSE) © 2026 Daocheng Lin.

## Changelog

- **1.4.0** (2026-11-28)
  - Add Roam Research Sidebar Mode, off by default
  - Add Explorer Pins and Icons, on by default
  - Pin files and folders to the top of their folder
  - Give any file or folder an icon and a color
  - Import pins and icons from File Explorer++ and Iconize
  - Pair with theme Tufte 1.23.0
- **1.3.1** (2026-11-03)
  - Sidenote numbers print raised in PDF exports
  - Pair with theme Tufte 1.22.0
- **1.3.0** (2026-08-29)
  - Now, the Suite speaks 44 languages
  - Add companion typefaces for 19 scripts, Japanese included
  - Reorder companion scripts to pick Han character shapes
  - Fix a Reading-view figure showing the previous image
  - Pair with theme Tufte 1.19.0
- **1.2.0** (2026-08-14)
  - Now, the whole Suite speaks Chinese
  - Unify the figure modal's tabs with the settings tab bar
  - Pair with theme Tufte 1.18.0
- **1.1.0** (2026-08-14)
  - Add the Typefaces settings: Latin and Chinese faces and weights
  - Add pickers for installed system fonts
  - Requires theme Tufte 1.17.0
- **1.0.2** (2026-08-14)
  - Fix figure captions overlapping sidenotes
  - Align the left edges of margin content
- **1.0.1** (2026-08-11)
  - Inline shorthands now survive nested markup
- **1.0.0** (2026-08-05)
  - First release: the four Tufte plugins bundled as switchable modules

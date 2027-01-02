# Tufte Suite

![Obsidian Plugin](https://img.shields.io/badge/Obsidian-Plugin-7B2FBF) ![license MIT](https://img.shields.io/badge/license-MIT-4C9A2A) ![Dark & Light Supported](https://img.shields.io/badge/Dark_%26_Light-Supported-C9A227) ![Mobile Supported](https://img.shields.io/badge/Mobile-Supported-1E88C7)

The companion plugin for the [**Tufte for Obsidian**](https://github.com/PleiadesM/TufteObsidian) theme — sidenotes, figures, inline typography, rendered backlinks, a two-panel workspace, pins and icons for the file explorer, a progress bar for properties, and a banner image for any note in a single install, each switchable on its own.

This replaces the four separate plugins (Tufte Sidenotes, Tufte Figures, Tufte Inline, Tufte Backlinks). Their code lives on here as four of the Suite's eight modules; the standalone repositories are archived and no longer updated. The other four modules, Roam Research Sidebar Mode, Explorer Pins and Icons, Progress Property, and Note Banner, were written for the Suite and were never released as separate plugins.

## The eight modules

| Module | What it does |
|---|---|
| **Tufte Sidenotes** | Renders `[^…]` footnotes and `[!sidenote]` / `[!marginnote]` callouts as true sidenotes in the margin gutter (Reading view), keeping the editor single-column. A sidenote stands level with the line that holds its number, a margin note with the first line of its paragraph, and crowded notes stack downward. Marginalia collapse to tap-to-reveal on narrow panes. |
| **Tufte Figures** | Drop or paste an image to compose column, full-width, and margin figures with proper captions; multi-image rows; an image-quilt generator; click-to-enlarge; auto-numbered clickable references. |
| **Tufte Inline** | Inline shorthands, in Reading view *and* Live Preview: `^^text^^` small-caps openers, `&&text&&` italic run-ins, `@@字@@` two-line CJK drop caps. |
| **Tufte Backlinks** | Renders Linked and Unlinked mention snippets as formatted Markdown — headings at body size, the backlink reference itself bold, underlined, accent red. Search is left untouched. |
| **Roam Research Sidebar Mode** | *Off by default.* A layout after Roam Research: the main area holds at most a main panel and one sidebar panel, at 6 : 4 by default; any further split opens as a tab in the sidebar panel, and Cmd/Ctrl + Shift + Click opens a note there, search results of the Omnisearch plugin included. Stacked tabs become flat bars from top to bottom, and the sidebar panel stacks itself once it holds two tabs; a click on the open page's own bar folds it. A button at the end of the main panel's tab strip (and a command) hides and shows the sidebar panel, and one command hides both of Obsidian's sidebars. On phones, which have no splits, only that last command applies. |
| **Explorer Pins and Icons** | Right-click a file or folder in the file explorer to pin it to the top of its folder or to give it an icon and a color. Pinned rows sort first within their folder, are set one size larger, and are followed by a gap. Icons come from Obsidian's built-in icon set or an emoji; colors are seven named inks or a custom color. Two commands pin or unpin the current file and set its icon, and a button in the module's settings imports the pins and icons of the File Explorer++ and Iconize plugins. |
| **Progress Property** | Adds a property type, Progress. A property given that type holds a number from 0 to 100 and is drawn as a bar: a hairline rule, a heavier line for the part done, a dot at each milestone (every 25% by default, or every 20% or 10%), and the percentage after it; at 100% the line, the dots and the figure take the accent color. In a note's Properties panel and in a Bases table the bar is set by dragging it or with the arrow keys, and a drag catches on a milestone when it comes close (this can be turned off); Bases cards, list and kanban views show the same bar read-only. The note stores only the number, which is what Obsidian shows when the module is off. |
| **Note Banner** | Draws the image named in a note's `banner` property as a band across the top of the note, above the title and the properties, fading into the page, in Live Preview and Reading view. The value is a link to an image in the vault (`banner: "[[image.webp]]"`), a path, or a web address. The text of the link moves the image or repeats it: `"[[image.webp\|0x40]]"` puts it 0px to the right and 40px down, `"[[image.webp\|repeat]]"` tiles it. The property's name and the band's height, note offset, corner radius, side margins and fade are settings, and a button imports those of the Simple Banner plugin. The module does nothing until a note has the property, and draws nothing while Simple Banner, Pretty Properties or another banner plugin is enabled. |

Every module can be turned off individually in **Settings → Tufte Suite**, so installing the Suite never forces a feature on you. Roam Research Sidebar Mode starts off and must be turned on there; the other seven start on. Tufte Figures' own settings (drop interception, label prefix, quilt output folder) live in that same tab, as do the sidebar panel's width, the explorer import, the progress bar's milestones and snapping, and the banner's property and measurements.

The plugin renders the structure; the [Tufte theme](https://github.com/PleiadesM/TufteObsidian) supplies the typography. Tufte Sidenotes and Tufte Figures stay dormant unless the Tufte theme is active; the other six modules do not check the theme.

## Install

Tufte Suite is in Obsidian's community plugin directory: Settings → Community plugins → *Browse* → search **Tufte Suite** → Install → Enable. (Or open `obsidian://show-plugin?id=tufte-suite`.) The theme it accompanies is in the community themes directory as **Tufte** (`obsidian://show-theme?name=Tufte`).

Manual install still works: download `main.js`, `manifest.json`, and `styles.css` from the [latest release](../../releases/latest), put all three in `YourVault/.obsidian/plugins/tufte-suite/`, then Settings → Community plugins → enable **Tufte Suite**.

### Coming from the four standalone plugins

**Disable Tufte Sidenotes, Tufte Figures, Tufte Inline, and Tufte Backlinks before enabling the Suite** — running both renders everything twice. The Suite shows a notice if it detects one still enabled.

Nothing else is required. On first load the Suite imports each standalone plugin's settings and copies your existing image-quilt store into its own folder, reading the old folders without writing to them, so uninstalling the four is safe afterwards. Command IDs are unchanged (`tufte-figures:insert-figure` and friends), so hotkeys you had bound keep working.

### Coming from File Explorer++ and Iconize

Explorer Pins and Icons can copy the pins of File Explorer++ and the icons of Iconize, so the two plugins can be retired without setting everything up again.

1. In **Settings → Tufte Suite**, under **Explorer Pins and Icons**, find **Import from File Explorer++ and Iconize** and click **Import**. The result lists how many pins and icons were imported.
2. Turn off Iconize. In File Explorer++, turn off its pinning, or the whole plugin.
3. Reload Obsidian. Both plugins leave their icons and pin glyphs in the file explorer after they are turned off, until the window is reloaded.

The import only reads: it changes neither plugin's settings nor its data. It takes the pins that File Explorer++ defines by exact path, and the icons that are emoji or exist in Obsidian's built-in icon set; an icon from another icon pack cannot be imported and is listed in the result. The Suite has no hide filters, so if you use File Explorer++ to hide files, keep it and turn off only its pinning.

Until the three steps are done, the module hides the other plugin's icon or pin glyph on any row where it draws its own, so no row shows two marks, and both the import's result and the module's settings say which of the two plugins is still on. The right-click menu, however, shows each plugin's own items, some with the same wording (for example "Remove icon"), which is one more reason to finish the steps.

## Requirements

- Obsidian 1.4.0 or newer.
- Desktop and mobile. No telemetry, no build step to install. The only network access is for a banner whose property is a web address: that image is requested when the note opens, in every mode, as any web image is.

## How this plugin is built

`main.js` is **generated**, and the eight modules are kept as real, separate sources under [`src/modules/`](src/modules). The build embeds each module's `main.js` byte-for-byte inside a CommonJS factory wrapper, then appends the Suite runtime that loads them as sub-plugins:

```bash
node build-tufte-suite.js
```

Do not hand-edit `main.js` — edit the module under `src/modules/<id>/` and rebuild. The build refuses to run if the embedded bytes would not match their source, so the bundle can never silently drift from the modules it claims to contain. There is exactly one deliberate deviation from verbatim embedding: Tufte Figures' quilt-store path, rewritten to live under the Suite's own folder. `styles.css` is the modules' stylesheets concatenated in load order (Tufte Inline has none — its styling belongs to the theme).

Module load order — backlinks, figures, inline, sidenotes — is load-bearing rather than cosmetic: sidenotes and figures both register capture-phase document handlers and both claim `marginnote` callouts, and this order reproduces the behavior the four standalone plugins had. The four Suite-era modules load last, Roam Research Sidebar Mode, then Explorer Pins and Icons, then Progress Property, then Note Banner; none registers a post-processor, so none changes the order of anything above it.

### Tests

An equivalence harness runs each of the four original modules twice — once standalone, once through the Suite — in two isolated fake-Obsidian environments built on jsdom, and requires the rendered DOM to come out byte-identical. The four Suite-era modules have no standalone version to match, so their tests run them against models of the Obsidian internals they wrap:

```bash
cd tests
npm install
node run-all.js
```

Eighteen groups cover rendered output, command identity, registration and event ordering, settings import and persistence, the settings tab, module toggles, the unload cascade, typefaces, localization, the four Suite-era modules, the placement of notes level with their text, and the table borders switch. See [`tests/README.md`](tests/README.md) for what the harness stubs and what it deliberately cannot reach (CodeMirror Live Preview decorations, canvas quilt generation, and real drag-and-drop need a human in Obsidian).

## Credits

Built alongside the [Tufte for Obsidian](https://github.com/PleiadesM/TufteObsidian) theme, adapted from [Tufte CSS](https://edwardtufte.github.io/tufte-css/) and Edward Tufte's book design.

Note Banner is a rewrite based on [Simple Banner](https://github.com/eatcodeplay/obsidian-simple-banner) by Sandro Ducceschi (MIT license), which its author has archived.

## License

[MIT](LICENSE) © 2026 Daocheng Lin. Simple Banner, on which Note Banner is based, is © 2025 Sandro Ducceschi, also under the MIT license; its notice is in the module's folder, [`src/modules/tufte-banner/`](src/modules/tufte-banner).

## Changelog

- **1.6.3** (2027-01-01)
  - Live Preview no longer shows a figure's `^fig-N` line
  - The line returns while you edit the figure
  - Pair with theme Tufte 1.26.1
- **1.6.2** (2026-12-31)
  - Shorten the plugin's description to fit the directory's limit
- **1.6.1** (2026-12-30)
  - Cmd/Ctrl + Shift + Click opens Omnisearch results in the sidebar panel
- **1.6.0** (2026-12-30)
  - Add Note Banner, on by default
  - Name an image in a note's banner property to show it
  - Position or tile the image in the link text
  - Import Simple Banner's settings with one button
  - Sidenotes level with the line of their number
  - Margin notes level with the first line of their paragraph
  - Crowded notes stack downward
  - Figure captions no longer sit above images in narrow panes
  - Add a Table borders switch, off by default
  - Pair with theme Tufte 1.26.0
- **1.5.2** (2026-12-30)
  - Notes with a progress bar no longer keep other notes from opening
  - Rows no longer vanish from Bases tables with a progress bar
- **1.5.1** (2026-11-29)
  - Roam Research Sidebar Mode now comes on when Obsidian starts, where before it stayed off after a restart
- **1.5.0** (2026-11-28)
  - Add Progress Property, on by default
  - Set a property's type to Progress for a bar
  - Drag the bar, or use the arrow keys
  - A dot at each milestone; red at 100%
  - In the Properties panel and in Bases tables
  - Read-only in Bases cards, lists and boards
  - Pair with theme Tufte 1.24.0
- **1.4.1** (2026-11-28)
  - No double icons or pins beside File Explorer++ and Iconize
  - The import says which of the two is still on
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

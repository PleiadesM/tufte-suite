# Translating the Tufte Suite

The single source of truth for every user-visible string is the
`strings-*.json` files in this folder:

- `strings-figures.json` — the Tufte Figures module (commands, modal, settings, notices)
- `strings-sidenotes.json` — the Tufte Sidenotes commands
- `strings-inline.json` — the Tufte Inline commands
- `strings-roam.json` — Roam Research Sidebar Mode (its command and settings)
- `strings-explorer.json` — Explorer Pins and Icons (its menu items, commands, icon picker and settings)
- `strings-progress.json` — Progress Property (its property type name and settings)
- `strings-banner.json` — Note Banner (its settings)
- `strings-suite.json` — the Suite settings tab, Typefaces section and companion-script catalog

Each entry maps the **exact English literal** (the key — English is never
listed as a locale) to its translations:

```json
"Insert figure": { "zh": "插入图", "ja": "図を挿入", ... }
```

`locales.json` lists the locale codes the project ships; `build-l10n.js`
refuses to build unless **every** entry covers **every** listed locale.
Codes are Obsidian's own `localStorage("language")` tags (`zh-TW`, `pt-BR`,
`kh` for Khmer — Obsidian's tag, not ISO). Lookup at runtime is exact tag
first, then base language, then English.

## Rules

1. **Audience and register.** These strings sit in an Obsidian plugin's
   settings and commands, written for writers who care about typography.
   The English is precise, slightly bookish prose in the Tufte tradition —
   translate in the same register, using the language's own standard
   typographic vocabulary (the words its printers and type designers use
   for serif/sans, weight, cut, face).
2. **Never translate:** product names (Tufte, Tufte Suite, Obsidian,
   Roam Research, et-book, Cabin, Style Settings, Bases, File Explorer++, Iconize,
   Simple Banner,
   Lucide), font family names (Gill Sans,
   Songti SC, Hiragino Mincho ProN, Noto Serif JP, PT Serif, Amiri, …),
   file names (`data.json`), CSS tokens, and the inline marker syntax
   (`^^…^^`, `&&…&&`, `@@…@@`).
3. **Keep native glosses.** Keys like "Chinese — serif companion (宋体)"
   or "Japanese — sans companion (ゴシック)" carry a gloss in the script's
   own writing — translate the English around it and keep the gloss
   verbatim.
4. **Keep quoted literal examples** unchanged: 'Fig.' → 'Fig. 1.',
   `![[name.png]]`, weight numbers, pixel values.
5. **Obsidian UI paths** ("Settings → Appearance → Font") should use the
   names Obsidian's own translation uses for those menus in the target
   language, when known; otherwise translate naturally and keep the → arrows.
6. **Forbidden characters:** no backtick (`) and no `${` anywhere in a
   translation — the Suite runtime is emitted through a template literal
   and the generator refuses both.
7. **Traditional Chinese (`zh-TW`)** is its own translation: base it on the
   `zh` values but with Taiwan conventions and vocabulary (字型 not 字体,
   設定 not 设置, 預設 not 默认, 資料夾 not 文件夹), not a mechanical
   character conversion.
8. Punctuation follows the target language's own conventions (guillemets,
   corner brackets, RTL punctuation); em-dash asides may be recast as the
   language prefers.

## Workflow

1. Add or edit translations in the `strings-*.json` files (or stage a new
   locale as a flat `work/<code>.json` of key → translation and fold it in).
2. Add the locale code to `locales.json` if new.
3. Regenerate and rebuild:

```bash
node build-l10n.js && node build-tufte-suite.js
```

4. Run the test harness (t11 guards locale routing and companions coverage).

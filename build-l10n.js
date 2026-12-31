#!/usr/bin/env node
"use strict";

/*
 * Tufte Suite — l10n block generator.
 *
 * The single source of truth for every user-visible translation is the
 * l10n/strings-<name>.json files next to this script:
 *
 *   { "<exact English literal>": { "<locale>": "<translation>", ... }, ... }
 *
 * This script rewrites the generated TUFTE_L10N block in each owning file —
 * the string-bearing module main.js files and the Suite runtime inside
 * build-tufte-suite.js — between the markers
 *
 *   // TUFTE-L10N:BEGIN <name>
 *   // TUFTE-L10N:END <name>
 *
 * Run it after editing any strings JSON, then rebuild the Suite:
 *
 *   node build-l10n.js && node build-tufte-suite.js
 *
 * Like build-tufte-suite.js it is location-independent between the vault
 * (module folders are siblings of this script's folder) and the repo
 * (modules under src/modules/<id>/). Rules it enforces:
 *
 *  - l10n/locales.json lists the locale codes the project ships; every
 *    string entry must cover exactly that set (English lives in the key).
 *  - Locale keys are emitted lowercased ("zh-tw", "pt-br") — tt() lowercases
 *    the Obsidian localStorage("language") tag before lookup.
 *  - The Suite runtime is a template literal inside build-tufte-suite.js,
 *    so no translation may contain a backtick or "${" (validated here).
 *  - Emission is deterministic: JSON order in, one line per string out.
 */

const fs = require("fs");
const path = require("path");

const HERE = __dirname;

function moduleDir(id) {
  const repo = path.join(HERE, "src", "modules", id);
  if (fs.existsSync(repo)) return repo;
  return path.join(path.dirname(HERE), id);
}

const TARGETS = [
  { name: "figures", file: path.join(moduleDir("tufte-figures"), "main.js") },
  { name: "sidenotes", file: path.join(moduleDir("tufte-sidenotes"), "main.js") },
  { name: "inline", file: path.join(moduleDir("tufte-inline"), "main.js") },
  { name: "roam", file: path.join(moduleDir("tufte-roam-sidebar"), "main.js") },
  { name: "explorer", file: path.join(moduleDir("tufte-explorer"), "main.js") },
  { name: "progress", file: path.join(moduleDir("tufte-progress"), "main.js") },
  { name: "banner", file: path.join(moduleDir("tufte-banner"), "main.js") },
  // The Suite runtime is held INSIDE a template literal in the generator, so
  // its block's backslashes must be doubled — otherwise the literal decodes
  // JSON escapes like \" while emitting main.js and corrupts the output.
  { name: "suite", file: path.join(HERE, "build-tufte-suite.js"), templateLiteral: true }
];

const locales = JSON.parse(
  fs.readFileSync(path.join(HERE, "l10n", "locales.json"), "utf8")
);
if (!Array.isArray(locales.codes) || !locales.codes.length) {
  fail("l10n/locales.json must carry a non-empty codes array");
}
const expected = locales.codes.map((c) => String(c).toLowerCase());
const expectedSet = new Set(expected);
if (expectedSet.size !== expected.length) fail("duplicate codes in locales.json");

function fail(msg) {
  console.error("build-l10n: " + msg);
  process.exit(1);
}

function jsonEsc(s) {
  return JSON.stringify(String(s));
}

let totalStrings = 0;
let totalBytes = 0;

for (const target of TARGETS) {
  const jsonPath = path.join(HERE, "l10n", "strings-" + target.name + ".json");
  const strings = JSON.parse(fs.readFileSync(jsonPath, "utf8"));

  const lines = ["var TUFTE_L10N = {"];
  const keys = Object.keys(strings);
  keys.forEach((en, idx) => {
    const row = strings[en];
    if (!row || typeof row !== "object") {
      fail(target.name + ": entry is not an object: " + en);
    }
    const out = {};
    for (const code of Object.keys(row)) {
      const lc = String(code).toLowerCase();
      if (!expectedSet.has(lc)) {
        fail(target.name + ": locale " + code + " not in locales.json (" + en + ")");
      }
      if (out[lc] != null) fail(target.name + ": duplicate locale " + code + " (" + en + ")");
      const v = String(row[code]);
      if (v.indexOf("`") !== -1 || v.indexOf("${") !== -1) {
        fail(target.name + ": backtick/placeholder-unsafe translation (" + code + ") for: " + en);
      }
      out[lc] = v;
    }
    for (const code of expected) {
      if (out[code] == null) {
        fail(target.name + ": missing locale " + code + " for: " + en);
      }
    }
    const rowSrc = expected.map((c) => jsonEsc(c) + ": " + jsonEsc(out[c])).join(", ");
    lines.push("  " + jsonEsc(en) + ": { " + rowSrc + " }" + (idx < keys.length - 1 ? "," : ""));
  });
  lines.push("};");
  let block = lines.join("\n");
  if (target.templateLiteral) block = block.replace(/\\/g, "\\\\");
  if (block.indexOf("`") !== -1 || block.indexOf("${") !== -1) {
    fail(target.name + ": emitted block is not template-literal-safe");
  }

  const src = fs.readFileSync(target.file, "utf8");
  const begin = "// TUFTE-L10N:BEGIN " + target.name;
  const end = "// TUFTE-L10N:END " + target.name;
  const bi = src.indexOf(begin);
  const ei = src.indexOf(end);
  if (bi < 0 || ei < 0 || ei < bi) fail(target.name + ": markers not found in " + target.file);
  const before = src.slice(0, bi + begin.length);
  const after = src.slice(ei);
  const next = before + "\n" + block + "\n" + after;
  if (next !== src) fs.writeFileSync(target.file, next);

  totalStrings += keys.length;
  totalBytes += block.length;
  console.log(
    "  " + target.name.padEnd(10) + keys.length + " strings x " + expected.length +
    " locales, block " + (block.length / 1024).toFixed(1) + " KB" +
    (next !== src ? "" : " (unchanged)")
  );
}

console.log(
  "l10n OK — " + totalStrings + " strings, " + expected.length +
  " locales, " + (totalBytes / 1024).toFixed(1) + " KB generated"
);

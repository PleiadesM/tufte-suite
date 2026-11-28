#!/usr/bin/env node
"use strict";

/*
 * Fold staged locale files into the strings-*.json sources.
 *
 * Each work/<code>.json is a flat { "<English key>": "<translation>" }
 * covering EVERY key across the source files (see TRANSLATING.md).
 * This script distributes each translation into the source file that owns
 * its key, under the locale code taken from the file name, and appends any
 * new codes to locales.json. Existing translations for the same locale are
 * overwritten (a re-fold is an update). Run from this folder:
 *
 *   node fold-work.js            # folds every work/<code>.json
 *   node fold-work.js ja ko      # folds only the named locales
 *
 * then regenerate + rebuild:  cd .. && node build-l10n.js && node build-tufte-suite.js
 */

const fs = require("fs");
const path = require("path");

const HERE = __dirname;
const SOURCES = ["figures", "sidenotes", "inline", "roam", "explorer", "suite"].map((n) => ({
  name: n,
  file: path.join(HERE, "strings-" + n + ".json")
}));
const WORK = path.join(HERE, "work");

function fail(msg) {
  console.error("fold-work: " + msg);
  process.exit(1);
}

const only = process.argv.slice(2);
let files = fs
  .readdirSync(WORK)
  .filter((f) => f.endsWith(".json"))
  .map((f) => f.replace(/\.json$/, ""));
if (only.length) {
  for (const code of only) {
    if (!files.includes(code)) fail("no work/" + code + ".json staged");
  }
  files = only;
}
if (!files.length) fail("nothing staged in work/");

const sources = SOURCES.map((s) => ({
  ...s,
  data: JSON.parse(fs.readFileSync(s.file, "utf8"))
}));
const ownerOf = new Map();
for (const s of sources) {
  for (const k of Object.keys(s.data)) {
    if (ownerOf.has(k)) fail("key owned twice: " + k);
    ownerOf.set(k, s);
  }
}

const localesPath = path.join(HERE, "locales.json");
const locales = JSON.parse(fs.readFileSync(localesPath, "utf8"));

for (const code of files) {
  const staged = JSON.parse(fs.readFileSync(path.join(WORK, code + ".json"), "utf8"));
  const keys = Object.keys(staged);
  const missing = [];
  for (const k of ownerOf.keys()) if (!(k in staged)) missing.push(k);
  const extra = keys.filter((k) => !ownerOf.has(k));
  if (missing.length || extra.length) {
    fail(
      code + ": " + missing.length + " missing, " + extra.length + " extra key(s)" +
      (missing.length ? "; first missing: " + missing[0] : "") +
      (extra.length ? "; first extra: " + extra[0] : "")
    );
  }
  let bad = null;
  for (const k of keys) {
    const v = String(staged[k]);
    if (v.indexOf("`") !== -1 || v.indexOf("${") !== -1) { bad = k; break; }
    if (!v.trim()) { bad = k; break; }
  }
  if (bad) fail(code + ": empty or template-unsafe translation for: " + bad);

  for (const k of keys) ownerOf.get(k).data[k][code] = String(staged[k]);
  if (!locales.codes.includes(code)) locales.codes.push(code);
  console.log("  folded " + code + " (" + keys.length + " strings)");
}

for (const s of sources) {
  fs.writeFileSync(s.file, JSON.stringify(s.data, null, 1) + "\n");
}
fs.writeFileSync(localesPath, JSON.stringify(locales, null, 2) + "\n");
console.log(
  "fold OK — locales now: " + locales.codes.join(", ")
);

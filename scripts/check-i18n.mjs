// Verifies that locales/id.json and locales/en.json have identical keys,
// non-empty string values, and matching {placeholders}.
// Exit code 1 on any problem, so CI fails.

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const files = { id: "locales/id.json", en: "locales/en.json" };

function flatten(obj, prefix = "", out = {}) {
  for (const [key, value] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      flatten(value, full, out);
    } else {
      out[full] = value;
    }
  }
  return out;
}

async function load(locale) {
  const raw = await readFile(path.join(root, files[locale]), "utf8");
  return flatten(JSON.parse(raw));
}

function placeholders(text) {
  return [...String(text).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
}

const [id, en] = await Promise.all([load("id"), load("en")]);
let problems = 0;

const report = (message) => {
  console.error(`- ${message}`);
  problems += 1;
};

for (const key of Object.keys(id)) {
  if (!(key in en)) report(`missing in en: ${key}`);
}
for (const key of Object.keys(en)) {
  if (!(key in id)) report(`missing in id: ${key}`);
}

for (const [locale, dict] of [["id", id], ["en", en]]) {
  for (const [key, value] of Object.entries(dict)) {
    if (typeof value !== "string" || value.trim() === "") {
      report(`empty or non-string value in ${locale}: ${key}`);
    }
  }
}

for (const key of Object.keys(id)) {
  if (key in en && placeholders(id[key]) !== placeholders(en[key])) {
    report(`placeholder mismatch for ${key}: id=[${placeholders(id[key])}] en=[${placeholders(en[key])}]`);
  }
}

if (problems > 0) {
  console.error(`i18n check failed: ${problems} problem(s)`);
  process.exit(1);
}

console.log(`i18n check passed: ${Object.keys(id).length} keys in id and en`);
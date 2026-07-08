// Build-time data prep for hpquiz.
//
// The HP-API (https://hp-api.onrender.com) runs on Render's free tier, which
// cold-starts (~20-30s) after idling. That is unacceptable for a snappy quiz,
// so we fetch + curate the data ONCE here and commit the result to data/*.json.
// The app then reads local JSON and never touches Render at runtime. Character
// images live on ik.imagekit.io (a separate always-on CDN), so they still load
// live in the browser with no cold-start risk.
//
// Run with: npm run data

import { writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const API = "https://hp-api.onrender.com/api";
const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "data");

async function getJSON(path) {
  const res = await fetch(`${API}${path}`);
  if (!res.ok) throw new Error(`GET ${path} -> ${res.status}`);
  return res.json();
}

function clean(v) {
  return typeof v === "string" ? v.trim() : "";
}

// The API stores the same wand core two ways ("unicorn hair" and
// "unicorn tail hair"); collapse them so they never appear as two distinct
// answer options in the same question.
function normalizeWandCore(core) {
  return core === "unicorn tail hair" ? "unicorn hair" : core;
}

async function main() {
  console.log("Fetching HP-API (this hits Render; may be slow on cold start)...");
  const [rawChars, rawSpells] = await Promise.all([
    getJSON("/characters"),
    getJSON("/spells"),
  ]);

  // Spells: all clean {name, description} pairs. This is the richest quiz fuel.
  const spells = rawSpells
    .filter((s) => clean(s.name) && clean(s.description))
    .map((s) => ({ id: s.id, name: clean(s.name), description: clean(s.description) }))
    .sort((a, b) => a.name.localeCompare(b.name));

  // Characters: only the imaged ones (the iconic ~25). They carry the richest
  // fields and are exactly who you'd want to be quizzed on. Missing fields are
  // kept as "" — the quiz generators only use a character for a question type
  // when the relevant field is present.
  const characters = rawChars
    .filter((c) => clean(c.image))
    .map((c) => ({
      id: c.id,
      name: clean(c.name),
      house: clean(c.house),
      image: clean(c.image),
      patronus: clean(c.patronus),
      actor: clean(c.actor),
      wand: { wood: clean(c.wand?.wood), core: normalizeWandCore(clean(c.wand?.core)) },
      ancestry: clean(c.ancestry),
      species: clean(c.species),
      alternateNames: Array.isArray(c.alternate_names)
        ? c.alternate_names.map(clean).filter(Boolean)
        : [],
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(join(OUT_DIR, "spells.json"), JSON.stringify(spells, null, 2) + "\n");
  await writeFile(join(OUT_DIR, "characters.json"), JSON.stringify(characters, null, 2) + "\n");

  const count = (pred) => characters.filter(pred).length;
  console.log(`Wrote ${spells.length} spells.`);
  console.log(
    `Wrote ${characters.length} characters (` +
      `house:${count((c) => c.house)} ` +
      `patronus:${count((c) => c.patronus)} ` +
      `wandWood:${count((c) => c.wand.wood)} ` +
      `wandCore:${count((c) => c.wand.core)} ` +
      `ancestry:${count((c) => c.ancestry)} ` +
      `nicknames:${count((c) => c.alternateNames.length > 0)}).`
  );
}

main().catch((err) => {
  console.error("build-data failed:", err.message);
  process.exit(1);
});

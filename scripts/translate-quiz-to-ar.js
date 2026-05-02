/**
 * Machine-translates English category JSON to Arabic (google-translate-api-x).
 * Outputs public/data/ar/categories/*.json and public/data/manifest-ar.json
 *
 * Quality: automated translation — review critical items for exam prep.
 * Run: npm run translate-quiz-ar
 */
const fs = require("fs");
const path = require("path");
const translate = require("google-translate-api-x");

const ROOT = path.join(__dirname, "..");
const MANIFEST_PATH = path.join(ROOT, "public", "data", "manifest.json");
const OUT_DIR = path.join(ROOT, "public", "data", "ar", "categories");
const OUT_MANIFEST = path.join(ROOT, "public", "data", "manifest-ar.json");

const DELAY_MS = Number(process.env.TRANSLATE_DELAY_MS || 120);

const FIELDS = ["Question", "Choice 1", "Choice 2", "Choice 3", "Choice 4", "Explanation"];

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function tr(text, retries = 3) {
  if (text == null) return text;
  const s = String(text);
  if (!s.trim()) return text;
  let lastErr;
  for (let attempt = 0; attempt < retries; attempt += 1) {
    try {
      const res = await translate(s, { to: "ar", from: "en" });
      return res.text;
    } catch (e) {
      lastErr = e;
      await sleep(500 * (attempt + 1));
    }
  }
  throw lastErr;
}

async function translateRow(row, stats) {
  const out = { ...row };
  for (const f of FIELDS) {
    if (out[f] != null && String(out[f]).trim()) {
      await sleep(DELAY_MS);
      out[f] = await tr(String(out[f]));
      stats.calls += 1;
    }
  }
  return out;
}

async function main() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    console.error("Run npm run split-data first (manifest missing).");
    process.exit(1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });

  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
  const stats = { calls: 0 };
  const arCategories = [];

  for (const cat of manifest.categories) {
    const rel = cat.file.replace(/^\//, "");
    const enPath = path.join(ROOT, "public", rel);
    const fname = path.basename(rel);
    console.log("Translating", cat.id, fname);

    const rows = JSON.parse(fs.readFileSync(enPath, "utf8"));
    const translated = [];
    let idx = 0;
    for (const row of rows) {
      translated.push(await translateRow(row, stats));
      idx += 1;
      if (idx % 25 === 0) {
        console.log("  …", idx, "/", rows.length);
      }
    }

    fs.writeFileSync(
      path.join(OUT_DIR, fname),
      JSON.stringify(translated)
    );

    await sleep(DELAY_MS);
    const labelAr = await tr(cat.label);
    stats.calls += 1;

    arCategories.push({
      ...cat,
      label: labelAr,
      file: `/data/ar/categories/${fname}`,
    });
  }

  const outManifest = {
    ...manifest,
    locale: "ar",
    categories: arCategories,
    translatedNote:
      "Machine-translated from English; verify wording for high-stakes study.",
  };

  fs.writeFileSync(OUT_MANIFEST, JSON.stringify(outManifest, null, 2));
  console.log(
    "Done. Approx translate calls:",
    stats.calls,
    "Wrote",
    OUT_MANIFEST
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

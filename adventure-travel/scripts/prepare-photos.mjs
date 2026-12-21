// Builds the photos the website serves from the originals: at most 1600px on the long
// side, a small "© Himalayan Arc Adventure" mark in the corner, and no metadata (camera,
// GPS). Originals live in ../media-originals/ (git-ignored) so the site never publishes
// full-resolution files. Safe to re-run: it always rebuilds from the originals.
// Next to each photo it writes a phone-sized copy, name.800.jpeg (SmartImage's srcset uses it).
// It also writes public/og/<trek-slug>.jpg, public/og/course-<slug>.jpg and public/og/tour-<slug>.jpg:
// the link-preview image for every trek/course/tour whose cover is our own photo (read from src/data).
//
//   node scripts/prepare-photos.mjs           process every photo in public/assets
//   node scripts/prepare-photos.mjs --check   self-check only, changes nothing
//   node scripts/prepare-photos.mjs --og      share images only, served photos untouched
//
// New photos: drop them into public/assets/<trek>/ as usual, then run this once.
import sharp from "sharp";
import ts from "typescript";
import assert from "node:assert/strict";
import { access, copyFile, mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ASSETS = path.join(APP, "public", "assets");
// Link-preview images (WhatsApp, Facebook, X): 1200×630 JPEG, under WhatsApp's ~300 KB limit.
const OG = path.join(APP, "public", "og");
const SHARE = { width: 1200, height: 630, maxBytes: 300_000 };
const ORIGINALS = path.join(APP, "..", "media-originals", "assets");
const MAX = 1600;
// Phone copy: name.jpeg → name.800.jpeg. Keep in step with photoSrcSet() in src/components/SmartImage.tsx.
const SMALL = 800;
const phoneCopy = (rel) => rel.replace(/(\.[a-z]+)$/i, `.${SMALL}$1`);
const IS_SMALL = /\.800\.[a-z]+$/i;
const MARK = "© Himalayan Arc Adventure";
const PHOTO = /\.(jpe?g|png|webp)$/i;
// Saved sideways by the phone, with no orientation tag to fix it automatically.
const ROTATE = {
  "panpatia-col-trek/IMG_6013.jpeg": 90,
  "panpatia-col-trek/IMG_6015.jpeg": 90,
  "kedarkantha-trek/IMG_4141.JPG.jpeg": 90,
};

const exists = (p) => access(p).then(() => true, () => false);

function watermark(width, height) {
  const size = Math.max(14, Math.round(width * 0.022));
  const pad = Math.round(width * 0.025);
  const text = (dx, fill, opacity) =>
    `<text x="${width - pad + dx}" y="${height - pad + dx}" text-anchor="end" fill="${fill}" fill-opacity="${opacity}">${MARK}</text>`;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
      `<style>text{font-family:'Segoe UI',Arial,Helvetica,sans-serif;font-size:${size}px;font-weight:600}</style>` +
      text(1, "#000", 0.35) +
      text(0, "#fff", 0.78) +
      `</svg>`
  );
}

/** Original (path or buffer) → web-sized, watermarked, metadata-free image buffer. */
async function transform(input, rel, ext, max = MAX) {
  const turn = ROTATE[rel];
  const resized = await sharp(input)
    .rotate(turn) // no angle = upright from the EXIF tag
    .resize({ width: max, height: max, fit: "inside", withoutEnlargement: true })
    .toBuffer({ resolveWithObject: true });
  const { width, height } = resized.info;
  const out = sharp(resized.data).composite([{ input: watermark(width, height), top: 0, left: 0 }]);
  const encoded = /png$/i.test(ext) ? out.png({ compressionLevel: 9 }) : /webp$/i.test(ext) ? out.webp({ quality: 80 }) : out.jpeg({ quality: 80, mozjpeg: true });
  return encoded.toBuffer({ resolveWithObject: true });
}

/** Original → 1200×630 share image (crop centred on the busiest part), watermarked, ≤ 300 KB. */
async function shareImage(input, rel) {
  const cropped = await sharp(input)
    .rotate(ROTATE[rel])
    .resize(SHARE.width, SHARE.height, { fit: "cover", position: sharp.strategy.attention })
    .toBuffer();
  for (let quality = 82; ; quality -= 8) {
    const data = await sharp(cropped)
      .composite([{ input: watermark(SHARE.width, SHARE.height), top: 0, left: 0 }])
      .jpeg({ quality, mozjpeg: true })
      .toBuffer();
    if (data.length <= SHARE.maxBytes || quality <= 42) return data;
  }
}

/** Reads an exported array from src/data/<file>.ts, the same way scripts/gen-price-catalog.mjs does. */
async function loadData(file, name) {
  const { outputText } = ts.transpileModule(await readFile(path.join(APP, "src", "data", file), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const mod = { exports: {} };
  new Function("module", "exports", outputText)(mod, mod.exports);
  return mod.exports[name] ?? [];
}

/** One share image per trek/course whose cover is our own photo; stock or missing covers keep the site image. */
async function shareImages() {
  const galleries = await loadData("trekGalleries.ts", "TREK_GALLERIES");
  const items = [
    // A trek whose cover is a stock photo still gets a card from its own gallery.
    ...(await loadData("treks.ts", "treks")).map((t) => ({
      name: t.slug,
      image: t.image?.startsWith("/assets/") ? t.image : galleries[t.slug]?.find((src) => /.(jpe?g|png|webp)$/i.test(src)),
    })),
    ...(await loadData("courses.ts", "courses")).map((c) => ({ name: `course-${c.slug}`, image: c.image })),
    // Tours built from a trek (Chopta) reuse that trek's image; tours.ts imports treks.ts, so it can't be loaded here.
    ...[await loadData("auliEscape.ts", "AULI_ESCAPE")].map((t) => ({ name: `tour-${t.slug}`, image: t.image })),
    // Keep in step with CHOPTA_COVER in src/app/tours/chopta-tungnath/page.tsx.
    { name: "tour-chopta-tungnath", image: "/assets/tours/tungnath/IMG_6365.JPG.jpeg" },
    // Guides about a trek reuse the trek's image; the others name their own cover (src/data/guides.ts).
    { name: "guide-how-to-reach-joshimath", image: "/assets/tours/auli/IMG_3961.jpg" },
  ].filter((i) => typeof i.image === "string" && i.image.startsWith("/assets/"));
  await mkdir(OG, { recursive: true });
  for (const { name, image } of items) {
    const rel = decodeURIComponent(image.slice("/assets/".length));
    await writeFile(path.join(OG, `${name}.jpg`), await shareImage(path.join(ORIGINALS, rel), rel));
  }
  return items.length;
}

async function* walk(dir, base = dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full, base);
    else if (PHOTO.test(entry.name) && !IS_SMALL.test(entry.name)) yield path.relative(base, full).split(path.sep).join("/");
  }
}

async function selfCheck() {
  const big = await sharp({ create: { width: 3000, height: 2000, channels: 3, background: "#3a6" } }).jpeg().toBuffer();
  const { info } = await transform(big, "check.jpeg", ".jpeg");
  assert.equal(info.width, 1600);
  assert.equal(info.height, 1067);
  const small = await sharp({ create: { width: 800, height: 600, channels: 3, background: "#36a" } }).jpeg().toBuffer();
  assert.equal((await transform(small, "small.jpeg", ".jpeg")).info.width, 800, "never enlarges");
  const turned = await transform(big, "panpatia-col-trek/IMG_6013.jpeg", ".jpeg");
  assert.equal(turned.info.width, 1067, "sideways photos are turned upright");
  assert.equal((await transform(big, "check.jpeg", ".jpeg", SMALL)).info.width, 800, "phone copy");
  assert.equal(phoneCopy("a/IMG_1.JPG.jpeg"), "a/IMG_1.JPG.800.jpeg");
  assert.ok(watermark(1600, 1000).toString().includes(MARK));
  const share = await sharp(await shareImage(big, "check.jpeg")).metadata();
  assert.deepEqual([share.width, share.height, share.format], [1200, 630, "jpeg"]);
  console.log("self-check passed");
}

async function main() {
  await selfCheck();
  if (process.argv.includes("--check")) return;
  if (process.argv.includes("--og")) return console.log(`${await shareImages()} share images in public/og/`);

  let before = 0;
  let after = 0;
  let count = 0;
  for await (const rel of walk(ASSETS)) {
    // The home hero layers are hand-cut (transparent ridge cut-outs), not photos: leave them alone.
    if (rel.startsWith("hero/")) continue;
    const pub = path.join(ASSETS, rel);
    const orig = path.join(ORIGINALS, rel);
    // First run: the file in public/ IS the original, so keep it before overwriting.
    if (!(await exists(orig))) {
      await mkdir(path.dirname(orig), { recursive: true });
      await copyFile(pub, orig);
    }
    const { data } = await transform(orig, rel, path.extname(rel));
    await sharp(data).toFile(pub);
    await writeFile(path.join(ASSETS, phoneCopy(rel)), (await transform(orig, rel, path.extname(rel), SMALL)).data);
    before += (await stat(orig)).size;
    after += data.length;
    count++;
  }
  const mb = (n) => `${(n / 1048576).toFixed(1)} MB`;
  console.log(`${count} photos: ${mb(before)} of originals → ${mb(after)} served. Originals in ${path.relative(APP, ORIGINALS)}`);
  console.log(`${await shareImages()} share images in public/og/`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

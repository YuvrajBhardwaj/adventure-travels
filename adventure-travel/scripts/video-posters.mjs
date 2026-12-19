#!/usr/bin/env node
// Builds a still preview (poster) for every video under public/assets, so gallery tiles can show
// a real frame instead of loading the video: <name>.<ext> → <name>.poster.jpg next to it.
// Needs ffmpeg on PATH. `--check` lists missing posters and exits 1 if any are missing.
// Run after adding or replacing a video; src/lib/videoPoster.ts maps a video URL to its poster.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("../public/assets/", import.meta.url).pathname;
const check = process.argv.includes("--check");

function* videos(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* videos(p);
    else if (/\.(mp4|mov)$/i.test(name)) yield p;
  }
}

let missing = 0;
for (const video of videos(ROOT)) {
  const poster = video.replace(/\.(mp4|mov)$/i, ".poster.jpg");
  if (existsSync(poster)) continue;
  missing++;
  if (check) {
    console.log("missing:", poster.replace(ROOT, "public/assets/"));
    continue;
  }
  // A frame 1 s in (past black fades), 960px wide, auto-rotated, no metadata.
  const frame = (at) =>
    execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", at, "-i", video, "-frames:v", "1", "-vf", "scale=960:-2", "-q:v", "4", "-map_metadata", "-1", poster]);
  try {
    frame("1");
  } catch {
    frame("0"); // shorter than a second
  }
  if (!existsSync(poster)) frame("0");
  console.log("wrote", poster.replace(ROOT, "public/assets/"));
}
if (check && missing) process.exit(1);

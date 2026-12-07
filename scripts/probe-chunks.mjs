#!/usr/bin/env node
import * as path from "node:path";
import { loadPlaywright, openFilmPage, parseSize, startServer } from "./_page.mjs";

const args = process.argv.slice(2);
const filmDir = path.resolve(args[0] || ".");
let fps = 24;
let maxChunks = 16;
let size = "720x1280";

for (let i = 1; i < args.length; i++) {
  if (args[i] === "--fps") fps = Number(args[++i]);
  else if (args[i] === "--max-chunks") maxChunks = Number(args[++i]);
  else if (args[i] === "--size") size = args[++i];
}

const { width, height } = parseSize(size);
const playwright = loadPlaywright(filmDir);
const srv = await startServer(filmDir);
const ctx = await openFilmPage(playwright, srv.url, { width, height, angle: "swiftshader", quiet: true });

try {
  const dur = await ctx.page.evaluate(() => Number(window.DUR));
  if (!Number.isFinite(dur) || dur <= 0) throw new Error("window.DUR must be > 0");
  const totalFrames = Math.max(1, Math.ceil(dur * fps));
  const numChunks = Math.min(maxChunks, totalFrames);
  const per = Math.ceil(totalFrames / numChunks);
  const chunks = [];
  for (let i = 0; i < numChunks; i++) {
    const start = i * per;
    const end = Math.min(totalFrames, start + per);
    if (start < end) {
      chunks.push({ index: i, pad: String(i).padStart(2, "0"), start, end });
    }
  }
  console.log(JSON.stringify({ dur, fps, totalFrames, chunks }));
} finally {
  await ctx.close();
  await srv.close();
}

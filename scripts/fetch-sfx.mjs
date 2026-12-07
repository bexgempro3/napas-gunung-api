#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";

const TARGETS = [
  { out: "assets/sfx/paper_fold.wav", queries: ["paper fold", "paper"], trim: "0:4", maxDur: 12 },
  { out: "assets/sfx/rumble.wav", queries: ["earthquake rumble", "thunder rumble", "rumble"], trim: "0:8", maxDur: 20 },
  { out: "assets/sfx/bubbles.wav", queries: ["boiling water", "bubbles", "mud"], trim: "0:6", maxDur: 15 },
  { out: "assets/sfx/explosion.wav", queries: ["explosion boom", "explosion", "thunder"], trim: "0:5", maxDur: 15 },
  { out: "assets/sfx/rain.wav", queries: ["rain soft", "rain"], trim: "0:10", maxDur: 30 },
  { out: "assets/sfx/birds.wav", queries: ["morning birds", "birds"], trim: "0:12", maxDur: 30 },
  { out: "assets/sfx/wind_room.wav", queries: ["soft wind", "wind"], trim: "0:15", maxDur: 35 },
];

for (const t of TARGETS) {
  if (fs.existsSync(t.out)) {
    console.log(`[fetch-sfx] cached: ${t.out}`);
    continue;
  }
  let ok = false;
  for (const q of t.queries) {
    try {
      execFileSync(
        "node",
        [
          "scripts/sfx.mjs",
          "get",
          q,
          "--max-dur",
          String(t.maxDur),
          "--trim",
          t.trim,
          "--out",
          t.out,
        ],
        { stdio: "inherit" }
      );
      ok = true;
      break;
    } catch (err) {
      console.warn(`[fetch-sfx] query "${q}" failed for ${path.basename(t.out)}: ${err.message}`);
    }
  }
  if (!ok) {
    console.warn(`[fetch-sfx] fallback to dsp.py synthesis for ${t.out}`);
  }
}

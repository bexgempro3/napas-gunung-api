export const FILM_DUR = 118.0;

export const EVENTS = [
  { t: 0.15, type: "book_open", v: 0.85, pan: 0.0 },
  { t: 0.65, type: "fold_pop", v: 0.72, pan: -0.22 },
  { t: 1.05, type: "fold_pop", v: 0.78, pan: 0.18 },
  { t: 1.45, type: "fold_pop", v: 0.9, pan: 0.0 },
  { t: 1.85, type: "fold_pop", v: 0.75, pan: -0.1 },
  { t: 2.95, type: "callout_tick", v: 0.55, pan: -0.15 },
  { t: 7.75, type: "seismic_pulse", v: 0.85, pan: 0.0 },
  { t: 13.45, type: "cutaway_slide", v: 0.92, pan: 0.0 },
  { t: 15.2, type: "plate_scrape", v: 0.82, pan: -0.2 },
  { t: 18.6, type: "plate_scrape", v: 0.78, pan: -0.1 },
  { t: 20.15, type: "callout_tick", v: 0.55, pan: -0.18 },
  { t: 25.8, type: "water_drag", v: 0.72, pan: -0.12 },
  { t: 29.3, type: "water_drag", v: 0.76, pan: 0.05 },
  { t: 30.85, type: "callout_tick", v: 0.6, pan: 0.12 },
  { t: 41.8, type: "droplet_release", v: 0.82, pan: 0.08 },
  { t: 42.9, type: "droplet_release", v: 0.78, pan: -0.08 },
  { t: 44.2, type: "flux_ignite", v: 0.95, pan: 0.05 },
  { t: 48.2, type: "magma_bubble", v: 0.78, pan: -0.12 },
  { t: 50.4, type: "magma_bubble", v: 0.82, pan: 0.14 },
  { t: 52.5, type: "magma_bubble", v: 0.86, pan: -0.08 },
  { t: 54.8, type: "chamber_fill", v: 0.9, pan: 0.0 },
  { t: 61.35, type: "pressure_rise", v: 0.85, pan: 0.0 },
  { t: 66.2, type: "bubble_expand", v: 0.75, pan: -0.15 },
  { t: 68.8, type: "bubble_expand", v: 0.82, pan: 0.15 },
  { t: 70.9, type: "bubble_expand", v: 0.88, pan: -0.1 },
  { t: 72.8, type: "bubble_expand", v: 0.94, pan: 0.1 },
  { t: 74.4, type: "dome_swell", v: 0.86, pan: 0.0 },
  { t: 77.2, type: "dome_swell", v: 0.92, pan: 0.0 },
  { t: 80.32, type: "crater_crack", v: 0.95, pan: 0.0 },
  { t: 80.37, type: "eruption_boom", v: 1.0, pan: 0.0 },
  { t: 81.1, type: "ash_whoosh", v: 0.9, pan: 0.0 },
  { t: 82.4, type: "ember_crackle", v: 0.78, pan: -0.24 },
  { t: 83.8, type: "ember_crackle", v: 0.74, pan: 0.24 },
  { t: 87.6, type: "ash_settle", v: 0.85, pan: 0.0 },
  { t: 95.8, type: "mineral_chime", v: 0.65, pan: -0.2 },
  { t: 96.85, type: "mineral_chime", v: 0.68, pan: 0.0 },
  { t: 97.9, type: "mineral_chime", v: 0.72, pan: 0.2 },
  { t: 98.9, type: "rain_start", v: 0.85, pan: 0.0 },
  { t: 100.8, type: "terrace_pop", v: 0.72, pan: -0.18 },
  { t: 101.25, type: "terrace_pop", v: 0.75, pan: 0.18 },
  { t: 101.7, type: "terrace_pop", v: 0.78, pan: -0.14 },
  { t: 102.15, type: "terrace_pop", v: 0.82, pan: 0.14 },
  { t: 102.6, type: "terrace_pop", v: 0.86, pan: 0.0 },
  { t: 103.8, type: "valley_birds", v: 0.75, pan: 0.15 },
  { t: 106.5, type: "cycle_pulse", v: 0.8, pan: 0.0 },
  { t: 113.2, type: "outro_chime", v: 0.72, pan: 0.0 },
];

export const CHAPTERS = [
  { t0: 0.2, t1: 13.4, tag: "01 · CINCIN API NUSANTARA" },
  { t0: 13.4, t1: 33.6, tag: "02 · ZONA SUBDUKSI" },
  { t0: 33.6, t1: 60.9, tag: "03 · FLUX MELTING" },
  { t0: 60.9, t1: 86.5, tag: "04 · TEKANAN & LETUSAN" },
  { t0: 86.5, t1: 105.8, tag: "05 · ABU JADI KESUBURAN" },
  { t0: 105.8, t1: 118.0, tag: "06 · SIKLUS KERAK BUMI" },
];

function parseVttTime(str) {
  const m = str.trim().match(/^(\d+):(\d+):(\d+(?:\.\d+)?)$/);
  if (!m) return 0;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

export function parseVtt(vttText) {
  const cues = [];
  const blocks = String(vttText).replace(/\r/g, "").split(/\n\s*\n/);
  for (const b of blocks) {
    const lines = b.trim().split("\n");
    const tsIdx = lines.findIndex((l) => l.includes("-->"));
    if (tsIdx === -1) continue;
    const [a, c] = lines[tsIdx].split("-->");
    const text = lines.slice(tsIdx + 1).join(" ").trim();
    if (!text) continue;
    cues.push({ start: parseVttTime(a), end: parseVttTime(c), text });
  }
  return cues;
}

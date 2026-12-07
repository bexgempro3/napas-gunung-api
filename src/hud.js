import { PALETTE, SAFE_ZONE } from "./palette.js";
import { clamp, easeOutBack, seg, smoothstep } from "./math.js";
import { CHAPTERS } from "./timeline.js";

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

const CALLOUTS = [
  { t0: 2.8, t1: 5.2, x: 52, y: 248, code: "120+", label: "GUNUNG API AKTIF" },
  { t0: 20.1, t1: 25.0, x: 52, y: 248, code: "~5 CM / THN", label: "LEMPENG SAMUDRA MENYELAM" },
  { t0: 30.8, t1: 35.0, x: 52, y: 248, code: "> 1.000 °C", label: "SUHU PERUT BUMI" },
  { t0: 43.8, t1: 48.2, x: 52, y: 248, code: "FLUX MELTING", label: "AIR MENURUNKAN TITIK LELEH" },
  { t0: 54.6, t1: 60.4, x: 52, y: 248, code: "~10 KM", label: "KANTONG MAGMA" },
  { t0: 65.8, t1: 73.8, x: 52, y: 248, code: "TEKANAN TURUN", label: "GAS MENGEMBANG CEPAT" },
];

const MINERALS = [
  { t0: 95.6, t1: 100.6, sym: "P", name: "Fosfor", x: 105 },
  { t0: 96.7, t1: 100.6, sym: "K", name: "Kalium", x: 255 },
  { t0: 97.7, t1: 100.6, sym: "Mg", name: "Magnesium", x: 405 },
];

export function renderHud(ctx, t, { captions = [], assetMode = false } = {}) {
  const W = 720;
  const H = 1280;
  ctx.clearRect(0, 0, W, H);
  if (assetMode) return;

  // 1. Subtle top & bottom framing vignette to preserve mobile readability
  const topGrad = ctx.createLinearGradient(0, 0, 0, 190);
  topGrad.addColorStop(0, "rgba(18,16,14,0.32)");
  topGrad.addColorStop(1, "rgba(18,16,14,0)");
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, W, 190);

  // 2. Chapter Tag (inside safe top band y >= 175px)
  const ch = CHAPTERS.find((c) => t >= c.t0 && t < c.t1);
  if (ch) {
    const chIn = smoothstep(seg(t, ch.t0, ch.t0 + 0.35));
    const chOut = 1 - smoothstep(seg(t, ch.t1 - 0.25, ch.t1));
    const alpha = clamp(Math.min(chIn, chOut), 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = "600 16px 'JetBrains Mono', monospace";
    const tw = ctx.measureText(ch.tag).width;
    const pw = tw + 28;
    const ph = 32;
    roundRectPath(ctx, SAFE_ZONE.chapterX, SAFE_ZONE.chapterY, pw, ph, 8);
    ctx.fillStyle = "rgba(21,24,32,0.82)";
    ctx.fill();
    ctx.strokeStyle = "rgba(199,154,82,0.55)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#E8C684";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText(ch.tag, SAFE_ZONE.chapterX + 14, SAFE_ZONE.chapterY + ph * 0.5 + 1);
    ctx.restore();
  }

  // 3. Educational Callout Badges
  for (const co of CALLOUTS) {
    if (t < co.t0 || t > co.t1) continue;
    const pop = easeOutBack(seg(t, co.t0, co.t0 + 0.32), 1.3);
    const out = 1 - smoothstep(seg(t, co.t1 - 0.25, co.t1));
    ctx.save();
    ctx.globalAlpha = clamp(out, 0, 1);
    ctx.translate(co.x, co.y);
    ctx.scale(0.85 + 0.15 * pop, 0.85 + 0.15 * pop);

    ctx.font = "800 26px 'Plus Jakarta Sans', sans-serif";
    const codeW = ctx.measureText(co.code).width;
    ctx.font = "600 14px 'JetBrains Mono', monospace";
    const lblW = ctx.measureText(co.label).width;
    const boxW = Math.max(codeW, lblW) + 32;
    const boxH = 66;

    roundRectPath(ctx, 0, 0, boxW, boxH, 10);
    ctx.fillStyle = "rgba(21,24,32,0.88)";
    ctx.fill();
    ctx.strokeStyle = PALETTE.magmaCore;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#FFBD4A";
    ctx.font = "800 24px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(co.code, 16, 10);

    ctx.fillStyle = PALETTE.captionText;
    ctx.font = "600 13px 'JetBrains Mono', monospace";
    ctx.fillText(co.label, 16, 40);
    ctx.restore();
  }

  // 4. Mineral Badges (P, K, Mg)
  for (const m of MINERALS) {
    if (t < m.t0 || t > m.t1) continue;
    const pop = easeOutBack(seg(t, m.t0, m.t0 + 0.3), 1.4);
    const out = 1 - smoothstep(seg(t, m.t1 - 0.3, m.t1));
    ctx.save();
    ctx.globalAlpha = clamp(out, 0, 1);
    ctx.translate(m.x, 305);
    ctx.scale(pop, pop);

    roundRectPath(ctx, -55, -45, 110, 90, 12);
    ctx.fillStyle = "rgba(21,24,32,0.9)";
    ctx.fill();
    ctx.strokeStyle = PALETTE.foliageBright;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#8ED16B";
    ctx.font = "800 32px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(m.sym, 0, -10);

    ctx.fillStyle = PALETTE.captionText;
    ctx.font = "600 14px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(m.name, 0, 22);
    ctx.restore();
  }

  // 5. Kinetic Safe-Zone Social Captions (y: 925px, centered at x = 312px to clear right icon rail!)
  const cue = captions.find((c) => t >= c.start && t <= c.end);
  if (cue) {
    const popIn = easeOutBack(seg(t, cue.start, cue.start + 0.14), 1.15);
    const fadeOut = 1 - smoothstep(seg(t, cue.end - 0.1, cue.end));
    ctx.save();
    ctx.globalAlpha = clamp(fadeOut, 0, 1);
    ctx.font = "700 27px 'Plus Jakarta Sans', sans-serif";
    const lines = wrapLines(ctx, cue.text, SAFE_ZONE.captionMaxWidth - 48);
    const lineH = 35;
    const padX = 24;
    const padY = 14;
    const maxLineW = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const pillW = maxLineW + padX * 2;
    const pillH = lines.length * lineH + padY * 2;

    const cx = SAFE_ZONE.captionCenterX;
    const cy = SAFE_ZONE.captionY;
    ctx.translate(cx, cy);
    ctx.scale(0.92 + 0.08 * popIn, 0.92 + 0.08 * popIn);

    roundRectPath(ctx, -pillW * 0.5, -pillH * 0.5, pillW, pillH, 14);
    ctx.fillStyle = "rgba(21,24,32,0.88)";
    ctx.fill();
    ctx.strokeStyle = "rgba(250,243,229,0.22)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = PALETTE.captionText;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const startY = -((lines.length - 1) * lineH) * 0.5;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], 0, startY + i * lineH);
    }
    ctx.restore();
  }

  // 6. Clean Closing Title Stamp (113.8s -> 118.0s, held >= 4.0s after narration completes!)
  if (t >= 113.8) {
    const inA = smoothstep(seg(t, 113.8, 114.6));
    ctx.save();
    ctx.globalAlpha = inA;
    const cx = SAFE_ZONE.captionCenterX;
    const cy = 918;
    roundRectPath(ctx, cx - 235, cy - 52, 470, 104, 14);
    ctx.fillStyle = "rgba(21,24,32,0.92)";
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#FAF6EE";
    ctx.font = "800 32px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("NAPAS GUNUNG API", cx, cy - 12);

    ctx.fillStyle = "#E8C684";
    ctx.font = "600 15px 'JetBrains Mono', monospace";
    ctx.fillText("DAUR ULANG KERAK BUMI · 2.5D EDUKASI", cx, cy + 24);
    ctx.restore();
  }
}

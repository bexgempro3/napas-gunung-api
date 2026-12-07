import * as THREE from "three";
import { mulberry32 } from "./math.js";

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

export function createRagMaps(seed = 101) {
  const size = 512;
  const rng = mulberry32(seed);
  const roughCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const rCtx = roughCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  rCtx.fillStyle = "rgb(218,218,218)";
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "rgb(128,128,128)";
  bCtx.fillRect(0, 0, size, size);

  // Cotton pulp speckles
  for (let i = 0; i < 6500; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rad = 0.6 + rng() * 1.8;
    const vB = Math.floor(96 + rng() * 64);
    const vR = Math.floor(195 + rng() * 48);
    bCtx.fillStyle = `rgba(${vB},${vB},${vB},0.35)`;
    bCtx.beginPath();
    bCtx.arc(x, y, rad, 0, Math.PI * 2);
    bCtx.fill();

    rCtx.fillStyle = `rgba(${vR},${vR},${vR},0.28)`;
    rCtx.fillRect(x, y, rad * 1.4, rad * 1.4);
  }

  // Fine directional paper fibers
  for (let i = 0; i < 1600; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const len = 6 + rng() * 16;
    const ang = rng() * Math.PI * 2;
    const shade = rng() > 0.5 ? 165 : 92;
    bCtx.strokeStyle = `rgba(${shade},${shade},${shade},0.22)`;
    bCtx.lineWidth = 0.7;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    bCtx.stroke();
  }

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  return { roughnessMap, bumpMap };
}

export function createPaperWashTexture(baseHex, accentHex, opts = {}) {
  const {
    seed = 42,
    strata = false,
    strataCount = 6,
    bottomDarken = 0.25,
    topHighlight = 0.14,
    inkEdge = true,
    stipple = 1800,
    w = 512,
    h = 512,
  } = opts;

  const rng = mulberry32(seed);
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, baseHex);
  grad.addColorStop(1, accentHex || baseHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft watercolor blotches
  for (let i = 0; i < 42; i++) {
    const cx = rng() * w;
    const cy = rng() * h;
    const rad = 35 + rng() * 120;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
    const light = rng() > 0.45;
    g.addColorStop(0, light ? "rgba(255,248,234,0.08)" : "rgba(22,18,16,0.08)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  if (strata) {
    for (let s = 1; s < strataCount; s++) {
      const yBase = (h * s) / strataCount;
      ctx.strokeStyle = s % 2 === 0 ? "rgba(255,242,220,0.16)" : "rgba(26,20,18,0.18)";
      ctx.lineWidth = 2 + rng() * 3;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 16) {
        const y = yBase + Math.sin(x * 0.025 + s * 1.3) * 6;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  // Stipple paper tooth
  for (let i = 0; i < stipple; i++) {
    const x = rng() * w;
    const y = rng() * h;
    ctx.fillStyle = rng() > 0.5 ? "rgba(255,252,245,0.07)" : "rgba(18,16,14,0.07)";
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  // Subtle top highlight & bottom fold AO shadow
  if (topHighlight > 0) {
    const th = ctx.createLinearGradient(0, 0, 0, h * 0.22);
    th.addColorStop(0, `rgba(255,250,238,${topHighlight})`);
    th.addColorStop(1, "rgba(255,250,238,0)");
    ctx.fillStyle = th;
    ctx.fillRect(0, 0, w, h * 0.22);
  }
  if (bottomDarken > 0) {
    const bd = ctx.createLinearGradient(0, h * 0.72, 0, h);
    bd.addColorStop(0, "rgba(16,14,18,0)");
    bd.addColorStop(1, `rgba(16,14,18,${bottomDarken})`);
    ctx.fillStyle = bd;
    ctx.fillRect(0, h * 0.72, w, h * 0.28);
  }

  if (inkEdge) {
    ctx.strokeStyle = "rgba(30,24,20,0.22)";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLinenCoverTexture(seed = 77) {
  const w = 512;
  const h = 720;
  const rng = mulberry32(seed);
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#8C583A";
  ctx.fillRect(0, 0, w, h);

  // Linen weave grid
  ctx.strokeStyle = "rgba(255,240,215,0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 4) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(32,18,10,0.12)";
  for (let y = 0; y < h; y += 4) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Subtle wear flecks
  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle = rng() > 0.5 ? "rgba(255,245,228,0.06)" : "rgba(24,12,8,0.08)";
    ctx.fillRect(rng() * w, rng() * h, 2, 2);
  }

  // Gold-foil archival border
  ctx.strokeStyle = "#C79A52";
  ctx.lineWidth = 5;
  ctx.strokeRect(28, 34, w - 56, h - 68);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(40, 46, w - 80, h - 92);

  // Embossed volcano emblem on cover
  ctx.fillStyle = "rgba(199,154,82,0.85)";
  ctx.beginPath();
  ctx.moveTo(w * 0.5 - 88, h * 0.6);
  ctx.lineTo(w * 0.5 - 24, h * 0.44);
  ctx.lineTo(w * 0.5 + 24, h * 0.44);
  ctx.lineTo(w * 0.5 + 88, h * 0.6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#5C3522";
  ctx.fillRect(88, 128, w - 176, 124);
  ctx.strokeStyle = "#C79A52";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(88, 128, w - 176, 124);

  ctx.fillStyle = "#F5E5C4";
  ctx.textAlign = "center";
  ctx.font = "700 32px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("ATLAS GEOLOGI", w * 0.5, 182);
  ctx.font = "600 18px 'JetBrains Mono', monospace";
  ctx.fillStyle = "#E4C07A";
  ctx.fillText("NUSANTARA · ZONA SUBDUKSI", w * 0.5, 222);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTabletopTexture(seed = 202) {
  const w = 1024;
  const h = 1024;
  const rng = mulberry32(seed);
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d");

  const g = ctx.createRadialGradient(w * 0.5, h * 0.45, 80, w * 0.5, h * 0.5, w * 0.72);
  g.addColorStop(0, "#E7D7BC");
  g.addColorStop(0.65, "#CBB695");
  g.addColorStop(1, "#9B8363");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural drafting mat grid
  ctx.strokeStyle = "rgba(62,48,34,0.08)";
  ctx.lineWidth = 1;
  const step = 64;
  for (let i = 0; i <= w; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, h);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(w, i);
    ctx.stroke();
  }

  for (let i = 0; i < 4000; i++) {
    ctx.fillStyle = rng() > 0.5 ? "rgba(255,250,240,0.04)" : "rgba(40,30,20,0.04)";
    ctx.fillRect(rng() * w, rng() * h, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTerraceTexture(seed = 303) {
  const w = 512;
  const h = 512;
  const rng = mulberry32(seed);
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d");

  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#7AA858");
  g.addColorStop(0.55, "#4B7843");
  g.addColorStop(1, "#32522D");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Curved rice-paddy contour ribs
  for (let i = 1; i <= 9; i++) {
    const y0 = (h * i) / 10;
    ctx.strokeStyle = "rgba(232,248,200,0.34)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 12) {
      const y = y0 + Math.sin(x * 0.018 + i * 0.7) * 14;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.strokeStyle = "rgba(22,42,18,0.28)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 12) {
      const y = y0 + 4 + Math.sin(x * 0.018 + i * 0.7) * 14;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  for (let i = 0; i < 2000; i++) {
    ctx.fillStyle = rng() > 0.5 ? "rgba(255,255,220,0.06)" : "rgba(18,32,12,0.07)";
    ctx.fillRect(rng() * w, rng() * h, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

import { lerp, pulseBell, seg, smootherstep } from "./math.js";

/**
 * Keyframed portrait 9:16 camera rig.
 * Keeps focal center shifted slightly right (+0.16 x) and lower (-0.42 y) in lookAt
 * so subjects sit comfortably in the TikTok/Reels/Shorts safe corridor (x:40..580, y:210..845).
 */
const CAM_KEYS = [
  { t: 0.0, pos: [0.35, 3.8, 6.2], look: [0.16, 0.35, 0.0], fov: 42 },
  { t: 2.2, pos: [0.38, 1.45, 7.2], look: [0.16, 0.42, 0.0], fov: 42 },
  { t: 5.3, pos: [0.36, 1.28, 7.1], look: [0.16, 0.38, 0.0], fov: 44 },
  { t: 9.8, pos: [-0.28, 1.05, 6.9], look: [0.12, 0.12, 0.0], fov: 44 },
  { t: 13.4, pos: [0.18, 0.25, 7.3], look: [0.14, -0.55, 0.0], fov: 42 },
  { t: 17.0, pos: [0.18, -1.35, 7.6], look: [0.14, -1.62, 0.0], fov: 42 },
  { t: 23.4, pos: [0.05, -1.55, 6.8], look: [0.12, -1.78, 0.0], fov: 42 },
  { t: 29.0, pos: [0.08, -2.05, 5.5], look: [0.1, -2.18, 0.0], fov: 39 },
  { t: 33.6, pos: [0.28, -2.18, 5.0], look: [0.24, -2.35, 0.0], fov: 37 },
  { t: 44.5, pos: [0.32, -2.1, 4.9], look: [0.26, -2.28, 0.0], fov: 37 },
  { t: 48.0, pos: [0.22, -1.65, 5.6], look: [0.16, -1.6, 0.0], fov: 42 },
  { t: 55.0, pos: [0.18, -0.68, 5.5], look: [0.14, -0.78, 0.0], fov: 43 },
  { t: 60.9, pos: [0.16, -0.35, 5.3], look: [0.12, -0.28, 0.0], fov: 43 },
  { t: 68.5, pos: [0.16, 0.68, 5.1], look: [0.12, 0.55, 0.0], fov: 42 },
  { t: 74.2, pos: [0.2, 1.55, 5.1], look: [0.14, 1.25, 0.0], fov: 42 },
  { t: 79.61, pos: [0.22, 1.68, 4.95], look: [0.14, 1.32, 0.0], fov: 41 },
  { t: 80.37, pos: [0.22, 1.68, 4.95], look: [0.14, 1.32, 0.0], fov: 41 },
  { t: 81.4, pos: [0.28, 2.25, 8.6], look: [0.16, 1.35, 0.0], fov: 44 },
  { t: 86.5, pos: [0.26, 2.05, 8.2], look: [0.16, 1.15, 0.0], fov: 44 },
  { t: 90.0, pos: [0.24, 1.25, 6.2], look: [0.14, 0.58, 0.0], fov: 43 },
  { t: 99.0, pos: [-0.32, 1.18, 6.1], look: [0.1, 0.52, 0.0], fov: 43 },
  { t: 105.5, pos: [0.42, 1.22, 6.3], look: [0.16, 0.52, 0.0], fov: 43 },
  { t: 109.5, pos: [0.32, 0.2, 10.2], look: [0.16, -0.62, 0.0], fov: 44 },
  { t: 118.0, pos: [0.34, 0.22, 10.6], look: [0.16, -0.64, 0.0], fov: 44 },
];

export function evaluateCamera(t, camera) {
  let i = 0;
  while (i < CAM_KEYS.length - 2 && t > CAM_KEYS[i + 1].t) i++;
  const k0 = CAM_KEYS[i];
  const k1 = CAM_KEYS[Math.min(i + 1, CAM_KEYS.length - 1)];
  const u = smootherstep(seg(t, k0.t, k1.t));

  let px = lerp(k0.pos[0], k1.pos[0], u);
  let py = lerp(k0.pos[1], k1.pos[1], u);
  let pz = lerp(k0.pos[2], k1.pos[2], u);
  const lx = lerp(k0.look[0], k1.look[0], u);
  const ly = lerp(k0.look[1], k1.look[1], u);
  const lz = lerp(k0.look[2], k1.look[2], u);
  const fov = lerp(k0.fov, k1.fov, u);

  // Brief eruption camera impact jolt right after 80.37s (never during 79.61-80.37 silence!)
  if (t >= 80.37 && t < 81.45) {
    const dt = t - 80.37;
    const decay = Math.exp(-dt * 4.5);
    px += Math.sin(dt * 42) * 0.055 * decay;
    py += Math.cos(dt * 35) * 0.075 * decay;
  }

  // Subtle tremor during S2 seismic highlight
  const quake = pulseBell(t, 9.6, 2.2) * 0.014;
  px += Math.sin(t * 28) * quake;

  camera.position.set(px, py, pz);
  camera.fov = fov;
  camera.updateProjectionMatrix();
  camera.lookAt(lx, ly, lz);
}

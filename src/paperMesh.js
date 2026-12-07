import * as THREE from "three";
import { PALETTE } from "./palette.js";

/**
 * Normalize planar UVs on extruded paper geometry across bounding box [0..1]
 * so procedural cotton-rag and watercolor wash textures map evenly without distortion.
 */
function normalizeFaceUVs(geom) {
  geom.computeBoundingBox();
  const bb = geom.boundingBox;
  const dx = Math.max(1e-4, bb.max.x - bb.min.x);
  const dy = Math.max(1e-4, bb.max.y - bb.min.y);
  const pos = geom.attributes.position;
  const uv = geom.attributes.uv;
  if (!pos || !uv) return;
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) - bb.min.x) / dx;
    const v = (pos.getY(i) - bb.min.y) / dy;
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
}

export function createPaperMaterial({
  color = "#FFFFFF",
  map = null,
  ragMaps = null,
  roughness = 0.88,
  metalness = 0.02,
  emissive = "#000000",
  emissiveIntensity = 0,
  transparent = false,
  opacity = 1.0,
} = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    map,
    roughnessMap: ragMaps?.roughnessMap || null,
    bumpMap: ragMaps?.bumpMap || null,
    bumpScale: ragMaps ? 0.014 : 0,
    roughness,
    metalness,
    emissive,
    emissiveIntensity,
    transparent,
    opacity,
  });
}

export function createCoreEdgeMaterial(ragMaps = null, tint = PALETTE.paperEdge) {
  return new THREE.MeshStandardMaterial({
    color: tint,
    roughnessMap: ragMaps?.roughnessMap || null,
    roughness: 0.92,
    metalness: 0.01,
  });
}

/**
 * Create a tactile extruded cut-paper card with crisp light-paper core bevels.
 * Centered on Z around 0 (shifted by -depth/2) so Z-plane offsets stay exact.
 */
export function createPaperCard(
  shape,
  {
    depth = 0.06,
    bevelThickness = 0.008,
    bevelSize = 0.007,
    curveSegments = 20,
    frontMat,
    edgeMat,
    centerZ = true,
    castShadow = true,
    receiveShadow = true,
  }
) {
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments: 2,
    curveSegments,
  });
  normalizeFaceUVs(geom);
  if (centerZ) {
    geom.translate(0, 0, -depth * 0.5);
  }
  const mats = edgeMat ? [frontMat, edgeMat] : frontMat;
  const mesh = new THREE.Mesh(geom, mats);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  return mesh;
}

/**
 * Build a THREE.Shape from an array of [x, y] pairs with optional smooth spline curve.
 */
export function shapeFromPoints(pts, smooth = false) {
  const s = new THREE.Shape();
  if (!pts.length) return s;
  s.moveTo(pts[0][0], pts[0][1]);
  if (smooth && pts.length >= 3) {
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
      const my = (pts[i][1] + pts[i + 1][1]) * 0.5;
      s.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    const last = pts[pts.length - 1];
    s.lineTo(last[0], last[1]);
  } else {
    for (let i = 1; i < pts.length; i++) {
      s.lineTo(pts[i][0], pts[i][1]);
    }
  }
  s.closePath();
  return s;
}

/**
 * Create a visible scored fold tab / hinge strip anchored at local y=0,
 * so pop-up silhouettes sit physically hinged on the ground plane.
 */
export function createHingedCardGroup({
  width = 1.6,
  y = 0,
  z = 0,
  tabMat,
} = {}) {
  const g = new THREE.Group();
  g.position.set(0, y, z);

  if (tabMat) {
    const tab = new THREE.Mesh(new THREE.BoxGeometry(width, 0.025, 0.09), tabMat);
    tab.position.set(0, 0.012, 0);
    tab.castShadow = true;
    tab.receiveShadow = true;
    g.add(tab);
  }

  return g;
}

/**
 * Apply pop-up hinge rotation cleanly without clipping below y=0.
 * fold in [0..1] (0 = laid flat backwards, 1 = standing upright 0 rad).
 */
export function setFoldState(group, foldProgress, flatSign = -1) {
  const p = Math.max(0, Math.min(1.12, foldProgress));
  group.rotation.x = flatSign * (Math.PI * 0.5) * (1 - p);
  group.visible = foldProgress > 0.008;
}

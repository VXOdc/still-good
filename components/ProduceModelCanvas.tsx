"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { ProduceModelKind } from "@/components/ProduceModel";

/* ------------------------------------------------------------------ */
/* Produce definitions                                                 */
/* ------------------------------------------------------------------ */

type Finish = {
  color: string;
  blush: string;
  inside: string;
  core: string;
  leaf: string;
  roughness: number;
  clearcoat: number;
  sheen: number;
  bump: number;
  profile: readonly (readonly [number, number])[];
};

const produce: Record<ProduceModelKind, Finish> = {
  pear: { color: "#b9d65a", blush: "#e3c25a", inside: "#f7ecc4", core: "#e9d594", leaf: "#7fa23c", roughness: 0.46, clearcoat: 0.22, sheen: 0.3, bump: 0.9, profile: [[0, 0], [.45, .08], [.75, .32], [.91, .72], [.86, 1.05], [.62, 1.42], [.38, 1.72], [.28, 1.98], [.3, 2.12], [0, 2.15]] },
  apple: { color: "#cf4f3f", blush: "#e8a24a", inside: "#f6ecc9", core: "#e7d59f", leaf: "#7fa23c", roughness: 0.28, clearcoat: 0.7, sheen: 0.1, bump: 0.35, profile: [[0, 0], [.53, .07], [.83, .3], [.91, .66], [.88, 1.02], [.76, 1.35], [.53, 1.58], [.32, 1.64], [0, 1.58]] },
  tomato: { color: "#e2523a", blush: "#f08a4a", inside: "#f2a190", core: "#f6d9a6", leaf: "#5f9142", roughness: 0.22, clearcoat: 0.85, sheen: 0.05, bump: 0.2, profile: [[0, 0], [.48, .08], [.82, .28], [.96, .6], [.91, .92], [.72, 1.13], [.42, 1.23], [0, 1.15]] },
  pepper: { color: "#e2a23c", blush: "#d2552f", inside: "#f6e7b4", core: "#f4efcb", leaf: "#5b8a3f", roughness: 0.2, clearcoat: 0.9, sheen: 0.05, bump: 0.15, profile: [[0, 0], [.36, .05], [.59, .25], [.76, .58], [.79, .98], [.66, 1.38], [.48, 1.57], [.28, 1.52], [.17, 1.35], [0, 1.32]] },
  onion: { color: "#b58bd2", blush: "#7d4f9c", inside: "#f6ebd6", core: "#e9f0c9", leaf: "#8aa857", roughness: 0.5, clearcoat: 0.3, sheen: 0.6, bump: 0.8, profile: [[0, 0], [.45, .08], [.78, .35], [.92, .76], [.82, 1.16], [.55, 1.48], [.25, 1.67], [.05, 1.78], [0, 1.8]] },
  carrot: { color: "#ee8a3a", blush: "#cf5f22", inside: "#f9c77a", core: "#fbe1a0", leaf: "#62923f", roughness: 0.55, clearcoat: 0.12, sheen: 0.2, bump: 1, profile: [[0, 0], [.18, .07], [.34, .35], [.49, .8], [.54, 1.3], [.43, 1.78], [.3, 2.05], [.2, 2.16], [0, 2.16]] },
};

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mix(a: string, b: string, t: number) {
  return `#${new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString()}`;
}

function smoothProfile(raw: Finish["profile"]) {
  const control = raw.map(([r, h]) => new THREE.Vector2(r, h));
  const curve = new THREE.SplineCurve(control);
  const points = curve.getPoints(72).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y));
  points[0].x = 0;
  points[points.length - 1].x = 0;
  return points;
}

function radiusAt(points: THREE.Vector2[], y: number) {
  let best = 0;
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1];
    const b = points[i];
    const lo = Math.min(a.y, b.y);
    const hi = Math.max(a.y, b.y);
    if (y < lo || y > hi || hi - lo < 1e-6) continue;
    const t = (y - a.y) / (b.y - a.y);
    best = Math.max(best, a.x + (b.x - a.x) * t);
  }
  return best;
}

function canvasTexture(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void, srgb: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) paint(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/* Skin: colour map + bump map painted procedurally so every fruit has its own surface. */
function makeSkin(kind: ProduceModelKind, f: Finish) {
  const W = 1024;
  const H = 512;
  const seed = kind.length * 977 + kind.charCodeAt(0) * 31;
  const map = canvasTexture(W, H, (ctx) => {
    const rand = rng(seed);
    const grad = ctx.createLinearGradient(0, H, 0, 0);
    grad.addColorStop(0, mix(f.color, "#000000", 0.18));
    grad.addColorStop(0.35, f.color);
    grad.addColorStop(0.8, mix(f.color, f.blush, 0.35));
    grad.addColorStop(1, mix(f.color, "#2f2a12", 0.35));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    // large soft blush patches, wrapped so the seam stays invisible
    for (let i = 0; i < 26; i += 1) {
      const x = rand() * W;
      const y = rand() * H;
      const r = 60 + rand() * 150;
      const c = rand() > 0.5 ? f.blush : mix(f.color, "#ffffff", 0.35);
      for (const dx of [-W, 0, W]) {
        const g = ctx.createRadialGradient(x + dx, y, 0, x + dx, y, r);
        g.addColorStop(0, `${c}55`);
        g.addColorStop(1, `${c}00`);
        ctx.fillStyle = g;
        ctx.fillRect(x + dx - r, y - r, r * 2, r * 2);
      }
    }
    if (kind === "apple") {
      ctx.globalAlpha = 0.22;
      for (let i = 0; i < 150; i += 1) {
        const x = rand() * W;
        ctx.strokeStyle = rand() > 0.4 ? "#f4c96a" : "#7a1713";
        ctx.lineWidth = 2 + rand() * 6;
        ctx.beginPath();
        ctx.moveTo(x, H);
        ctx.quadraticCurveTo(x + (rand() - 0.5) * 40, H * 0.5, x + (rand() - 0.5) * 30, rand() * H * 0.4);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    if (kind === "pear") {
      for (let i = 0; i < 900; i += 1) {
        ctx.fillStyle = `rgba(112,84,38,${0.18 + rand() * 0.35})`;
        ctx.beginPath();
        ctx.arc(rand() * W, H * 0.06 + rand() * H * 0.9, 0.8 + rand() * 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (kind === "onion") {
      ctx.globalAlpha = 0.3;
      for (let i = 0; i < 260; i += 1) {
        const x = rand() * W;
        ctx.strokeStyle = rand() > 0.5 ? "#4a2a63" : "#e6cdf1";
        ctx.lineWidth = 1 + rand() * 3;
        ctx.beginPath();
        ctx.moveTo(x, H);
        ctx.bezierCurveTo(x + 14, H * 0.66, x - 14, H * 0.33, x + (rand() - 0.5) * 20, 0);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    if (kind === "carrot") {
      for (let i = 0; i < 70; i += 1) {
        const y = rand() * H;
        ctx.strokeStyle = `rgba(122,52,12,${0.2 + rand() * 0.25})`;
        ctx.lineWidth = 1 + rand() * 2;
        const x = rand() * W;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 40 + rand() * 120, y + (rand() - 0.5) * 4);
        ctx.stroke();
      }
    }
    if (kind === "tomato" || kind === "pepper") {
      ctx.globalAlpha = 0.12;
      for (let i = 0; i < 6; i += 1) {
        const x = (i / 6) * W;
        const g = ctx.createLinearGradient(x - 40, 0, x + 40, 0);
        g.addColorStop(0, "#00000000");
        g.addColorStop(0.5, "#000000");
        g.addColorStop(1, "#00000000");
        ctx.fillStyle = g;
        ctx.fillRect(x - 40, 0, 80, H);
      }
      ctx.globalAlpha = 1;
    }
  }, true);

  const bump = canvasTexture(W, H, (ctx) => {
    const rand = rng(seed + 7);
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, W, H);
    const count = kind === "pear" || kind === "carrot" || kind === "onion" ? 5200 : 1400;
    for (let i = 0; i < count; i += 1) {
      const v = 90 + Math.floor(rand() * 90);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      const s = 1 + rand() * (kind === "pear" ? 3 : 2);
      ctx.fillRect(rand() * W, rand() * H, s, s);
    }
    if (kind === "carrot") {
      for (let y = 0; y < H; y += 18 + Math.floor(rand() * 18)) {
        ctx.fillStyle = "rgba(40,40,40,.55)";
        ctx.fillRect(0, y, W, 2);
      }
    }
  }, false);
  return { map, bump };
}

/* Cut face: flesh, core and kind-specific structure, painted per silhouette row. */
function makeCut(kind: ProduceModelKind, f: Finish, points: THREE.Vector2[], maxR: number, maxH: number) {
  const W = 512;
  const H = 512;
  return canvasTexture(W, H, (ctx) => {
    const rand = rng(kind.charCodeAt(1) * 311);
    ctx.fillStyle = f.inside;
    ctx.fillRect(0, 0, W, H);
    for (let row = 0; row < H; row += 1) {
      const y = (1 - (row + 0.5) / H) * maxH;
      const r = radiusAt(points, y);
      if (r <= 0.001) continue;
      const x0 = ((-r + maxR) / (2 * maxR)) * W;
      const x1 = ((r + maxR) / (2 * maxR)) * W;
      const g = ctx.createLinearGradient(x0, 0, x1, 0);
      const rim = mix(f.inside, f.color, kind === "onion" ? 0.18 : 0.22);
      g.addColorStop(0, mix(f.color, "#000000", 0.1));
      g.addColorStop(0.025, rim);
      g.addColorStop(0.1, f.inside);
      g.addColorStop(0.5, mix(f.inside, f.core, 0.55));
      g.addColorStop(0.9, f.inside);
      g.addColorStop(0.975, rim);
      g.addColorStop(1, mix(f.color, "#000000", 0.1));
      ctx.fillStyle = g;
      ctx.fillRect(x0, row, x1 - x0, 1.2);
    }
    const cx = W / 2;
    ctx.save();
    // clip to the silhouette so detail never leaks outside the fruit
    ctx.beginPath();
    for (let row = 0; row < H; row += 2) {
      const y = (1 - (row + 0.5) / H) * maxH;
      const x = ((radiusAt(points, y) + maxR) / (2 * maxR)) * W;
      if (row === 0) ctx.moveTo(x, row);
      else ctx.lineTo(x, row);
    }
    for (let row = H - 2; row >= 0; row -= 2) {
      const y = (1 - (row + 0.5) / H) * maxH;
      ctx.lineTo(((-radiusAt(points, y) + maxR) / (2 * maxR)) * W, row);
    }
    ctx.closePath();
    ctx.clip();

    if (kind === "onion") {
      for (let i = 1; i < 9; i += 1) {
        const s = i / 9;
        ctx.strokeStyle = `rgba(150,110,170,${0.5 - s * 0.28})`;
        ctx.lineWidth = 2.2;
        for (const sign of [1, -1]) {
          ctx.beginPath();
          for (let row = 0; row < H; row += 3) {
            const y = (1 - (row + 0.5) / H) * maxH;
            const x = ((sign * radiusAt(points, y) * s + maxR) / (2 * maxR)) * W;
            if (row === 0) ctx.moveTo(x, row);
            else ctx.lineTo(x, row);
          }
          ctx.stroke();
        }
      }
    } else if (kind === "carrot") {
      ctx.fillStyle = f.core;
      ctx.beginPath();
      ctx.ellipse(cx, H * 0.5, W * 0.085, H * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(190,100,30,.55)";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = "rgba(190,100,30,.22)";
      for (let i = 0; i < 60; i += 1) {
        const y = rand() * H;
        ctx.beginPath();
        ctx.moveTo(cx - 70 + rand() * 20, y);
        ctx.lineTo(cx + 70 - rand() * 20, y + (rand() - 0.5) * 6);
        ctx.stroke();
      }
    } else if (kind === "pepper") {
      const g = ctx.createRadialGradient(cx, H * 0.5, 0, cx, H * 0.5, W * 0.2);
      g.addColorStop(0, "#fffbe0");
      g.addColorStop(1, "#fffbe000");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "rgba(255,250,210,.95)";
      for (let i = 0; i < 38; i += 1) {
        ctx.beginPath();
        ctx.ellipse(cx + (rand() - 0.5) * W * 0.26, H * 0.5 + (rand() - 0.5) * H * 0.4, 6, 3.5, rand() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (kind === "tomato") {
      for (let i = 0; i < 3; i += 1) {
        const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
        const px = cx + Math.cos(a) * W * 0.12;
        const py = H * 0.5 + Math.sin(a) * H * 0.12;
        const g = ctx.createRadialGradient(px, py, 0, px, py, W * 0.14);
        g.addColorStop(0, "#f0d58acc");
        g.addColorStop(1, "#f0d58a00");
        ctx.fillStyle = g;
        ctx.fillRect(px - W * 0.15, py - W * 0.15, W * 0.3, W * 0.3);
        ctx.fillStyle = "#f7e9b8";
        for (let s = 0; s < 6; s += 1) {
          ctx.beginPath();
          ctx.ellipse(px + (rand() - 0.5) * 36, py + (rand() - 0.5) * 36, 5, 3, rand() * 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      // pear / apple: gritty flesh, a core outline and fibres
      for (let i = 0; i < 900; i += 1) {
        ctx.fillStyle = `rgba(255,250,225,${0.12 + rand() * 0.2})`;
        ctx.fillRect(rand() * W, rand() * H, 2, 2);
      }
      ctx.strokeStyle = "rgba(205,178,110,.75)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, H * 0.55, W * 0.095, H * 0.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(226,206,150,.55)";
      ctx.fill();
      ctx.strokeStyle = "rgba(205,178,110,.3)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 14; i += 1) {
        const a = (i / 14) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * W * 0.1, H * 0.55 + Math.sin(a) * H * 0.2);
        ctx.lineTo(cx + Math.cos(a) * W * 0.22, H * 0.55 + Math.sin(a) * H * 0.34);
        ctx.stroke();
      }
    }
    ctx.restore();
  }, true);
}

function softDot(color: string) {
  return canvasTexture(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, `${color}ff`);
    g.addColorStop(0.35, `${color}88`);
    g.addColorStop(1, `${color}00`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }, true);
}

function makeLeaf(length: number, width: number, color: string, bend = 0.3) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(width * 0.2, length * 0.25, width * 0.62, length * 0.6, 0, length);
  shape.bezierCurveTo(-width * 0.62, length * 0.6, -width * 0.2, length * 0.25, 0, 0);
  const geometry = new THREE.ShapeGeometry(shape, 14);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, Math.abs(x) * bend * 1.4 + y * y * bend * 0.18);
  }
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color, roughness: 0.5, side: THREE.DoubleSide, emissive: color, emissiveIntensity: 0.06 }),
  );
  mesh.castShadow = true;
  return mesh;
}

function addStem(group: THREE.Group, from: THREE.Vector3, to: THREE.Vector3, radius: number, color: string) {
  const mid = from.clone().lerp(to, 0.5).add(new THREE.Vector3(0.06, 0.02, 0));
  const curve = new THREE.CatmullRomCurve3([from, mid, to]);
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.75 });
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, radius, 10, false), material);
  mesh.castShadow = true;
  group.add(mesh);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.12, 12, 8), material);
  tip.position.copy(to);
  group.add(tip);
}

/* Everything that sits on the crown of each fruit. Returns the pieces that sway. */
function buildTop(kind: ProduceModelKind, f: Finish, topY: number, parent: THREE.Group) {
  const swayers: THREE.Object3D[] = [];
  const top = new THREE.Group();
  top.position.y = topY;
  parent.add(top);

  if (kind === "pear" || kind === "apple") {
    addStem(top, new THREE.Vector3(0, -0.08, 0), new THREE.Vector3(0.08, 0.38, 0), 0.032, "#6c4a34");
    const leaf = makeLeaf(0.78, 0.34, f.leaf, 0.4);
    leaf.position.set(0.04, 0.22, 0);
    leaf.rotation.set(-0.5, 0.35, -1.15);
    top.add(leaf);
    swayers.push(leaf);
  } else if (kind === "tomato") {
    const calyx = new THREE.Group();
    calyx.position.y = -0.04;
    for (let i = 0; i < 6; i += 1) {
      const sepal = makeLeaf(0.5, 0.16, f.leaf, 0.5);
      sepal.rotation.set(-1.25, (i / 6) * Math.PI * 2, 0.15, "YXZ");
      calyx.add(sepal);
      swayers.push(sepal);
    }
    top.add(calyx);
    addStem(top, new THREE.Vector3(0, -0.02, 0), new THREE.Vector3(0.04, 0.3, 0), 0.03, "#58773a");
  } else if (kind === "pepper") {
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({ color: f.leaf, roughness: 0.55 }),
    );
    cap.scale.set(1, 0.55, 1);
    cap.position.y = -0.05;
    cap.castShadow = true;
    top.add(cap);
    addStem(top, new THREE.Vector3(0, 0.02, 0), new THREE.Vector3(0.2, 0.42, 0), 0.05, "#55803a");
  } else if (kind === "onion") {
    const tuft = new THREE.Mesh(
      new THREE.ConeGeometry(0.09, 0.42, 14),
      new THREE.MeshStandardMaterial({ color: "#c9a96b", roughness: 0.8 }),
    );
    tuft.position.y = 0.16;
    tuft.rotation.z = -0.1;
    tuft.castShadow = true;
    top.add(tuft);
    const rootMat = new THREE.MeshStandardMaterial({ color: "#efe3c8", roughness: 0.9 });
    for (let i = 0; i < 18; i += 1) {
      const a = (i / 18) * Math.PI * 2;
      const root = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.008, 0.22, 4), rootMat);
      root.position.set(Math.cos(a) * 0.1, -topY - 0.02, Math.sin(a) * 0.1);
      root.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
      top.add(root);
    }
  } else {
    // carrot: a fan of feathery fronds
    for (let i = 0; i < 7; i += 1) {
      const frond = makeLeaf(0.95 + (i % 3) * 0.12, 0.13, mix(f.leaf, "#9fd05f", (i % 3) * 0.25), 0.2);
      frond.rotation.set(-0.15 - (i % 2) * 0.1, (i / 7) * Math.PI * 2, 0.42 + (i % 3) * 0.12, "YXZ");
      frond.position.y = -0.06;
      top.add(frond);
      swayers.push(frond);
    }
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.22, 0.1, 18),
      new THREE.MeshStandardMaterial({ color: "#c4601f", roughness: 0.7 }),
    );
    crown.position.y = -0.04;
    top.add(crown);
  }
  return swayers;
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

type Props = {
  kind: ProduceModelKind;
  reveal: number;
  clickToSlice?: boolean;
  onReady: (ready: boolean) => void;
  onFailure: () => void;
};

const easeOutBack = (t: number) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);

export function ProduceModelCanvas({ kind, reveal, clickToSlice = false, onReady, onFailure }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const revealRef = useRef(reveal);
  const pokeRef = useRef<(() => void) | null>(null);
  const clickRef = useRef(clickToSlice);

  useEffect(() => {
    clickRef.current = clickToSlice;
  }, [clickToSlice]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "default" });
    } catch {
      onFailure();
      return;
    }

    const f = produce[kind];
    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(item: T) => {
      disposables.push(item);
      return item;
    };

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 40);
    camera.position.set(3.4, 2.5, 7.4);
    const lookTarget = new THREE.Vector3(0, 1.0, 0);
    camera.lookAt(lookTarget);

    /* ---- Lighting: studio environment + warm key + coloured rims + a pointer-chasing light ---- */
    const pmrem = track(new THREE.PMREMGenerator(renderer));
    const envScene = new RoomEnvironment();
    const envTarget = track(pmrem.fromScene(envScene, 0.04));
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.55;
    envScene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        (Array.isArray(object.material) ? object.material : [object.material]).forEach((m) => m.dispose());
      }
    });

    scene.add(new THREE.HemisphereLight("#fff3dc", "#3a2c4d", 0.9));
    const key = new THREE.SpotLight("#fff0d2", 150, 22, Math.PI / 5.2, 0.55, 1.6);
    key.position.set(-4.2, 7.2, 5.6);
    key.target.position.set(0, 0.9, 0);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.025;
    key.shadow.radius = 5;
    scene.add(key, key.target);
    const rimPear = new THREE.PointLight("#d8ef86", 26, 14, 1.8);
    rimPear.position.set(3.6, 2.8, -2.8);
    const rimLilac = new THREE.PointLight("#c5b7f8", 24, 14, 1.8);
    rimLilac.position.set(-3.8, 1.8, -3);
    const kicker = new THREE.PointLight("#e78775", 10, 10, 2);
    kicker.position.set(2.8, 0.4, 3.2);
    const cursorLight = new THREE.PointLight("#fff1c8", 8, 8, 1.7);
    cursorLight.position.set(0, 2, 3);
    scene.add(rimPear, rimLilac, kicker, cursorLight);

    /* ---- Floor: contact shadow, soft light pool and thin glowing rings ---- */
    const floor = new THREE.Mesh(new THREE.CircleGeometry(3.4, 48), track(new THREE.ShadowMaterial({ opacity: 0.5 })));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.012;
    floor.receiveShadow = true;
    scene.add(floor);
    const poolMaterial = track(
      new THREE.MeshBasicMaterial({ map: track(softDot("#d8ef86")), transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    const pool = new THREE.Mesh(new THREE.CircleGeometry(2.7, 48), poolMaterial);
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = -0.006;
    scene.add(pool);
    const floorRing = new THREE.Mesh(
      new THREE.RingGeometry(1.92, 1.95, 96),
      track(new THREE.MeshBasicMaterial({ color: "#d8ef86", transparent: true, opacity: 0.4, side: THREE.DoubleSide })),
    );
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = 0.002;
    const floorRing2 = new THREE.Mesh(
      new THREE.RingGeometry(2.45, 2.46, 96),
      track(new THREE.MeshBasicMaterial({ color: "#c5b7f8", transparent: true, opacity: 0.25, side: THREE.DoubleSide })),
    );
    floorRing2.rotation.x = -Math.PI / 2;
    floorRing2.position.y = 0.002;
    scene.add(floorRing, floorRing2);

    /* ---- Fruit ---- */
    const stage = new THREE.Group();
    scene.add(stage);
    const model = new THREE.Group();
    stage.add(model);

    const points = smoothProfile(f.profile);
    const maxH = Math.max(...points.map((p) => p.y));
    const maxR = Math.max(...points.map((p) => p.x));
    const { map, bump } = makeSkin(kind, f);
    track(map);
    track(bump);
    const skin = track(
      new THREE.MeshPhysicalMaterial({
        map,
        bumpMap: bump,
        bumpScale: f.bump * 0.9,
        roughness: f.roughness,
        metalness: 0,
        clearcoat: f.clearcoat,
        clearcoatRoughness: 0.28,
        sheen: f.sheen,
        sheenColor: new THREE.Color(f.blush),
        sheenRoughness: 0.55,
        envMapIntensity: 0.9,
      }),
    );
    const cutTexture = track(makeCut(kind, f, points, maxR, maxH));
    const flesh = track(
      new THREE.MeshPhysicalMaterial({
        map: cutTexture,
        roughness: 0.38,
        clearcoat: 0.35,
        clearcoatRoughness: 0.4,
        sheen: 0.4,
        sheenColor: new THREE.Color("#fff6d8"),
        side: THREE.DoubleSide,
      }),
    );

    const whole = new THREE.Mesh(track(new THREE.LatheGeometry(points, 96)), skin);
    whole.castShadow = true;
    whole.receiveShadow = true;
    model.add(whole);

    const makeHalf = (side: 1 | -1) => {
      // side 1 → the x ≥ 0 half, side -1 → the x ≤ 0 half. UVs are remapped so the skin matches the whole fruit.
      const start = side === 1 ? 0 : Math.PI;
      const geometry = track(new THREE.LatheGeometry(points, 64, start, Math.PI));
      const uv = geometry.attributes.uv;
      for (let i = 0; i < uv.count; i += 1) uv.setX(i, uv.getX(i) * 0.5 + start / (Math.PI * 2));
      const group = new THREE.Group();
      const shell = new THREE.Mesh(geometry, skin);
      shell.castShadow = true;
      shell.receiveShadow = true;
      group.add(shell);

      // flat cut face in the YZ plane, textured from the silhouette
      const outline = new THREE.Shape();
      outline.moveTo(0, points[0].y);
      for (let i = 1; i < points.length; i += 1) outline.lineTo(points[i].x, points[i].y);
      for (let i = points.length - 2; i >= 1; i -= 1) outline.lineTo(-points[i].x, points[i].y);
      outline.closePath();
      const capGeometry = track(new THREE.ShapeGeometry(outline, 12));
      const cpos = capGeometry.attributes.position;
      const cuv = capGeometry.attributes.uv;
      for (let i = 0; i < cpos.count; i += 1) {
        cuv.setXY(i, (cpos.getX(i) + maxR) / (2 * maxR), cpos.getY(i) / maxH);
      }
      const cap = new THREE.Mesh(capGeometry, flesh);
      cap.rotation.y = side === 1 ? -Math.PI / 2 : Math.PI / 2;
      cap.position.x = side === 1 ? 0.001 : -0.001;
      cap.receiveShadow = true;
      group.add(cap);
      return group;
    };
    const halfR = makeHalf(1);
    const halfL = makeHalf(-1);
    const halves = new THREE.Group();
    halves.add(halfR, halfL);
    model.add(halves);

    const swayers = buildTop(kind, f, points[points.length - 1].y, model);
    const swayBase = swayers.map((item) => item.rotation.x);

    // seeds sit on the cut faces
    if (kind === "pear" || kind === "apple" || kind === "pepper" || kind === "tomato") {
      const seedMat = track(new THREE.MeshStandardMaterial({ color: "#5a3a26", roughness: 0.55 }));
      const seedGeo = track(new THREE.SphereGeometry(0.05, 14, 10));
      const spots: readonly (readonly [number, number])[] = kind === "pepper"
        ? [[-0.1, 0.8], [0.12, 0.95], [0.02, 0.7], [-0.05, 1.05]]
        : [[-0.09, maxH * 0.5], [0.1, maxH * 0.55], [0, maxH * 0.43]];
      for (const [z, y] of spots) {
        for (const side of [1, -1] as const) {
          const seed = new THREE.Mesh(seedGeo, seedMat);
          seed.scale.set(0.45, 1.35, 0.8);
          seed.position.set(side * 0.004, y, z);
          (side === 1 ? halfR : halfL).add(seed);
        }
      }
    }

    // fine orbit rings
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.006, 6, 160), track(new THREE.MeshBasicMaterial({ color: "#d8ef86", transparent: true, opacity: 0.35 })));
    ringA.rotation.x = Math.PI * 0.39;
    ringA.position.y = maxH * 0.5;
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.005, 6, 160), track(new THREE.MeshBasicMaterial({ color: "#c5b7f8", transparent: true, opacity: 0.26 })));
    ringB.rotation.set(Math.PI * 0.62, 0.25, 0.3);
    ringB.position.y = maxH * 0.5 + 0.05;
    stage.add(ringA, ringB);

    // dust motes / pollen that glow in the rim light and scatter on click
    const COUNT = 120;
    const motes = Array.from({ length: COUNT }, (_, i) => {
      const r = rng(i * 17 + 3);
      return { a: r() * Math.PI * 2, rad: 1.2 + r() * 1.7, y: r() * 2.8 - 0.1, speed: 0.08 + r() * 0.3, wob: r() * 6 };
    });
    const moteGeo = track(new THREE.BufferGeometry());
    const motePos = new Float32Array(COUNT * 3);
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    const points3d = new THREE.Points(
      moteGeo,
      track(new THREE.PointsMaterial({ map: track(softDot("#ffffff")), color: "#e8f7a8", size: 0.09, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true })),
    );
    points3d.frustumCulled = false;
    stage.add(points3d);

    /* ---- State and interaction ---- */
    const state = {
      revealNow: revealRef.current / 100,
      revealTarget: revealRef.current / 100,
      sliced: 0,
      yaw: 0,
      pitch: 0,
      pointerX: 0,
      pointerY: 0,
      inside: false,
      burst: 0,
      spin: 0,
      spawn: 0,
      scroll: 0,
    };
    model.rotation.z = kind === "carrot" ? -0.15 : -0.035;
    let raf = 0;
    let running = false;
    let visible = true;
    let readyFired = false;
    let last = performance.now();

    const motionOn = () => document.documentElement.dataset.motion !== "off";

    const apply = (time: number, dt: number) => {
      const animate = motionOn();
      if (!animate) state.spawn = 1;
      const target = Math.max(state.revealTarget, state.sliced);
      state.revealNow += (target - state.revealNow) * (animate ? 1 - Math.pow(0.0009, dt) : 1);
      if (Math.abs(target - state.revealNow) < 0.001) state.revealNow = target;
      const r = state.revealNow;
      const eased = r * r * (3 - 2 * r);

      whole.visible = r < 0.002;
      halves.visible = r >= 0.002;
      halfR.position.x = eased * 0.95;
      halfL.position.x = -eased * 0.95;
      halfR.rotation.y = eased * 1.22;
      halfL.rotation.y = -eased * 1.22;

      state.spawn = Math.min(1, state.spawn + dt / 0.9);
      const pop = animate ? easeOutBack(state.spawn) : 1;
      stage.scale.setScalar(0.6 + 0.4 * pop);
      stage.position.y = (1 - state.spawn) * -0.3;

      state.burst *= Math.pow(0.02, dt);
      state.spin *= Math.pow(0.08, dt);

      const t = time / 1000;
      const sway = animate ? Math.sin(t * 0.55) * 0.42 * (1 - eased * 0.75) : 0;
      const hoverYaw = state.pointerX * 0.55 * (1 - eased * 0.6);
      const targetYaw = sway + hoverYaw + state.scroll * 0.9 + state.spin;
      const targetPitch = -state.pointerY * 0.2;
      const follow = animate ? 1 - Math.pow(0.004, dt) : 1;
      state.yaw += (targetYaw - state.yaw) * follow;
      state.pitch += (targetPitch - state.pitch) * follow;
      model.rotation.y = state.yaw;
      model.rotation.x = state.pitch;
      model.position.y = animate ? Math.sin(t * 1.1) * 0.035 : 0;
      model.scale.setScalar(1 + state.burst * 0.06);

      for (let i = 0; i < swayers.length; i += 1) {
        swayers[i].rotation.x = swayBase[i] + (animate ? Math.sin(t * 1.6 + i) * 0.06 : 0);
      }

      ringA.rotation.z = animate ? t * 0.18 : 0;
      ringB.rotation.z = animate ? -t * 0.12 : 0.3;
      floorRing.scale.setScalar(1 + state.burst * 0.25);
      poolMaterial.opacity = 0.3 + state.burst * 0.3 + (state.inside ? 0.08 : 0);

      cursorLight.position.x += (state.pointerX * 3.4 - cursorLight.position.x) * follow;
      cursorLight.position.y += (2.1 - state.pointerY * 1.6 - cursorLight.position.y) * follow;
      cursorLight.intensity = 8 + (state.inside ? 10 : 0) + state.burst * 22;

      for (let i = 0; i < COUNT; i += 1) {
        const m = motes[i];
        const a = m.a + (animate ? t * m.speed : 0);
        const rad = m.rad * (1 + state.burst * 0.5);
        motePos[i * 3] = Math.cos(a) * rad;
        motePos[i * 3 + 1] = Math.max(0.02, m.y + (animate ? Math.sin(t * 0.6 + m.wob) * 0.12 : 0) + state.burst * 0.3);
        motePos[i * 3 + 2] = Math.sin(a) * rad;
      }
      moteGeo.attributes.position.needsUpdate = true;
    };

    const render = (time: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (time - last) / 1000));
      last = time;
      apply(time, dt);
      try {
        renderer.render(scene, camera);
      } catch {
        onFailure();
        return false;
      }
      if (!readyFired) {
        readyFired = true;
        canvas.dataset.ready = "true";
        onReady(true);
      }
      return true;
    };

    const loop = (time: number) => {
      raf = 0;
      if (!running) return;
      if (!render(time)) return;
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || !visible || document.hidden || !motionOn()) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
    const once = () => {
      if (!running) render(performance.now());
    };
    pokeRef.current = () => {
      state.revealTarget = revealRef.current / 100;
      if (motionOn()) start();
      else once();
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / rect.height;
      // keep the whole fruit in frame on narrow or short stages
      camera.position.z = 7.4 + Math.max(0, 1.05 - camera.aspect) * 3.2;
      camera.updateProjectionMatrix();
      camera.lookAt(lookTarget);
      once();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width) return;
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      state.pointerX = Math.max(-1.4, Math.min(1.4, nx));
      state.pointerY = Math.max(-1.4, Math.min(1.4, ny));
      state.inside = Math.abs(nx) <= 1 && Math.abs(ny) <= 1;
      if (motionOn()) start();
    };
    const onDown = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) return;
      state.burst = 1;
      state.spin += (Math.random() > 0.5 ? 1 : -1) * 1.1;
      if (clickRef.current) state.sliced = state.sliced > 0.5 ? 0 : 1;
      if (motionOn()) start();
      else once();
    };
    const onScroll = () => {
      const rect = canvas.getBoundingClientRect();
      const centre = rect.top + rect.height / 2;
      state.scroll = Math.max(-1, Math.min(1, (centre - window.innerHeight / 2) / window.innerHeight)) * -0.6;
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) start();
        else stop();
      },
      { threshold: 0.02 },
    );
    io.observe(canvas);

    const motionObserver = new MutationObserver(() => {
      if (motionOn()) start();
      else {
        stop();
        once();
      }
    });
    motionObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      stop();
      onFailure();
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);

    onScroll();
    resize();
    start();

    return () => {
      stop();
      pokeRef.current = null;
      io.disconnect();
      motionObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
      if (canvas.dataset.ready === "true") onReady(false);
      delete canvas.dataset.ready;
    };
  }, [kind, onFailure, onReady]);

  useEffect(() => {
    revealRef.current = reveal;
    pokeRef.current?.();
  }, [reveal]);

  return <canvas ref={canvasRef} className="produce-model-canvas" aria-hidden="true" />;
}

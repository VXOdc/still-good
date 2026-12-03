"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { IngredientId } from "@/lib/fridgeRescue";
import styles from "@/components/fridge-rescue/FridgeRescue.module.css";

type Props = {
  fridgeOpen: boolean;
  selectedIngredient: IngredientId | null;
  visibleCounts: Readonly<Record<IngredientId, number>>;
  mealIngredients: readonly IngredientId[];
  paused: boolean;
  reducedMotion: boolean;
  onSelectIngredient: (ingredient: IngredientId) => void;
  onReady: () => void;
  onFailure: () => void;
};

type IngredientObject = { id: IngredientId; group: THREE.Group; marker: THREE.Mesh };

function material(color: string, roughness = 0.72, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function addCylinder(
  parent: THREE.Object3D,
  position: THREE.Vector3Tuple,
  radiusTop: number,
  radiusBottom: number,
  height: number,
  color: string,
  radialSegments = 24,
) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radialSegments),
    material(color),
  );
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function leafGeometry(length: number, width: number, bend: number) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(width * 0.3, length * 0.2, width * 0.7, length * 0.62, 0, length);
  shape.bezierCurveTo(-width * 0.7, length * 0.62, -width * 0.3, length * 0.2, 0, 0);
  const geometry = new THREE.ShapeGeometry(shape, 12);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, Math.abs(x) * bend * 1.6 + Math.sin(y * 9) * 0.012 + y * y * bend * 0.3);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function addSpinach(parent: THREE.Object3D) {
  const greens = new THREE.Group();
  const stemMat = material("#d5d5a4", 0.7);
  for (let index = 0; index < 9; index += 1) {
    const angle = (index / 9) * Math.PI * 2;
    const leaf = new THREE.Mesh(
      leafGeometry(0.46 + (index % 3) * 0.07, 0.3, 0.35),
      new THREE.MeshStandardMaterial({ color: index % 2 ? "#4f7a45" : "#6a9a58", roughness: 0.5, side: THREE.DoubleSide }),
    );
    leaf.rotation.set(-1.0 + (index % 3) * 0.14, angle, 0, "YXZ");
    leaf.position.set(Math.sin(angle) * 0.03, 0.12, Math.cos(angle) * 0.03);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    greens.add(leaf);
  }
  const stems = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.3, 10), stemMat);
  stems.position.y = 0.08;
  stems.castShadow = true;
  greens.add(stems);
  greens.userData.ingredientId = "spinach";
  parent.add(greens);
  return greens;
}

function addPepper(parent: THREE.Object3D, x: number, y: number, z: number, tint = "#df9a52") {
  const pepper = new THREE.Group();
  const profile = [[0, 0], [0.2, 0.02], [0.36, 0.14], [0.43, 0.34], [0.4, 0.58], [0.3, 0.76], [0.16, 0.86], [0, 0.88]].map(
    ([r, h]) => new THREE.Vector2(r, h),
  );
  const body = new THREE.Mesh(
    new THREE.LatheGeometry(new THREE.SplineCurve(profile).getPoints(28), 48),
    new THREE.MeshPhysicalMaterial({ color: tint, roughness: 0.22, clearcoat: 0.85, clearcoatRoughness: 0.2, sheen: 0.3 }),
  );
  // gentle lobes so it reads as a pepper, not a bottle
  const pos = body.geometry.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const px = pos.getX(i);
    const pz = pos.getZ(i);
    const a = Math.atan2(pz, px);
    const k = 1 + Math.cos(a * 3) * 0.06;
    pos.setX(i, px * k);
    pos.setZ(i, pz * k);
  }
  body.geometry.computeVertexNormals();
  body.castShadow = true;
  body.receiveShadow = true;
  pepper.add(body);
  addCylinder(pepper, [0, 0.93, 0], 0.045, 0.07, 0.2, "#5d7f3f", 12).rotation.z = -0.18;
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
    material("#5d7f3f", 0.55),
  );
  cap.scale.set(1, 0.5, 1);
  cap.position.y = 0.86;
  pepper.add(cap);
  pepper.scale.setScalar(0.62);
  pepper.position.set(x, y - 0.18, z);
  pepper.rotation.z = -0.13;
  pepper.userData.ingredientId = "peppers";
  parent.add(pepper);
  return pepper;
}

/* ------------------------------------------------------------------ */
/* Kitchen build helpers                                               */
/* ------------------------------------------------------------------ */

type BoxOptions = { r?: number; rough?: number; metal?: number; coat?: number; map?: THREE.Texture; opacity?: number };

function rbox(parent: THREE.Object3D, pos: THREE.Vector3Tuple, size: THREE.Vector3Tuple, color: string, o: BoxOptions = {}) {
  const radius = Math.max(0.002, Math.min(o.r ?? 0.03, Math.min(size[0], size[1], size[2]) / 2 - 0.002));
  const mat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: o.rough ?? 0.6,
    metalness: o.metal ?? 0,
    clearcoat: o.coat ?? 0,
    clearcoatRoughness: 0.3,
    map: o.map ?? null,
  });
  if (o.opacity !== undefined) {
    mat.transparent = true;
    mat.opacity = o.opacity;
    mat.depthWrite = false;
  }
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(size[0], size[1], size[2], 3, radius), mat);
  mesh.position.set(...pos);
  mesh.castShadow = o.opacity === undefined;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function lathe(
  parent: THREE.Object3D,
  profile: readonly (readonly [number, number])[],
  pos: THREE.Vector3Tuple,
  color: string,
  o: { rough?: number; metal?: number; coat?: number; segments?: number } = {},
) {
  const points = new THREE.SplineCurve(profile.map(([r, h]) => new THREE.Vector2(r, h))).getPoints(profile.length * 5);
  const mesh = new THREE.Mesh(
    new THREE.LatheGeometry(points.map((pt) => new THREE.Vector2(Math.max(0, pt.x), pt.y)), o.segments ?? 40),
    new THREE.MeshPhysicalMaterial({
      color,
      roughness: o.rough ?? 0.4,
      metalness: o.metal ?? 0,
      clearcoat: o.coat ?? 0,
      clearcoatRoughness: 0.25,
      side: THREE.DoubleSide,
    }),
  );
  mesh.position.set(...pos);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function paintTexture(w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void, repeat: [number, number] = [1, 1]) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) paint(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat[0], repeat[1]);
  texture.anisotropy = 4;
  return texture;
}

function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (Math.imul(a, 1664525) + 1013904223) >>> 0;
    return a / 4294967296;
  };
}

function riceMound(parent: THREE.Object3D, radius: number, height: number, count: number, seed: number, y: number) {
  const rand = seeded(seed);
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 8, 6), material("#fbf3df", 0.5), count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i += 1) {
    const angle = rand() * Math.PI * 2;
    const rr = Math.sqrt(rand()) * radius;
    const dome = height * (1 - (rr / radius) ** 2);
    dummy.position.set(Math.cos(angle) * rr, y + dome * (0.35 + 0.65 * rand()), Math.sin(angle) * rr);
    dummy.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    dummy.scale.set(0.085, 0.04, 0.04);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function shaker(parent: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, color: string) {
  rbox(parent, [x, y, z], [w, h, 0.06], color, { r: 0.02, rough: 0.5, coat: 0.15 });
  rbox(parent, [x, y, z + 0.03], [w - 0.2, h - 0.2, 0.025], mix(color, "#000000", 0.08), { r: 0.012, rough: 0.55 });
}

function mix(a: string, b: string, t: number) {
  return `#${new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString()}`;
}

function brassHandle(parent: THREE.Object3D, x: number, y: number, z: number, vertical: boolean, length = 0.26) {
  const bar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, length, 10),
    new THREE.MeshPhysicalMaterial({ color: "#d1a95a", metalness: 0.9, roughness: 0.28 }),
  );
  bar.position.set(x, y, z);
  if (!vertical) bar.rotation.z = Math.PI / 2;
  bar.castShadow = true;
  parent.add(bar);
  return bar;
}

function createKitchen(scene: THREE.Scene) {
  const room = new THREE.Group();
  scene.add(room);
  const textures: THREE.Texture[] = [];
  const keep = (t: THREE.Texture) => {
    textures.push(t);
    return t;
  };

  const sage = "#8fa584";
  const wood = "#b98d62";
  const cream = "#efe4cf";
  const steel = "#4a3f57";
  const dark = material("#3f3835");

  /* ---- Shell: plank floor, plaster walls, skirting, crown ---- */
  const planks = keep(
    paintTexture(1024, 1024, (ctx) => {
      const rand = seeded(11);
      const rows = 8;
      for (let row = 0; row < rows; row += 1) {
        const tint = 150 + Math.floor(rand() * 40);
        ctx.fillStyle = `rgb(${tint + 26},${tint - 4},${tint - 52})`;
        ctx.fillRect(0, (row * 1024) / rows, 1024, 1024 / rows);
        for (let g = 0; g < 40; g += 1) {
          ctx.strokeStyle = `rgba(90,56,28,${0.06 + rand() * 0.1})`;
          ctx.lineWidth = 1 + rand() * 2;
          const y = (row * 1024) / rows + rand() * (1024 / rows);
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.bezierCurveTo(300, y + rand() * 8 - 4, 700, y + rand() * 8 - 4, 1024, y);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(60,36,18,.45)";
        ctx.fillRect(0, (row * 1024) / rows, 1024, 3);
        const seam = rand() * 1024;
        ctx.fillRect(seam, (row * 1024) / rows, 3, 1024 / rows);
      }
    }, [2.4, 1.9]),
  );
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(13, 10),
    new THREE.MeshPhysicalMaterial({ map: planks, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.4 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -0.02, 0);
  floor.receiveShadow = true;
  room.add(floor);

  const wallMaterial = new THREE.MeshStandardMaterial({ color: "#e6d5b8", roughness: 0.92 });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(13, 6.2), wallMaterial);
  backWall.position.set(0, 3.1, -3.15);
  backWall.receiveShadow = true;
  room.add(backWall);
  const sideWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 6.2), wallMaterial);
  sideWall.rotation.y = Math.PI / 2;
  sideWall.position.set(-6.5, 3.1, 0);
  sideWall.receiveShadow = true;
  room.add(sideWall);
  rbox(room, [0, 0.14, -3.1], [13, 0.28, 0.08], "#f4ecdc", { r: 0.02 });
  rbox(room, [-6.46, 0.14, 0], [0.08, 0.28, 10], "#f4ecdc", { r: 0.02 });
  rbox(room, [0, 6.05, -3.08], [13, 0.2, 0.14], "#f4ecdc", { r: 0.03 });
  rbox(room, [-6.44, 6.05, 0], [0.14, 0.2, 10], "#f4ecdc", { r: 0.03 });
  // sage wainscot on the left wall gives the room a second colour
  rbox(room, [-6.46, 1.2, 0], [0.06, 2.4, 10], sage, { r: 0.02, rough: 0.7 });
  rbox(room, [-6.43, 2.42, 0], [0.1, 0.07, 10], "#f4ecdc", { r: 0.02 });

  // rug under the island
  const rugTexture = keep(
    paintTexture(512, 320, (ctx) => {
      ctx.fillStyle = "#cfc1f0";
      ctx.fillRect(0, 0, 512, 320);
      for (let i = 0; i < 6; i += 1) {
        ctx.strokeStyle = i % 2 ? "#f8f3e9" : "#8e7ccf";
        ctx.lineWidth = i % 2 ? 4 : 10;
        ctx.strokeRect(20 + i * 14, 20 + i * 14, 472 - i * 28, 280 - i * 28);
      }
    }),
  );
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.8), new THREE.MeshStandardMaterial({ map: rugTexture, roughness: 0.95 }));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0.15, 0.006, 1.45);
  rug.receiveShadow = true;
  room.add(rug);

  /* ---- Backsplash tiles ---- */
  const tiles = keep(
    paintTexture(512, 256, (ctx) => {
      const rand = seeded(5);
      ctx.fillStyle = "#ddd6c4";
      ctx.fillRect(0, 0, 512, 256);
      for (let row = 0; row < 8; row += 1) {
        for (let col = -1; col < 8; col += 1) {
          const off = row % 2 ? 32 : 0;
          const shade = 205 + Math.floor(rand() * 24);
          ctx.fillStyle = `rgb(${shade - 22},${shade},${shade - 14})`;
          ctx.fillRect(col * 64 + off + 2, row * 32 + 2, 60, 28);
          ctx.fillStyle = "rgba(255,255,255,.28)";
          ctx.fillRect(col * 64 + off + 4, row * 32 + 4, 56, 5);
        }
      }
    }, [3.4, 1.15]),
  );
  const backsplash = new THREE.Mesh(
    new THREE.PlaneGeometry(5.4, 1.25),
    new THREE.MeshPhysicalMaterial({ map: tiles, roughness: 0.18, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
  );
  backsplash.position.set(1.63, 2.7, -3.08);
  backsplash.receiveShadow = true;
  room.add(backsplash);

  /* ---- Refrigerator: a real hollow cabinet with a swinging door ---- */
  const fx = -2.75;
  const fy = 1.885;
  const cutaway = new THREE.MeshPhysicalMaterial({ color: steel, metalness: 0.6, roughness: 0.3, transparent: true, opacity: 1 });
  rbox(room, [fx, fy, -2.575], [1.5, 3.53, 1.05], steel, { metal: 0.6, rough: 0.32, r: 0.05 });
  const inner = "#eef2e8";
  rbox(room, [fx, fy, -2.03], [1.4, 3.43, 0.05], inner, { rough: 0.45, r: 0.01 });
  rbox(room, [-3.46, fy, -1.45], [0.06, 3.53, 1.2], steel, { metal: 0.6, rough: 0.32, r: 0.01 });
  const rightWall = new THREE.Mesh(new RoundedBoxGeometry(0.06, 3.53, 1.2, 2, 0.01), cutaway);
  rightWall.position.set(-2.04, fy, -1.45);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  room.add(rightWall);
  rbox(room, [fx, 3.62, -1.45], [1.5, 0.06, 1.2], steel, { metal: 0.6, rough: 0.32, r: 0.01 });
  rbox(room, [fx, 0.15, -1.45], [1.5, 0.06, 1.2], steel, { metal: 0.6, rough: 0.32, r: 0.01 });
  // lining visible inside: lit white walls
  rbox(room, [-3.42, fy, -1.45], [0.02, 3.4, 1.15], inner, { rough: 0.45, r: 0.005 });
  const fridgeLight = new THREE.PointLight("#e4f4cf", 0.8, 5);
  fridgeLight.position.set(fx, 3.1, -1.2);
  room.add(fridgeLight);
  const glassShelf = (y: number) => {
    rbox(room, [fx, y, -1.42], [1.36, 0.035, 1.08], "#d7efe6", { opacity: 0.55, r: 0.012, rough: 0.1 });
    rbox(room, [fx, y + 0.03, -0.92], [1.36, 0.045, 0.03], "#f4f7ee", { r: 0.008 });
  };
  for (const y of [0.75, 1.25, 2.05, 2.7, 3.25]) glassShelf(y);

  const fridgeDoor = new THREE.Group();
  fridgeDoor.position.set(-3.5, 1.885, -0.85);
  room.add(fridgeDoor);
  rbox(fridgeDoor, [0.7, 0, 0.06], [1.4, 3.53, 0.12], steel, { metal: 0.65, rough: 0.28, coat: 0.3, r: 0.05 });
  rbox(fridgeDoor, [0.7, 0, 0.0], [1.28, 3.4, 0.03], inner, { rough: 0.45, r: 0.01 });
  for (const y of [-1.0, -0.2, 0.7]) {
    rbox(fridgeDoor, [0.7, y, -0.07], [1.2, 0.07, 0.15], "#d7efe6", { opacity: 0.6, r: 0.02, rough: 0.1 });
  }
  brassHandle(fridgeDoor, 1.28, 0.4, 0.2, true, 1.0);
  brassHandle(fridgeDoor, 1.28, -1.1, 0.2, true, 0.7);
  rbox(fridgeDoor, [0.7, 0.45, 0.125], [1.1, 0.025, 0.012], "#c9c3d0", { metal: 0.9, rough: 0.3, r: 0.004 });

  /* ---- Fridge contents (selectable) ---- */
  const ingredientObjects: IngredientObject[] = [];
  const makeMarker = (radius: number, x: number, y: number, z: number) => {
    const marker = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.026, 8, 44),
      new THREE.MeshBasicMaterial({ color: "#d8ef86", transparent: true, opacity: 0.92 }),
    );
    marker.position.set(x, y, z);
    marker.rotation.x = Math.PI / 2;
    marker.visible = false;
    room.add(marker);
    return marker;
  };

  const peppers = new THREE.Group();
  addPepper(peppers, -3.05, 2.27, -1.4, "#e0a24a");
  addPepper(peppers, -2.45, 2.27, -1.4, "#c9533f");
  peppers.userData.ingredientId = "peppers";
  room.add(peppers);
  ingredientObjects.push({ id: "peppers", group: peppers, marker: makeMarker(0.5, -2.75, 2.1, -1.4) });

  const spinach = addSpinach(room);
  spinach.position.set(-2.75, 1.29, -1.4);
  spinach.scale.setScalar(1.25);
  ingredientObjects.push({ id: "spinach", group: spinach, marker: makeMarker(0.42, -2.75, 1.29, -1.4) });

  const riceBox = new THREE.Group();
  lathe(riceBox, [[0, 0], [0.2, 0], [0.3, 0.05], [0.37, 0.16], [0.38, 0.2], [0.34, 0.2], [0.3, 0.1], [0, 0.07]], [fx, 0.77, -1.4], "#f2eadb", { rough: 0.3, coat: 0.5 });
  const fridgeRice = riceMound(riceBox, 0.3, 0.12, 120, 7, 0.1);
  fridgeRice.position.set(fx, 0.77, -1.4);
  riceBox.userData.ingredientId = "rice";
  room.add(riceBox);
  ingredientObjects.push({ id: "rice", group: riceBox, marker: makeMarker(0.44, fx, 0.8, -1.4) });

  /* ---- Cabinet run, oven, cooktop, sink ---- */
  rbox(room, [1.63, 1.02, -2.3], [5.1, 1.76, 1.2], mix(sage, "#000000", 0.12), { r: 0.03, rough: 0.6 });
  for (let i = 0; i < 5; i += 1) {
    const x = -0.38 + i * 1.02;
    if (i === 0) continue;
    shaker(room, x, 1.03, -1.68, 0.96, 1.5, sage);
    brassHandle(room, x + (i % 2 ? 0.34 : -0.34), 1.68, -1.62, true, 0.2);
  }
  const worktop = new THREE.Mesh(
    new RoundedBoxGeometry(5.34, 0.18, 1.49, 3, 0.04),
    new THREE.MeshPhysicalMaterial({ color: cream, roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.2 }),
  );
  worktop.position.set(1.63, 2.0, -2.26);
  worktop.castShadow = true;
  worktop.receiveShadow = true;
  room.add(worktop);

  // oven
  rbox(room, [0.5, 1.02, -1.66], [1.12, 1.68, 0.08], "#3b3440", { metal: 0.5, rough: 0.35, r: 0.03 });
  rbox(room, [0.5, 0.98, -1.6], [0.86, 0.62, 0.04], "#171419", { rough: 0.08, coat: 1, r: 0.02 });
  rbox(room, [0.5, 1.62, -1.6], [0.86, 0.06, 0.05], "#c5c0cb", { metal: 0.9, rough: 0.3, r: 0.01 });
  for (let k = 0; k < 4; k += 1) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.06, 18), new THREE.MeshPhysicalMaterial({ color: "#d9d3de", metalness: 0.9, roughness: 0.25 }));
    knob.rotation.x = Math.PI / 2;
    knob.position.set(0.18 + k * 0.21, 1.76, -1.6);
    room.add(knob);
  }
  // hob
  for (let index = 0; index < 4; index += 1) {
    const bx = 0.2 + (index % 2) * 0.6;
    const bz = -2.5 + Math.floor(index / 2) * 0.48;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 8, 28), dark);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(bx, 2.1, bz);
    room.add(ring);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 18), material("#26222a", 0.4, 0.6));
    disc.position.set(bx, 2.1, bz);
    room.add(disc);
  }
  // kettle on the hob
  lathe(room, [[0, 0], [0.17, 0], [0.2, 0.1], [0.18, 0.28], [0.09, 0.36], [0.05, 0.4], [0, 0.4]], [0.8, 2.1, -2.5], "#c9c3d0", { metal: 0.9, rough: 0.22 });
  rbox(room, [0.8, 2.52, -2.5], [0.05, 0.05, 0.05], "#2a2330", { r: 0.02 });

  // sink and tap
  rbox(room, [2.9, 2.095, -2.26], [1.05, 0.03, 0.6], "#b4b9b3", { metal: 0.8, rough: 0.3, r: 0.01 });
  rbox(room, [2.9, 2.085, -2.26], [0.84, 0.03, 0.4], "#6e7a77", { metal: 0.8, rough: 0.35, r: 0.01 });
  const tapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.9, 2.1, -2.62),
    new THREE.Vector3(2.9, 2.62, -2.62),
    new THREE.Vector3(2.9, 2.8, -2.5),
    new THREE.Vector3(2.9, 2.68, -2.36),
  ]);
  const tap = new THREE.Mesh(
    new THREE.TubeGeometry(tapCurve, 24, 0.035, 10, false),
    new THREE.MeshPhysicalMaterial({ color: "#d4d0d9", metalness: 1, roughness: 0.15 }),
  );
  tap.castShadow = true;
  room.add(tap);

  // counter props
  const board = rbox(room, [1.55, 2.12, -2.1], [0.9, 0.05, 0.55], "#c7955d", { r: 0.02, rough: 0.6 });
  board.rotation.y = 0.12;
  for (let i = 0; i < 3; i += 1) {
    const jar = lathe(room, [[0, 0], [0.17, 0], [0.19, 0.04], [0.19, 0.44], [0.16, 0.48], [0, 0.48]], [3.55 + i * 0.4, 2.09, -2.75], ["#e5d3ae", "#c8a57a", "#d4dcc2"][i], { rough: 0.15, coat: 0.7 });
    jar.scale.setScalar(0.8);
    lathe(room, [[0, 0], [0.15, 0], [0.15, 0.06], [0, 0.07]], [3.55 + i * 0.4, 2.09 + 0.38, -2.75], "#6b5a45", { rough: 0.5 });
  }
  const crock = lathe(room, [[0, 0], [0.12, 0], [0.14, 0.25], [0.13, 0.28], [0, 0.28]], [3.35, 2.09, -2.0], "#c68f79", { rough: 0.5 });
  crock.scale.setScalar(1.1);
  for (let i = 0; i < 4; i += 1) {
    const spoon = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), material("#9b6b43", 0.6));
    spoon.position.set(3.32 + i * 0.03, 2.5, -2.0);
    spoon.rotation.set((i - 1.5) * 0.12, 0, (i - 1.5) * 0.15);
    room.add(spoon);
  }

  /* ---- Window with a bright sky ---- */
  const wx = 1.9;
  const wy = 3.95;
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.5), new THREE.MeshBasicMaterial({ color: "#fff1cf" }));
  sky.position.set(wx, wy, -3.11);
  room.add(sky);
  rbox(room, [wx, wy + 0.8, -3.06], [2.0, 0.12, 0.14], "#f4ecdc", { r: 0.025 });
  rbox(room, [wx, wy - 0.8, -3.06], [2.0, 0.12, 0.14], "#f4ecdc", { r: 0.025 });
  rbox(room, [wx - 0.94, wy, -3.06], [0.12, 1.72, 0.14], "#f4ecdc", { r: 0.025 });
  rbox(room, [wx + 0.94, wy, -3.06], [0.12, 1.72, 0.14], "#f4ecdc", { r: 0.025 });
  rbox(room, [wx, wy, -3.06], [0.06, 1.6, 0.08], "#f4ecdc", { r: 0.01 });
  rbox(room, [wx, wy, -3.06], [1.8, 0.06, 0.08], "#f4ecdc", { r: 0.01 });
  rbox(room, [wx, wy - 0.9, -2.95], [2.2, 0.07, 0.3], "#d7c3a4", { r: 0.025 });
  // herbs on the sill
  const pot = lathe(room, [[0, 0], [0.12, 0], [0.16, 0.2], [0.17, 0.22], [0, 0.22]], [wx + 0.45, wy - 0.86, -2.95], "#b16e56", { rough: 0.6 });
  pot.scale.setScalar(0.9);
  for (let i = 0; i < 7; i += 1) {
    const leaf = new THREE.Mesh(leafGeometry(0.42 + (i % 3) * 0.07, 0.15, 0.3), new THREE.MeshStandardMaterial({ color: i % 2 ? "#5f8c4a" : "#7aa65a", roughness: 0.55, side: THREE.DoubleSide }));
    leaf.position.set(wx + 0.45, wy - 0.66, -2.95);
    leaf.rotation.set(-0.6 - (i % 3) * 0.12, (i / 7) * Math.PI * 2, 0, "YXZ");
    leaf.castShadow = true;
    room.add(leaf);
  }

  /* ---- Upper cabinets either side of the window ---- */
  for (const [x, w] of [[-0.3, 0.84], [0.57, 0.84], [3.25, 0.84], [4.07, 0.84]] as const) {
    rbox(room, [x, 3.55, -2.88], [w, 1.3, 0.44], wood, { r: 0.03, rough: 0.55 });
    shaker(room, x, 3.55, -2.64, w - 0.04, 1.2, mix(wood, "#ffffff", 0.08));
    brassHandle(room, x + (w / 2 - 0.1), 3.0, -2.58, true, 0.18);
  }

  /* ---- Island: butcher block top, sage base, stools ---- */
  const butcher = keep(
    paintTexture(512, 256, (ctx) => {
      const rand = seeded(21);
      for (let i = 0; i < 18; i += 1) {
        const t = 168 + Math.floor(rand() * 40);
        ctx.fillStyle = `rgb(${t + 30},${t - 10},${t - 62})`;
        ctx.fillRect(0, (i * 256) / 18, 512, 256 / 18 + 1);
        ctx.fillStyle = "rgba(70,40,20,.3)";
        ctx.fillRect(0, (i * 256) / 18, 512, 1.5);
      }
    }),
  );
  rbox(room, [0.15, 0.7, 1.03], [3.0, 1.32, 1.3], sage, { r: 0.04, rough: 0.6 });
  shaker(room, -0.35, 0.7, 1.7, 0.95, 1.0, sage);
  shaker(room, 0.65, 0.7, 1.7, 0.95, 1.0, sage);
  brassHandle(room, -0.05, 1.05, 1.76, false, 0.2);
  brassHandle(room, 0.95, 1.05, 1.76, false, 0.2);
  rbox(room, [0.15, 1.5, 1.05], [3.4, 0.14, 1.6], "#ffffff", { map: butcher, r: 0.05, rough: 0.5, coat: 0.2 });

  for (const x of [-0.75, 0.95]) {
    const stool = new THREE.Group();
    stool.position.set(x, 0, 2.35);
    room.add(stool);
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.3, 0.12, 28), material("#7d6aa8", 0.7));
    seat.position.y = 1.0;
    seat.castShadow = true;
    seat.receiveShadow = true;
    stool.add(seat);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 28), material("#6a5636", 0.55));
    base.position.y = 0.94;
    stool.add(base);
    for (let leg = 0; leg < 4; leg += 1) {
      const angle = (leg / 4) * Math.PI * 2 + Math.PI / 4;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.96, 10), material("#6a5636", 0.55));
      bar.position.set(Math.cos(angle) * 0.2, 0.47, Math.sin(angle) * 0.2);
      bar.rotation.set(Math.sin(angle) * 0.1, 0, -Math.cos(angle) * 0.1);
      bar.castShadow = true;
      stool.add(bar);
    }
    const foot = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.016, 6, 28), material("#c9a45c", 0.3, 0.8));
    foot.rotation.x = Math.PI / 2;
    foot.position.y = 0.3;
    stool.add(foot);
  }

  // plates, cups and cutlery on the island
  for (const x of [-0.75, 0.95]) {
    lathe(room, [[0, 0], [0.3, 0], [0.36, 0.03], [0.4, 0.06], [0.38, 0.065], [0.32, 0.04], [0, 0.03]], [x, 1.57, 1.45], "#f3ebdc", { rough: 0.2, coat: 0.8 });
    lathe(room, [[0, 0], [0.07, 0], [0.09, 0.14], [0.085, 0.15], [0, 0.14]], [x + 0.5, 1.57, 1.3], "#8e7ccf", { rough: 0.25, coat: 0.6 });
    rbox(room, [x - 0.5, 1.575, 1.45], [0.03, 0.01, 0.3], "#d6d2dc", { metal: 0.9, rough: 0.25, r: 0.004 });
  }

  /* ---- Pendant lamps over the island ---- */
  const pendants: THREE.PointLight[] = [];
  for (const x of [-0.55, 0.85]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.5, 6), dark);
    cord.position.set(x, 5.3, 1.05);
    room.add(cord);
    lathe(room, [[0.05, 0], [0.3, 0], [0.38, 0.05], [0.3, 0.28], [0.14, 0.4], [0.06, 0.44], [0.05, 0.44]], [x, 4.28, 1.05], "#c9a45c", { metal: 0.9, rough: 0.28, coat: 0.2 });
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshBasicMaterial({ color: "#ffe9bd" }));
    glow.position.set(x, 4.38, 1.05);
    room.add(glow);
    const bulb = new THREE.PointLight("#ffd6a2", 3.2, 7, 1.6);
    bulb.position.set(x, 4.2, 1.05);
    room.add(bulb);
    pendants.push(bulb);
  }

  // a leafy plant by the window wall
  const planter = lathe(room, [[0, 0], [0.22, 0], [0.3, 0.45], [0.32, 0.5], [0, 0.5]], [-5.4, 0, -2.2], "#c9b0a2", { rough: 0.55 });
  planter.scale.setScalar(1.15);
  for (let i = 0; i < 12; i += 1) {
    const leaf = new THREE.Mesh(leafGeometry(1.0 + (i % 4) * 0.18, 0.4, 0.35), new THREE.MeshStandardMaterial({ color: i % 2 ? "#4f7f43" : "#6b9a52", roughness: 0.5, side: THREE.DoubleSide }));
    leaf.position.set(-5.4, 0.52, -2.2);
    leaf.rotation.set(-0.55 - (i % 3) * 0.2, (i / 12) * Math.PI * 2, 0, "YXZ");
    leaf.castShadow = true;
    room.add(leaf);
  }

  /* ---- Finished meal (appears when the player cooks) ---- */
  const meal = new THREE.Group();
  meal.position.set(0.15, 1.57, 1.05);
  meal.visible = false;
  lathe(meal, [[0, 0], [0.17, 0], [0.3, 0.08], [0.45, 0.22], [0.48, 0.26], [0.45, 0.265], [0.4, 0.22], [0.27, 0.1], [0, 0.07]], [0, 0, 0], "#c57a5a", { rough: 0.3, coat: 0.5 });
  riceMound(meal, 0.34, 0.14, 220, 33, 0.18);
  const mealPepper = addPepper(meal, 0.12, 0.42, 0.1, "#cf7650");
  mealPepper.scale.setScalar(0.34);
  mealPepper.userData.ingredientId = undefined;
  const mealSpinach = addSpinach(meal);
  mealSpinach.position.set(-0.16, 0.3, -0.08);
  mealSpinach.scale.setScalar(0.7);
  mealSpinach.userData.ingredientId = undefined;
  room.add(meal);

  // steam
  const steam: THREE.Mesh[] = [];
  const steamTexture = keep(
    paintTexture(64, 64, (ctx) => {
      const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "rgba(255,255,255,.75)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
    }),
  );
  for (let i = 0; i < 7; i += 1) {
    const puff = new THREE.Mesh(
      new THREE.PlaneGeometry(0.34, 0.34),
      new THREE.MeshBasicMaterial({ map: steamTexture, transparent: true, depthWrite: false, opacity: 0 }),
    );
    puff.userData.phase = i / 7;
    puff.userData.drift = (i % 2 ? 1 : -1) * (0.04 + (i % 3) * 0.03);
    meal.add(puff);
    steam.push(puff);
  }

  // window light shaft and floating motes
  const shaft = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 5.6),
    new THREE.MeshBasicMaterial({ color: "#ffe2a8", transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
  );
  shaft.position.set(1.4, 2.5, -1.2);
  shaft.rotation.set(0.1, -0.15, -0.5);
  room.add(shaft);
  const MOTES = 70;
  const moteGeometry = new THREE.BufferGeometry();
  const motePositions = new Float32Array(MOTES * 3);
  const moteSeeds = Array.from({ length: MOTES }, (_, i) => ({ x: ((i * 37) % 100) / 100, y: ((i * 53) % 100) / 100, z: ((i * 71) % 100) / 100, s: 0.2 + ((i * 13) % 10) / 14 }));
  moteGeometry.setAttribute("position", new THREE.BufferAttribute(motePositions, 3));
  const motes = new THREE.Points(
    moteGeometry,
    new THREE.PointsMaterial({ map: steamTexture, color: "#fff0c4", size: 0.12, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  motes.frustumCulled = false;
  room.add(motes);

  return { fridgeDoor, ingredientObjects, meal, mealPepper, mealSpinach, fridgeLight, steam, motes, motePositions, moteSeeds, pendants, cutaway, textures };
}

export default function RescueRoom({
  fridgeOpen,
  selectedIngredient,
  visibleCounts,
  mealIngredients,
  paused,
  reducedMotion,
  onSelectIngredient,
  onReady,
  onFailure,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef<Props>({
    fridgeOpen,
    selectedIngredient,
    visibleCounts,
    mealIngredients,
    paused,
    reducedMotion,
    onSelectIngredient,
    onReady,
    onFailure,
  });
  const renderSceneRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    propsRef.current = {
      fridgeOpen,
      selectedIngredient,
      visibleCounts,
      mealIngredients,
      paused,
      reducedMotion,
      onSelectIngredient,
      onReady,
      onFailure,
    };
    renderSceneRef.current?.();
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let setupFrame = 0;
    let disposeScene: (() => void) | undefined;
    setupFrame = requestAnimationFrame(() => {
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: true,
          powerPreference: "default",
          alpha: false,
        });
      } catch (error) {
        console.error("Fridge Rescue could not create a WebGL renderer; using the 2D kitchen fallback.", error);
        propsRef.current.onFailure();
        return;
      }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#d7c6ad");
    scene.fog = new THREE.Fog("#d7c6ad", 22, 40);
      const camera = new THREE.PerspectiveCamera(30, 1.6, 0.1, 80);
    const camBase = new THREE.Vector3(10.4, 8.6, 13.4);
    const camLook = new THREE.Vector3(0, 2.1, -0.28);
    camera.position.copy(camBase);
    camera.lookAt(camLook);
    const parallax = { x: 0, y: 0, tx: 0, ty: 0 };
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envTarget = pmrem.fromScene(envScene, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.6;
    envScene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        (Array.isArray(object.material) ? object.material : [object.material]).forEach((m) => m.dispose());
      }
    });
    scene.add(new THREE.HemisphereLight("#fff5df", "#594838", 1.5));
    const sun = new THREE.DirectionalLight("#ffe7bd", 3.4);
    sun.position.set(-4, 8, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.radius = 4;
    sun.shadow.normalBias = 0.02;
    sun.shadow.camera.left = -8;
    sun.shadow.camera.right = 8;
    sun.shadow.camera.top = 8;
    sun.shadow.camera.bottom = -5;
    sun.shadow.bias = -0.0002;
    scene.add(sun);
    const fill = new THREE.PointLight("#d8efb9", 0.8, 9);
    fill.position.set(-3, 3.3, 0);
    scene.add(fill);
    const windowLight = new THREE.SpotLight("#ffe0a6", 90, 24, Math.PI / 6, 0.6, 1.4);
    windowLight.position.set(1.55, 5.6, -2.2);
    windowLight.target.position.set(0.4, 1.4, 1.0);
    windowLight.castShadow = true;
    windowLight.shadow.mapSize.set(1024, 1024);
    windowLight.shadow.bias = -0.0003;
    windowLight.shadow.normalBias = 0.03;
    scene.add(windowLight, windowLight.target);
    const bounce = new THREE.PointLight("#f3b6a0", 6, 10, 2);
    bounce.position.set(3.5, 0.6, 2.6);
    scene.add(bounce);

    const kitchen = createKitchen(scene);
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let width = 0;
    let height = 0;
    let frame = 0;
    let doorAngle = 0;
    let hovered: IngredientId | null = null;
    let contextLost = false;
    let resizeObserver: ResizeObserver | null = null;

    const renderFrame = () => {
      frame = 0;
      if (contextLost) return;
      const current = propsRef.current;
      const target = current.fridgeOpen ? -1.36 : 0;
      doorAngle += (target - doorAngle) * (current.reducedMotion ? 1 : 0.11);
      if (Math.abs(target - doorAngle) < 0.002) doorAngle = target;
      kitchen.fridgeDoor.rotation.y = doorAngle;
      const openAmount = Math.min(1, Math.abs(doorAngle) / 1.36);
      kitchen.cutaway.opacity = 1 - openAmount * 0.9;
      kitchen.cutaway.depthWrite = openAmount < 0.2;
      kitchen.fridgeLight.intensity = current.fridgeOpen ? 1.25 : 0.18;
      kitchen.meal.visible = current.mealIngredients.length > 0;
      kitchen.mealPepper.visible = current.mealIngredients.includes("peppers");
      kitchen.mealSpinach.visible = current.mealIngredients.includes("spinach");
      for (const item of kitchen.ingredientObjects) {
        const available = current.visibleCounts[item.id] > 0;
        item.group.visible = current.fridgeOpen && available;
        item.marker.visible = current.fridgeOpen && current.selectedIngredient === item.id && available;
        item.group.traverse((object) => {
          if (object instanceof THREE.Mesh && object.material instanceof THREE.MeshStandardMaterial) {
            object.material.emissive.set(current.selectedIngredient === item.id ? "#394824" : "#000000");
            object.material.emissiveIntensity = current.selectedIngredient === item.id ? 0.32 : 0;
          }
        });
      }
      const now = performance.now() / 1000;
      const animate = !current.paused && !current.reducedMotion;
      parallax.x += (parallax.tx - parallax.x) * 0.06;
      parallax.y += (parallax.ty - parallax.y) * 0.06;
      camera.position.set(camBase.x + parallax.x * 1.6, camBase.y - parallax.y * 0.9, camBase.z + parallax.x * 0.4);
      camera.lookAt(camLook);
      for (const item of kitchen.ingredientObjects) {
        const hot = hovered === item.id || current.selectedIngredient === item.id;
        const bob = animate && item.group.visible && hot ? Math.sin(now * 3) * 0.025 + 0.04 : 0;
        const prev = (item.group.userData.lift as number | undefined) ?? 0;
        const next = prev + (bob - prev) * 0.3;
        item.group.position.y += next - prev;
        item.group.userData.lift = next;
        item.marker.rotation.z = now * 1.4;
      }
      kitchen.pendants.forEach((light, i) => { light.intensity = 3.2 + (animate ? Math.sin(now * 1.7 + i * 2) * 0.12 : 0); });
      for (const puff of kitchen.steam) {
        const t = ((now * 0.35 + puff.userData.phase) % 1 + 1) % 1;
        puff.position.set(Math.sin(t * 5 + puff.userData.phase * 9) * 0.1 + puff.userData.drift * t * 4, 0.45 + t * 1.1, 0.02);
        puff.scale.setScalar(0.6 + t * 1.5);
        puff.quaternion.copy(camera.quaternion);
        (puff.material as THREE.MeshBasicMaterial).opacity = kitchen.meal.visible && animate ? Math.sin(t * Math.PI) * 0.35 : 0;
      }
      for (let i = 0; i < kitchen.moteSeeds.length; i += 1) {
        const m = kitchen.moteSeeds[i];
        const tt = animate ? now * 0.05 * m.s : 0;
        kitchen.motePositions[i * 3] = -1 + m.x * 5 + Math.sin(tt * 6 + i) * 0.3;
        kitchen.motePositions[i * 3 + 1] = 0.6 + ((m.y + tt) % 1) * 4.2;
        kitchen.motePositions[i * 3 + 2] = -2 + m.z * 4 + Math.cos(tt * 5 + i) * 0.3;
      }
      kitchen.motes.geometry.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
      if (animate) {
        frame = requestAnimationFrame(renderFrame);
      }
    };
    const requestRender = () => {
      if (contextLost || frame) return;
      frame = requestAnimationFrame(renderFrame);
    };
    renderSceneRef.current = requestRender;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      if (Math.abs(rect.width - width) < 0.5 && Math.abs(rect.height - height) < 0.5) return;
      width = rect.width;
      height = rect.height;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.fov = width / height < 1.3 ? 30 + (1.3 - width / height) * 26 : 30;
      camera.updateProjectionMatrix();
      requestRender();
    };
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const handleClick = (event: PointerEvent) => {
      const current = propsRef.current;
      if (!current.fridgeOpen || current.paused || width === 0 || height === 0) return;
      const rect = canvas.getBoundingClientRect();
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointer, camera);
      for (const hit of raycaster.intersectObjects(kitchen.ingredientObjects.map((item) => item.group), true)) {
        let target: THREE.Object3D | null = hit.object;
        while (target && !target.userData.ingredientId) target = target.parent;
        const ingredient = target?.userData.ingredientId as IngredientId | undefined;
        if (ingredient && current.visibleCounts[ingredient] > 0) {
          current.onSelectIngredient(ingredient);
          return;
        }
      }
    };
    const handleMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      parallax.tx = nx;
      parallax.ty = ny;
      const current = propsRef.current;
      let found: IngredientId | null = null;
      if (current.fridgeOpen && !current.paused) {
        pointer.set(nx, -ny);
        raycaster.setFromCamera(pointer, camera);
        for (const hit of raycaster.intersectObjects(kitchen.ingredientObjects.map((item) => item.group), true)) {
          let node: THREE.Object3D | null = hit.object;
          while (node && !node.userData.ingredientId) node = node.parent;
          const id = node?.userData.ingredientId as IngredientId | undefined;
          if (id && current.visibleCounts[id] > 0) { found = id; break; }
        }
      }
      canvas.style.cursor = found ? "pointer" : "";
      canvas.dataset.cursorLabel = found ? "PICK" : "";
      hovered = found;
      requestRender();
    };
    const handleLeave = () => { parallax.tx = 0; parallax.ty = 0; hovered = null; requestRender(); };
    canvas.addEventListener("pointermove", handleMove);
    canvas.addEventListener("pointerleave", handleLeave);
    canvas.addEventListener("pointerup", handleClick);
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      console.error("Fridge Rescue: WebGL context lost");
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      console.error("Fridge Rescue lost its WebGL context; using the 2D kitchen fallback.");
      propsRef.current.onFailure();
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);
    resize();
    propsRef.current.onReady();
    requestRender();

      disposeScene = () => {
      cancelAnimationFrame(frame);
      renderSceneRef.current = null;
      canvas.removeEventListener("pointerup", handleClick);
      canvas.removeEventListener("pointermove", handleMove);
      canvas.removeEventListener("pointerleave", handleLeave);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      resizeObserver?.disconnect();
      const disposed = new Set<THREE.Material>();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          for (const item of materials) {
            if (!disposed.has(item)) {
              disposed.add(item);
              item.dispose();
            }
          }
        }
      });
      kitchen.textures.forEach((t) => t.dispose());
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      };
    });

    return () => {
      cancelAnimationFrame(setupFrame);
      disposeScene?.();
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.rescueRoomCanvas} aria-hidden="true" />;
}

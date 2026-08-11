/**
 * RomfixCutaway3D — ultra-realism 3D layer stack (Three.js).
 * Branch visual only. window.RomfixCutaway3D.render(el, layers, opts)
 *
 * Features: PBR albedo+normal+roughness, cutaway cake slice, HDPE geocells
 * with gravel fill, outdoor sky, soft shadows, surface stones.
 */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/environments/RoomEnvironment.js";

const S = {
  renderer: null,
  scene: null,
  camera: null,
  controls: null,
  root: null,
  envRT: null,
  anim: 0,
  el: null,
  ro: null,
  pmrem: null,
  sky: null,
};

function disposeMesh(obj) {
  obj.traverse(function (c) {
    if (c.geometry) c.geometry.dispose();
    const mats = c.material ? (Array.isArray(c.material) ? c.material : [c.material]) : [];
    mats.forEach(function (m) {
      ["map", "normalMap", "roughnessMap", "bumpMap", "aoMap", "metalnessMap", "emissiveMap"].forEach(function (k) {
        if (m[k] && m[k].dispose) m[k].dispose();
      });
      m.dispose();
    });
  });
}

/* ---------- procedural textures ---------- */

function makeCanvas(size) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return c;
}

function toTex(canvas, repeat, isData) {
  const t = new THREE.CanvasTexture(canvas);
  if (!isData) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 16;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  const r = repeat || 2;
  t.repeat.set(r, r);
  return t;
}

function hash2(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function fbm(x, y, oct) {
  let v = 0,
    a = 0.5,
    f = 1;
  for (let i = 0; i < (oct || 4); i++) {
    v += a * hash2(x * f, y * f);
    a *= 0.5;
    f *= 2.1;
  }
  return v;
}

/** Build albedo + normal + roughness from a height painter */
function paintMaterial(size, paint, repeat) {
  const albedoC = makeCanvas(size);
  const heightC = makeCanvas(size);
  const roughC = makeCanvas(size);
  const a = albedoC.getContext("2d");
  const h = heightC.getContext("2d");
  const r = roughC.getContext("2d");
  // default height mid grey, rough mid
  h.fillStyle = "#808080";
  h.fillRect(0, 0, size, size);
  r.fillStyle = "#c0c0c0";
  r.fillRect(0, 0, size, size);
  paint(a, h, r, size);

  const normalC = heightToNormal(heightC, size, 2.4);
  return {
    map: toTex(albedoC, repeat, false),
    normalMap: toTex(normalC, repeat, true),
    roughnessMap: toTex(roughC, repeat, true),
  };
}

function heightToNormal(heightCanvas, size, strength) {
  const hctx = heightCanvas.getContext("2d");
  const src = hctx.getImageData(0, 0, size, size).data;
  const out = makeCanvas(size);
  const octx = out.getContext("2d");
  const img = octx.createImageData(size, size);
  const d = img.data;
  const s = strength || 2;
  function lum(x, y) {
    x = (x + size) % size;
    y = (y + size) % size;
    const i = (y * size + x) * 4;
    return src[i] / 255;
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (lum(x + 1, y) - lum(x - 1, y)) * s;
      const dy = (lum(x, y + 1) - lum(x, y - 1)) * s;
      const nx = -dx;
      const ny = -dy;
      const nz = 1;
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      const i = (y * size + x) * 4;
      d[i] = ((nx / len) * 0.5 + 0.5) * 255;
      d[i + 1] = ((ny / len) * 0.5 + 0.5) * 255;
      d[i + 2] = ((nz / len) * 0.5 + 0.5) * 255;
      d[i + 3] = 255;
    }
  }
  octx.putImageData(img, 0, 0);
  return out;
}

function texAsphalt() {
  return paintMaterial(
    768,
    function (a, h, r, s) {
      a.fillStyle = "#1a1f26";
      a.fillRect(0, 0, s, s);
      for (let i = 0; i < 14000; i++) {
        const x = Math.random() * s,
          y = Math.random() * s;
        const g = 14 + Math.random() * 70;
        const al = 0.08 + Math.random() * 0.45;
        a.fillStyle = "rgba(" + g + "," + g + "," + (g + 10) + "," + al + ")";
        a.fillRect(x, y, 1 + Math.random() * 2.5, 1 + Math.random() * 2);
        h.fillStyle = "rgba(" + (90 + Math.random() * 80) + ",0,0,0.35)";
        h.fillRect(x, y, 2, 2);
      }
      // tar seams
      a.strokeStyle = "rgba(0,0,0,0.35)";
      a.lineWidth = 1.2;
      for (let i = 0; i < 18; i++) {
        a.beginPath();
        let x = Math.random() * s,
          y = Math.random() * s;
        a.moveTo(x, y);
        for (let k = 0; k < 8; k++) {
          x += (Math.random() - 0.5) * 60;
          y += (Math.random() - 0.5) * 60;
          a.lineTo(x, y);
        }
        a.stroke();
      }
      r.fillStyle = "#d8d8d8";
      r.fillRect(0, 0, s, s);
      for (let i = 0; i < 2000; i++) {
        r.fillStyle = "rgba(" + (100 + Math.random() * 100) + ",0,0,0.4)";
        r.fillRect(Math.random() * s, Math.random() * s, 3, 3);
      }
    },
    3.2
  );
}

function texBeton() {
  return paintMaterial(
    768,
    function (a, h, r, s) {
      const g = a.createLinearGradient(0, 0, s, s);
      g.addColorStop(0, "#c8cfd6");
      g.addColorStop(0.45, "#9aa4ae");
      g.addColorStop(1, "#7a848f");
      a.fillStyle = g;
      a.fillRect(0, 0, s, s);
      // aggregate
      for (let i = 0; i < 3500; i++) {
        const x = Math.random() * s,
          y = Math.random() * s;
        const rad = 1 + Math.random() * 4;
        const v = 90 + Math.random() * 90;
        a.fillStyle = "rgba(" + v + "," + (v - 5) + "," + (v - 15) + "," + (0.15 + Math.random() * 0.35) + ")";
        a.beginPath();
        a.ellipse(x, y, rad, rad * 0.7, Math.random() * Math.PI, 0, Math.PI * 2);
        a.fill();
        h.fillStyle = "rgba(" + (100 + Math.random() * 80) + ",0,0,0.5)";
        h.beginPath();
        h.arc(x, y, rad, 0, Math.PI * 2);
        h.fill();
      }
      // cracks
      a.strokeStyle = "rgba(40,40,40,0.12)";
      a.lineWidth = 1;
      for (let i = 0; i < 14; i++) {
        a.beginPath();
        let x = Math.random() * s,
          y = Math.random() * s;
        a.moveTo(x, y);
        for (let k = 0; k < 6; k++) {
          x += (Math.random() - 0.5) * 50;
          y += (Math.random() - 0.5) * 50;
          a.lineTo(x, y);
        }
        a.stroke();
      }
      r.fillStyle = "#b0b0b0";
      r.fillRect(0, 0, s, s);
    },
    2.2
  );
}

function texKlinkers() {
  return paintMaterial(
    768,
    function (a, h, r, s) {
      a.fillStyle = "#1c100c";
      a.fillRect(0, 0, s, s);
      h.fillStyle = "#404040";
      h.fillRect(0, 0, s, s);
      const bw = 48,
        bh = 24;
      for (let row = 0; row < s / bh + 2; row++) {
        const off = (row % 2) * (bw / 2);
        for (let col = -1; col < s / bw + 3; col++) {
          const x = col * bw + off;
          const y = row * bh;
          const shade = 110 + Math.random() * 55;
          const rr = Math.floor(shade + 30);
          const gg = Math.floor(shade * 0.42);
          const bb = Math.floor(shade * 0.26);
          a.fillStyle = "rgb(" + rr + "," + gg + "," + bb + ")";
          a.fillRect(x + 2, y + 2, bw - 4, bh - 4);
          // highlight edge
          a.fillStyle = "rgba(255,220,180,0.12)";
          a.fillRect(x + 2, y + 2, bw - 4, 3);
          // mortar height low
          h.fillStyle = "#303030";
          h.fillRect(x, y, bw, bh);
          h.fillStyle = "#c8c8c8";
          h.fillRect(x + 2, y + 2, bw - 4, bh - 4);
          r.fillStyle = "#a8a8a8";
          r.fillRect(x + 2, y + 2, bw - 4, bh - 4);
        }
      }
    },
    2.6
  );
}

function texGravel(baseHex) {
  const base = baseHex || "#6b7280";
  return paintMaterial(
    768,
    function (a, h, r, s) {
      a.fillStyle = base;
      a.fillRect(0, 0, s, s);
      h.fillStyle = "#707070";
      h.fillRect(0, 0, s, s);
      for (let i = 0; i < 4200; i++) {
        const x = Math.random() * s,
          y = Math.random() * s;
        const rx = 1.2 + Math.random() * 6;
        const ry = rx * (0.5 + Math.random() * 0.5);
        const v = 55 + Math.random() * 120;
        const tint = Math.random();
        const cr = Math.floor(v + tint * 20);
        const cg = Math.floor(v - 4 + tint * 10);
        const cb = Math.floor(v - 18);
        a.fillStyle = "rgb(" + cr + "," + cg + "," + cb + ")";
        a.beginPath();
        a.ellipse(x, y, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2);
        a.fill();
        // stone highlight
        a.fillStyle = "rgba(255,255,255," + (0.05 + Math.random() * 0.12) + ")";
        a.beginPath();
        a.ellipse(x - rx * 0.25, y - ry * 0.25, rx * 0.35, ry * 0.25, 0, 0, Math.PI * 2);
        a.fill();
        const hh = 90 + Math.random() * 140;
        h.fillStyle = "rgb(" + hh + "," + hh + "," + hh + ")";
        h.beginPath();
        h.ellipse(x, y, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2);
        h.fill();
        r.fillStyle = "rgb(" + (140 + Math.random() * 80) + ",0,0)";
        r.beginPath();
        r.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        r.fill();
      }
    },
    3.5
  );
}

function texSand() {
  return paintMaterial(
    512,
    function (a, h, r, s) {
      a.fillStyle = "#d4a574";
      a.fillRect(0, 0, s, s);
      for (let i = 0; i < 12000; i++) {
        const x = Math.random() * s,
          y = Math.random() * s;
        const v = 165 + Math.random() * 70;
        a.fillStyle = "rgba(" + v + "," + (v - 48) + "," + (v - 95) + ",0.55)";
        a.fillRect(x, y, 1, 1);
      }
      // dunes
      for (let y = 0; y < s; y += 2) {
        for (let x = 0; x < s; x += 2) {
          const n = fbm(x * 0.02, y * 0.02, 3);
          h.fillStyle = "rgba(" + Math.floor(80 + n * 120) + ",0,0,0.4)";
          h.fillRect(x, y, 2, 2);
        }
      }
      r.fillStyle = "#e8e8e8";
      r.fillRect(0, 0, s, s);
    },
    4.5
  );
}

function texSoil() {
  return paintMaterial(
    768,
    function (a, h, r, s) {
      const g = a.createLinearGradient(0, 0, 0, s);
      g.addColorStop(0, "#c26a1a");
      g.addColorStop(0.4, "#92400e");
      g.addColorStop(1, "#3f1a05");
      a.fillStyle = g;
      a.fillRect(0, 0, s, s);
      for (let i = 0; i < 2800; i++) {
        const x = Math.random() * s,
          y = Math.random() * s;
        const rad = 2 + Math.random() * 10;
        a.fillStyle = "rgba(" + (40 + Math.random() * 40) + "," + (12 + Math.random() * 20) + ",4," + (0.12 + Math.random() * 0.35) + ")";
        a.beginPath();
        a.arc(x, y, rad, 0, Math.PI * 2);
        a.fill();
        h.fillStyle = "rgba(" + (60 + Math.random() * 100) + ",0,0,0.45)";
        h.beginPath();
        h.arc(x, y, rad * 0.8, 0, Math.PI * 2);
        h.fill();
      }
      r.fillStyle = "#d0d0d0";
      r.fillRect(0, 0, s, s);
    },
    2.4
  );
}

function texFoam() {
  return paintMaterial(
    512,
    function (a, h, r, s) {
      a.fillStyle = "#d8d4d0";
      a.fillRect(0, 0, s, s);
      for (let i = 0; i < 550; i++) {
        const x = Math.random() * s,
          y = Math.random() * s,
          rad = 2 + Math.random() * 16;
        const grd = a.createRadialGradient(x - rad * 0.2, y - rad * 0.2, 0, x, y, rad);
        grd.addColorStop(0, "rgba(255,255,255,0.9)");
        grd.addColorStop(0.55, "rgba(210,208,205,0.55)");
        grd.addColorStop(1, "rgba(120,118,115,0.4)");
        a.fillStyle = grd;
        a.beginPath();
        a.arc(x, y, rad, 0, Math.PI * 2);
        a.fill();
        h.fillStyle = "rgba(200,200,200,0.6)";
        h.beginPath();
        h.arc(x, y, rad * 0.9, 0, Math.PI * 2);
        h.fill();
        h.fillStyle = "rgba(40,40,40,0.5)";
        h.beginPath();
        h.arc(x, y, rad * 0.35, 0, Math.PI * 2);
        h.fill();
      }
      r.fillStyle = "#e0e0e0";
      r.fillRect(0, 0, s, s);
    },
    2.2
  );
}

function texGround() {
  return paintMaterial(
    512,
    function (a, h, r, s) {
      a.fillStyle = "#8a8478";
      a.fillRect(0, 0, s, s);
      for (let i = 0; i < 5000; i++) {
        const x = Math.random() * s,
          y = Math.random() * s;
        const v = 80 + Math.random() * 70;
        a.fillStyle = "rgba(" + v + "," + (v - 10) + "," + (v - 25) + ",0.4)";
        a.fillRect(x, y, 2 + Math.random() * 3, 2);
      }
      // sparse grass flecks
      for (let i = 0; i < 400; i++) {
        a.strokeStyle = "rgba(" + (40 + Math.random() * 50) + "," + (70 + Math.random() * 60) + ",30,0.35)";
        a.beginPath();
        const x = Math.random() * s,
          y = Math.random() * s;
        a.moveTo(x, y);
        a.lineTo(x + (Math.random() - 0.5) * 4, y - 3 - Math.random() * 5);
        a.stroke();
      }
      r.fillStyle = "#d8d8d8";
      r.fillRect(0, 0, s, s);
    },
    8
  );
}

const MAT_CACHE = {};

function pbrMat(kind) {
  if (MAT_CACHE[kind]) return MAT_CACHE[kind].clone();

  let maps;
  let roughness = 0.85;
  let metalness = 0.02;
  let color = 0xffffff;
  let normalScale = 0.55;
  let envMapIntensity = 0.65;

  switch (kind) {
    case "asfalt":
      maps = texAsphalt();
      roughness = 0.94;
      normalScale = 0.45;
      envMapIntensity = 0.35;
      break;
    case "beton":
      maps = texBeton();
      roughness = 0.78;
      normalScale = 0.5;
      break;
    case "klinkers":
      maps = texKlinkers();
      roughness = 0.7;
      normalScale = 0.85;
      envMapIntensity = 0.5;
      break;
    case "straatzand":
      maps = texSand();
      roughness = 1;
      normalScale = 0.35;
      break;
    case "wapening":
      maps = texGravel("#57534e");
      roughness = 0.82;
      normalScale = 1.1;
      break;
    case "oh-gew":
      maps = texGravel("#a16207");
      roughness = 0.78;
      color = 0xfbbf24;
      normalScale = 1.0;
      break;
    case "oh-ongew":
      maps = texGravel("#78716c");
      roughness = 0.9;
      normalScale = 1.0;
      break;
    case "ogv":
      maps = texGravel("#a16207");
      roughness = 0.88;
      normalScale = 1.0;
      break;
    case "fund":
    case "druk":
      maps = texGravel("#6b7280");
      roughness = 0.88;
      normalScale = 1.05;
      break;
    case "licht":
      maps = texFoam();
      roughness = 0.96;
      normalScale = 0.7;
      envMapIntensity = 0.4;
      break;
    case "grond":
      maps = texSoil();
      roughness = 1;
      normalScale = 0.8;
      break;
    default:
      maps = texGravel("#94a3b8");
  }

  const mat = new THREE.MeshStandardMaterial({
    map: maps.map,
    normalMap: maps.normalMap,
    normalScale: new THREE.Vector2(normalScale, normalScale),
    roughnessMap: maps.roughnessMap,
    roughness: roughness,
    metalness: metalness,
    color: color,
    envMapIntensity: envMapIntensity,
  });
  MAT_CACHE[kind] = mat;
  return mat.clone();
}

/* ---------- cutaway L-shape geometry ---------- */

function makeCutLayer(sizeX, sizeZ, h, cutFracX, cutFracZ, material) {
  // Two boxes forming L: missing front-left corner (negative X, negative Z)
  const group = new THREE.Group();
  const cutX = sizeX * cutFracX;
  const cutZ = sizeZ * cutFracZ;
  const backZ = sizeZ - cutZ;
  const rightX = sizeX - cutX;

  // back slab (full width)
  const back = new THREE.Mesh(new THREE.BoxGeometry(sizeX, h, backZ), material);
  back.position.set(0, 0, cutZ / 2);
  back.castShadow = back.receiveShadow = true;
  group.add(back);

  // front-right slab
  const front = new THREE.Mesh(new THREE.BoxGeometry(rightX, h, cutZ), material);
  front.position.set(cutX / 2, 0, -backZ / 2);
  front.castShadow = front.receiveShadow = true;
  group.add(front);

  // cut faces (visible section) — slightly brighter so you "read" the layer
  const cutMatX = material.clone();
  if (cutMatX.color) cutMatX.color.offsetHSL(0, 0.02, 0.04);
  cutMatX.roughness = Math.min(1, (cutMatX.roughness || 0.8) + 0.05);
  const cutFaceX = new THREE.Mesh(new THREE.PlaneGeometry(cutZ, h), cutMatX);
  cutFaceX.position.set(-sizeX / 2 + cutX, 0, -sizeZ / 2 + cutZ / 2);
  cutFaceX.rotation.y = Math.PI / 2;
  group.add(cutFaceX);

  const cutMatZ = material.clone();
  if (cutMatZ.color) cutMatZ.color.offsetHSL(0, 0.02, 0.03);
  const cutFaceZ = new THREE.Mesh(new THREE.PlaneGeometry(cutX, h), cutMatZ);
  cutFaceZ.position.set(-sizeX / 2 + cutX / 2, 0, -sizeZ / 2 + cutZ);
  cutFaceZ.rotation.y = Math.PI;
  group.add(cutFaceZ);

  // thin dark edge lines on cut
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.28 });
  const edges1 = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(sizeX, h, backZ)), edgeMat);
  edges1.position.copy(back.position);
  group.add(edges1);
  const edges2 = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(rightX, h, cutZ)), edgeMat);
  edges2.position.copy(front.position);
  group.add(edges2);

  return group;
}

/* ---------- honeycomb geocell ---------- */

function makeHoneycombSheet(width, depth, height, cellR, cutFracX, cutFracZ) {
  const group = new THREE.Group();
  const cutX = width * cutFracX;
  const cutZ = depth * cutFracZ;

  const matWall = new THREE.MeshPhysicalMaterial({
    color: 0x4d7c0f,
    roughness: 0.32,
    metalness: 0.08,
    clearcoat: 0.35,
    clearcoatRoughness: 0.4,
    sheen: 0.2,
    sheenColor: new THREE.Color(0xa3e635),
    side: THREE.DoubleSide,
  });

  const fillMaps = texGravel("#7c7468");
  const matFill = new THREE.MeshStandardMaterial({
    map: fillMaps.map,
    normalMap: fillMaps.normalMap,
    normalScale: new THREE.Vector2(1.0, 1.0),
    roughnessMap: fillMaps.roughnessMap,
    roughness: 0.9,
    metalness: 0.02,
    envMapIntensity: 0.5,
  });

  // L-shape gravel base under cells
  const base = makeCutLayer(width, depth, height * 0.88, cutFracX, cutFracZ, matFill);
  group.add(base);

  // hex ring shape
  const shape = new THREE.Shape();
  const R = cellR;
  for (let i = 0; i < 6; i++) {
    const ang = (Math.PI / 3) * i - Math.PI / 6;
    const x = R * Math.cos(ang);
    const y = R * Math.sin(ang);
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const hole = new THREE.Path();
  const rIn = R * 0.8;
  for (let i = 0; i < 6; i++) {
    const ang = (Math.PI / 3) * i - Math.PI / 6;
    const x = rIn * Math.cos(ang);
    const y = rIn * Math.sin(ang);
    if (i === 0) hole.moveTo(x, y);
    else hole.lineTo(x, y);
  }
  hole.closePath();
  shape.holes.push(hole);

  const wallH = height * 0.62;
  const extrude = new THREE.ExtrudeGeometry(shape, {
    depth: wallH,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.003,
    bevelSegments: 1,
  });
  extrude.rotateX(-Math.PI / 2);

  // fill plug inside cell
  const fillShape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const ang = (Math.PI / 3) * i - Math.PI / 6;
    const x = rIn * 0.92 * Math.cos(ang);
    const y = rIn * 0.92 * Math.sin(ang);
    if (i === 0) fillShape.moveTo(x, y);
    else fillShape.lineTo(x, y);
  }
  fillShape.closePath();
  const fillGeo = new THREE.ExtrudeGeometry(fillShape, { depth: wallH * 0.85, bevelEnabled: false });
  fillGeo.rotateX(-Math.PI / 2);

  const pitchX = R * 1.78;
  const pitchZ = R * 1.54;
  const nx = Math.ceil(width / pitchX) + 2;
  const nz = Math.ceil(depth / pitchZ) + 2;
  const startX = -width / 2 + pitchX * 0.45;
  const startZ = -depth / 2 + pitchZ * 0.45;
  let count = 0;
  const maxCells = 110;
  const wallY = height * 0.12;

  for (let iz = 0; iz < nz && count < maxCells; iz++) {
    for (let ix = 0; ix < nx && count < maxCells; ix++) {
      const ox = (iz % 2) * (pitchX * 0.5);
      const px = startX + ix * pitchX + ox;
      const pz = startZ + iz * pitchZ;
      // skip cutaway corner
      if (px < -width / 2 + cutX - R * 0.2 && pz < -depth / 2 + cutZ - R * 0.2) continue;
      if (Math.abs(px) > width / 2 - R * 0.25) continue;
      if (Math.abs(pz) > depth / 2 - R * 0.25) continue;

      const wall = new THREE.Mesh(extrude, matWall);
      wall.position.set(px, wallY, pz);
      wall.castShadow = true;
      group.add(wall);

      const fill = new THREE.Mesh(fillGeo, matFill);
      fill.position.set(px, wallY + 0.01, pz);
      fill.receiveShadow = true;
      group.add(fill);
      count++;
    }
  }

  // orange geogrid mesh (textured sheet, not only wireframe)
  const gridCanvas = makeCanvas(256);
  const gctx = gridCanvas.getContext("2d");
  gctx.fillStyle = "rgba(0,0,0,0)";
  gctx.clearRect(0, 0, 256, 256);
  gctx.strokeStyle = "#ea580c";
  gctx.lineWidth = 3;
  for (let i = 0; i <= 16; i++) {
    gctx.beginPath();
    gctx.moveTo((i / 16) * 256, 0);
    gctx.lineTo((i / 16) * 256, 256);
    gctx.stroke();
    gctx.beginPath();
    gctx.moveTo(0, (i / 16) * 256);
    gctx.lineTo(256, (i / 16) * 256);
    gctx.stroke();
  }
  // diagonals for mesh look
  gctx.strokeStyle = "rgba(234,88,12,0.55)";
  gctx.lineWidth = 1.5;
  for (let i = -16; i < 16; i++) {
    gctx.beginPath();
    gctx.moveTo(i * 16, 0);
    gctx.lineTo(i * 16 + 256, 256);
    gctx.stroke();
  }
  const gridTex = toTex(gridCanvas, 4, false);
  gridTex.premultiplyAlpha = true;

  const gridMat = new THREE.MeshStandardMaterial({
    map: gridTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0.72,
    roughness: 0.45,
    metalness: 0.15,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // grid on non-cut parts only (two planes)
  const backZ = depth - cutZ;
  const rightX = width - cutX;
  const g1 = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.98, backZ * 0.98), gridMat);
  g1.rotation.x = -Math.PI / 2;
  g1.position.set(0, height * 0.5, cutZ / 2);
  group.add(g1);
  const g2 = new THREE.Mesh(new THREE.PlaneGeometry(rightX * 0.98, cutZ * 0.98), gridMat.clone());
  g2.rotation.x = -Math.PI / 2;
  g2.position.set(cutX / 2, height * 0.5, -backZ / 2);
  group.add(g2);

  return group;
}

/* ---------- surface stones ---------- */

function scatterStones(parent, y, sizeX, sizeZ, cutFracX, cutFracZ, count, color) {
  const geo = new THREE.DodecahedronGeometry(1, 0);
  const mat = new THREE.MeshStandardMaterial({
    color: color || 0x8a8680,
    roughness: 0.92,
    metalness: 0.05,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.castShadow = true;
  const dummy = new THREE.Object3D();
  const cutX = sizeX * cutFracX;
  const cutZ = sizeZ * cutFracZ;
  let placed = 0;
  let tries = 0;
  while (placed < count && tries < count * 6) {
    tries++;
    const x = (Math.random() - 0.5) * sizeX * 0.92;
    const z = (Math.random() - 0.5) * sizeZ * 0.92;
    if (x < -sizeX / 2 + cutX && z < -sizeZ / 2 + cutZ) continue;
    const sc = 0.012 + Math.random() * 0.028;
    dummy.position.set(x, y + sc * 0.4, z);
    dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    dummy.scale.set(sc * (0.7 + Math.random() * 0.6), sc * (0.5 + Math.random() * 0.5), sc * (0.7 + Math.random() * 0.6));
    dummy.updateMatrix();
    mesh.setMatrixAt(placed, dummy.matrix);
    placed++;
  }
  mesh.count = placed;
  mesh.instanceMatrix.needsUpdate = true;
  parent.add(mesh);
}

/* ---------- scene lifecycle ---------- */

function teardown() {
  if (S.anim) cancelAnimationFrame(S.anim);
  S.anim = 0;
  if (S.ro) {
    try {
      S.ro.disconnect();
    } catch (e) {}
  }
  S.ro = null;
  if (S.root) {
    disposeMesh(S.root);
    if (S.scene) S.scene.remove(S.root);
  }
  if (S.sky && S.scene) {
    S.scene.remove(S.sky);
    if (S.sky.material) S.sky.material.dispose();
    if (S.sky.geometry) S.sky.geometry.dispose();
  }
  if (S.controls) S.controls.dispose();
  if (S.envRT) S.envRT.dispose();
  if (S.pmrem) S.pmrem.dispose();
  if (S.renderer) {
    S.renderer.dispose();
    if (S.renderer.domElement && S.renderer.domElement.parentNode) {
      S.renderer.domElement.parentNode.removeChild(S.renderer.domElement);
    }
  }
  S.renderer = S.scene = S.camera = S.controls = S.root = S.el = S.envRT = S.pmrem = S.sky = null;
}

function makeSky() {
  const c = makeCanvas(512);
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#7eb6e8");
  g.addColorStop(0.45, "#c5ddf0");
  g.addColorStop(0.72, "#e8eef4");
  g.addColorStop(1, "#d4cfc4");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  // soft sun glow
  const sun = ctx.createRadialGradient(380, 120, 10, 380, 120, 140);
  sun.addColorStop(0, "rgba(255,250,230,0.85)");
  sun.addColorStop(0.4, "rgba(255,240,200,0.25)");
  sun.addColorStop(1, "rgba(255,240,200,0)");
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.SphereGeometry(40, 32, 16);
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false });
  return new THREE.Mesh(geo, mat);
}

function ensure(el) {
  if (S.renderer && S.el === el) return;
  teardown();
  S.el = el;
  const prevCap = el.querySelector(".cutaway3d-caption");
  el.innerHTML = "";
  if (prevCap) el.appendChild(prevCap);

  const w = Math.max(320, el.clientWidth || 640);
  const h = Math.max(420, Math.min(560, w * 0.68));

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
    alpha: false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.className = "cutaway3d-canvas";
  renderer.domElement.style.cssText = "width:100%;height:" + h + "px;display:block;border-radius:10px;cursor:grab";
  el.insertBefore(renderer.domElement, el.firstChild);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xc8d6e4);
  scene.fog = new THREE.FogExp2(0xc8d6e4, 0.018);

  const sky = makeSky();
  scene.add(sky);
  S.sky = sky;

  const camera = new THREE.PerspectiveCamera(34, w / h, 0.05, 100);
  camera.position.set(4.6, 3.2, 5.4);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.target.set(-0.15, 1.05, -0.1);
  controls.minDistance = 2.0;
  controls.maxDistance = 14;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.minPolarAngle = 0.15;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new RoomEnvironment();
  const envRT = pmrem.fromScene(env, 0.04);
  scene.environment = envRT.texture;

  // outdoor lighting
  scene.add(new THREE.AmbientLight(0xf0f4ff, 0.22));
  const sun = new THREE.DirectionalLight(0xfff3dd, 1.55);
  sun.position.set(6.5, 14, 4.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.00012;
  sun.shadow.normalBias = 0.025;
  sun.shadow.radius = 2.5;
  const sc = sun.shadow.camera;
  sc.near = 0.5;
  sc.far = 45;
  sc.left = sc.bottom = -11;
  sc.right = sc.top = 11;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xa8c4ff, 0.38);
  fill.position.set(-7, 5, -4);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffe4c4, 0.25);
  rim.position.set(-2, 3, 8);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xb8d4f0, 0x6b6358, 0.55));

  // ground
  const gMaps = texGround();
  const groundMat = new THREE.MeshStandardMaterial({
    map: gMaps.map,
    normalMap: gMaps.normalMap,
    normalScale: new THREE.Vector2(0.6, 0.6),
    roughnessMap: gMaps.roughnessMap,
    roughness: 1,
    metalness: 0,
    envMapIntensity: 0.25,
  });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(16, 72), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  ground.receiveShadow = true;
  scene.add(ground);

  // soft contact disc under stack
  const contact = new THREE.Mesh(
    new THREE.CircleGeometry(2.8, 48),
    new THREE.MeshBasicMaterial({ color: 0x1a1510, transparent: true, opacity: 0.22 })
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.004;
  scene.add(contact);

  const root = new THREE.Group();
  scene.add(root);

  S.renderer = renderer;
  S.scene = scene;
  S.camera = camera;
  S.controls = controls;
  S.root = root;
  S.envRT = envRT;
  S.pmrem = pmrem;

  function tick() {
    S.anim = requestAnimationFrame(tick);
    controls.update();
    if (S.sky) S.sky.position.copy(camera.position);
    renderer.render(scene, camera);
  }
  tick();

  S.ro = new ResizeObserver(function () {
    if (!S.renderer || !S.el) return;
    const nw = Math.max(320, S.el.clientWidth || 640);
    const nh = Math.max(420, Math.min(580, nw * 0.68));
    S.camera.aspect = nw / nh;
    S.camera.updateProjectionMatrix();
    S.renderer.setSize(nw, nh);
    S.renderer.domElement.style.height = nh + "px";
  });
  S.ro.observe(el);
}

function render(el, layers, options) {
  options = options || {};
  if (!el) return;
  layers = (layers || []).filter(function (L) {
    return (Number(L.mm) || 0) > 0 || L.force;
  });
  if (!layers.length) {
    teardown();
    el.innerHTML = '<p class="cutaway-empty">Geen lagen voor 3D — vul diktes in.</p>';
    return;
  }

  ensure(el);

  while (S.root.children.length) {
    const ch = S.root.children[0];
    S.root.remove(ch);
    disposeMesh(ch);
  }

  const totalMm =
    layers.reduce(function (a, L) {
      return a + Math.max(0, Number(L.mm) || 0);
    }, 0) || 1;

  const H = 2.6;
  const scale = H / totalMm;
  const sizeX = 3.5;
  const sizeZ = 2.6;
  const cutFracX = 0.38;
  const cutFracZ = 0.42;

  const bottomUp = layers.slice().reverse();
  let y = 0.02;

  bottomUp.forEach(function (L) {
    const mm = Math.max(0, Number(L.mm) || 0);
    if (mm <= 0 && !L.force) return;
    const h = Math.max(0.028, mm * scale);
    const kind = L.kind || "default";

    if (kind === "wapening" && h > 0.055) {
      const cell = makeHoneycombSheet(sizeX * 0.99, sizeZ * 0.99, h, 0.125, cutFracX, cutFracZ);
      cell.position.y = y + h / 2;
      S.root.add(cell);
    } else {
      const material = pbrMat(kind);
      const layer = makeCutLayer(sizeX, sizeZ, h, cutFracX, cutFracZ, material);
      layer.position.y = y + h / 2;
      S.root.add(layer);

      // geogrid on reinforced overhoogte
      if (kind === "oh-gew") {
        const gridCanvas = makeCanvas(128);
        const gctx = gridCanvas.getContext("2d");
        gctx.clearRect(0, 0, 128, 128);
        gctx.strokeStyle = "#ea580c";
        gctx.lineWidth = 2.5;
        for (let i = 0; i <= 10; i++) {
          gctx.beginPath();
          gctx.moveTo((i / 10) * 128, 0);
          gctx.lineTo((i / 10) * 128, 128);
          gctx.stroke();
          gctx.beginPath();
          gctx.moveTo(0, (i / 10) * 128);
          gctx.lineTo(128, (i / 10) * 128);
          gctx.stroke();
        }
        const gt = toTex(gridCanvas, 5, false);
        const gm = new THREE.MeshStandardMaterial({
          map: gt,
          transparent: true,
          opacity: 0.65,
          roughness: 0.4,
          metalness: 0.1,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const cutX = sizeX * cutFracX;
        const cutZ = sizeZ * cutFracZ;
        const backZ = sizeZ - cutZ;
        const rightX = sizeX - cutX;
        const g1 = new THREE.Mesh(new THREE.PlaneGeometry(sizeX * 0.97, backZ * 0.97), gm);
        g1.rotation.x = -Math.PI / 2;
        g1.position.set(0, y + h + 0.004, cutZ / 2);
        S.root.add(g1);
        const g2 = new THREE.Mesh(new THREE.PlaneGeometry(rightX * 0.97, cutZ * 0.97), gm.clone());
        g2.rotation.x = -Math.PI / 2;
        g2.position.set(cutX / 2, y + h + 0.004, -backZ / 2);
        S.root.add(g2);
      }

      // surface stones on gravel-like layers
      if (kind === "fund" || kind === "druk" || kind === "ogv" || kind === "oh-gew" || kind === "oh-ongew") {
        scatterStones(S.root, y + h, sizeX, sizeZ, cutFracX, cutFracZ, 28, 0x8b8680);
      }
    }

    y += h;
  });

  // aim camera into the cutaway corner
  const lookY = Math.min(1.35, y * 0.42);
  S.controls.target.set(-0.35, lookY, -0.25);
  S.camera.position.set(4.2, Math.max(2.6, y * 0.7 + 1.2), 4.9);
  S.controls.update();

  let cap = S.el.querySelector(".cutaway3d-caption");
  if (!cap) {
    cap = document.createElement("p");
    cap.className = "cutaway3d-caption";
    S.el.appendChild(cap);
  }
  cap.innerHTML =
    "<strong>3D cutaway (realistisch)</strong> · sleep = draaien · scroll = zoom · " +
    "totaal ≈ <strong>" +
    Math.round(totalMm) +
    " mm</strong> · snijhoek + PBR + geocellen met grind";
}

window.RomfixCutaway3D = { render: render, dispose: teardown };

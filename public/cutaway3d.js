/**
 * RomfixCutaway3D — high-realism 3D layer stack (Three.js).
 * Branch visual only. window.RomfixCutaway3D.render(el, layers, opts)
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
};

function disposeMesh(obj) {
  obj.traverse(function (c) {
    if (c.geometry) c.geometry.dispose();
    const mats = c.material ? (Array.isArray(c.material) ? c.material : [c.material]) : [];
    mats.forEach(function (m) {
      ["map", "normalMap", "roughnessMap", "bumpMap", "aoMap", "metalnessMap"].forEach(function (k) {
        if (m[k]) m[k].dispose();
      });
      m.dispose();
    });
  });
}

function canvasTex(size, draw, repeat) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d"), size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  const r = repeat || 2;
  t.repeat.set(r, r);
  return t;
}

function noise(ctx, s, n, colorFn) {
  for (let i = 0; i < n; i++) colorFn(ctx, Math.random() * s, Math.random() * s, Math.random());
}

/* ---- textures ---- */
function texAsphalt() {
  return canvasTex(512, function (ctx, s) {
    ctx.fillStyle = "#14181e";
    ctx.fillRect(0, 0, s, s);
    noise(ctx, s, 9000, function (ctx, x, y, r) {
      const g = 18 + r * 55;
      ctx.fillStyle = "rgba(" + g + "," + g + "," + (g + 8) + "," + (0.12 + r * 0.4) + ")";
      ctx.fillRect(x, y, 1 + r * 2.5, 1 + r * 2);
    });
    // subtle tar lines
    ctx.strokeStyle = "rgba(255,255,255,0.03)";
    for (let i = 0; i < 40; i++) {
      ctx.beginPath();
      ctx.moveTo(0, Math.random() * s);
      ctx.lineTo(s, Math.random() * s);
      ctx.stroke();
    }
  }, 3);
}

function texBeton() {
  return canvasTex(512, function (ctx, s) {
    const g = ctx.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, "#c5ccd3");
    g.addColorStop(0.5, "#9aa3ad");
    g.addColorStop(1, "#7d8792");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    noise(ctx, s, 2500, function (ctx, x, y, r) {
      ctx.fillStyle = "rgba(40,50,60," + (0.04 + r * 0.14) + ")";
      ctx.beginPath();
      ctx.arc(x, y, r * 5, 0, Math.PI * 2);
      ctx.fill();
    });
    // micro cracks
    ctx.strokeStyle = "rgba(30,30,30,0.08)";
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      let x = Math.random() * s, y = Math.random() * s;
      ctx.moveTo(x, y);
      for (let k = 0; k < 5; k++) {
        x += (Math.random() - 0.5) * 40;
        y += (Math.random() - 0.5) * 40;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }, 2);
}

function texKlinkers() {
  return canvasTex(512, function (ctx, s) {
    ctx.fillStyle = "#2c1810";
    ctx.fillRect(0, 0, s, s);
    const bw = 40, bh = 20;
    for (let row = 0; row < s / bh + 1; row++) {
      const off = (row % 2) * (bw / 2);
      for (let col = -1; col < s / bw + 2; col++) {
        const x = col * bw + off;
        const y = row * bh;
        const shade = 130 + Math.random() * 50;
        ctx.fillStyle = "rgb(" + Math.floor(shade + 25) + "," + Math.floor(shade * 0.45) + "," + Math.floor(shade * 0.28) + ")";
        ctx.fillRect(x + 1.5, y + 1.5, bw - 3, bh - 3);
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.fillRect(x + 2, y + 2, bw - 5, 3);
      }
    }
  }, 2.5);
}

function texGravel(baseHex) {
  return canvasTex(512, function (ctx, s) {
    ctx.fillStyle = baseHex || "#6b7280";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 2800; i++) {
      const v = 70 + Math.random() * 100;
      const rx = 1 + Math.random() * 5;
      ctx.fillStyle = "rgb(" + Math.floor(v) + "," + Math.floor(v - 6) + "," + Math.floor(v - 18) + ")";
      ctx.beginPath();
      ctx.ellipse(Math.random() * s, Math.random() * s, rx, rx * (0.55 + Math.random() * 0.4), Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 3);
}

function texSand() {
  return canvasTex(512, function (ctx, s) {
    ctx.fillStyle = "#d2a679";
    ctx.fillRect(0, 0, s, s);
    noise(ctx, s, 8000, function (ctx, x, y, r) {
      const v = 170 + r * 60;
      ctx.fillStyle = "rgba(" + v + "," + (v - 45) + "," + (v - 90) + ",0.55)";
      ctx.fillRect(x, y, 1, 1);
    });
  }, 4);
}

function texSoil() {
  return canvasTex(512, function (ctx, s) {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, "#b45309");
    g.addColorStop(0.45, "#92400e");
    g.addColorStop(1, "#451a03");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    noise(ctx, s, 1500, function (ctx, x, y, r) {
      ctx.fillStyle = "rgba(30,12,4," + (0.1 + r * 0.25) + ")";
      ctx.beginPath();
      ctx.arc(x, y, r * 8, 0, Math.PI * 2);
      ctx.fill();
    });
  }, 2);
}

function texFoam() {
  // glass foam / BIMS lightweight
  return canvasTex(512, function (ctx, s) {
    ctx.fillStyle = "#d6d3d1";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 400; i++) {
      const x = Math.random() * s, y = Math.random() * s, r = 3 + Math.random() * 14;
      const grd = ctx.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, "rgba(255,255,255,0.85)");
      grd.addColorStop(0.6, "rgba(200,200,200,0.5)");
      grd.addColorStop(1, "rgba(120,120,120,0.35)");
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 2);
}

function mat(kind) {
  let map;
  let roughness = 0.85;
  let metalness = 0.02;
  let color = 0xffffff;
  switch (kind) {
    case "asfalt":
      map = texAsphalt();
      roughness = 0.92;
      break;
    case "beton":
      map = texBeton();
      roughness = 0.78;
      break;
    case "klinkers":
      map = texKlinkers();
      roughness = 0.72;
      break;
    case "straatzand":
      map = texSand();
      roughness = 1;
      break;
    case "wapening":
      map = texGravel("#57534e");
      roughness = 0.8;
      break;
    case "oh-gew":
      map = texGravel("#b45309");
      roughness = 0.75;
      color = 0xfbbf24;
      break;
    case "oh-ongew":
      map = texGravel("#78716c");
      roughness = 0.9;
      break;
    case "ogv":
      map = texGravel("#a16207");
      break;
    case "fund":
    case "druk":
      map = texGravel("#6b7280");
      break;
    case "licht":
      map = texFoam();
      roughness = 0.95;
      break;
    case "grond":
      map = texSoil();
      roughness = 1;
      break;
    default:
      map = texGravel("#94a3b8");
  }
  return new THREE.MeshStandardMaterial({
    map: map,
    color: color,
    roughness: roughness,
    metalness: metalness,
    envMapIntensity: 0.55,
  });
}

function makeHoneycombSheet(width, depth, height, cellR) {
  const group = new THREE.Group();
  const matWall = new THREE.MeshPhysicalMaterial({
    color: 0x65a30d,
    roughness: 0.35,
    metalness: 0.05,
    transmission: 0.08,
    thickness: 0.2,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
  });
  const matFill = new THREE.MeshStandardMaterial({
    map: texGravel("#78716c"),
    roughness: 0.9,
    metalness: 0.02,
  });

  // base fill slab
  const base = new THREE.Mesh(new THREE.BoxGeometry(width, height * 0.92, depth), matFill);
  base.castShadow = base.receiveShadow = true;
  group.add(base);

  // honeycomb walls on top surface
  const shape = new THREE.Shape();
  const R = cellR;
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    const x = R * Math.cos(a);
    const y = R * Math.sin(a);
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const hole = new THREE.Path();
  const rIn = R * 0.78;
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    const x = rIn * Math.cos(a);
    const y = rIn * Math.sin(a);
    if (i === 0) hole.moveTo(x, y);
    else hole.lineTo(x, y);
  }
  hole.closePath();
  shape.holes.push(hole);

  const extrude = new THREE.ExtrudeGeometry(shape, {
    depth: height * 0.55,
    bevelEnabled: false,
  });
  extrude.rotateX(-Math.PI / 2);

  const pitchX = R * 1.75;
  const pitchZ = R * 1.52;
  const nx = Math.ceil(width / pitchX) + 1;
  const nz = Math.ceil(depth / pitchZ) + 1;
  const startX = -width / 2 + pitchX * 0.5;
  const startZ = -depth / 2 + pitchZ * 0.5;
  let count = 0;
  const maxCells = 90;
  for (let iz = 0; iz < nz && count < maxCells; iz++) {
    for (let ix = 0; ix < nx && count < maxCells; ix++) {
      const mesh = new THREE.Mesh(extrude, matWall);
      const ox = (iz % 2) * (pitchX * 0.5);
      mesh.position.set(startX + ix * pitchX + ox, height * 0.2, startZ + iz * pitchZ);
      // cull outside bounds
      if (Math.abs(mesh.position.x) > width / 2 - R * 0.3) continue;
      if (Math.abs(mesh.position.z) > depth / 2 - R * 0.3) continue;
      mesh.castShadow = true;
      group.add(mesh);
      count++;
    }
  }

  // orange geogrid plane
  const grid = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.98, depth * 0.98, 20, 14),
    new THREE.MeshStandardMaterial({
      color: 0xea580c,
      wireframe: true,
      transparent: true,
      opacity: 0.5,
      roughness: 0.4,
    })
  );
  grid.rotation.x = -Math.PI / 2;
  grid.position.y = height * 0.48;
  group.add(grid);

  return group;
}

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
  if (S.controls) S.controls.dispose();
  if (S.envRT) S.envRT.dispose();
  if (S.pmrem) S.pmrem.dispose();
  if (S.renderer) {
    S.renderer.dispose();
    if (S.renderer.domElement && S.renderer.domElement.parentNode) {
      S.renderer.domElement.parentNode.removeChild(S.renderer.domElement);
    }
  }
  S.renderer = S.scene = S.camera = S.controls = S.root = S.el = S.envRT = S.pmrem = null;
}

function ensure(el) {
  if (S.renderer && S.el === el) return;
  teardown();
  S.el = el;
  // keep caption if any
  const prevCap = el.querySelector(".cutaway3d-caption");
  el.innerHTML = "";
  if (prevCap) el.appendChild(prevCap);

  const w = Math.max(320, el.clientWidth || 640);
  const h = Math.max(400, Math.min(520, w * 0.62));

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.domElement.className = "cutaway3d-canvas";
  renderer.domElement.style.cssText = "width:100%;height:" + h + "px;display:block;border-radius:10px;cursor:grab";
  el.insertBefore(renderer.domElement, el.firstChild);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdfe7ef);
  scene.fog = new THREE.Fog(0xdfe7ef, 14, 38);

  const camera = new THREE.PerspectiveCamera(36, w / h, 0.05, 80);
  camera.position.set(5.2, 3.6, 6.0);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.target.set(0, 1.15, 0);
  controls.minDistance = 2.2;
  controls.maxDistance = 16;
  controls.maxPolarAngle = Math.PI * 0.49;

  // environment reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new RoomEnvironment();
  const envRT = pmrem.fromScene(env, 0.04);
  scene.environment = envRT.texture;

  // lighting
  scene.add(new THREE.AmbientLight(0xffffff, 0.28));
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.35);
  sun.position.set(7, 12, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.00015;
  sun.shadow.normalBias = 0.02;
  const sc = sun.shadow.camera;
  sc.near = 0.5;
  sc.far = 40;
  sc.left = sc.bottom = -10;
  sc.right = sc.top = 10;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xa8c8ff, 0.4);
  fill.position.set(-6, 4, -5);
  scene.add(fill);
  scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x78716c, 0.45));

  // ground
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0xc4c0b8,
    roughness: 1,
    metalness: 0,
  });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(14, 64), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  ground.receiveShadow = true;
  scene.add(ground);

  // subtle ground dirt ring
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 5.5, 48),
    new THREE.MeshStandardMaterial({ color: 0x9a8b78, roughness: 1, transparent: true, opacity: 0.35 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.002;
  scene.add(ring);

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
    renderer.render(scene, camera);
  }
  tick();

  S.ro = new ResizeObserver(function () {
    if (!S.renderer || !S.el) return;
    const nw = Math.max(320, S.el.clientWidth || 640);
    const nh = Math.max(400, Math.min(540, nw * 0.62));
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

  const totalMm = layers.reduce(function (a, L) {
    return a + Math.max(0, Number(L.mm) || 0);
  }, 0) || 1;

  const H = 2.55;
  const scale = H / totalMm;
  const sizeX = 3.4;
  const sizeZ = 2.5;

  // stack bottom → top (input is top→bottom)
  const bottomUp = layers.slice().reverse();
  let y = 0.02;

  bottomUp.forEach(function (L) {
    const mm = Math.max(0, Number(L.mm) || 0);
    if (mm <= 0 && !L.force) return;
    const h = Math.max(0.025, mm * scale);
    const kind = L.kind || "default";

    if (kind === "wapening" && h > 0.06) {
      const cell = makeHoneycombSheet(sizeX * 0.98, sizeZ * 0.98, h, 0.13);
      cell.position.y = y + h / 2;
      S.root.add(cell);
    } else {
      const geo = new THREE.BoxGeometry(sizeX, h, sizeZ, 1, 1, 1);
      const topMat = mat(kind);
      const sideMat = topMat.clone();
      if (sideMat.color) sideMat.color.offsetHSL(0, 0, -0.06);
      // +x -x +y -y +z -z
      const mesh = new THREE.Mesh(geo, [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
      mesh.position.set(0, y + h / 2, 0);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      S.root.add(mesh);

      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geo),
        new THREE.LineBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.18 })
      );
      edges.position.copy(mesh.position);
      S.root.add(edges);

      // thin orange grid on reinforced overhoogte
      if (kind === "oh-gew") {
        const grid = new THREE.Mesh(
          new THREE.PlaneGeometry(sizeX * 0.97, sizeZ * 0.97, 18, 12),
          new THREE.MeshStandardMaterial({
            color: 0xea580c,
            wireframe: true,
            transparent: true,
            opacity: 0.4,
          })
        );
        grid.rotation.x = -Math.PI / 2;
        grid.position.set(0, y + h + 0.003, 0);
        S.root.add(grid);
      }
    }

    y += h;
  });

  // outer foundation "cut" indicator — small section cut on front-left for cake look
  // (half-box clip using a second slightly inset dark plane)
  const cutH = y;
  const cutPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(sizeZ * 1.02, cutH * 1.02),
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.9,
      metalness: 0,
      transparent: true,
      opacity: 0.06,
      side: THREE.DoubleSide,
    })
  );
  cutPlane.position.set(-sizeX / 2 - 0.001, cutH / 2, 0);
  cutPlane.rotation.y = Math.PI / 2;
  S.root.add(cutPlane);

  S.controls.target.set(0, Math.min(1.4, y * 0.45), 0);
  S.camera.position.set(5.4, Math.max(2.8, y * 0.75 + 1.4), 6.2);
  S.controls.update();

  let cap = S.el.querySelector(".cutaway3d-caption");
  if (!cap) {
    cap = document.createElement("p");
    cap.className = "cutaway3d-caption";
    S.el.appendChild(cap);
  }
  cap.innerHTML =
    "<strong>3D realistisch</strong> · sleep = draaien · scroll = zoom · " +
    "totaal ≈ <strong>" +
    Math.round(totalMm) +
    " mm</strong> · geocel als echte honingraat op wapeningslagen";
}

window.RomfixCutaway3D = { render: render, dispose: teardown };

/**
 * RomfixCutaway3D — realistische 3D-laagopbouw (Three.js).
 * Alleen branch visual. Data via window.RomfixCutaway3D.render(el, layers).
 */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js";

const state = {
  renderer: null,
  scene: null,
  camera: null,
  controls: null,
  rootGroup: null,
  animId: 0,
  el: null,
  ro: null,
};

function disposeObject(obj) {
  obj.traverse(function (child) {
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach(function (m) {
        if (m.map) m.map.dispose();
        if (m.normalMap) m.normalMap.dispose();
        if (m.roughnessMap) m.roughnessMap.dispose();
        m.dispose();
      });
    }
  });
}

function makeCanvas(size, draw) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

function texAsphalt() {
  return makeCanvas(256, function (ctx, s) {
    ctx.fillStyle = "#1a1f26";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 4000; i++) {
      const g = 20 + Math.random() * 40;
      ctx.fillStyle = "rgba(" + g + "," + g + "," + (g + 5) + "," + (0.15 + Math.random() * 0.35) + ")";
      ctx.fillRect(Math.random() * s, Math.random() * s, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }
    ctx.fillStyle = "rgba(255,255,255,0.04)";
    for (let i = 0; i < 30; i++) {
      ctx.fillRect(0, Math.random() * s, s, 1);
    }
  });
}

function texBeton() {
  return makeCanvas(256, function (ctx, s) {
    const grd = ctx.createLinearGradient(0, 0, s, s);
    grd.addColorStop(0, "#b0b8c1");
    grd.addColorStop(1, "#8b949e");
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 800; i++) {
      ctx.fillStyle = "rgba(60,70,80," + (0.05 + Math.random() * 0.12) + ")";
      ctx.beginPath();
      ctx.arc(Math.random() * s, Math.random() * s, Math.random() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function texKlinkers() {
  return makeCanvas(256, function (ctx, s) {
    ctx.fillStyle = "#3f2a22";
    ctx.fillRect(0, 0, s, s);
    const bw = 32, bh = 16;
    for (let y = 0; y < s; y += bh) {
      const off = (Math.floor(y / bh) % 2) * (bw / 2);
      for (let x = -bw; x < s + bw; x += bw) {
        const shade = 140 + Math.random() * 40;
        ctx.fillStyle = "rgb(" + (shade + 20) + "," + (shade - 40) + "," + (shade - 60) + ")";
        ctx.fillRect(x + off + 1, y + 1, bw - 2, bh - 2);
      }
    }
  });
}

function texGravel(base) {
  return makeCanvas(256, function (ctx, s) {
    ctx.fillStyle = base || "#6b7280";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 1200; i++) {
      const r = 1 + Math.random() * 4;
      const v = 90 + Math.random() * 80;
      ctx.fillStyle = "rgb(" + v + "," + (v - 5) + "," + (v - 15) + ")";
      ctx.beginPath();
      ctx.ellipse(Math.random() * s, Math.random() * s, r, r * 0.7, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function texSand() {
  return makeCanvas(256, function (ctx, s) {
    ctx.fillStyle = "#d4a574";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 3000; i++) {
      const v = 180 + Math.random() * 50;
      ctx.fillStyle = "rgba(" + v + "," + (v - 40) + "," + (v - 80) + ",0.5)";
      ctx.fillRect(Math.random() * s, Math.random() * s, 1, 1);
    }
  });
}

function texSoil() {
  return makeCanvas(256, function (ctx, s) {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, "#a16207");
    g.addColorStop(0.5, "#854d0e");
    g.addColorStop(1, "#713f12");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = "rgba(40,20,5," + (0.08 + Math.random() * 0.2) + ")";
      ctx.beginPath();
      ctx.arc(Math.random() * s, Math.random() * s, Math.random() * 6, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function texGeocell() {
  return makeCanvas(256, function (ctx, s) {
    ctx.fillStyle = "#3f6212";
    ctx.fillRect(0, 0, s, s);
    // gravel fill
    for (let i = 0; i < 900; i++) {
      const v = 100 + Math.random() * 70;
      ctx.fillStyle = "rgb(" + v + "," + (v - 8) + "," + (v - 20) + ")";
      ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2);
    }
    // honeycomb
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 2;
    const R = 14;
    for (let row = -1; row < 12; row++) {
      for (let col = -1; col < 12; col++) {
        const cx = col * R * 1.75 + (row % 2) * R * 0.875;
        const cy = row * R * 1.5;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i - Math.PI / 6;
          const x = cx + R * Math.cos(a);
          const y = cy + R * Math.sin(a);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
  });
}

function texOhGew() {
  return makeCanvas(256, function (ctx, s) {
    const g = ctx.createLinearGradient(0, 0, s, s);
    g.addColorStop(0, "#fbbf24");
    g.addColorStop(1, "#d97706");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = 3;
    for (let i = -s; i < s * 2; i += 12) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + s, s);
      ctx.stroke();
    }
  });
}

function texOhOng() {
  return makeCanvas(256, function (ctx, s) {
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "rgba(185,28,28,0.55)";
    ctx.lineWidth = 2;
    for (let i = -s; i < s * 2; i += 10) {
      ctx.beginPath();
      ctx.moveTo(i, s);
      ctx.lineTo(i + s, 0);
      ctx.stroke();
    }
  });
}

function materialFor(kind) {
  let map;
  let roughness = 0.85;
  let metalness = 0.05;
  switch (kind) {
    case "asfalt":
      map = texAsphalt();
      roughness = 0.95;
      break;
    case "beton":
      map = texBeton();
      roughness = 0.8;
      break;
    case "klinkers":
      map = texKlinkers();
      roughness = 0.75;
      break;
    case "straatzand":
      map = texSand();
      roughness = 1;
      break;
    case "wapening":
      map = texGeocell();
      roughness = 0.7;
      break;
    case "oh-gew":
      map = texOhGew();
      roughness = 0.65;
      break;
    case "oh-ongew":
      map = texOhOng();
      roughness = 0.9;
      break;
    case "ogv":
    case "fund":
    case "druk":
      map = texGravel(kind === "ogv" ? "#b45309" : "#6b7280");
      break;
    case "licht":
      map = texGravel("#a8a29e");
      break;
    case "grond":
      map = texSoil();
      roughness = 1;
      break;
    default:
      map = texGravel("#94a3b8");
  }
  map.repeat.set(2, 2);
  return new THREE.MeshStandardMaterial({
    map: map,
    roughness: roughness,
    metalness: metalness,
  });
}

function ensureScene(el) {
  if (state.renderer && state.el === el) {
    return;
  }
  teardown();
  state.el = el;
  el.innerHTML = "";
  const w = el.clientWidth || 640;
  const h = Math.max(360, Math.min(480, el.clientWidth * 0.55));

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  el.appendChild(renderer.domElement);
  renderer.domElement.className = "cutaway3d-canvas";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = h + "px";
  renderer.domElement.style.borderRadius = "10px";
  renderer.domElement.style.display = "block";
  renderer.domElement.style.cursor = "grab";

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xeef2f7);
  scene.fog = new THREE.Fog(0xeef2f7, 18, 42);

  const camera = new THREE.PerspectiveCamera(38, w / h, 0.05, 100);
  camera.position.set(4.2, 3.2, 5.2);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.target.set(0, 1.1, 0);
  controls.minDistance = 2.5;
  controls.maxDistance = 14;
  controls.maxPolarAngle = Math.PI * 0.48;

  // lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.45));
  const sun = new THREE.DirectionalLight(0xfff4e5, 1.15);
  sun.position.set(6, 10, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 30;
  sun.shadow.camera.left = -8;
  sun.shadow.camera.right = 8;
  sun.shadow.camera.top = 8;
  sun.shadow.camera.bottom = -8;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xbcd7ff, 0.35);
  fill.position.set(-5, 3, -4);
  scene.add(fill);
  const hemi = new THREE.HemisphereLight(0xdbeafe, 0x78716c, 0.35);
  scene.add(hemi);

  // ground plane
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(12, 48),
    new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 1, metalness: 0 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.01;
  ground.receiveShadow = true;
  scene.add(ground);

  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  state.renderer = renderer;
  state.scene = scene;
  state.camera = camera;
  state.controls = controls;
  state.rootGroup = rootGroup;

  function animate() {
    state.animId = requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  state.ro = new ResizeObserver(function () {
    if (!state.renderer || !state.el) return;
    const nw = state.el.clientWidth || 640;
    const nh = Math.max(360, Math.min(480, nw * 0.55));
    state.camera.aspect = nw / nh;
    state.camera.updateProjectionMatrix();
    state.renderer.setSize(nw, nh);
    state.renderer.domElement.style.height = nh + "px";
  });
  state.ro.observe(el);
}

function teardown() {
  if (state.animId) cancelAnimationFrame(state.animId);
  state.animId = 0;
  if (state.ro && state.el) {
    try {
      state.ro.disconnect();
    } catch (e) {}
  }
  state.ro = null;
  if (state.rootGroup) {
    disposeObject(state.rootGroup);
    if (state.scene) state.scene.remove(state.rootGroup);
  }
  if (state.controls) state.controls.dispose();
  if (state.renderer) {
    state.renderer.dispose();
    if (state.renderer.domElement && state.renderer.domElement.parentNode) {
      state.renderer.domElement.parentNode.removeChild(state.renderer.domElement);
    }
  }
  state.renderer = state.scene = state.camera = state.controls = state.rootGroup = state.el = null;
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

  ensureScene(el);

  // clear previous meshes
  while (state.rootGroup.children.length) {
    const ch = state.rootGroup.children[0];
    state.rootGroup.remove(ch);
    disposeObject(ch);
  }

  const totalMm = layers.reduce(function (a, L) {
    return a + Math.max(0, Number(L.mm) || 0);
  }, 0) || 1;

  // world units: total height ~ 2.4
  const H = 2.4;
  const scale = H / totalMm;
  const sizeX = 3.2;
  const sizeZ = 2.4;

  let y = 0;
  // build from bottom to top in 3D (first layer in array is top in 2D cutaway)
  // buildCutawayLayers is top→bottom, so reverse for stacking from y=0
  const bottomUp = layers.slice().reverse();

  bottomUp.forEach(function (L, idx) {
    const mm = Math.max(0, Number(L.mm) || 0);
    if (mm <= 0 && !L.force) return;
    const h = Math.max(0.02, mm * scale);
    const geo = new THREE.BoxGeometry(sizeX, h, sizeZ);
    // slight bevel look via edges
    const mat = materialFor(L.kind || "default");
    // side materials slightly darker
    const sideMat = mat.clone();
    if (sideMat.color) sideMat.color.multiplyScalar(0.88);
    const materials = [sideMat, sideMat, mat, mat, sideMat, sideMat];
    // BoxGeometry material groups: +x -x +y -y +z -z
    const mesh = new THREE.Mesh(geo, materials);
    mesh.position.set(0, y + h / 2, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData = { label: L.label, mm: mm };
    state.rootGroup.add(mesh);

    // edge lines for crisp cut look
    const edges = new THREE.EdgesGeometry(geo);
    const line = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.22 })
    );
    line.position.copy(mesh.position);
    state.rootGroup.add(line);

    // thin geogrid sheet on top of wapening layers
    if (L.kind === "wapening" || L.kind === "oh-gew") {
      const gridGeo = new THREE.PlaneGeometry(sizeX * 0.98, sizeZ * 0.98, 16, 12);
      const gridMat = new THREE.MeshStandardMaterial({
        color: 0xf97316,
        wireframe: true,
        transparent: true,
        opacity: 0.55,
        roughness: 0.5,
      });
      const grid = new THREE.Mesh(gridGeo, gridMat);
      grid.rotation.x = -Math.PI / 2;
      grid.position.set(0, y + h + 0.004, 0);
      state.rootGroup.add(grid);
    }

    y += h;
  });

  // cut face accent: open "slice" - a slightly translucent plane on -Z
  // (block stays solid for realism; orbit reveals sides)

  // label sprite for total
  state.controls.target.set(0, H * 0.42, 0);
  state.camera.position.set(4.4, H * 0.85 + 1.2, 5.0);
  state.controls.update();

  // caption under canvas
  let cap = el.querySelector(".cutaway3d-caption");
  if (!cap) {
    cap = document.createElement("p");
    cap.className = "cutaway3d-caption";
    el.appendChild(cap);
  }
  cap.textContent =
    (options.title || "3D laagopbouw") +
    " · sleep om te draaien · scroll om te zoomen · totaal ≈ " +
    Math.round(totalMm) +
    " mm";
}

window.RomfixCutaway3D = {
  render: render,
  dispose: teardown,
};

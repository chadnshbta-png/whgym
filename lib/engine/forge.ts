// @ts-nocheck
/* Ported verbatim from the original vanilla build; three.js is
   dynamically imported so it code-splits into its own chunk. */
export {}; // mark as an ES module (self-initialises via init() below)

/* =========================================================
   THE FORGE — scroll-driven 3D kettlebell interlude
   Cast-iron bell + gold handle, centred while the section pins.
   Scroll drives rotation, orbiting light, evolving contact shadow,
   depth push and reflections that build on a glossy fading floor.
   Large typography orbits the object on elliptical paths.

   Three.js is lazy-loaded and the scene is only built once the
   section approaches the viewport, so it never competes with the
   hero image-sequence preload. Degrades to an SVG silhouette if
   WebGL is unavailable; the orbiting words work regardless.
   ========================================================= */

const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// phones only — desktop/tablet (> 680px) are unaffected. Lightens the WebGL
// scene (lower render resolution + smaller shadow map) for smoother mobile FPS.
const IS_MOBILE = window.innerWidth <= 680;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const smooth = (t) => t * t * (3 - 2 * t);

const section = document.getElementById('forge');
const canvas = document.getElementById('forgeCanvas');
const glowEl = document.querySelector('[data-forge-glow]');
const hintEl = document.querySelector('[data-forge-hint]');
const wordEls = [...document.querySelectorAll('.forge__words .fword')];

// screen-space unit vectors per anchor → base orbital angle (y-up maths)
const DIRS = {
  tl: { x: -0.72, y: -0.72 }, tr: { x: 0.72, y: -0.72 },
  l: { x: -1, y: 0 }, r: { x: 1, y: 0 },
  bl: { x: -0.72, y: 0.72 }, br: { x: 0.72, y: 0.72 },
};
const wordAngle = wordEls.map((w) => {
  const d = DIRS[w.dataset.dir] || DIRS.l;
  return Math.atan2(-d.y, d.x); // y-up angle; screen conversion negates sin
});

let THREE = null;
let renderer, scene, camera, group, keyLight, rimLight;
let ironMat, goldMat, floorMat, shadowMat;
let glOk = false, built = false, building = false;
let curRotY = 0;

function progress() {
  const rect = section.getBoundingClientRect();
  const scrollable = section.offsetHeight - window.innerHeight;
  return clamp((-rect.top) / scrollable);
}

// soft radial alpha so the reflective floor melts into the dark (no hard horizon)
function radialAlpha() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(128, 128, 8, 128, 128, 128);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.55, 'rgba(255,255,255,0.5)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  return c;
}

async function buildScene() {
  if (building || built) return;
  building = true;
  try {
    THREE = await import('three');
    const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    if (!renderer.getContext()) throw new Error('no webgl');

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, IS_MOBILE ? 1.5 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.35, 6.6);
    camera.lookAt(0, -0.1, 0);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    // ---- kettlebell ----
    group = new THREE.Group();
    ironMat = new THREE.MeshPhysicalMaterial({ color: 0x111114, metalness: 0.84, roughness: 0.4, clearcoat: 0.55, clearcoatRoughness: 0.32, envMapIntensity: 1.0 });
    goldMat = new THREE.MeshPhysicalMaterial({ color: 0xd9b833, metalness: 1.0, roughness: 0.24, clearcoat: 0.6, clearcoatRoughness: 0.18, envMapIntensity: 1.3 });

    const bell = new THREE.Mesh(new THREE.SphereGeometry(1.16, 96, 96), ironMat);
    bell.scale.set(1, 0.92, 1); bell.position.y = -0.28; bell.castShadow = true; bell.receiveShadow = true;
    group.add(bell);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.66, 0.42, 48), ironMat);
    neck.position.y = 0.52; neck.castShadow = true;
    group.add(neck);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.07, 24, 80), ironMat);
    collar.rotation.x = Math.PI / 2; collar.position.y = 0.68; collar.castShadow = true;
    group.add(collar);

    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.135, 40, 140), goldMat);
    handle.position.y = 0.92; handle.scale.set(1.16, 1.0, 1); handle.castShadow = true;
    group.add(handle);

    group.rotation.x = 0.06; group.position.y = -0.05;
    scene.add(group);

    // ---- lights ----
    scene.add(new THREE.HemisphereLight(0xbfc6ff, 0x080808, 0.45));
    keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(3, 5, 4); keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(IS_MOBILE ? 512 : 1024, IS_MOBILE ? 512 : 1024);
    keyLight.shadow.camera.near = 1; keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -4; keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4; keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0004; keyLight.shadow.radius = 4;
    scene.add(keyLight);
    rimLight = new THREE.DirectionalLight(0xffd54a, 1.7); rimLight.position.set(-4, 2.4, -3.5); scene.add(rimLight);
    const fill = new THREE.DirectionalLight(0x6ea8ff, 0.5); fill.position.set(-2, -1, 3.5); scene.add(fill);

    // ---- glossy floor: reflects the environment (sheen builds on scroll) ----
    const alphaTex = new THREE.CanvasTexture(radialAlpha());
    floorMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0c, metalness: 1.0, roughness: 0.6, envMapIntensity: 0.5, transparent: true, alphaMap: alphaTex, depthWrite: false });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(6.5, 72), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.position.y = -1.505; floor.renderOrder = 0;
    scene.add(floor);

    // ---- contact shadow (drawn over the floor so it always reads) ----
    shadowMat = new THREE.ShadowMaterial({ opacity: 0.55 });
    shadowMat.depthWrite = false;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), shadowMat);
    ground.rotation.x = -Math.PI / 2; ground.position.y = -1.5; ground.receiveShadow = true; ground.renderOrder = 1;
    scene.add(ground);

    glOk = true; built = true;
    section.classList.add('forge--gl');
    resize();
  } catch (e) {
    glOk = false; built = true;
    section.classList.add('forge--nogl');
  }
  building = false;
}

function resize() {
  if (!glOk) return;
  const w = canvas.clientWidth || section.clientWidth;
  const h = canvas.clientHeight || window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

function render(p) {
  if (!glOk) return;
  const e = easeInOut(p);
  const arc = Math.sin(p * Math.PI); // 0→1→0 across the section

  const targetRotY = p * Math.PI * 2.2;
  curRotY = lerp(curRotY, targetRotY, RM ? 1 : 0.1);
  group.rotation.y = curRotY;
  group.rotation.z = Math.sin(p * Math.PI * 2) * 0.05;
  group.rotation.x = 0.06 + arc * 0.05;
  group.position.y = -0.05 + arc * 0.14;

  // slow depth push
  camera.position.z = lerp(6.6, 5.4, e);
  camera.position.y = lerp(0.5, -0.1, e);
  camera.lookAt(0, -0.1, 0);

  // light orbits the object, warms → cools, shadow softens with distance
  const a = -0.7 + p * 2.0;
  keyLight.position.set(Math.sin(a) * 5, lerp(5.4, 3.2, e), Math.cos(a) * 4.4);
  keyLight.intensity = lerp(2.1, 3.1, arc);
  keyLight.shadow.radius = lerp(3, 9, e);
  rimLight.color.copy(new THREE.Color(0xffd54a).lerp(new THREE.Color(0x8aa0ff), e));
  rimLight.intensity = lerp(1.4, 2.1, arc);

  // reflections build + sharpen as you travel deeper into the section
  const refl = 1.0 + e * 0.9;
  ironMat.envMapIntensity = refl;
  goldMat.envMapIntensity = refl * 1.2;
  floorMat.envMapIntensity = 0.5 + e * 0.95;
  floorMat.roughness = lerp(0.62, 0.26, e);
  shadowMat.opacity = lerp(0.5, 0.7, arc);

  renderer.render(scene, camera);
}

/* Words orbit the centred object on elliptical paths: they drift in from the
   dark, settle beside the object (sharp + readable), then recede — one or two
   visible at a time for a clean editorial composition. */
function updateWords(p) {
  const vw = window.innerWidth, vh = window.innerHeight;
  const Rx = Math.min(vw * 0.34, 480);
  const Ry = Math.min(vh * 0.3, 300);
  const n = wordEls.length;
  const half = 0.15;

  for (let i = 0; i < n; i++) {
    const w = wordEls[i];
    const c = (i + 0.5) / n;
    const u = RM ? 0.5 : (p - (c - half)) / (2 * half);

    if (!RM && (u <= 0 || u >= 1)) {
      w.style.opacity = '0';
      continue;
    }

    const ue = smooth(clamp(u));
    const ang = wordAngle[i] - 0.6 + 1.2 * ue;      // gentle 0.7-rad orbital sweep
    const rMul = 1 + (1 - Math.sin(clamp(u) * Math.PI)) * 0.5; // far → near → far
    const x = Math.cos(ang) * Rx * rMul;
    const y = -Math.sin(ang) * Ry * rMul;

    // kept deliberately quiet so the sculpture stays the hero
    const op = (RM ? 1 : clamp(Math.min(u, 1 - u) / 0.2)) * 0.8;
    const s = lerp(0.86, 1.02, Math.sin(clamp(u) * Math.PI));
    const blur = RM ? 0 : (1 - Math.sin(clamp(u) * Math.PI)) * 5;

    w.style.opacity = op.toFixed(3);
    w.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
    w.style.filter = blur > 0.15 ? `blur(${blur.toFixed(1)}px)` : 'none';
  }
}

function tick() {
  const rect = section.getBoundingClientRect();
  const vh = window.innerHeight;
  const inView = rect.bottom > -50 && rect.top < vh + 50;
  if (inView) {
    const p = progress();
    updateWords(p);
    if (built && glOk) render(p);
    if (glowEl) glowEl.style.opacity = (0.45 + Math.sin(p * Math.PI) * 0.5).toFixed(3);
    if (hintEl) hintEl.style.opacity = p > 0.08 ? '0' : '1';
  }
  requestAnimationFrame(tick);
}

function init() {
  if (!section || !canvas) return;
  window.addEventListener('resize', resize);

  // lazy-build the WebGL scene only when the section is within ~1.5 screens,
  // so Three.js download + scene construction never blocks the hero preload
  const io = new IntersectionObserver((entries) => {
    if (entries.some((en) => en.isIntersecting)) { io.disconnect(); buildScene(); }
  }, { rootMargin: '150% 0px 150% 0px' });
  io.observe(section);

  updateWords(progress());
  requestAnimationFrame(tick);
}

init();

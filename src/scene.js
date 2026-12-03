import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const LIME = new THREE.Color("#c6f432");
const AMBER = new THREE.Color("#ffb547");

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- canvas textures ---------- */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function cardTexture(client, project, time, color) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 280;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#151824";
  roundRect(ctx, 0, 0, 512, 280, 28); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 3; roundRect(ctx, 2, 2, 508, 276, 26); ctx.stroke();
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(52, 60, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#eef0f6"; ctx.font = "600 34px Inter, sans-serif"; ctx.fillText(client, 80, 72);
  ctx.fillStyle = "#9aa1b4"; ctx.font = "400 26px Inter, sans-serif"; ctx.fillText(project, 40, 130);
  ctx.fillStyle = color; ctx.font = "700 64px 'Space Grotesk', sans-serif"; ctx.fillText(time, 40, 226);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function invoiceTexture() {
  const c = document.createElement("canvas");
  c.width = 600; c.height = 800;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#12141c"; roundRect(ctx, 0, 0, 600, 800, 36); ctx.fill();
  ctx.strokeStyle = "rgba(198,244,50,0.5)"; ctx.lineWidth = 4; roundRect(ctx, 3, 3, 594, 794, 34); ctx.stroke();
  ctx.fillStyle = "#c6f432"; ctx.font = "700 44px 'Space Grotesk', sans-serif"; ctx.fillText("TimeBill", 48, 92);
  ctx.fillStyle = "#9aa1b4"; ctx.font = "500 24px Inter, sans-serif"; ctx.fillText("INVOICE #1042", 48, 140);
  const rows = [["Design · 18h", "$1,440"], ["Development · 13h", "$1,040"], ["Meetings · 2h", "$0"]];
  rows.forEach(([a, b], i) => {
    const y = 230 + i * 86;
    ctx.fillStyle = "#1b1f2c"; roundRect(ctx, 40, y - 44, 520, 66, 14); ctx.fill();
    ctx.fillStyle = "#eef0f6"; ctx.font = "500 26px Inter, sans-serif"; ctx.fillText(a, 64, y);
    ctx.textAlign = "right"; ctx.fillText(b, 536, y); ctx.textAlign = "left";
  });
  ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(48, 520); ctx.lineTo(552, 520); ctx.stroke();
  ctx.fillStyle = "#9aa1b4"; ctx.font = "500 26px Inter, sans-serif"; ctx.fillText("Total due", 48, 580);
  ctx.fillStyle = "#c6f432"; ctx.font = "700 60px 'Space Grotesk', sans-serif"; ctx.textAlign = "right"; ctx.fillText("$2,480", 552, 590);
  ctx.textAlign = "left";
  for (let i = 0; i < 4; i++) { ctx.fillStyle = "rgba(255,255,255,0.06)"; roundRect(ctx, 48, 650 + i * 30, 300 - i * 50, 12, 6); ctx.fill(); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function stampTexture() {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 220;
  const ctx = c.getContext("2d");
  ctx.strokeStyle = "#ffb547"; ctx.lineWidth = 14; roundRect(ctx, 12, 12, 488, 196, 26); ctx.stroke();
  ctx.fillStyle = "#ffb547"; ctx.font = "700 140px 'Space Grotesk', sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("PAID", 256, 118);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------- scene ---------- */
export function createScene(canvas) {
  const isMobile = window.matchMedia("(max-width: 767px)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: true, powerPreference: "high-performance" });
  let maxDpr = isMobile ? 1.5 : 1.75;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxDpr));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 9);

  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(4, 5, 6); scene.add(key);
  const rim = new THREE.PointLight(LIME, 30, 20); rim.position.set(-4, -2, 3); scene.add(rim);
  const warm = new THREE.PointLight(AMBER, 18, 20); warm.position.set(4, -3, 2); scene.add(warm);

  const root = new THREE.Group(); scene.add(root);
  const tilt = new THREE.Group(); root.add(tilt);

  /* Clock */
  const clock = new THREE.Group(); tilt.add(clock);
  const ringMat = new THREE.MeshPhysicalMaterial({ color: LIME, metalness: 0.6, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1, emissive: LIME, emissiveIntensity: 0.15 });
  clock.add(new THREE.Mesh(new THREE.TorusGeometry(2, 0.13, 32, 128), ringMat));
  const faceMat = new THREE.MeshPhysicalMaterial({ color: 0x151824, metalness: 0.2, roughness: 0.35, clearcoat: 1, transparent: true, opacity: 0.92 });
  const face = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.12, 96), faceMat);
  face.rotation.x = Math.PI / 2; face.position.z = -0.08; clock.add(face);
  const tickMat = new THREE.MeshStandardMaterial({ color: 0xeef0f6, metalness: 0.4, roughness: 0.3 });
  for (let i = 0; i < 12; i++) {
    const big = i % 3 === 0;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(big ? 0.08 : 0.05, big ? 0.32 : 0.18, 0.05), tickMat);
    const a = (i / 12) * Math.PI * 2;
    tick.position.set(Math.sin(a) * 1.6, Math.cos(a) * 1.6, 0.02);
    tick.rotation.z = -a; clock.add(tick);
  }
  const handMat = new THREE.MeshStandardMaterial({ color: 0xeef0f6, metalness: 0.5, roughness: 0.25 });
  const mkHand = (len, w, mat) => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.05), mat);
    m.position.y = len / 2 - 0.1; g.add(m); g.position.z = 0.06; return g;
  };
  const hourHand = mkHand(0.95, 0.1, handMat); clock.add(hourHand);
  const minHand = mkHand(1.35, 0.07, handMat); clock.add(minHand);
  const secHand = mkHand(1.5, 0.03, new THREE.MeshStandardMaterial({ color: AMBER, emissive: AMBER, emissiveIntensity: 0.6 })); clock.add(secHand);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 32), ringMat);
  hub.rotation.x = Math.PI / 2; hub.position.z = 0.1; clock.add(hub);

  /* Fragments */
  const N = isMobile ? 220 : 520;
  const fragGeo = new THREE.TetrahedronGeometry(0.09);
  const fragMat = new THREE.MeshPhysicalMaterial({ metalness: 0.7, roughness: 0.25, clearcoat: 1, emissive: 0x222222 });
  const frags = new THREE.InstancedMesh(fragGeo, fragMat, N);
  frags.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  tilt.add(frags);
  const A = new Float32Array(N * 3), B = new Float32Array(N * 3), C = new Float32Array(N * 3), spin = new Float32Array(N * 3);
  const col = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const r = 1.9 + Math.random() * 0.25;
    A.set([Math.cos(a) * r, Math.sin(a) * r, (Math.random() - 0.5) * 0.25], i * 3);
    const v = new THREE.Vector3().randomDirection().multiplyScalar(4 + Math.random() * 5);
    B.set([v.x * 1.3, v.y, v.z * 0.7], i * 3);
    const tr = 1.45 + (Math.random() - 0.5) * 0.12;
    C.set([Math.cos(a) * tr, Math.sin(a) * tr, (Math.random() - 0.5) * 0.08], i * 3);
    spin.set([Math.random() * 3, Math.random() * 3, Math.random() * 3], i * 3);
    col.copy(Math.random() > 0.35 ? LIME : AMBER).multiplyScalar(0.7 + Math.random() * 0.5);
    frags.setColorAt(i, col);
  }
  frags.instanceColor.needsUpdate = true;
  const timerGlow = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.025, 16, 160), new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: 0 }));
  tilt.add(timerGlow);

  /* Cards */
  const cardData = [
    ["Acme Corp", "Website redesign", "2h 15m", "#c6f432"],
    ["Nova Labs", "API integration", "1h 40m", "#ffb547"],
    ["Pixelforge", "Brand sprint", "3h 05m", "#c6f432"],
    ["Orbit", "Strategy call", "0h 45m", "#7cc4ff"],
    ["Kite Studio", "Landing page", "4h 10m", "#ffb547"],
  ];
  const cardGeo = new THREE.BoxGeometry(2.2, 1.2, 0.04);
  const cards = cardData.map(([a, b, t, c]) => {
    const front = new THREE.MeshStandardMaterial({ map: cardTexture(a, b, t, c), roughness: 0.4, metalness: 0.1, transparent: true });
    const side = new THREE.MeshStandardMaterial({ color: 0x1b1f2c, transparent: true });
    const m = new THREE.Mesh(cardGeo, [side, side, side, side, front, side]);
    m.scale.setScalar(0.0001); tilt.add(m); return m;
  });

  /* Invoice + stamp */
  const invoice = new THREE.Group(); tilt.add(invoice);
  const invMat = new THREE.MeshStandardMaterial({ map: invoiceTexture(), roughness: 0.45, metalness: 0.1, transparent: true });
  const invMesh = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.2, 0.05), [invMat.clone(), invMat.clone(), invMat.clone(), invMat.clone(), invMat, invMat.clone()]);
  [0, 1, 2, 3, 5].forEach((i) => { invMesh.material[i].map = null; invMesh.material[i].color.set(0x1b1f2c); });
  invoice.add(invMesh);
  const stampMat = new THREE.MeshBasicMaterial({ map: stampTexture(), transparent: true, opacity: 0, depthWrite: false });
  const stamp = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.73), stampMat);
  stamp.position.set(0.25, -0.85, 0.06); stamp.rotation.z = -0.22; invoice.add(stamp);
  invoice.scale.setScalar(0.0001);

  /* Particles */
  const P = isMobile ? 500 : 1400;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(P * 3);
  for (let i = 0; i < P; i++) pPos.set([(Math.random() - 0.5) * 30, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 16 - 4], i * 3);
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: LIME, size: 0.03, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(particles);

  /* State driven by scroll */
  const state = { explode: 0, assemble: 0, cards: 0, invoice: 0, paid: 0, side: 1, bg: 0, intro: 0 };
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener("pointermove", (e) => {
    mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
  });

  const dummy = new THREE.Object3D();
  const clockTimer = new THREE.Clock();
  let fpsFrames = 0, fpsTime = 0, lowFpsStrikes = 0;

  function layout() {
    const w = window.innerWidth;
    return { mobile: w < 768, sideX: w < 768 ? 0 : w < 1024 ? 2.6 : w < 1300 ? 3.4 : 4.1, scale: w < 768 ? 1 : w < 1300 ? 0.82 : 0.92 };
  }
  let L = layout();

  function render() {
    const dt = Math.min(clockTimer.getDelta(), 0.05);
    const t = clockTimer.elapsedTime;

    // adaptive quality
    fpsFrames++; fpsTime += dt;
    if (fpsTime > 2) {
      const fps = fpsFrames / fpsTime;
      if (fps < 45 && ++lowFpsStrikes >= 2 && maxDpr > 1) { maxDpr = 1; renderer.setPixelRatio(1); }
      fpsFrames = 0; fpsTime = 0;
    }

    mouse.x = lerp(mouse.x, mouse.tx, 0.05); mouse.y = lerp(mouse.y, mouse.ty, 0.05);

    const ex = ease(clamp01(state.explode));
    const as = ease(clamp01(state.assemble));
    const cd = ease(clamp01(state.cards));
    const iv = ease(clamp01(state.invoice));
    const pd = ease(clamp01(state.paid));
    const bg = ease(clamp01(state.bg));
    const intro = ease(clamp01(state.intro));

    // root placement
    const tx = L.mobile ? 0 : state.side * L.sideX * (1 - bg);
    const ty = L.mobile ? lerp(-2.45, 0, ex) : 0;
    const tz = -bg * 3.2 - (1 - intro) * 4;
    root.position.x = lerp(root.position.x, tx, 0.08);
    root.position.y = lerp(root.position.y, ty, 0.08);
    root.position.z = lerp(root.position.z, tz, 0.08);
    root.scale.setScalar(L.mobile ? lerp(0.38, 0.6, ex) : L.scale * (1 + pd * 0.06 * Math.max(0, Math.sin(t * 3))));
    tilt.rotation.y = lerp(tilt.rotation.y, mouse.x * 0.35 + Math.sin(t * 0.3) * 0.08 + bg * Math.sin(t * 0.2) * 0.3, 0.08);
    tilt.rotation.x = lerp(tilt.rotation.x, mouse.y * 0.22 + Math.cos(t * 0.25) * 0.05, 0.08);

    // clock
    const cs = Math.max(0.0001, (1 - ex) * intro);
    clock.scale.setScalar(cs);
    clock.visible = cs > 0.01;
    clock.rotation.z = ex * 1.2;
    const now = new Date();
    const sec = now.getSeconds() + now.getMilliseconds() / 1000;
    secHand.rotation.z = -(sec / 60) * Math.PI * 2;
    minHand.rotation.z = -((now.getMinutes() + sec / 60) / 60) * Math.PI * 2;
    hourHand.rotation.z = -(((now.getHours() % 12) + now.getMinutes() / 60) / 12) * Math.PI * 2;

    // fragments
    const fragVis = clamp01(ex * 12) * (1 - cd);
    frags.visible = fragVis > 0.001;
    if (frags.visible) {
      for (let i = 0; i < N; i++) {
        const k = i * 3;
        const x1 = lerp(A[k], B[k], ex), y1 = lerp(A[k + 1], B[k + 1], ex), z1 = lerp(A[k + 2], B[k + 2], ex);
        const wob = (1 - as) * ex;
        dummy.position.set(
          lerp(x1, C[k], as) + Math.sin(t + i) * 0.15 * wob,
          lerp(y1, C[k + 1], as) + Math.cos(t * 0.8 + i) * 0.15 * wob,
          lerp(z1, C[k + 2], as)
        );
        // when assembled, rotate ring like a running timer
        if (as > 0) {
          const ang = t * 0.6 * as;
          const px = dummy.position.x, py = dummy.position.y;
          dummy.position.x = px * Math.cos(ang) - py * Math.sin(ang);
          dummy.position.y = px * Math.sin(ang) + py * Math.cos(ang);
        }
        dummy.rotation.set(spin[k] * t * (1 - as * 0.8), spin[k + 1] * t * (1 - as * 0.8), spin[k + 2]);
        dummy.scale.setScalar(fragVis * (1 - as * 0.35));
        dummy.updateMatrix();
        frags.setMatrixAt(i, dummy.matrix);
      }
      frags.instanceMatrix.needsUpdate = true;
    }
    timerGlow.material.opacity = as * (1 - cd) * 0.9;
    timerGlow.visible = timerGlow.material.opacity > 0.01;

    // cards: fan out, then fold into invoice
    cards.forEach((m, i) => {
      const o = i - 2;
      const appear = clamp01(cd * 1.4 - i * 0.08);
      const fold = iv;
      const s = Math.max(0.0001, appear * (1 - fold * 0.6));
      m.scale.setScalar(s);
      m.visible = s > 0.01 && fold < 0.98;
      m.position.set(lerp(o * 0.55, 0, fold), lerp(-o * 0.42 + Math.sin(t + i) * 0.05, 0, fold), lerp(o * 0.18 + 0.3, -0.1, fold));
      m.rotation.set(lerp(-0.15, 0, fold), lerp(o * 0.12, 0, fold), lerp(o * -0.12, 0, fold));
      const op = 1 - clamp01((fold - 0.6) / 0.4);
      m.material.forEach((mm) => (mm.opacity = op));
    });

    // invoice
    const is = Math.max(0.0001, iv);
    invoice.scale.setScalar(is);
    invoice.visible = is > 0.01;
    invoice.rotation.y = (1 - iv) * -Math.PI * 0.6;
    invoice.position.y = Math.sin(t * 0.8) * 0.06;
    stampMat.opacity = pd;
    stamp.scale.setScalar(lerp(2.6, 1, pd));

    // particles drift
    particles.rotation.y = t * 0.015 + mouse.x * 0.05;
    particles.position.y = Math.sin(t * 0.2) * 0.3;

    renderer.render(scene, camera);
  }

  let running = true;
  renderer.setAnimationLoop(render);
  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    renderer.setAnimationLoop(running ? render : null);
    if (running) clockTimer.getDelta();
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    L = layout();
  });

  return { state };
}

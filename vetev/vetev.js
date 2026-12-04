/* Tree House Web – náhled „kovová větev“.
   Jedna souvislá chromová větev (kmen + kroucená větev s proměnnou tloušťkou, pár výhonků) a kovové low-poly lístky
   (InstancedMesh) vedou fixním canvasem přes celou stránku. Při scrollu se větev posouvá spolu se stránkou, postupně „dorůstá“
   (růst ve vertex shaderu podle scrollu) a lístky jemně vlají. Chrom = MeshStandardMaterial (metalness 1, roughness 0,22)
   + prostředí z RoomEnvironment přes PMREMGenerator (žádné HDR ke stažení). Barva světla se plynule mění podle sekce:
   zlatá (úvod) → zelená (služby, ceník) → modrá (kontakt).
   Three.js se načítá líně z CDN (importmap). prefers-reduced-motion = jediný statický snímek. Bez WebGL zůstává SVG větev. */
const root = document.documentElement;
const canvas = document.getElementById('scene');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = window.matchMedia('(max-width: 760px), (pointer: coarse)').matches || /Android|iPhone|iPad/i.test(navigator.userAgent);
const lowPower = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.connection && navigator.connection.saveData);

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); }
  catch (e) { return false; }
}
if (!canvas || lowPower || !webglOK()) {
  root.classList.add('no-webgl');
} else {
  const run = () => start().catch((e) => { console.warn('3D větev se nespustila, zůstává statická záloha:', e && e.message); root.classList.add('no-webgl'); });
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 1500 }) : setTimeout(run, 200));
  if (document.readyState === 'complete') later(); else window.addEventListener('load', later, { once: true });
}

/* ---- paleta podle sekce ---- */
const PAL = {
  gold:  { mat: [1.00, 0.80, 0.42], light: [1.00, 0.88, 0.68], tint: [255, 170, 70, 0.34] },
  green: { mat: [0.55, 1.00, 0.70], light: [0.77, 1.00, 0.85], tint: [90, 214, 140, 0.32] },
  blue:  { mat: [0.50, 0.72, 1.00], light: [0.74, 0.85, 1.00], tint: [90, 150, 255, 0.36] }
};
const mixArr = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const smooth = (t) => t * t * (3 - 2 * t);

async function start() {
  const THREE = await import('three');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const { Vector3, Color } = THREE;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  let dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.5;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); root.classList.remove('webgl-ready'); root.classList.add('no-webgl'); });

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const FOV = 40;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 20, 6000);
  scene.add(camera);
  const key = new THREE.DirectionalLight(0xffffff, 3.2); key.position.set(-300, 420, 700); camera.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 2.2); rim.position.set(500, -250, 300); camera.add(rim);
  const group = new THREE.Group(); scene.add(group);

  const U = { grow: { value: 0 }, time: { value: 0 } };
  const branchMat = new THREE.MeshStandardMaterial({ color: 0xffd48a, metalness: 1, roughness: 0.26, envMapIntensity: 2.3 });
  branchMat.onBeforeCompile = (sh) => {
    sh.uniforms.uGrow = U.grow;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aT;\nattribute vec3 aC;\nuniform float uGrow;')
      .replace('#include <begin_vertex>', 'vec3 transformed = mix(aC, position, clamp((uGrow - aT) * 60.0, 0.0, 1.0));');
  };
  const leafMat = new THREE.MeshStandardMaterial({ color: 0xffd48a, metalness: 1, roughness: 0.3, envMapIntensity: 2.3, side: THREE.DoubleSide });
  leafMat.onBeforeCompile = (sh) => {
    sh.uniforms.uGrow = U.grow; sh.uniforms.uTime = U.time;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aLT;\nattribute float aPh;\nuniform float uGrow;\nuniform float uTime;')
      .replace('#include <begin_vertex>', `float g = clamp((uGrow - aLT) * 60.0 - 0.3, 0.0, 1.0); g = g * g * (3.0 - 2.0 * g);
vec3 transformed = position * g;
float fl = sin(uTime * 1.8 + aPh) * 0.10 + sin(uTime * 3.1 + aPh * 1.7) * 0.04;
transformed.x += fl * position.y * position.y;
transformed.z += cos(uTime * 1.5 + aPh) * 0.08 * position.y * position.y;`);
  };

  /* low-poly listík (délka 1 podél osy Y, lehce zlomený podél středové žíly) */
  const leafGeo = (() => {
    const B = [0, 0, 0], Rm = [0.46, 0.42, 0], Lm = [-0.46, 0.42, 0], M = [0, 0.42, 0.1], T = [0, 1, 0];
    const tris = [B, Rm, M, B, M, Lm, M, Rm, T, M, T, Lm];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(tris.flat(), 3));
    g.computeVertexNormals();
    return g;
  })();

  /* deterministický pseudonáhodný generátor (stejný tvar při každém načtení) */
  const rng = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

  let W = 0, VH = 0, H = 0, ys = null, keys = [];
  let branchMesh = null, leafMesh = null, curve = null;

  const pageY = (el) => el ? el.getBoundingClientRect().top + window.scrollY : 0;
  const docH = () => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);

  function disposeBranch() {
    [branchMesh, leafMesh].forEach((m) => { if (m) { group.remove(m); m.geometry.dispose(); if (m.isInstancedMesh) m.dispose(); } });
    branchMesh = leafMesh = null;
  }

  function buildBranch() {
    disposeBranch();
    const R = rng(20261204);
    const hero = document.querySelector('.hero'), sv = document.getElementById('services'), pr = document.getElementById('cenik'),
      ap = document.getElementById('approach'), ct = document.getElementById('contact');
    const foot = document.querySelector('.site-footer');
    const hb = pageY(hero) + (hero ? hero.offsetHeight : VH);
    const bounds = [
      [hb, pageY(sv)], [pageY(sv), pageY(pr)], [pageY(pr), pageY(ap)], [pageY(ap), pageY(ct)], [pageY(ct), foot ? pageY(foot) : H]
    ];
    keys = [
      { y: pageY(hero) + VH * 0.5, p: PAL.gold },
      { y: (pageY(sv) + pageY(pr)) / 2, p: PAL.green },
      { y: (pageY(pr) + pageY(ap)) / 2, p: PAL.green },
      { y: (pageY(ct) + H) / 2 - VH * 0.1, p: PAL.blue }
    ];
    const amp = W * (isMobile ? 0.36 : 0.40);
    const P = [];
    const add = (px, py) => P.push(new Vector3(px - W / 2, -py, (R() - 0.5) * VH * 0.35));
    add(W * 0.80, -140); add(W * 0.77, VH * 0.30); add(W * (isMobile ? 0.84 : 0.88), VH * 0.72); add(W * 0.58, hb - 20);
    let side = -1;
    bounds.forEach(([a, b]) => {
      const h = Math.max(b - a, 300);
      [0.28, 0.74].forEach((f) => { add(W / 2 + side * amp * (0.78 + 0.22 * R()), a + h * f); side = -side; });
    });
    add(W * 0.5, H - 30);
    curve = new THREE.CatmullRomCurve3(P, false, 'centripetal');
    const L = curve.getLength();

    const rBase = isMobile ? 20 : 44, rTip = isMobile ? 4 : 7;
    const radius = (u) => (rTip + (rBase - rTip) * Math.pow(1 - u, 2.0)) * (1 + 0.07 * Math.sin(u * 70) + 0.04 * Math.sin(u * 23 + 1));
    const N = Math.min(Math.max(Math.round(L / 12), 120), isMobile ? 520 : 900);
    const RS = isMobile ? 7 : 10;

    const pos = [], nor = [], aT = [], aC = [], idx = [];
    function tube(cv, n, rs, rFn, tFn, frames) {
      const base = pos.length / 3;
      for (let i = 0; i <= n; i++) {
        const u = i / n, c = cv.getPointAt(u), r = rFn(u), fn = frames.normals[i], fb = frames.binormals[i];
        for (let j = 0; j <= rs; j++) {
          const a = (j / rs) * Math.PI * 2, cx = Math.cos(a), sx = Math.sin(a);
          const nx = fn.x * cx + fb.x * sx, ny = fn.y * cx + fb.y * sx, nz = fn.z * cx + fb.z * sx;
          pos.push(c.x + nx * r, c.y + ny * r, c.z + nz * r); nor.push(nx, ny, nz); aT.push(tFn(u)); aC.push(c.x, c.y, c.z);
        }
      }
      for (let i = 0; i < n; i++) for (let j = 0; j < rs; j++) {
        const a = base + i * (rs + 1) + j, b = a + rs + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const mainFrames = curve.computeFrenetFrames(N, false);
    tube(curve, N, RS, radius, (u) => u, mainFrames);

    /* leaf anchors: [pos, dir, size, u] */
    const anchors = [];
    const leafCount = isMobile ? 170 : 320;
    const sizeAt = (u) => (isMobile ? 50 : 84) * (1 - 0.4 * u) * (0.7 + 0.6 * R());
    const outward = (fr, i, ang) => { const n = fr.normals[i], b = fr.binormals[i]; return new Vector3().addScaledVector(n, Math.cos(ang)).addScaledVector(b, Math.sin(ang)); };
    for (let k = 0; k < leafCount; k++) {
      const u = 0.035 + 0.965 * ((k + R() * 0.8) / leafCount), i = Math.min(Math.round(u * N), N);
      const T = curve.getTangentAt(u), rad = outward(mainFrames, i, k * 2.399 + R());
      const phi = THREE.MathUtils.degToRad(25 + R() * 35);
      const dir = rad.multiplyScalar(Math.cos(phi)).addScaledVector(T, Math.sin(phi)).normalize();
      anchors.push([curve.getPointAt(u).addScaledVector(dir, radius(u) * 0.7), dir, sizeAt(u), u]);
    }
    /* výhonky */
    const twigs = isMobile ? 4 : 7;
    for (let k = 0; k < twigs; k++) {
      const u0 = 0.06 + 0.88 * ((k + 0.3 + R() * 0.4) / twigs), i0 = Math.round(u0 * N);
      const T = curve.getTangentAt(u0), rad = outward(mainFrames, i0, k * 2.9 + 0.6);
      const len = (isMobile ? 90 : 170) * (0.7 + 0.7 * R());
      const p0 = curve.getPointAt(u0);
      const d1 = rad.clone().multiplyScalar(0.85).addScaledVector(T, 0.5).normalize();
      const p1 = p0.clone().addScaledVector(d1, len * 0.4), p2 = p1.clone().addScaledVector(d1.clone().addScaledVector(T, 0.5).add(new Vector3(0, 0.2, 0)).normalize(), len * 0.35);
      const p3 = p2.clone().addScaledVector(d1.clone().addScaledVector(T, 1).add(new Vector3(0, 0.3 * (R() - 0.5), 0.2 * (R() - 0.5))).normalize(), len * 0.3);
      const tc = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);
      const n = 26, fr = tc.computeFrenetFrames(n, false), r0 = radius(u0) * 0.5;
      tube(tc, n, 6, (v) => Math.max(2, r0 * Math.pow(1 - v, 1.5)), (v) => u0 + v * 0.03, fr);
      const lc = isMobile ? 6 : 11;
      for (let m = 0; m < lc; m++) {
        const v = 0.15 + 0.85 * ((m + R() * 0.6) / lc), Tt = tc.getTangentAt(v);
        const ro = outward(fr, Math.min(Math.round(v * n), n), m * 2.399 + R());
        const dir = ro.multiplyScalar(0.72).addScaledVector(Tt, 0.7).normalize();
        anchors.push([tc.getPointAt(v).clone(), dir, (isMobile ? 44 : 70) * (0.75 + 0.5 * R()) * (1 - 0.3 * v), u0 + v * 0.03 + 0.002]);
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('aT', new THREE.Float32BufferAttribute(aT, 1));
    g.setAttribute('aC', new THREE.Float32BufferAttribute(aC, 3));
    g.setIndex(idx);
    g.boundingSphere = new THREE.Sphere(new Vector3(0, -H / 2, 0), H + W);
    branchMesh = new THREE.Mesh(g, branchMat); branchMesh.frustumCulled = false;
    group.add(branchMesh);

    const lg = leafGeo.clone();
    const ltA = new Float32Array(anchors.length), phA = new Float32Array(anchors.length);
    leafMesh = new THREE.InstancedMesh(lg, leafMat, anchors.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), s = new Vector3(), Y = new Vector3(0, 1, 0);
    anchors.forEach(([p, dir, size, u], i) => {
      q.setFromUnitVectors(Y, dir); q2.setFromAxisAngle(dir, R() * Math.PI * 2); q.premultiply(q2);
      s.setScalar(size); m4.compose(p, q, s); leafMesh.setMatrixAt(i, m4);
      ltA[i] = u; phA[i] = R() * 6.283;
    });
    lg.setAttribute('aLT', new THREE.InstancedBufferAttribute(ltA, 1));
    lg.setAttribute('aPh', new THREE.InstancedBufferAttribute(phA, 1));
    leafMesh.frustumCulled = false; leafMesh.instanceMatrix.needsUpdate = true;
    group.add(leafMesh);

    /* tabulka u → y stránky (monotónní), pro řízení růstu podle scrollu */
    const M = 400; ys = new Float32Array(M + 1); let mx = -1e9;
    for (let i = 0; i <= M; i++) { mx = Math.max(mx, -curve.getPointAt(i / M).y); ys[i] = mx; }
  }

  const uAtY = (y) => {
    const M = ys.length - 1;
    if (y <= ys[0]) return 0; if (y >= ys[M]) return 1.02;
    let lo = 0, hi = M;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (ys[mid] < y) lo = mid; else hi = mid; }
    return (lo + (y - ys[lo]) / Math.max(ys[hi] - ys[lo], 1e-3)) / M;
  };

  /* barva podle polohy na stránce */
  const tintEl = document.querySelector('.tint');
  let lastTint = '';
  const cMat = new Color(), cKey = new Color(), cRim = new Color();
  function applyPalette(y) {
    let a = keys[0], b = keys[0], t = 0;
    if (y <= keys[0].y) { a = b = keys[0]; }
    else if (y >= keys[keys.length - 1].y) { a = b = keys[keys.length - 1]; }
    else for (let i = 0; i < keys.length - 1; i++) if (y >= keys[i].y && y <= keys[i + 1].y) { a = keys[i]; b = keys[i + 1]; t = smooth((y - a.y) / Math.max(b.y - a.y, 1)); break; }
    const m = mixArr(a.p.mat, b.p.mat, t), l = mixArr(a.p.light, b.p.light, t), ti = mixArr(a.p.tint, b.p.tint, t);
    cMat.setRGB(m[0], m[1], m[2]); branchMat.color.copy(cMat); leafMat.color.copy(cMat);
    cKey.setRGB(l[0], l[1], l[2]); key.color.copy(cKey);
    cRim.setRGB(l[2] * 0.9, l[1] * 0.95, l[0] * 0.9).lerp(cKey, 0.5); rim.color.copy(cRim);
    const str = `rgba(${Math.round(ti[0])},${Math.round(ti[1])},${Math.round(ti[2])},${ti[3].toFixed(2)})`;
    if (tintEl && str !== lastTint) { lastTint = str; tintEl.style.setProperty('--tint', str); }
  }

  function layout(rebuild) {
    const w = window.innerWidth, h = window.innerHeight;
    const dh = docH();
    const need = rebuild || !curve || Math.abs(w - W) > 2 || Math.abs(dh - H) > dh * 0.03;
    W = w; VH = h; H = dh;
    renderer.setSize(W, VH, false);
    camera.aspect = W / VH; camera.position.z = (VH / 2) / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    camera.far = camera.position.z + 2500; camera.updateProjectionMatrix();
    if (need) buildBranch();
  }

  /* ---- stav a smyčka ---- */
  let sy = window.scrollY, grow = 0, px = 0, pxT = 0, raf = 0, last = 0, slow = 0, frames = 0;
  function render(dt, tSec) {
    sy += (window.scrollY - sy) * (1 - Math.exp(-dt * 9)); if (Math.abs(window.scrollY - sy) < 0.05) sy = window.scrollY;
    const tg = uAtY(sy + VH * 1.08) + 0.004;
    grow += (tg - grow) * (1 - Math.exp(-dt * 2.2));
    U.grow.value = grow; U.time.value = tSec;
    px += (pxT - px) * (1 - Math.exp(-dt * 4));
    group.rotation.y = 0.09 * Math.sin(sy / 1100) + px * 0.06;
    camera.position.y = -(sy + VH / 2);
    applyPalette(sy + VH * 0.5);
    renderer.render(scene, camera);
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (isMobile && now - last < 23) return;
    const dt = Math.min((now - last) / 1000, 0.1); last = now;
    render(dt, now / 1000);
    if (dpr > 1 && ++frames > 30) { slow += dt; if (frames > 150) { if (slow / 120 > 0.032) { dpr = 1; renderer.setPixelRatio(1); renderer.setSize(W, VH, false); } frames = -1e9; } }
  }
  const startLoop = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const stopLoop = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };

  layout(true);

  if (reduce) {
    /* statický snímek: zlatá větev v horní části, bez animace a bez vazby na scroll */
    sy = 0; grow = uAtY(VH * 1.08) + 0.004; U.grow.value = grow; U.time.value = 0;
    camera.position.y = -VH / 2; group.rotation.y = 0.04; applyPalette(0);
    renderer.render(scene, camera);
    let rt = 0;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layout(true); grow = uAtY(VH * 1.08) + 0.004; U.grow.value = grow; camera.position.y = -VH / 2; applyPalette(0); renderer.render(scene, camera); }, 200); });
    root.classList.add('webgl-ready');
    return;
  }

  let rt = 0;
  const relayout = () => { clearTimeout(rt); rt = setTimeout(() => layout(false), 250); };
  window.addEventListener('resize', relayout);
  if ('ResizeObserver' in window) new ResizeObserver(relayout).observe(document.body);
  if (!isMobile && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener('pointermove', (e) => { pxT = (e.clientX / window.innerWidth - 0.5) * 2; }, { passive: true });
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopLoop(); else startLoop(); });
  root.classList.add('webgl-ready');
  if (!document.hidden) startLoop();
}

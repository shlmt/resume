import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

/* A night-train window made of metro lines and code glyphs.
   Any failure leaves the video fallback untouched. */
(function mount() {
  let figure = null;
  let renderer = null;
  let canvas = null;
  let vignette = null;
  try {
    figure = document.querySelector("[data-train-window]");
    if (!figure) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return;

    const INK = 0x0d0c0b;
    const PAPER = 0xf3efe6;
    const COLORS = [0xd9402b, 0x2257d6, 0x12935a, 0xe9a400, 0xd6457f, 0x0d8fae];

    const P = 30; // period of the world along z (everything repeats every P)
    const L = 150; // length of the world (multiple of P)
    const SPEED = 4.2; // units per second
    const TAU = Math.PI * 2;

    function rng(seed) {
      let a = seed >>> 0;
      return function () {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    const rand = rng(20240611);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(INK, 1);
    canvas = renderer.domElement;
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;";

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(INK);
    scene.fog = new THREE.Fog(INK, 8, 98);

    const camera = new THREE.PerspectiveCamera(54, 1, 0.1, 140);
    camera.position.set(0, 0.3, 0);

    const world = new THREE.Group();
    scene.add(world);

    /* ---- rail lines: periodic paths so the world can slide seamlessly ---- */
    const RAILS = [
      { x: -3.4, y: -1.0, a: 1.5, a2: 0.5, k: 1, p: 0.4 },
      { x: -2.0, y: 0.9, a: 1.1, a2: 0.4, k: 2, p: 2.1 },
      { x: -0.8, y: -0.6, a: 1.6, a2: 0.3, k: 1, p: 4.0 },
      { x: 0.9, y: 0.7, a: 1.4, a2: 0.5, k: 1, p: 1.2 },
      { x: 2.2, y: -1.3, a: 1.2, a2: 0.4, k: 2, p: 3.3 },
      { x: 3.5, y: 1.3, a: 1.6, a2: 0.3, k: 1, p: 5.5 },
    ];
    function pathX(r, z) {
      const u = (z / P) * TAU;
      return r.x + r.a * Math.sin(u * r.k + r.p) + r.a2 * Math.sin(u * (r.k + 1) + r.p * 2);
    }
    function pathY(r, z) {
      const u = (z / P) * TAU;
      return r.y + 0.25 * Math.sin(u + r.p * 1.7);
    }
    class RailCurve extends THREE.Curve {
      constructor(r) {
        super();
        this.r = r;
      }
      getPoint(t, target = new THREE.Vector3()) {
        const z = -t * L;
        return target.set(pathX(this.r, z), pathY(this.r, z), z);
      }
    }

    const disposables = [];
    RAILS.forEach((r, i) => {
      const curve = new RailCurve(r);
      const col = COLORS[i % COLORS.length];
      const core = new THREE.TubeGeometry(curve, 300, 0.034, 5, false);
      const glow = new THREE.TubeGeometry(curve, 150, 0.1, 5, false);
      const coreMat = new THREE.MeshBasicMaterial({ color: col });
      const glowMat = new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.13,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      world.add(new THREE.Mesh(core, coreMat), new THREE.Mesh(glow, glowMat));
      disposables.push(core, glow, coreMat, glowMat);
    });

    /* ---- stations: paper disc with a line-colored ring, transit-map style ---- */
    const PER_RAIL = L / P;
    const stationCount = RAILS.length * PER_RAIL;
    const discGeo = new THREE.CircleGeometry(0.17, 28);
    const ringGeo = new THREE.RingGeometry(0.17, 0.29, 32);
    const discMat = new THREE.MeshBasicMaterial({ color: PAPER });
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const discs = new THREE.InstancedMesh(discGeo, discMat, stationCount);
    const rings = new THREE.InstancedMesh(ringGeo, ringMat, stationCount);
    const m4 = new THREE.Matrix4();
    const tmpColor = new THREE.Color();
    let si = 0;
    RAILS.forEach((r, i) => {
      const off = (i * 7.3) % P;
      for (let j = 0; j < PER_RAIL; j++) {
        const z = -(j * P + off);
        m4.makeTranslation(pathX(r, z), pathY(r, z), z);
        discs.setMatrixAt(si, m4);
        rings.setMatrixAt(si, m4);
        rings.setColorAt(si, tmpColor.setHex(COLORS[i % COLORS.length]));
        si++;
      }
    });
    discs.frustumCulled = false;
    rings.frustumCulled = false;
    world.add(rings, discs);
    disposables.push(discGeo, ringGeo, discMat, ringMat);

    /* ---- glyph sprites: one InstancedMesh per glyph, drifting past ---- */
    const GLYPHS = ["{ }", "=>", "git", "</>", "0x1f", "[ ]", "&&", "main"];
    const PER_GLYPH = 18;
    const planeGeo = new THREE.PlaneGeometry(1, 0.5);
    disposables.push(planeGeo);
    const glyphTints = COLORS.concat([PAPER, PAPER, PAPER]);
    GLYPHS.forEach((text, gi) => {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 128;
      const g = c.getContext("2d");
      g.clearRect(0, 0, 256, 128);
      g.fillStyle = "#fff";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = '600 62px ui-monospace, "SF Mono", Menlo, Consolas, monospace';
      g.fillText(text, 128, 68);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
      });
      const mesh = new THREE.InstancedMesh(planeGeo, mat, PER_GLYPH);
      for (let n = 0; n < PER_GLYPH; n++) {
        const side = rand() < 0.5 ? -1 : 1;
        const x = side * (2.2 + rand() * 8);
        const y = -2.4 + rand() * 7;
        const z = -rand() * L;
        const s = 0.55 + rand() * 0.9;
        m4.makeScale(s, s, s);
        m4.setPosition(x, y, z);
        mesh.setMatrixAt(n, m4);
        mesh.setColorAt(n, tmpColor.setHex(glyphTints[Math.floor(rand() * glyphTints.length)]));
      }
      mesh.frustumCulled = false;
      world.add(mesh);
      disposables.push(tex, mat);
    });

    /* ---- distant dust / city lights ---- */
    const DUST = 520;
    const dpos = new Float32Array(DUST * 3);
    for (let n = 0; n < DUST; n++) {
      const side = rand() < 0.5 ? -1 : 1;
      dpos[n * 3] = side * (1 + rand() * 14);
      dpos[n * 3 + 1] = -3 + rand() * 9;
      dpos[n * 3 + 2] = -rand() * L;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dpos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: PAPER,
      size: 0.07,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    dust.frustumCulled = false;
    world.add(dust);
    disposables.push(dustGeo, dustMat);

    /* ---- DOM: canvas first, soft window vignette after it ---- */
    figure.insertBefore(canvas, figure.firstChild);
    vignette = document.createElement("div");
    vignette.setAttribute("aria-hidden", "true");
    vignette.style.cssText =
      "position:absolute;inset:0;pointer-events:none;" +
      "background:radial-gradient(ellipse at 50% 45%,rgba(13,12,11,0) 55%,rgba(13,12,11,0.5) 100%)," +
      "linear-gradient(180deg,rgba(243,239,230,0.06),rgba(243,239,230,0) 18%);";
    figure.insertBefore(vignette, canvas.nextSibling);

    /* ---- sizing ---- */
    function resize() {
      const w = Math.max(1, figure.clientWidth);
      const h = Math.max(1, figure.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = camera.aspect < 1 ? 64 : 52;
      camera.updateProjectionMatrix();
    }
    resize();
    let ro = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(resize);
      ro.observe(figure);
    }

    /* ---- pointer parallax ---- */
    let tx = 0;
    let ty = 0;
    let px = 0;
    let py = 0;
    figure.addEventListener(
      "pointermove",
      function (e) {
        const b = figure.getBoundingClientRect();
        if (!b.width || !b.height) return;
        tx = Math.max(-1, Math.min(1, ((e.clientX - b.left) / b.width) * 2 - 1));
        ty = Math.max(-1, Math.min(1, ((e.clientY - b.top) / b.height) * 2 - 1));
      },
      { passive: true }
    );
    figure.addEventListener("pointerleave", function () {
      tx = 0;
      ty = 0;
    });

    /* ---- loop control ---- */
    let inView = true;
    let tabVisible = !document.hidden;
    let running = false;
    let raf = 0;
    let last = 0;
    let t = 0;
    let revealed = false;
    let dead = false;

    function frame(now) {
      raf = 0;
      if (!running || dead) return;
      try {
        const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
        last = now;
        t += dt;

        px += (tx - px) * Math.min(1, dt * 3);
        py += (ty - py) * Math.min(1, dt * 3);

        world.position.z = (t * SPEED) % P;
        camera.position.set(px * 0.55, 0.3 - py * 0.3 + Math.sin(t * 0.7) * 0.02, 0);
        camera.lookAt(px * 0.3, 0.05 - py * 0.15, -20);
        camera.rotation.z += Math.sin(t * 0.35) * 0.008;

        renderer.render(scene, camera);

        if (!revealed) {
          revealed = true;
          figure.classList.add("is-3d");
          const v = figure.querySelector("video");
          if (v) {
            try {
              v.pause();
            } catch (_) {}
          }
        }
        raf = requestAnimationFrame(frame);
      } catch (_) {
        teardown();
      }
    }

    function sync() {
      const should = inView && tabVisible && !dead;
      if (should && !running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else if (!should && running) {
        running = false;
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        const v = figure.querySelector("video");
        if (v) {
          try {
            v.pause();
          } catch (_) {}
        }
      }
    }

    function teardown() {
      if (dead) return;
      dead = true;
      running = false;
      if (raf) cancelAnimationFrame(raf);
      try {
        if (ro) ro.disconnect();
        figure.classList.remove("is-3d");
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
        if (vignette && vignette.parentNode) vignette.parentNode.removeChild(vignette);
        disposables.forEach(function (d) {
          if (d && d.dispose) d.dispose();
        });
        renderer.dispose();
      } catch (_) {}
    }

    canvas.addEventListener("webglcontextlost", function (e) {
      e.preventDefault();
      teardown();
      const v = figure.querySelector("video");
      if (v) {
        try {
          const p = v.play();
          if (p && p.catch) p.catch(function () {});
        } catch (_) {}
      }
    });

    if (typeof IntersectionObserver !== "undefined") {
      new IntersectionObserver(
        function (entries) {
          inView = entries[entries.length - 1].isIntersecting;
          sync();
        },
        { threshold: 0.01 }
      ).observe(figure);
    }
    document.addEventListener("visibilitychange", function () {
      tabVisible = !document.hidden;
      sync();
    });

    sync();
  } catch (_) {
    try {
      if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
      if (vignette && vignette.parentNode) vignette.parentNode.removeChild(vignette);
      if (figure) figure.classList.remove("is-3d");
      if (renderer) renderer.dispose();
    } catch (__) {}
  }
})();

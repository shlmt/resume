/* =====================================================================
   app.js — the engine. Content lives in js/content.js.
   ===================================================================== */
(() => {
  "use strict";
  const C = window.PORTFOLIO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = matchMedia("(hover: none)").matches;
  const isMobile = () => matchMedia("(max-width: 820px)").matches;
  const hasGsap = !!window.gsap;
  if (hasGsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  const LINE = { main: "var(--l-main)", learn: "var(--l-learn)", free: "var(--l-free)", teach: "var(--l-teach)", pink: "var(--l-pink)", cyan: "var(--l-cyan)", ink: "var(--l-ink)" };
  const LETTER = { main: "M", learn: "L", free: "F", teach: "T" };
  const HEX = { main: "#e8432b", learn: "#1f5eff", free: "#0a9f5c", teach: "#f0a500", pink: "#e0428e", cyan: "#0098b8", ink: "#14120f" };

  /* ---------------- language ---------------- */
  function pickLang() {
    const p = new URLSearchParams(location.search).get("lang");
    if (p === "he" || p === "en") return p;
    return (navigator.language || "").toLowerCase().startsWith("he") ? "he" : "en";
  }
  let lang = pickLang();
  const t = (o) => (o && typeof o === "object" ? o[lang] ?? o.en ?? "" : o ?? "");
  const ui = (path) => path.split(".").reduce((o, k) => (o ? o[k] : undefined), C.ui[lang]) ?? "";
  const other = () => (lang === "he" ? "en" : "he");

  /* isolate Latin runs inside Hebrew text so punctuation never jumps around */
  const LATIN = /[A-Za-z][A-Za-z0-9.+#&/()'’ \-]*[A-Za-z0-9+#)]|[A-Za-z]/g;
  function rich(s) {
    s = String(s ?? "");
    if (lang !== "he") return esc(s);
    let out = "", last = 0;
    for (const m of s.matchAll(LATIN)) {
      out += esc(s.slice(last, m.index)) + `<bdi dir="ltr">${esc(m[0])}</bdi>`;
      last = m.index + m[0].length;
    }
    return out + esc(s.slice(last));
  }

  function applyDir() {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "he" ? "rtl" : "ltr";
    document.title = ui("title");
    $$("#lang button").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
  }
  function setLang(next) {
    if (next === lang) return;
    lang = next;
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
    renderAll(false);
    unlock("polyglot");
  }

  /* ---------------- helpers ---------------- */
  function hashNum(str) { let h = 2166136261; for (const ch of str) h = Math.imul(h ^ ch.codePointAt(0), 16777619); return h >>> 0; }
  const hash7 = (str) => (hashNum(str).toString(16) + "0000000").slice(0, 7);
  const stopHash = (c) => hash7(c.title.en + c.date.en + c.scope);

  function lottieInto(el, name, { loop = false, autoplay = true, still = null } = {}) {
    if (!el || !window.lottie) return null;
    el.innerHTML = "";
    try {
      const anim = lottie.loadAnimation({ container: el, renderer: "svg", loop: reduced ? false : loop, autoplay: reduced ? false : autoplay, path: `assets/lottie/${name}.json` });
      anim.addEventListener("data_failed", () => { el.innerHTML = ""; });
      if (reduced) anim.addEventListener("DOMLoaded", () => anim.goToAndStop(still ?? anim.totalFrames - 1, true));
      return anim;
    } catch { el.innerHTML = ""; return null; }
  }

  /* ---------------- boot ---------------- */
  async function boot() {
    const box = $("#boot");
    if (sessionStorage.getItem("sf-booted") || reduced) { box.classList.add("done"); return; }
    sessionStorage.setItem("sf-booted", "1");
    const token = { dead: false };
    const finish = () => { token.dead = true; box.classList.add("done"); };
    $("#bootSkip").textContent = ui("skip");
    $("#bootSkip").onclick = finish;
    box.addEventListener("pointerdown", finish, { once: true });
    addEventListener("keydown", finish, { once: true });
    const pre = $("#bootText");
    const n = C.route.length * 137 + C.projects.featured.length * 42;
    const lines = [
      `<span class="w">$ git clone https://github.com/${C.links.githubHandle}/shulamit.git</span>`,
      `Cloning into 'shulamit'...`,
      `remote: Enumerating objects: ${n}, done.`,
      `remote: Counting objects: 100% (${n}/${n}), done.`,
      "__BAR__",
      `Resolving deltas: 100% (${C.route.length}/${C.route.length}), done.`,
      `<span class="w">$ cd shulamit && npm run dev</span>`,
      `<span class="d">  ▲ curiosity v∞ · ready in 0.97s</span>`,
      `  ✓ Ready.`
    ];
    pre.innerHTML = "";
    for (const ln of lines) {
      if (token.dead) return;
      const row = document.createElement("div");
      pre.appendChild(row);
      if (ln === "__BAR__") {
        for (let p = 0; p <= 100; p += 4) {
          if (token.dead) return;
          const f = Math.round(p / 4);
          row.textContent = `Receiving objects: ${String(p).padStart(3)}% [${"█".repeat(f)}${"░".repeat(25 - f)}]`;
          await sleep(isMobile() ? 12 : 20);
        }
        continue;
      }
      row.innerHTML = ln;
      await sleep(isMobile() ? 90 : 150);
    }
    await sleep(300);
    finish();
  }

  /* ---------------- hero: scrambled name, git status window, metro map ---------------- */
  let heroVisible = true;
  function scramble(el, text, dur = 1100) {
    const pool = lang === "he" ? "אבגדהוזחטיכלמנסעפצקרשת#$%" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ#$%&01";
    if (reduced) { el.textContent = text; return; }
    const start = performance.now();
    const step = (now) => {
      const p = clamp((now - start) / dur, 0, 1);
      const fixed = Math.floor(p * text.length);
      let out = "";
      for (let i = 0; i < text.length; i++) out += i < fixed || text[i] === " " ? text[i] : pool[(Math.random() * pool.length) | 0];
      el.textContent = out;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  async function typeLines(el, lines, { speed = 14, token } = {}) {
    el.innerHTML = "";
    for (const ln of lines) {
      if (token && token.dead) return;
      const row = document.createElement("div");
      if (ln.cls) row.className = ln.cls;
      el.appendChild(row);
      if (ln.instant || reduced) { row.innerHTML = ln.html ?? esc(ln.text); }
      else {
        const chars = Array.from(ln.text ?? "");
        for (let i = 1; i <= chars.length; i += 2) {
          if (token && token.dead) return;
          row.textContent = chars.slice(0, i).join("");
          await sleep(speed);
        }
        if (ln.html) row.innerHTML = ln.html; else row.textContent = chars.join("");
      }
      await sleep(ln.pause ?? 90);
    }
  }
  let statusToken = { dead: true };
  function renderHero(first) {
    const p = C.profile;
    scramble($("#heroName .n1"), t(p.first), first ? 1300 : 600);
    scramble($("#heroName .n2"), t(p.last), first ? 1600 : 700);
    $("#heroRole").innerHTML = rich(t(p.role));
    $("#heroTagline").innerHTML = rich(t(p.tagline));
    const lines = [...new Set(C.route.map((c) => c.line))];
    $("#heroLines").innerHTML = ["main", "free", "learn", "teach"].filter((l) => lines.includes(l)).reverse().map((l) => `<span class="lb" style="background:${LINE[l]}">${LETTER[l]}</span>`).join("");
    renderHeroMap(first);

    statusToken.dead = true;
    statusToken = { dead: false };
    const last = C.route.slice(0, 3);
    const rows = [
      { text: "$ git status", cls: "g" },
      ...p.status.map((x) => ({ text: t(x) })),
      { text: " ", instant: true },
      { text: "$ git log --oneline -3", cls: "g" },
      ...last.map((c) => {
        const h = stopHash(c);
        const head = c.head ? ` <span class="v">(HEAD -&gt; main)</span>` : "";
        return { text: `${h} ${c.kind}(${c.scope}): ${c.org.en}`, html: `<span class="a">${h}</span>${head} <span class="p">${esc(c.kind)}(${esc(c.scope)})</span>: ${esc(c.org.en)}` };
      }),
      { text: " ", instant: true },
      { text: "", html: '<span class="g">$</span> <span class="caret"></span>', instant: true }
    ];
    setTimeout(() => typeLines($("#gitStatus"), rows, { token: statusToken, speed: 12 }), first ? 900 : 0);
  }

  /* hero metro map: one station per route entry, drawn from content.js */
  const LANE_OF = { main: 0, learn: 1, free: 2, teach: 3 };
  const LANE_KEYS = ["main", "learn", "free", "teach"];
  let trainTween;
  function renderHeroMap(first) {
    const svg = $("#heroMap");
    const N = C.route.length;
    const list = [{ root: true, k: "root", lane: 0, label: "Hello, World", year: "∅" },
      ...[...C.route].reverse().map((c, i) => ({ k: N - 1 - i, lane: LANE_OF[c.line] ?? 0, head: !!c.head, label: t(c.short) || t(c.org) || t(c.title), year: c.year === "now" ? ui("route.now") : String(c.year) }))];
    const n = list.length;
    const W = 1200, H = 330, yM = 165, OFF = 78;
    const rtl = lang === "he";
    // the first station hugs the start edge; in Hebrew its label hangs toward that edge, so it needs more room
    const padStart = rtl ? 102 : 18, padEnd = 80;
    const X = (i) => { const x = padStart + (i * (W - padStart - padEnd)) / Math.max(1, n - 1); return rtl ? W - x : x; };
    svg.setAttribute("preserveAspectRatio", rtl ? "xMaxYMid meet" : "xMinYMid meet");
    const yOf = new Array(n).fill(yM);
    const runs = [];
    for (let i = 0, k = 0; i < n; ) {
      const lane = list[i].lane;
      if (!lane) { i++; continue; }
      let j = i;
      while (j + 1 < n && list[j + 1].lane === lane) j++;
      const y = yM + (k % 2 ? OFF : -OFF);
      for (let q = i; q <= j; q++) yOf[q] = y;
      runs.push({ i, j, lane, y });
      i = j + 1; k++;
    }
    const mid = (a, b) => (a + b) / 2;
    const col = (lane) => LINE[LANE_KEYS[lane]];
    const paths = [`<path class="m-line" pathLength="1" d="M ${X(0)} ${yM} L ${X(n - 1)} ${yM}" style="stroke:${col(0)}"/>`];
    runs.forEach(({ i, j, lane, y }) => {
      const a = Math.max(0, i - 1), b = Math.min(n - 1, j + 1);
      const d = `M ${X(a)} ${yM} C ${mid(X(a), X(i))} ${yM}, ${mid(X(a), X(i))} ${y}, ${X(i)} ${y} L ${X(j)} ${y} C ${mid(X(j), X(b))} ${y}, ${mid(X(j), X(b))} ${yM}, ${X(b)} ${yM}`;
      paths.unshift(`<path class="m-line" pathLength="1" d="${d}" style="stroke:${col(lane)}"/>`);
    });
    const rot = rtl ? 32 : -32;
    const stations = list.map((c, i) => {
      const x = X(i), y = yOf[i], down = y > yM;
      const ny = down ? y + 30 : y - 24;
      const yy = down ? y - 20 : y + 34;
      const nameRot = down ? -rot : rot;
      return `<g class="m-stop" data-k="${c.k}">
        <circle class="m-st${c.head || c.root ? " ic" : ""}" cx="${x}" cy="${y}" r="${c.head || c.root ? 14 : 11}"/>
        <text class="m-name" x="${x}" y="${ny}" transform="rotate(${nameRot} ${x} ${ny})" text-anchor="start" dominant-baseline="${down ? "hanging" : "auto"}">${esc(c.label)}</text>
        <text class="m-year" x="${x}" y="${yy}" text-anchor="middle" direction="ltr">${esc(c.year)}</text>
      </g>`;
    }).join("");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    // the route is not over: a dashed continuation runs from the current station to the edge of the screen
    svg.innerHTML = `<path id="mFuture" style="stroke:${col(0)}"/>${paths.join("")}<rect id="mTrain" x="-22" y="${yM - 9}" width="44" height="18" rx="9"/>${stations}`;
    $$(".m-stop", svg).forEach((g) => g.addEventListener("click", () => {
      const el = g.dataset.k === "root" ? $(".root-stop") : $(`.stop[data-i="${g.dataset.k}"]`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    }));
    future = { x: X(n - 1), y: yM, rtl };
    layoutFuture();
    // the train pokes about 15px past the current station (whose edge is 16.5 units from its center) and turns back
    const scale = svg.getScreenCTM()?.a || 1;
    const beyond = X(n - 1) + (rtl ? -1 : 1) * (16.5 + 15 / scale - 22);
    if (!hasGsap || reduced) { $("#mTrain").setAttribute("x", X(n - 1) - 22); return; }
    trainTween?.kill();
    gsap.fromTo($$(".m-line", svg), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: first ? 2 : 0.8, delay: first ? 0.4 : 0, ease: "power2.inOut", stagger: 0.15 });
    gsap.from($$(".m-stop", svg), { scale: 0, autoAlpha: 0, transformOrigin: "center", duration: 0.5, delay: first ? 1 : 0.2, stagger: 0.09, ease: "back.out(2)" });
    trainTween = gsap.fromTo($("#mTrain"), { attr: { x: X(0) - 22 } }, { attr: { x: beyond - 22 }, duration: 9, ease: "sine.inOut", repeat: -1, yoyo: true, delay: first ? 2 : 0 });
  }

  let future = null;
  function layoutFuture() {
    const svg = $("#heroMap"), path = $("#mFuture"), wrap = $(".map-wrap");
    const m = svg.getScreenCTM();
    if (!path || !future || !m) return;
    // on a phone the map scrolls sideways, so its end is the drawing's own edge plus the padding
    const scrolls = svg.getBoundingClientRect().width > wrap.clientWidth;
    const box = (scrolls ? svg : wrap).getBoundingClientRect();
    const pad = scrolls ? parseFloat(getComputedStyle(wrap).paddingLeft) : 0;
    const edge = future.rtl ? box.left - pad : box.right + pad;
    path.setAttribute("d", `M ${future.x} ${future.y} H ${(edge - m.e) / m.a}`);
  }

  /* ---------------- route (work / learning map) ---------------- */
  function renderRoute() {
    $("#aboutText").innerHTML = rich(t(C.profile.about));
    const groups = [];
    C.route.forEach((c, i) => {
      let g = groups.find((x) => x.year === c.year);
      if (!g) groups.push((g = { year: c.year, work: [], learn: [] }));
      g[c.side === "learn" ? "learn" : "work"].push({ c, i });
    });
    const card = ({ c, i }) => {
      const body = (c.body[lang] || []).map((b) => `<dt>${rich(b.k)}</dt><dd>${rich(b.v)}</dd>`).join("");
      const org = c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${rich(t(c.org))}</a>` : rich(t(c.org));
      return `<article class="stop${body ? " has-body" : ""}" style="--c:${LINE[c.line]}" data-i="${i}" data-side="${c.side}" data-label="${esc(ui(c.side === "learn" ? "route.learn" : "route.work"))}">
        <div class="stop-meta"><bdi class="hash">${stopHash(c)}</bdi><bdi class="scope">${esc(c.kind)}(${esc(c.scope)})</bdi>${c.head ? '<bdi class="head">HEAD</bdi>' : ""}${c.tag ? `<bdi class="grade">${esc(c.tag)}</bdi>` : ""}</div>
        <h3>${rich(t(c.title))}</h3>
        <p class="stop-org">${org} · ${rich(t(c.date))}</p>
        <p class="stop-msg">${rich(t(c.msg))}</p>
        ${body ? `<dl>${body}</dl>` : ""}
        ${c.tags.length ? `<p class="stop-tags chips">${c.tags.map((x) => `<bdi>${esc(x)}</bdi>`).join("")}</p>` : ""}
        ${body ? `<button class="more-btn" aria-expanded="false">${esc(ui("route.more"))}</button>` : ""}
      </article>`;
    };
    $("#tlRows").innerHTML = groups.map((g) => {
      const label = g.year === "now" ? ui("route.now") : g.year;
      return `<div class="yr" data-year="${g.year}">
        <div class="yr-col" data-side="work">${g.work.map(card).join("")}</div>
        <div class="yr-axis"><span class="yr-tag${g.year === "now" ? " now" : ""}">${esc(label)}</span></div>
        <div class="yr-col" data-side="learn">${g.learn.map(card).join("")}</div>
      </div>`;
    }).join("") + `<div class="yr root"><div class="root-stop"><span class="root-id" dir="ltr">0000000 · ${esc(ui("route.start"))}</span><div class="root-more"><div><b dir="ltr">${esc(ui("route.initTitle"))}</b><code dir="ltr">${esc(ui("route.initCode"))}</code><p>${rich(ui("route.initMsg"))}</p></div></div></div></div>`;
    $$(".more-btn").forEach((b) => b.addEventListener("click", () => {
      const s = b.closest(".stop");
      const open = s.classList.toggle("open");
      b.setAttribute("aria-expanded", open);
      b.textContent = ui(open ? "route.less" : "route.more");
      requestAnimationFrame(layoutRoute);
    }));
    applyRouteFilter();
  }
  let routeFilter = "all";
  function applyRouteFilter() {
    $("#timeline").dataset.filter = routeFilter;
    $$("#routeFilter button").forEach((b) => b.classList.toggle("on", b.dataset.f === routeFilter));
    $$(".stop").forEach((s) => s.classList.toggle("faded", routeFilter !== "all" && s.dataset.side !== routeFilter));
    $$(".tl-head").forEach((h) => h.classList.toggle("faded", routeFilter !== "all" && h.dataset.side !== routeFilter));
    // phone: a year with nothing left in the chosen filter disappears with its tag
    $$(".yr[data-year]").forEach((y) => y.classList.toggle("empty", routeFilter !== "all" && !y.querySelector(`.yr-col[data-side="${routeFilter}"] .stop`)));
    requestAnimationFrame(layoutRoute);
  }

  const route = { built: false, ys: [], nodes: [], spineX: 0, y0: 0, y1: 0 };
  function layoutRoute() {
    const tl = $("#timeline"), svg = $("#tlSvg");
    const axis = $(".yr-axis");
    if (!axis) return;
    const tr = tl.getBoundingClientRect();
    const W = tl.clientWidth, H = tl.offsetHeight;
    const ar = axis.getBoundingClientRect();
    const sx = ar.left - tr.left + ar.width / 2;
    const y0 = $("#tlRows").offsetTop;
    const rootEl = $(".root-stop");
    const y1 = rootEl.parentElement.getBoundingClientRect().top - tr.top + 12;
    const stops = $$(".stop").filter((s) => s.offsetParent !== null);
    const items = stops.map((s) => {
      const r = s.getBoundingClientRect();
      const y = r.top - tr.top + 28;
      const left = r.left - tr.left, right = r.right - tr.left;
      const edge = Math.abs(left - sx) < Math.abs(right - sx) ? left : right;
      const c = C.route[+s.dataset.i];
      return { y, edge, color: LINE[c.line], faded: s.classList.contains("faded") };
    });
    const conn = (colored) => items.map((it) =>
      `<path class="cn-line" d="M ${sx} ${it.y} H ${it.edge}" style="stroke:${colored && !it.faded ? it.color : "rgba(20,18,15,.13)"}"/>`).join("");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = `<defs><clipPath id="tlClip"><rect id="tlClipRect" x="-20" y="0" width="${W + 40}" height="0"/></clipPath></defs>
      <path class="sp-line sp-dim" d="M ${sx} ${y0} V ${y1}"/>${conn(false)}
      <g clip-path="url(#tlClip)"><path class="sp-line" d="M ${sx} ${y0} V ${y1}" style="stroke:var(--l-main)"/>${conn(true)}</g>
      ${items.map((it, k) => `<circle class="st" data-k="${k}" cx="${sx}" cy="${it.y}" r="8"/>`).join("")}
      <g id="tlTrain" transform="translate(${sx} ${y0})"><rect class="body" x="-11" y="-24" width="22" height="48" rx="11"/><rect class="win" x="-5.5" y="-15" width="11" height="9" rx="2"/><rect class="win" x="-5.5" y="3" width="11" height="9" rx="2"/></g>`;
    Object.assign(route, { built: true, ys: items.map((i) => i.y), nodes: $$(".st", svg), spineX: sx, y0, y1 });
    onScroll();
  }

  /* ---------------- projects ---------------- */
  const isLocalVideo = (u) => /\.(mp4|webm|mov)(\?|$)/i.test(u) && !/^https?:\/\//i.test(u);
  /* project cards: a soft light in the card's line color follows the pointer or finger, plus a slight tilt on desktop */
  function bindCardLight() {
    const tilt = matchMedia("(hover: hover)").matches && !reduced;
    $$("#featured .proj").forEach((card) => {
      const move = (e) => {
        if (card.classList.contains("dragging")) return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--px", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--py", (py * 100).toFixed(1) + "%");
        card.classList.add("lit");
        if (tilt && e.pointerType === "mouse") card.style.transform = `perspective(900px) rotateX(${((0.5 - py) * 6).toFixed(2)}deg) rotateY(${((px - 0.5) * 8).toFixed(2)}deg)`;
      };
      const off = () => { card.classList.remove("lit"); card.style.transform = ""; };
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerdown", move);
      card.addEventListener("pointerleave", off);
      card.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") setTimeout(off, 450); });
      card.addEventListener("pointercancel", off);
    });
  }
  /* visitors can swap cards; the choice is kept in their browser until content.js changes the list */
  const ORDER_KEY = "sf-order";
  const baseIds = () => C.projects.featured.map((p) => p.id);
  function orderedProjects() {
    const F = C.projects.featured;
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(ORDER_KEY)); } catch {}
    if (!saved || saved.base !== baseIds().join()) return F;
    return saved.ids.map((id) => F.find((p) => p.id === id)).filter(Boolean);
  }
  function swapCards(a, b) {
    const cards = $$("#featured .proj");
    const before = new Map(cards.map((c) => [c, c.getBoundingClientRect()]));
    const mark = document.createComment("");
    a.replaceWith(mark); b.replaceWith(a); mark.replaceWith(b);
    localStorage.setItem(ORDER_KEY, JSON.stringify({ base: baseIds().join(), ids: $$("#featured .proj").map((c) => c.dataset.id) }));
    if (reduced) return;
    $$("#featured .proj").forEach((c) => {
      const from = before.get(c), to = c.getBoundingClientRect();
      const dx = from.left - to.left, dy = from.top - to.top;
      if (dx || dy) c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" });
    });
  }
  /* mouse: grab the card anywhere. touch: grab the colored bar, so swiping the card still scrolls */
  function bindCardDrag() {
    const feat = $("#featured");
    $$(".proj", feat).forEach((card) => {
      card.addEventListener("dragstart", (e) => e.preventDefault());
      const grip = $(".grip", card);
      grip.addEventListener("keydown", (e) => {
        const step = { ArrowUp: -1, ArrowDown: 1, ArrowRight: lang === "he" ? -1 : 1, ArrowLeft: lang === "he" ? 1 : -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const all = $$(".proj", feat), other = all[all.indexOf(card) + step];
        if (other) { swapCards(card, other); grip.focus(); }
      });
      card.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 || e.target.closest("a, button:not(.grip)")) return;
        if (e.pointerType !== "mouse" && !e.target.closest(".p-bar")) return;
        const sx = e.clientX, sy = e.clientY, sl = feat.scrollLeft, st = scrollY;
        let px = sx, py = sy, on = false, target = null, raf = 0;
        const place = () => {
          card.style.transform = `translate(${px - sx + feat.scrollLeft - sl}px, ${py - sy + scrollY - st}px) rotate(1.5deg)`;
          // a forgiving margin, so letting go in the gap between two cards still counts
          const hit = $$(".proj", feat).find((c) => {
            if (c === card) return false;
            const r = c.getBoundingClientRect();
            return px > r.left - 14 && px < r.right + 14 && py > r.top - 14 && py < r.bottom + 14;
          }) || null;
          if (hit !== target) { target?.classList.remove("drop"); hit?.classList.add("drop"); target = hit; }
        };
        const edges = () => {
          if (py < 90) scrollBy({ top: -9, behavior: "instant" });
          else if (py > innerHeight - 90) scrollBy({ top: 9, behavior: "instant" });
          if (feat.scrollWidth > feat.clientWidth) {
            const r = feat.getBoundingClientRect();
            if (px < r.left + 44) feat.scrollLeft -= 8; else if (px > r.right - 44) feat.scrollLeft += 8;
          }
          place();
          raf = requestAnimationFrame(edges);
        };
        const move = (ev) => {
          if (ev.pointerId !== e.pointerId) return;
          px = ev.clientX; py = ev.clientY;
          if (!on) {
            if (Math.hypot(px - sx, py - sy) < 8) return;
            on = true;
            card.classList.remove("lit"); card.classList.add("dragging"); feat.classList.add("sorting");
            getSelection()?.removeAllRanges();
            raf = requestAnimationFrame(edges);
          }
          ev.preventDefault();
          place();
        };
        const up = (ev) => {
          if (ev.pointerId !== e.pointerId) return;
          removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
          if (!on) return;
          cancelAnimationFrame(raf);
          const drop = ev.type === "pointerup" ? target : null;
          target?.classList.remove("drop");
          if (drop) swapCards(card, drop);
          card.style.transform = "";
          card.classList.remove("dragging"); feat.classList.remove("sorting");
        };
        addEventListener("pointermove", move, { passive: false }); addEventListener("pointerup", up); addEventListener("pointercancel", up);
      });
    });
  }
  /* cards with several screenshots crossfade between them */
  let slideTimer = 0;
  function startSlides() {
    clearInterval(slideTimer);
    const sets = $$("#featured .p-media.slides");
    if (!sets.length || reduced) return;
    slideTimer = setInterval(() => sets.forEach((set) => {
      const imgs = $$("img", set), i = imgs.findIndex((x) => x.classList.contains("on"));
      imgs[i].classList.remove("on");
      imgs[(i + 1) % imgs.length].classList.add("on");
    }), 3500);
  }
  function renderProjects() {
    const F = orderedProjects();
    $("#featured").innerHTML = F.map((p, i) => {
      const color = LINE[p.line] || LINE.main;
      let media;
      if (p.video && isLocalVideo(p.video)) media = `<video src="${esc(p.video)}" ${p.image ? `poster="${esc(p.image)}"` : ""} muted loop playsinline preload="metadata"></video>`;
      else if (p.images) media = p.images.map((src, n) => `<img src="${esc(src)}" alt="${n ? "" : esc(t(p.name))}"${n ? "" : ' class="on"'} loading="lazy"/>`).join("");
      else if (p.image) media = `<img src="${esc(p.image)}" alt="${esc(t(p.name))}" loading="lazy"/>`;
      else media = `<div class="code-art" dir="ltr"><pre>$ git checkout feature/${esc(p.id)}
${p.stack.slice(0, 4).map((x) => `  ✓ ${esc(x)}`).join("\n")}
$ git merge --no-ff ✨</pre></div>`;
      const play = p.video ? `<button class="p-play" data-video="${esc(p.video)}">${esc(ui("projects.video"))}</button>` : "";
      const links = [
        p.demo ? `<a class="btn-s primary" href="${esc(p.demo)}" target="_blank" rel="noopener">${esc(ui("projects.demo"))} ↗</a>` : "",
        p.code ? `<a class="btn-s" href="${esc(p.code)}" target="_blank" rel="noopener">${esc(ui("projects.code"))}</a>` : ""
      ].join("");
      return `<article class="proj${p.big ? " big" : ""}${p.size === "mid" ? " mid" : ""}" style="--c:${color}" data-i="${i}" data-id="${esc(p.id)}">
        <div class="p-bar" dir="ltr"><span class="dot"></span><span>feature/${esc(p.id)}</span><button class="grip" aria-label="${esc(ui("projects.drag"))}" title="${esc(ui("projects.drag"))}"></button></div>
        <div class="p-media${p.images ? " slides" : ""}">${media}${play}</div>
        <div class="p-body">
          <div class="p-top"><h3>${rich(t(p.name))}</h3>${p.stars ? `<span class="p-stars">★ ${p.stars}</span>` : ""}</div>
          <span class="p-role">${rich(t(p.role))}</span>
          <p class="p-desc">${rich(t(p.desc))}</p>
          <p class="p-stack chips">${p.stack.map((s) => `<bdi>${esc(s)}</bdi>`).join("")}</p>
          ${p.note ? `<span class="p-note">${rich(t(p.note))}</span>` : ""}
          <div class="p-links">${links}</div>
        </div>
      </article>`;
    }).join("");
    $$("#featured .p-media img").forEach((img) => {
      const fit = () => { if (img.naturalWidth / img.naturalHeight > 2.3) img.parentElement.classList.add("contain"); };
      img.complete ? fit() : img.addEventListener("load", fit);
    });
    $$("#featured [data-video]").forEach((b) => b.addEventListener("click", () => openVideo(b.dataset.video)));
    $$("#featured a").forEach((a) => a.addEventListener("click", () => unlock("curious")));
    const vio = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting && !reduced) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: 0.4 });
    $$("#featured video").forEach((v) => vio.observe(v));
    bindCardLight();
    bindCardDrag();
    startSlides();
    $("#featDots").innerHTML = F.map((_, i) => `<i${i ? "" : ' class="on"'}></i>`).join("");

    $("#moreList").innerHTML = C.projects.more.map((m) => `<li>
      <span class="m-name">${esc(m.name)}</span>
      <span class="m-desc">${rich(t(m.desc))}<small class="chips">${m.stack.map((s) => `<bdi>${esc(s)}</bdi>`).join("")}</small></span>
      <span class="m-links">${m.demo ? `<a class="btn-s primary" href="${esc(m.demo)}" target="_blank" rel="noopener">${esc(ui("projects.demo"))}</a>` : ""}${m.video ? `<button class="btn-s primary" type="button" data-video="${esc(m.video)}">${esc(ui("projects.video"))}</button>` : ""}${m.code ? `<a class="btn-s" href="${esc(m.code)}" target="_blank" rel="noopener">${esc(ui("projects.code"))}</a>` : ""}</span>
    </li>`).join("");
    $$("#moreList a").forEach((a) => a.addEventListener("click", () => unlock("curious")));
    $$("#moreList [data-video]").forEach((b) => b.addEventListener("click", () => openVideo(b.dataset.video)));
    $("#allRepos").href = C.links.github + "?tab=repositories";
  }

  function videoEmbed(url) {
    const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
    if (yt) return `<iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    const gd = url.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
    if (gd) return `<iframe src="https://drive.google.com/file/d/${gd[1]}/preview" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
    const vm = url.match(/vimeo\.com\/(\d+)/);
    if (vm) return `<iframe src="https://player.vimeo.com/video/${vm[1]}?autoplay=1" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
    return `<video src="${esc(url)}" controls autoplay playsinline></video>`;
  }
  function openVideo(url) {
    $("#lbMedia").innerHTML = videoEmbed(url);
    $("#lightbox").hidden = false;
    unlock("curious");
  }
  function closeVideo() { $("#lightbox").hidden = true; $("#lbMedia").innerHTML = ""; }

  /* ---------------- toolbox: package.json + physics field ---------------- */
  let toolFilter = "all";
  function renderToolbox() {
    const P = (s) => `<span class="p">${s}</span>`, K = (s) => `<span class="k">"${esc(s)}"</span>`, S = (s) => `<span class="s">"${esc(s)}"</span>`;
    $("#pkg").innerHTML =
`${P("{")}
  ${K("name")}${P(":")} ${S("shulamit-friedman")}${P(",")}
  ${K("scripts")}${P(": {")}
    ${K("dev")}${P(":")} ${S("curiosity --watch")}${P(",")}
    ${K("build")}${P(":")} ${S("ship --to production")}${P(",")}
    ${K("test")}${P(":")} ${S("tdd --always")}
  ${P("}")}
${P("}")}`;
    $("#groupTabs").innerHTML = `<button data-g="all">${esc(ui("toolbox.all"))}</button>` +
      C.skills.map((g) => `<button data-g="${g.key}">${esc(ui("toolbox.groups." + g.key))}</button>`).join("");
    $$("#groupTabs button").forEach((b) => b.addEventListener("click", () => setToolFilter(toolFilter === b.dataset.g ? "all" : b.dataset.g)));
    buildField();
    setToolFilter(toolFilter);
  }
  function setToolFilter(g) {
    toolFilter = g;
    $$("#groupTabs button").forEach((b) => b.classList.toggle("on", b.dataset.g === g));
    field.nodes.forEach((n) => n.el.classList.toggle("dim", g !== "all" && n.group !== g));
  }

  const field = { nodes: [], ptr: null, hot: null, stickyUntil: 0, running: false, W: 0, H: 0, static: false };
  function buildField() {
    const el = $("#field");
    el.innerHTML = "";
    field.nodes = [];
    C.skills.forEach((g) => g.items.forEach((name) => {
      const d = document.createElement("span");
      d.className = "tag"; d.setAttribute("role", "listitem");
      d.style.setProperty("--c", LINE[g.color]);
      d.dataset.g = g.key; d.textContent = name;
      el.appendChild(d);
      field.nodes.push({ el: d, group: g.key, x: 0, y: 0, vx: 0, vy: 0, s: 0.3, hx: 0, hy: 0, w: 0, h: 0, ph: Math.random() * 6.28 });
    }));
    field.static = reduced;
    el.classList.toggle("static", field.static);
    if (field.static) return;
    field.nodes.forEach((n) => { n.w = n.el.offsetWidth; n.h = n.el.offsetHeight; });
    layoutHomes(true);
  }
  function layoutHomes(scatter) {
    const el = $("#field");
    const W = el.clientWidth;
    const pad = 22, gapX = isMobile() ? 12 : 18, rowH = isMobile() ? 50 : 56;
    const rows = []; let row = [], rw = 0;
    field.nodes.forEach((n) => {
      if (row.length && rw + n.w > W - pad * 2) { rows.push({ row, rw: rw - gapX }); row = []; rw = 0; }
      row.push(n); rw += n.w + gapX;
    });
    if (row.length) rows.push({ row, rw: rw - gapX });
    const H = Math.max(340, rows.length * rowH + pad * 2 + 10);
    el.style.height = H + "px";
    const rtl = document.documentElement.dir === "rtl";
    rows.forEach(({ row, rw }, r) => {
      let x = (W - rw) / 2;
      row.forEach((n) => {
        const cx = x + n.w / 2;
        n.hx = rtl ? W - cx : cx;
        n.hy = pad + 5 + r * rowH + rowH / 2;
        if (scatter) { n.x = n.hx + (Math.random() - 0.5) * 40; n.y = n.hy + 30 + Math.random() * 30; n.s = 0.2; }
        x += n.w + gapX;
      });
    });
    field.W = W; field.H = H;
  }
  function nodeAt(px, py) {
    let best = null;
    for (const n of field.nodes) {
      if (Math.abs(px - n.x) < (n.w * n.s) / 2 && Math.abs(py - n.y) < (n.h * n.s) / 2 && (!best || n.s > best.s)) best = n;
    }
    return best;
  }
  function fieldStep(now) {
    if (!field.running) return;
    const N = field.nodes, { W, H } = field;
    if (field.hot && field.stickyUntil && now > field.stickyUntil) { field.hot = null; field.stickyUntil = 0; }
    for (const n of N) {
      let target = 1 + 0.07 * Math.sin(now * 0.0017 + n.ph);
      if (toolFilter !== "all" && n.group !== toolFilter) target *= 0.85;
      if (n === field.hot) target = 1.9;
      else if (field.ptr) {
        const d = Math.hypot(field.ptr.x - n.x, field.ptr.y - n.y);
        target *= 1 + 0.32 * Math.max(0, 1 - d / 160);
      }
      n.s += (target - n.s) * 0.14;
      n.vx += (n.hx - n.x) * 0.014; n.vy += (n.hy - n.y) * 0.014;
      n.vx *= 0.84; n.vy *= 0.84;
      n.x += n.vx; n.y += n.vy;
    }
    for (let it = 0; it < 2; it++) {
      for (let i = 0; i < N.length; i++) {
        const a = N[i];
        const aw = (a.w * a.s) / 2 + 5, ah = (a.h * a.s) / 2 + 5;
        for (let j = i + 1; j < N.length; j++) {
          const b = N[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const ox = aw + (b.w * b.s) / 2 + 5 - Math.abs(dx);
          if (ox <= 0) continue;
          const oy = ah + (b.h * b.s) / 2 + 5 - Math.abs(dy);
          if (oy <= 0) continue;
          const ma = a === field.hot ? 0.04 : 1, mb = b === field.hot ? 0.04 : 1, tot = ma + mb;
          if (ox < oy) { const s = dx < 0 ? -1 : 1; a.x -= (s * ox * ma) / tot; b.x += (s * ox * mb) / tot; }
          else { const s = dy < 0 ? -1 : 1; a.y -= (s * oy * ma) / tot; b.y += (s * oy * mb) / tot; }
        }
      }
    }
    for (const n of N) {
      const hw = (n.w * n.s) / 2 + 3, hh = (n.h * n.s) / 2 + 3;
      n.x = clamp(n.x, hw, W - hw); n.y = clamp(n.y, hh, H - hh);
      n.el.style.transform = `translate(${(n.x - n.w / 2).toFixed(1)}px, ${(n.y - n.h / 2).toFixed(1)}px) scale(${n.s.toFixed(3)})`;
      n.el.style.zIndex = n === field.hot ? 50 : Math.round(n.s * 10);
      n.el.classList.toggle("hot", n === field.hot);
    }
    requestAnimationFrame(fieldStep);
  }
  function startField() { if (field.static || field.running) return; field.running = true; requestAnimationFrame(fieldStep); }
  function stopField() { field.running = false; }
  function bindField() {
    const el = $("#field");
    const pos = (e) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    el.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      field.ptr = pos(e);
      field.hot = nodeAt(field.ptr.x, field.ptr.y);
    });
    el.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { field.ptr = null; field.hot = null; } });
    el.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse") return;
      const p = pos(e);
      field.hot = nodeAt(p.x, p.y);
      field.stickyUntil = field.hot ? performance.now() + 2200 : 0;
    });
    new IntersectionObserver(([e]) => { e.isIntersecting ? startField() : stopField(); }, { rootMargin: "100px" }).observe(el);
  }

  /* ---------------- merge conflict + contact ---------------- */
  function renderConflict(resolved = false) {
    const L = (n, html, cls = "") => `<span class="${cls}"><span class="ln">${n}</span>${html}</span>`;
    const stack = ["React", "Python", "Node", ".NET", "AI"].map((x) => `<span class="st">"${x}"</span>`).join(", ");
    const incoming = [
      `<span class="kw">const</span> nextHire = <span class="kw">new</span> Developer({`,
      `  name: <span class="st">"${esc(C.profile.name.en)}"</span>,`,
      `  stack: [${stack}],`,
      `  ships: <span class="kw">true</span>,`,
      `});`
    ];
    const rows = !resolved ? [
      L(1, `<span class="cm">// team.js</span>`),
      L(2, `<span class="mk">&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD (your-team)</span>`, "cur"),
      L(3, `<span class="kw">const</span> nextHire = <span class="un">undefined</span>; <span class="cm">// TODO: find someone great</span>`, "cur"),
      L(4, `<span class="mk">=======</span>`),
      ...incoming.map((h, i) => L(5 + i, h, "inc")),
      L(10, `<span class="mk">&gt;&gt;&gt;&gt;&gt;&gt;&gt; shulamit/main</span>`, "inc"),
      L(11, `<span class="kw">export default</span> team.add(nextHire);`)
    ] : [L(1, `<span class="cm">// team.js — resolved</span>`), ...incoming.map((h, i) => L(2 + i, h)), L(7, `<span class="kw">export default</span> team.add(nextHire);`)];
    $("#conflictCode").innerHTML = rows.join("");
  }

  const ICON = {
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6 8.5 7 8.5-7"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M10.5 18.5h3"/></svg>',
    branch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="6" cy="5" r="2.2"/><circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="8" r="2.2"/><path d="M6 7.2v9.6M18 10.2c0 4-6 3-11 6.5"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m8 5-5 7 5 7M16 5l5 7-5 7M13.5 4l-3 16"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19.5 5.3 16A8 8 0 1 1 8 18.7z"/><path d="M9 10h6M9 13h4"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16c.6-1.6 1.8-2.4 3.2-2.4s2.6.8 3.2 2.4M14.5 10h4M14.5 13.5h3"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>'
  };
  function renderContact() {
    const L = C.links;
    const cards = [
      { ic: "mail", k: "email", v: L.email, href: `mailto:${L.email}`, copy: L.email, c: "#6fe3a1", ltr: true },
      { ic: "phone", k: "phone", v: L.phone, href: `tel:${L.phoneIntl || L.phone}`, copy: L.phone, c: "#9ec5ff", ltr: true },
      // { ic: "chat", k: "whatsapp", v: ui("merge.whatsapp"), href: `https://wa.me/${(L.phoneIntl || "").replace(/\D/g, "")}`, c: "#6fe3a1" },
      { ic: "branch", k: "github", v: "@" + L.githubHandle, href: L.github, c: "#c3a6ff", ltr: true },
      L.leetcode && { ic: "code", k: "leetcode", v: "@" + L.leetcode.replace(/\/+$/, "").split("/").pop(), href: L.leetcode, c: "#ffd27a", ltr: true },
      t(L.cv) && { ic: "doc", k: "cv", v: "PDF", href: t(L.cv), c: "#ff9e8a", ltr: true },
      { ic: "card", k: "vcard", v: ui("merge.saveContact"), action: "vcard", c: "#f3efe6" }
    ].filter(Boolean);
    $("#contactCards").innerHTML = cards.map((c) => {
      const inner = `${ICON[c.ic]}<b>${c.k}</b><span class="val${c.ltr ? " ltr" : ""}">${esc(c.v)}</span>${c.copy ? `<span class="copy" role="button" tabindex="0" data-copy="${esc(c.copy)}">${esc(ui("copy"))}</span>` : ""}`;
      return c.action
        ? `<button class="cc" data-action="${c.action}" style="--c:${c.c}">${inner}</button>`
        : `<a class="cc" href="${esc(c.href)}" ${/^https?:/.test(c.href) ? 'target="_blank" rel="noopener"' : ""} style="--c:${c.c}">${inner}</a>`;
    }).join("");
    $$("#contactCards .copy").forEach((b) => b.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      navigator.clipboard?.writeText(b.dataset.copy);
      b.textContent = ui("copied");
      setTimeout(() => (b.textContent = ui("copy")), 1400);
    }));
    $('#contactCards [data-action="vcard"]')?.addEventListener("click", downloadVCard);
  }
  function downloadVCard() {
    const L = C.links, he = lang === "he";
    const [first, ...rest] = t(C.profile.name).split(" ");
    const vcf = ["BEGIN:VCARD", "VERSION:3.0", `N:${rest.join(" ")};${first};;;`, `FN:${t(C.profile.name)}`,
      `TITLE:${he ? "מפתחת Full Stack ו-AI" : "Full Stack & AI Developer"}`, `TEL;TYPE=CELL:${L.phoneIntl || L.phone}`, `EMAIL;TYPE=INTERNET:${L.email}`,
      `URL:${location.origin + location.pathname}?lang=${lang}`, "END:VCARD"].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([vcf], { type: "text/vcard;charset=utf-8" }));
    a.download = "Shulamit-Friedman.vcf";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  let merged = false;
  function resolveMerge(scroll = true) {
    if (merged) return;
    merged = true;
    $(".conflict-actions .nudge")?.classList.remove("nudge");
    renderConflict(true);
    $("#conflictMsg").textContent = "";
    $(".conflict-actions").hidden = true;
    $(".merging").textContent = "MERGED";
    $("#contact").hidden = false;
    lottieInto($("#mergeAnim"), "merge");
    unlock("merge");
    const r = $("#conflict").getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top + r.height / 2);
    // a self-cleaning animation: the cards are visible by default, so they can never get stuck hidden
    if (!reduced) $$(".cc").forEach((c, i) => c.animate([{ opacity: 0, translate: "0 30px" }, { opacity: 1, translate: "0 0" }], { duration: 550, delay: 250 + i * 70, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }));
    if (scroll) setTimeout(() => ($("#mergeAnim").offsetHeight ? $("#mergeAnim") : $("#contact")).scrollIntoView({ behavior: "smooth", block: "start" }), 300);
  }
  /* lingering at the end, or pushing past it, circles the button that reveals the contact details */
  function bindNudge() {
    const btn = $('.conflict-actions [data-act="incoming"]');
    const atEnd = () => scrollY + innerHeight >= document.documentElement.scrollHeight - 8;
    let dwell = 0, pushes = 0, lastPush = 0, touchY = null;
    const show = () => {
      if (merged || btn.classList.contains("nudge")) return;
      btn.classList.add("nudge");
      const r = btn.getBoundingClientRect();
      if (r.top < 80 || r.bottom > innerHeight - 80) btn.scrollIntoView({ behavior: "smooth", block: "center" });
    };
    const push = () => {
      const now = performance.now();
      if (merged || !atEnd() || now - lastPush < 350) return; // one trackpad swipe counts once
      pushes = now - lastPush > 4000 ? 1 : pushes + 1;
      lastPush = now;
      if (pushes >= 3) show();
    };
    addEventListener("wheel", (e) => { if (e.deltaY > 0) push(); }, { passive: true });
    addEventListener("keydown", (e) => { if (["ArrowDown", "PageDown", "End", " "].includes(e.key)) push(); });
    addEventListener("touchstart", (e) => { touchY = e.touches[0].clientY; }, { passive: true });
    addEventListener("touchend", (e) => { if (touchY !== null && touchY - e.changedTouches[0].clientY > 40) push(); touchY = null; }, { passive: true });
    new IntersectionObserver(([e]) => {
      clearTimeout(dwell);
      if (e.isIntersecting) dwell = setTimeout(show, 9000);
    }, { rootMargin: "0px 0px -25% 0px" }).observe($("#conflict"));
  }
  function bindConflict() {
    $$(".conflict-actions button").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.act === "incoming") return resolveMerge();
      const box = $("#conflict");
      box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
      $("#conflictMsg").textContent = ui(b.dataset.act === "current" ? "merge.currentNope" : "merge.bothNope");
    }));
  }

  /* ---------------- tickets (achievements) ---------------- */
  const ACH = [
    { id: "clone", ic: "📦", he: ["git clone", "נכנסתם לריפו"], en: ["git clone", "You cloned the repo"] },
    { id: "history", ic: "📜", he: ["היסטוריונים", "גללתם עד ה-Initial commit"], en: ["Historian", "Scrolled down to the initial commit"] },
    { id: "polyglot", ic: "🌐", he: ["פוליגלוט", "החלפתם שפה"], en: ["Polyglot", "Switched language"] },
    { id: "curious", ic: "🔍", he: ["סקרנים", "פתחתם דמו, וידאו או קוד"], en: ["Curious", "Opened a demo, video or source code"] },
    { id: "hacker", ic: "⌨️", he: ["האקרים", "פתחתם את הטרמינל"], en: ["Hacker", "Opened the terminal"] },
    { id: "sudo", ic: "🧙", he: ["sudo", "הרצתם פקודת סופר-יוזר"], en: ["sudo", "Ran a superuser command"] },
    { id: "merge", ic: "🔀", he: ["Merged!", "פתרתם את הקונפליקט"], en: ["Merged!", "Resolved the merge conflict"] },
    { id: "share", ic: "📣", he: ["שגרירים", "שיתפתם את האתר"], en: ["Ambassador", "Shared the site"] },
    { id: "konami", ic: "🎮",
      he: ["קוד סודי", isTouch ? "הקישו 5 פעמים מהר על השם בראש העמוד" : "הקלידו במקלדת: \u2066↑ ↑ ↓ ↓ ← → ← → B A\u2069"],
      en: ["Secret code", isTouch ? "Tap the name at the top 5 times, fast" : "Type on your keyboard: ↑ ↑ ↓ ↓ ← → ← → B A"] }
  ];
  const got = new Set(JSON.parse(localStorage.getItem("sf-achv") || "[]"));
  function renderAchv() {
    $("#achvCount").textContent = `${got.size}/${ACH.length}`;
    $("#achvList").innerHTML = ACH.map((a) => `<li class="${got.has(a.id) ? "got" : ""}"><span class="ic">${a.ic}</span><div><b dir="auto">${esc(a[lang][0])}</b><span class="d" dir="auto">${esc(a[lang][1])}</span></div></li>`).join("");
  }
  function unlock(id) {
    if (got.has(id)) return;
    const a = ACH.find((x) => x.id === id);
    if (!a) return;
    got.add(id);
    localStorage.setItem("sf-achv", JSON.stringify([...got]));
    renderAchv();
    toast(a.ic, ui("unlocked"), a[lang][0], a[lang][1]);
    if (got.size === ACH.length) setTimeout(() => {
      toast("👑", "100%", lang === "he" ? "השלמתם הכל!" : "Completionist!", lang === "he" ? "עכשיו נשאר רק לשלוח מייל" : "Now all that's left is to send an email");
      confetti(innerWidth / 2, innerHeight / 3, 200);
    }, 1400);
  }
  function toast(ic, small, title, sub) {
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `<span class="ic">${ic}</span><div><small>${esc(small)}</small><b dir="auto">${esc(title)}</b><span class="d" dir="auto">${esc(sub)}</span></div><span class="stamp" aria-hidden="true"></span>`;
    $("#toasts").appendChild(el);
    lottieInto($(".stamp", el), "stamp");
    if (hasGsap && !reduced) gsap.from(el, isMobile() ? { y: -30, autoAlpha: 0, duration: 0.45, ease: "power3.out" } : { x: lang === "he" ? -60 : 60, autoAlpha: 0, duration: 0.5, ease: "back.out(1.7)" });
    setTimeout(() => {
      if (hasGsap) gsap.to(el, { autoAlpha: 0, y: 20, duration: 0.35, onComplete: () => el.remove() });
      else el.remove();
    }, 3800);
  }

  /* ---------------- fx: confetti + matrix ---------------- */
  const fx = $("#fx"), ctx = fx.getContext("2d");
  let parts = [], fxRunning = false, matrixUntil = 0, drops = [];
  function sizeFx() { fx.width = innerWidth * devicePixelRatio; fx.height = innerHeight * devicePixelRatio; ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); }
  function confetti(x, y, n = 120) {
    if (reduced) return;
    const cols = Object.values(HEX).slice(0, 6);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 8;
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 5, r: 3 + Math.random() * 4, c: cols[i % cols.length], life: 1, ring: Math.random() < 0.45 });
    }
    loopFx();
  }
  function matrix(ms = 4500) {
    if (reduced) return;
    matrixUntil = performance.now() + ms;
    drops = Array.from({ length: Math.ceil(innerWidth / 18) }, () => Math.random() * -40);
    loopFx();
  }
  function loopFx() {
    if (fxRunning) return;
    fxRunning = true;
    const frame = (now) => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      if (now < matrixUntil) {
        ctx.font = "14px IBM Plex Mono, monospace";
        drops.forEach((d, i) => {
          for (let k = 0; k < 14; k++) {
            ctx.fillStyle = `rgba(18,147,90,${(1 - k / 14) * 0.9})`;
            ctx.fillText("0123456789abcdef"[(i * 7 + k * 3 + (d | 0)) % 16], i * 18, (d - k) * 18);
          }
          drops[i] = d > innerHeight / 18 + 14 ? 0 : d + 0.5;
        });
      }
      parts = parts.filter((p) => p.life > 0);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.22; p.vx *= 0.99; p.life -= 0.009;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        if (p.ring) { ctx.strokeStyle = p.c; ctx.lineWidth = 2.5; ctx.stroke(); } else { ctx.fillStyle = p.c; ctx.fill(); }
      }
      ctx.globalAlpha = 1;
      if (parts.length || now < matrixUntil) requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, innerWidth, innerHeight); fxRunning = false; }
    };
    requestAnimationFrame(frame);
  }

  /* ---------------- terminal ---------------- */
  const KOMMITS = [
    "feat(team): add Shulamit — closes #hiring",
    "fix(roadmap): resolve missing full-stack + AI capacity",
    "perf(sprint): reduce time-to-ship",
    "refactor(team): replace TODO with an actual developer",
    "docs(readme): add 'best decision of the quarter'",
    "chore(deps): bump curiosity to ^∞",
    "test(hire): it('should merge') ✓ passing"
  ];
  const term = { hist: [], idx: 0 };
  function tprint(html, cls = "") {
    const d = document.createElement("div");
    d.className = cls; d.innerHTML = html;
    $("#termOut").appendChild(d);
    $("#termOut").scrollTop = 1e9;
  }
  const prose = (s) => `<div class="${lang === "he" ? "he" : ""}">${esc(s)}</div>`;
  const allProjects = () => [...C.projects.featured.map((p) => ({ id: p.id, name: t(p.name), url: p.demo || p.code })), ...C.projects.more.map((m) => ({ id: m.name.toLowerCase(), name: m.name, url: m.demo || m.code }))];
  const COMMANDS = {
    help: () => tprint(
`<span class="ok">available commands</span>
  <span class="a">whoami</span>          about me
  <span class="a">ls</span>              list projects (branches)
  <span class="a">open</span> &lt;branch&gt;   open a project, e.g. open smarthome
  <span class="a">git log</span>         career history
  <span class="a">skills</span>          cat package.json
  <span class="a">contact</span>         how to reach me
  <span class="a">kommit</span>          generate a commit message ✨
  <span class="a">lang</span> he|en      switch language
  <span class="a">share</span>           copy a link to this site
  <span class="a">clear</span> · <span class="a">exit</span>
<span class="d">psst… there are hidden commands too.</span>`),
    whoami: () => { tprint(`<span class="ok"><bdi>${esc(t(C.profile.name))}</bdi></span> — <bdi>${esc(t(C.profile.roles[0]))}</bdi>`); tprint(prose(t(C.profile.about))); },
    ls: () => allProjects().forEach((p) => tprint(`<span class="v">${esc(p.id.padEnd(22))}</span> <bdi dir="auto">${esc(p.name)}</bdi>`)),
    open: (arg) => {
      const p = allProjects().find((x) => x.id === (arg || "").toLowerCase());
      if (!p) return tprint(`error: pathspec '${esc(arg || "")}' did not match any branch — try <span class="a">ls</span>`, "err");
      tprint(`Switched to branch '${esc(p.id)}' → opening…`, "ok");
      unlock("curious");
      window.open(p.url, "_blank", "noopener");
    },
    git: (arg) => {
      if (/^log/.test(arg)) { C.route.forEach((c) => tprint(`<span class="a">${stopHash(c)}</span> <span class="v"><bdi dir="auto">${esc(t(c.date))}</bdi></span> <bdi dir="auto">${esc(t(c.title))}</bdi> <span class="d">·</span> <bdi dir="auto">${esc(t(c.org))}</bdi>`, "glog")); return; }
      if (/^merge/.test(arg)) { closeTerm(); $("#merge").scrollIntoView({ behavior: "smooth" }); setTimeout(resolveMerge, 900); return; }
      if (/^blame/.test(arg)) return tprint("every line here: Shulamit Friedman", "ok");
      if (/^push/.test(arg)) return tprint("! [rejected] — send an email first ;)", "err");
      tprint(`try: git log · git merge shulamit · git blame`, "d");
    },
    skills: () => C.skills.forEach((g) => tprint(`<span class="a">${esc(g.key.padEnd(10))}</span> ${g.items.map(esc).join(", ")}`)),
    contact: () => {
      tprint(`email    <a href="mailto:${esc(C.links.email)}">${esc(C.links.email)}</a>`);
      tprint(`phone    <a href="tel:${esc(C.links.phoneIntl)}">${esc(C.links.phone)}</a>`);
      tprint(`github   <a href="${esc(C.links.github)}" target="_blank" rel="noopener">${esc(C.links.github)}</a>`);
      if (C.links.leetcode) tprint(`leetcode <a href="${esc(C.links.leetcode)}" target="_blank" rel="noopener">${esc(C.links.leetcode)}</a>`);
    },
    kommit: () => tprint(`<span class="ok">✔ kommiter suggests:</span> ${esc(KOMMITS[(Math.random() * KOMMITS.length) | 0])}`),
    lang: (arg) => { if (arg === "he" || arg === "en") { setLang(arg); tprint(`lang → ${arg}`, "ok"); } else tprint("usage: lang he|en", "d"); },
    share: () => { shareLink(); tprint("link copied ✓", "ok"); },
    clear: () => ($("#termOut").innerHTML = ""),
    exit: () => closeTerm(),
    sudo: (arg) => {
      unlock("sudo");
      if (/hire/.test(arg)) {
        tprint("[sudo] password for recruiter: ********", "d");
        tprint("✓ permission granted. merging…", "ok");
        setTimeout(() => { closeTerm(); $("#merge").scrollIntoView({ behavior: "smooth" }); setTimeout(resolveMerge, 900); }, 900);
      } else tprint(`try: <span class="a">sudo hire-shulamit</span>`, "d");
    },
    matrix: () => { closeTerm(); matrix(); },
    rm: () => tprint("nice try — this branch is protected.", "err"),
    coffee: () => tprint("418 I'm a teapot", "a"),
    echo: (arg) => tprint(esc(arg))
  };
  function runCmd(raw) {
    const line = raw.trim();
    if (!line) return;
    tprint(`<span class="ok">➜</span> ${esc(line)}`);
    term.hist.push(line); term.idx = term.hist.length;
    const [cmd, ...rest] = line.split(/\s+/);
    const fn = COMMANDS[cmd.toLowerCase()];
    if (fn) fn(rest.join(" "));
    else tprint(`zsh: command not found: ${esc(cmd)} — type <span class="a">help</span>`, "err");
  }
  function openTerm() {
    $("#terminal").hidden = false;
    unlock("hacker");
    renderPeek();
    if (!$("#termOut").childElementCount) tprint(`<span class="ok">Welcome to shulamit-os v2025</span> — type <span class="a">help</span> to start.`);
    setTimeout(() => $("#termIn").focus(), 30);
  }
  function closeTerm() { $("#terminal").hidden = true; }
  function bindTerminal() {
    $("#termBtn").onclick = openTerm;
    $("#termClose").onclick = closeTerm;
    $("#terminal").addEventListener("click", (e) => { if (e.target.id === "terminal") closeTerm(); });
    $("#termIn").addEventListener("keydown", (e) => {
      if (e.key === "Enter") { runCmd(e.target.value); e.target.value = ""; }
      else if (e.key === "ArrowUp") { term.idx = Math.max(0, term.idx - 1); e.target.value = term.hist[term.idx] || ""; e.preventDefault(); }
      else if (e.key === "ArrowDown") { term.idx = Math.min(term.hist.length, term.idx + 1); e.target.value = term.hist[term.idx] || ""; }
      else if (e.key === "Tab") { e.preventDefault(); const m = Object.keys(COMMANDS).find((k) => k.startsWith(e.target.value)); if (m) e.target.value = m + " "; }
    });
  }

  /* ---------------- the conductor ----------------
     A tall figure pivots on a point beyond the screen edge, so it swings in on an arc.
     Scroll position sets where it wants to be, a spring gets it there (soft overshoot),
     scroll speed kicks the spring, and the arm always aims at #termBtn. */
  function bindPeek() {
    const el = $("#peek"), bubble = $("#peekBubble");
    if (!hasGsap || !window.ScrollTrigger || reduced) { el.remove(); bubble.remove(); return; }
    const arm = $("#peekArm"), pupils = $(".pk-pupils", el), shoulder = $("#peekShoulder"), head = $("#peekHead"), btn = $("#termBtn");
    const HIDE = -16, OPEN = 18, SX = 108, SY = 150; // elbow
    let goal = 0, ang = HIDE, vel = 0, running = false;

    function tick(time, dt) {
      const k = Math.min(dt, 50) / 16.67;
      const target = HIDE + goal * (OPEN - HIDE) + (goal > 0.5 ? Math.sin(time * 1.3) * 1.2 * goal : 0);
      vel += (target - ang) * 0.045 * k;   // stiffness
      vel *= Math.pow(0.86, k);            // damping: settles with one soft overshoot
      ang += vel * k;
      if (goal === 0 && ang < HIDE + 0.4 && Math.abs(vel) < 0.05) { ang = HIDE; vel = 0; stop(); }
      render(time);
    }
    function render(time) {
      const shown = ang > HIDE + 1.5;
      el.style.visibility = shown ? "visible" : "hidden";
      if (!shown) { bubble.classList.remove("on"); return; }
      const b = btn.getBoundingClientRect();
      const right = b.left + b.width / 2 > innerWidth / 2;
      el.classList.toggle("right", right);
      bubble.classList.toggle("right", right);
      el.style.transform = `rotate(${(right ? -ang : ang).toFixed(2)}deg)`;
      const s = shoulder.getBoundingClientRect();
      const th = (Math.atan2(b.top + b.height / 2 - s.top, b.left + b.width / 2 - s.left) * 180) / Math.PI;
      let a = right ? 180 - th - ang : th - ang;
      a = ((a + 540) % 360) - 180;
      a = clamp(a, -150, 10) + Math.sin(time * 4.2) * 3 * goal;
      arm.setAttribute("transform", `rotate(${a.toFixed(2)} ${SX} ${SY})`);
      const r = (a * Math.PI) / 180;
      pupils.setAttribute("transform", `translate(${(Math.cos(r) * 2.6).toFixed(2)} ${(Math.sin(r) * 2.6).toFixed(2)})`);
      el.classList.toggle("oh", Math.abs(vel) > 1.6);
      const h = head.getBoundingClientRect();
      const bw = bubble.offsetWidth, gap = el.offsetWidth * 0.95;
      bubble.style.translate = `${Math.round(right ? h.left - gap - bw : h.left + gap)}px ${Math.round(h.top - 6)}px`;
      bubble.classList.toggle("on", goal > 0.85 && ang > OPEN - 6 && Math.abs(vel) < 0.8);
    }
    function start() { if (!running) { running = true; gsap.ticker.add(tick); } }
    function stop() { running = false; gsap.ticker.remove(tick); }

    ScrollTrigger.create({
      trigger: "#projects", start: "top 70%", end: "bottom 30%",
      onUpdate: (self) => {
        const q = clamp(Math.min(self.progress, 1 - self.progress) / 0.22, 0, 1);
        goal = 0.5 - 0.5 * Math.cos(Math.PI * q);          // sine in/out on the way in and out
        vel += clamp(self.getVelocity() / 1200, -1.8, 1.8);  // flick the page, it sways
        start();
      },
      onToggle: start,
    });

    const go = () => { openTerm(); bubble.classList.remove("on"); };
    el.addEventListener("click", go);
    bubble.addEventListener("click", go);
    el.addEventListener("pointerenter", () => { vel -= 3; start(); });
  }
  function renderPeek() {
    const b = $("#peekBubble b");
    if (b) b.textContent = ui(got.has("hacker") ? "peek.done" : "peek.hint");
  }

  /* ---------------- share ---------------- */
  function shareLink() {
    unlock("share");
    const url = new URL(location.href);
    url.hash = ""; url.search = ""; url.searchParams.set("lang", lang);
    const data = { title: ui("title"), url: url.toString() };
    if (navigator.share && isTouch) navigator.share(data).catch(() => {});
    else { navigator.clipboard?.writeText(data.url); toast("🔗", ui("share"), ui("shared"), data.url); }
  }

  /* ---------------- scroll ---------------- */
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      $("#progress span").style.width = (max > 0 ? (scrollY / max) * 100 : 0) + "%";
      if (!route.built) return;
      const tr = $("#timeline").getBoundingClientRect();
      const headY = clamp(innerHeight * 0.5 - tr.top, route.y0, route.y1);
      $("#tlClipRect")?.setAttribute("height", headY);
      $("#tlTrain")?.setAttribute("transform", `translate(${route.spineX} ${headY})`);
      route.ys.forEach((y, k) => route.nodes[k]?.classList.toggle("on", headY >= y - 2));
      const arrived = headY >= route.y1 - 2;
      $(".root-stop")?.classList.toggle("arrived", arrived);
      if (arrived) unlock("history");
    });
  }
  function bindSpy() {
    const links = $$("#nav a, #bottomNav a");
    const io = new IntersectionObserver((ents) => ents.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    }), { rootMargin: "-45% 0px -50% 0px" });
    $$("#route, #projects, #toolbox, #merge").forEach((s) => io.observe(s));
    new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe($("#hero"));
    const nv = $("#nightVideo");
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !reduced) nv.play?.().catch(() => {}); else nv.pause?.(); }).observe($("#night"));
    const feat = $("#featured");
    feat.addEventListener("scroll", () => {
      const cards = $$(".proj", feat);
      const mid = feat.getBoundingClientRect().left + feat.clientWidth / 2;
      let best = 0, bd = 1e9;
      cards.forEach((c, i) => { const r = c.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = i; } });
      $$("#featDots i").forEach((d, i) => d.classList.toggle("on", i === best));
    }, { passive: true });
  }

  /* ---------------- reveals ---------------- */
  let gctx;
  function animateIn() {
    if (!hasGsap || !window.ScrollTrigger || reduced) return;
    gctx?.revert();
    // explicit end values + clearProps: elements with CSS transitions must not end half-way
    const shown = { y: 0, autoAlpha: 1, duration: 0.7, ease: "power3.out", clearProps: "transform,opacity,visibility" };
    gctx = gsap.context(() => {
      gsap.utils.toArray(".sec-head, .about-row, .stop, #moreList li, .pkg, .field-wrap, #conflict").forEach((el) =>
        gsap.fromTo(el, { y: 26, autoAlpha: 0 }, { ...shown, scrollTrigger: { trigger: el, start: "top 92%", once: true } }));
      gsap.set(".proj", { y: 40, autoAlpha: 0 });
      ScrollTrigger.batch(".proj", { start: "top 92%", once: true, onEnter: (b) => gsap.to(b, { ...shown, stagger: 0.08 }) });
    });
  }

  /* ---------------- render all ---------------- */
  function renderI18n() { $$("[data-i18n]").forEach((el) => (el.textContent = ui(el.dataset.i18n))); }
  function renderAll(first) {
    applyDir();
    renderI18n();
    renderHero(first);
    renderRoute();
    renderProjects();
    renderToolbox();
    renderConflict(merged);
    if (merged) { $(".conflict-actions").hidden = true; $(".merging").textContent = "MERGED"; }
    renderContact();
    renderAchv();
    renderPeek();
    requestAnimationFrame(() => { layoutRoute(); animateIn(); window.ScrollTrigger?.refresh(); });
    if (first) {
      lottieInto($("#signal"), "signal", { loop: true, still: 70 });
    }
  }

  function bindGlobal() {
    $$("#lang button").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
    $$("#routeFilter button").forEach((b) => b.addEventListener("click", () => { routeFilter = b.dataset.f; applyRouteFilter(); }));
    $("#achvBtn").onclick = () => ($("#achvPanel").hidden = false);
    $("#achvPanel").onclick = () => ($("#achvPanel").hidden = true);
    $("#lbClose").onclick = closeVideo;
    $("#lightbox").addEventListener("click", (e) => { if (e.target.id === "lightbox") closeVideo(); });
    $("#shareBtn").onclick = shareLink;
    $("#year").textContent = new Date().getFullYear();

    const glow = $("#cursorGlow");
    if (glow && matchMedia("(hover: hover)").matches) {
      addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        glow.style.opacity = 1;
        glow.style.left = e.clientX + "px"; glow.style.top = e.clientY + "px";
        glow.classList.toggle("big", !!e.target.closest("a, button, .tag, .proj, .stop"));
      }, { passive: true });
      addEventListener("pointerdown", () => glow.classList.add("down"));
      addEventListener("pointerup", () => glow.classList.remove("down"));
      document.documentElement.addEventListener("pointerleave", () => (glow.style.opacity = 0));
    }

    const secret = () => { unlock("konami"); matrix(5000); };
    const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    let kpos = 0;
    addEventListener("keydown", (e) => {
      const typing = e.target.matches?.("input, textarea");
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); $("#terminal").hidden ? openTerm() : closeTerm(); return; }
      if (e.key === "Escape") { closeTerm(); closeVideo(); $("#achvPanel").hidden = true; return; }
      if (!typing && e.key === "`") { e.preventDefault(); openTerm(); return; }
      if (typing) return;
      // letters are read by physical key, so a Hebrew layout still counts as B and A
      const k = e.code === "KeyB" ? "b" : e.code === "KeyA" ? "a" : e.key;
      kpos = k === konami[kpos] ? kpos + 1 : k === konami[0] ? 1 : 0;
      if (kpos === konami.length) { kpos = 0; secret(); }
    });
    let taps = 0, lastTap = 0;
    $("#heroName").addEventListener("click", () => {
      const now = performance.now();
      taps = now - lastTap < 600 ? taps + 1 : 1;
      lastTap = now;
      if (taps === 5) { taps = 0; secret(); }
    });

    addEventListener("scroll", onScroll, { passive: true });
    let rt, lastW = innerWidth;
    const remeasure = () => { if (field.static) return; field.nodes.forEach((n) => { n.w = n.el.offsetWidth; n.h = n.el.offsetHeight; }); layoutHomes(false); };
    addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(() => { sizeFx(); layoutRoute(); layoutFuture();if (Math.abs(innerWidth - lastW) > 40) { lastW = innerWidth; remeasure(); } }, 150);
    });
    sizeFx();
    document.fonts?.ready.then(() => { layoutRoute(); remeasure(); });
    addEventListener("load", layoutRoute);
    new ResizeObserver(() => layoutRoute()).observe($("#tlRows"));
  }

  /* ---------------- go ---------------- */
  applyDir();
  renderI18n();
  bindGlobal();
  bindConflict();
  bindNudge();
  bindTerminal();
  bindField();
  bindSpy();
  bindPeek();
  boot().then(() => {
    renderAll(true);
    setTimeout(() => unlock("clone"), 1600);
  });
})();

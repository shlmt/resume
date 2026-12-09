/* =====================================================================
   app.js — the engine. You normally don't need to touch this file:
   all content lives in js/content.js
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
  const hasGsap = !!window.gsap;
  if (hasGsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  const LANE_COLORS = ["var(--l-main)", "var(--l-learn)", "var(--l-free)", "var(--l-teach)", "var(--l-pink)"];
  const LANE_LETTERS = ["M", "L", "F", "T", "P"];
  const NAMED = { mint: "var(--l-free)", violet: "var(--l-learn)", pink: "var(--l-pink)", amber: "var(--l-teach)", cyan: "var(--l-cyan)", red: "var(--l-main)" };

  /* ---------------- language ---------------- */
  function pickLang() {
    const p = new URLSearchParams(location.search).get("lang");
    if (p === "he" || p === "en") return p;
    return (navigator.language || "").toLowerCase().startsWith("he") ? "he" : "en";
  }
  let lang = pickLang();
  const t = (o) => (o && typeof o === "object" ? o[lang] ?? o.en ?? "" : o ?? "");
  const ui = (path) => path.split(".").reduce((o, k) => (o ? o[k] : undefined), C.ui[lang]) ?? "";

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
  function hash7(str) {
    let h = 2166136261;
    for (const ch of str) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
    return ((h >>> 0).toString(16) + "0000000").slice(0, 7);
  }
  const commitHash = (c) => (c.root ? "0000000" : hash7(t(c.title) + c.date + c.scope));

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
        const chars = Array.from(ln.text ?? ""); // code points: keeps emoji whole
        for (let i = 1; i <= chars.length; i += 2) {
          if (token && token.dead) return;
          row.textContent = chars.slice(0, i).join("");
          await sleep(speed);
        }
        if (ln.html) row.innerHTML = ln.html;
        else row.textContent = chars.join("");
      }
      await sleep(ln.pause ?? 90);
    }
  }

  /* ---------------- boot ---------------- */
  async function boot() {
    const box = $("#boot");
    const skipBtn = $("#bootSkip");
    skipBtn.textContent = ui("skip");
    if (sessionStorage.getItem("sf-booted") || reduced) { box.classList.add("done"); return; }
    sessionStorage.setItem("sf-booted", "1");
    const token = { dead: false };
    const finish = () => { token.dead = true; box.classList.add("done"); };
    skipBtn.onclick = finish;
    addEventListener("keydown", finish, { once: true });
    const pre = $("#bootText");
    const n = C.commits.length * 137 + C.projects.length * 42;
    const lines = [
      `<span class="w">$ git clone https://github.com/${C.links.githubHandle}/shulamit.git</span>`,
      `Cloning into 'shulamit'...`,
      `remote: Enumerating objects: ${n}, done.`,
      `remote: Counting objects: 100% (${n}/${n}), done.`,
      "__BAR__",
      `Resolving deltas: 100% (${C.commits.length}/${C.commits.length}), done.`,
      `<span class="w">$ cd shulamit && npm run dev</span>`,
      `<span class="d">  ▲ curiosity v∞ · ready in 0.97s</span>`,
      `  ✓ Ready.`
    ];
    pre.innerHTML = "";
    for (const ln of lines) {
      if (token.dead) return;
      if (ln === "__BAR__") {
        const row = document.createElement("div"); pre.appendChild(row);
        for (let p = 0; p <= 100; p += 4) {
          if (token.dead) return;
          const filled = Math.round(p / 4);
          row.textContent = `Receiving objects: ${String(p).padStart(3)}% [${"█".repeat(filled)}${"░".repeat(25 - filled)}]`;
          await sleep(22);
        }
        continue;
      }
      const row = document.createElement("div"); row.innerHTML = ln; pre.appendChild(row);
      await sleep(170);
    }
    await sleep(350);
    finish();
  }

  /* ---------------- hero ---------------- */
  let statusToken = { dead: true };
  function renderHero(first) {
    const p = C.profile;
    scramble($("#heroName .n1"), t(p.first), first ? 1300 : 600);
    scramble($("#heroName .n2"), t(p.last), first ? 1600 : 700);
    $("#heroRole").textContent = t(p.role);
    $("#heroTagline").textContent = t(p.tagline);

    const lanes = [...new Set(C.commits.map((c) => c.lane))].sort();
    $("#heroLines").innerHTML = lanes.map((l) => `<span class="lb" style="background:${LANE_COLORS[l]}">${LANE_LETTERS[l]}</span>`).join("");
    renderHeroMap(first);

    statusToken.dead = true;
    statusToken = { dead: false };
    const last = C.commits.filter((c) => !c.root).slice(0, 3);
    const lines = [
      { text: "$ git status", cls: "g" },
      ...p.status.map((s) => ({ text: t(s) })),
      { text: " ", instant: true },
      { text: "$ git log --oneline -3", cls: "g" },
      ...last.map((c) => {
        const h = commitHash(c);
        const head = c.head ? ` <span class="v">(HEAD -&gt; main)</span>` : "";
        return { text: `${h} ${c.type}(${c.scope}): ${c.org.en}`, html: `<span class="a">${h}</span>${head} <span class="p">${c.type}(${c.scope})</span>: ${esc(c.org.en)}` };
      }),
      { text: " ", instant: true },
      { text: "", html: '<span class="g">$</span> <span class="caret"></span>', instant: true }
    ];
    setTimeout(() => typeLines($("#gitStatus"), lines, { token: statusToken, speed: 12 }), first ? 900 : 0);
  }

  /* ---------------- hero metro map ---------------- */
  let trainTween;
  function renderHeroMap(first) {
    const svg = $("#heroMap");
    const list = [...C.commits].reverse(); // chronological: root first
    const n = list.length;
    const W = 1200, H = 330, pad = 80, yM = 165, OFF = 78;
    const rtl = lang === "he";
    const X = (i) => { const x = pad + (i * (W - 2 * pad)) / Math.max(1, n - 1); return rtl ? W - x : x; };
    // side-lane runs, alternating up/down so lines never collide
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
    const paths = [`<path class="m-line" pathLength="1" d="M ${X(0)} ${yM} L ${X(n - 1)} ${yM}" style="stroke:${LANE_COLORS[0]}"/>`];
    runs.forEach(({ i, j, lane, y }) => {
      const a = Math.max(0, i - 1), b = Math.min(n - 1, j + 1);
      const d = `M ${X(a)} ${yM} C ${mid(X(a), X(i))} ${yM}, ${mid(X(a), X(i))} ${y}, ${X(i)} ${y} L ${X(j)} ${y} C ${mid(X(j), X(b))} ${y}, ${mid(X(j), X(b))} ${yM}, ${X(b)} ${yM}`;
      paths.unshift(`<path class="m-line" pathLength="1" d="${d}" style="stroke:${LANE_COLORS[lane]}"/>`);
    });
    const rot = rtl ? 32 : -32;
    const stations = list.map((c, i) => {
      const x = X(i), y = yOf[i], down = y > yM;
      const ny = down ? y + 30 : y - 24;
      const yy = down ? y - 20 : y + 34;
      const label = t(c.short) || t(c.org) || t(c.title);
      const nameRot = down ? -rot : rot;
      return `<g class="m-stop" data-k="${n - 1 - i}">
        <circle class="m-st${c.head || c.root ? " ic" : ""}" cx="${x}" cy="${y}" r="${c.head || c.root ? 14 : 11}"/>
        <text class="m-name" x="${x}" y="${ny}" transform="rotate(${nameRot} ${x} ${ny})" text-anchor="start" dominant-baseline="${down ? "hanging" : "auto"}">${esc(label)}</text>
        <text class="m-year" x="${x}" y="${yy}" text-anchor="middle" direction="ltr">${esc(c.date === "init" ? "∅" : c.date.split(/\s/)[0])}</text>
      </g>`;
    }).join("");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = `${paths.join("")}<rect id="mTrain" x="-22" y="${yM - 9}" width="44" height="18" rx="9"/>${stations}`;
    $$(".m-stop", svg).forEach((g) => g.addEventListener("click", () => {
      $(`.commit[data-i="${g.dataset.k}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }));
    if (!hasGsap || reduced) { $("#mTrain").setAttribute("x", X(n - 1) - 22); return; }
    trainTween?.kill();
    gsap.fromTo($$(".m-line", svg), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: first ? 2 : 0.8, delay: first ? 0.4 : 0, ease: "power2.inOut", stagger: 0.15 });
    gsap.from($$(".m-stop", svg), { scale: 0, autoAlpha: 0, transformOrigin: "center", duration: 0.5, delay: first ? 1 : 0.2, stagger: 0.09, ease: "back.out(2)" });
    const train = $("#mTrain");
    trainTween = gsap.fromTo(train, { attr: { x: X(0) - 22 } }, { attr: { x: X(n - 1) - 22 }, duration: 9, ease: "sine.inOut", repeat: -1, yoyo: true, delay: first ? 2 : 0 });
  }

  /* ---------------- commits (git log) ---------------- */
  function renderCommits() {
    $("#aboutText").textContent = t(C.profile.about);
    $("#commits").innerHTML = C.commits.map((c, i) => {
      const color = LANE_COLORS[c.lane] || LANE_COLORS[0];
      const org = t(c.org) ? (c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(t(c.org))} ↗</a>` : esc(t(c.org))) : "";
      const body = (c.body[lang] || c.body.en || []).map((b) => `<li>${esc(b)}</li>`).join("");
      const tags = c.tags.length ? `<div class="tags" dir="ltr">${c.tags.map((x) => `<span>${esc(x)}</span>`).join("")}</div>` : "";
      const prefix = c.root ? "init" : `${c.type}(${c.scope})`;
      return `<li class="commit${c.root ? " root" : ""}" style="--c:${color}" data-i="${i}">
        <div class="c-meta" dir="ltr">
          <span class="c-hash">${commitHash(c)}</span>
          ${c.head ? `<span class="c-head">HEAD → main</span>` : ""}
          <span class="c-ref">${esc(c.branch)}</span>
          ${c.tag ? `<span class="c-tag">🏷 ${esc(c.tag)}</span>` : ""}
          <span>${esc(c.date)}</span>
        </div>
        <h3 class="c-title">${esc(t(c.title))}${org ? ` <span class="c-org">@ ${org}</span>` : ""}</h3>
        <p class="c-msg"><bdi class="c-type" dir="ltr">${esc(prefix)}:</bdi> ${esc(t(c.msg))}</p>
        ${body ? `<ul class="c-body">${body}</ul>` : ""}
        ${tags}
      </li>`;
    }).join("");
  }

  const graph = { nodes: [], ys: [], headMax: 0, built: false };
  function layoutGraph() {
    const svg = $("#graphSvg");
    const wrap = $("#graph");
    const items = $$(".commit");
    if (!items.length) return;
    const gw = svg.getBoundingClientRect().width;
    const H = wrap.offsetHeight;
    const rtl = document.documentElement.dir === "rtl";
    const lanes = Math.max(...C.commits.map((c) => c.lane)) + 1;
    const step = Math.min(30, (gw - 30) / Math.max(1, lanes - 1));
    const X = (lane) => { const x = 16 + lane * step; return rtl ? gw - x : x; };
    const ys = items.map((li) => li.offsetTop + 30);
    const x0 = X(0);
    const rootY = ys[ys.length - 1];

    const paths = [];
    paths.push({ d: `M ${x0} 0 L ${x0} ${rootY}`, color: LANE_COLORS[0] });
    // group consecutive entries on the same side-lane into branch runs
    let i = 0;
    while (i < C.commits.length) {
      const lane = C.commits[i].lane;
      if (lane === 0) { i++; continue; }
      let j = i;
      while (j + 1 < C.commits.length && C.commits[j + 1].lane === lane) j++;
      const xl = X(lane);
      const yTop = ys[i] - 58, yBot = Math.min(ys[j] + 58, rootY);
      paths.push({
        color: LANE_COLORS[lane],
        d: `M ${x0} ${yTop} C ${x0} ${yTop + 22}, ${xl} ${yTop + 18}, ${xl} ${yTop + 40} L ${xl} ${yBot - 40} C ${xl} ${yBot - 18}, ${x0} ${yBot - 22}, ${x0} ${yBot}`
      });
      i = j + 1;
    }
    const pathMarkup = (cls) => `<g class="${cls}">${paths.map((p) => `<path class="g-path" d="${p.d}" style="stroke:${p.color};color:${p.color}"/>`).join("")}</g>`;
    const nodes = C.commits.map((c, k) => {
      return `<circle class="g-node${c.head || c.root ? " big" : ""}" data-k="${k}" cx="${X(c.lane)}" cy="${ys[k]}" r="${c.head || c.root ? 12 : 9}"/>`;
    }).join("");
    svg.setAttribute("viewBox", `0 0 ${gw} ${H}`);
    svg.style.height = H + "px";
    svg.innerHTML = `<defs><clipPath id="gClip"><rect id="gClipRect" x="-50" y="0" width="${gw + 100}" height="0"/></clipPath></defs>
      ${pathMarkup("g-dim")}<g clip-path="url(#gClip)">${pathMarkup("g-lit")}</g>${nodes}
      <g id="gTrain" transform="translate(${x0} 0)"><rect id="gHead" x="-10" y="-22" width="20" height="44" rx="10"/><rect id="gHeadWin" x="-5" y="-14" width="10" height="8" rx="2"/><rect x="-5" y="2" width="10" height="8" rx="2" style="fill:var(--l-teach)"/></g>`;
    graph.x0 = x0;
    graph.nodes = $$(".g-node", svg);
    graph.ys = ys;
    graph.headMax = rootY;
    graph.built = true;
    onScroll();
  }

  /* ---------------- projects ---------------- */
  function renderProjects() {
    $("#projects").innerHTML = C.projects.map((p) => {
      const color = NAMED[p.color] || "var(--mint)";
      const media = p.image
        ? `<div class="p-img"><img src="${esc(p.image)}" alt="${esc(t(p.name))}" loading="lazy"/></div>`
        : `<div class="p-img code-art"><pre>$ git checkout ${esc(p.branch)}\n${p.stack.slice(0, 4).map((s) => `  ✓ ${esc(s)}`).join("\n")}\n$ git merge --no-ff ✨</pre></div>`;
      const links = [
        p.demo ? `<a class="live" href="${esc(p.demo)}" target="_blank" rel="noopener">▶ ${esc(ui("demo"))}</a>` : "",
        p.code ? `<a href="${esc(p.code)}" target="_blank" rel="noopener">&lt;/&gt; ${esc(ui("code"))}</a>` : ""
      ].join("");
      return `<article class="proj${p.star ? " star" : ""}" style="--c:${color}">
        <div class="p-bar"><span class="dot"></span><span>${esc(p.branch)}</span><span class="merged">merged ✓</span></div>
        ${media}
        <div class="p-body">
          <span class="p-role">${esc(t(p.role))}</span>
          <h3 class="p-name">${esc(t(p.name))}</h3>
          <p class="p-desc">${esc(t(p.desc))}</p>
          <div class="tags" dir="ltr">${p.stack.map((s) => `<span>${esc(s)}</span>`).join("")}</div>
          ${p.note ? `<span class="p-note" dir="ltr">${esc(t(p.note))}</span>` : ""}
          ${links ? `<div class="p-links">${links}</div>` : ""}
        </div>
      </article>`;
    }).join("");
    $$(".p-img img").forEach((img) => {
      const fit = () => { if (img.naturalWidth / img.naturalHeight > 2.4) img.parentElement.classList.add("contain"); };
      img.complete ? fit() : img.addEventListener("load", fit);
    });
    $$(".p-links a").forEach((a) => a.addEventListener("click", () => unlock("curious")));
    // 3D tilt + spotlight
    if (!matchMedia("(hover: hover)").matches || reduced) return;
    $$(".proj").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 7}deg) rotateY(${(px - 0.5) * 9}deg) translateZ(0)`;
      });
      card.addEventListener("pointerleave", () => (card.style.transform = ""));
    });
  }

  /* ---------------- deps ---------------- */
  const GROUP_COLORS = ["var(--l-main)", "var(--l-learn)", "var(--l-free)", "var(--l-teach)", "var(--l-pink)", "var(--l-cyan)"];
  function renderDeps() {
    const k = (s) => `<span class="k">"${esc(s)}"</span>`;
    const s = (v) => `<span class="s">"${esc(v)}"</span>`;
    const deps = C.skills.map((g) =>
      `    <span class="c">// ${esc(t(g.name))}</span>\n` +
      g.items.map((it) => `    ${k(it.toLowerCase().replace(/\s+/g, "-"))}: ${s(g.key)}`).join(",\n")
    ).join(",\n");
    $("#pkg").innerHTML =
`{
  ${k("name")}: ${s("shulamit-friedman")},
  ${k("description")}: ${s(C.profile.role.en)},
  ${k("main")}: ${s("fullstack.ai.js")},
  ${k("scripts")}: {
    ${k("dev")}: ${s("curiosity --watch")},
    ${k("build")}: ${s("ship --to production")},
    ${k("test")}: ${s("tdd --always")}
  },
  ${k("dependencies")}: {
${deps}
  },
  ${k("peerDependencies")}: {
    ${k("attention-to-detail")}: <span class="v">"100%"</span>,
    ${k("motivation")}: <span class="v">"^∞"</span>
  }
}`;
    $("#skillCloud").innerHTML = C.skills.map((g, gi) =>
      g.items.map((it) => `<span class="chip" dir="ltr" style="--c:${GROUP_COLORS[gi % GROUP_COLORS.length]}">${esc(it)}<small>${esc(g.key)}</small></span>`).join("")
    ).join("");
    npmDone = false;
    $("#npmOut").innerHTML = '<span class="d">$ npm install shulamit</span>';
  }

  let npmDone = false;
  async function runNpm() {
    if (npmDone) return;
    npmDone = true;
    const all = C.skills.flatMap((g) => g.items);
    const lines = [
      { text: "$ npm install shulamit", cls: "d", instant: true },
      ...all.map((s) => ({ text: `+ ${s}`, instant: true, pause: 45 })),
      { text: "npm warn deprecated boredom@1.0.0: no longer supported", cls: "w", instant: true, pause: 300 },
      { text: `added ${all.length} packages from ${C.commits.length - 1} commits in 0.97s`, cls: "ok", pause: 60 },
      { text: "found 0 vulnerabilities ✨", cls: "ok" }
    ];
    await typeLines($("#npmOut"), lines, { speed: 10 });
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
    let rows;
    if (!resolved) {
      rows = [
        L(1, `<span class="cm">// team.js</span>`),
        L(2, `<span class="mk">&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD (your-team)</span>`, "cur"),
        L(3, `<span class="kw">const</span> nextHire = <span class="un">undefined</span>; <span class="cm">// TODO: find someone great</span>`, "cur"),
        L(4, `<span class="mk">=======</span>`),
        ...incoming.map((h, i) => L(5 + i, h, "inc")),
        L(10, `<span class="mk">&gt;&gt;&gt;&gt;&gt;&gt;&gt; shulamit/main</span>`, "inc"),
        L(11, `<span class="kw">export default</span> team.add(nextHire);`)
      ];
    } else {
      rows = [L(1, `<span class="cm">// team.js  ✓ resolved</span>`), ...incoming.map((h, i) => L(2 + i, h)), L(7, `<span class="kw">export default</span> team.add(nextHire); <span class="cm">// 🚀</span>`)];
    }
    $("#conflictCode").innerHTML = rows.join("");
  }

  function renderContact() {
    const L = C.links;
    const cards = [
      { ic: "✉️", k: "email", v: L.email, href: `mailto:${L.email}`, copy: L.email, c: "var(--mint)" },
      { ic: "📱", k: "phone", v: L.phone, href: `tel:${L.phone.replace(/\D/g, "")}`, copy: L.phone, c: "var(--cyan)" },
      { ic: "🐙", k: "github", v: "@" + L.githubHandle, href: L.github, c: "var(--violet)" },
      L.linkedin && { ic: "💼", k: "linkedin", v: "LinkedIn", href: L.linkedin, c: "var(--amber)" },
      t(L.cv) && { ic: "📄", k: "cv", v: "CV.pdf", href: t(L.cv), c: "var(--pink)" }
    ].filter(Boolean);
    $("#contactCards").innerHTML = cards.map((c) => `
      <a class="contact-card" href="${esc(c.href)}" ${c.href.startsWith("http") ? 'target="_blank" rel="noopener"' : ""} style="--c:${c.c}">
        <span class="ic">${c.ic}</span><b>${c.k}</b><span class="val">${esc(c.v)}</span>
        ${c.copy ? `<button class="copy" data-copy="${esc(c.copy)}">${esc(ui("copy"))}</button>` : ""}
      </a>`).join("");
    $$("#contactCards .copy").forEach((b) => b.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      navigator.clipboard?.writeText(b.dataset.copy);
      b.textContent = ui("copied");
      setTimeout(() => (b.textContent = ui("copy")), 1400);
    }));
  }

  let merged = false;
  function resolveMerge(scroll = true) {
    if (merged) return;
    merged = true;
    renderConflict(true);
    $("#conflictMsg").textContent = "";
    $(".conflict-actions").style.visibility = "hidden";
    $("#contact").hidden = false;
    unlock("merge");
    const r = $("#conflict").getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top + r.height / 2);
    if (hasGsap && !reduced) gsap.from(".contact-card", { y: 40, autoAlpha: 0, stagger: 0.08, duration: 0.7, ease: "back.out(1.6)" });
    if (scroll) setTimeout(() => $("#contact").scrollIntoView({ behavior: "smooth", block: "center" }), 350);
  }

  function bindConflict() {
    $$(".conflict-actions button").forEach((b) => b.addEventListener("click", () => {
      const act = b.dataset.act;
      if (act === "incoming") return resolveMerge();
      const box = $("#conflict");
      box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
      $("#conflictMsg").textContent = ui(act === "current" ? "currentNope" : "bothNope");
    }));
  }

  /* ---------------- achievements ---------------- */
  const ACH = [
    { id: "clone", ic: "📦", he: ["git clone", "נכנסתם לריפו"], en: ["git clone", "You cloned the repo"] },
    { id: "history", ic: "📜", he: ["היסטוריונים", "גללתם עד ה-Initial commit"], en: ["Historian", "Scrolled down to the initial commit"] },
    { id: "polyglot", ic: "🌐", he: ["פוליגלוט", "החלפתם שפה"], en: ["Polyglot", "Switched language"] },
    { id: "curious", ic: "🔍", he: ["סקרנים", "פתחתם דמו או קוד"], en: ["Curious", "Opened a demo or source code"] },
    { id: "hacker", ic: "⌨️", he: ["האקרים", "פתחתם את הטרמינל"], en: ["Hacker", "Opened the terminal"] },
    { id: "sudo", ic: "🧙", he: ["sudo", "הרצתם פקודת סופר-יוזר"], en: ["sudo", "Ran a superuser command"] },
    { id: "merge", ic: "🔀", he: ["Merged!", "פתרתם את הקונפליקט"], en: ["Merged!", "Resolved the merge conflict"] },
    { id: "konami", ic: "🎮", he: ["Old School", "↑↑↓↓←→←→BA"], en: ["Old School", "↑↑↓↓←→←→BA"] }
  ];
  let got = new Set(JSON.parse(localStorage.getItem("sf-achv") || "[]"));
  function renderAchv() {
    $("#achvCount").textContent = `${got.size}/${ACH.length}`;
    $("#achvList").innerHTML = ACH.map((a) => `<li class="${got.has(a.id) ? "got" : ""}"><span class="ic">${a.ic}</span><div><b dir="auto">${esc(a[lang][0])}</b><span>${esc(a[lang][1])}</span></div></li>`).join("");
  }
  function unlock(id) {
    if (got.has(id)) return;
    const a = ACH.find((x) => x.id === id);
    if (!a) return;
    got.add(id);
    localStorage.setItem("sf-achv", JSON.stringify([...got]));
    renderAchv();
    toast(a.ic, lang === "he" ? "הישג נפתח" : "Achievement unlocked", a[lang][0], a[lang][1]);
    if (got.size === ACH.length) setTimeout(() => {
      toast("👑", "100%", lang === "he" ? "השלמתם הכל!" : "Completionist!", lang === "he" ? "עכשיו נשאר רק לשלוח מייל 😉" : "Now all that's left is to send an email 😉");
      confetti(innerWidth / 2, innerHeight / 3, 220);
    }, 1200);
  }
  function toast(ic, small, title, sub) {
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `<span class="ic">${ic}</span><div><small>${esc(small)}</small><b dir="auto">${esc(title)}</b><span dir="auto">${esc(sub)}</span></div>`;
    $("#toasts").appendChild(el);
    if (hasGsap) gsap.from(el, { x: lang === "he" ? -60 : 60, autoAlpha: 0, duration: 0.5, ease: "back.out(1.7)" });
    setTimeout(() => {
      if (hasGsap) gsap.to(el, { autoAlpha: 0, y: 20, duration: 0.4, onComplete: () => el.remove() });
      else el.remove();
    }, 3600);
  }

  /* ---------------- fx canvas: confetti + matrix ---------------- */
  const fx = $("#fx"), ctx = fx.getContext("2d");
  let parts = [], fxRunning = false, matrixUntil = 0, drops = [];
  function sizeFx() { fx.width = innerWidth * devicePixelRatio; fx.height = innerHeight * devicePixelRatio; ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); }
  function confetti(x, y, n = 140) {
    if (reduced) return;
    const cols = ["#7cffb2", "#8b7cff", "#ff6b9a", "#ffd166", "#5ce1ff"];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 9;
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 5, r: 3 + Math.random() * 4, c: cols[i % cols.length], life: 1, ring: Math.random() < 0.4 });
    }
    loopFx();
  }
  function matrix(ms = 4500) {
    if (reduced) return;
    matrixUntil = performance.now() + ms;
    const cols = Math.ceil(innerWidth / 18);
    drops = Array.from({ length: cols }, () => Math.random() * -40);
    loopFx();
  }
  function loopFx() {
    if (fxRunning) return;
    fxRunning = true;
    const frame = (now) => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      if (now < matrixUntil) {
        ctx.font = "14px JetBrains Mono, monospace";
        drops.forEach((d, i) => {
          const hex = "0123456789abcdef"[(Math.random() * 16) | 0];
          for (let k = 0; k < 14; k++) {
            ctx.fillStyle = `rgba(124,255,178,${(1 - k / 14) * 0.85})`;
            ctx.fillText(k === 0 ? hex : "0123456789abcdef"[(i * 7 + k * 3 + ((d | 0))) % 16], i * 18, (d - k) * 18);
          }
          drops[i] = d > innerHeight / 18 + 14 ? 0 : d + 0.5;
        });
      }
      parts = parts.filter((p) => p.life > 0);
      parts.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.22; p.vx *= 0.99; p.life -= 0.009;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        if (p.ring) { ctx.strokeStyle = p.c; ctx.lineWidth = 2; ctx.stroke(); } else { ctx.fillStyle = p.c; ctx.fill(); }
        ctx.globalAlpha = 1;
      });
      if (parts.length || now < matrixUntil) requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, innerWidth, innerHeight); fxRunning = false; }
    };
    requestAnimationFrame(frame);
  }

  /* ---------------- terminal ---------------- */
  const KOMMITS = [
    "feat(team): add Shulamit — closes #hiring",
    "fix(roadmap): resolve missing full-stack + AI capacity",
    "perf(sprint): reduce time-to-ship by a lot",
    "refactor(team): replace TODO with an actual developer",
    "docs(readme): add 'best decision of the quarter' section",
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
  const COMMANDS = {
    help: () => tprint(
`<span class="ok">available commands</span>
  <span class="a">whoami</span>          about me
  <span class="a">ls</span>              list projects (branches)
  <span class="a">open</span> &lt;branch&gt;   open a project, e.g. open ichurit
  <span class="a">git log</span>         career history
  <span class="a">skills</span>          cat package.json
  <span class="a">contact</span>         how to reach me
  <span class="a">kommit</span>          generate a commit message ✨
  <span class="a">lang</span> he|en      switch language
  <span class="a">share</span>           copy a link to this site
  <span class="a">clear</span> · <span class="a">exit</span>
<span class="d">psst… there are hidden commands too.</span>`),
    whoami: () => { tprint(`<span class="ok">${esc(t(C.profile.name))}</span> — ${esc(t(C.profile.role))}`); tprint(prose(t(C.profile.about))); },
    ls: () => C.projects.forEach((p) => tprint(`<span class="v">${esc(p.branch.padEnd(26))}</span> ${esc(t(p.name))}`)),
    open: (arg) => {
      const p = C.projects.find((x) => x.id === arg || x.branch.endsWith(arg || "§"));
      if (!p) return tprint(`error: pathspec '${esc(arg || "")}' did not match any branch. try <span class="a">ls</span>`, "err");
      const url = p.demo || p.code;
      if (!url) return tprint(`${esc(p.branch)}: private branch 🔒`, "d");
      tprint(`Switched to branch '${esc(p.branch)}' → opening…`, "ok");
      unlock("curious");
      window.open(url, "_blank", "noopener");
    },
    "git": (arg) => {
      if (/^log/.test(arg)) { C.commits.forEach((c) => tprint(`<span class="a">${commitHash(c)}</span> <span class="v">${esc(c.date.padEnd(12))}</span> ${esc(t(c.title))} ${t(c.org) ? "@ " + esc(t(c.org)) : ""}`)); return; }
      if (/^merge/.test(arg)) { closeTerm(); $("#merge").scrollIntoView({ behavior: "smooth" }); setTimeout(resolveMerge, 900); return; }
      if (/^status/.test(arg)) { C.profile.status.forEach((s) => tprint(esc(t(s)))); return; }
      if (/^blame/.test(arg)) return tprint("every great line here: Shulamit Friedman 😇", "ok");
      if (/^push/.test(arg)) return tprint("! [rejected] — please send an email first 😉", "err");
      tprint(`git: '${esc(arg)}' — try git log | git status | git merge shulamit`, "d");
    },
    skills: () => C.skills.forEach((g) => tprint(`<span class="a">${esc(t(g.name))}</span>: ${g.items.map(esc).join(", ")}`)),
    contact: () => {
      tprint(`✉️  <a href="mailto:${esc(C.links.email)}">${esc(C.links.email)}</a>`);
      tprint(`📱 <a href="tel:${esc(C.links.phone.replace(/\D/g, ""))}">${esc(C.links.phone)}</a>`);
      tprint(`🐙 <a href="${esc(C.links.github)}" target="_blank" rel="noopener">${esc(C.links.github)}</a>`);
    },
    kommit: () => tprint(`<span class="ok">✔ kommiter suggests:</span> ${esc(KOMMITS[(Math.random() * KOMMITS.length) | 0])}`),
    lang: (arg) => { if (arg === "he" || arg === "en") { setLang(arg); tprint(`lang → ${arg}`, "ok"); } else tprint("usage: lang he|en", "d"); },
    share: () => { shareLink(); tprint(ui("shared") + " ✓", "ok"); },
    clear: () => ($("#termOut").innerHTML = ""),
    exit: () => closeTerm(),
    sudo: (arg) => {
      unlock("sudo");
      if (/hire/.test(arg)) { tprint("[sudo] password for recruiter: ********", "d"); tprint("✓ permission granted. merging…", "ok"); setTimeout(() => { closeTerm(); $("#merge").scrollIntoView({ behavior: "smooth" }); setTimeout(resolveMerge, 900); }, 900); }
      else tprint(`try: <span class="a">sudo hire-shulamit</span>`, "d");
    },
    matrix: () => { closeTerm(); matrix(); },
    rm: () => tprint("nice try 😄 — this repo is protected by branch rules.", "err"),
    coffee: () => tprint("☕ brewing… 418 I'm a teapot", "a"),
    date: () => tprint(new Date().toString(), "d"),
    echo: (arg) => tprint(esc(arg))
  };
  function runCmd(raw) {
    const line = raw.trim();
    if (!line) return;
    tprint(`<span class="ok">➜</span> <span class="cmd">${esc(line)}</span>`);
    term.hist.push(line); term.idx = term.hist.length;
    const [cmd, ...rest] = line.split(/\s+/);
    const fn = COMMANDS[cmd.toLowerCase()];
    if (fn) fn(rest.join(" "));
    else tprint(`zsh: command not found: ${esc(cmd)} — type <span class="a">help</span>`, "err");
  }
  function openTerm() {
    $("#terminal").hidden = false;
    unlock("hacker");
    if (!$("#termOut").childElementCount) {
      tprint(`<span class="ok">Welcome to shulamit-os v2025</span> — type <span class="a">help</span> to start.`);
    }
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
      else if (e.key === "Tab") {
        e.preventDefault();
        const v = e.target.value; const m = Object.keys(COMMANDS).find((k) => k.startsWith(v));
        if (m) e.target.value = m + " ";
      }
    });
  }

  /* ---------------- share ---------------- */
  function shareLink() {
    const url = new URL(location.href);
    url.hash = ""; url.search = "";
    url.searchParams.set("lang", lang);
    const data = { title: ui("title"), url: url.toString() };
    if (navigator.share && matchMedia("(hover: none)").matches) navigator.share(data).catch(() => {});
    else { navigator.clipboard?.writeText(data.url); toast("🔗", "share", ui("shared"), data.url); }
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
      if (!graph.built) return;
      const r = $("#graph").getBoundingClientRect();
      const headY = clamp(innerHeight * 0.55 - r.top, 0, graph.headMax);
      const rect = $("#gClipRect"), train = $("#gTrain");
      if (rect) rect.setAttribute("height", headY);
      if (train) train.setAttribute("transform", `translate(${graph.x0} ${headY})`);
      const items = $$(".commit");
      graph.ys.forEach((y, k) => {
        const on = headY >= y - 4;
        graph.nodes[k]?.classList.toggle("on", on);
        items[k]?.classList.toggle("lit", on);
      });
      if (headY >= graph.headMax - 2) unlock("history");
    });
  }

  function bindNavSpy() {
    const links = $$("#nav a");
    const io = new IntersectionObserver((ents) => ents.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    }), { rootMargin: "-45% 0px -50% 0px" });
    $$("main section, #night section").forEach((s) => io.observe(s));
    const npmIo = new IntersectionObserver((ents) => ents.forEach((e) => e.isIntersecting && runNpm()), { threshold: 0.35 });
    npmIo.observe($("#npmOut"));
  }

  /* ---------------- GSAP reveals ---------------- */
  let gctx;
  function animateIn() {
    if (!hasGsap || !window.ScrollTrigger || reduced) return;
    gctx?.revert();
    gctx = gsap.context(() => {
      gsap.utils.toArray(".sec-head, .about-file").forEach((el) =>
        gsap.from(el, { y: 40, autoAlpha: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } }));
      gsap.utils.toArray(".commit").forEach((el) =>
        gsap.from(el, { x: document.documentElement.dir === "rtl" ? -60 : 60, autoAlpha: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } }));
      ScrollTrigger.batch(".proj", { start: "top 90%", once: true, onEnter: (b) => gsap.from(b, { y: 70, rotationX: -12, autoAlpha: 0, stagger: 0.1, duration: 0.9, ease: "power3.out" }) });
      ScrollTrigger.batch(".chip", { start: "top 95%", once: true, onEnter: (b) => gsap.from(b, { scale: 0, autoAlpha: 0, stagger: { each: 0.025, from: "random" }, duration: 0.5, ease: "back.out(2)" }) });
      gsap.from("#conflict", { y: 60, autoAlpha: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: "#conflict", start: "top 85%", once: true } });
    });
  }

  /* ---------------- i18n render ---------------- */
  function renderI18n() {
    $$("[data-i18n]").forEach((el) => (el.textContent = ui(el.dataset.i18n)));
    $("#bootSkip").textContent = ui("skip");
  }

  function renderAll(first) {
    applyDir();
    renderI18n();
    renderHero(first);
    renderCommits();
    renderProjects();
    renderDeps();
    renderConflict(merged);
    renderContact();
    renderAchv();
    requestAnimationFrame(() => { layoutGraph(); animateIn(); window.ScrollTrigger?.refresh(); });
  }

  /* ---------------- global bindings ---------------- */
  function bindGlobal() {
    $$("#lang button").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
    $("#achvBtn").onclick = () => ($("#achvPanel").hidden = false);
    $("#achvPanel").onclick = () => ($("#achvPanel").hidden = true);
    $("#shareBtn").onclick = shareLink;
    $("#year").textContent = new Date().getFullYear();

    const glow = $("#cursorGlow");
    addEventListener("pointermove", (e) => {
      document.body.style.setProperty("--mx", e.clientX + "px");
      document.body.style.setProperty("--my", e.clientY + "px");
      glow.style.opacity = 1;
      glow.style.left = e.clientX + "px"; glow.style.top = e.clientY + "px";
      glow.classList.toggle("big", !!e.target.closest("a, button, .chip, .proj"));
    }, { passive: true });

    const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    let kpos = 0;
    addEventListener("keydown", (e) => {
      const typing = e.target.matches?.("input, textarea");
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); $("#terminal").hidden ? openTerm() : closeTerm(); return; }
      if (e.key === "Escape") { closeTerm(); $("#achvPanel").hidden = true; return; }
      if (!typing && e.key === "`") { e.preventDefault(); openTerm(); return; }
      if (typing) return;
      kpos = e.key === konami[kpos] || e.key.toLowerCase() === konami[kpos] ? kpos + 1 : e.key === konami[0] ? 1 : 0;
      if (kpos === konami.length) {
        kpos = 0; unlock("konami"); matrix(5000);
        document.body.classList.add("glitch"); setTimeout(() => document.body.classList.remove("glitch"), 1600);
      }
    });

    addEventListener("scroll", onScroll, { passive: true });
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { sizeFx(); layoutGraph(); }, 150); });
    sizeFx();

    const v = $("#bgVideo");
    const srcs = $$("source", v);
    srcs[srcs.length - 1]?.addEventListener("error", () => v.remove());
    if (reduced) v.remove();
    else new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play?.().catch(() => {}); else v.pause?.(); }).observe($("#night"));

    document.fonts?.ready.then(() => layoutGraph());
    addEventListener("load", () => layoutGraph());
  }

  /* ---------------- go ---------------- */
  applyDir();
  bindGlobal();
  bindConflict();
  bindTerminal();
  bindNavSpy();
  boot().then(() => {
    renderAll(true);
    setTimeout(() => unlock("clone"), 1800);
  });
})();

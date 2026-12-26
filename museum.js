/* The museum: reads the plain list in index.html (#catalogue) and builds the visit from it. */
if (document.documentElement.classList.contains("js")) {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const store = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
  const stored = (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } };

  let lang = stored("lang") === "en" ? "en" : "fr";
  const T = (fr, en) => (lang === "en" ? en : fr);

  /* ---------- names, colours and drawn icons ---------- */

  const FLOORS = {
    windows: ["Windows", "Windows"],
    linux: ["Linux", "Linux"],
    "web-android": ["Web et Android", "Web and Android"],
    selfhosted: ["Auto-hébergé", "Self-hosted"],
  };
  // One room per category: French name, English name, wall colour. An unknown category still gets a grey room.
  const ROOM_STYLE = {
    hubs: ["Hubs", "Hubs", "#a5141f"],
    utils: ["Utilitaires", "Utilities", "#1d5240"],
    news: ["Actualités", "News", "#8f560f"],
    gaming: ["Jeux", "Gaming", "#54275f"],
    privacy: ["Vie privée", "Privacy", "#1b3f6b"],
    monitoring: ["Surveillance", "Monitoring", "#0e5a60"],
    ai: ["IA", "AI", "#8a2450"],
    funny: ["Pour rire", "For fun", "#b0481a"],
    finance: ["Finance", "Finance", "#4f5a1c"],
    private: ["Pas encore publics", "Not public yet", "#55565e"],
    "web-android": ["Web et Android", "Web and Android", "#1f6283"],
    selfhosted: ["Auto-hébergé", "Self-hosted", "#7b3b22"],
  };
  const roomStyle = (c) => ROOM_STYLE[c] || [c, c, "#55565e"];
  const wall = (c) => roomStyle(c)[2];
  const roomName = (c) => T(...roomStyle(c));
  const floorName = (o) => T(...FLOORS[o]);

  // Works shown in the entrance hall: one behind each door, three on each side wall.
  const DOOR_VIEW = { windows: "dashboard", linux: "crypto-tracker", "web-android": "overwrapped", selfhosted: "fakevps" };
  const SIDE_WALLS = { l: ["ai-interact", "hub-securite", "cryptoview"], r: ["voidblob", "qrtools", "pluriview"] };

  // Icons drawn here for the tools that have no icon file: stroke colour, 24 × 24 path.
  const DRAWN = {
    "install-receipt": ["#ffd166", "M6 3v18l2-1.5L10 21l2-1.5L14 21l2-1.5L18 21V3zM9 8h6M9 12h6M9 16h3"],
    localcrypt: ["#ff4d5a", "M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3M12 15v2"],
    "ai-brain": ["#ff8ad1", "M12 5a3 3 0 0 0-5.500 1.500A3 3 0 0 0 5 12a3 3 0 0 0 2 5 2.700 2.700 0 0 0 5 1zM12 5a3 3 0 0 1 5.500 1.500A3 3 0 0 1 19 12a3 3 0 0 1-2 5 2.700 2.700 0 0 1-5 1z"],
    "pc-blame": ["#7cc4ff", "M4 5h16v10H9M4 5v6M12 19h5M7 13a3 3 0 1 0 .1 0M5 18l-2 3"],
    "agent-did-what": ["#8ce99a", "M7 5h10v16H7zM10 3h4v4h-4zM9.500 12l1.500 1.500 3-3M10 17h4"],
    "stop-asking-me": ["#ffb86b", "M4 5h16v11h-8l-4 4v-4H4zM8 8l8 5M16 8l-8 5"],
    "if-my-pc-dies": ["#ff7d7d", "M4 5h16v11H4zM12 16v4M8.500 20h7M7 10.500h2.500l1.500-2.500 2 5 1.500-2.500H17"],
    "agent-aftercare": ["#5fe3d0", "M4 8h16v12H4zM9 8V5h6v3M12 11v6M9 14h6"],
    "describe-a-voice": ["#c9a4ff", "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4M8.500 21h7"],
    pidtown: ["#ffc24b", "M3 21h18M5 21V11h5v10M10 21V4h5v17M15 21v-8h4v8M12.500 8v0M12.500 12v0M7.500 15v0"],
    achievox: ["#ffd166", "M8 4h8v6a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 14v4M8 20h8"],
    framescope: ["#7cc4ff", "M4 20V4M4 20h16M7 15l3-5 3 3 5-7"],
    blackbox: ["#ff8a5c", "M4 8h16v10H4zM8 8V5h8v3M8 13h.1M16 13h.1M11 13h2"],
    fakevps: ["#ff9a5c", "M4 5h16v6H4zM4 13h16v6H4zM8 8h.1M8 16h.1M12 8h5M12 16h5"],
    "mr-x-sentinel": ["#a9a4ff", "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 11h.1M15 11h.1M9.500 15h5"],
    overwrapped: ["#ff7d9c", "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7C9 7 7 3 9.500 3S12 7 12 7s0-4 2.500-4S15 7 12 7"],
    "game-lounge": ["#8ce99a", "M7 8h10a4 4 0 0 1 4 5l-1 5-4-3H8l-4 3-1-5a4 4 0 0 1 4-5zM8 10.500v3M6.500 12h3M16 11.500h.1"],
    vaultapp: ["#5fe3d0", "M5 4h14v16H5zM12 9a3 3 0 1 0 .1 0M12 9V7M15 12h2M12 15v2M9 12H7"],
    triade: ["#ffc24b", "M12 6a2 2 0 1 0 .1 0M6 16a2 2 0 1 0 .1 0M18 16a2 2 0 1 0 .1 0M11 10l-4 6M13 10l4 6M8 18h8"],
  };
  // Colour of the niche or sheet behind each tool.
  const HUE = {
    "hub-systeme": "#b3202a", "hub-reseau": "#0f6699", "hub-securite": "#8f1d2b", "hub-utilitaires": "#9a5410",
    qrtools: "#a01f2c", unitconvert: "#12669a", timetools: "#b02531", "install-receipt": "#80620c",
    cryptoview: "#a81f2b", gamingview: "#8a1c3a", pluriview: "#0a727d", gamechangelog: "#7a3bb8",
    softtunes: "#b3202a", pixclean: "#0d7264", localdock: "#9c2430", localcrypt: "#8c1a22", dashboard: "#b3202a",
    "ai-brain": "#a03577", "memory-core": "#0c6c80", "ai-interact": "#a94c18", "pc-blame": "#235f9e",
    "agent-did-what": "#2a7339", "stop-asking-me": "#9a5410", "if-my-pc-dies": "#33647f", "agent-aftercare": "#0d7264", "describe-a-voice": "#6b3fb0",
    voidblob: "#33647f", pidtown: "#43308c", achievox: "#80620c", framescope: "#235f9e", blackbox: "#a14422",
    "linux-command": "#0c6c80", "hub-systeme-linux": "#0d7264", "hub-reseau-linux": "#1562a0",
    "hub-securite-linux": "#80620c", "hub-utilitaires-linux": "#15704a", "hub-dev-linux": "#6b3fb0",
    diskloom: "#4b5a70", patchroll: "#8a3a9c", primer: "#4a4fb8", runspill: "#4b7411", slagbin: "#a8403c",
    vault: "#a83a72", forge: "#9a5410", relay: "#2a62b0", "crypto-tracker": "#865d0e",
    fakevps: "#9a4c16", "mr-x-sentinel": "#5550b0", overwrapped: "#b03052", "game-lounge": "#2a7339",
    vaultapp: "#0d7264", triade: "#80620c",
  };
  const hue = (a) => HUE[a.k] || "#4b4b55";

  // Pictures that live in the tool's own repository.
  const RAW = "https://raw.githubusercontent.com/Mr-Aurevo-X/";
  const REMOTE = {
    pidtown: `${RAW}pidtown/HEAD/docs/demo.gif`,
    "install-receipt": `${RAW}install-receipt/HEAD/docs/demo.gif`,
    "ai-brain": `${RAW}ai-brain-visualizer/HEAD/docs/galaxy.png`,
    overwrapped: "https://mr-aurevo-x.github.io/overwrapped/preview.jpg",
  };

  /* ---------- the plain list, read once ---------- */

  const catalogue = $("#catalogue");
  const text = (e) => (e ? e.textContent.trim() : "");
  const both = (root, s) => {
    const same = $(`${s}:not([data-fr]):not([data-en])`, root);
    return [$(`${s}[data-fr]`, root) || same, $(`${s}[data-en]`, root) || same];
  };
  const APPS = [];
  const NOTES = {}; // floor -> [French, English] lines shown above its list
  Object.keys(FLOORS).forEach((os) => {
    const section = $(`#${os}`, catalogue);
    if (!section) return;
    let c = os === "windows" || os === "linux" ? "hubs" : os;
    NOTES[os] = [[], []];
    $$(".cat, .note, [data-cat], article", section).forEach((e) => {
      if (e.matches(".cat")) c = text(e).match(/([\w-]+)\/$/)[1];
      else if (e.dataset.cat) c = e.dataset.cat;
      else if (e.matches(".note")) {
        if (c === "private") return;
        if (!e.hasAttribute("data-en")) NOTES[os][0].push(e.innerHTML);
        if (!e.hasAttribute("data-fr")) NOTES[os][1].push(e.innerHTML);
      } else {
        const n = text($("h3", e));
        const [fr, en] = both(e, "p").map(text);
        const badge = $(".dl.badge", e);
        const release = badge && $("img", badge).getAttribute("src").match(/\/v\/release\/([^?]+)/);
        APPS.push({
          n, os, c, fr, en,
          u: $("h3 a", e)?.getAttribute("href") || null,
          dl: badge?.getAttribute("href") || null,
          r: release ? release[1] : null,
          mit: /\bMIT\b/.test(text($(".meta", e))),
          k: e.dataset.k || n.toLowerCase().replace(" android", "").replace(/ /g, "-"),
          icon: e.hasAttribute("data-icon"),
          shots: Number(e.dataset.shot || 0),
        });
      }
    });
  });
  const WALLETS = $$(".wallets tbody tr", catalogue).map((tr) => ({
    a: text(tr.cells[0]),
    n: text(tr.cells[1]),
    w: $("[data-copy]", tr).dataset.copy,
  }));
  const CUSTOM = both($("#custom", catalogue), ".note").map((e) => e.innerHTML);
  const DONATE = both($("#support", catalogue), ".note").map((e) => e.innerHTML);
  const DISCORD = $("#custom a.dl", catalogue).href;
  const SAME_WALLETS = $("#support .muted-link", catalogue).href;
  const GITHUB = "https://github.com/Mr-Aurevo-X";

  const group = (xs, key) => {
    const g = new Map();
    xs.forEach((a) => g.set(a[key], [...(g.get(a[key]) || []), a]));
    return [...g];
  };
  const onFloor = (o) => APPS.filter((a) => a.os === o);
  const ROOMS = Object.keys(FLOORS).flatMap((os) => group(onFloor(os), "c").map(([c, works]) => ({ os, c, works })));
  const OPEN_FLOORS = Object.keys(FLOORS).filter((o) => onFloor(o).length);
  const byKey = (k, os = "windows") => APPS.find((a) => a.k === k && a.os === os) || APPS.find((a) => a.k === k);
  const id = (a) => APPS.indexOf(a);
  const desc = (a) => T(a.fr, a.en);
  const isPrivate = (a) => !a.dl && !a.u;
  const roomOf = (a) => ROOMS.find((r) => r.works.includes(a));
  const nextRoom = (r, d) => {
    const n = ROOMS[ROOMS.indexOf(r) + d];
    return n && n.os === r.os ? n : null;
  };
  const count = (n) => T(n > 1 ? `${n} outils` : "1 outil", n > 1 ? `${n} tools` : "1 tool");

  /* ---------- pictures ---------- */

  const drawnIcon = (a) => {
    const g = DRAWN[a.k];
    const inside = g
      ? `<path transform="translate(3 3) scale(.75)" d="${g[1]}" fill="none" stroke="${g[0]}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<text x="12" y="17" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="14" fill="#ffd166">${esc(a.n[0].toUpperCase())}</text>`;
    return "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="192" height="192"><rect width="24" height="24" rx="5" fill="#141419"/>${inside}</svg>`).replace(/'/g, "%27");
  };
  const icon = (a) => (a.icon ? `img/icons/${a.k}.webp` : drawnIcon(a));
  const shot = (a) => (a.shots ? `img/shots/${a.k}.webp` : REMOTE[a.k] || "");
  const isRemote = (url) => /^https?:/.test(url);
  const BLOB = "img/icons/voidblob.webp";
  // A picture that does not load is replaced by the icon.
  const orIcon = (a) => `onerror="this.onerror=null;this.src='${icon(a)}';this.closest('[data-art]')?.classList.add('ic')"`;

  /* ---------- versions, read from GitHub through shields.io when they come into view ---------- */

  const versions = {};
  const versionSeen = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    versionSeen.unobserve(e.target);
    const r = e.target.dataset.r;
    versions[r] ??= fetch(`https://img.shields.io/github/v/release/${r}.json`)
      .then((x) => x.json())
      .then((j) => j.value.match(/v?\d+\.\d[\w.-]*$/)?.[0] || "")
      .catch(() => "");
    versions[r].then((v) => { e.target.textContent = v; });
  }), { rootMargin: "200px" });
  const watchVersions = (root) => $$("[data-r]", root).forEach((e) => e.textContent || versionSeen.observe(e));

  /* ---------- pieces of the museum ---------- */

  const action = (a) => {
    if (a.r) return `<a class="btn" href="${esc(a.dl)}">${T("Télécharger", "Download")} <span data-r="${esc(a.r)}"></span></a>`;
    if (a.dl) return `<a class="btn" href="${esc(a.dl)}">${T("Ouvrir en ligne", "Open online")}</a>`;
    if (a.u) return `<a class="btn" href="${esc(a.u)}">${T("Code source", "Source code")}</a>`;
    return `<span class="soon">${T("Pas encore public", "Not public yet")}</span>`;
  };
  const label = (a, isClose) => {
    const more = [
      !isClose && shot(a) && !isPrivate(a) ? `<button data-near="${id(a)}">${T("Voir de près", "Look closer")}</button>` : "",
      a.u && a.dl ? `<a href="${esc(a.u)}">${T("Page GitHub", "GitHub page")}</a>` : "",
      a.mit ? "<span>MIT</span>" : "",
      a.dl && !a.u ? `<span>${T("Sources privées", "Private source")}</span>` : "",
    ].join("");
    return `<div class="ct"><h2>${esc(a.n)}</h2><p>${esc(desc(a))}</p>${action(a)}${more ? `<div class="mo">${more}</div>` : ""}</div>`;
  };
  const picture = (a) => `<span class="fr ${shot(a) ? "" : "ic"}" data-art><img src="${shot(a) || icon(a)}" alt="" draggable="false" ${orIcon(a)}></span>`;
  const doorway = (a, c) => `<span class="in3" style="--w:${wall(c)}">${picture(a)}</span>`;

  const BENCH = `<svg class="prop" width="250" height="96" viewBox="0 0 250 96" aria-hidden="true"><ellipse cx="125" cy="86" rx="120" ry="9" fill="#5a35137a"/><path d="M28 44h12v40H28zM210 44h12v40h-12z" fill="#1c1012"/><path d="M40 44h5v40h-5zM222 44h5v40h-5z" fill="#4a3035"/><path d="M8 18h222l14 12H22z" fill="#5b2b2f"/><path d="M8 18l14 12v18L8 36z" fill="#2c1417"/><path d="M22 30h222v18H22z" fill="#3f1c20"/><path d="M96 30v18M170 30v18" stroke="#2c1417" stroke-width="2"/></svg>`;
  const rope = (side) => `<svg class="rope ${side}" width="270" height="180" viewBox="0 0 270 180" aria-hidden="true"><ellipse cx="34" cy="168" rx="32" ry="9" fill="#1c101255"/><ellipse cx="236" cy="168" rx="32" ry="9" fill="#1c101255"/><path d="M34 42Q135 150 236 42" fill="none" stroke="#5c0a12" stroke-width="17"/><path d="M34 39Q135 147 236 39" fill="none" stroke="#c02533" stroke-width="11"/><g fill="#d6ab58"><path d="M29 24h10v140H29zM231 24h10v140h-10z"/><circle cx="34" cy="17" r="11"/><circle cx="236" cy="17" r="11"/><path d="M10 160h48l5 9H5zM212 160h48l5 9h-58z"/></g><path d="M36 24h3v136h-3zM238 24h3v136h-3z" fill="#8f6424"/></svg>`;
  const sheet = (a) => `<svg viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true"><path d="M6 14Q200 -6 394 14L400 268Q384 292 362 270T318 276T270 268T222 282T176 268T128 280T82 268T40 280T0 266Z" style="fill:color-mix(in srgb,${hue(a)} 34%,#efe5d4)"/><g fill="none" stroke-linecap="round" stroke-width="12"><path d="M52 40Q38 150 44 262M132 30Q120 150 128 262M224 26Q236 150 222 262M318 32Q334 150 320 258" stroke="#0002"/><path d="M84 34Q74 150 82 250M176 28Q180 150 176 250M272 28Q286 150 272 250M360 38Q372 150 364 250" stroke="#fff6"/></g><path d="M6 14Q200 -6 394 14L394 26Q200 8 6 26Z" fill="#fff5"/></svg>`;

  // A work on the wall: under a sheet (private), framed (has a picture) or as a sculpture of its icon.
  const work = (a) => {
    if (isPrivate(a)) {
      return `<div class="wk"><button class="sh" style="--h:${hue(a)}" aria-pressed="false" aria-label="${T("Soulever le drap", "Lift the sheet")}"><span class="fr"><img src="${icon(a)}" alt="" draggable="false"></span>${sheet(a)}</button></div>`;
    }
    if (shot(a)) {
      return `<div class="wk"><span class="fw"><span class="fr" data-near="${id(a)}"><img data-src="${shot(a)}" alt="" draggable="false" onload="this.style.setProperty('--ar',Math.max(1.35,Math.min(2.2,this.naturalWidth/this.naturalHeight)))" ${orIcon(a)}></span></span></div>`;
    }
    const slices = Array.from({ length: 13 }, (_, i) => `<img src="${icon(a)}" alt="" draggable="false" style="--z:${i - 6}">`).join("");
    return `<div class="wk"><div class="ni" style="--h:${hue(a)}"><div class="sc">${slices}</div></div></div>`;
  };
  const gate = (r, d) => {
    const n = nextRoom(r, d);
    const small = n ? T(d > 0 ? "Salle suivante" : "Salle précédente", d > 0 ? "Next room" : "Previous room") : T("Retour", "Back");
    const view = n ? doorway(n.works[0], n.c) : doorway(APPS[0], "hubs");
    return `<article class="pn dr"><button class="gate" data-gate="${d}"><span><small>${small}</small><b>${n ? roomName(n.c) : T("Hall d’entrée", "Entrance hall")}</b></span>${view}</button></article>`;
  };
  const BARE_WALL = '<div class="pn"></div>'.repeat(2); // plain wall beyond the last door

  /* ---------- where the visitor is ---------- */

  let moving = stored("mv") === null ? !matchMedia("(prefers-reduced-motion:reduce)").matches : stored("mv") === "1";
  let room = null;    // current room, null = entrance hall
  let pos = 1;        // position along the wall: 0 = first door, 1..n = works, n + 1 = last door
  let goal = 1;       // where the visitor is heading
  let blob = 1;       // VoidBlob's position, he follows a little behind
  let shown = -1;     // work the controls currently describe
  let frame = 0, lastTime = 0, busy = false, dragged = false;
  let scale = 1, stageWidth = 1360, panel = 640;
  let query = "", tab = "windows";

  const address = (r, a) => `#/${r.os}/${r.c}${a ? `/${a.k}` : ""}`;
  // Browsers refuse too many address changes in a few seconds: the visit goes on without them.
  const setAddress = (url, isNew) => { try { history[isNew ? "pushState" : "replaceState"](null, "", url); } catch (_) {} };
  const fromAddress = () => {
    const h = location.hash.match(/^#\/([\w-]+)\/([\w-]+)(?:\/([\w-]+))?/);
    const r = h && ROOMS.find((x) => x.os === h[1] && x.c === h[2]);
    return r ? [r, Math.max(1, r.works.findIndex((a) => a.k === h[3]) + 1)] : [null, 1];
  };

  // The stage is drawn for 1360 × 756 (390 wide on phones), then scaled to the window.
  const resize = () => {
    const stage = $("#scene"), w = stage.clientWidth, h = stage.clientHeight, phone = innerWidth <= 760;
    scale = phone ? w / 390 : Math.max(0.72, Math.min(1.9, Math.min(w / 1360, h / 756)));
    stageWidth = w / scale;
    const height = h / scale;
    panel = phone ? 348 : 640;
    const set = (k, v) => $("#view").style.setProperty(k, v);
    set("--k", scale);
    set("--W", `${stageWidth}px`);
    set("--H", `${height}px`);
    set("--pw", `${panel}px`);
    set("--fh", `${phone ? Math.min(190, height * 0.457 - 160) : Math.min(400, height * 0.362)}px`);
    set("--mw", `${phone ? 272 : 500}px`);
    set("--gw", `${phone ? 230 : 330}px`);
    if (room) draw();
    else face(facing, true);
  };

  /* In the hall the visitor turns on the spot, towards the paintings of the side walls.
     Same measures as in museum.css: eye at 995 px, walls folded at 48°, paintings 236 px wide every 290 px. */
  const EYE = 995, FOLD = (48 * Math.PI) / 180;
  let facing = 0;                  // 0 = the doors, -1, -2… = left wall, 1, 2… = right wall
  let turn = 0, near = 0;          // current angle (degrees) and step forward (px)
  let mouseX = 0, mouseY = 0, lookX = 0, lookY = 0, turnFrame = 0, turnTime = 0;
  const isPhone = () => innerWidth <= 760;
  // One stop per painting on phones, one stop for the whole wall elsewhere.
  const stops = (side) => (isPhone() ? $$(`.sw.${side} button`).length : 1);
  const stance = (n) => {
    if (!n) return [0, 0];
    const half = $(".bw").offsetWidth / 2, along = 144 + 290 * (isPhone() ? Math.abs(n) - 1 : 1);
    const x = half + along * Math.cos(FOLD), z = EYE - along * Math.sin(FOLD);
    const zoom = isPhone() ? 1.27 : Math.max(1, Math.min(1.3, (stageWidth - 200) / 816));
    return [(Math.sign(n) * Math.atan2(x, z) * 180) / Math.PI, Math.hypot(x, z) - EYE / zoom];
  };
  const aim = () => {
    $("#hs").style.transform = `translateZ(${(EYE + near).toFixed(1)}px) rotateY(${turn.toFixed(3)}deg) translateZ(${-EYE}px) rotateY(${(lookX * 3.2).toFixed(3)}deg) rotateX(${(-lookY * 1.4).toFixed(3)}deg)`;
    $$("#hall .rope").forEach((r, i) => { // the ropes stand on the floor: they slide with the view
      const x = (stageWidth * 0.465 - 135) * (i ? 1 : -1), a = Math.atan(x / EYE) - (turn * Math.PI) / 180;
      r.style.visibility = Math.abs(a) > 1.3 ? "hidden" : "";
      r.style.transform = `translateX(${(EYE * Math.tan(Math.max(-1.3, Math.min(1.3, a))) - x).toFixed(1)}px)`;
    });
  };
  const turning = (time) => {
    turnFrame = 0;
    if (room) return;
    const [angle, step] = stance(facing), dt = Math.min(3, turnTime && time ? (time - turnTime) / 16.7 : 1);
    const k = 1 - Math.pow(0.91, dt), soft = 1 - Math.pow(0.92, dt);
    turnTime = time || 0;
    turn += (angle - turn) * k;
    near += (step - near) * k;
    lookX += (mouseX - lookX) * soft;
    lookY += (mouseY - lookY) * soft;
    const still = Math.abs(angle - turn) < 0.02 && Math.abs(step - near) < 0.2;
    if (still) [turn, near] = [angle, step];
    aim();
    if (!still || Math.abs(mouseX - lookX) + Math.abs(mouseY - lookY) > 0.002) turnFrame = requestAnimationFrame(turning);
    else turnTime = 0;
  };
  const face = (n, now) => {
    facing = Math.max(-stops("l"), Math.min(stops("r"), n));
    $("#hall").classList.toggle("aside", facing !== 0);
    const [left, right] = $$("#hall .tn"), wasOn = document.activeElement;
    left.disabled = facing === -stops("l");
    right.disabled = facing === stops("r");
    if (wasOn === left && left.disabled) right.focus({ preventScroll: true });
    if (wasOn === right && right.disabled) left.focus({ preventScroll: true });
    left.setAttribute("aria-label", facing === 1 ? T("Revenir face aux portes", "Back to the doors") : T("Regarder à gauche", "Look left"));
    right.setAttribute("aria-label", facing === -1 ? T("Revenir face aux portes", "Back to the doors") : T("Regarder à droite", "Look right"));
    if (now || !moving) {
      [turn, near] = stance(facing);
      aim();
    } else if (!turnFrame) turnFrame = requestAnimationFrame(turning);
  };

  const draw = () => {
    const radius = panel / 2 / Math.tan((10 * Math.PI) / 180), stops = room.works.length + 2, step = panel * 1.22;
    const panels = $$(".pn");
    panels.forEach((p, i) => {
      const d = i - 2 - pos, visible = Math.abs(d) < 2.9;
      p.style.display = visible ? "" : "none";
      if (!visible) return;
      p.style.transform = `translateZ(${radius}px) rotateY(${-d * 20}deg) translateZ(${-radius}px)`;
      p.style.setProperty("--d", d.toFixed(3));
      const img = $("img[data-src]", p);
      if (img && (Math.abs(d) < 1.6 || !isRemote(img.dataset.src))) {
        img.src = img.dataset.src;
        img.removeAttribute("data-src");
      }
    });
    $(".floor").style.setProperty("--p", pos.toFixed(3));
    $$("#room .prop").forEach((b) => {
      const x = (b.dataset.at - pos) * step;
      b.style.transform = `translateX(${x}px)`;
      b.style.visibility = Math.abs(x) > stageWidth ? "hidden" : "";
    });
    const pet = $("#room .blob"), half = stageWidth / 2;
    const x = (blob - pos) * step - Math.min(step * 0.62, half - (panel < 400 ? 40 : 110));
    pet.style.transform = `translateX(${Math.max(60 - half, Math.min(half - 60, x))}px)`;
    pet.classList.toggle("w", Math.abs(goal - blob) > 0.03 && moving);

    const n = Math.max(0, Math.min(stops - 1, Math.round(pos)));
    if (n === shown) return;
    shown = n;
    const a = room.works[n - 1];
    panels.forEach((p, i) => { p.inert = i - 2 !== n && !(p.classList.contains("dr") && Math.abs(i - 2 - n) === 1); });
    $("#wh").textContent = a ? `${n} ${T("sur", "of")} ${room.works.length}` : T("Entrer ?", "Go in?");
    if (a) watchVersions(panels[n + 2]);
    const nameOf = (d) => {
      const next = nextRoom(room, d);
      return room.works[n + d - 1]?.n || (next ? roomName(next.c) : T("Hall d’entrée", "Entrance hall"));
    };
    $("#pv").setAttribute("aria-label", `← ${nameOf(-1)}`);
    $("#nx").setAttribute("aria-label", `→ ${nameOf(1)}`);
    if (location.hash.startsWith("#/")) setAddress(address(room, a));
  };

  // Same walking speed at 60 or 144 Hz.
  const walk = (time) => {
    frame = 0;
    if (!room) return;
    if (!moving) {
      pos = blob = goal;
      draw();
      return;
    }
    const d = goal - pos, e = goal - blob, dt = Math.min(3, lastTime && time ? (time - lastTime) / 16.7 : 1);
    lastTime = time || 0;
    pos += d * (1 - Math.pow(0.88, dt));
    blob += Math.sign(e) * Math.min(Math.abs(e), dt * Math.max(0.012, Math.abs(e) * 0.055));
    if (Math.abs(d) < 0.002) pos = goal;
    if (Math.abs(e) < 0.01) blob = goal;
    draw();
    if (pos !== goal || blob !== goal) frame = requestAnimationFrame(walk);
    else lastTime = 0;
  };
  const go = (n) => {
    if (busy) return;
    if (n < 0 || n >= room.works.length + 2) {
      pass(n < 0 ? -1 : 1);
      return;
    }
    goal = n;
    if (!location.hash.startsWith("#/")) setAddress(address(room, room.works[n - 1]), true);
    if (Math.abs(goal - pos) > 5) pos = blob = goal - Math.sign(goal - pos) * 3;
    if (!moving) walk();
    else if (!frame) frame = requestAnimationFrame(walk);
  };

  // Decode the first pictures of the rooms next door, so that walking through the door stays smooth.
  const warmed = {};
  const warm = (r) => r?.works.slice(0, 3).forEach((a) => {
    const url = shot(a);
    if (!url || isRemote(url) || warmed[a.k]) return;
    const img = (warmed[a.k] = new Image());
    img.src = url;
    img.decode().catch(() => {});
  });

  const show = (r, n) => {
    cancelAnimationFrame(frame);
    frame = 0;
    room = r;
    shown = -1;
    $("#hall").hidden = !!r;
    $("#room").hidden = !r;
    if (!r) face(facing, true);
    if (r) {
      pos = goal = blob = n;
      $("#room").style.setProperty("--w", wall(r.c));
      $("#ring").innerHTML = BARE_WALL + gate(r, -1) + r.works.map((a) => `<article class="pn">${work(a)}${label(a)}</article>`).join("") + gate(r, 1) + BARE_WALL;
      const benches = r.works.length > 2 ? Math.floor(r.works.length / 3) : 0;
      $("#props").innerHTML = Array.from({ length: benches }, (_, i) => BENCH.replace("<svg", `<svg data-at="${i * 3 + 2.6}"`)).join("");
      $(".rn").innerHTML = (FLOORS[r.c] ? "" : `<span>${floorName(r.os)}</span>`) + `<b tabindex="-1">${esc(roomName(r.c))}</b>`;
      draw();
    }
    $$(".rs button").forEach((b) => {
      $("img", b)?.remove();
      if (r && ROOMS[b.dataset.room] === r) b.insertAdjacentHTML("beforeend", `<img src="${BLOB}" alt="${T("Tu es ici", "You are here")}">`);
    });
    setTimeout(() => {
      if (r) [-1, 1].forEach((d) => warm(nextRoom(r, d)));
      else OPEN_FLOORS.forEach((o) => warm(ROOMS.find((x) => x.os === o)));
    }, 300);
  };

  // Walk through a door: into room r at work n, or back to the hall (r = null).
  const enter = (r, n, door) => {
    if (busy) return;
    const arrive = () => {
      if (!r) facing = 0;
      setAddress(r ? address(r, r.works[n - 1]) : location.pathname + location.search, true);
      show(r, n);
      if (r) $(".rn b").focus({ preventScroll: true });
    };
    if (!moving || !door?.offsetWidth) {
      arrive();
      return;
    }
    busy = true;
    const cam = $("#cam"), veil = $("#veil"), box = door.getBoundingClientRect(), stage = $("#scene").getBoundingClientRect();
    cam.style.transformOrigin = `${(box.left + box.width / 2 - stage.left) / scale}px ${(box.top + box.height * 0.6 - stage.top) / scale}px`;
    veil.style.background = wall(r ? r.c : "hubs");
    const zoom = cam.animate([{ transform: "none" }, { transform: "scale(3.4)" }], { duration: 720, easing: "cubic-bezier(.55,0,.85,.5)", fill: "forwards" });
    veil.animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], { duration: 720, fill: "forwards" }).onfinish = () => {
      zoom.cancel();
      cam.style.transformOrigin = "50% 50%";
      busy = false;
      arrive();
      cam.animate([{ transform: "scale(1.14)" }, { transform: "none" }], { duration: 800, easing: "cubic-bezier(.1,.7,.2,1)" });
      veil.getAnimations().forEach((x) => x.cancel());
      veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520 });
    };
  };
  const pass = (d) => {
    const r = nextRoom(room, d), door = $(`[data-gate="${d}"]`);
    enter(r, r ? (d > 0 ? 1 : r.works.length) : 0, door && $(".in3", door));
  };
  const visit = (a, from) => {
    const r = roomOf(a), n = r.works.indexOf(a) + 1;
    scrollTo({ top: 0 });
    if (room === r) go(n);
    else enter(r, n, from);
  };
  const lookCloser = (a) => {
    const zoom = $("#zoom"), urls = a.shots === 2 ? [shot(a), `img/shots/${a.k}-2.webp`] : [shot(a)];
    zoom.style.setProperty("--w", wall(a.c));
    zoom.innerHTML = `<button class="x" data-close>${T("Fermer", "Close")}</button>
      <div class="im ${urls.length > 1 ? "two" : ""}">${urls.map((u) => `<span class="fr"><img src="${u}" alt="${T("Capture de", "Screenshot of")} ${esc(a.n)}"></span>`).join("")}</div>${label(a, true)}`;
    zoom.showModal();
    watchVersions(zoom);
  };

  /* ---------- list of all the works ---------- */

  const list = () => {
    const q = query.trim().toLowerCase();
    const found = q ? APPS.filter((a) => `${a.n} ${a.fr} ${a.en}`.toLowerCase().includes(q)) : onFloor(tab);
    $$(".tabs button").forEach((b) => b.setAttribute("aria-pressed", !q && b.dataset.tab === tab));
    $(".nt").innerHTML = q ? "" : NOTES[tab][lang === "en" ? 1 : 0].map((n) => `<p>${n}</p>`).join("");
    $("#list").innerHTML = group(found, q ? "os" : "c").map(([c, works]) => `<section class="rm"><h3>${esc(q ? floorName(c) : roomName(c))}</h3><div class="ls">${works.map((a) => `<button data-i="${id(a)}"><img src="${icon(a)}" alt="" loading="lazy"><span><b>${esc(a.n)}</b><span>${esc(desc(a))}</span></span></button>`).join("")}</div></section>`).join("")
      || `<p>${T("Aucun outil ne correspond.", "No tool matches.")}</p>`;
  };

  // #windows, #linux… open that floor's list; #support, #custom… scroll to the section.
  const toAnchor = () => {
    const h = location.hash.slice(1);
    if (OPEN_FLOORS.includes(h)) {
      tab = h;
      query = $("#q").value = "";
      list();
      $("#works").scrollIntoView();
    } else if (/^[\w-]+$/.test(h)) document.getElementById(h)?.scrollIntoView();
  };

  /* ---------- page ---------- */

  const render = () => {
    const pet = `<img src="${BLOB}" alt="" draggable="false">`;
    const petButton = (say) => `<button class="blob" data-pet aria-label="VoidBlob">${pet}${say ? `<span class="say">${say}</span>` : ""}</button>`;
    const motion = `<button class="mv" role="switch" aria-checked="${moving}">${T("Visite animée", "Animated visit")}<i></i></button>`;
    const sideWall = (s) => `<div class="wall sw ${s}">${SIDE_WALLS[s].map((k) => byKey(k)).filter(Boolean).map((a, i) => `<button data-i="${id(a)}" style="${s === "l" ? "right" : "left"}:${26 + i * 290}px">${picture(a)}<span>${esc(a.n)}</span></button>`).join("")}</div>`;
    const arch = (o) => {
      const works = onFloor(o), a = works.find((x) => x.k === DOOR_VIEW[o]) || works[0];
      return `<button class="arc" data-os="${o}"><span><b>${floorName(o)}</b><small>${count(works.length)}</small></span>${doorway(a, works[0].c)}</button>`;
    };
    const planRow = (o) => `<div class="fp"><h3>${floorName(o)}<small>${count(onFloor(o).length)}</small></h3><div class="rs">${ROOMS.filter((r) => r.os === o).map((r) => `<button data-room="${ROOMS.indexOf(r)}" style="--n:${r.works.length};--w:${wall(r.c)}">${esc(roomName(r.c))}<small>${count(r.works.length)}</small></button>`).join("")}</div></div>`;
    const inLang = (pair) => pair[lang === "en" ? 1 : 0];

    $("#app").innerHTML = `
<header class="top"><nav>
  <button class="me" data-hall>Mr-Aurevo-X</button>
  <a href="#plan">${T("Plan du musée", "Museum map")}</a>
  <a href="#custom">${T("Sur mesure", "Custom")}</a>
  <a href="#support">${T("Dons", "Donate")}</a>
  <a href="${GITHUB}">GitHub</a>
  <span class="langs" role="group" aria-label="Langue / Language"><button data-lang="fr" aria-pressed="${lang === "fr"}">FR</button><button data-lang="en" aria-pressed="${lang === "en"}">EN</button></span>
</nav></header>
<section id="scene" aria-label="${T("Le musée", "The museum")}"><div id="view"><div id="cam">
  <div id="hall">
    <div id="hs"><div class="cei"></div><div class="gl"></div>${sideWall("l")}${sideWall("r")}
      <div class="wall bw"><h1>Mr-Aurevo-X</h1><p>${T("Outils locaux et gratuits, sans compte", "Free local tools, no account")}</p><div class="arcs">${OPEN_FLOORS.map(arch).join("")}</div></div>
    </div>
    ${rope("l")}${rope("r")}${petButton(T("Choisis une porte.", "Pick a door."))}
    <button class="ar tn" data-turn="-1">←</button><button class="ar tn r" data-turn="1">→</button>${motion}
  </div>
  <div id="room" hidden>
    <div class="floor"></div><div id="ring"></div><div class="rn"></div>
    <button class="back" data-hall>Hall</button><div id="props"></div>${petButton("")}
    <button class="ar" id="pv">←</button><span id="wh" aria-live="polite"></span><button class="ar" id="nx">→</button>${motion}
  </div>
</div><div id="veil"></div></div></section>
<main>
<section class="pad" id="plan"><div class="mx"><h2>${T("Plan du musée", "Museum map")}</h2>${OPEN_FLOORS.map(planRow).join("")}
  <div class="hd" id="works"><h2>${T("Toutes les œuvres", "All the works")}</h2><div class="tabs">${OPEN_FLOORS.map((o) => `<button data-tab="${o}">${floorName(o)}</button>`).join("")}</div><input id="q" type="search" value="${esc(query)}" placeholder="${T("Chercher un outil", "Find a tool")}" aria-label="${T("Chercher un outil", "Find a tool")}"></div>
  <div class="nt"></div><div id="list"></div></div></section>
<section class="pad cust" id="custom"><div class="mx two"><div><h2>${T("Un outil sur mesure ?", "Need a custom tool?")}</h2><p>${inLang(CUSTOM)}</p><a class="btn" href="${esc(DISCORD)}">${T("En parler sur Discord", "Talk on Discord")}</a></div><div class="fr" aria-hidden="true">${T("Ici, le tien", "Yours, here")}</div></div></section>
<section class="pad don" id="support"><div class="mx two"><div><h2>${T("Dons en crypto", "Crypto donations")}</h2><p>${inLang(DONATE)}</p><a href="${esc(SAME_WALLETS)}">${T("Les mêmes adresses sur GitHub", "Same addresses on GitHub")}</a></div>
  <ul class="wallets">${WALLETS.map((w) => `<li><b>${esc(w.a)}</b><span>${esc(w.n)}</span><code>${esc(w.w)}</code><button data-copy="${esc(w.w)}">${T("Copier", "Copy")}</button></li>`).join("")}</ul></div></section>
</main>
<footer><div class="mx">Built by Claude/Cursor. Ideas &amp; QA by Mr-Aurevo-X. <a href="${GITHUB}/Mr-Aurevo-X.github.io">Source</a></div></footer>
<dialog id="zoom"></dialog>`;
    document.documentElement.lang = lang;
    $("#q").oninput = (e) => {
      query = e.target.value;
      list();
    };
    list();
    resize();
    show(room, goal);
  };

  const copy = async (button) => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.textContent = T("Copié", "Copied");
    } catch (_) {
      button.textContent = T("Échec", "Failed");
    }
    setTimeout(() => { button.textContent = T("Copier", "Copy"); }, 1400);
  };

  /* ---------- clicks, keyboard, drag ---------- */

  document.addEventListener("click", (e) => {
    const hit = (s) => e.target.closest(s);
    let t;
    if (dragged) { // the end of a drag is not a click
      dragged = false;
      if (hit("#scene")) {
        e.preventDefault();
        return;
      }
    }
    if ((t = hit("[data-os]"))) enter(ROOMS.find((r) => r.os === t.dataset.os), 1, $(".in3", t));
    else if ((t = hit("[data-gate]"))) pass(Number(t.dataset.gate));
    else if (hit("[data-hall]")) {
      scrollTo({ top: 0 });
      if (room) enter(null, 0);
      else face(0);
    } else if ((t = hit("[data-turn]"))) face(facing + Number(t.dataset.turn));
    else if ((t = hit("[data-near]"))) {
      if (!t.closest(".pn")?.inert) lookCloser(APPS[t.dataset.near]);
    } else if (hit("[data-close]")) $("#zoom").close();
    else if ((t = hit(".sh"))) t.setAttribute("aria-pressed", t.getAttribute("aria-pressed") !== "true");
    else if ((t = hit("[data-room]"))) {
      scrollTo({ top: 0 });
      enter(ROOMS[t.dataset.room], 1);
    } else if ((t = hit("[data-i]"))) visit(APPS[t.dataset.i], t.closest("#hall") && $(".fr", t));
    else if (hit("[data-pet]")) {
      const a = byKey("voidblob");
      if (a) visit(a);
    } else if ((t = hit("[data-tab]"))) {
      tab = t.dataset.tab;
      query = $("#q").value = "";
      list();
    } else if ((t = hit("[data-lang]"))) {
      lang = t.dataset.lang;
      store("lang", lang);
      render();
      $(`[data-lang="${lang}"]`).focus({ preventScroll: true });
    } else if ((t = hit("[data-copy]"))) copy(t);
    else if (hit("#pv")) go(goal - 1);
    else if (hit("#nx")) go(goal + 1);
    else if (hit(".mv")) {
      moving = !moving;
      store("mv", moving ? 1 : 0);
      $$(".mv").forEach((m) => m.setAttribute("aria-checked", moving));
    }
  });

  document.addEventListener("keydown", (e) => {
    if (busy || e.target.id === "q" || $("#zoom").open || scrollY > innerHeight * 0.6) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (!room) {
      if (e.key === "ArrowRight") face(facing + 1);
      else if (e.key === "ArrowLeft") face(facing - 1);
      else if (e.key === "Escape") face(0);
    } else if (e.key === "ArrowRight") go(goal + 1);
    else if (e.key === "ArrowLeft") go(goal - 1);
    else if (e.key === "Escape") enter(null, 0);
  });

  // Tab reaches a painting out of sight: turn towards it.
  document.addEventListener("focusin", (e) => {
    const b = !room && e.target.closest?.("#hs button");
    if (!b || !b.matches(":focus-visible")) return;
    const side = b.closest(".sw");
    face(side ? (side.classList.contains("l") ? -1 : 1) * (isPhone() ? $$("button", side).indexOf(b) + 1 : 1) : 0);
  });

  // Dragging in the hall turns the view; it stops at the nearest wall or painting.
  document.addEventListener("pointerdown", (e) => {
    if (!e.target.closest("#hall") || busy || e.button || e.target.closest(".ar,.mv")) return;
    dragged = false;
    const x0 = e.clientX, turn0 = turn, near0 = near, from = facing;
    const all = Array.from({ length: stops("l") + stops("r") + 1 }, (_, i) => i - stops("l"));
    const first = stance(all[0])[0], last = stance(all[all.length - 1])[0];
    let dx = 0;
    const move = (v) => {
      dx = v.clientX - x0;
      if (Math.abs(dx) < 6 && !dragged) return;
      dragged = true;
      cancelAnimationFrame(turnFrame);
      turnFrame = 0;
      turn = Math.max(first - 4, Math.min(last + 4, turn0 - (dx / scale / EYE) * (180 / Math.PI) * 1.5));
      near = near0;
      aim();
    };
    const up = () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      if (!dragged) return;
      const closest = all.reduce((a, b) => (Math.abs(stance(b)[0] - turn) < Math.abs(stance(a)[0] - turn) ? b : a));
      face(closest === from && Math.abs(dx) > 50 ? from - Math.sign(dx) : closest);
      setTimeout(() => { dragged = false; }, 0);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
  });

  document.addEventListener("pointerdown", (e) => {
    const area = e.target.closest("#room");
    if (!area) return;
    dragged = false;
    if (busy || e.button || e.target.closest(".ct,.ar,.back,.blob,.mv")) return;
    const x0 = e.clientX, pos0 = pos, goal0 = goal;
    let dx = 0;
    cancelAnimationFrame(frame);
    frame = 0;
    const move = (v) => {
      dx = v.clientX - x0;
      if (Math.abs(dx) < 6 && !dragged) return;
      dragged = true;
      area.classList.add("g");
      pos = Math.max(-0.35, Math.min(room.works.length + 1.35, pos0 - dx / scale / panel));
      draw();
    };
    const up = (v) => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      area.classList.remove("g");
      if (!dragged) { // a click beside the current work walks to its neighbour
        const side = (v.clientX - innerWidth / 2) / scale / panel;
        if (!v.target.closest?.("[data-gate]")) go(Math.abs(side) > 0.5 ? Math.max(0, Math.min(room.works.length + 1, goal0 + Math.sign(side))) : goal0);
        return;
      }
      const from = Math.round(pos0), to = Math.round(pos);
      go(Math.abs(dx) > 60 && to === from ? from - Math.sign(dx) : to); // a swipe on a door walks through it
      setTimeout(() => { dragged = false; }, 0);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
  });

  // In the hall, the view follows the mouse a little.
  document.addEventListener("pointermove", (e) => {
    if (room || !moving || e.pointerType === "touch") return;
    mouseX = (e.clientX / innerWidth) * 2 - 1;
    mouseY = (e.clientY / innerHeight) * 2 - 1;
    if (!turnFrame && !dragged) turnFrame = requestAnimationFrame(turning);
  });

  addEventListener("resize", resize);
  // Browser back and forward: rooms are pages of the visit.
  addEventListener("popstate", () => {
    if (busy) return;
    if (location.hash && !location.hash.startsWith("#/")) {
      toAnchor();
      return;
    }
    const [r, n] = fromAddress();
    if ($("#zoom").open) $("#zoom").close();
    if (r !== room) show(r, n);
    else if (r) go(n);
  });

  /* ---------- opening ---------- */

  [room, goal] = fromAddress();
  render();
  catalogue.remove();
  window.museumReady = true;
  toAnchor();
}

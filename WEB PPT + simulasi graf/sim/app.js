/* Simulasi graf prasyarat kurikulum TI FT UNY 2025.
   Data: window.KURIKULUM dari scripts/07_export_web.py. Tanpa pustaka eksternal. */
(() => {
  const D = window.KURIKULUM;
  const $ = (s) => document.querySelector(s);
  const el = (tag, attrs = {}, html = "") => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (html) e.innerHTML = html;
    return e;
  };
  const svgEl = (tag, attrs = {}) => {
    const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    return e;
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0); // sama dengan urutan string Python

  const N = Object.fromEntries(D.nodes.map((n) => [n.kode, n]));
  const KONS = { wajib: ["Mata kuliah wajib", "var(--wajib)"], software: ["Pilihan Software Dev.", "var(--rpl)"], jaringan: ["Pilihan Jaringan", "var(--jaringan)"], multimedia: ["Pilihan Multimedia", "var(--multimedia)"], umum: ["Pilihan umum", "var(--sky)"] };
  // tipe mata kuliah: warna + bentuk + ikon (sama dengan legenda di slide 6)
  const TIPE = {
    wajib: { label: "Wajib prodi", bentuk: "circle", warna: "#EAF7FB" },
    mku: { label: "MKU wajib", bentuk: "square", warna: "#8FA9C4" },
    lapangan: { label: "MK lapangan (Praktik Industri, KKN)", bentuk: "hex", warna: "#B794F6" },
    wajibkons: { label: "Pilihan wajib konsentrasi", bentuk: "star" },
    pilkons: { label: "Pilihan konsentrasi", bentuk: "circle" },
    umum: { label: "Pilihan umum", bentuk: "circle", warna: "#B5E2F1" },
  };
  const tipeOf = (n) => n.pilihan
    ? (["*1)", "*2)", "*3)"].includes(n.penanda) ? "wajibkons" : n.konsentrasi === "umum" ? "umum" : "pilkons")
    : /^MW[KU]/.test(n.kode) ? "mku" : /^MLK/.test(n.kode) ? "lapangan" : "wajib";
  const warnaOf = (n) => TIPE[tipeOf(n)].warna || KONS[n.konsentrasi][1];
  const labelOf = (n) => TIPE[tipeOf(n)].label + (n.pilihan && n.konsentrasi !== "umum" ? " · " + D.konsentrasi[n.konsentrasi].label : "");
  // [tag, atribut] bentuk berpusat di (0,0) dengan "jari-jari" r
  function bentuk(kind, r) {
    const poly = (k, f) => Array.from({ length: k }, (_, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / k, q = f(i); return `${(q * Math.cos(a)).toFixed(1)},${(q * Math.sin(a)).toFixed(1)}`; }).join(" ");
    if (kind === "square") return ["rect", { x: -r * 0.9, y: -r * 0.9, width: r * 1.8, height: r * 1.8, rx: 2 }];
    if (kind === "hex") return ["polygon", { points: poly(6, () => r * 1.12) }];
    if (kind === "star") return ["polygon", { points: poly(10, (i) => (i % 2 ? r * 0.62 : r * 1.45)) }];
    return ["circle", { r }];
  }
  const bentukSVG = (n, r, extra = "") => { const [t, a] = bentuk(TIPE[tipeOf(n)].bentuk, r); return `<${t} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(" ")} fill="${warnaOf(n)}" class="sh ${tipeOf(n)}" ${extra}/>`; };
  const RANK = { rendah: 0, sedang: 1, tinggi: 2 };
  const SUMBER = { A_nama: "A · urutan nama MK", B_rps_tfidf: "B · kemiripan isi RPS (TF-IDF)", C_kurasi_rps: "C · kurasi dengan bukti RPS" };
  const sumberLabel = (s) => (SUMBER[s.replace("+warisan_praktik", "")] || s) + (s.includes("warisan") ? " (diwarisi praktik)" : "");
  const succ = {}, pred = {};
  D.nodes.forEach((n) => { succ[n.kode] = []; pred[n.kode] = []; });
  D.edges.forEach((e) => { succ[e.dari].push(e); pred[e.ke].push(e); });

  /* ---------- header stats ---------- */
  const isoCount = D.nodes.filter((n) => !succ[n.kode].length && !pred[n.kode].length).length;
  $("#stats").innerHTML = [
    ["Mata kuliah (simpul)", D.nodes.length],
    ["Prasyarat (sisi)", D.edges.length],
    ["Siklus", "0 · DAG"],
    ["Jalur kritis", D.longest_path_sks_total + " SKS"],
  ].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");

  /* ---------- tabs ---------- */
  document.querySelectorAll(".tabs button").forEach((b) =>
    b.addEventListener("click", () => showTab(b.dataset.tab)));
  function showTab(t) {
    document.querySelectorAll(".tabs button").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === t));
    document.querySelectorAll(".tab").forEach((s) => (s.hidden = s.id !== "tab-" + t));
    window.scrollTo(0, 0);
  }
  // tautan "pergi ke tab" di dalam teks (data-goto="sim", dst.)
  document.addEventListener("click", (ev) => {
    const a = ev.target.closest("[data-goto]");
    if (!a) return;
    ev.preventDefault();
    if (a.dataset.kons) setKons(a.dataset.kons);
    if (a.dataset.view) { $("#f-konsentrasi").value = a.dataset.view; drawGraph(); }
    showTab(a.dataset.goto);
  });

  /* ---------- mode sederhana / lanjutan ---------- */
  function setMode(m) {
    document.body.classList.toggle("simple", m === "simple");
    document.querySelectorAll(".mode button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === m));
    try { localStorage.setItem("mode", m); } catch (e) { /* abaikan */ }
  }
  document.querySelectorAll(".mode button").forEach((b) => (b.onclick = () => setMode(b.dataset.mode)));
  setMode((() => { try { return localStorage.getItem("mode") || "simple"; } catch (e) { return "simple"; } })());

  /* =====================================================================
     TAB 1 — GRAF
     ===================================================================== */
  const svg = $("#graph");
  const tip = $("#tip");
  let pinned = null;

  function filters() {
    return {
      kons: $("#f-konsentrasi").value, kmin: RANK[$("#f-keyakinan").value],
      ukuran: $("#f-ukuran").value, jalur: $("#f-jalur").value, iso: $("#f-isolasi").checked,
    };
  }

  function visibleSets(f) {
    let nodes = D.nodes.filter((n) => {
      if (f.kons === "semua") return true;
      if (f.kons === "wajib") return !n.pilihan;
      return !n.pilihan || n.konsentrasi === f.kons || n.konsentrasi === "umum";
    });
    const ids = new Set(nodes.map((n) => n.kode));
    const edges = D.edges.filter((e) => ids.has(e.dari) && ids.has(e.ke) && RANK[e.keyakinan] >= f.kmin);
    if (!f.iso) {
      const used = new Set(edges.flatMap((e) => [e.dari, e.ke]));
      nodes = nodes.filter((n) => used.has(n.kode));
    }
    return { nodes, edges };
  }

  function layout(nodes, edges) {
    // kolom = semester; urutan dalam kolom: wajib dulu, lalu per konsentrasi, lalu heuristik barycenter
    const cols = {};
    nodes.forEach((n) => (cols[n.semester] ||= []).push(n.kode));
    const grpOrder = { wajib: 0, umum: 1, rpl: 2, jaringan: 3, multimedia: 4 };
    const pos = {};
    const setPos = () => Object.values(cols).forEach((c) => c.forEach((k, i) => (pos[k] = i)));
    Object.values(cols).forEach((c) => c.sort((a, b) => grpOrder[N[a].konsentrasi] - grpOrder[N[b].konsentrasi] || cmp(a, b)));
    setPos();
    const nb = {};
    nodes.forEach((n) => (nb[n.kode] = []));
    edges.forEach((e) => { nb[e.ke].push(e.dari); nb[e.dari].push(e.ke); });
    for (let it = 0; it < 6; it++) {
      Object.values(cols).forEach((c) => {
        const bc = {};
        c.forEach((k) => { const ns = nb[k]; bc[k] = ns.length ? ns.reduce((s, x) => s + pos[x], 0) / ns.length : pos[k]; });
        c.sort((a, b) => grpOrder[N[a].konsentrasi] - grpOrder[N[b].konsentrasi] || bc[a] - bc[b]);
      });
      setPos();
    }
    return cols;
  }

  function drawGraph() {
    const f = filters();
    const { nodes, edges } = visibleSets(f);
    const cols = layout(nodes, edges);
    const colW = 148, rowH = 26, padX = 18, padY = 46;
    const maxRows = Math.max(...Object.values(cols).map((c) => c.length));
    const W = padX * 2 + colW * 8, H = padY + rowH * maxRows + 20;
    svg.innerHTML = "";
    ZP.setBase(W, H);
    const defs = svgEl("defs");
    defs.innerHTML = '<marker id="arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L8,4 L0,8 z"/></marker>';
    svg.appendChild(defs);

    const xy = {};
    for (let s = 1; s <= 8; s++) {
      const x = padX + (s - 1) * colW;
      svg.appendChild(svgEl("rect", { x: x - 6, y: 8, width: colW - 12, height: H - 16, rx: 8, class: "col-band" }));
      const t = svgEl("text", { x: x + 4, y: 28, class: "col-label" });
      t.textContent = `SEMESTER ${s}`;
      svg.appendChild(t);
      (cols[s] || []).forEach((k, i) => (xy[k] = [x + 14, padY + i * rowH + 10]));
    }

    const vals = nodes.map((n) => n[f.ukuran] || 0);
    const vmax = Math.max(...vals, 1e-9);
    const rad = (n) => 4.5 + 8 * Math.sqrt((n[f.ukuran] || 0) / vmax);

    const pathSet = new Set(), pathEdges = new Set();
    if (f.jalur) {
      const p = D[f.jalur];
      p.forEach((k) => pathSet.add(k));
      for (let i = 0; i + 1 < p.length; i++) pathEdges.add(p[i] + ">" + p[i + 1]);
    }

    const gE = svgEl("g"), gN = svgEl("g");
    svg.append(gE, gN);
    edges.forEach((e) => {
      const [x1, y1] = xy[e.dari], [x2, y2] = xy[e.ke];
      const r2 = rad(N[e.ke]);
      const sx = x1 + 104, dx = (x2 - r2 - 3 - sx) * 0.5;
      const p = svgEl("path", {
        d: `M${x1 + rad(N[e.dari])},${y1} C${sx},${y1} ${x2 - r2 - 3 - dx},${y2} ${x2 - r2 - 3},${y2}`,
        class: `edge ${e.keyakinan}` + (pathEdges.has(e.dari + ">" + e.ke) ? " path" : ""),
        "marker-end": "url(#arr)", "data-a": e.dari, "data-b": e.ke,
      });
      p.addEventListener("mousemove", (ev) => showTip(ev, `<b>${esc(N[e.dari].nama)}</b> → <b>${esc(N[e.ke].nama)}</b><br>${esc(sumberLabel(e.sumber))}<br>kemiripan ${e.bobot.toFixed(3)} · keyakinan ${e.keyakinan} · SPC ${e.spc}`));
      p.addEventListener("mouseleave", hideTip);
      gE.appendChild(p);
    });

    nodes.forEach((n) => {
      const [x, y] = xy[n.kode];
      const iso = !succ[n.kode].length && !pred[n.kode].length;
      const g = svgEl("g", { class: "node" + (iso ? " iso" : "") + (pathSet.has(n.kode) ? " path" : ""), "data-k": n.kode, transform: `translate(${x},${y})` });
      const [tag, at] = bentuk(TIPE[tipeOf(n)].bentuk, rad(n));
      const c = svgEl(tag, { ...at, fill: warnaOf(n), class: "sh " + tipeOf(n) });
      if (iso) c.setAttribute("fill-opacity", "0.45");
      const t = svgEl("text", { x: rad(n) + 5, y: 4 });
      t.textContent = n.nama.length > 19 ? n.nama.slice(0, 18) + "…" : n.nama;
      g.append(c, t);
      g.addEventListener("mouseenter", (ev) => { if (!pinned) focus(n.kode); showTip(ev, tipNode(n)); });
      g.addEventListener("mousemove", (ev) => showTip(ev, tipNode(n)));
      g.addEventListener("mouseleave", () => { hideTip(); if (!pinned) unfocus(); });
      g.addEventListener("click", (ev) => { ev.stopPropagation(); pinned = pinned === n.kode ? null : n.kode; pinned ? (focus(n.kode), detail(n.kode)) : closeDetail(); });
      gN.appendChild(g);
    });
    svg.onclick = closeDetail;
    if (pinned && xy[pinned]) focus(pinned); else closeDetail();
    drawLegend();
  }

  // ---------------------------------------------------------------- zoom, geser, cari (peta mata kuliah)
  const ZP = (() => {
    let base = null, v = null, moved = false, drag = null, sized = false;
    const EMBED = !!new URLSearchParams(location.search).get("embed");
    const defMode = () => (EMBED ? "lebar" : "semua");
    const wrap = svg.parentElement;
    svg.classList.add("zp");
    const apply = () => svg.setAttribute("viewBox", `${v.x} ${v.y} ${v.w} ${v.h}`);
    const ratio = () => { const r = svg.getBoundingClientRect(); return r.width ? r.height / r.width : 0.55; };
    function fit(mode) {
      if (!base) return;
      const ar = ratio();
      if (mode === "semua") { let w = base.W, h = w * ar; if (h < base.H) { h = base.H; w = h / ar; } v = { x: (base.W - w) / 2, y: 0, w, h }; }
      else v = { x: 0, y: 0, w: base.W, h: base.W * ar };
      apply();
    }
    function setBase(W, H) {
      const changed = !base || base.W !== W || base.H !== H;
      base = { W, H };
      if (changed || !v) fit(defMode()); else apply();
    }
    function zoom(f, cx, cy) {
      if (!v) return;
      const r = svg.getBoundingClientRect();
      const px = cx == null ? 0.5 : (cx - r.left) / r.width, py = cy == null ? 0.5 : (cy - r.top) / r.height;
      const nw = Math.min(base.W * 2.5, Math.max(base.W / 6, v.w / f)), k = nw / v.w;
      v = { x: v.x + px * v.w * (1 - k), y: v.y + py * v.h * (1 - k), w: nw, h: v.h * k };
      apply();
    }
    function center(k, minScale) {
      const g = svg.querySelector(`.node[data-k="${k}"]`);
      if (!g || !v) return;
      const m = /translate\(([-\d.]+),([-\d.]+)\)/.exec(g.getAttribute("transform"));
      if (minScale && v.w > base.W / minScale) { const ar = v.h / v.w; v.w = base.W / minScale; v.h = v.w * ar; }
      v.x = +m[1] - v.w * 0.4; v.y = +m[2] - v.h / 2; apply();
    }
    svg.addEventListener("wheel", (e) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY); }, { passive: false });
    svg.addEventListener("pointerdown", (e) => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, vx: v.x, vy: v.y, id: e.pointerId }; moved = false; });
    svg.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      if (!moved) { moved = true; svg.setPointerCapture(drag.id); svg.classList.add("grab"); hideTip(); }
      const s = v.w / svg.getBoundingClientRect().width;
      v.x = drag.vx - dx * s; v.y = drag.vy - dy * s; apply();
    });
    const end = () => { drag = null; svg.classList.remove("grab"); };
    svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end);
    svg.addEventListener("click", (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    svg.addEventListener("dblclick", (e) => { e.preventDefault(); zoom(1.6, e.clientX, e.clientY); });
    new ResizeObserver(() => {
      if (!v || !svg.getBoundingClientRect().width) return;
      if (!sized) { sized = true; fit(defMode()); } else { v.h = v.w * ratio(); apply(); }
    }).observe(svg);

    const tab = $("#tab-graf");
    if (EMBED) tab.classList.add("nopanel", "nohow");
    const bar = document.createElement("div");
    bar.className = "zp-bar";
    bar.innerHTML = `<button data-a="panel" title="Tampilkan/sembunyikan pengaturan & legenda">☰ Pengaturan</button>
      <input type="search" list="zp-list" placeholder="Cari mata kuliah…" aria-label="Cari mata kuliah"><datalist id="zp-list">${D.nodes.map((n) => `<option value="${esc(n.nama)}">`).join("")}</datalist>
      <span class="sep"></span>
      <button data-a="out" title="Perkecil" aria-label="Perkecil">−</button><button data-a="in" title="Perbesar" aria-label="Perbesar">+</button>
      <button data-a="lebar" title="Penuhi lebar">Pas lebar</button><button data-a="semua" title="Tampilkan seluruh peta">Semua</button>
      <button data-a="how" title="Cara membaca peta">?</button>`;
    wrap.insertBefore(bar, wrap.firstChild);
    const hint = document.createElement("div");
    hint.className = "zp-hint";
    hint.textContent = "Scroll = zoom · seret = geser · klik dua kali = perbesar · klik mata kuliah = detail";
    wrap.appendChild(hint);
    const syncBtn = () => { bar.querySelector('[data-a="panel"]').classList.toggle("on", !tab.classList.contains("nopanel")); bar.querySelector('[data-a="how"]').classList.toggle("on", !tab.classList.contains("nohow")); };
    syncBtn();
    bar.addEventListener("click", (e) => {
      const a = e.target.closest("button")?.dataset.a;
      if (!a) return;
      if (a === "in") zoom(1.35); else if (a === "out") zoom(1 / 1.35);
      else if (a === "lebar" || a === "semua") fit(a);
      else if (a === "panel" || a === "how") { tab.classList.toggle(a === "panel" ? "nopanel" : "nohow"); syncBtn(); }
    });
    bar.querySelector("input").addEventListener("change", (e) => {
      const q = e.target.value.trim().toLowerCase();
      const n = D.nodes.find((x) => x.nama.toLowerCase() === q) || D.nodes.find((x) => x.nama.toLowerCase().includes(q));
      if (!n) return;
      if (!svg.querySelector(`.node[data-k="${n.kode}"]`)) { $("#f-konsentrasi").value = "semua"; $("#f-konsentrasi").dispatchEvent(new Event("change")); }
      pinned = n.kode; focus(n.kode); detail(n.kode); center(n.kode, 1.4);
    });
    return { setBase, fit, zoom, center };
  })();

  const tipNode = (n) => `<b>${esc(n.nama)}</b><br>Semester ${n.semester} · ${n.sks} SKS · ${labelOf(n)}<br>` +
    (n.blocking ? `Kalau gagal: ${n.blocking} mata kuliah lain ikut tertunda` : "Tidak ada mata kuliah lain yang bergantung padanya");
  function showTip(ev, html) { tip.innerHTML = html; tip.hidden = false; tip.style.left = ev.clientX + 14 + "px"; tip.style.top = ev.clientY + 12 + "px"; }
  function hideTip() { tip.hidden = true; }

  function closure(k, dir) {
    const out = new Set(), st = [k];
    while (st.length) {
      const v = st.pop();
      (dir === "up" ? pred[v].map((e) => e.dari) : succ[v].map((e) => e.ke)).forEach((w) => { if (!out.has(w)) { out.add(w); st.push(w); } });
    }
    return out;
  }
  function focus(k) {
    const up = closure(k, "up"), down = closure(k, "down");
    svg.classList.add("focus");
    svg.querySelectorAll(".node").forEach((g) => {
      const x = g.dataset.k;
      g.classList.toggle("on", x === k || up.has(x) || down.has(x));
      g.classList.toggle("self", x === k);
    });
    svg.querySelectorAll(".edge").forEach((p) => {
      const a = p.dataset.a, b = p.dataset.b;
      const isUp = (b === k || up.has(b)) && up.has(a);
      const isDown = (a === k || down.has(a)) && down.has(b);
      p.classList.toggle("on", isUp || isDown);
      p.classList.toggle("up", isUp);
      p.classList.toggle("down", isDown);
    });
  }
  function unfocus() {
    svg.classList.remove("focus");
    svg.querySelectorAll(".on,.self,.up,.down").forEach((x) => x.classList.remove("on", "self", "up", "down"));
  }

  function closeDetail() { pinned = null; unfocus(); $("#detail").hidden = true; }

  function detail(k) {
    const n = N[k];
    const up = closure(k, "up"), down = [...closure(k, "down")].sort((a, b) => N[a].semester - N[b].semester);
    const inPlan = SIMNOW && SIMNOW.info[k];
    const r1 = inPlan ? simulate(SIMNOW, [k]) : null;
    const sim = r1 && { semester_lulus: r1.grad, keterlambatan: r1.grad - 8 };
    const li = (arr) => arr.length ? "<ul>" + arr.join("") + "</ul>" : '<p class="muted">—</p>';
    const koreq = D.korequisit.find((p) => p.teori === k || p.praktik === k);
    $("#detail").hidden = false;
    $("#detail").innerHTML = `
      <button class="close" id="close-detail" aria-label="Tutup">×</button>
      <span class="badge" style="background:${warnaOf(n)}">${labelOf(n)}</span>
      <h2>${esc(n.nama)}</h2>
      <div class="sub">${k} · Semester ${n.semester} (${n.semester % 2 ? "gasal" : "genap"}) · ${n.sks} SKS${n.nama_en ? " · <i>" + esc(n.nama_en) + "</i>" : ""}</div>
      <div class="story">
        <p class="${down.length ? "warn" : "okay"}">${down.length
          ? `Kalau tidak lulus mata kuliah ini, <b>${down.length} mata kuliah lain ikut tertunda</b> (${n.blocking_sks} SKS), karena mata kuliah itu membutuhkan materi dari sini.`
          : "Tidak ada mata kuliah lain yang bergantung pada mata kuliah ini."}</p>
        <p>${pred[k].length
          ? `Sebaiknya sudah lulus dulu: <b>${pred[k].map((e) => esc(N[e.dari].nama)).join(", ")}</b>.`
          : "Tidak perlu lulus mata kuliah tertentu dulu."}</p>
        ${sim ? `<p class="${sim.keterlambatan ? "warn" : "okay"}">Menurut simulasi (konsentrasi ${esc(D.konsentrasi[kons].label)}), kalau gagal di sini kamu ${sim.keterlambatan
          ? `<b>baru lulus di semester ${sim.semester_lulus}</b>, mundur ${sim.keterlambatan} semester.`
          : "<b>masih bisa lulus di semester 8</b>, asalkan langsung mengulang di kesempatan berikutnya."}</p>` : ""}
        <p class="src">Panah prasyarat ini perkiraan dari isi RPS, bukan aturan resmi kampus.</p>
      </div>
      <dl class="kv adv">
        <dt>SKS tertahan bila gagal</dt><dd>${n.blocking_sks} SKS (${n.blocking} MK)</dd>
        <dt>Rantai terpanjang (delay)</dt><dd>${n.delay_sks} SKS (${n.delay} MK)</dd>
        <dt>Kompleksitas struktural</dt><dd>${n.kompleksitas_sks}</dd>
        <dt>Slack semester</dt><dd>${n.slack}</dd>
        <dt>PageRank terbalik (berbobot)</dt><dd>${n.pagerank_rev_w.toFixed(4)}</dd>
        <dt>Betweenness</dt><dd>${n.betweenness.toFixed(4)}</dd>
        ${sim ? `<dt>Simulasi (${esc(D.konsentrasi[kons].label)}): lulus bila gagal</dt><dd>Smt ${sim.semester_lulus} (+${sim.keterlambatan})</dd>` : ""}
      </dl>
      <h3 class="adv">Prasyarat langsung</h3>
      <div class="adv">${li(pred[k].map((e) => `<li>${esc(N[e.dari].nama)} <span class="src">· ${e.keyakinan}, ${esc(sumberLabel(e.sumber).split(" · ")[0])}</span></li>`))}</div>
      <h3>${down.length ? `Yang ikut tertunda (${down.length})` : ""}</h3>
      ${down.length ? li(down.map((x) => `<li>${esc(N[x].nama)} <span class="src">· smt ${N[x].semester}</span></li>`)) : ""}
      ${koreq ? `<p class="src">Diambil bersamaan dengan: ${esc(N[koreq.teori === k ? koreq.praktik : koreq.teori].nama)} (pasangan teori–praktik).</p>` : ""}
      <p>${n.punya_rps ? `<a href="${n.rps_url}" target="_blank" rel="noopener">Buka RPS resmi ↗</a>` : '<span class="muted">RPS tidak tersedia di situs prodi.</span>'}</p>
      ${inPlan ? `<button class="btn" id="go-sim">Coba simulasikan gagal di sini →</button>` : `<p class="src">Mata kuliah pilihan ini tidak ada di rencana konsentrasi ${esc(D.konsentrasi[kons].label)} saat ini (atur di tab "Rencana &amp; simulasi").</p>`}
      <p class="src adv">Ancestor: ${up.size} MK.</p>`;
    $("#close-detail").onclick = closeDetail;
    const b = $("#go-sim");
    if (b) b.onclick = () => { failedCek = new Set([k]); curSem = N[k].semester; runCek(); showTab("cek"); };
  }

  function drawLegend() {
    const STY = { tinggi: 'stroke="#0CCBD9" stroke-width="2.4"', sedang: 'stroke="#7FD6E6" stroke-width="1.6"', rendah: 'stroke="#8FB0CC" stroke-width="1.6" stroke-dasharray="4 3"' };
    const line = (cls, label) => `<div><svg width="30" height="8"><line x1="0" y1="4" x2="30" y2="4" ${STY[cls]}/></svg>${label}</div>`;
    $("#legend").innerHTML =
      `<b>Tipe mata kuliah</b>` + Object.entries(TIPE).map(([k, t]) => {
        const fake = { kode: k === "mku" ? "MWK" : k === "lapangan" ? "MLK" : "INF", pilihan: /kons|umum/.test(k), penanda: k === "wajibkons" ? "*1)" : "", konsentrasi: k === "umum" ? "umum" : "software" };
        const [tag, at] = bentuk(t.bentuk, 6.5);
        const ex = k === "pilkons" || k === "wajibkons" ? ` <small class="muted">(warna = konsentrasi)</small>` : "";
        return `<div><svg width="20" height="20" viewBox="-10 -10 20 20" class="lg-sh"><${tag} ${Object.entries(at).map(([a, v]) => `${a}="${v}"`).join(" ")} fill="${warnaOf(fake)}" class="sh ${k}"/></svg>${t.label}${ex}</div>`;
      }).join("") +
      `<div class="lg-kons">${["software", "jaringan", "multimedia"].map((k) => `<span><i style="background:${KONS[k][1]}"></i>${D.konsentrasi[k].label}</span>`).join("")}</div>` +
      `<b style="display:block;margin-top:8px">Jenis panah</b>` +
      line("tinggi", "sangat yakin (dari nama, mis. Pemrograman 1 → 2)") + line("sedang", "cukup yakin (ada bukti di RPS)") + line("rendah", "perkiraan dari kemiripan isi RPS") +
      `<p class="simp" style="margin:8px 0 0">Simpul <b>besar</b> = banyak mata kuliah lain bergantung padanya. Simpul pucat = tidak punya panah.</p>` +
      `<p class="adv" style="margin:8px 0 0">Ukuran simpul ∝ metrik terpilih. Simpul pucat = tanpa sisi (${isoCount} MK).</p>`;
  }

  ["#f-konsentrasi", "#f-keyakinan", "#f-ukuran", "#f-jalur", "#f-isolasi"].forEach((s) => $(s).addEventListener("change", drawGraph));

  /* =====================================================================
     TAB 2 — RENCANA STUDI + SIMULASI
     (port 1:1 dari scripts/konsentrasi.py dan scripts/06_simulate.py)
     ===================================================================== */
  const UNITS = D.units;
  const UNIT_OF = {};
  UNITS.forEach((u) => u.kode.forEach((k) => (UNIT_OF[k] = u)));
  const ALOK = Object.fromEntries(Object.entries(D.alokasi).map(([s, v]) => [+s, v]));
  const PIL = new Set(D.nodes.filter((n) => n.pilihan).map((n) => n.kode));
  // prasyarat MK-pilihan dari setiap unit (aturan R11)
  const unitNeeds = (u) => [...new Set(D.edges.filter((e) => u.kode.includes(e.ke) && PIL.has(e.dari) && !u.kode.includes(e.dari)).map((e) => UNIT_OF[e.dari].id))];

  let kons = "software";
  let chosen = new Set(D.rencana_bawaan[kons]); // id unit yang dipilih (selain wajib konsentrasi)
  let failed = new Set();
  let curSem = 1; // tab "Cek mata kuliahku": semester mahasiswa saat ini
  let failedCek = new Set(); // tab "Cek mata kuliahku": MK yang dikhawatirkan (terpisah dari tab simulasi)

  const isWajibKons = (u) => u.wajib_konsentrasi && u.kelompok === kons;
  const available = (u) => u.kelompok === kons || u.kelompok === "umum";
  function planUnits() { return UNITS.filter((u) => available(u) && (isWajibKons(u) || chosen.has(u.id))); }
  function planCodes() { return planUnits().flatMap((u) => u.kode); }

  function buildSim(codes) {
    const inc = new Set(codes);
    const info = {};
    D.nodes.filter((n) => n.status === "Wajib" || inc.has(n.kode)).forEach((n) =>
      (info[n.kode] = { nama: n.nama, sem: n.semester, sks: n.sks, kx: n.kompleksitas_sks, pilihan: n.pilihan }));
    const pre = {};
    Object.keys(info).forEach((k) => (pre[k] = []));
    D.edges.forEach((e) => { if (info[e.dari] && info[e.ke]) pre[e.ke].push(e.dari); });
    return { info, pre };
  }

  function validate(info) {
    const msg = [];
    Object.entries(ALOK).forEach(([s, alok]) => {
      s = +s;
      const pil = Object.values(info).filter((v) => v.pilihan && v.sem === s).reduce((a, v) => a + v.sks, 0);
      const tot = Object.values(info).filter((v) => v.sem === s).reduce((a, v) => a + v.sks, 0);
      if (pil < alok) msg.push(`Smt ${s}: SKS pilihan ${pil} < alokasi ${alok}`);
      if (tot > D.batas_sks) msg.push(`Smt ${s}: beban ${tot} > ${D.batas_sks} SKS`);
    });
    D.edges.forEach((e) => { if (info[e.ke] && PIL.has(e.dari) && !info[e.dari]) msg.push(`${info[e.ke].nama} butuh MK pilihan ${N[e.dari].nama}`); });
    return msg;
  }

  function simulate(sim, gagal = [], batas = 24) {
    const { info, pre } = sim;
    const keys = Object.keys(info);
    const sisa = new Set(gagal), lulus = {}, riwayat = [];
    for (let t = 1; t <= 16; t++) {
      if (Object.keys(lulus).length === keys.length) break;
      const cand = keys.filter((k) => !(k in lulus) && info[k].sem % 2 === t % 2 && t >= info[k].sem && pre[k].every((p) => p in lulus && lulus[p] < t));
      cand.sort((a, b) => info[a].sem - info[b].sem || info[b].kx - info[a].kx || cmp(a, b));
      let beban = 0;
      for (const k of cand) {
        if (beban + info[k].sks > batas) continue;
        beban += info[k].sks;
        if (sisa.has(k)) { sisa.delete(k); riwayat.push([t, k, "gagal"]); }
        else { lulus[k] = t; riwayat.push([t, k, "lulus"]); }
      }
    }
    const done = Object.keys(lulus).length === keys.length;
    return { grad: done ? Math.max(...Object.values(lulus)) : null, lulus, riwayat };
  }

  function singleFail(sim) {
    const base = simulate(sim).lulus;
    return Object.entries(sim.info).map(([k, v]) => {
      const r = simulate(sim, [k]);
      const geser = Object.keys(r.lulus).filter((x) => r.lulus[x] !== base[x]);
      return { kode: k, nama: v.nama, pilihan: v.pilihan, semester: v.sem, sks: v.sks, semester_lulus: r.grad,
        keterlambatan: r.grad - 8, mk_bergeser: geser.length, daftar_bergeser: geser.map((x) => sim.info[x].nama).join("; ") };
    });
  }

  /* ---------- Langkah 1 & 2: konsentrasi dan MK pilihan ---------- */
  function setKons(k) {
    kons = k;
    chosen = new Set(D.rencana_bawaan[k]);
    failed = new Set([...failed].filter((x) => !PIL.has(x)));
    refreshPlan();
  }

  function toggleUnit(id, on) {
    on ? chosen.add(id) : chosen.delete(id);
    // lepas unit yang prasyarat pilihannya ikut dilepas (R11)
    let changed = true;
    while (changed) {
      changed = false;
      UNITS.forEach((u) => { if (chosen.has(u.id) && unitNeeds(u).some((id) => !(chosen.has(id) || isWajibKons(UNITS.find((x) => x.id === id))))) { chosen.delete(u.id); changed = true; } });
    }
    refreshPlan();
  }

  function renderPlan(sim) {
    const totalSks = Object.values(sim.info).reduce((a, v) => a + v.sks, 0);
    const cards = Object.entries(D.konsentrasi).map(([k, v]) =>
      `<button class="kons ${k === kons ? "on" : ""}" data-k="${k}" style="--c:${KONS[k][1]}"><b>${v.label}</b><small>${v.deskripsi}</small></button>`).join("");
    const msg = validate(sim.info);
    $("#plan").innerHTML = `
      <div class="plan-step"><span class="step">1</span><h3>Pilih konsentrasi <small>dipilih di semester 4; hanya memengaruhi mata kuliah pilihan semester 4–6</small></h3></div>
      <div class="kons-row">${cards}</div>
      <div class="plan-step"><span class="step">2</span><h3>Klik mata kuliah pilihan di graf <small>${Object.keys(sim.info).length} MK, ${totalSks} SKS dalam rencana · 59 MK wajib selalu diambil</small></h3>
        <button class="link" id="plan-reset">kembalikan rencana bawaan</button></div>
      <div class="pg-legend">
        <span><i class="lg on"></i>dipilih</span><span><i class="lg lock"></i>wajib konsentrasi (otomatis)</span>
        <span><i class="lg off"></i>belum dipilih</span><span><i class="lg need"></i>terkunci: pilih prasyaratnya dulu</span>
        <span><i class="lg wj"></i>bekal dari MK wajib</span><span class="muted">Arahkan kursor untuk melihat hubungan, klik untuk memilih/melepas.</span>
      </div>
      <div class="pgraph-wrap"><svg id="pgraph" role="group" aria-label="Graf mata kuliah pilihan per semester"></svg></div>
      <p class="plan-msg ${msg.length ? "bad" : "good"}" id="plan-msg">${msg.length ? "⚠ Rencana belum memenuhi aturan: " + msg.map(esc).join(" · ") : "✓ Rencana sudah memenuhi aturan: semua mata kuliah wajib dan wajib konsentrasi terambil, jumlah SKS pilihan cukup, dan tiap semester tidak lebih dari " + D.batas_sks + " SKS."}</p>`;
    $("#cek-kons").textContent = D.konsentrasi[kons].label;
    $("#plan").querySelectorAll(".kons").forEach((b) => (b.onclick = () => setKons(b.dataset.k)));
    $("#plan-reset").onclick = () => setKons(kons);
    drawPlanGraph(sim);
  }

  /* graf MK pilihan: kolom 0 = MK wajib yang menjadi bekal, kolom 1-3 = semester 4, 5, 6 */
  function drawPlanGraph(sim) {
    const svg = $("#pgraph");
    svg.innerHTML = "";
    const SEMS = Object.keys(ALOK).map(Number);
    const us = UNITS.filter(available);
    const uid = new Set(us.map((u) => u.id));
    const inPlan = (u) => isWajibKons(u) || chosen.has(u.id);
    // sisi antar-unit (pilihan -> pilihan) dan wajib -> unit
    const uu = new Map(), wu = new Map();
    D.edges.forEach((e) => {
      const b = UNIT_OF[e.ke];
      if (!b || !uid.has(b.id)) return;
      const a = UNIT_OF[e.dari];
      if (a) { if (uid.has(a.id) && a.id !== b.id) uu.set(a.id + ">" + b.id, [a.id, b.id]); }
      else if (!N[e.dari].pilihan) wu.set(e.dari + ">" + b.id, [e.dari, b.id]);
    });
    const needs = (u) => unitNeeds(u); // termasuk prasyarat pilihan dari konsentrasi lain
    const UN = (id) => UNITS.find((x) => x.id === id);
    const needName = (id) => UN(id).nama + (available(UN(id)) ? "" : ` (hanya ada di konsentrasi ${D.konsentrasi[UN(id).kelompok].label})`);
    const locked = (u) => !inPlan(u) && needs(u).some((a) => !inPlan(UNITS.find((x) => x.id === a)));

    const COLX = [0, 230, 500, 770], CW = 236, NH = 46, GAP = 10, TOP = 74, WW = 200;
    const pos = {};
    let H = 0;
    SEMS.forEach((s, ci) => {
      const col = us.filter((u) => u.semester === s).sort((a, b) =>
        isWajibKons(b) - isWajibKons(a) || (b.kelompok === kons) - (a.kelompok === kons) || cmp(a.nama, b.nama));
      col.forEach((u, i) => (pos[u.id] = [COLX[ci + 1], TOP + i * (NH + GAP)]));
      H = Math.max(H, TOP + col.length * (NH + GAP));
    });
    // kolom bekal: urut berdasarkan rata-rata posisi tujuan (barycenter) agar panah tidak banyak bersilang
    const wj = [...new Set([...wu.values()].map(([a]) => a))];
    const bary = (k) => { const ys = [...wu.values()].filter(([a]) => a === k).map(([, b]) => pos[b][1] + (COLX.indexOf(pos[b][0]) * 3)); return ys.reduce((x, y) => x + y, 0) / ys.length; };
    wj.sort((a, b) => bary(a) - bary(b) || N[a].semester - N[b].semester);
    const WH = 30;
    wj.forEach((k, i) => (pos[k] = [COLX[0], TOP + i * WH]));
    H = Math.max(H, TOP + wj.length * WH) + 10;
    const W = COLX[3] + CW;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.style.maxWidth = W + "px";

    // header kolom + meter SKS
    const head = svgEl("g", { class: "pg-head" });
    head.innerHTML = `<text x="0" y="18" class="ph-t">BEKAL DARI MK WAJIB</text><text x="0" y="38" class="ph-s">semester 1–4, sudah pasti diambil</text>` +
      SEMS.map((s, ci) => {
        const x = COLX[ci + 1];
        const pil = Object.values(sim.info).filter((v) => v.pilihan && v.sem === s).reduce((a, v) => a + v.sks, 0);
        const tot = Object.values(sim.info).filter((v) => v.sem === s).reduce((a, v) => a + v.sks, 0);
        const ok = pil >= ALOK[s] && tot <= D.batas_sks;
        const wajib = tot - pil;
        const sc = (v) => (CW - 10) * Math.min(v, D.batas_sks) / D.batas_sks;
        return `<text x="${x}" y="18" class="ph-t">SEMESTER ${s}</text>
          <text x="${x + CW - 10}" y="18" text-anchor="end" class="ph-ok ${ok ? "good" : "bad"}">${ok ? "✓ sesuai" : "⚠ belum sesuai"}</text>
          <text x="${x}" y="38" class="ph-s">pilihan ${pil} SKS (min. ${ALOK[s]}) · total ${tot}/${D.batas_sks}</text>
          <rect x="${x}" y="47" width="${CW - 10}" height="8" rx="4" class="bar-bg"/>
          <rect x="${x}" y="47" width="${sc(wajib)}" height="8" rx="4" class="bar-w"/>
          <rect x="${x + sc(wajib)}" y="47" width="${Math.max(0, sc(tot) - sc(wajib))}" height="8" class="bar-p ${tot > D.batas_sks ? "over" : ""}"/>
          <line x1="${x + sc(wajib + ALOK[s])}" x2="${x + sc(wajib + ALOK[s])}" y1="43" y2="59" class="bar-min"/>`;
      }).join("");
    svg.appendChild(head);

    const gE = svgEl("g"), gN = svgEl("g");
    svg.append(gE, gN);
    const anchorR = (k) => uid.has(k) ? [pos[k][0] + WW + 16, pos[k][1] + NH / 2] : [pos[k][0] + 8 + 6 + Math.min(150, N[k].nama.length * 6.2) + 6, pos[k][1] + 10];
    const anchorL = (k) => [pos[k][0] - 2, pos[k][1] + NH / 2];
    const edge = (a, b, cls) => {
      const [x1, y1] = anchorR(a), [x2, y2] = anchorL(b), dx = Math.max(30, (x2 - x1) * 0.45);
      const p = svgEl("path", { d: `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`, class: "pe " + cls, "data-a": a, "data-b": b, "marker-end": "url(#parr)" });
      gE.appendChild(p);
    };
    svg.insertAdjacentHTML("afterbegin", '<defs><marker id="parr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L8,4 L0,8 z"/></marker></defs>');
    wu.forEach(([a, b]) => edge(a, b, "wu" + (inPlan(UNITS.find((x) => x.id === b)) ? " live" : "")));
    uu.forEach(([a, b]) => edge(a, b, "uu" + (inPlan(UNITS.find((x) => x.id === a)) && inPlan(UNITS.find((x) => x.id === b)) ? " live" : "")));

    const wrap2 = (t, n) => { if (t.length <= n) return [t]; const cut = t.lastIndexOf(" ", n); const i = cut > 8 ? cut : n; const rest = t.slice(i).trim(); return [t.slice(0, i), rest.length > n ? rest.slice(0, n - 1) + "…" : rest]; };
    // simpul MK wajib (bekal)
    wj.forEach((k) => {
      const [x, y] = pos[k];
      const live = [...wu.values()].some(([a, b]) => a === k && inPlan(UNITS.find((u) => u.id === b)));
      const g = svgEl("g", { class: "pw" + (live ? " live" : ""), "data-k": k, transform: `translate(${x},${y})` });
      const nm = N[k].nama.length > 24 ? N[k].nama.slice(0, 23) + "…" : N[k].nama;
      g.innerHTML = `<circle cx="7" cy="10" r="6"/><text x="19" y="14">${esc(nm)}</text>`;
      g.addEventListener("mouseenter", (ev) => { hl(k); showTip(ev, `<b>${esc(N[k].nama)}</b><br>MK wajib semester ${N[k].semester}<br>Menjadi bekal untuk: ${esc([...wu.values()].filter(([a]) => a === k).map(([, b]) => UNITS.find((u) => u.id === b).nama).join(", "))}`); });
      g.addEventListener("mousemove", (ev) => showTip(ev, tip.innerHTML));
      g.addEventListener("mouseleave", () => { hideTip(); unhl(); });
      gN.appendChild(g);
    });
    // simpul unit pilihan
    us.forEach((u) => {
      const [x, y] = pos[u.id];
      const wk = isWajibKons(u), on = inPlan(u), lk = locked(u);
      const st = wk ? "lock" : on ? "on" : lk ? "need" : "off";
      const g = svgEl("g", { class: `pu ${st}`, "data-k": u.id, transform: `translate(${x},${y})`, tabindex: wk ? -1 : 0, role: "button", "aria-pressed": on, style: `--c:${u.kelompok === "umum" ? "var(--sky)" : KONS[kons][1]}` });
      const ln = wrap2(u.nama, 30);
      const sub = `${u.sks} SKS${u.kode.length > 1 ? " · teori+praktik" : ""}${u.kelompok === "umum" ? " · umum" : ""}`;
      g.innerHTML = `<rect width="${WW + 16}" height="${NH}" rx="10"/>
        <text class="ic" x="12" y="${NH / 2 + 5}">${wk ? "🔒" : on ? "✓" : lk ? "⨯" : "+"}</text>
        <text class="nm" x="30" y="${ln.length > 1 ? 17 : 21}">${ln.map((l, i) => `<tspan x="30" dy="${i ? 13 : 0}">${esc(l)}</tspan>`).join("")}</text>
        <text class="sb" x="30" y="${ln.length > 1 ? 41 : 36}">${sub}</text>`;
      const tipU = () => {
        const nd = needs(u).map(needName);
        const fw = [...wu.values()].filter(([, b]) => b === u.id).map(([a]) => N[a].nama);
        const lanjut = [...uu.values()].filter(([a]) => a === u.id).map(([, b]) => UNITS.find((x) => x.id === b).nama);
        return `<b>${esc(u.nama)}</b><br>Semester ${u.semester} · ${u.sks} SKS · ${u.kelompok === "umum" ? "pilihan umum" : "pilihan " + D.konsentrasi[kons].label}` +
          (fw.length ? `<br>Bekal: ${esc(fw.join(", "))}` : "") + (nd.length ? `<br>Butuh MK pilihan: <b>${esc(nd.join(", "))}</b>` : "") +
          (lanjut.length ? `<br>Membuka: ${esc(lanjut.join(", "))}` : "") +
          `<br><i>${wk ? "Wajib untuk konsentrasi ini, otomatis diambil." : lk ? "Terkunci: pilih dulu " + esc(nd.join(", ")) + "." : on ? "Klik untuk melepas." : "Klik untuk memilih."}</i>`;
      };
      g.addEventListener("mouseenter", (ev) => { hl(u.id); showTip(ev, tipU()); });
      g.addEventListener("mousemove", (ev) => showTip(ev, tipU()));
      g.addEventListener("mouseleave", () => { hideTip(); unhl(); });
      const act = () => {
        if (wk) return flash(`${u.nama} wajib untuk konsentrasi ${D.konsentrasi[kons].label}, jadi tidak bisa dilepas.`);
        if (lk) return flash(`${u.nama} terkunci. Prasyaratnya: ${needs(u).map(needName).join(", ")}.`);
        hideTip(); toggleUnit(u.id, !chosen.has(u.id));
      };
      g.addEventListener("click", act);
      g.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); act(); } });
      gN.appendChild(g);
    });

    function hl(k) {
      const near = new Set([k]);
      svg.querySelectorAll(".pe").forEach((p) => {
        const on = p.dataset.a === k || p.dataset.b === k;
        p.classList.toggle("hot", on);
        if (on) { near.add(p.dataset.a); near.add(p.dataset.b); }
      });
      svg.classList.add("focus");
      svg.querySelectorAll(".pu, .pw").forEach((n) => n.classList.toggle("near", near.has(n.dataset.k)));
    }
    function unhl() { svg.classList.remove("focus"); svg.querySelectorAll(".hot, .near").forEach((n) => n.classList.remove("hot", "near")); }
    function flash(text) {
      const m = $("#plan-msg");
      m.textContent = "ℹ " + text; m.className = "plan-msg info";
      clearTimeout(flash.t); flash.t = setTimeout(() => renderPlan(SIMNOW), 3500);
    }
  }

  /* ---------- Langkah 3: skenario gagal ---------- */
  function presets() {
    const wk = UNITS.filter((u) => isWajibKons(u));
    const p5 = wk.find((u) => u.semester === 5);
    return [
      ["Gagal Pemrograman 1 (smt 1)", ["INF60202"]],
      ["Gagal Metodologi Penelitian (smt 4)", ["MKK60301"]],
      ["Gagal Capstone Project (smt 6)", ["INF60371"]],
      ["Gagal Basis Data + Jaringan Komputer (smt 3)", ["INF60223", "INF60221"]],
      [`Gagal ${p5.nama} (wajib konsentrasi, smt 5)`, p5.kode],
      ["Semester berat: gagal 4 MK di smt 6", ["INF60270", "INF60256", "INF60355", "INF60280"]],
    ];
  }
  function renderPresets() {
    const P = presets();
    $("#presets").innerHTML = P.map((p, i) => `<button class="btn ghost" data-i="${i}">${esc(p[0])}</button>`).join("");
    $("#presets").querySelectorAll("button").forEach((b) => (b.onclick = () => { failed = new Set(P[b.dataset.i][1]); refreshPlan(); }));
  }
  $("#reset").onclick = () => { failed = new Set(); refreshPlan(); };
  $("#cap").oninput = () => { $("#cap-val").textContent = $("#cap").value; runSim(); };
  $("#cari").oninput = () => renderPick(buildSim(planCodes()));

  function renderPick(sim) {
    const q = $("#cari").value.toLowerCase();
    const list = Object.entries(sim.info).filter(([k, v]) => v.nama.toLowerCase().includes(q) || k.toLowerCase().includes(q));
    let html = "", cur = 0;
    list.sort((a, b) => a[1].sem - b[1].sem || a[1].pilihan - b[1].pilihan || cmp(a[1].nama, b[1].nama)).forEach(([k, v]) => {
      if (v.sem !== cur) { cur = v.sem; html += `<div class="grp">Semester ${cur}</div>`; }
      html += `<label><input type="checkbox" value="${k}" ${failed.has(k) ? "checked" : ""}> ${esc(v.nama)}${v.pilihan ? ' <em class="tag-u">pilihan</em>' : ""} <span class="sks">${v.sks}</span></label>`;
    });
    $("#picklist").innerHTML = html || '<p class="muted" style="padding:8px">Tidak ditemukan.</p>';
    $("#picklist").querySelectorAll("input").forEach((c) => (c.onchange = () => { c.checked ? failed.add(c.value) : failed.delete(c.value); runSim(); }));
  }

  /* ---------- Langkah 1 & 2 untuk mahasiswa: semester sekarang + MK yang dikhawatirkan ---------- */
  function renderStart(sim, cap) {
    const base = simulate(sim, [], cap).lulus;
    const list = Object.entries(sim.info).filter(([, v]) => v.sem === curSem)
      .sort((a, b) => a[1].pilihan - b[1].pilihan || b[1].kx - a[1].kx || cmp(a[1].nama, b[1].nama));
    const semBtns = [1, 2, 3, 4, 5, 6, 7, 8].map((s) =>
      `<button class="sem-btn ${s === curSem ? "on" : ""}" data-s="${s}">${s}<small>${s % 2 ? "gasal" : "genap"}</small></button>`).join("");
    const courses = list.map(([k, v]) => {
      const r = simulate(sim, [k], cap);
      const d = r.grad == null ? null : r.grad - 8;
      const ikut = Object.keys(r.lulus).filter((x) => x !== k && r.lulus[x] !== base[x]).length;
      const risk = d == null ? `<span class="risk bad">tidak bisa selesai</span>`
        : d > 0 ? `<span class="risk bad">● bikin telat ${d} semester</span>`
        : ikut ? `<span class="risk mid">● ${ikut} MK lain ikut geser, tetap lulus tepat waktu</span>`
        : `<span class="risk ok">● aman, tidak berdampak ke MK lain</span>`;
      return `<button class="course ${failedCek.has(k) ? "on" : ""}" data-k="${k}" aria-pressed="${failedCek.has(k)}">
        <span class="tick">${failedCek.has(k) ? "✕" : ""}</span><span class="c-body"><b>${esc(v.nama)}</b>
        <small>${v.sks} SKS${v.pilihan ? " · mata kuliah pilihan" : ""}</small>${risk}</span></button>`;
    }).join("");
    const lain = [...failedCek].filter((k) => sim.info[k].sem !== curSem);
    $("#start").innerHTML = `
      <div class="plan-step"><span class="step">1</span><h3>Kamu sekarang semester berapa?</h3></div>
      <div class="sem-row">${semBtns}</div>
      <div class="plan-step"><span class="step">2</span><h3>Klik mata kuliah semester ${curSem} yang kamu khawatirkan tidak lulus
        <small>boleh lebih dari satu · klik lagi untuk membatalkan</small></h3>
        ${failedCek.size ? '<button class="link" id="start-reset">hapus semua pilihan</button>' : ""}</div>
      <p class="hint" style="margin:0 0 8px">Label warna adalah perkiraan kalau <b>hanya</b> mata kuliah itu yang tidak lulus:
        <span class="risk ok">● aman</span> <span class="risk mid">● ada yang bergeser</span> <span class="risk bad">● bikin telat lulus</span></p>
      <div class="course-grid">${courses}</div>
      ${lain.length ? `<p class="hint">Juga dipilih dari semester lain: ${lain.map((k) => `<button class="pill-x" data-k="${k}">${esc(sim.info[k].nama)} (smt ${sim.info[k].sem}) ✕</button>`).join(" ")}</p>` : ""}`;
    $("#start").querySelectorAll(".sem-btn").forEach((b) => (b.onclick = () => { curSem = +b.dataset.s; runCek(); }));
    $("#start").querySelectorAll(".course, .pill-x").forEach((b) => (b.onclick = () => {
      const k = b.dataset.k; failedCek.has(k) ? failedCek.delete(k) : failedCek.add(k);
      runCek();
    }));
    const rs = $("#start-reset");
    if (rs) rs.onclick = () => { failedCek = new Set(); runCek(); };
  }

  function renderStory(sim, r, BASE, cap, failed, box) {
    if (!failed.size) { box.hidden = true; return; }
    const info = sim.info, sem = (t) => `semester ${t}`;
    const fl = [...failed].sort((a, b) => info[a].sem - info[b].sem);
    const ulang = fl.map((k) => {
      const t = r.lulus[k];
      if (t == null) return `<li><b>${esc(info[k].nama)}</b> tidak bisa diselesaikan dengan batas ${cap} SKS.</li>`;
      const tunggu = t - info[k].sem;
      return `<li><b>${esc(info[k].nama)}</b> (${sem(info[k].sem)}) diulang di <b>${sem(t)}</b>` +
        (tunggu === 2 ? `. Mata kuliah ini hanya dibuka di semester ${info[k].sem % 2 ? "gasal" : "genap"}, jadi kamu harus menunggu satu tahun.` :
         tunggu > 2 ? `. Harus menunggu lebih lama karena prasyaratnya juga tertunda atau beban semester sudah penuh.` : ".") + "</li>";
    }).join("");
    const geser = Object.keys(r.lulus).filter((k) => !failed.has(k) && r.lulus[k] !== BASE[k])
      .sort((a, b) => BASE[a] - BASE[b] || cmp(info[a].nama, info[b].nama));
    const gs = new Set(geser);
    const karenaPra = geser.filter((k) => sim.pre[k].some((p) => failed.has(p) || gs.has(p)));
    const karenaPenuh = geser.filter((k) => !karenaPra.includes(k));
    const li = (k) => `<li>${esc(info[k].nama)}: <s>${sem(BASE[k])}</s> → <b>${sem(r.lulus[k])}</b></li>`;
    const geserHtml = (karenaPra.length ? `<p><b>Ikut mundur karena prasyaratnya belum lulus</b> (mata kuliah ini membutuhkan mata kuliah yang diulang):</p><ul class="moves">${karenaPra.map(li).join("")}</ul>` : "") +
      (karenaPenuh.length ? `<p><b>Pindah karena semesternya jadi penuh</b> (mengulang menambah beban, padahal maksimal ${cap} SKS per semester, jadi ada mata kuliah yang digeser):</p><ul class="moves">${karenaPenuh.map(li).join("")}</ul>` : "") +
      (geser.length ? "" : `<p>Tidak ada mata kuliah lain yang ikut pindah jadwal.</p>`);
    const d = r.grad == null ? null : r.grad - 8;
    const akhir = d == null ? `<p class="warn">Dengan batas ${cap} SKS per semester, tidak semua mata kuliah bisa selesai.</p>`
      : d === 0 ? `<p class="okay"><b>Kabar baik:</b> kamu tetap bisa lulus di semester 8. Mata kuliah yang diulang masih muat karena semester 7 dan 8 bebannya ringan (12 dan 8 SKS). Syaratnya: langsung ulang di kesempatan pertama dan lulus.</p>`
      : `<p class="warn"><b>Kelulusan mundur ${d} semester</b> (lulus di semester ${r.grad}). Rantai mata kuliahnya terlalu panjang: setiap mengulang berarti menunggu setahun, dan mata kuliah sesudahnya ikut menunggu sampai melewati semester 8.</p>`;
    box.innerHTML = `<h3>Apa yang terjadi?</h3><ol class="what">${ulang}</ol>${geserHtml}${akhir}`;
    box.hidden = false;
  }

  let SIMNOW = null;
  function refreshPlan() {
    SIMNOW = buildSim(planCodes());
    failed = new Set([...failed].filter((k) => SIMNOW.info[k]));
    failedCek = new Set([...failedCek].filter((k) => SIMNOW.info[k]));
    renderPlan(SIMNOW);
    renderPresets();
    renderPick(SIMNOW);
    runSim();
    runCek();
    renderSingleFail();
  }

  function runSim() {
    showResult(SIMNOW, failed, +$("#cap").value, { v: "#verdict", s: "#story", t: "#timeline", cur: 0,
      kosong: "Sekarang coba gagalkan mata kuliah di panel kanan (langkah 3).", plan: "lihat langkah 2" });
  }
  function runCek() {
    renderStart(SIMNOW, D.batas_sks);
    showResult(SIMNOW, failedCek, D.batas_sks, { v: "#verdict-c", s: "#story-c", t: "#timeline-c", cur: curSem,
      kosong: "Sekarang klik mata kuliah yang kamu khawatirkan di langkah 2.", plan: "atur di tab Rencana &amp; simulasi" });
  }

  function showResult(sim, failed, cap, ui) {
    const info = sim.info, curSem = ui.cur;
    const r = simulate(sim, [...failed], cap);
    const BASE = simulate(sim, [], 24).lulus;
    const base = simulate(sim, [], cap);
    const nSem = Math.max(8, r.grad || 16);
    const moved = Object.keys(r.lulus).filter((k) => r.lulus[k] !== BASE[k]);
    const delay = r.grad == null ? null : r.grad - 8;
    const invalid = validate(info).length > 0;

    let why;
    if (r.grad == null) why = "Tidak semua MK dapat diselesaikan dalam 16 semester dengan batas SKS ini.";
    else if (!failed.size && base.grad === 8) why = `Jadwal normal konsentrasi <b>${D.konsentrasi[kons].label}</b>: semua mata kuliah lulus tepat waktu. ${ui.kosong}`;
    else if (!failed.size) why = `Dengan batas ${cap} SKS, jadwal normal pun tidak muat. Beberapa semester berisi lebih dari ${cap} SKS.`;
    else if (delay === 0) why = `${moved.length} mata kuliah pindah jadwal, tetapi semua masih muat di semester yang masih longgar (semester 7 dan 8 hanya 12 dan 8 SKS). Kelulusan tidak mundur.`;
    else {
      const last = Object.keys(r.lulus).filter((k) => r.lulus[k] === r.grad).map((k) => info[k].nama);
      why = `Yang paling akhir selesai: <b>${esc(last.join(", "))}</b>. Mata kuliah hanya dibuka setahun sekali (semester gasal saja atau genap saja), jadi mengulang berarti menunggu 2 semester, dan mata kuliah yang bergantung padanya ikut menunggu.`;
    }
    if (failed.size && r.grad != null) why = delay ? `Kelulusan mundur <b>${delay} semester</b>. Penjelasannya ada di kotak <b>Apa yang terjadi?</b> di bawah.` : `Tetap lulus tepat waktu. Penjelasannya ada di kotak <b>Apa yang terjadi?</b> di bawah.`;
    if (invalid) why = "⚠ Rencana mata kuliah pilihan belum memenuhi aturan (${ui.plan}). " + why;
    $(ui.v).innerHTML = `
      <div><div class="lbl">Perkiraan lulus di semester</div><div class="big ${delay ? "bad" : "good"}">${r.grad ?? "—"}</div></div>
      <div><div class="lbl">Terlambat (semester)</div><div class="big ${delay ? "bad" : "good"}">${delay == null ? "—" : "+" + delay}</div></div>
      <div><div class="lbl">MK yang jadwalnya berubah<br><small>(termasuk yang diulang)</small></div><div class="big">${moved.length}</div></div>
      <div class="why">${why}</div>`;

    const bySem = {};
    r.riwayat.forEach(([t, k, st]) => (bySem[t] ||= []).push([k, st]));
    let html = "";
    for (let t = 1; t <= nSem; t++) {
      const items = (bySem[t] || []).sort((a, b) => info[a[0]].pilihan - info[b[0]].pilihan);
      const load = items.reduce((s, [k]) => s + info[k].sks, 0);
      html += `<div class="sem ${t > 8 ? "extra" : ""} ${t === curSem ? "now" : t < curSem ? "past" : ""}">${t === curSem ? '<div class="here">kamu di sini</div>' : ""}<h4>Smt ${t} <span>${t % 2 ? "gasal" : "genap"} · ${load} SKS</span></h4>
        <div class="load ${load >= cap ? "full" : ""}"><b style="width:${Math.min(100, (100 * load) / cap)}%"></b></div>` +
        items.map(([k, st]) => {
          const cls = st === "gagal" ? "failed" : r.lulus[k] !== BASE[k] ? "moved" : info[k].pilihan ? "pil" : "";
          const nm = info[k].nama.length > 26 ? info[k].nama.slice(0, 25) + "…" : info[k].nama;
          return `<div class="chip ${cls}" title="${esc(info[k].nama)} · resmi smt ${info[k].sem}${info[k].pilihan ? " · MK pilihan" : ""}"><span>${esc(nm)}</span><small>${info[k].sks}</small></div>`;
        }).join("") + "</div>";
    }
    $(ui.t).innerHTML = html;
    renderStory(sim, r, BASE, cap, failed, $(ui.s));
  }

  /* =====================================================================
     TAB 3 — METRIK
     ===================================================================== */
  function cards(ts) {
    const top = (f) => [...D.nodes].sort((a, b) => b[f] - a[f])[0];
    const kx = top("kompleksitas_sks"), bl = top("blocking_sks"), pr = top("pagerank_rev_w");
    const late = ts.filter((s) => s.keterlambatan > 0);
    const names = (p) => p.map((k) => N[k].nama).join(" → ");
    $("#cards").innerHTML = [
      ["Kompleksitas tertinggi", kx.nama, `${kx.kompleksitas_sks} = ${kx.blocking_sks} SKS tertahan + rantai ${kx.delay_sks} SKS`],
      ["SKS tertahan terbanyak", bl.nama, `${bl.blocking_sks} SKS (${bl.blocking} MK) ikut tertahan bila gagal`],
      ["MK fondasi (PageRank terbalik)", pr.nama, `skor ${pr.pagerank_rev_w.toFixed(4)}, berbobot kemiripan RPS`],
      ["Jalur kritis berbobot SKS", names(D.longest_path_sks), `${D.longest_path_sks_total} SKS; terpanjang dalam jumlah MK: ${D.longest_path.length} MK`],
      ["Main path (SPC)", names(D.main_path), "Hummon & Doreian (1989); Batagelj (2003)"],
      ["Gagal tunggal yang memundurkan kelulusan", `${late.length} dari ${ts.length} MK (rencana ${D.konsentrasi[kons].label})`, late.map((s) => `${s.nama} (+${s.keterlambatan})`).join(", ")],
    ].map(([k, v, p]) => `<div class="card"><div class="k">${k}</div><div class="v">${esc(v)}</div><p>${esc(p)}</p></div>`).join("");
  }

  function table(id, cols, rows, sortKey, hot) {
    let key = sortKey, dir = -1;
    const t = $(id);
    const render = () => {
      const rs = [...rows].sort((a, b) => (typeof a[key] === "number" ? (a[key] - b[key]) : cmp(String(a[key]), String(b[key]))) * dir);
      t.innerHTML = "<thead><tr>" + cols.map(([k, l, n]) => `<th class="${n ? "n" : ""}" data-k="${k}">${l}${k === key ? (dir < 0 ? " ▾" : " ▴") : ""}</th>`).join("") + "</tr></thead><tbody>" +
        rs.map((r) => `<tr class="${hot && hot(r) ? "hot" : ""}">` + cols.map(([k, , n, w]) => `<td class="${n ? "n" : ""}${w ? " wrap" : ""}">${esc(typeof r[k] === "number" && !Number.isInteger(r[k]) ? r[k].toFixed(4) : r[k] ?? "")}</td>`).join("") + "</tr>").join("") + "</tbody>";
      t.querySelectorAll("th").forEach((th) => (th.onclick = () => { dir = key === th.dataset.k ? -dir : -1; key = th.dataset.k; render(); }));
    };
    render();
  }

  /* =====================================================================
     TAB 4 — DATA & ASUMSI
     ===================================================================== */
  function about() {
    const cnt = (f) => D.edges.filter(f).length;
    const src = (p) => cnt((e) => e.sumber.startsWith(p));
    $("#about").innerHTML = `
      <h2>Sumber data</h2>
      <ul>
        <li><span class="tag data">resmi</span> Struktur kurikulum (106 baris: 103 MK + 3 slot paket pilihan), di-scrape dari <a href="${D.sumber.kurikulum}" target="_blank" rel="noopener">${D.sumber.kurikulum}</a>. Jumlah SKS per semester cocok dengan rekap resmi (total 150).</li>
        <li><span class="tag data">resmi</span> ${D.sumber.jumlah_rps} RPS (PDF) dari tautan Google Drive di halaman yang sama. Kode MK, SKS, dan semester gasal/genap di setiap RPS cocok 100% dengan tabel kurikulum. Sembilan MK tidak punya RPS: KKN, Pengolahan Citra Digital (+praktik), Multimedia Interaktif (+praktik), Game Edukasi (+praktik), Riset Operasi, Praktik Sistem Komunikasi Optik.</li>
        <li><span class="tag asumsi">catatan audit</span> Keterangan halaman menyebut MKU = 16 SKS wajib (tanda *) + 2 SKS pilihan (tanda **). Di tabel, tanda ** tidak ada di baris mana pun, tanda * hanya ada di Pendidikan Kewarganegaraan dan KKN, dan MK berkode MWK + MWU berjumlah 14 SKS. Karena semua MKU berstatus wajib, hal ini tidak mengubah simulasi. Konsentrasi Jaringan hanya punya 3 SKS wajib konsentrasi (Software dan Multimedia 6 SKS) dan tidak punya pilihan khusus di semester 4.</li>
        <li><span class="tag asumsi">buatan</span> <b>Semua 94 RPS mengisi "Mata Kuliah Prasyarat: –".</b> Karena itu, setiap sisi di graf ini adalah <b>pemodelan kelompok</b>, bukan prasyarat resmi.</li>
      </ul>
      <h2>Cara sisi (prasyarat) dibuat</h2>
      <ol>
        <li><span class="tag">A · ${src("A_")} sisi</span> Urutan yang tersurat di nama MK (Pemrograman 1 → 2, Kalkulus Diferensial → Integral, Pemrograman Web → Aplikasi Web).</li>
        <li><span class="tag">B · ${src("B_")} sisi</span> Kemiripan isi RPS (deskripsi + CPMK + bahan kajian) dengan TF-IDF dan cosine similarity. Untuk setiap MK diambil ≤ 2 MK dari semester lebih awal dengan kemiripan ≥ 0,12. MK umum (MWK/MWU) tidak diberi sisi, dan MK wajib tidak boleh berprasyarat MK pilihan.</li>
        <li><span class="tag">C · ${src("C_")} sisi</span> Kurasi manual: ${D.kurasi.filter((k) => k.aksi === "hapus").length} sisi dihapus karena kemiripannya hanya dari kata umum, dan ${D.kurasi.filter((k) => k.aksi === "tambah").length} sisi ditambah karena RPS MK tujuan memang menyebut materi MK asal (tabel di bawah).</li>
        <li>MK praktik mewarisi prasyarat MK teorinya. ${D.korequisit.length} pasangan teori–praktik disimpan sebagai ko-requisit, bukan prasyarat.</li>
        <li>Keyakinan: <b>tinggi</b> = A; <b>sedang</b> = C atau kemiripan ≥ 0,20; <b>rendah</b> = sisanya.</li>
      </ol>
      <h2>Jenis graf dan metode</h2>
      <ul>
        <li><b>Berarah</b> (u → v: u harus lulus sebelum v) dan <b>asiklik</b>: setiap sisi maju ke semester yang lebih akhir, dan <code>nx.is_directed_acyclic_graph</code> terpenuhi.</li>
        <li><b>Berbobot</b>: bobot simpul = SKS (jalur kritis, SKS tertahan, kompleksitas); bobot sisi = kemiripan RPS (PageRank). Betweenness sengaja tanpa bobot karena kemiripan bukan jarak.</li>
        <li>Metrik: topological sort, blocking & delay factor dan kompleksitas struktural (Heileman dkk., 2018), PageRank graf terbalik (Stavrinides & Zuev, 2023), betweenness (Brandes, 2001), Search Path Count & main path (Hummon & Doreian, 1989; Batagelj, 2003).</li>
      </ul>
      <h2>Aturan simulasi kelulusan</h2>
      <ol>
        <li><span class="tag data">data</span> MK hanya dibuka di paritas semesternya (gasal/genap), sesuai kolom "Semester" di RPS.</li>
        <li>MK baru boleh diambil bila semua prasyaratnya lulus di semester sebelumnya, dan tidak lebih awal dari semester resminya.</li>
        <li><span class="tag asumsi">asumsi</span> Beban maksimum per semester 24 SKS (bisa diubah dengan slider).</li>
        <li><span class="tag asumsi">asumsi</span> MK yang gagal diulang pada kesempatan berikutnya. Prioritas: MK yang semester resminya lebih awal, lalu kompleksitas terbesar.</li>
        <li><span class="tag asumsi">asumsi</span> Ko-requisit teori–praktik tidak dipaksakan saat mengulang. Syarat minimal SKS untuk PI/KKN/TA tidak dimodelkan karena RPS tidak memuat angkanya.</li>
      </ol>
      <h2>Aturan rencana studi per konsentrasi</h2>
      <ol>
        <li><span class="tag data">data</span> Konsentrasi mengikuti penanda di halaman kurikulum: <code>*1)</code>/<code>***</code> Software Development, <code>*2)</code>/<code>****</code> Jaringan, <code>*3)</code>/<code>*****</code> Multimedia. <code>*1) *2) *3)</code> = pilihan <b>wajib</b> konsentrasi; tanpa penanda = pilihan umum.</li>
        <li>Semua 59 MK wajib prodi tetap diambil, dan MK pilihan wajib konsentrasi otomatis diambil.</li>
        <li><span class="tag asumsi">asumsi</span> Mahasiswa hanya melihat MK pilihan konsentrasinya sendiri dan MK pilihan umum.</li>
        <li><span class="tag asumsi">asumsi</span> Teori dan praktik bernama sama diambil berpasangan sebagai satu unit.</li>
        <li><span class="tag asumsi">asumsi</span> SKS pilihan per semester ≥ alokasi struktur (smt 4: 4, smt 5: 6, smt 6: 8) dan beban semester ≤ 24 SKS. Alokasi ini tidak bisa dipenuhi tepat, dan penyebab utamanya ada di kurikulum, bukan di asumsi kami:
          <ul>
            <li><b>Semester 5 (alokasi 6 SKS):</b> wajib konsentrasi bernilai 3 SKS (teori 1 + praktik 2), sedangkan semua pilihan lain di semester 5 bernilai 2 SKS dan tidak ada pilihan umum. Totalnya selalu ganjil (5 atau 7), jadi minimal 7 SKS. Ini berlaku untuk ketiga konsentrasi, sehingga total studi <b>minimal 151 SKS</b>, bukan 150.</li>
            <li><b>Semester 4 (alokasi 4 SKS):</b> hanya pas bila teori diambil tanpa praktiknya (mis. Sistem Pendukung Keputusan 3 + Cloud Computing teori 1). Karena kami mengasumsikan teori dan praktik diambil berpasangan, Software dan Multimedia memakai 5 SKS.</li>
          </ul>Hasilnya: Jaringan 151 SKS, Software dan Multimedia 152 SKS.</li>
        <li>MK pilihan yang prasyaratnya MK pilihan lain (mis. SPK → Artificial Intelligence, Sistem Pakar) hanya bisa dipilih bila prasyarat itu ikut dipilih.</li>
      </ol>
      <h2>Keterbatasan</h2>
      <ul>
        <li>Kemiripan teks ≠ ketergantungan materi. Ada sisi yang diharapkan tetapi tidak muncul (mis. Basis Data → Data Mining: RPS Data Mining tidak menyebut basis data).</li>
        <li>Graf jarang: ${isoCount} MK tanpa sisi (terutama MK umum dan MK tanpa RPS); rantai terpanjang hanya ${D.longest_path.length} MK, sehingga betweenness hampir nol.</li>
        <li>Hasil bergantung pada parameter (ambang 0,12; maks 2 prasyarat), yang dapat diubah di <code>scripts/04_build_edges.py</code>.</li>
      </ul>
      <h2>Log kurasi sisi</h2>
      <div class="table-wrap"><table id="t-kurasi"></table></div>`;
    table("#t-kurasi", [["aksi", "Aksi"], ["dari", "Dari"], ["ke", "Ke"], ["alasan", "Alasan", false, true], ["bukti", "Bukti", false, true]],
      D.kurasi.map((k) => ({ ...k, dari: N[k.dari].nama, ke: N[k.ke].nama })), "aksi");
  }

  function renderSingleFail() {
    const ts = singleFail(SIMNOW);
    cards(ts);
    $("#t-sim-title").textContent = `Uji gagal tunggal: setiap MK di rencana ${D.konsentrasi[kons].label} digagalkan satu per satu`;
    table("#t-sim", [["nama", "Mata kuliah gagal"], ["pilihan", "Pilihan?"], ["semester", "Smt", true], ["sks", "SKS", true], ["semester_lulus", "Lulus smt", true], ["keterlambatan", "Mundur", true], ["mk_bergeser", "MK bergeser", true], ["daftar_bergeser", "Yang bergeser", false, true]],
      ts.map((r) => ({ ...r, pilihan: r.pilihan ? "ya" : "" })), "keterlambatan", (r) => r.keterlambatan > 0);
  }

  /* =====================================================================
     BERANDA — ringkasan bahasa sehari-hari
     ===================================================================== */
  function home() {
    const wajib = D.nodes.filter((n) => !n.pilihan);
    const top = [...wajib].sort((a, b) => b.kompleksitas_sks - a.kompleksitas_sks)[0];
    const late = {};
    D.simulasi_tunggal.filter((r) => r.keterlambatan > 0).forEach((r) => (late[r.nama] = Math.max(late[r.nama] || 0, r.keterlambatan)));
    const nKons = Object.keys(D.konsentrasi).length;
    const safe = D.simulasi_tunggal.filter((r) => r.konsentrasi === "software" && !r.pilihan && r.keterlambatan === 0).length;
    const totalW = D.simulasi_tunggal.filter((r) => r.konsentrasi === "software" && !r.pilihan).length;
    const sksK = Object.keys(D.konsentrasi).map((k) => {
      const ids = new Set(D.rencana_bawaan[k]);
      const codes = UNITS.filter((u) => (u.wajib_konsentrasi && u.kelompok === k) || ids.has(u.id)).flatMap((u) => u.kode);
      return Object.values(buildSim(codes).info).reduce((a, v) => a + v.sks, 0);
    });
    // contoh mini: rantai terpanjang
    const chain = D.longest_path.map((k) => N[k]);
    const W = 640, gap = W / chain.length;
    const wrap = (t) => { const w = t.split(" "), out = [""]; w.forEach((x) => { if ((out.at(-1) + " " + x).trim().length > 13) out.push(x); else out[out.length - 1] = (out.at(-1) + " " + x).trim(); }); return out.filter(Boolean); };
    const mini = `<svg viewBox="0 0 ${W} 150" class="mini" role="img" aria-label="Contoh rantai prasyarat">
      <defs><marker id="arr2" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#0CCBD9"/></marker></defs>
      ${chain.map((n, i) => {
        const x = gap * i + gap / 2;
        const arrow = i < chain.length - 1 ? `<line x1="${x + 18}" y1="46" x2="${x + gap - 20}" y2="46" stroke="#0CCBD9" stroke-width="2.5" marker-end="url(#arr2)"/>` : "";
        return `${arrow}<g transform="translate(${x},46)">${bentukSVG(n, 17, 'stroke="#0CCBD9" stroke-width="3"')}</g>
          ${wrap(n.nama).map((ln, j) => `<text x="${x}" y="${88 + j * 17}" text-anchor="middle" font-size="15" font-weight="600">${esc(ln)}</text>`).join("")}
          <text x="${x}" y="${92 + wrap(n.nama).length * 17}" text-anchor="middle" font-size="13" fill="#B5E2F1">Semester ${n.semester}</text>`;
      }).join("")}</svg>`;
    $("#home").innerHTML = `
      <section class="hero">
        <div>
          <h2>Kurikulum itu seperti peta perjalanan</h2>
          <p>Program studi TI UNY punya <b>103 mata kuliah</b> yang tersebar di 8 semester. Sebagian mata kuliah membutuhkan materi dari mata kuliah sebelumnya, misalnya kamu perlu bisa <i>Pemrograman 1</i> sebelum belajar <i>Pemrograman 2</i>.</p>
          <p>Kami menggambar hubungan itu sebagai <b>peta</b> (dalam ilmu matematika disebut <b>graf</b>), lalu memakainya untuk menjawab satu pertanyaan: <b>kalau kamu tidak lulus satu mata kuliah, apakah kamu jadi telat lulus?</b></p>
        </div>
      </section>

      <h2>Cara membaca peta</h2>
      <div class="explain">
        ${mini}
        <ul class="keys">
          <li><span class="k-dot"></span><b>Lingkaran</b> = satu mata kuliah.</li>
          <li><span class="k-arrow">→</span><b>Panah</b> dari A ke B = A sebaiknya lulus dulu sebelum mengambil B.</li>
          <li><span class="k-chain">⋯</span>Panah-panah yang bersambung membentuk <b>rantai</b>. Kalau satu mata kuliah di rantai gagal, mata kuliah sesudahnya ikut tertunda.</li>
        </ul>
      </div>

      <h2>Apa yang kami temukan</h2>
      <div class="finds">
        <div class="find"><span class="num">1</span><h3>Paling berpengaruh: ${esc(top.nama)}</h3>
          <p>Kalau gagal di <b>${esc(top.nama)}</b> (semester ${top.semester}), ada <b>${top.blocking} mata kuliah lain</b> (${top.blocking_sks} SKS) yang ikut tertunda. Mata kuliah semester awal seperti ini adalah fondasi.</p></div>
        <div class="find"><span class="num">2</span><h3>Gagal satu mata kuliah biasanya belum bikin telat</h3>
          <p>Dari ${totalW} mata kuliah wajib, <b>${safe} di antaranya</b> masih bisa diulang tanpa memundurkan kelulusan, karena semester 7 dan 8 jadwalnya longgar. Syaratnya: langsung mengulang di kesempatan berikutnya.</p></div>
        <div class="find"><span class="num">3</span><h3>Hati-hati di akhir masa studi</h3>
          <p>Yang <b>pasti bikin telat</b> kalau gagal: ${Object.entries(late).map(([n, d]) => `<b>${esc(n)}</b> (+${d} semester)`).join(", ")}. Mata kuliah ini hanya dibuka setahun sekali dan ada di ujung rantai.</p></div>
        <div class="find"><span class="num">4</span><h3>Total SKS pasti lebih dari 150</h3>
          <p>Di semester 5, wajib konsentrasi bernilai 3 SKS dan semua pilihan lainnya 2 SKS, jadi jatah pilihan 6 SKS tidak bisa pas (paling sedikit 7). Rencana studi tiap konsentrasi jadi <b>${Math.min(...sksK)}–${Math.max(...sksK)} SKS</b>, di atas 150 SKS yang tertulis di halaman kurikulum.</p></div>
      </div>

      <h2>Coba sendiri</h2>
      <div class="cta">
        <a href="#" class="cta-card" data-goto="graf" data-view="wajib"><span class="step">1</span><b>Jelajahi peta mata kuliah</b><span>Arahkan kursor ke mata kuliah untuk melihat rantainya.</span></a>
        <a href="#" class="cta-card" data-goto="sim"><span class="step">2</span><b>Pilih konsentrasi</b><span>Software Development, Jaringan, atau Multimedia, lalu pilih mata kuliah pilihannya.</span></a>
        <a href="#" class="cta-card" data-goto="cek"><span class="step">3</span><b>Cek mata kuliahku</b><span>Pilih semestermu, klik mata kuliah yang kamu khawatirkan, dan lihat apakah kamu tetap lulus di semester 8.</span></a>
      </div>

      <h2>Istilah yang dipakai</h2>
      <dl class="glossary">
        <dt>SKS</dt><dd>Satuan Kredit Semester, ukuran beban satu mata kuliah. Total studi S1 TI: 150 SKS.</dd>
        <dt>Prasyarat</dt><dd>Mata kuliah yang sebaiknya lulus dulu sebelum mengambil mata kuliah lain.</dd>
        <dt>Semester gasal / genap</dt><dd>Gasal = semester 1, 3, 5, 7; genap = 2, 4, 6, 8. Setiap mata kuliah hanya dibuka di salah satunya, jadi mengulang berarti menunggu setahun.</dd>
        <dt>Mata kuliah wajib / pilihan</dt><dd>Wajib harus diambil semua mahasiswa. Pilihan dipilih sesuai konsentrasi (semester 4–6).</dd>
        <dt>Konsentrasi</dt><dd>Bidang peminatan: Software Development, Jaringan, atau Multimedia. Masing-masing punya mata kuliah pilihan wajib.</dd>
        <dt>Praktik</dt><dd>Mata kuliah praktikum yang berpasangan dengan mata kuliah teorinya.</dd>
        <dt>RPS</dt><dd>Rencana Pembelajaran Semester, dokumen resmi berisi materi tiap mata kuliah. Kami membaca ${D.sumber.jumlah_rps} RPS.</dd>
        <dt>Graf</dt><dd>Istilah matematika untuk "titik yang dihubungkan garis/panah". Di sini titik = mata kuliah, panah = prasyarat.</dd>
      </dl>

      <p class="note"><b>Catatan jujur:</b> kampus tidak menuliskan prasyarat resmi (di semua ${D.sumber.jumlah_rps} RPS, kolom prasyarat berisi "–"). Panah di peta ini adalah <b>perkiraan kami</b> dari isi RPS. Hasilnya cocok untuk gambaran umum, bukan pengganti arahan dosen pembimbing akademik. Rinciannya di tab <a href="#" data-goto="data">Sumber &amp; asumsi</a>.</p>`;
  }

  /* ---------- init ---------- */
  drawGraph();
  refreshPlan();
  home();
  table("#t-metrik", [["kode", "Kode"], ["nama", "Mata kuliah"], ["semester", "Smt", true], ["sks", "SKS", true], ["in_degree", "In", true], ["out_degree", "Out", true],
    ["blocking", "Blocking", true], ["blocking_sks", "Blocking SKS", true], ["delay", "Delay", true], ["delay_sks", "Delay SKS", true], ["kompleksitas_sks", "Kompleksitas SKS", true],
    ["slack", "Slack", true], ["betweenness", "Betweenness", true], ["pagerank_rev_w", "PageRank-rev (w)", true]], D.nodes, "kompleksitas_sks");
  about();

  // tautan langsung, mis. ?tab=cek&sem=6&gagal=INF60371 atau ?tab=graf&view=semua&jalur=main_path&pin=INF60202
  (() => {
    const q = new URLSearchParams(location.search);
    // mode tertanam di slide: ?embed=1 (tanpa judul) atau ?embed=bare (tanpa judul dan tab)
    if (q.get("embed")) document.body.classList.add("embed");
    if (q.get("embed") === "bare") document.body.classList.add("embed-bare");
    if (q.get("embed")) {
      const setNav = () => { const t = document.querySelector(".tab:not([hidden])"); if (t) document.documentElement.style.setProperty("--navh", Math.round(t.getBoundingClientRect().top + scrollY) + "px"); };
      setNav(); addEventListener("load", setNav); addEventListener("resize", setNav); setTimeout(setNav, 300);
      // panah kiri/kanan di dalam simulasi tetap memindah slide presentasi
      addEventListener("keydown", (e) => {
        if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || parent === window) return;
        if (["ArrowRight", "ArrowLeft", "PageDown", "PageUp", "Escape"].includes(e.key)) parent.postMessage({ deckKey: e.key }, location.origin);
      });
    }
    if (q.get("mode")) setMode(q.get("mode") === "adv" ? "adv" : "simple");
    if (q.get("kons") && D.konsentrasi[q.get("kons")]) setKons(q.get("kons"));
    if (q.get("view")) { $("#f-konsentrasi").value = q.get("view"); }
    if (q.get("jalur")) { $("#f-jalur").value = q.get("jalur"); }
    if (q.get("view") || q.get("jalur")) drawGraph();
    if (q.get("sem")) curSem = Math.min(8, Math.max(1, +q.get("sem") || 1));
    if (q.get("gagal")) failedCek = new Set(q.get("gagal").split(",").filter((k) => SIMNOW.info[k]));
    if (q.get("sem") || q.get("gagal")) runCek();
    if (q.get("tab")) showTab(q.get("tab"));
    const pin = q.get("pin");
    if (pin && N[pin]) { const g = document.querySelector(`#graph .node[data-k="${pin}"]`); if (g) { g.dispatchEvent(new MouseEvent("click", { bubbles: true })); setTimeout(() => ZP.center(pin, 1.3), 350); } }
  })();

  // dipakai untuk verifikasi kesetaraan dengan Python
  window.__SIM__ = { simulate, buildSim, validate, singleFail, planCodes, setKons, get kons() { return kons; } };
})();

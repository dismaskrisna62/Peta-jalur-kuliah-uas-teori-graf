/* Deck web Kelompok 7: slide sama dengan PPT + simulasi langsung (sim/) */
(() => {
  const IN = 96, PT = 96 / 72;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const C = { navy: "#033C73", navy2: "#0B4C8A", cyan: "#09D1D7", blue: "#02A2D7", dark: "#231F20", ice: "#EAF7FB",
    pale: "#E3F4F8", sky: "#B5E2F1", grey: "#8FA9C4", lav: "#B794F6", red: "#E85D5D", amber: "#F5B942",
    orange: "#F5A04A", green: "#2ECC9A", pink: "#F27BA5", muted: "#5B6B7C", white: "#FFFFFF" };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ------------------------------------------------------------------ isi kartu & daftar
  const fill = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };

  const ICON = {
    wajib: `<circle cx="20" cy="20" r="14" fill="${C.ice}" stroke="${C.cyan}" stroke-width="3"/>`,
    mku: `<rect x="8" y="8" width="24" height="24" rx="3" fill="${C.grey}" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/>`,
    lapangan: `<polygon points="20,6 33,13 33,27 20,34 7,27 7,13" fill="${C.lav}" stroke="#fff" stroke-width="2"/>`,
    wajibkons: `<polygon points="20,4 24.7,15 36,15.5 27,23 30,34.5 20,28 10,34.5 13,23 4,15.5 15.3,15" fill="${C.green}" stroke="#fff" stroke-width="2"/>`,
    pilkons: `<circle cx="14" cy="22" r="9" fill="${C.green}" stroke="#fff" stroke-width="1.5"/><circle cx="20" cy="14" r="9" fill="${C.amber}" stroke="#fff" stroke-width="1.5"/><circle cx="26" cy="22" r="9" fill="${C.pink}" stroke="#fff" stroke-width="1.5"/>`,
    umum: `<circle cx="20" cy="20" r="14" fill="${C.sky}" stroke="${C.cyan}" stroke-width="3"/>`,
  };
  const icon = (k, d = 120) => `<span style="flex:none;width:${d}px;height:${d}px;border-radius:50%;background:${C.navy};display:grid;place-items:center"><svg viewBox="0 0 40 40" width="${d * 0.6}" height="${d * 0.6}">${ICON[k]}</svg></span>`;

  fill("tipe-cards", [
    ["wajib", "Wajib prodi", "50 MK · 106 SKS", "Rantai prasyarat utama"],
    ["mku", "MKU wajib *", "7 MK · 14 SKS", "Tanpa panah prasyarat"],
    ["lapangan", "MK lapangan", "PI & KKN · 12 SKS", "Hanya di semester gasal"],
    ["wajibkons", "Wajib konsentrasi *1) *2) *3)", "3–6 SKS per konsentrasi", "Otomatis diambil"],
    ["pilkons", "Pilihan konsentrasi *** **** *****", "8 MK per konsentrasi", "Khusus satu konsentrasi"],
    ["umum", "Pilihan umum", "10 MK · 18 SKS", "Bebas, semester 4 & 6"],
  ].map(([k, a, b, c]) => `<div class="card white" style="padding:36px 34px;display:flex;flex-direction:column;gap:18px">
      <div class="row" style="gap:24px;align-items:center">${icon(k)}<div><p class="b t-navy" style="font-size:23px;line-height:1.05">${a}</p><p style="font-size:20px;margin-top:10px">${b}</p></div></div>
      <span class="pill" style="background:${C.pale};color:${C.navy};height:48px;font-size:19px">${c}</span></div>`).join(""));

  // tabel perbedaan
  const STY = { Ya: [C.cyan, C.navy], Tidak: ["#E9EEF2", C.muted], Sedikit: ["#FFE7A6", "#7A5300"], "Di ujung": ["#FFE7A6", "#7A5300"], Selalu: [C.red, "#fff"] };
  const cols = [["wajib", "Wajib prodi"], ["mku", "MKU"], ["lapangan", "Lapangan"], ["wajibkons", "Wajib konsentrasi"], ["pilkons", "Pilihan"]];
  const rows = [["Punya panah prasyarat?", ["Ya", "Tidak", "Tidak", "Ya", "Ya"]],
    ["Gagal → MK lain tertunda?", ["Ya", "Tidak", "Tidak", "Sedikit", "Tidak"]],
    ["Gagal → telat lulus?", ["Di ujung", "Tidak", "Selalu", "Tidak", "Tidak"]]];
  fill("cmp", `<div class="cmp" style="grid-template-columns:240px repeat(5,154px)">
    <span></span>${cols.map(([k, l]) => `<div style="justify-self:center;text-align:center">${icon(k, 106)}<p class="b t-navy" style="font-size:18px;margin-top:10px;line-height:1">${l}</p></div>`).join("")}
    ${rows.map(([q, v], i) => `<div style="grid-column:1/-1;display:grid;grid-template-columns:240px repeat(5,154px);align-items:center;background:${i % 2 ? "#fff" : C.pale};border-radius:14px;height:134px">
      <p class="q" style="font-size:20px">${q}</p>${v.map((x) => `<span class="v${x === "Selalu" || x === "Di ujung" ? " hl" : ""}" style="background:${STY[x][0]};color:${STY[x][1]};font-size:18px">${x}</span>`).join("")}</div>`).join("")}
    </div><p class="t-muted" style="font-size:18px;margin-top:22px;line-height:1.1">Di ujung = hanya Capstone Project dan Tugas Akhir (+2 semester). Sedikit = SPK → AI, Komunikasi Nirkabel → IoT.</p>`);

  // rumus
  const M = (s) => `<span style="font-family:'Cambria Math','STIX Two Math','Times New Roman',serif;color:${C.cyan}">${s}</span>`;
  fill("rumus", [
    ["Topological sort", "u → v ⇒ urutan(u) &lt; urutan(v)", "urutan ambil MK yang sah (hanya ada pada DAG)"],
    ["Blocking &amp; kompleksitas", "b(v) = Σ<sub>x ∈ desc(v)</sub> sks(x)<br>C(v) = b(v) + d(v)", "d = SKS rantai terpanjang lewat v (Heileman, 2018)"],
    ["Longest path (DP)", "L(v) = sks(v) + max<sub>u→v</sub> L(u)", "dihitung mengikuti urutan topologis"],
    ["PageRank graf terbalik", "PR(v) = (1−α)/N + α Σ<sub>v→w</sub> PR(w) / d<sub>in</sub>(w)", "α = 0,85; MK yang banyak dibutuhkan bernilai tinggi"],
    ["Main path / SPC", "SPC(u,v) = N<sup>−</sup>(u) · N<sup>+</sup>(v)", "N⁻: jalur dari awal ke u, N⁺: jalur dari v ke akhir"],
    ["Simulasi list scheduling", "t(v) = min{ t ≥ smt(v) : t ≡ smt(v) mod 2,<br>&nbsp;&nbsp;t &gt; t(u) ∀u→v, Σ sks ≤ 24 }", "lulus = max t(v); gagal ⇒ diulang di t + 2"],
  ].map(([a, f, b], i) => `<div class="card navy2" style="padding:22px 24px;display:flex;flex-direction:column;gap:12px">
      <div class="row" style="align-items:center;gap:16px"><span class="badge" style="width:48px;height:48px;font-size:20px">${i + 1}</span><p class="b" style="font-size:20px">${a}</p></div>
      <p style="font-size:${i === 5 ? 17 : 20}px;line-height:1.25;min-height:52px;display:flex;align-items:center">${M(f)}</p>
      <p class="t-sky" style="font-size:15px">${b}</p></div>`).join(""));

  fill("langkah", [["Scraping kurikulum", "courses.csv"], ["Unduh & ekstraksi 94 RPS", "rps_txt/"], ["Bangun sisi A + B + C", "edges.csv"],
    ["Hitung metrik graf", "metrics.csv · .gexf"], ["Simulasi gagal MK", "simulasi_konsentrasi.csv"], ["Visualisasi web", "web/"]]
    .map(([a, b], i) => `<div class="card navy2 wf" style="width:264px;height:355px;display:flex;flex-direction:column;gap:22px;position:relative">
      <span class="badge" style="width:67px;height:67px;font-size:29px">${i + 1}</span><p class="b" style="font-size:24px;line-height:1.05;flex:1">${a}</p>
      <p class="t-sky" style="font-size:17px">${b}</p>${i < 5 ? `<span class="wf-arrow"></span>` : ""}</div>`).join(""));

  fill("aturan", [["R1", "MK hanya dibuka di semester gasal atau genap"], ["R2", "MK diambil setelah semua prasyaratnya lulus"],
    ["R3", "Tidak boleh lebih awal dari semester resminya"], ["R4", "Maksimal 24 SKS per semester (asumsi)"],
    ["R5", "MK gagal diulang di kesempatan berikutnya (+2 semester)"]]
    .map(([a, b]) => `<div class="row" style="align-items:center;gap:24px;margin-top:21px"><span class="badge" style="width:67px;height:67px;font-size:22px">${a}</span><p style="font-size:24px">${b}</p></div>`).join(""));

  // diagram batang kompleksitas (data asli dari sim/data.js bila ada)
  const D = window.KURIKULUM;
  const top5 = D ? D.nodes.filter((n) => !n.pilihan).sort((a, b) => b.kompleksitas_sks - a.kompleksitas_sks).slice(0, 5)
    : [{ nama: "Pemrograman 1", kompleksitas_sks: 30 }];
  fill("bar-krit", top5.map((n, i) => `<div style="display:grid;grid-template-columns:270px 1fr;align-items:center;gap:20px;height:84px">
      <p style="text-align:right;font-size:20px">${esc(n.nama)}</p>
      <div style="display:flex;align-items:center;gap:12px"><div class="kbar${i ? "" : " first"}" style="height:56px;width:0;background:${i ? C.sky : C.cyan};transition:width .9s cubic-bezier(.22,.8,.2,1) ${i * .09}s" data-w="${n.kompleksitas_sks / 34 * 100}%"></div><b class="cnt" style="font-size:21px;color:${C.navy}">${n.kompleksitas_sks}</b></div></div>`).join(""));

  const chain = (nodes, badge, row) => `<div style="display:flex;align-items:center;--row:${row}">${nodes.map((n, j) =>
    `${j ? `<span class="ch-c" style="--o:${j};width:51px;height:3px;background:${C.navy};position:relative;display:inline-block"><i style="position:absolute;right:-2px;top:-6px;border:7px solid transparent;border-left:10px solid ${C.navy}"></i></span>` : ""}
     <div class="ch-n" style="--o:${j};width:211px;height:149px;border-radius:24px;background:${C.ice};border:3px solid ${C.cyan};display:grid;place-items:center;text-align:center;padding:10px;font:700 20px/1.05 Poppins;color:${C.navy}">${n}</div>`).join("")}
     ${badge ? `<span class="pill ch-n" style="--o:${nodes.length};margin-left:24px;background:${C.navy};color:${C.cyan};height:91px;width:192px;font:700 27px Agrandir">${badge}</span>` : ""}</div>`;
  fill("rantai", [["Terpanjang (jumlah MK)", ["Pemrograman 1", "Pemrograman 2", "Pemrograman Visual", "Pengembangan Aplikasi Mobile"]],
    ["Terberat (bobot SKS)", ["Metodologi Penelitian", "Tugas Akhir Sarjana"], "11 SKS"],
    ["Main path (SPC)", ["Elektronika Digital", "Struktur Diskret", "Teori Graf dan Aplikasinya", "Analisis Algoritma"]]]
    .map(([l, n, b], r) => `<div style="height:298px"><p class="b t-blue" style="font-size:21px;margin-bottom:20px">${l.toUpperCase()}</p>${chain(n, b, r)}</div>`).join(""));
  $("#rantai").setAttribute("data-nostagger", "");

  fill("batas", [["Prasyarat buatan", "RPS tidak mencantumkan prasyarat resmi"], ["61 dari 89 sisi", "berkeyakinan rendah (hanya kemiripan kata)"],
    ["Asumsi beban", "maks. 24 SKS, langsung mengulang dan lulus"], ["Di luar model", "IP, bentrok jadwal, kapasitas kelas"],
    ["9 MK tanpa RPS", "KKN, Pengolahan Citra Digital, dll."], ["Sumber tidak konsisten", "tanda MKU ** tidak ada; jatah smt 5 tidak bisa pas"]]
    .map(([a, b], i) => `<div class="card pale" style="padding:28px"><div class="row" style="align-items:center"><span class="badge" style="width:58px;height:58px;background:${C.navy};color:${C.cyan}">${i + 1}</span><p class="b t-navy" style="font-size:23px">${a}</p></div><p style="font-size:20px;margin-top:16px;line-height:1.1">${b}</p></div>`).join(""));

  fill("simpul", [["DAG berbobot", "103 simpul, 89 sisi"], ["Fondasi semester 1–3", "Pemrograman 1 paling kritis, perlu diprioritaskan"],
    ["Gagal di awal ≠ pasti telat", "±94% skenario tetap lulus; semester 7–8 ringan"], ["Risiko terbesar di akhir", "Capstone, Tugas Akhir, Praktik Industri, KKN"],
    ["Total SKS pasti > 150", "jatah pilihan semester 5 tidak bisa pas"]]
    .map(([a, b], i) => `<div class="row" style="gap:26px;height:125px"><span class="badge" style="width:60px;height:60px;font-size:24px">${i + 1}</span><div><p class="b t-cyan" style="font-size:25px">${a}</p><p style="font-size:21px;margin-top:6px">${b}</p></div></div>`).join(""));

  const REPO = "https://github.com/dismaskrisna62/Peta-jalur-kuliah-uas-teori-graf";
  fill("berkas", [["Syntax program", "scripts/ (01–07) · GitHub", REPO + "/tree/main/scripts"], ["Database", "data/ (CSV + GEXF) · GitHub", REPO + "/tree/main/data"],
    ["Simulasi web", "sim/ · buka simulasi", "./sim/index.html"], ["Data asli", "ti.ft.uny.ac.id/id/kurikulum", "https://ti.ft.uny.ac.id/id/kurikulum"]]
    .map(([a, b, u], i) => `<div class="row" style="gap:22px;height:110px"><span class="badge" style="width:58px;height:58px;background:${C.navy};color:${C.cyan}">${i + 1}</span><div><p class="b t-navy" style="font-size:24px">${a}</p><p style="font-size:20px"><a class="lnk" href="${u}" target="_blank" rel="noopener">${b} ↗</a></p></div></div>`).join(""));

  fill("pustaka", [["Heileman dkk. (2018)", "Curricular analytics. arXiv:1811.09676"],
    ["Stavrinides & Zuev (2023)", "Course-prerequisite networks for analyzing and understanding academic curricula. Applied Network Science, 8, 19"],
    ["Hummon & Doreian (1989)", "Connectivity in a citation network. Social Networks, 11(1)"],
    ["Batagelj (2003)", "Efficient algorithms for citation network analysis. arXiv:cs/0309023"],
    ["Brandes (2001)", "A faster algorithm for betweenness centrality. J. Math. Sociology, 25(2)"]]
    .map(([a, b]) => `<div style="margin-bottom:22px"><p class="b t-cyan" style="font-size:20px">${a}</p><p style="font-size:20px;line-height:1.1">${b}</p></div>`).join(""));

  // ------------------------------------------------------------------ diagram SVG (koordinat dalam inci, sama dengan PPT)
  const pt = (p) => p / 72;
  let mid = 0;
  function svg(box, body, markers) {
    const [x, y, w, h] = box;
    const defs = (markers || []).map((c) => `<marker id="m${c.slice(1)}${mid}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${c}"/></marker>`).join("");
    const glow = `<filter id="gl${mid}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="0.06" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
    const s = `<svg class="dg" viewBox="${x} ${y} ${w} ${h}" width="100%" height="100%"><defs>${defs}${glow}</defs>${body.replace(/MARK\((#[0-9A-F]{6})\)/gi, (_, c) => `url(#m${c.slice(1)}${mid})`).replace(/"GLOW"/g, `"url(#gl${mid})"`)}</svg>`;
    mid++;
    return s;
  }
  const txt = (x, y, t, o = {}) => {
    const lines = String(t).split("\n");
    const size = pt(o.size || 12), lh = size * (o.lh || 1.05);
    const y0 = o.anchorMid ? y - (lines.length - 1) * lh / 2 : y;
    return `<text x="${x}" y="${y0}" font-size="${size}" fill="${o.color || C.navy}" font-weight="${o.bold === false ? 400 : 700}" text-anchor="${o.align || "middle"}" dominant-baseline="${o.base || "central"}" ${o.italic ? 'font-style="italic"' : ""}>${lines.map((l, i) =>
      `<tspan x="${x}" dy="${i ? lh : 0}" ${i && o.sub ? `font-size="${size * 0.78}" font-weight="400"` : ""}>${esc(l)}</tspan>`).join("")}</text>`;
  };
  const node = (x, y, w, h, t, o = {}) => `<g class="nd ${o.cls || ""}" ${o.s ? `data-s="${o.s}"` : ""} ${o.tip ? `data-tip="${esc(o.tip)}"` : ""}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? h / 2}" fill="${o.fill || C.ice}" ${o.stroke ? `stroke="${o.stroke}" stroke-width="${pt(o.sw || 2)}"` : ""}/>${txt(x + w / 2, y + h / 2, t, { size: o.size || 12, color: o.color || C.navy, anchorMid: true, sub: o.sub !== false })}</g>`;
  // sisi digambar dengan stroke-dashoffset (pathLength=1); kepala panah dipasang setelah garis selesai
  const line = (pts, o = {}) => {
    const mk = o.head === false ? "" : `MARK(${o.color || C.cyan})`;
    const draw = !o.dash;
    return `<polyline points="${pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${o.color || C.cyan}" stroke-width="${pt(o.w || 2)}" stroke-linejoin="round"`
      + (draw ? ` pathLength="1" class="edge-l"${mk ? ` data-mk="${mk}"` : ""}${o.ld != null ? ` data-ld="${o.ld}"` : ""}`
        : ` stroke-dasharray="${pt(6)} ${pt(4)}"${mk ? ` marker-end="${mk}"` : ""}`)
      + (o.glow ? ` filter="GLOW"` : "") + "/>";
  };
  const grp = (s, inner) => `<g class="step" data-s="${s}">${inner}</g>`;

  const DG = {};
  DG.s2 = () => {
    const X = 2.45, W = 5.0, H = 1.05, ys = [1.75, 3.55, 5.35, 7.15];
    const rowsS2 = [["Smt 1", "Pemrograman 1"], ["Smt 2", "Pemrograman 2"], ["Smt 3", "Pemrograman Visual"], ["Smt 5", "Pengembangan Aplikasi Mobile"]];
    let b = txt(0.9, 1.2, "CONTOH RANTAI", { size: 15, color: C.cyan, align: "start" });
    rowsS2.forEach(([sm, n], i) => { b += txt(0.9, ys[i] + H / 2, sm, { size: 16, color: C.sky, align: "start" }) + node(X, ys[i], W, H, n, { size: 17 }); });
    for (let i = 0; i < 3; i++) b += line([[X + W / 2, ys[i] + H], [X + W / 2, ys[i + 1]]], { color: C.cyan, w: 3 });
    b += grp(1, node(X, ys[0], W, H, "Pemrograman 1\ngagal · ulang di smt 3", { fill: C.red, color: "#fff", size: 17 }));
    b += grp(2, rowsS2.slice(1).map(([, n], i) => node(X, ys[i + 1], W, H, `${n}\nikut tertunda · ${["smt 2 → smt 4", "smt 3 → smt 5", "smt 5 → smt 7"][i]}`, { fill: C.orange, size: 17 })).join(""));
    b += grp(3, node(0.9, 8.75, 6.55, 1.35, "Apakah lulusnya ikut mundur?\nJawabannya ada di hasil simulasi.", { fill: C.cyan, size: 18, r: 0.3 }));
    return svg([0, 0, 8.43, 11.25], b, [C.cyan]);
  };

  // tooltip kotak MK (slide 4 & 12): data diambil dari dataset simulasi yang sama
  const BYNAME = Object.fromEntries(D.nodes.map((n) => [n.nama.toLowerCase(), n]));
  const tipOf = (label) => {
    const n = BYNAME[String(label).replace(/\n/g, " ").replace(/\s*(\+ praktik|· gagal)$/, "").trim().toLowerCase()];
    return n ? `${n.nama} · ${n.kode}\nSemester ${n.semester} · ${n.sks} SKS · ${n.status}\nBila gagal menahan ${n.blocking} MK / ${n.blocking_sks} SKS` : "";
  };
  const DAG_NODES = { LOG: [0, 0, "Logika"], ELD: [0, 1, "Elektronika Digital"], P1: [0, 2, "Pemrograman 1"], KD: [0, 3, "Kalkulus\nDiferensial"],
    SD: [1, 0.5, "Struktur Diskret"], P2: [1, 2, "Pemrograman 2"], KI: [1, 3, "Kalkulus Integral"], STD: [1, 4, "Struktur Data"],
    TG: [2, 0.5, "Teori Graf dan\nAplikasinya"], PV: [2, 1.6, "Pemrograman\nVisual"], ALG: [2, 3.5, "Algoritma\nPemrograman"],
    AA: [3, 0.5, "Analisis\nAlgoritma"], APL: [3, 2.4, "Arsitektur\nPerangkat Lunak"] };
  const DAG_EDGES = [["LOG", "SD", .25], ["ELD", "SD", .17], ["SD", "TG", .28], ["TG", "AA", .34], ["P1", "P2", 1], ["P2", "PV", .15],
    ["P2", "APL", .13], ["P1", "ALG", .2], ["STD", "ALG", .12], ["KD", "KI", 1]];
  const MAIN = [["ELD", "SD"], ["SD", "TG"], ["TG", "AA"]];
  const route = (pos, a, b, half) => {
    const [ax, ay, aw, ah] = pos[a], [bx, by, , bh] = pos[b];
    const p1 = [ax + aw, ay + ah / 2], p2 = [bx, by + bh / 2];
    if (Math.abs(p1[1] - p2[1]) < 0.01) return [p1, p2];
    const mx = bx - (ax + aw) < 1 ? (p1[0] + p2[0]) / 2 : ax + aw + half;
    return [p1, [mx, p1[1]], [mx, p2[1]], p2];
  };
  DG.s4 = () => {
    const x0 = 11.35, cw = 1.72, gx = 0.42, pos = {};
    let b = "";
    for (let i = 0; i < 4; i++) b += txt(x0 + i * (cw + gx) + cw / 2, 1.35, `SEMESTER ${i + 1}`, { size: 12, color: C.sky });
    for (const [k, [c, r]] of Object.entries(DAG_NODES)) pos[k] = [x0 + c * (cw + gx), 1.8 + r * 1.25, cw, 0.95];
    b += grp(1, DAG_EDGES.map(([a, c, w]) => line(route(pos, a, c, 0.21), { color: C.cyan, w: 1 + 5 * w })).join(""));
    for (const [k, v] of Object.entries(DAG_NODES)) b += node(...pos[k], v[2], { size: 11, r: 0.16, sub: false, tip: tipOf(v[2]) });
    b += grp(2, `<rect x="11.35" y="8.25" width="8.15" height="1.95" rx="0.2" fill="${C.navy2}"/>` + node(11.7, 8.5, 1.6, 0.6, "Simpul", { size: 12, r: 0.14 })
      + txt(13.55, 8.8, "mata kuliah, bobot = SKS", { size: 15, color: "#fff", bold: false, align: "start" })
      + line([[11.7, 9.55], [13.3, 9.55]], { color: C.cyan, w: 6, head: false }) + line([[11.7, 9.95], [13.3, 9.95]], { color: C.cyan, w: 1.5, head: false })
      + txt(13.55, 9.75, "sisi tebal = isi RPS sangat mirip\nsisi tipis = kemiripan rendah", { size: 14, color: "#fff", bold: false, align: "start", anchorMid: true }));
    return svg([10.77, 0, 9.23, 11.25], b, [C.cyan]);
  };
  DG.s8 = () => {
    const x0 = 1.95, cw = 1.48, gx = 0.3, pos = {}, G = "#9FB7CC";
    let b = "";
    for (let i = 0; i < 4; i++) b += txt(x0 + i * (cw + gx) + cw / 2, 2.07, `SMT ${i + 1}`, { size: 11, color: C.blue });
    for (const [k, [c, r]] of Object.entries(DAG_NODES)) pos[k] = [x0 + c * (cw + gx), 2.45 + r * 1.33, cw, 0.98];
    b += DAG_EDGES.map(([a, c]) => line(route(pos, a, c, 0.15), { color: G, w: 1.5 })).join("");
    for (const [k, v] of Object.entries(DAG_NODES)) b += node(...pos[k], v[2], { fill: "#fff", stroke: G, sw: 1.2, size: 10, r: 0.14, sub: false });
    // main path menyala bertahap: simpul 1 → sisi → simpul 2 → … (urutan topologis), sisi bercahaya
    const ORD = ["ELD", "SD", "TG", "AA"];
    let g = "";
    ORD.forEach((k, i) => {
      const [x, y, w, h] = pos[k];
      if (i) g += line(route(pos, ORD[i - 1], k, 0.15), { color: C.blue, w: 5, glow: true, ld: (i - 1) * 0.42 + 0.22 });
      g += `<g class="seq" style="--o:${i}">` + node(...pos[k], DAG_NODES[k][2], { fill: C.navy, color: C.cyan, size: 10, r: 0.14, sub: false })
        + `<circle cx="${x + w - 0.09}" cy="${y + 0.01}" r="0.21" fill="${C.cyan}"/>` + txt(x + w - 0.09, y + 0.01, String(i + 1), { size: 12 }) + "</g>";
      if (i === ORD.length - 1) g += `<rect class="pulse" x="${x}" y="${y}" width="${w}" height="${h}" rx="0.14" fill="none" stroke="${C.cyan}" stroke-width="0.04"/>`;
    });
    return svg([1.71, 1.66, 7.44, 7.93], b + grp(1, g), [G, C.blue]);
  };
  DG.s10 = () => {
    const cw = 1.42, gx = 0.1, x0 = 2.05;
    let b = txt(2.05, 0.65, "CONTOH R1 + R5", { size: 14, color: C.blue, align: "start" });
    for (let i = 0; i < 4; i++) {
      const x = x0 + i * (cw + gx), gas = i % 2 === 0;
      b += `<rect x="${x}" y="1.0" width="${cw}" height="0.75" rx="0.14" fill="${gas ? C.navy : C.sky}"/>`
        + txt(x + cw / 2, 1.38, `Smt ${i + 1}\n${gas ? "gasal" : "genap"}`, { size: 14, color: gas ? "#fff" : C.navy, anchorMid: true, sub: true })
        + `<rect x="${x}" y="1.9" width="${cw}" height="1.6" rx="0.14" fill="#fff" stroke="#C9DCE8" stroke-width="${pt(1)}"/>`;
    }
    b += node(x0 + 0.08, 2.25, cw - 0.16, 0.9, "Pemro-\ngraman 1", { fill: C.cyan, size: 12, r: 0.14, sub: false });
    b += grp(1, node(x0 + 0.08, 2.25, cw - 0.16, 0.9, "Gagal", { fill: C.red, color: "#fff", size: 14, r: 0.14 }));
    const x2 = x0 + cw + gx, x3 = x0 + 2 * (cw + gx);
    b += grp(2, node(x2 + 0.08, 2.25, cw - 0.16, 0.9, "tidak\ndibuka", { fill: "#E9EEF2", color: C.muted, size: 11, r: 0.14, sub: false })
      + node(x3 + 0.08, 2.25, cw - 0.16, 0.9, "Ulang", { fill: C.orange, size: 14, r: 0.14 })
      + line([[x0 + cw / 2, 3.15], [x0 + cw / 2, 3.35], [x3 + cw / 2, 3.35], [x3 + cw / 2, 3.15]], { color: C.navy, w: 2 })
      + `<text x="2.05" y="4.0" font-size="${pt(14)}" fill="${C.dark}"><tspan font-weight="700" fill="${C.navy}">+2 semester: </tspan>MK gasal hanya dibuka lagi di gasal berikutnya.</text>`);
    return svg([1.69, 0, 6.61, 5.18], b, [C.navy]);
  };
  DG.s12 = () => {
    const A = 1.75, B = 4.95, W = 3.0, H = 0.95, ys = { 1: 1.3, 2: 2.75, 3: 4.2, 4: 5.65, 5: 7.1, 6: 8.55 };
    const n = { P1: [A, 1, "Pemrograman 1"], P2: [A, 2, "Pemrograman 2\n+ praktik"], PV: [A, 3, "Pemrograman Visual"], ALG: [B, 3, "Algoritma Pemrograman\n+ praktik"],
      APL: [B, 4, "Arsitektur Perangkat\nLunak"], PAM: [A, 5, "Pengembangan Aplikasi\nMobile + praktik"], SCR: [B, 5, "Scripting Languages\n+ praktik"],
      PSBO: [B, 6, "Pengembangan Sistem\nBerorientasi Objek + praktik"] };
    const pos = Object.fromEntries(Object.entries(n).map(([k, [x, s]]) => [k, [x, ys[s], W, H]]));
    let b = txt(0.8, 0.75, "JIKA PEMROGRAMAN 1 GAGAL", { size: 15, color: C.cyan, align: "start" });
    for (const [s, y] of Object.entries(ys)) b += txt(0.75, y + H / 2, `Smt ${s}`, { size: 14, color: C.sky, align: "start" });
    b += node(...pos.P1, "Pemrograman 1", { fill: C.cyan, size: 15, r: 0.2, tip: tipOf("Pemrograman 1") });
    const E = [["P1", "P2", 1], ["P1", "ALG", 1], ["P2", "PV", 2], ["P2", "APL", 2], ["PV", "PAM", 3], ["APL", "PSBO", 3]];
    const lv = { 1: "", 2: "", 3: "" };
    for (const [a, c, s] of E) {
      const [ax, ay, aw, ah] = pos[a], [bx, by, bw, bh] = pos[c];
      let p;
      if (Math.abs(ax - bx) < 0.01) p = [[ax + aw / 2, ay + ah], [bx + bw / 2, by]];
      else if (a === "P2") p = [[ax + aw, ay + ah / 2], [ax + aw + 0.1, ay + ah / 2], [ax + aw + 0.1, by + bh / 2], [bx, by + bh / 2]];
      else p = [[ax + aw, ay + ah / 2], [bx + bw / 2, ay + ah / 2], [bx + bw / 2, by]];
      lv[s] += line(p, { color: C.orange, w: 2.5 });
    }
    lv[3] += line([[A + W, 1.6], [8.15, 1.6], [8.15, ys[5] + H / 2], [B + W, ys[5] + H / 2]], { color: C.orange, w: 2.5 });
    lv[1] += node(...pos.P1, "Pemrograman 1 · gagal", { fill: C.red, color: "#fff", size: 15, r: 0.2, tip: tipOf("Pemrograman 1") });
    [["P2", 1], ["ALG", 1], ["PV", 2], ["APL", 2], ["PAM", 3], ["SCR", 3], ["PSBO", 3]].forEach(([k, s]) => { lv[s] += node(...pos[k], n[k][2], { fill: C.orange, size: 13, r: 0.2, tip: tipOf(n[k][2]) }); });
    lv[3] += node(0.8, 9.95, 7.2, 0.8, "12 MK · 22 SKS ikut tertahan", { fill: C.cyan, size: 17, r: 0.4 });
    return svg([0, 0, 8.43, 11.25], b + grp(1, lv[1]) + grp(2, lv[2]) + grp(3, lv[3]), [C.orange]);
  };
  DG.s14 = () => {
    const LA = 2.75, LB = 4.95, W = 2.05, H = 0.8, ys = { 6: 1.05, 7: 2.1, 8: 3.15, 9: 4.2, 10: 5.25 };
    let b = txt(1.5, 0.65, "JIKA CAPSTONE GAGAL", { size: 14, color: C.blue, align: "start" });
    for (const [s, y] of Object.entries(ys)) {
      b += `<rect x="${LA - 0.08}" y="${y - 0.08}" width="${W * 2 + 0.31}" height="${H + 0.16}" rx="0.15" fill="#fff"/>`
        + txt(1.5, y + H / 2, `Smt ${s}\n${s % 2 ? "gasal" : "genap"}`, { size: 13, align: "start", anchorMid: true, sub: true });
    }
    b += node(LA, ys[6], W, H, "Capstone\nProject", { fill: C.navy, color: "#fff", size: 13, r: 0.15 })
      + node(LB, ys[8], W, H, "Tugas Akhir\nSarjana", { fill: C.navy, color: "#fff", size: 13, r: 0.15 })
      + line([[LA + W, ys[6] + H / 2], [LB + W / 2, ys[6] + H / 2], [LB + W / 2, ys[8]]], { color: C.navy, w: 2 })
      + node(1.5, 6.45, 5.55, 0.8, "Lulus semester 8", { fill: C.cyan, size: 16, r: 0.4 });
    b += grp(1, node(LA, ys[6], W, H, "Capstone\ngagal", { fill: C.red, color: "#fff", size: 13, r: 0.15 }));
    b += grp(2, node(LB, ys[8], W, H, "Tugas Akhir\nbelum bisa", { fill: "#C9D3DC", color: C.muted, size: 13, r: 0.15 })
      + node(LA, ys[8], W, H, "Capstone\nulang", { fill: C.orange, size: 13, r: 0.15 })
      + node(LB, ys[10], W, H, "Tugas Akhir\nSarjana", { fill: C.orange, size: 13, r: 0.15 })
      + line([[LA + W / 2, ys[6] + H], [LA + W / 2, ys[8]]], { color: C.red, w: 2.5, dash: true })
      + line([[LA + W, ys[8] + H / 2], [LB - 0.07, ys[8] + H / 2], [LB - 0.07, ys[10] + H / 2], [LB, ys[10] + H / 2]], { color: C.red, w: 2.5 })
      + node(1.5, 6.45, 5.55, 0.8, "Lulus semester 10 · +2", { fill: C.red, color: "#fff", size: 16, r: 0.4 }));
    return svg([1.12, 0, 6.17, 7.96], b, [C.navy, C.red]);
  };
  DG.s16 = () => {
    // jumlah MK tertahan per semester, dihitung dari data (fallback: angka PPT)
    let blk = { 1: 41, 2: 28, 3: 43, 4: 17, 5: 4, 6: 1, 7: 0, 8: 0 };
    if (D) { blk = {}; for (let s = 1; s <= 8; s++) blk[s] = D.nodes.filter((n) => n.semester === s).reduce((a, n) => a + n.blocking, 0); }
    const late = { 6: "Capstone +2", 7: "PI & KKN +1", 8: "Tugas Akhir +2" };
    const y0 = 2.0, rh = 1.0, bx = 12.55, bw = 6.3, mx = Math.max(...Object.values(blk));
    let b = txt(11.45, 1.0, "PETA RISIKO PER SEMESTER", { size: 15, color: C.cyan, align: "start" })
      + txt(11.45, 1.45, "jumlah MK yang tertahan bila MK di semester itu gagal", { size: 12, color: C.sky, align: "start", bold: false });
    let g1 = "", g2 = "";
    for (let s = 1; s <= 8; s++) {
      const y = y0 + (s - 1) * rh;
      b += txt(11.45, y + 0.35, `Smt ${s}`, { size: 14, color: C.sky, align: "start" }) + `<rect x="${bx}" y="${y + 0.12}" width="${bw}" height="0.46" rx="0.23" fill="#123F70"/>`;
      if (blk[s]) {
        const w = Math.max(0.5, bw * blk[s] / mx), inside = w > bw - 0.8;
        g1 += `<rect class="grow" style="--o:${s}" x="${bx}" y="${y + 0.12}" width="${w}" height="0.46" rx="0.23" fill="${s <= 3 ? C.cyan : C.sky}"/>` + txt(inside ? bx + w - 0.4 : bx + w + 0.3, y + 0.35, blk[s], { size: 13, color: inside ? C.navy : "#fff" });
      }
      if (late[s]) g2 += node(bx + bw - 2.55, y + 0.05, 2.55, 0.6, late[s], { fill: C.red, color: "#fff", size: 12, r: 0.3 });
    }
    g1 += node(11.45, 10.05, 3.6, 0.7, "Fondasi: smt 1–3", { fill: C.cyan, size: 13, r: 0.35 });
    g2 += node(15.25, 10.05, 3.95, 0.7, "Pasti telat: smt 6–8", { fill: C.red, color: "#fff", size: 13, r: 0.35 });
    return svg([10.77, 0, 9.23, 11.25], b + grp(1, g1) + grp(2, g2));
  };
  $$("[data-dg]").forEach((el) => { el.innerHTML = DG[el.dataset.dg](); });

  // ------------------------------------------------------------------ tata letak inci -> px
  // Kanvas melebar/meninggi mengikuti layar: isi tetap di area aman 1920x1080 di tengah,
  // panel latar yang menempel di tepi slide ikut "bleed" sampai tepi layar (tanpa celah).
  const BOX = $$("[data-box]").map((el) => {
    const [x, y, w, h] = el.dataset.box.split(/\s+/).map(Number);
    const bleed = el.tagName === "DIV" && !el.children.length && !el.textContent.trim() && /background/.test(el.getAttribute("style") || "");
    if (bleed) el.classList.add("bleed");
    return { el, x, y, w, h, bleed };
  });
  let OX = 0, OY = 0, DW = 1920, DH = 1080;
  function place() {
    BOX.forEach(({ el, x, y, w, h, bleed }) => {
      let L = x * IN + OX, T = y * IN + OY, R = L + w * IN, B = T + h * IN;
      if (bleed) { if (x <= 0.01) L = 0; if (y <= 0.01) T = 0; if (x + w >= 19.99) R = DW; if (y + h >= 11.24) B = DH; }
      Object.assign(el.style, { left: L + "px", top: T + "px", width: R - L + "px", height: B - T + "px" });
    });
  }
  $$("[data-pt]").forEach((el) => { el.style.fontSize = +el.dataset.pt * PT + "px"; });

  // ------------------------------------------------------------------ skala kanvas
  const deck = $("#deck");
  let S = 1;
  const fit = (print) => {
    S = print ? 1 : Math.min(innerWidth / 1920, innerHeight / 1080);
    DW = print ? 1920 : Math.max(1920, Math.ceil(innerWidth / S));
    DH = print ? 1080 : Math.max(1080, Math.ceil(innerHeight / S));
    OX = (DW - 1920) / 2; OY = (DH - 1080) / 2;
    Object.assign(deck.style, { width: DW + "px", height: DH + "px", transform: `translate(-50%, -50%) scale(${S})` });
    place();
    // iframe di dalam slide dirender pada resolusi layar asli (tidak ikut mengecil bersama kanvas)
    $$(".live iframe").forEach((f) => Object.assign(f.style, { width: 100 * S + "%", height: `calc((100% - 46px) * ${S})`, transform: `scale(${1 / S})`, transformOrigin: "0 0" }));
  };
  addEventListener("resize", () => fit()); fit();
  addEventListener("beforeprint", () => fit(true)); addEventListener("afterprint", () => fit());

  // ================================================================== SISTEM GERAK
  // Satu tempat untuk semua animasi presentasi. Hanya slide aktif yang dianimasikan;
  // simulasi (sim/) tidak disentuh sama sekali.
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  if (new URLSearchParams(location.search).get("motion") === "reduce") document.documentElement.classList.add("reduce");
  const reduced = () => RM.matches || document.documentElement.classList.contains("reduce");

  const slides = $$(".slide", deck);
  slides.forEach((s) => { s.maxStep = Math.max(0, ...$$(".step", s).map((g) => +g.dataset.s || 0)); });

  // Jenis transisi per slide, dipilih sesuai isinya:
  //  cine  = fade + scale sinematik (pembuka, simulasi langsung, kesimpulan, penutup)
  //  slide = geser horizontal (slide informasi, sumber data, perbandingan, langkah, pustaka)
  //  d3    = perspektif 3D halus (pemodelan graf, enam tipe simpul)
  //  rise  = reveal vertikal (metode & rumus, hasil simulasi)
  //  morph = panel navy "berpindah bentuk" ke slide berikutnya (kontinuitas visual)
  //  fade  = tenang (keterbatasan)
  const TR = ["cine", "slide", "slide", "d3", "d3", "slide", "morph", "rise", "slide", "morph", "cine", "morph", "morph", "rise", "fade", "cine", "slide", "cine"];
  const DUR = { cine: 850, slide: 650, d3: 850, rise: 720, morph: 820, fade: 480 };
  const ENTER0 = { cine: 360, slide: 300, d3: 340, rise: 300, morph: 440, fade: 160 };
  slides.forEach((s, i) => { if (!s.dataset.tr) s.dataset.tr = TR[i] || "slide"; });

  // ---- judul: kata demi kata naik dari balik "masker"
  function splitWords(el, d0) {
    let k = 0;
    const wrap = (inner) => { const w = document.createElement("span"); w.className = "w"; inner.style.setProperty("--d", d0 + k++ * 80 + "ms"); return w; };
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.append(t); return; }
          const inner = document.createElement("span"); inner.textContent = t;
          const w = wrap(inner); w.append(inner); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.classList.contains("cnt")) { const w = wrap(n); n.replaceWith(w); w.append(n); }
      else if (n.nodeType === 1) walk(n);
    });
    walk(el); el.classList.add("words");
  }

  // ---- isi tiap slide: urutan muncul atas → bawah, kiri → kanan
  slides.forEach((s) => {
    const base = ENTER0[s.dataset.tr];
    let k = 0;
    $$(":scope > [data-box]:not(.deco):not(.bleed), :scope > .try", s)
      .sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top) || parseFloat(a.style.left) - parseFloat(b.style.left))
      .forEach((el) => {
        const d = base + Math.min(k, 9) * 75;
        k++;
        if (el.classList.contains("h")) { splitWords(el, d); return; }
        const kids = [...el.children];
        const disp = getComputedStyle(el).display;
        const stag = !el.hasAttribute("data-nostagger") && kids.length >= 2 && !el.matches(".live, .dg, p, h1, h2, img") &&
          (el.hasAttribute("data-stagger") || el.classList.contains("stack") || /grid|flex/.test(disp));
        el.style.setProperty("--d", d + "ms");
        if (stag) kids.forEach((c, j) => { c.classList.add("rv"); c.style.setProperty("--d", d + 60 + j * 90 + "ms"); });
        else el.classList.add("rv");
      });
    // simpul diagram di luar langkah klik: muncul bertahap kiri → kanan
    $$(".dg", s).forEach((sv) => {
      const nds = $$("g.nd", sv).filter((g) => !g.closest(".step"));
      const xs = nds.map((g) => +(g.querySelector("rect")?.getAttribute("x") || 0));
      const order = [...xs].sort((a, b) => a - b);
      nds.forEach((g, i) => { g.classList.add("pop"); g.style.setProperty("--pd", base + 220 + Math.min(order.indexOf(xs[i]) * 45 + i * 12, 900) + "ms"); });
    });
  });

  // ---- jaringan latar ambient (slide pembuka, kesimpulan, penutup): SVG ringan, berhenti saat slide tidak aktif
  function ambient(s) {
    let seed = s.dataset.title.length * 9301 + 49297;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const light = s.dataset.amb === "light";
    const P = Array.from({ length: 20 }, () => [80 + rnd() * 1760, 60 + rnd() * 960]);
    let e = "", n = "";
    P.forEach(([x, y], i) => {
      P.map(([x2, y2], j) => [j, Math.hypot(x - x2, y - y2)]).filter(([j, d]) => j > i && d < 360).slice(0, 2)
        .forEach(([j], m) => { e += `<line ${m === 0 && i % 4 === 0 ? 'class="flow" pathLength="1" ' : ""}x1="${x}" y1="${y}" x2="${P[j][0]}" y2="${P[j][1]}"/>`; });
      n += `<circle cx="${x}" cy="${y}" r="${3 + rnd() * 4}" style="--tw:${(rnd() * 4).toFixed(2)}s"/>`;
    });
    const a = document.createElement("div");
    a.className = "amb" + (light ? " light" : "");
    a.innerHTML = `<i class="glow g1"></i><i class="glow g2"></i><svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice"><g class="net">${e}${n}</g></svg>`;
    s.prepend(a);
  }
  slides.filter((s) => s.dataset.amb).forEach(ambient);

  // ---- counter angka (103, 94 / 94, 66/70, 0,28 …): naik dari nol ke nilai asli, nilai akhir tidak diubah
  const CNT = $$(".big, .cnt", deck).filter((el) => /\d/.test(el.textContent) && !el.closest(".dg"));
  CNT.forEach((el) => { el.dataset.final = el.textContent; });
  const fmt = (v, tpl) => { const dec = (tpl.split(/[.,]/)[1] || "").length; const sep = tpl.includes(",") ? "," : "."; return dec ? v.toFixed(dec).replace(".", sep) : String(Math.round(v)); };
  function runCounters(s) {
    cancelAnimationFrame(s._cnt);
    const jobs = CNT.filter((el) => s.contains(el)).map((el) => ({
      el, parts: el.dataset.final.split(/(\d+(?:[.,]\d+)?)/),
      t0: performance.now() + (parseFloat(getComputedStyle(el).getPropertyValue("--d")) || 300) + 120,
    }));
    if (reduced()) { jobs.forEach((j) => { j.el.textContent = j.el.dataset.final; }); return; }
    const tick = (now) => {
      let live = false;
      jobs.forEach(({ el, parts, t0 }) => {
        const p = Math.min(1, Math.max(0, (now - t0) / 1100)), e = 1 - Math.pow(1 - p, 3);
        if (p < 1) live = true;
        el.textContent = parts.map((t, i) => (i % 2 ? fmt(parseFloat(t.replace(",", ".")) * e, t) : t)).join("");
      });
      if (live) s._cnt = requestAnimationFrame(tick);
    };
    s._cnt = requestAnimationFrame(tick);
  }

  // ---- sisi graf digambar (stroke-dashoffset), kepala panah muncul setelahnya
  $$(".edge-l", deck).forEach((p) => p.addEventListener("transitionend", (e) => {
    if (e.propertyName === "stroke-dashoffset" && p.classList.contains("drawn") && p.dataset.mk) p.setAttribute("marker-end", p.dataset.mk);
  }));
  function draw(list, base) {
    list.forEach((p, i) => {
      const ld = base + (p.dataset.ld != null ? +p.dataset.ld : i * 0.07);
      p.style.setProperty("--ld", ld + "s");
      p.classList.add("drawn");
      if (!p.dataset.mk) return;
      if (reduced()) { p.setAttribute("marker-end", p.dataset.mk); return; }
      // cadangan bila transitionend tidak datang (tab di latar belakang, dll.)
      clearTimeout(p._mk);
      p._mk = setTimeout(() => { if (p.classList.contains("drawn")) p.setAttribute("marker-end", p.dataset.mk); }, ld * 1000 + 800);
    });
  }
  const undraw = (list) => list.forEach((p) => { clearTimeout(p._mk); p.classList.remove("drawn"); p.removeAttribute("marker-end"); });

  // ---- alur kerja slide 9: tahap menyala satu per satu, tahap terakhir tetap aktif
  function runWorkflow(s) {
    const cards = $$(".wf", s);
    if (!cards.length) return;
    clearTimeout(s._wf);
    cards.forEach((c) => c.classList.remove("act", "done"));
    if (reduced()) { cards.forEach((c, i) => c.classList.add(i === cards.length - 1 ? "act" : "done")); return; }
    let k = 0;
    const tick = () => {
      if (k > 0) { cards[k - 1].classList.remove("act"); cards[k - 1].classList.add("done"); }
      cards[k].classList.add("act");
      if (++k < cards.length) s._wf = setTimeout(tick, 480);
    };
    s._wf = setTimeout(tick, 1000);
  }

  // ---- morph: panel navy slide lama berpindah bentuk menjadi panel navy slide baru
  const morphEl = document.createElement("div");
  morphEl.className = "morph";
  deck.appendChild(morphEl);
  let morphAnim = null;
  function navyRect(s) {
    if (s.classList.contains("dark")) return { x: 0, y: 0, w: DW, h: DH, r: 0 };
    let best = null;
    $$(":scope > .bleed, :scope > .card.navy", s).forEach((el) => {
      const cs = getComputedStyle(el);
      if (cs.backgroundColor !== "rgb(3, 60, 115)") return;
      const r = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight, r: parseFloat(cs.borderTopLeftRadius) || 0 };
      if (!best || r.w * r.h > best.w * best.h) best = r;
    });
    return best;
  }
  function morph(out, inc) {
    const a = navyRect(out), b = navyRect(inc);
    if (!a || !b) return;
    Object.assign(morphEl.style, { left: b.x + "px", top: b.y + "px", width: b.w + "px", height: b.h + "px", borderRadius: b.r + "px" });
    morphAnim = morphEl.animate([
      { transform: `translate(${a.x - b.x}px, ${a.y - b.y}px) scale(${a.w / b.w}, ${a.h / b.h})`, opacity: 1 },
      { transform: "none", opacity: 1, offset: 0.68 },
      { transform: "none", opacity: 0 },
    ], { duration: DUR.morph, easing: "cubic-bezier(.65,0,.35,1)" });
    morphAnim.onfinish = morphAnim.oncancel = () => { morphAnim = null; };
  }

  // ---- navigasi
  let cur = 0, step = 0, first = true, cleanT = 0;
  function resetSlide(s) {
    cancelAnimationFrame(s._cnt); clearTimeout(s._wf);
    undraw($$(".edge-l", s));
    $$(".kbar", s).forEach((b) => { b.style.width = "0"; });
  }
  function applySteps(base = 0) {
    $$(".step", slides[cur]).forEach((g) => {
      const on = +g.dataset.s <= step, was = g.classList.contains("on");
      g.classList.toggle("on", on);
      if (on && !was) draw($$(".edge-l", g), base + 0.05);
      else if (!on && was) undraw($$(".edge-l", g));
    });
  }
  function transition(from, to, initial) {
    const out = slides[from], inc = slides[to], dir = to >= from ? 1 : -1, tr = initial ? "cine" : inc.dataset.tr;
    // navigasi cepat: hentikan transisi sebelumnya dengan bersih (tanpa kedip)
    clearTimeout(cleanT);
    if (morphAnim) morphAnim.cancel();
    slides.forEach((s) => { if (s !== inc && s !== out && s.classList.contains("leaving")) resetSlide(s); s.classList.remove("leaving", "anim"); });
    if (!initial && out !== inc) {
      out.classList.remove("active");
      out.classList.add("leaving", "anim");
      out.dataset.leave = tr; out.style.setProperty("--dir", dir);
    }
    $$(".step", inc).forEach((g) => { g.classList.remove("on"); undraw($$(".edge-l", g)); });
    inc.removeAttribute("data-enter"); void inc.offsetWidth;
    inc.style.setProperty("--dir", dir);
    inc.dataset.enter = tr;
    inc.classList.add("active", "anim");
    if (tr === "morph" && !reduced()) morph(out, inc);
    cleanT = setTimeout(() => {
      if (out !== inc) { out.classList.remove("leaving", "anim"); resetSlide(out); }
      inc.classList.remove("anim");
    }, (reduced() ? 200 : DUR[tr]) + 150);
  }
  function go(i, st = 0) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    const changed = i !== cur || first;
    if (changed) transition(cur, i, first);
    first = false;
    cur = i; step = st;
    applySteps(changed ? (ENTER0[slides[cur].dataset.tr] + 250) / 1000 : 0);
    $("#count").textContent = `${cur + 1} / ${slides.length} · ${slides[cur].dataset.title}` + (slides[cur].maxStep ? ` · langkah ${step}/${slides[cur].maxStep}` : "");
    $("#progress").style.width = ((cur + 1) / slides.length * 100) + "%";
    history.replaceState(null, "", "#" + (cur + 1));
    if (changed) onEnter(slides[cur]);
  }
  const next = () => { if (step < slides[cur].maxStep) { step++; go(cur, step); } else if (cur < slides.length - 1) go(cur + 1); };
  const prev = () => { if (step > 0) { step--; go(cur, step); } else if (cur > 0) go(cur - 1, slides[cur - 1].maxStep); };

  function onEnter(s) {
    const base = ENTER0[s.dataset.tr];
    runCounters(s);
    runWorkflow(s);
    draw($$(".edge-l", s).filter((p) => !p.closest(".step")), (base + 300) / 1000);
    $$(".kbar", s).forEach((b) => { b.style.width = "0"; setTimeout(() => { if (s.classList.contains("active")) b.style.width = b.dataset.w; }, base + 450); });
    if (s.querySelector("#live-frame") && !$("#live-frame").src) setLive(0);
  }
  addEventListener("beforeprint", () => slides.forEach((s) => { draw($$(".edge-l", s), 0); $$(".edge-l", s).forEach((p) => p.dataset.mk && p.setAttribute("marker-end", p.dataset.mk)); }));

  // ------------------------------------------------------------------ simulasi langsung (slide 11)
  const LIVE = [["Peta mata kuliah", "scroll untuk zoom, seret untuk geser, cari MK di kotak pencarian, klik MK untuk detail", "tab=graf&view=wajib&jalur=main_path"],
    ["Cek mata kuliahku", "pilih semester, klik MK, lihat dampaknya", "tab=cek&sem=1"],
    ["Rencana & simulasi", "pilih konsentrasi di graf, uji skenario", "tab=sim"]];
  $("#live-tabs").innerHTML = LIVE.map(([a, b], i) => `<button data-i="${i}" aria-pressed="false" title="${b}">${a}</button>`).join("");
  let liveI = 0;
  function setLive(i) {
    liveI = i;
    $("#live-frame").src = "sim/index.html?embed=bare&" + LIVE[i][2];
    $$("#live-tabs button").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.i === i)));
    $("#live-desc").innerHTML = `<span><b class="t-cyan">${LIVE[i][0]}:</b> ${LIVE[i][1]}.<br>Bukan gambar: klik, scroll dan seret langsung di dalam jendela.</span>`;
  }
  $("#live-max").addEventListener("click", (e) => { e.stopPropagation(); openSim(LIVE[liveI][2], LIVE[liveI][0]); });
  $$("#live-tabs button").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); setLive(+b.dataset.i); }));

  // ------------------------------------------------------------------ overlay "coba di simulasi"
  const ov = $("#overlay");
  const openSim = (q, label) => { $("#ov-frame").src = "sim/index.html?embed=1&" + q; $("#ov-label").textContent = label; ov.classList.add("open"); };
  const closeSim = () => { ov.classList.remove("open"); $("#ov-frame").src = "about:blank"; };
  const arrowIc = `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M7 4h9v9M16 4 5 15"/></svg>`;
  $$(".try").forEach((b) => { b.innerHTML += arrowIc; b.addEventListener("click", (e) => { e.stopPropagation(); openSim(b.dataset.sim, b.dataset.label); }); });
  $("#ov-close").onclick = closeSim;
  ov.addEventListener("click", (e) => { if (e.target === ov) closeSim(); });

  // ------------------------------------------------------------------ ringkasan
  const grid = $("#grid");
  function openGrid() {
    const box = $(".thumbs", grid);
    box.innerHTML = "";
    slides.forEach((s, i) => {
      const t = document.createElement("div");
      t.className = "thumb" + (i === cur ? " cur" : "");
      const pv = document.createElement("div"); pv.className = "pv";
      const c = s.cloneNode(true); c.classList.add("active"); c.classList.remove("leaving", "anim"); c.removeAttribute("id"); c.removeAttribute("data-enter");
      $$("[data-final]", c).forEach((e) => { e.textContent = e.dataset.final; });
      $$(".edge-l", c).forEach((p) => { p.classList.add("drawn"); if (p.dataset.mk) p.setAttribute("marker-end", p.dataset.mk); });
      $$(".kbar", c).forEach((b) => { b.style.width = b.dataset.w; });
      $$(".wf", c).forEach((w) => w.classList.add("done"));
      $$(".amb", c).forEach((a) => a.remove());
      Object.assign(c.style, { width: DW + "px", height: DH + "px" }); pv.style.aspectRatio = `${DW} / ${DH}`;
      $$("iframe", c).forEach((f) => f.remove());
      $$(".step", c).forEach((g) => g.classList.add("on"));
      pv.appendChild(c); t.appendChild(pv);
      t.insertAdjacentHTML("beforeend", `<p>${i + 1}. ${esc(s.dataset.title)}</p>`);
      t.onclick = () => { grid.classList.remove("open"); go(i); };
      box.appendChild(t);
      requestAnimationFrame(() => { c.style.transform = `scale(${pv.clientWidth / DW})`; });
    });
    grid.classList.add("open");
  }


  // ------------------------------------------------------------------ tooltip kotak MK (slide 4 & 12), hanya tampilan
  const tipEl = document.createElement("div"); tipEl.id = "tip"; document.body.appendChild(tipEl);
  $("#deck").addEventListener("pointerover", (e) => {
    const g = e.target.closest && e.target.closest(".nd[data-tip]");
    if (!g) { tipEl.classList.remove("on"); return; }
    tipEl.textContent = g.dataset.tip; tipEl.classList.add("on");
    const r = g.getBoundingClientRect();
    tipEl.style.left = Math.min(innerWidth - tipEl.offsetWidth - 8, Math.max(8, r.left + r.width / 2 - tipEl.offsetWidth / 2)) + "px";
    tipEl.style.top = (r.top - tipEl.offsetHeight - 10 < 8 ? r.bottom + 10 : r.top - tipEl.offsetHeight - 10) + "px";
  });
  $("#deck").addEventListener("pointerleave", () => tipEl.classList.remove("on"));

  // ------------------------------------------------------------------ cari MK cepat (Ctrl+K), memakai dataset simulasi
  const srch = $("#search"), sIn = $("#s-in"), sList = $("#s-list"), sDet = $("#s-det");
  const PRANK = Object.fromEntries([...D.nodes].sort((a, b) => b.pagerank_rev - a.pagerank_rev).map((n, i) => [n.kode, i + 1]));
  const KONS = (k) => (D.konsentrasi[k] ? D.konsentrasi[k].label : k);
  const norm = (t) => String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  let sHits = [], sAct = 0;
  function dampak(k) {
    const r = D.simulasi_tunggal.filter((x) => x.kode === k);
    if (!r.length) return `<span class="t-muted">Tidak ada di rencana studi bawaan, jadi tidak disimulasikan.</span>`;
    const worst = r.reduce((a, b) => (b.keterlambatan > a.keterlambatan ? b : a));
    const where = r.map((x) => KONS(x.konsentrasi)).join(", ");
    if (!worst.keterlambatan) return `<b class="ok">Tetap lulus semester 8</b> <span class="t-muted">(rencana ${esc(where)})</span>`;
    return `<b class="bad">Lulus semester ${worst.semester_lulus} · +${worst.keterlambatan}</b> <span class="t-muted">· ${worst.mk_bergeser} MK bergeser (rencana ${esc(where)})</span>`;
  }
  function sRender() {
    const q = norm(sIn.value.trim());
    sHits = D.nodes.map((n) => {
      const a = norm(n.nama), k = norm(n.kode), e = norm(n.nama_en || "");
      const sc = !q ? 3 : k.startsWith(q) || a.startsWith(q) ? 0 : a.includes(" " + q) ? 1 : a.includes(q) || k.includes(q) || e.includes(q) ? 2 : -1;
      return [sc, n];
    }).filter(([sc]) => sc >= 0).sort((x, y) => x[0] - y[0] || x[1].semester - y[1].semester || x[1].nama.localeCompare(y[1].nama)).map(([, n]) => n);
    sAct = Math.min(sAct, Math.max(0, sHits.length - 1));
    sList.innerHTML = sHits.length ? sHits.map((n, i) => `<li role="option" data-i="${i}" aria-selected="${i === sAct}"><b>${esc(n.nama)}</b><small>${n.kode} · Smt ${n.semester} · ${n.sks} SKS</small></li>`).join("")
      : `<li class="none">Tidak ada mata kuliah yang cocok.</li>`;
    sShow();
  }
  function sShow() {
    $$("#s-list li[data-i]").forEach((li) => li.setAttribute("aria-selected", String(+li.dataset.i === sAct)));
    const cur = $(`#s-list li[data-i="${sAct}"]`); if (cur) cur.scrollIntoView({ block: "nearest" });
    const n = sHits[sAct];
    if (!n) { sDet.innerHTML = ""; return; }
    const kel = n.konsentrasi === "wajib" ? "Wajib" : n.konsentrasi === "umum" ? n.status : `Pilihan ${KONS(n.konsentrasi)}`;
    sDet.innerHTML = `<p class="s-kode">${n.kode} · ${esc(kel)}</p><h3>${esc(n.nama)}</h3>${n.nama_en ? `<p class="s-en">${esc(n.nama_en)}</p>` : ""}
      <div class="s-act"><button data-a="peta">Buka di Peta</button><button data-a="gagal">Simulasikan Gagal</button></div>
      <p class="s-dmp"><span>Dampak kelulusan bila gagal</span>${dampak(n.kode)}</p>
      <dl>
        <div><dt>Semester</dt><dd>${n.semester} (${n.semester % 2 ? "gasal" : "genap"})</dd></div>
        <div><dt>SKS</dt><dd>${n.sks}</dd></div>
        <div><dt>Tertahan bila gagal</dt><dd>${n.blocking} MK / ${n.blocking_sks} SKS</dd></div>
        <div><dt>Kompleksitas</dt><dd>${n.kompleksitas} <small>(${n.kompleksitas_sks} berbobot SKS)</small></dd></div>
        <div><dt>Reverse PageRank</dt><dd>${n.pagerank_rev.toFixed(4).replace(".", ",")} <small>(peringkat ${PRANK[n.kode]} dari ${D.nodes.length})</small></dd></div>
        <div><dt>Prasyarat / dibutuhkan</dt><dd>${n.in_degree} / ${n.out_degree} MK</dd></div>
      </dl>
      `;
  }
  function sAction(a) {
    const n = sHits[sAct]; if (!n) return;
    const kons = D.konsentrasi[n.konsentrasi] ? `&kons=${n.konsentrasi}` : "";
    closeSearch();
    if (a === "peta") openSim(`tab=graf&view=semua${kons}&pin=${n.kode}`, n.nama);
    else openSim(`tab=cek${kons}&sem=${n.semester}&gagal=${n.kode}`, `${n.nama} gagal`);
  }
  function openSearch() { srch.classList.add("open"); sIn.value = ""; sAct = 0; sRender(); setTimeout(() => sIn.focus(), 0); }
  function closeSearch() { srch.classList.remove("open"); sIn.blur(); }
  sIn.addEventListener("input", () => { sAct = 0; sRender(); });
  sIn.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sAct = Math.max(0, Math.min(sHits.length - 1, sAct + (e.key === "ArrowDown" ? 1 : -1))); sShow(); }
    else if (e.key === "Enter") { e.preventDefault(); sAction(e.shiftKey ? "gagal" : "peta"); }
  });
  sList.addEventListener("mousemove", (e) => { const li = e.target.closest("li[data-i]"); if (li && +li.dataset.i !== sAct) { sAct = +li.dataset.i; sShow(); } });
  sList.addEventListener("click", (e) => { const li = e.target.closest("li[data-i]"); if (li) { sAct = +li.dataset.i; sShow(); sIn.focus(); } });
  sDet.addEventListener("click", (e) => { const b = e.target.closest("button[data-a]"); if (b) sAction(b.dataset.a); });
  srch.addEventListener("click", (e) => { if (e.target === srch) closeSearch(); });
  $("#b-search").onclick = openSearch;

  // ------------------------------------------------------------------ input
  addEventListener("keydown", (e) => {
    if (srch.classList.contains("open")) { if (e.key === "Escape") { e.preventDefault(); closeSearch(); } else if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) e.preventDefault(); return; }
    if (ov.classList.contains("open")) { if (e.key === "Escape") closeSim(); return; }
    if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) { e.preventDefault(); grid.classList.remove("open"); openSearch(); return; }
    if (grid.classList.contains("open")) { if (e.key === "Escape" || e.key === "o" || e.key === "O") grid.classList.remove("open"); return; }
    if (["ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); next(); }
    else if (["ArrowLeft", "PageUp", "Backspace"].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(slides.length - 1);
    else if (e.key === "o" || e.key === "O") openGrid();
    else if (e.key === "f" || e.key === "F") toggleFull();
  });
  addEventListener("message", (e) => {
    if (e.origin !== location.origin || !e.data || !e.data.deckKey) return;
    dispatchEvent(new KeyboardEvent("keydown", { key: e.data.deckKey }));
  });
  const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
  $("#stage").addEventListener("click", (e) => {
    if (e.target.closest("button, a, iframe, .live, input, select")) return;
    (e.clientX < innerWidth * 0.25 ? prev : next)();
  });
  $("#b-next").onclick = next; $("#b-prev").onclick = prev;
  $("#b-grid").onclick = openGrid; $("#b-full").onclick = toggleFull;

  addEventListener("hashchange", () => { const n = parseInt(location.hash.slice(1), 10); if (Number.isFinite(n) && n - 1 !== cur) go(n - 1); });
  const start = parseInt(location.hash.slice(1), 10);
  go(Number.isFinite(start) ? start - 1 : 0);
  window.__DECK__ = { go, next, prev, get cur() { return cur; }, get step() { return step; } };
})();

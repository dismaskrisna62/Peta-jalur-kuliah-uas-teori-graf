# Isi Slide — UAS Teori Graf Kelompok 7
**Judul:** Peta Jalur Kuliah: Analisis Jaringan Prasyarat Kurikulum S1 Teknologi Informasi FT UNY 2025
Target durasi: ±14 menit, 20 slide (±40–50 detik per slide)

Keterangan: **[Visual]** = gambar/grafik yang ditaruh di slide · **[Ucap]** = poin yang diucapkan, tidak ditulis di slide.

---

## Slide 1 — Judul
- **Peta Jalur Kuliah**
- Analisis Jaringan Prasyarat Kurikulum S1 Teknologi Informasi FT UNY 2025 dengan Teori Graf
- UAS Teori Graf · Kelompok 7
- Anggota: Nama 1 (NIM) · Nama 2 (NIM) · Nama 3 (NIM) · Nama 4 (NIM)

**[Visual]** potongan peta graf dari web sebagai latar.

---

## Slide 2 — Permasalahan
**"Kalau gagal satu mata kuliah, apakah lulusnya mundur?"**
- Kurikulum TI UNY: 103 mata kuliah, 150 SKS, 8 semester
- Mata kuliah saling bergantung: materi semester awal dipakai di semester berikutnya
- Setiap mata kuliah hanya dibuka setahun sekali (gasal **atau** genap)
- Akibatnya, gagal satu mata kuliah bisa menunda mata kuliah lain secara berantai

**[Ucap]** Dekat dengan kehidupan kami sebagai mahasiswa. Mahasiswa sering tidak tahu mata kuliah mana yang "berbahaya" kalau tidak lulus.

---

## Slide 3 — Tujuan Analisis
1. Menemukan **mata kuliah paling kritis**, yaitu yang paling banyak menahan mata kuliah lain
2. Menemukan **rantai prasyarat terpanjang/terberat** dalam kurikulum
3. **Mensimulasikan** dampak gagal mata kuliah terhadap waktu lulus, per konsentrasi (Software Development, Jaringan, Multimedia)
4. Menyajikannya dalam **simulasi web** yang mudah dipakai mahasiswa

---

## Slide 4 — Sumber Data
| Data | Sumber | Cara memperoleh |
|---|---|---|
| Struktur kurikulum: kode, nama, SKS, semester, wajib/pilihan, konsentrasi | ti.ft.uny.ac.id/id/kurikulum | Web scraping (Python: requests + BeautifulSoup) |
| 94 RPS (PDF) | Tautan Google Drive di halaman yang sama | Unduh otomatis, lalu ekstraksi teks (pdftotext) |

- Validasi: kode, SKS, dan semester gasal/genap di **94 RPS cocok 100%** dengan tabel kurikulum; total 150 SKS dan T+P+L = SKS di semua baris
- **Temuan penting:** kolom "Mata Kuliah Prasyarat" di **semua 94 RPS berisi "–"**
- **Audit keterangan halaman:** tanda `**` (MKU Pilihan) tidak ada di tabel; tanda `*` hanya di 2 MK (PKn, KKN); MKU kode MWK+MWU = 14 SKS, bukan 16 + 2

**[Ucap]** Artinya kampus tidak menuliskan prasyarat resmi, sehingga sisi graf harus kami bangun sendiri (slide 8).

---

## Slide 5 — Pemodelan Graf
| Unsur | Isi |
|---|---|
| **Simpul (node)** | Mata kuliah → **103 simpul** (59 wajib, 44 pilihan) |
| **Sisi (edge)** | A → B: "A sebaiknya lulus sebelum B" → **89 sisi** |
| **Bobot simpul** | SKS mata kuliah |
| **Bobot sisi** | Kemiripan isi RPS (cosine similarity, 0–1) |

**Jenis graf:**
- **Berarah:** prasyarat punya arah, dari semester awal ke semester akhir
- **Asiklik (DAG):** tidak ada siklus (dicek dengan `nx.is_directed_acyclic_graph`)
- **Berbobot:** pada simpul (SKS) dan sisi (kemiripan)
- Sifat lain: 30 pasangan teori–praktik disimpan sebagai **ko-requisit**, bukan prasyarat; 32 simpul **terisolasi** (mata kuliah umum seperti Pancasila dan Agama)

**[Visual]** contoh kecil: Pemrograman 1 → Pemrograman 2 → Pemrograman Visual → Aplikasi Mobile.

---

## Slide 6 — Tipe Mata Kuliah (Jenis Simpul)
Setiap tipe diberi **warna + bentuk + ikon** sendiri supaya langsung terbedakan di graf.

| Kode visual | Tipe | Isi | Perlakuan di model |
|---|---|---|---|
| ⚪ lingkaran putih, tepi cyan | **Wajib prodi** | 50 MK · 106 SKS (Pemrograman 1, Basis Data, Tugas Akhir) | Punya panah prasyarat |
| ⬜ kotak abu-abu, garis putus-putus | **MKU wajib** `*` | 7 MK · 14 SKS (Agama, Pancasila, PKn, B. Indonesia, B. Inggris, PPB, Olahraga) | Tanpa panah (terisolasi) |
| ⬡ segi enam ungu muda | **MK lapangan** | Praktik Industri, KKN · 12 SKS · smt 7 | Tanpa panah |
| ⭐ bintang warna konsentrasi + 🔒 | **Pilihan wajib konsentrasi** `*1)` `*2)` `*3)` | 3 SKS per MK: SPK + Aplikasi Mobile (Software), Komunikasi Nirkabel (Jaringan), DKV + Pengolahan Citra (Multimedia) | Otomatis masuk rencana (R8) |
| 🟢🟡🩷 lingkaran warna konsentrasi | **Pilihan konsentrasi** `***` `****` `*****` | 8 MK · 16 SKS per konsentrasi | Hanya untuk konsentrasinya |
| 🔵 lingkaran biru muda | **Pilihan umum** (tanpa tanda) | 10 MK · 18 SKS · smt 4 & 6 saja | Bebas untuk semua konsentrasi |
| ⬚ slot kosong berangka | **Paket pilihan** | "Pilihan Semester 4/5/6" = 4 / 6 / 8 SKS | **Bukan simpul**, jadi aturan jatah SKS (R10) |
| — | **MKU pilihan** `**` | Tidak ada di tabel | Tidak dimodelkan |

Warna konsentrasi: 🟢 Software (#2ECC9A) · 🟡 Jaringan (#F5B942) · 🩷 Multimedia (#F27BA5). Warna tipe lain: wajib prodi #EAF7FB, MKU #8FA9C4, lapangan #B794F6, pilihan umum #B5E2F1. Oranye sengaja tidak dipakai karena di web berarti "ikut tertunda".

**[Visual]** screenshot legenda "Tipe mata kuliah" dari tab Peta mata kuliah di web (bentuk dan warnanya sama persis).
**[Ucap]** Teori dan praktik dengan nama sama dihitung satu unit (R9), misalnya Cloud Computing 1 + praktik 2 = 3 SKS.

---

## Slide 7 — Perbedaan Mencolok Antar-Tipe
| | ⚪ Wajib prodi | ⬜ MKU wajib | ⬡ Lapangan | ⭐ Wajib konsentrasi | 🟢 Pilihan konsentrasi | 🔵 Pilihan umum |
|---|---|---|---|---|---|---|
| **Diambil oleh** | Semua | Semua | Semua | 1 konsentrasi, otomatis | 1 konsentrasi, dipilih | Siapa saja, dipilih |
| **Punya panah prasyarat?** | ✅ | ❌ | ❌ | ✅ | ✅ | ✅ |
| **Gagal → MK lain tertunda karena prasyarat?** | ✅ bisa sampai 11 MK lain | ❌ | ❌ | ⚠️ sedikit (SPK → AI; Kom. Nirkabel → IoT) | ❌ | ❌ |
| **Gagal → telat lulus?** | ⚠️ hanya di ujung rantai: **Capstone +2, TA +2** | ❌ | ✅ **selalu: PI +1, KKN +1** | ❌ | ❌ | ❌ |
| **Pengaruh ke total SKS** | Tetap | Tetap | Tetap | **Penyebab > 150 SKS** (3 SKS tidak pas dengan jatah 4/6) | Pengisi jatah | Pengisi jatah, tidak ada di smt 5 |

**3 perbedaan paling mencolok:**
1. **Ada panah vs tidak:** MKU dan MK lapangan berdiri sendiri, sedangkan wajib prodi menjadi rantai utama
2. **Penyebab telat berbeda:** wajib prodi telat karena **rantai prasyarat**; MK lapangan telat karena **hanya dibuka di semester gasal** (smt 7 → ulang di smt 9)
3. **Wajib konsentrasi tidak seimbang:** Software & Multimedia 6 SKS, Jaringan hanya 3 SKS

**[Ucap]** Jadi mahasiswa tidak perlu panik bila gagal MKU atau mata kuliah pilihan; yang perlu dijaga adalah fondasi semester 1–3 dan mata kuliah semester akhir.

---

## Slide 8 — Cara Membangun Sisi (Data Buatan, Dijelaskan Jujur)
| Sumber sisi | Jumlah | Cara |
|---|---|---|
| **A. Nama mata kuliah** | 6 | Urutan tersurat: Pemrograman 1 → 2, Kalkulus Diferensial → Integral |
| **B. Kemiripan isi RPS** | 72 | TF-IDF + cosine similarity pada deskripsi, CPMK, bahan kajian. Ambil ≤ 2 mata kuliah semester lebih awal dengan kemiripan ≥ 0,12 |
| **C. Kurasi manual** | 11 | 9 sisi dihapus (mirip karena kata umum saja), sisi ditambah bila RPS menyebut materi mata kuliah asal |

- Aturan tambahan: mata kuliah umum (MKU) tidak diberi sisi; mata kuliah wajib tidak boleh berprasyarat mata kuliah pilihan; praktik mewarisi prasyarat teorinya
- Tingkat keyakinan sisi: **tinggi 6 · sedang 22 · rendah 61**

**[Ucap]** Sisi ini adalah pemodelan kelompok, bukan prasyarat resmi kampus.

---

## Slide 9 — Konsep & Metode Graf yang Dipakai
| Pertanyaan | Konsep/metode | Alasan |
|---|---|---|
| Urutan ambil mata kuliah yang sah? | **Topological sort** | Hanya berlaku di DAG; memberi urutan tanpa melanggar prasyarat |
| Mata kuliah mana yang paling menahan? | **Blocking factor & kompleksitas struktural** (Heileman dkk., 2018) | Menghitung berapa mata kuliah/SKS yang ikut tertunda |
| Rantai terpanjang? | **Longest path pada DAG** (berbobot SKS) | Jalur kritis menentukan batas waktu minimum |
| Mata kuliah fondasi? | **PageRank pada graf terbalik** (Stavrinides & Zuev, 2023) | Fondasi = banyak mata kuliah lanjut yang "menunjuk" ke sana |
| Alur pengetahuan utama? | **Search Path Count & main path** (Hummon & Doreian, 1989) | Mencari jalur yang paling sering dilewati |
| Dampak gagal ke waktu lulus? | **Simulasi list scheduling** di atas DAG | Menggabungkan prasyarat, gasal/genap, dan batas 24 SKS |

---

## Slide 10 — Langkah Penyelesaian
1. **Scraping** kurikulum → `courses.csv` (103 mata kuliah)
2. **Unduh & ekstraksi** 94 RPS → teks
3. **Bangun sisi** A + B (TF-IDF) + C (kurasi) → `edges.csv`
4. **Analisis graf** dengan NetworkX → `metrics.csv`, `curriculum.gexf`
5. **Simulasi** gagal mata kuliah per konsentrasi → `simulasi_konsentrasi.csv`
6. **Visualisasi** di simulasi web interaktif

**Perangkat lunak:** Python (pandas, scikit-learn, **NetworkX**), pdftotext, HTML/CSS/JavaScript untuk web; file `.gexf` bisa dibuka di Gephi.

---

## Slide 11 — Aturan Simulasi
| Aturan | Keterangan |
|---|---|
| R1 | Mata kuliah hanya dibuka di semester gasal **atau** genap *(sesuai RPS)* |
| R2 | Mata kuliah baru boleh diambil setelah semua prasyaratnya lulus |
| R3 | Tidak boleh mengambil lebih awal dari semester resminya |
| R4 | Maksimal **24 SKS** per semester *(asumsi)* |
| R5 | Mata kuliah yang gagal diulang di kesempatan berikutnya (+2 semester) |
| R6 | Prioritas: semester resmi lebih awal, lalu yang kompleksitasnya terbesar |

- Rencana studi per konsentrasi: semua mata kuliah wajib + wajib konsentrasi + pilihan (min. 4/6/8 SKS di semester 4/5/6) → **151–152 SKS**
- Mengapa > 150? **Semester 5:** wajib konsentrasi 3 SKS + pilihan lain selalu 2 SKS → jatah 6 SKS tidak bisa pas (min. 7). Ini sifat kurikulum, bukan asumsi kami
- Uji: setiap mata kuliah dalam rencana digagalkan satu per satu (**209 skenario** untuk 3 konsentrasi)

---

## Slide 12 — Visualisasi Jaringan
**[Visual]** screenshot tab "Peta mata kuliah": simpul per semester, panah cyan, rantai terberat disorot.

- Kiri → kanan = semester 1 → 8
- Ukuran lingkaran = kompleksitas (semakin besar, semakin banyak yang bergantung)
- Warna = wajib / pilihan per konsentrasi
- Garis tebal = sangat yakin; putus-putus = perkiraan dari kemiripan RPS

---

## Slide 13 — Hasil 1: Mata Kuliah Paling Kritis
| Mata kuliah | Smt | MK ikut tertahan | SKS tertahan | Kompleksitas |
|---|---|---|---|---|
| **Pemrograman 1** | 1 | 12 | 22 | **30** |
| Rekayasa Perangkat Lunak | 3 | 12 | 23 | 29 |
| Jaringan Komputer | 3 | 11 | 21 | 27 |
| Elektronika Digital | 1 | 9 | 18 | 26 |
| Logika | 1 | 8 | 16 | 24 |

- PageRank terbalik (mata kuliah fondasi) teratas: **Rekayasa Perangkat Lunak, Pemrograman 1, Jaringan Komputer**
- **Makna:** mata kuliah fondasi ada di **semester 1–3**, jadi semester awal paling menentukan

---

## Slide 14 — Hasil 2: Rantai Prasyarat
- **Rantai terpanjang (jumlah MK):** Pemrograman 1 → Pemrograman 2 → Pemrograman Visual → Pengembangan Aplikasi Mobile (4 MK)
- **Jalur kritis berbobot SKS:** Metodologi Penelitian → Tugas Akhir Sarjana (11 SKS)
- **Main path (SPC):** Elektronika Digital → Struktur Diskret → Teori Graf dan Aplikasinya → Analisis Algoritma

**Makna:** rantai kurikulum ini **pendek** (maksimal 4 MK), sehingga masih ada ruang untuk mengejar ketertinggalan.

---

## Slide 15 — Hasil 3: Simulasi Gagal Satu Mata Kuliah
| Konsentrasi | MK dalam rencana | Gagal 1 MK → lulus mundur |
|---|---|---|
| Software Development | 70 MK / 152 SKS | 4 MK |
| Jaringan | 69 MK / 151 SKS | 4 MK |
| Multimedia | 70 MK / 152 SKS | 4 MK |

Empat mata kuliah yang **pasti** membuat telat (sama di semua konsentrasi):
- **Capstone Project** (+2 semester) · **Tugas Akhir Sarjana** (+2) · **Praktik Industri** (+1) · **KKN** (+1)

Gagal **Pemrograman 1** → 10–11 MK lain bergeser jadwal, **tetapi tetap lulus semester 8**.

---

## Slide 16 — Makna Hasil (Menjawab Permasalahan)
- **Gagal di semester awal ≠ pasti telat lulus.** Semester 7–8 hanya 12 dan 8 SKS, jadi masih muat untuk mengulang
- **Yang paling berisiko justru di akhir:** mata kuliah semester 6–8 tidak punya "semester cadangan"
- **Fondasi semester 1–3** (Pemrograman 1, Rekayasa Perangkat Lunak, Jaringan Komputer) paling banyak menggeser jadwal, jadi perlu diprioritaskan
- Rekomendasi: dosen PA dapat memakai peta ini untuk memberi peringatan dini

**[Visual]** screenshot tab "Cek mata kuliahku" (contoh: gagal Capstone Project → lulus semester 10).

---

## Slide 17 — Demo Simulasi Web
**[Visual]** 3 screenshot kecil + QR/tautan web

1. **Peta mata kuliah:** arahkan kursor, rantai prasyarat menyala
2. **Cek mata kuliahku:** pilih semester, klik mata kuliah yang dikhawatirkan, lihat dampaknya
3. **Rencana & simulasi:** pilih konsentrasi dan mata kuliah pilihan di graf, lalu uji skenario gagal

**[Ucap]** Demo langsung ±2 menit.

---

## Slide 18 — Keterbatasan
- **Prasyarat buatan:** semua RPS menulis prasyarat "–"; sisi berasal dari nama, kemiripan teks, dan kurasi kelompok, sehingga **perlu divalidasi prodi**
- **61 dari 89 sisi** berkeyakinan rendah (hanya dari kemiripan kata)
- **Asumsi:** batas 24 SKS, semua mata kuliah dibuka tiap tahun, mahasiswa langsung mengulang dan lulus di kesempatan berikutnya
- Tidak memperhitungkan IP, jadwal bentrok, atau kapasitas kelas
- 9 mata kuliah tidak punya RPS (KKN, Pengolahan Citra Digital, dll.)
- **Ketidakkonsistenan sumber:** jatah pilihan semester 5 (6 SKS) mustahil dipenuhi tepat → rencana 151–152 SKS; keterangan MKU (16 + 2 SKS, tanda `*`/`**`) tidak cocok dengan tabel; wajib konsentrasi Jaringan hanya 3 SKS vs 6 SKS konsentrasi lain

---

## Slide 19 — Kesimpulan
1. Kurikulum TI UNY dapat dimodelkan sebagai **DAG berbobot** dengan 103 simpul dan 89 sisi
2. **Pemrograman 1** adalah mata kuliah paling kritis (kompleksitas 30)
3. Gagal satu mata kuliah **hanya membuat telat** bila mata kuliah itu ada di akhir rantai: **Capstone, Tugas Akhir, Praktik Industri, KKN**
4. Simulasi web membantu mahasiswa merencanakan studi dan mengantisipasi kegagalan

---

## Slide 20 — Referensi & Lampiran
- Heileman, G. L., dkk. (2018). *Curricular analytics: A framework for quantifying the impact of curricular reforms and pedagogical innovations.* arXiv:1811.09676
- Stavrinides, P., & Zuev, K. M. (2023). Course-prerequisite networks for analyzing and understanding academic curricula. *Applied Network Science, 8*, 19
- Hummon, N. P., & Doreian, P. (1989). Connectivity in a citation network: The development of DNA theory. *Social Networks, 11*(1), 39–63
- Batagelj, V. (2003). Efficient algorithms for citation network analysis. arXiv:cs/0309023
- Brandes, U. (2001). A faster algorithm for betweenness centrality. *Journal of Mathematical Sociology, 25*(2), 163–177
- Data: https://ti.ft.uny.ac.id/id/kurikulum

**Lampiran:** syntax program = folder `scripts/` (01–07) · database = folder `data/` (CSV + GEXF) · simulasi web = folder `web/` → *[isi tautan Google Drive/GitHub]*

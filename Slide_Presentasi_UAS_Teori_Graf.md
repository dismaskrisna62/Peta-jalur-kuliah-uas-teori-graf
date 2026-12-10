---
marp: true
paginate: true
style: |
  section { background: #053B70; color: #fff; font-family: Poppins, "Segoe UI", Arial, sans-serif; font-size: 26px; }
  h1, h2 { color: #0CCBD9; font-family: Arial, sans-serif; }
  strong { color: #B4EBE0; }
  table { font-size: 20px; color: #1B1F2A; }
  th { background: #0CCBD9; color: #053B70; }
  section.lead h1 { font-size: 54px; }
---

<!-- _class: lead -->

# Peta Jalur Kuliah

## Analisis Jaringan Prasyarat Kurikulum S1 Teknologi Informasi FT UNY 2025

UAS Teori Graf · Kelompok 7

| Nama | NIM |
|---|---|
| Nama Anggota 1 | NIM |
| Nama Anggota 2 | NIM |
| Nama Anggota 3 | NIM |
| Nama Anggota 4 | NIM |

---

# Permasalahan & Tujuan

**"Kalau gagal satu mata kuliah, apakah lulusnya mundur?"**

- 103 mata kuliah, 150 SKS, 8 semester; mata kuliah saling bergantung
- Tiap mata kuliah dibuka **setahun sekali** (gasal atau genap), jadi gagal bisa menunda yang lain secara berantai

**Tujuan:**
1. Menemukan **mata kuliah paling kritis** dan **rantai prasyarat** terpanjang
2. **Mensimulasikan** dampak gagal mata kuliah terhadap waktu lulus, per konsentrasi
3. Menyajikannya dalam **simulasi web** untuk mahasiswa

<!-- Dekat dengan kehidupan mahasiswa: kita sering tidak tahu mata kuliah mana yang "berbahaya" kalau tidak lulus. -->

---

# Sumber Data

| Data | Sumber | Cara |
|---|---|---|
| Struktur kurikulum (103 MK) | ti.ft.uny.ac.id/id/kurikulum | Web scraping |
| 94 RPS (PDF) | Tautan Google Drive di halaman yang sama | Unduh + ekstraksi teks |

- Kode, SKS, dan semester di RPS **cocok 100%** dengan tabel kurikulum
- **Semua 94 RPS menulis prasyarat "–"** → prasyarat harus dimodelkan sendiri

---

# Pemodelan Graf

| Unsur | Isi |
|---|---|
| **Simpul** | Mata kuliah → **103 simpul** |
| **Sisi** | A → B = "A sebaiknya lulus sebelum B" → **89 sisi** |
| **Bobot simpul** | SKS |
| **Bobot sisi** | Kemiripan isi RPS (0–1) |

Jenis graf: **berarah · asiklik (DAG) · berbobot**

- 30 pasangan teori–praktik = **ko-requisit**, bukan prasyarat
- 32 simpul **terisolasi** (contoh: MKU)

---

# Tipe Mata Kuliah (Jenis Simpul)

| Simbol | Tipe | Jumlah |
|---|---|---|
| ⚪ lingkaran putih | Wajib prodi | 50 MK · 106 SKS |
| ⬜ kotak abu-abu | MKU wajib `*` | 7 MK · 14 SKS |
| ⬡ segi enam ungu | MK lapangan (PI, KKN) | 2 MK · 12 SKS |
| ⭐ bintang | Pilihan wajib konsentrasi `*1)` `*2)` `*3)` | 3–6 SKS per konsentrasi |
| ● warna konsentrasi | Pilihan konsentrasi `***` `****` `*****` | 8 MK per konsentrasi |
| ● biru muda | Pilihan umum | 10 MK · 18 SKS |

Warna konsentrasi: 🟢 Software · 🟡 Jaringan · 🩷 Multimedia

---

# Perbedaan Mencolok Antar-Tipe

| | Wajib prodi | MKU | Lapangan | Wajib konsentrasi | Pilihan |
|---|---|---|---|---|---|
| Punya panah? | ✅ | ❌ | ❌ | ✅ | ✅ |
| Gagal → MK lain tertunda? | ✅ | ❌ | ❌ | ⚠️ sedikit | ❌ |
| Gagal → telat lulus? | ⚠️ di ujung rantai | ❌ | ✅ selalu | ❌ | ❌ |

- Wajib prodi telat karena **rantai prasyarat**
- MK lapangan telat karena **hanya dibuka di semester gasal**

---

# Membangun Sisi (Data Buatan)

| Sumber | Jumlah | Cara |
|---|---|---|
| A. Nama MK | 6 | Pemrograman 1 → 2, Kalkulus Diferensial → Integral |
| B. Kemiripan RPS | 72 | TF-IDF + cosine similarity, ≤ 2 sisi per MK, ambang 0,12 |
| C. Kurasi manual | 11 | Dihapus jika mirip karena kata umum; ditambah jika ada bukti di RPS |

Keyakinan sisi: **tinggi 6 · sedang 22 · rendah 61**

⚠️ Sisi = **pemodelan kelompok**, bukan prasyarat resmi kampus

---

# Konsep & Metode Graf

| Pertanyaan | Metode |
|---|---|
| Urutan ambil MK yang sah? | **Topological sort** |
| MK mana yang paling menahan? | **Blocking factor & kompleksitas** (Heileman, 2018) |
| Rantai terpanjang? | **Longest path DAG** (bobot SKS) |
| MK fondasi? | **PageRank graf terbalik** (Stavrinides & Zuev, 2023) |
| Alur pengetahuan utama? | **Main path / SPC** (Hummon & Doreian, 1989) |
| Dampak ke waktu lulus? | **Simulasi list scheduling** |

---

# Langkah Penyelesaian

1. Scraping kurikulum → `courses.csv`
2. Unduh dan ekstraksi 94 RPS → teks
3. Bangun sisi (A + B + C) → `edges.csv`
4. Hitung metrik graf → `metrics.csv`, `curriculum.gexf`
5. Simulasi gagal MK → `simulasi_konsentrasi.csv`
6. Visualisasi di web interaktif

**Perangkat lunak:** Python (pandas, scikit-learn, **NetworkX**) · HTML/CSS/JS · `.gexf` untuk Gephi

---

# Aturan Simulasi

| | Aturan |
|---|---|
| R1 | MK hanya dibuka di semester gasal **atau** genap |
| R2 | Ambil MK setelah semua prasyaratnya lulus |
| R3 | Tidak boleh lebih awal dari semester resmi |
| R4 | Maksimal **24 SKS** per semester *(asumsi)* |
| R5 | MK gagal diulang di kesempatan berikutnya (+2 semester) |

- Rencana: wajib + pilihan konsentrasi (min. 4 / 6 / 8 SKS di semester 4 / 5 / 6)
- Uji **209 skenario**: tiap MK digagalkan satu per satu, untuk 3 konsentrasi

---

# Visualisasi & Simulasi Web

![w:820](screenshot-peta.png)

- **Peta mata kuliah:** kiri → kanan = semester 1 → 8; bentuk & warna = tipe; ukuran = kompleksitas
- **Cek mata kuliahku:** pilih semester → klik MK → lihat dampaknya
- **Rencana & simulasi:** pilih konsentrasi dan MK pilihan di graf → uji skenario

🔗 *[link simulasi web]*

<!-- Ganti screenshot-peta.png dengan screenshot tab "Peta mata kuliah". Demo langsung ±2 menit. -->

---

# Hasil 1: Mata Kuliah Paling Kritis

| Mata kuliah | Smt | MK tertahan | SKS tertahan | Kompleksitas |
|---|---|---|---|---|
| **Pemrograman 1** | 1 | 12 | 22 | **30** |
| Rekayasa Perangkat Lunak | 3 | 12 | 23 | 29 |
| Jaringan Komputer | 3 | 11 | 21 | 27 |
| Elektronika Digital | 1 | 9 | 18 | 26 |
| Logika | 1 | 8 | 16 | 24 |

→ Fondasi kurikulum ada di **semester 1–3**

---

# Hasil 2: Rantai Prasyarat

- **Terpanjang:** Pemrograman 1 → Pemrograman 2 → Pemrograman Visual → Pengembangan Aplikasi Mobile
- **Terberat (SKS):** Metodologi Penelitian → Tugas Akhir Sarjana = 11 SKS
- **Main path:** Elektronika Digital → Struktur Diskret → Teori Graf dan Aplikasinya → Analisis Algoritma

→ Rantai **pendek** (maks. 4 MK), jadi masih ada ruang untuk mengejar

---

# Hasil 3: Simulasi Gagal Satu MK

| Konsentrasi | Rencana | Tetap lulus smt 8 |
|---|---|---|
| Software Development | 70 MK · 152 SKS | 66 dari 70 MK |
| Jaringan | 69 MK · 151 SKS | 65 dari 69 MK |
| Multimedia | 70 MK · 152 SKS | 66 dari 70 MK |

**Pasti telat** jika gagal: Capstone Project (+2) · Tugas Akhir (+2) · Praktik Industri (+1) · KKN (+1)

Gagal Pemrograman 1 → 10–11 MK lain bergeser, **tetap lulus semester 8**

---

# Keterbatasan

- Prasyarat **buatan**: RPS tidak mencantumkan prasyarat resmi
- **61 dari 89 sisi** berkeyakinan rendah
- Asumsi: maks. 24 SKS, langsung mengulang dan lulus
- Tidak memperhitungkan IP, bentrok jadwal, kapasitas kelas
- 9 MK tanpa RPS
- Sumber tidak konsisten: tanda MKU `**` tidak ada di tabel; jatah semester 5 mustahil pas

---

# Makna & Kesimpulan

1. Kurikulum TI UNY = **DAG berbobot**, 103 simpul dan 89 sisi
2. **Fondasi ada di semester 1–3:** Pemrograman 1 paling kritis, perlu diprioritaskan
3. **Gagal di awal ≠ pasti telat:** ±94% skenario tetap lulus semester 8, karena semester 7–8 ringan (12 dan 8 SKS)
4. **Risiko terbesar di akhir studi:** Capstone, Tugas Akhir, Praktik Industri, KKN
5. **Total SKS pasti > 150:** jatah pilihan semester 5 (6 SKS) tidak bisa pas

---

# Referensi & Lampiran

- Heileman dkk. (2018). Curricular analytics. arXiv:1811.09676
- Stavrinides & Zuev (2023). Course-prerequisite networks… *Applied Network Science, 8*, 19
- Hummon & Doreian (1989). Connectivity in a citation network. *Social Networks, 11*(1)
- Batagelj (2003). Efficient algorithms for citation network analysis. arXiv:cs/0309023
- Brandes (2001). A faster algorithm for betweenness centrality. *J. Math. Sociology, 25*(2)

| Berkas | Lokasi |
|---|---|
| Syntax program | `scripts/` (01–07) → *[link]* |
| Database | `data/` (CSV + GEXF) → *[link]* |
| Simulasi web | `web/` → *[link]* |
| Data asli | ti.ft.uny.ac.id/id/kurikulum |

---

<!-- _class: lead -->
# Terima kasih

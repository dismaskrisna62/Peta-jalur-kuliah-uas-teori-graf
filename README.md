# Peta Jalur Kuliah — Analisis Jaringan Prasyarat Kurikulum TI FT UNY

UAS Teori Graf · Kelompok 7

Kurikulum 2025 S1 Teknologi Informasi FT UNY dimodelkan sebagai graf berarah tanpa siklus (DAG) dengan 103 simpul (mata kuliah) dan 89 sisi (prasyarat hasil pemodelan). Graf dianalisis dengan metrik graf (blocking, delay, kompleksitas, PageRank, main path) dan simulasi kegagalan mata kuliah.

- Presentasi + simulasi: https://ppt-simulasi-graf-kurikulum.vercel.app
- Data asli kurikulum: https://ti.ft.uny.ac.id/id/kurikulum

## Isi repo

| Folder / berkas | Isi |
| --- | --- |
| `scripts/` | Syntax program Python, dijalankan berurutan `01` sampai `07` |
| `data/` | Database: CSV hasil olahan, `curriculum.gexf` (Gephi), teks dan PDF RPS |
| `WEB PPT + simulasi graf/` | Website presentasi 18 slide + simulasi interaktif (`sim/`) |
| `web/` | Versi awal simulasi web |
| `Presentasi_UAS_Teori_Graf_Kelompok7.pptx` / `.pdf` | Berkas presentasi |
| `Metode Analisis Kurikulum TI UNY.docx` | Penjelasan metode |

## Menjalankan ulang analisis

Butuh Python 3, `pandas`, `numpy`, `scikit-learn`, `networkx`, `requests`, `beautifulsoup4`, dan `pdftotext` (Poppler).

```
python scripts/01_scrape_kurikulum.py
python scripts/02_download_rps.py
python scripts/03_extract_rps.py
python scripts/04_build_edges.py
python scripts/05_analyze_graph.py
python scripts/06_simulate.py
python scripts/07_export_web.py
```

## Menjalankan website secara lokal

```
cd "WEB PPT + simulasi graf"
python -m http.server 8770
```

Lalu buka http://localhost:8770.

## Catatan

RPS resmi tidak mencantumkan prasyarat, jadi 89 sisi adalah pemodelan kelompok (nama MK, kemiripan isi RPS dengan TF-IDF + cosine similarity, dan kurasi manual), bukan prasyarat resmi kampus. Setiap sisi diberi sumber dan tingkat keyakinan di `data/edges.csv`.

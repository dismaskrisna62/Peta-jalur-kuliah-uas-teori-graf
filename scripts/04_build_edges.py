"""Langkah 4 - Susun edge prasyarat BUATAN berbasis isi RPS.

Semua RPS resmi mengisi "Mata Kuliah Prasyarat: -", jadi edge di sini adalah
pemodelan kelompok. Setiap edge diberi kolom `sumber` agar asal-usulnya jelas:

  A_nama        : urutan bernomor / pasangan berurutan yang tersurat di nama MK
  B_rps_tfidf   : kemiripan isi RPS (deskripsi + CPMK + bahan kajian),
                  TF-IDF + cosine similarity, hanya dari semester lebih awal
  K_korequisit  : pasangan teori <-> praktik di semester yang sama
                  (BUKAN prasyarat; disimpan terpisah, tidak masuk DAG)

Keluaran: data/edges.csv, data/korequisit.csv, data/similarity_matrix.csv
"""
import re
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

# Parameter model (ubah di sini untuk analisis sensitivitas)
TAU = 0.12          # ambang minimum cosine similarity
TOP_K = 2           # maksimum prasyarat B per MK
UMUM = ("MWK", "MWU")  # MK umum universitas: tidak diberi edge kemiripan

STOP = set("""
yang dan di ke dari dalam untuk pada dengan ini itu atau serta sebagai oleh adalah akan
dapat mampu mahasiswa mata kuliah matakuliah membahas mempelajari memahami menjelaskan
menerapkan menganalisis konsep dasar materi tentang secara melalui berbagai terhadap
juga tersebut bentuk metode pembelajaran ceramah diskusi tugas kehadiran keaktifan menit
presentasi studi kasus praktik praktikum minggu uts uas ujian tengah akhir semester
penilaian referensi membaca kerja mandiri demonstrasi eksperimen pengalaman belajar
indikator teknik waktu cpmk cpl lulusan menguasai pengetahuan luas mendalam sains
rekayasa keterampilan dimiliki mengambil keputusan tepat menyelesaikan suatu permasalahan
pekerjaan isu terkini menyediakan solusi pemanfaatan teknologi informasi kemampuan
memiliki menunjukkan sikap bertanggung jawab bekerja sama tim proyek project based
case learning daring luring tatap muka sesuai baik benar serta antara lain hingga
setiap tiap para agar bagi sehingga sistem aplikasi
""".split())


def clean(t: str) -> str:
    t = re.sub(r"Lulusan [^.]*\.", " ", str(t))          # buang kalimat CPL (boilerplate)
    t = re.sub(r"[^a-zA-Z ]", " ", t.lower())
    return " ".join(w for w in t.split() if len(w) > 2 and w not in STOP)


def base_name(nama: str) -> str:
    return re.sub(r"^Praktik\s+", "", nama).replace("Pengembangan Service API", "Pengembangan Service API")


def main() -> None:
    c = pd.read_csv(DATA / "courses.csv", dtype=str).fillna("")
    c = c[c.kode.str.match(r"^[A-Z]{3}\d")].copy()          # buang slot "Paket Pilihan"
    c["semester"] = c.semester.astype(int)
    r = pd.read_csv(DATA / "rps_extract.csv", dtype=str).fillna("")
    d = c.merge(r, on="kode", how="left").fillna("")
    d["teks"] = (d.nama + " " + d.nama + " " + d.deskripsi + " " + d.cpmk + " " + d.bahan_kajian).map(clean)

    edges, koreq = [], []

    # --- A: aturan nama tersurat ---------------------------------------------
    A_RULES = [("Pemrograman 1", "Pemrograman 2"), ("Praktik Pemrograman 1", "Praktik Pemrograman 2"),
               ("Kalkulus Diferensial", "Kalkulus Integral"), ("Pemrograman Web", "Aplikasi Web")]
    idx = {n: k for n, k in zip(d.nama, d.kode)}
    for a, b in A_RULES:
        edges.append({"dari": idx[a], "ke": idx[b], "sumber": "A_nama", "bobot": 1.0})

    # --- K: pasangan teori <-> praktik ------------------------------------------
    for k, n, s in zip(d.kode, d.nama, d.semester):
        if n.startswith("Praktik "):
            base = n.replace("Praktik ", "", 1).replace("Pengembangan Service API", "Perancangan dan Pengembangan Service API")
            m = d[(d.nama == base) & (d.semester == s)]
            if len(m):
                koreq.append({"teori": m.kode.iloc[0], "praktik": k, "semester": s})

    # --- B: kemiripan RPS --------------------------------------------------------
    has = d.teks.str.len() > 50
    vec = TfidfVectorizer(min_df=2, max_df=0.35, ngram_range=(1, 2), sublinear_tf=True)
    X = vec.fit_transform(d.teks)
    S = cosine_similarity(X)
    np.fill_diagonal(S, 0)
    pd.DataFrame(S, index=d.kode, columns=d.kode).round(4).to_csv(DATA / "similarity_matrix.csv")

    kode, sem = d.kode.tolist(), d.semester.tolist()
    umum = d.kode.str.startswith(UMUM).tolist()
    pilihan = (d.status == "Mata Kuliah Pilihan").tolist()
    pair_of = {p["praktik"]: p["teori"] for p in koreq}
    existing = {(e["dari"], e["ke"]) for e in edges}
    for j in range(len(d)):
        if umum[j] or not has.iloc[j] or kode[j] in pair_of:   # praktik mewarisi prasyarat teorinya
            continue
        cand = [(S[i, j], i) for i in range(len(d))
                if sem[i] < sem[j] and not umum[i] and has.iloc[i] and kode[i] not in pair_of
                and not (pilihan[i] and not pilihan[j])]   # MK wajib tidak boleh berprasyarat MK pilihan
        for s, i in sorted(cand, reverse=True)[:TOP_K]:
            if s >= TAU and (kode[i], kode[j]) not in existing:
                edges.append({"dari": kode[i], "ke": kode[j], "sumber": "B_rps_tfidf", "bobot": round(float(s), 4)})
                existing.add((kode[i], kode[j]))

    # --- C: kurasi manual berbasis bukti teks RPS (data/edge_kurasi.csv) ----------
    kur = pd.read_csv(DATA / "edge_kurasi.csv", dtype=str)
    for k in kur.itertuples():
        if k.aksi == "hapus":
            n0 = len(edges)
            edges = [e for e in edges if (e["dari"], e["ke"]) != (k.dari, k.ke)]
            assert len(edges) == n0 - 1, f"Edge kurasi tidak ditemukan: {k.dari}->{k.ke}"
            existing.discard((k.dari, k.ke))
        elif (k.dari, k.ke) not in existing:
            edges.append({"dari": k.dari, "ke": k.ke, "sumber": "C_kurasi_rps", "bobot": round(float(S[kode.index(k.dari), kode.index(k.ke)]), 4)})
            existing.add((k.dari, k.ke))

    # praktik mewarisi prasyarat teorinya (dengan sumber yang sama)
    for p in koreq:
        for e in [e for e in edges if e["ke"] == p["teori"]]:
            if (e["dari"], p["praktik"]) not in existing:
                edges.append({**e, "ke": p["praktik"], "sumber": e["sumber"] + "+warisan_praktik"})
                existing.add((e["dari"], p["praktik"]))

    E = pd.DataFrame(edges)
    nm = dict(zip(d.kode, d.nama)); sm = dict(zip(d.kode, d.semester))
    E.insert(1, "nama_dari", E.dari.map(nm)); E.insert(3, "nama_ke", E.ke.map(nm))
    E["smt_dari"] = E.dari.map(sm); E["smt_ke"] = E.ke.map(sm)
    E["keyakinan"] = np.where(E.sumber.str.startswith("A"), "tinggi",
                              np.where(E.sumber.str.startswith("C") | (E.bobot >= 0.20), "sedang", "rendah"))
    assert (E.smt_dari < E.smt_ke).all(), "Ada edge yang tidak maju semester!"
    E.to_csv(DATA / "edges.csv", index=False, encoding="utf-8")
    pd.DataFrame(koreq).to_csv(DATA / "korequisit.csv", index=False)

    print(f"Node: {len(d)} | Edge prasyarat: {len(E)} | Pasangan korequisit: {len(koreq)}")
    print(E.sumber.value_counts().to_string())
    print(f"Parameter: TAU={TAU}, TOP_K={TOP_K}")


if __name__ == "__main__":
    main()

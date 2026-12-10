"""Aturan pemilihan MK pilihan per konsentrasi (dipakai 06_simulate.py dan 07_export_web.py).

Sumber penanda: keterangan di halaman kurikulum resmi.
  *1) / ***    -> Software Development (Information System and Software Development / RPL)
  *2) / ****   -> Jaringan (Network System / Jaringan Komputer)
  *3) / *****  -> Multimedia (Digital Media Development)
  *1) *2) *3)  = pilihan WAJIB konsentrasi;  *** **** ***** = pilihan konsentrasi
  tanpa penanda = pilihan umum (boleh diambil semua konsentrasi)

Aturan rencana studi (R7-R10 melengkapi R1-R6 di 06_simulate.py):
  R7  Semua MK wajib prodi tetap diambil.
  R8  MK pilihan wajib konsentrasi otomatis diambil.
  R9  Teori dan praktik dengan nama sama diambil berpasangan (satu unit).        -> ASUMSI
  R10 SKS pilihan per semester >= alokasi struktur (smt 4: 4, smt 5: 6, smt 6: 8),
      dan beban total semester <= 24 SKS.                                         -> ASUMSI
      Hasil audit halaman kurikulum (7 Des 2026):
      - Smt 5: alokasi 6 SKS TIDAK MUNGKIN dipenuhi tepat oleh konsentrasi mana pun, bahkan tanpa R9.
        Wajib konsentrasi = 3 SKS (teori 1 + praktik 2) dan semua pilihan lain di smt 5 bernilai 2 SKS
        (tidak ada pilihan umum), jadi totalnya selalu ganjil -> minimal 7 SKS -> total studi minimal 151 SKS.
      - Smt 4: 4 SKS hanya bisa tepat bila teori diambil tanpa praktiknya (mis. SPK 3 + Cloud Computing
        teori 1). Dengan R9 minimalnya 5 SKS (Software/Multimedia).
      Akibatnya rencana studi = 151 SKS (Jaringan) atau 152 SKS (Software, Multimedia).
  R11 MK pilihan yang prasyaratnya MK pilihan lain hanya boleh diambil bila prasyarat itu ikut dipilih.
"""

ALOKASI = {4: 4, 5: 6, 6: 8}
BATAS_SKS = 24

KONSENTRASI = {
    "software": {"label": "Software Development", "wajib": "*1)", "opsi": "***",
                 "deskripsi": "Information System and Software Development / Rekayasa Perangkat Lunak"},
    "jaringan": {"label": "Jaringan", "wajib": "*2)", "opsi": "****",
                 "deskripsi": "Network System / Jaringan Komputer"},
    "multimedia": {"label": "Multimedia", "wajib": "*3)", "opsi": "*****",
                   "deskripsi": "Digital Media Development / Multimedia"},
}

# Rencana bawaan (kode teori; praktik pasangannya ikut otomatis). Dipilih agar memenuhi R7-R11.
RENCANA_BAWAAN = {
    "software":   ["INF60130", "INF60227",            # smt 4: SPK (wajib konsentrasi) + Bisnis Era Transformasi Digital
                   "INF60145", "INF60249",            # smt 5: Aplikasi Mobile (wajib) + Manajemen SI
                   "INF60257", "INF60269"],           # smt 6: PSBO + Artificial Intelligence
    "jaringan":   ["INF60227", "INF60289",            # smt 4: BETD + Metode Numerik
                   "INF60147", "INF60251",            # smt 5: Komunikasi Nirkabel (wajib) + Administrasi Jaringan
                   "INF60259", "INF60271"],           # smt 6: Jaringan Terdistribusi + IoT
    "multimedia": ["INF60143", "INF60227",            # smt 4: DKV (wajib) + BETD
                   "INF60276", "INF60267",            # smt 5: Pengolahan Citra Digital (wajib) + Disain Web
                   "INF60281", "INF60232"],           # smt 6: Broadcasting + Game Edukasi
}


def kelompok(penanda: str) -> str:
    for k, v in KONSENTRASI.items():
        if penanda in (v["wajib"], v["opsi"]):
            return k
    return "umum"


def units(courses, koreq):
    """Kelompokkan MK pilihan menjadi unit (teori+praktik). courses: DataFrame courses.csv."""
    pil = courses[courses.status == "Mata Kuliah Pilihan"]
    pair = {r.teori: r.praktik for r in koreq.itertuples()}
    praktik = set(pair.values())
    out = []
    for r in pil.itertuples():
        if r.kode in praktik:
            continue
        kode = [r.kode] + ([pair[r.kode]] if r.kode in pair else [])
        sub = pil[pil.kode.isin(kode)]
        out.append({"id": r.kode, "nama": r.nama, "kode": kode, "semester": int(r.semester),
                    "sks": int(sub.sks.astype(int).sum()), "kelompok": kelompok(r.penanda),
                    "wajib_konsentrasi": r.penanda in ("*1)", "*2)", "*3)")})
    return out


def rencana_kode(konsentrasi, unit_list, pilihan_ids):
    """Kode MK pilihan final: unit wajib konsentrasi + unit yang dipilih."""
    ids = set(pilihan_ids) | {u["id"] for u in unit_list
                              if u["wajib_konsentrasi"] and u["kelompok"] == konsentrasi}
    return [k for u in unit_list if u["id"] in ids for k in u["kode"]]

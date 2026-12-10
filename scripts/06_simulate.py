"""Langkah 6 - Simulasi keterlambatan kelulusan per konsentrasi bila mahasiswa gagal MK tertentu.

Aturan simulasi (list scheduling pada DAG):
  R1  MK hanya dibuka di paritas semesternya (gasal/genap).   -> DIDUKUNG DATA: kolom "Semester" RPS
  R2  MK baru boleh diambil bila semua prasyaratnya (yang ada di rencana) lulus di semester sebelumnya.
  R3  MK tidak diambil lebih awal dari semester resminya.
  R4  Beban maksimum per semester = BATAS_SKS (24).            -> ASUMSI
  R5  MK yang gagal diulang pada kesempatan berikutnya (paritas sama).
  R6  Prioritas: semester resmi lebih awal dahulu, lalu kompleksitas_sks terbesar, lalu kode.
Rencana studi (MK wajib + MK pilihan konsentrasi) mengikuti aturan R7-R11 di konsentrasi.py.

Keluaran: data/simulasi_konsentrasi.csv
"""
from pathlib import Path

import pandas as pd

from konsentrasi import ALOKASI, BATAS_SKS, KONSENTRASI, RENCANA_BAWAAN, rencana_kode, units

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
MAKS_SEMESTER = 16


def load_all():
    c = pd.read_csv(DATA / "courses.csv", dtype=str).fillna("")
    c = c[c.kode.str.match(r"^[A-Z]{3}\d")].copy()
    m = pd.read_csv(DATA / "metrics.csv", dtype={"kode": str})
    e = pd.read_csv(DATA / "edges.csv", dtype=str)
    k = pd.read_csv(DATA / "korequisit.csv", dtype=str)
    return c, dict(zip(m.kode, m.kompleksitas_sks)), e, k


def build(c, kx, e, pilihan_kode):
    keep = c[(c.status == "Wajib") | c.kode.isin(pilihan_kode)]
    info = {r.kode: {"nama": r.nama, "sem": int(r.semester), "sks": int(r.sks), "kx": int(kx.get(r.kode, 0)),
                     "pilihan": r.status != "Wajib"} for r in keep.itertuples()}
    pre = {k: set() for k in info}
    for r in e.itertuples():
        if r.dari in info and r.ke in info:
            pre[r.ke].add(r.dari)
    return info, pre


def validate(c, e, info):
    """Periksa R10 dan R11. Kembalikan daftar pesan pelanggaran (kosong = sah)."""
    msg = []
    for s, alok in ALOKASI.items():
        pil = sum(v["sks"] for v in info.values() if v["pilihan"] and v["sem"] == s)
        total = sum(v["sks"] for v in info.values() if v["sem"] == s)
        if pil < alok:
            msg.append(f"Smt {s}: SKS pilihan {pil} < alokasi {alok}")
        if total > BATAS_SKS:
            msg.append(f"Smt {s}: beban {total} > {BATAS_SKS} SKS")
    status = dict(zip(c.kode, c.status))
    for r in e.itertuples():
        if r.ke in info and status.get(r.dari) == "Mata Kuliah Pilihan" and r.dari not in info:
            msg.append(f"{info[r.ke]['nama']} butuh MK pilihan {r.nama_dari}")
    return msg


def simulate(info, pre, gagal=(), batas=BATAS_SKS):
    """Kembalikan (semester_lulus, {kode: semester_lulus_mk}, riwayat[(t, kode, 'lulus'/'gagal')])."""
    gagal_sisa = set(gagal)
    lulus, riwayat = {}, []
    for t in range(1, MAKS_SEMESTER + 1):
        if len(lulus) == len(info):
            break
        cand = [k for k, v in info.items()
                if k not in lulus and v["sem"] % 2 == t % 2 and t >= v["sem"]
                and all(p in lulus and lulus[p] < t for p in pre[k])]
        cand.sort(key=lambda k: (info[k]["sem"], -info[k]["kx"], k))
        beban = 0
        for k in cand:
            if beban + info[k]["sks"] > batas:
                continue
            beban += info[k]["sks"]
            if k in gagal_sisa:
                gagal_sisa.discard(k)
                riwayat.append((t, k, "gagal"))
            else:
                lulus[k] = t
                riwayat.append((t, k, "lulus"))
    if len(lulus) < len(info):
        return None, lulus, riwayat
    return max(lulus.values()), lulus, riwayat


def main() -> None:
    c, kx, e, k = load_all()
    ul = units(c, k)
    rows = []
    for kons, ids in RENCANA_BAWAAN.items():
        info, pre = build(c, kx, e, rencana_kode(kons, ul, ids))
        bad = validate(c, e, info)
        assert not bad, f"Rencana bawaan {kons} tidak sah: {bad}"
        grad, base, _ = simulate(info, pre)
        assert grad == 8 and all(base[x] == v["sem"] for x, v in info.items()), f"Jadwal normal {kons} menyimpang"
        total = sum(v["sks"] for v in info.values())
        print(f"{KONSENTRASI[kons]['label']:21s}: {len(info)} MK, {total} SKS, jadwal normal lulus smt {grad}")
        for x, v in info.items():
            g, jadwal, _ = simulate(info, pre, gagal=[x])
            geser = [y for y in jadwal if jadwal[y] != base[y]]
            rows.append({"konsentrasi": kons, "kode": x, "nama": v["nama"], "pilihan": v["pilihan"],
                         "semester": v["sem"], "sks": v["sks"], "semester_lulus": g, "keterlambatan": g - 8,
                         "mk_bergeser": len(geser), "daftar_bergeser": "; ".join(info[y]["nama"] for y in geser)})
    R = pd.DataFrame(rows).sort_values(["konsentrasi", "keterlambatan", "mk_bergeser"], ascending=[True, False, False])
    R.to_csv(DATA / "simulasi_konsentrasi.csv", index=False, encoding="utf-8")
    pd.set_option("display.width", 200)
    for kons, g in R.groupby("konsentrasi"):
        late = g[g.keterlambatan > 0]
        print(f"\n[{kons}] gagal 1 MK -> mundur: " + ", ".join(f"{r.nama} (+{r.keterlambatan})" for r in late.itertuples()))


if __name__ == "__main__":
    main()

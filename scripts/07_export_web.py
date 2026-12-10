"""Langkah 7 - Gabungkan semua hasil menjadi web/data.js (dibaca halaman web tanpa server)."""
import json
from pathlib import Path

import pandas as pd

from konsentrasi import ALOKASI, BATAS_SKS, KONSENTRASI, RENCANA_BAWAAN, kelompok, units

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"


def konsentrasi(penanda: str, status: str) -> str:
    return "wajib" if status != "Mata Kuliah Pilihan" else kelompok(penanda)


def main() -> None:
    c = pd.read_csv(DATA / "courses.csv", dtype=str).fillna("")
    c = c[c.kode.str.match(r"^[A-Z]{3}\d")]
    m = pd.read_csv(DATA / "metrics.csv", dtype={"kode": str})
    g = json.loads((DATA / "graph.json").read_text(encoding="utf-8"))
    sim = pd.read_csv(DATA / "simulasi_konsentrasi.csv", dtype={"kode": str})
    kur = pd.read_csv(DATA / "edge_kurasi.csv", dtype=str)
    e = pd.read_csv(DATA / "edges.csv", dtype=str)

    meta = c.set_index("kode")
    nodes = []
    for r in m.itertuples():
        x = meta.loc[r.kode]
        d = r._asdict(); d.pop("Index")
        d.update({"nama_en": x.nama_en, "penanda": x.penanda, "punya_rps": bool(x.rps_drive_id),
                  "rps_url": f"https://drive.google.com/file/d/{x.rps_drive_id}/view" if x.rps_drive_id else "",
                  "konsentrasi": konsentrasi(x.penanda, x.status), "pilihan": x.status == "Mata Kuliah Pilihan"})
        nodes.append(d)

    edges = [{"dari": r.dari, "ke": r.ke, "sumber": r.sumber, "bobot": float(r.bobot),
              "keyakinan": r.keyakinan} for r in e.itertuples()]
    spc = {(x["dari"], x["ke"]): x["spc"] for x in g["edges"]}
    for x in edges:
        x["spc"] = spc[(x["dari"], x["ke"])]

    payload = {
        "nodes": nodes, "edges": edges, "korequisit": g["korequisit"],
        "main_path": g["main_path"], "longest_path": g["longest_path"],
        "longest_path_sks": g["longest_path_sks"], "longest_path_sks_total": g["longest_path_sks_total"],
        "konsentrasi": KONSENTRASI, "alokasi": ALOKASI, "batas_sks": BATAS_SKS,
        "units": units(c, pd.read_csv(DATA / "korequisit.csv", dtype=str)),
        "rencana_bawaan": RENCANA_BAWAAN,
        "simulasi_tunggal": sim.to_dict("records"),
        "kurasi": kur.to_dict("records"),
        "sumber": {"kurikulum": "https://ti.ft.uny.ac.id/id/kurikulum",
                   "jumlah_rps": int(c.rps_drive_id.astype(bool).sum())},
    }
    out = ROOT / "web" / "data.js"
    out.parent.mkdir(exist_ok=True)
    out.write_text("window.KURIKULUM = " + json.dumps(payload, ensure_ascii=False) + ";\n", encoding="utf-8")
    print(f"Tulis {out} ({out.stat().st_size/1024:.0f} KB): {len(nodes)} node, {len(edges)} edge")


if __name__ == "__main__":
    main()

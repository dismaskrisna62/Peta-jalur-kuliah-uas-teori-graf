"""Langkah 2 - Unduh RPS (PDF) dari tautan Google Drive publik di halaman kurikulum.

Masukan : data/courses.csv
Keluaran: data/rps_pdf/<kode>.pdf
"""
import time
from pathlib import Path

import pandas as pd
import requests

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "rps_pdf"
DL = "https://drive.usercontent.google.com/download?id={id}&export=download&confirm=t"


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    df = pd.read_csv(ROOT / "data" / "courses.csv", dtype=str).fillna("")
    s = requests.Session()
    ok = fail = 0
    for r in df[df.rps_drive_id != ""].itertuples():
        f = OUT / f"{r.kode}.pdf"
        if f.exists() and f.stat().st_size > 1000:
            ok += 1
            continue
        resp = s.get(DL.format(id=r.rps_drive_id), timeout=120)
        if resp.ok and resp.content[:4] == b"%PDF":
            f.write_bytes(resp.content)
            ok += 1
        else:
            fail += 1
            print("GAGAL", r.kode, r.nama, resp.status_code, resp.content[:60])
        time.sleep(0.5)
    print(f"Berhasil {ok}, gagal {fail}")


if __name__ == "__main__":
    main()

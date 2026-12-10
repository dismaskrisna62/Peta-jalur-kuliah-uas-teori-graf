"""Langkah 1 - Scraping tabel kurikulum TI FT UNY 2025 + tautan RPS (Google Drive).

Sumber: https://ti.ft.uny.ac.id/id/kurikulum
Keluaran: data/courses.csv
"""
import re
from pathlib import Path

import pandas as pd
import requests
from bs4 import BeautifulSoup

URL = "https://ti.ft.uny.ac.id/id/kurikulum"
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "courses.csv"

# Urutan tabel di halaman: 8 tabel semester (wajib), lalu 3 katalog pilihan (smt 4, 5, 6).
GROUP_TO_SEMESTER = {1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 4, 10: 5, 11: 6}


def num(x: str) -> int:
    x = x.strip()
    return int(x) if x.isdigit() else 0


def main() -> None:
    html = requests.get(URL, timeout=60, headers={"User-Agent": "Mozilla/5.0"}).text
    soup = BeautifulSoup(html, "html.parser")
    rows, grp = [], 0
    for tr in soup.find_all("tr"):
        cells = [td.get_text("\n", strip=True) for td in tr.find_all("td")]
        if len(cells) < 8 or not cells[0].isdigit():
            continue
        if cells[0] == "1":
            grp += 1
        lines = cells[2].split("\n")
        ids = [m.group(1) for a in tr.find_all("a", href=True)
               if (m := re.search(r"/d/([^/]+)", a["href"]))]
        nama_raw = lines[0].strip()
        rows.append({
            "kode": re.sub(r"\s+", "", cells[1].replace("–", "-")),
            "nama": re.sub(r"\s*\*+\d?\)?\s*$", "", nama_raw).strip(),
            "nama_en": lines[1].strip() if len(lines) > 1 else "",
            "penanda": "".join(re.findall(r"\*+\d?\)?", nama_raw)),
            "status": cells[3],
            "semester": GROUP_TO_SEMESTER[grp],
            "T": num(cells[4]), "P": num(cells[5]), "L": num(cells[6]),
            "sks": num(cells[7]),
            "rps_drive_id": ids[0] if ids else "",
        })
    df = pd.DataFrame(rows)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(OUT, index=False, encoding="utf-8")

    wajib = df[df.status != "Mata Kuliah Pilihan"]
    print(f"Baris: {len(df)} | punya RPS: {(df.rps_drive_id != '').sum()}")
    print("SKS per semester (struktur wajib):", wajib.groupby("semester").sks.sum().to_dict())
    print("Total SKS struktur:", wajib.sks.sum())
    print("Tanpa RPS:", df[df.rps_drive_id == ""][["kode", "nama"]].to_string(index=False))


if __name__ == "__main__":
    main()

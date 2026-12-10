"""Langkah 3 - Ekstrak bagian penting dari setiap RPS.

Masukan : data/rps_pdf/*.pdf (diubah ke teks dengan `pdftotext -raw`)
Keluaran: data/rps_extract.csv  (kode, prasyarat, deskripsi, cpmk, bahan_kajian, referensi)
"""
import re
import subprocess
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
PDF = ROOT / "data" / "rps_pdf"
TXT = ROOT / "data" / "rps_txt"


def to_text(pdf: Path) -> str:
    out = TXT / f"{pdf.stem}.txt"
    if not out.exists():
        subprocess.run(["pdftotext", "-raw", str(pdf), str(out)], check=True)
    return out.read_text(encoding="utf-8", errors="ignore")


def section(t: str, start: str, end: str) -> str:
    m = re.search(start + r"(.*?)" + end, t, flags=re.S)
    return re.sub(r"\s+", " ", m.group(1)).strip() if m else ""


def main() -> None:
    TXT.mkdir(parents=True, exist_ok=True)
    rows = []
    for pdf in sorted(PDF.glob("*.pdf")):
        t = to_text(pdf)
        pras = re.search(r"Mata Kuliah Prasyarat\s*:\s*(.*)", t)
        rows.append({
            "kode": pdf.stem,
            "prasyarat": pras.group(1).strip() if pras else "(tidak ada baris)",
            "deskripsi": section(t, r"A\.\s*DESKRIPSI MATA KULIAH", r"B\.\s*CAPAIAN"),
            "cpmk": section(t, r"B\.\s*CAPAIAN.*?\(CPL\)", r"C\.\s*KEGIATAN"),
            "bahan_kajian": section(t, r"C\.\s*KEGIATAN PERKULIAHAN:?", r"D\.\s*KOMPONEN"),
            "referensi": section(t, r"F\.\s*REFERENSI", r"$"),
        })
    df = pd.DataFrame(rows)
    df.to_csv(ROOT / "data" / "rps_extract.csv", index=False, encoding="utf-8")
    print("RPS:", len(df))
    print("Nilai kolom prasyarat:", df.prasyarat.value_counts().to_dict())
    for col in ["deskripsi", "cpmk", "bahan_kajian", "referensi"]:
        print(f"{col:13s} kosong: {(df[col].str.len() < 30).sum():2d} | median panjang: {int(df[col].str.len().median())}")


if __name__ == "__main__":
    main()

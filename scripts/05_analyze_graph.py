"""Langkah 5 - Analisis graf prasyarat dengan NetworkX.

Metrik per MK:
  level           : semester paling awal MK bisa diambil (longest path dari akar)
  slack           : semester resmi - level   (0 = di jalur kritis)
  blocking        : jumlah MK yang tertahan bila MK ini gagal (|descendants|)   [Heileman dkk. 2018]
  delay           : jumlah node pada jalur prasyarat terpanjang yang melewati MK ini
  kompleksitas    : blocking + delay
  betweenness     : Brandes (2001), graf berarah
  pagerank_rev    : PageRank pada graf terbalik                                [Stavrinides & Zuev 2023]
  pagerank_rev_w  : idem, berbobot edge `bobot` (cosine similarity RPS)
  *_sks           : versi berbobot node SKS (level_sks, delay_sks, blocking_sks, kompleksitas_sks)
Edge:
  spc             : Search Path Count = N-(u) * N+(v)                          [Batagelj 2003]
Main path        : priority-first mengikuti SPC terbesar                       [Hummon & Doreian 1989]

Keluaran: data/metrics.csv, data/edges_spc.csv, data/graph.json (untuk web), data/curriculum.gexf (Gephi)
"""
import json
from pathlib import Path

import networkx as nx
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"


def build() -> nx.DiGraph:
    c = pd.read_csv(DATA / "courses.csv", dtype=str).fillna("")
    c = c[c.kode.str.match(r"^[A-Z]{3}\d")]
    e = pd.read_csv(DATA / "edges.csv", dtype={"dari": str, "ke": str})
    G = nx.DiGraph()
    for r in c.itertuples():
        G.add_node(r.kode, nama=r.nama, semester=int(r.semester), sks=int(r.sks),
                   status=r.status, penanda=r.penanda, punya_rps=bool(r.rps_drive_id))
    for r in e.itertuples():
        G.add_edge(r.dari, r.ke, sumber=r.sumber, bobot=float(r.bobot), keyakinan=r.keyakinan)
    return G


def main() -> None:
    G = build()
    assert nx.is_directed_acyclic_graph(G), "Graf punya siklus!"
    topo = list(nx.topological_sort(G))

    # longest path (dalam jumlah node) yang berakhir di v dan yang berawal di v
    down = {}
    for v in topo:
        down[v] = 1 + max((down[u] for u in G.predecessors(v)), default=0)
    up = {}
    for v in reversed(topo):
        up[v] = 1 + max((up[w] for w in G.successors(v)), default=0)

    # Versi BERBOBOT SKS (bobot node): panjang jalur = total SKS MK di sepanjang rantai
    sks = nx.get_node_attributes(G, "sks")
    down_sks = {}
    for v in topo:
        down_sks[v] = sks[v] + max((down_sks[u] for u in G.predecessors(v)), default=0)
    up_sks = {}
    for v in reversed(topo):
        up_sks[v] = sks[v] + max((up_sks[w] for w in G.successors(v)), default=0)
    # bobot node dipindah ke edge (u->v diberi sks[v]) agar bisa dipakai dag_longest_path
    for u, v in G.edges:
        G.edges[u, v]["w_sks"] = sks[v]

    # Search Path Count
    n_in = {v: (1 if G.in_degree(v) == 0 else 0) for v in G}
    for v in topo:
        for w in G.successors(v):
            n_in[w] += n_in[v]
    n_out = {v: (1 if G.out_degree(v) == 0 else 0) for v in G}
    for v in reversed(topo):
        for w in G.successors(v):
            n_out[v] += n_out[w]
    for u, v in G.edges:
        G.edges[u, v]["spc"] = n_in[u] * n_out[v]

    # Betweenness sengaja TANPA bobot: similarity bukan jarak, jadi tidak bermakna sebagai panjang jalur
    btw = nx.betweenness_centrality(G, weight=None)
    # PageRank pada graf terbalik: tanpa bobot (pembanding) dan berbobot similarity (bobot edge)
    pr = nx.pagerank(G.reverse(), weight=None)
    pr_w = nx.pagerank(G.reverse(), weight="bobot")

    rows = []
    for v in G:
        a = G.nodes[v]
        rows.append({
            "kode": v, "nama": a["nama"], "semester": a["semester"], "sks": a["sks"], "status": a["status"],
            "in_degree": G.in_degree(v), "out_degree": G.out_degree(v),
            "level": down[v], "slack": a["semester"] - down[v],
            "blocking": len(nx.descendants(G, v)),
            "blocking_sks": sum(G.nodes[x]["sks"] for x in nx.descendants(G, v)),
            "delay": down[v] + up[v] - 1,
            "level_sks": down_sks[v], "delay_sks": down_sks[v] + up_sks[v] - sks[v],
            "betweenness": round(btw[v], 5), "pagerank_rev": round(pr[v], 5),
            "pagerank_rev_w": round(pr_w[v], 5),
        })
    M = pd.DataFrame(rows)
    M["kompleksitas"] = M.blocking + M.delay
    M["kompleksitas_sks"] = M.blocking_sks + M.delay_sks
    M = M.sort_values(["kompleksitas_sks", "kompleksitas"], ascending=False)
    M.to_csv(DATA / "metrics.csv", index=False, encoding="utf-8")

    E = pd.DataFrame([{"dari": u, "ke": v, **d} for u, v, d in G.edges(data=True)]).sort_values("spc", ascending=False)
    E.to_csv(DATA / "edges_spc.csv", index=False, encoding="utf-8")

    # Main path: priority-first dari sumber dengan SPC keluar terbesar
    start = max((v for v in G if G.in_degree(v) == 0 and G.out_degree(v) > 0),
                key=lambda v: max(G.edges[v, w]["spc"] for w in G.successors(v)))
    path = [start]
    while G.out_degree(path[-1]):
        path.append(max(G.successors(path[-1]), key=lambda w: G.edges[path[-1], w]["spc"]))

    longest = nx.dag_longest_path(G, weight=None)                 # jumlah MK
    longest_sks = nx.dag_longest_path(G, weight="w_sks")          # total SKS
    longest_sks_len = nx.dag_longest_path_length(G, weight="w_sks") + sks[longest_sks[0]]
    assert longest_sks_len == max(down_sks.values()), "DP manual dan NetworkX tidak sama!"
    for v in G:  # atribut untuk Gephi
        G.nodes[v].update({k: (float(x) if isinstance(x, float) else int(x) if not isinstance(x, str) else x)
                           for k, x in M.set_index("kode").loc[v].items() if k not in ("nama", "status")})
    nx.write_gexf(G, DATA / "curriculum.gexf")
    (DATA / "graph.json").write_text(json.dumps({
        "nodes": M.to_dict("records"),
        "edges": E.to_dict("records"),
        "korequisit": pd.read_csv(DATA / "korequisit.csv", dtype=str).to_dict("records"),
        "main_path": path, "longest_path": longest,
        "longest_path_sks": longest_sks, "longest_path_sks_total": int(longest_sks_len),
    }, ensure_ascii=False, indent=1), encoding="utf-8")

    nm = nx.get_node_attributes(G, "nama")
    print(f"DAG valid | node {G.number_of_nodes()} | edge {G.number_of_edges()} | "
          f"terisolasi {sum(1 for v in G if G.degree(v) == 0)} | komponen lemah {nx.number_weakly_connected_components(G)}")
    print("Jalur terpanjang (jumlah MK):", " -> ".join(nm[v] for v in longest), f"[{len(longest)} MK]")
    print("Jalur kritis (bobot SKS)   :", " -> ".join(f"{nm[v]}({sks[v]})" for v in longest_sks), f"[{longest_sks_len} SKS]")
    print("Main path (SPC)            :", " -> ".join(nm[v] for v in path))
    pd.set_option("display.width", 220)
    print("\nTop 10 kompleksitas berbobot SKS:")
    print(M.head(10)[["nama", "semester", "blocking", "blocking_sks", "delay", "delay_sks",
                      "kompleksitas", "kompleksitas_sks"]].to_string(index=False))
    print("\nTop 5 PageRank terbalik: tanpa bobot vs berbobot similarity")
    print(M.nlargest(5, "pagerank_rev")[["nama", "pagerank_rev"]].to_string(index=False))
    print(M.nlargest(5, "pagerank_rev_w")[["nama", "pagerank_rev_w"]].to_string(index=False))
    print("\nTotal kompleksitas kurikulum: tanpa bobot", int(M.kompleksitas.sum()),
          "| berbobot SKS", int(M.kompleksitas_sks.sum()))


if __name__ == "__main__":
    main()

# backend/models/MTO/algorithms/multi_mode_shortest_path.py
from typing import Dict, List, Tuple, Optional
import math, heapq

DEFAULT_CFG = {
    "modes": {
        "road": {"fixed_fee": 0.0, "variable_per_km": 0.90, "speed_kmh": 60.0,  "labour_per_hour": 35.0, "distance_multiplier": 1.0},
        "rail": {"fixed_fee": 50.0, "variable_per_km": 0.45, "speed_kmh": 100.0, "labour_per_hour": 20.0, "distance_multiplier": 0.9},
        "air":  {"fixed_fee": 120.0,"variable_per_km": 1.60, "speed_kmh": 700.0, "labour_per_hour": 25.0, "distance_multiplier": 0.8},
    },
    "transfers": {
        "road->rail": {"handling_fee": 40.0, "dwell_time_hr": 0.5, "terminal_labour_per_hour": 30.0},
        "rail->road": {"handling_fee": 40.0, "dwell_time_hr": 0.5, "terminal_labour_per_hour": 30.0},
        "road->air":  {"handling_fee": 80.0, "dwell_time_hr": 0.75,"terminal_labour_per_hour": 35.0},
        "air->road":  {"handling_fee": 80.0, "dwell_time_hr": 0.75,"terminal_labour_per_hour": 35.0},
    }
}

def manhattan(a: Tuple[float,float], b: Tuple[float,float]) -> float:
    return abs(a[0]-b[0]) + abs(a[1]-b[1])

def edge_time_hours(d_km: float, speed_kmh: float) -> float:
    return d_km / max(speed_kmh, 1e-6)

def edge_cost(d_km: float, mode: str, cfg: Dict) -> Tuple[float, float, float]:
    m = cfg["modes"][mode]
    d_mode = m["distance_multiplier"] * d_km
    t_hr = edge_time_hours(d_mode, m["speed_kmh"])
    cost = m["fixed_fee"] + m["variable_per_km"] * d_mode + m["labour_per_hour"] * t_hr
    return cost, t_hr, d_mode

def transfer_penalty(prev_mode: Optional[str], next_mode: str, cfg: Dict) -> Tuple[float, float]:
    if prev_mode is None or prev_mode == next_mode:
        return 0.0, 0.0
    key = f"{prev_mode}->{next_mode}"
    t = cfg["transfers"].get(key)
    if not t:
        return 0.0, 0.0
    return (t["handling_fee"] + t["terminal_labour_per_hour"] * t["dwell_time_hr"], t["dwell_time_hr"])

def solve_mto(nodes: Dict[str, Dict], edges: List[Dict], origin: str, destination: str,
              allowed_modes: List[str], objective: str = "cost", cfg: Dict = DEFAULT_CFG) -> Dict:
    adj: Dict[str, List[Tuple[str, List[str]]]] = {}
    for e in edges:
        adj.setdefault(e["from"], []).append((e["to"], e["modes"]))
        adj.setdefault(e["to"], []).append((e["from"], e["modes"]))

    dist: Dict[Tuple[str, Optional[str]], float] = {}
    prev: Dict[Tuple[str, Optional[str]], Tuple[Tuple[str, Optional[str]], Dict]] = {}
    pq: List[Tuple[float, str, Optional[str]]] = []

    start = (origin, None)
    dist[start] = 0.0
    import heapq
    heapq.heappush(pq, (0.0, origin, None))

    while pq:
        acc, u, u_mode = heapq.heappop(pq)
        if acc > dist.get((u, u_mode), float("inf")):
            continue
        if u == destination:
            break
        for v, modes_supported in adj.get(u, []):
            d_base = manhattan((nodes[u]["x"], nodes[u]["y"]), (nodes[v]["x"], nodes[v]["y"]))
            for m in modes_supported:
                if m not in allowed_modes or m not in cfg["modes"]:
                    continue
                c_edge, t_edge, d_mode = edge_cost(d_base, m, cfg)
                c_trf, t_trf = transfer_penalty(u_mode, m, cfg)
                w = (t_edge + t_trf) if objective == "time" else (c_edge + c_trf)
                v_state = (v, m)
                new_cost = acc + w
                if new_cost < dist.get(v_state, float("inf")):
                    dist[v_state] = new_cost
                    prev[v_state] = ((u, u_mode), {
                        "from": u, "to": v, "mode": m,
                        "distance_km": d_mode,
                        "edge_cost": c_edge, "edge_time_h": t_edge,
                        "transfer_cost": c_trf, "transfer_time_h": t_trf
                    })
                    heapq.heappush(pq, (new_cost, v, m))

    best_state, best_val = None, float("inf")
    for (node, m), val in dist.items():
        if node == destination and val < best_val:
            best_val, best_state = val, (node, m)
    if best_state is None:
        return {"segments": [], "totals": {"cost": None, "time_h": None}, "objective": objective}

    segments, totals = [], {"cost": 0.0, "time_h": 0.0}
    cur = best_state
    while cur in prev:
        prev_state, info = prev[cur]
        segments.append({
            "from": info["from"], "to": info["to"], "mode": info["mode"],
            "distance_km": round(info["distance_km"], 2),
            "cost": round(info["edge_cost"] + info["transfer_cost"], 2),
            "time_h": round(info["edge_time_h"] + info["transfer_time_h"], 2),
        })
        totals["cost"] += info["edge_cost"] + info["transfer_cost"]
        totals["time_h"] += info["edge_time_h"] + info["transfer_time_h"]
        cur = prev_state
    segments.reverse()
    totals = {"cost": round(totals["cost"], 2), "time_h": round(totals["time_h"], 2)}
    return {"segments": segments, "totals": totals, "objective": objective}

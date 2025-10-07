# backend/models/MTO/services/mto_multimode_service.py
from typing import Dict, List
from ..algorithms.multi_mode_shortest_path import solve_mto, DEFAULT_CFG

def run_mto_multimode(payload: Dict) -> Dict:
    nodes: Dict = payload["nodes"]
    edges: List[Dict] = payload["edges"]
    origin: str = payload["origin"]
    destination: str = payload["destination"]
    allowed_modes: List[str] = payload.get("modes", ["road","rail","air"])
    objective: str = payload.get("objective", "cost")
    cfg = payload.get("config", DEFAULT_CFG)
    return solve_mto(nodes, edges, origin, destination, allowed_modes, objective, cfg)

# backend/models/MTO/routers/mto_multimode_router.py
from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import Dict, List, Literal, Optional
from ..services.mto_multimode_service import run_mto_multimode

router = APIRouter(tags=["MTO Multi-Modal"])

class Node(BaseModel):
    x: float
    y: float

class Edge(BaseModel):
    _from: str = Field(alias="from")
    to: str
    modes: List[Literal["road","rail","air"]]
    class Config:
        allow_population_by_field_name = True

class ModeCfg(BaseModel):
    fixed_fee: float = 0.0
    variable_per_km: float = 1.0
    speed_kmh: float = 60.0
    labour_per_hour: float = 0.0
    distance_multiplier: float = 1.0

class TransferCfg(BaseModel):
    handling_fee: float = 0.0
    dwell_time_hr: float = 0.0
    terminal_labour_per_hour: float = 0.0

class MtoConfig(BaseModel):
    modes: Dict[str, ModeCfg] = {}
    transfers: Dict[str, TransferCfg] = {}

class MtoSolveRequest(BaseModel):
    nodes: Dict[str, Node]
    edges: List[Edge]
    origin: str
    destination: str
    modes: List[Literal["road","rail","air"]] = ["road","rail"]
    objective: Literal["cost","time"] = "cost"
    config: Optional[MtoConfig] = None

@router.post("/solve-mm")
def solve_mm(req: MtoSolveRequest):
    edges = [{"from": e._from, "to": e.to, "modes": e.modes} for e in req.edges]
    payload = {
        "nodes": {k: v.dict() for k, v in req.nodes.items()},
        "edges": edges,
        "origin": req.origin,
        "destination": req.destination,
        "modes": req.modes,
        "objective": req.objective,
        "config": req.config.dict() if req.config else None
    }
    return run_mto_multimode(payload)

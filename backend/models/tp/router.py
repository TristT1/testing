from fastapi import APIRouter, HTTPException
from typing import List
from models.tp.solver import solve_transport
from models.tp.schemas import TransportSolveReq, TransportSolveRes
from common.logging import logger

router = APIRouter(prefix="/tp", tags=["tp"])

@router.post("/solve", response_model=TransportSolveRes)
def solve_tp(req: TransportSolveReq):
    """
    Solve Transportation Problem using various algorithms
    
    Supports methods: 'nw', 'lc', 'vam', 'vam+modi', 'lp'
    """
    costs = [row[:] for row in req.costs]
    if req.forbidden:
        M = 10**9
        for (i, j) in req.forbidden:
            try:
                costs[i][j] = M
            except IndexError:
                raise HTTPException(status_code=400, detail=f"forbidden index out of range: {(i,j)}")

    try:
        out = solve_transport(
            costs=costs,
            supply=req.supply,
            demand=req.demand,
            method=req.method,
            use_lp_if_available=True,
            log=req.log
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"solver error: {e}")

    notes: List[str] = []
    if abs(sum(req.supply) - sum(req.demand)) > 1e-9:
        notes.append("Auto-balanced with a dummy row/column.")
    if req.forbidden:
        notes.append("Forbidden routes enforced via Big-M.")

    return {
        "method": out["method"],
        "allocations": out["allocations"],
        "total_cost": out["total_cost"],
        "steps": out.get("steps", []),
        "lp_optimal_cost": out.get("lp_optimal_cost"),
        "lp_optimal_allocations": out.get("lp_optimal_allocations"),
        "notes": notes or None
    }
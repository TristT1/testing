from fastapi import APIRouter, HTTPException
from typing import List
from models.tp.solver import solve_transport as solve_tp_problem
from models.tp.schemas import (
    TransportSolveReq, TransportSolveRes,
    DistanceMatrixRequest, DistanceMatrixResponse,
    TransportRequest, TransportResponse,
    LocationData
)
from models.tp.distance_service import DistanceService, Location
from common.logging import logger

router = APIRouter(prefix="/tp", tags=["tp"])

@router.post("/solve", response_model=TransportSolveRes)
def solve_tp(req: TransportSolveReq):
    costs = [row[:] for row in req.costs]
    if req.forbidden:
        M = 10**9
        for (i, j) in req.forbidden:
            try:
                costs[i][j] = M
            except IndexError:
                raise HTTPException(status_code=400, detail=f"forbidden index out of range: {(i,j)}")

    try:
        out = solve_tp_problem(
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

@router.post("/distance-matrix", response_model=DistanceMatrixResponse)
def calculate_distance_matrix(req: DistanceMatrixRequest):
    """Calculate distance matrix between locations"""
    try:
        distance_service = DistanceService()
        
        locations = [
            Location(latitude=loc.latitude, longitude=loc.longitude, name=loc.name)
            for loc in req.locations
        ]
        
        distance_matrix = distance_service.calculate_distance_matrix(locations)
        
        return DistanceMatrixResponse(
            distance_matrix=distance_matrix,
            locations=req.locations,
            unit="meters"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Distance matrix calculation failed: {str(e)}")

@router.post("/solve-transport", response_model=TransportResponse)
def solve_transport(req: TransportRequest):
    """Solve transportation problem with distance calculations"""
    try:
        distance_service = DistanceService()
        
        # Merge all location points
        all_locations = []
        for loc in req.supply_locations:
            all_locations.append(Location(
                latitude=loc.latitude, 
                longitude=loc.longitude, 
                name=loc.name or f"Supply_{len(all_locations)}"
            ))
        for loc in req.demand_locations:
            all_locations.append(Location(
                latitude=loc.latitude,
                longitude=loc.longitude, 
                name=loc.name or f"Demand_{len(all_locations) - len(req.supply_locations)}"
            ))
        
        distance_matrix = distance_service.calculate_distance_matrix(all_locations)
        
        # Build cost matrix for transportation problem (supply points x demand points)
        m, n = len(req.supply_locations), len(req.demand_locations)
        costs = [[0.0] * n for _ in range(m)]
        for i in range(m):
            for j in range(n):
                costs[i][j] = distance_matrix[i][m + j]  # Distance from supply point to demand point
        
        # Apply forbidden paths
        if req.forbidden:
            M = 10**9
            for (i, j) in req.forbidden:
                try:
                    costs[i][j] = M
                except IndexError:
                    raise HTTPException(
                        status_code=400, 
                        detail=f"forbidden index out of range: {(i,j)}"
                    )
        
        # Solve transportation problem
        try:
            out = solve_tp_problem(
                costs=costs,
                supply=req.supply,
                demand=req.demand,
                method=req.method,
                use_lp_if_available=False,  # Only run selected algorithm, not others
                log=req.log
            )
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"solver error: {e}")
        
        routes = distance_service.calculate_route_paths(
            all_locations, 
            out["allocations"],
            actual_supply_count=len(req.supply_locations),
            actual_demand_count=len(req.demand_locations)
        )
        
        # Prepare response
        notes: List[str] = []
        if abs(sum(req.supply) - sum(req.demand)) > 1e-9:
            notes.append("Auto-balanced with a dummy row/column.")
        if req.forbidden:
            notes.append("Forbidden routes enforced via Big-M.")
        
        return TransportResponse(
            method=out["method"],
            allocations=out["allocations"],
            total_cost=out["total_cost"],
            distance_matrix=distance_matrix,
            supply_locations=req.supply_locations,
            demand_locations=req.demand_locations,
            routes=routes,
            steps=out.get("steps", []),
            lp_optimal_cost=out.get("lp_optimal_cost"),
            lp_optimal_allocations=out.get("lp_optimal_allocations"),
            notes=notes or None
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Transport solving failed: {str(e)}")





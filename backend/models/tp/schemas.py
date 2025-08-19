from typing import List, Optional, Tuple, Literal
from pydantic import BaseModel, Field, model_validator

MethodLiteral = Literal["nw", "lc", "vam", "lp"]

class TransportSolveReq(BaseModel):
    costs: List[List[float]]
    supply: List[float]
    demand: List[float]
    method: MethodLiteral = Field("vam")
    log: bool = True
    forbidden: Optional[List[Tuple[int, int]]] = None
    dummy_cost: float = 0.0

    # Pydantic v2: model-level validation
    @model_validator(mode="after")
    def check_shapes(self) -> "TransportSolveReq":
        costs, supply, demand = self.costs, self.supply, self.demand

        if not costs or not costs[0]:
            raise ValueError("costs must be a non-empty m×n matrix")

        m, n = len(costs), len(costs[0])
        if any(len(row) != n for row in costs):
            raise ValueError("all cost rows must have the same length")

        if len(supply) != m:
            raise ValueError(f"supply length must be {m}")

        if len(demand) != n:
            raise ValueError(f"demand length must be {n}")

        if any(x < 0 for x in supply + demand):
            raise ValueError("supply and demand must be non-negative")

        return self  # IMPORTANT for model_validator

class TransportSolveRes(BaseModel):
    method: MethodLiteral
    allocations: List[List[float]]
    total_cost: float
    steps: Optional[list] = None
    lp_optimal_cost: Optional[float] = None
    lp_optimal_allocations: Optional[List[List[float]]] = None
    notes: Optional[List[str]] = None

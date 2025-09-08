from typing import List, Optional, Tuple, Literal
from pydantic import BaseModel, Field, model_validator

MethodLiteral = Literal["nw", "lc", "vam", "vam+modi", "lp"]

class TransportSolveReq(BaseModel):
    """Transportation Problem solving request"""
    costs: List[List[float]] = Field(..., description="Cost matrix [supply][demand]")
    supply: List[float] = Field(..., description="Supply quantities")
    demand: List[float] = Field(..., description="Demand quantities")
    method: MethodLiteral = Field("vam", description="Solution method")
    log: bool = Field(True, description="Whether to log solution steps")
    forbidden: Optional[List[Tuple[int, int]]] = Field(None, description="Forbidden routes [(i,j),...]")
    dummy_cost: float = Field(0.0, description="Cost for dummy variables in unbalanced problems")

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

        return self

class TransportSolveRes(BaseModel):
    """Transportation Problem solving response"""
    method: MethodLiteral = Field(..., description="Method used for solution")
    allocations: List[List[float]] = Field(..., description="Allocation matrix")
    total_cost: float = Field(..., description="Total transportation cost")
    steps: Optional[list] = Field(None, description="Solution steps (if logging enabled)")
    lp_optimal_cost: Optional[float] = Field(None, description="Linear programming optimal cost")
    lp_optimal_allocations: Optional[List[List[float]]] = Field(None, description="LP optimal allocations")
    notes: Optional[List[str]] = Field(None, description="Additional notes about the solution")
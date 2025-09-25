from typing import List, Optional, Tuple, Literal
from pydantic import BaseModel, Field, model_validator

MethodLiteral = Literal["nw", "lc", "vam", "vam+modi", "lp"]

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

# Distance calculation data models
class LocationData(BaseModel):
    latitude: float = Field(..., ge=-90, le=90, description="Latitude")
    longitude: float = Field(..., ge=-180, le=180, description="Longitude") 
    name: str = Field(..., description="Location name", min_length=1)

class DistanceMatrixRequest(BaseModel):
    locations: List[LocationData] = Field(..., min_length=2, description="List of location points")

class DistanceMatrixResponse(BaseModel):
    distance_matrix: List[List[float]] = Field(..., description="Distance matrix")
    locations: List[LocationData] = Field(..., description="Input location points")
    unit: str = Field("meters", description="Distance unit")

class TransportRequest(BaseModel):
    """Transportation problem solving request"""
    supply_locations: List[LocationData] = Field(..., description="Supply point locations")
    demand_locations: List[LocationData] = Field(..., description="Demand point locations")
    supply: List[float] = Field(..., description="Supply quantities")
    demand: List[float] = Field(..., description="Demand quantities")
    method: MethodLiteral = Field("vam", description="Solution method")
    log: bool = Field(True, description="Whether to log steps")
    forbidden: Optional[List[Tuple[int, int]]] = Field(None, description="Forbidden paths")

class RouteInfo(BaseModel):
    """Route information"""
    from_location: str = Field(..., description="Starting point name")
    to_location: str = Field(..., description="Destination point name") 
    supply_index: int = Field(..., description="Supply point index")
    demand_index: int = Field(..., description="Demand point index")
    quantity: float = Field(..., description="Transport quantity")
    distance: float = Field(..., description="Distance")
    path_coordinates: List[List[float]] = Field(default_factory=list, description="Path coordinate points [[lat,lng],...]")

class TransportResponse(BaseModel):
    """Transportation problem solving response"""
    method: MethodLiteral
    allocations: List[List[float]]
    total_cost: float
    distance_matrix: List[List[float]]
    supply_locations: List[LocationData] 
    demand_locations: List[LocationData]
    routes: List[RouteInfo] = Field(default_factory=list, description="Specific transportation routes")
    steps: Optional[list] = None
    lp_optimal_cost: Optional[float] = None
    lp_optimal_allocations: Optional[List[List[float]]] = None
    notes: Optional[List[str]] = None




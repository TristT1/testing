from pydantic import BaseModel, Field, field_validator, model_validator
from typing import List, Dict, Optional, Any

# Directly define Location class
class Location(BaseModel):
    """Geographic location model"""
    id: str = Field(..., description="Unique identifier for the location")
    lat: float = Field(..., description="Latitude", ge=-90, le=90)
    lng: float = Field(..., description="Longitude", ge=-180, le=180)
    name: Optional[str] = Field(None, description="Location name", max_length=100)
    
    @field_validator('id', mode='before')
    def id_must_not_be_empty(cls, v):
        if not v or not v.strip():
            raise ValueError('ID cannot be empty')
        return v
    
    @field_validator('name', mode='before')
    def name_strip_whitespace(cls, v):
        if v is not None:
            return v.strip()
        return v

class MtoParams(BaseModel):
    """MTO (Multi-modal Transport Optimization) problem parameters"""
    locations: Optional[List[Location]] = Field(None, description="List of locations", min_items=2)
    locations_geojson: Optional[Dict] = Field(None, description="GeoJSON format location collection")
    start_id: Optional[str] = Field(None, description="Starting point ID, if not specified algorithm will choose")
    algorithm: Optional[str] = Field("nearest_neighbor", description="Algorithm name to use")
    transport_modes: Optional[List[str]] = Field(["road", "rail"], description="Available transport modes")
    vehicle_count: Optional[int] = Field(2, description="Number of vehicles", ge=1)
    max_capacity: Optional[int] = Field(0, description="Maximum capacity per vehicle (max points per vehicle, 0 = unlimited)")
    
    @field_validator('transport_modes', mode='before')
    def validate_transport_modes(cls, v):
        if not v or len(v) == 0:
            raise ValueError('At least one transport mode must be specified')
        valid_modes = ['road', 'rail', 'air', 'sea', 'pipeline']
        for mode in v:
            if mode not in valid_modes:
                raise ValueError(f'Invalid transport mode: {mode}. Valid modes: {valid_modes}')
        return v
    
    @field_validator('vehicle_count', mode='before')
    def validate_vehicle_count(cls, v):
        if v < 2:
            raise ValueError('Vehicle count must be greater than or equal to 2')
        return v

    @field_validator('max_capacity', mode='before')
    def validate_max_capacity(cls, v):
        if v is not None and v < 0:
            raise ValueError('Max capacity must be greater than or equal to 0 (0 = unlimited)')
        return v

class MtoRequest(BaseModel):
    """MTO API request model"""
    group_id: str = Field(..., description="Group/request identifier")
    params: MtoParams = Field(..., description="MTO parameters")

class RouteResult(BaseModel):
    """MTO calculation result"""
    path: List[str] = Field(..., description="Sequence of node IDs")
    distance: float = Field(..., description="Total distance (kilometers)", ge=0)
    duration: Optional[float] = Field(None, description="Estimated time (minutes)", ge=0)
    geojson: Dict = Field(..., description="GeoJSON format path")
    vehicle_count: Optional[int] = Field(2, description="Number of vehicles", ge=1)
    max_capacity: Optional[int] = Field(0, description="Maximum capacity per vehicle (0 = unlimited)")
    vehicle_paths: Optional[List[Dict]] = Field(None, description="Path information for each vehicle, including path points, distance, capacity and color")
    min_vehicles_needed: Optional[int] = Field(None, description="Minimum number of vehicles needed based on capacity constraints", ge=1)

class ApiResponse(BaseModel):
    """Unified API response format"""
    success: bool = Field(..., description="Whether the request was successful")
    data: Optional[Any] = Field(None, description="Return data on success")
    error: Optional[str] = Field(None, description="Error message on failure")
    details: Optional[Any] = Field(None, description="Error details")
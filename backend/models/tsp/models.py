from pydantic import BaseModel, Field, validator
from typing import List, Dict, Optional, Any

# Direct definition of Location class
class Location(BaseModel):
    """Geographic location model"""
    id: str = Field(..., description="Unique identifier for the location")
    lat: float = Field(..., description="Latitude", ge=-90, le=90)
    lng: float = Field(..., description="Longitude", ge=-180, le=180)
    name: Optional[str] = Field(None, description="Location name", max_length=100)
    
    @validator('id')
    def id_must_not_be_empty(cls, v):
        if not v or not v.strip():
            raise ValueError('ID cannot be empty')
        return v
    
    @validator('name')
    def name_strip_whitespace(cls, v):
        if v is not None:
            return v.strip()
        return v

class TspParams(BaseModel):
    """TSP problem parameters"""
    locations: List[Location] = Field(..., description="List of locations", min_items=2)
    start_id: Optional[str] = Field(None, description="Starting point ID, if not specified algorithm will choose")
    algorithm: Optional[str] = Field("nearest_neighbor", description="Algorithm name to use")
    
    @validator('locations')
    def check_unique_ids(cls, v):
        ids = [loc.id for loc in v]
        if len(ids) != len(set(ids)):
            raise ValueError('Location IDs must be unique')
        return v
    
    @validator('start_id')
    def validate_start_id(cls, v, values):
        if not v:
            return v
            
        if 'locations' in values and values['locations']:
            ids = [loc.id for loc in values['locations']]
            if v not in ids:
                raise ValueError(f'Start ID {v} not found in location list')
        
        return v

class TspRequest(BaseModel):
    """TSP API request model"""
    group_id: str = Field(..., description="Group/request identifier")
    params: TspParams = Field(..., description="TSP parameters")

class RouteResult(BaseModel):
    """TSP calculation result"""
    path: List[str] = Field(..., description="Sequence of node IDs")
    distance: float = Field(..., description="Total distance (kilometers)", ge=0)
    duration: Optional[float] = Field(None, description="Estimated time (minutes)", ge=0)
    geojson: Dict = Field(..., description="Path in GeoJSON format")

class ApiResponse(BaseModel):
    """Unified API response format"""
    success: bool = Field(..., description="Whether the request was successful")
    data: Optional[Any] = Field(None, description="Response data on success")
    error: Optional[str] = Field(None, description="Error message on failure")
    details: Optional[Any] = Field(None, description="Error details") 
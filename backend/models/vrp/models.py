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

class VrpParams(BaseModel):
    """VRP problem parameters"""
    locations: Optional[List[Location]] = Field(None, description="List of locations", min_items=2)
    locations_geojson: Optional[Dict] = Field(None, description="GeoJSON format location collection")
    start_id: Optional[str] = Field(None, description="Starting point ID, if not specified algorithm will choose")
    algorithm: Optional[str] = Field("nearest_neighbor", description="Algorithm name to use")
    vehicle_count: Optional[int] = Field(2, description="Number of vehicles", ge=2)
    max_capacity: Optional[int] = Field(0, description="Maximum capacity per vehicle (max points per vehicle, 0 = unlimited)")
    
    @field_validator('locations_geojson', mode='before')
    def validate_locations_geojson(cls, v):
        if v is None:
            return v
        
        # Validate if it's a valid GeoJSON FeatureCollection
        if v.get('type') != 'FeatureCollection':
            raise ValueError('locations_geojson must be of type FeatureCollection')
        
        features = v.get('features', [])
        if not features:
            raise ValueError('locations_geojson must contain at least one feature')
        
        # Check if all features have valid geometry and id properties
        for feature in features:
            if feature.get('type') != 'Feature':
                raise ValueError('All elements must be of type Feature')
            
            geometry = feature.get('geometry', {})
            if geometry.get('type') != 'Point':
                raise ValueError('All geometries must be of type Point')
            
            coords = geometry.get('coordinates', [])
            if len(coords) != 2:
                raise ValueError('Coordinates must include longitude and latitude')
            
            # Validate if properties contains id
            props = feature.get('properties', {})
            if 'id' not in props:
                raise ValueError('Each Feature\'s properties must contain an id field')
        
        return v
    
    @field_validator('locations', mode='before')
    def check_unique_ids(cls, v, info):
        # Note: We need to use info.data to access other fields
        # If no locations but has locations_geojson, skip this validation
        if v is None and info.data.get('locations_geojson') is not None:
            return v
            
        if v is None:
            raise ValueError('Either locations or locations_geojson must be provided')
            
        ids = [loc.id for loc in v]
        if len(ids) != len(set(ids)):
            raise ValueError('Location IDs must be unique')
        return v
    
    # Use model_validator for model-level validation
    @model_validator(mode='after')
    def validate_location_source(self):
        if self.locations is None and self.locations_geojson is None:
            raise ValueError('Either locations or locations_geojson must be provided')
        return self
    
    @field_validator('start_id', mode='before')
    def validate_start_id(cls, v, info):
        if not v:
            return v
        
        # Check start_id from both possible location sources
        locations = info.data.get('locations')
        locations_geojson = info.data.get('locations_geojson')
        
        if locations:
            ids = [loc.id for loc in locations]
            if v not in ids:
                raise ValueError(f'Start ID {v} is not in the location list')
        elif locations_geojson:
            ids = [f.get('properties', {}).get('id') for f in locations_geojson.get('features', [])]
            if v not in ids:
                raise ValueError(f'Start ID {v} is not in the GeoJSON location collection')
        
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

class VrpRequest(BaseModel):
    """VRP API request model"""
    group_id: str = Field(..., description="Group/request identifier")
    params: VrpParams = Field(..., description="VRP parameters")

class RouteResult(BaseModel):
    """VRP calculation result"""
    path: List[str] = Field(..., description="Sequence of node IDs")
    distance: float = Field(..., description="Total distance (kilometers)", ge=0)
    duration: Optional[float] = Field(None, description="Estimated time (minutes)", ge=0)
    geojson: Dict = Field(..., description="GeoJSON format path")
    vehicle_count: Optional[int] = Field(2, description="Number of vehicles", ge=2)
    max_capacity: Optional[int] = Field(0, description="Maximum capacity per vehicle (0 = unlimited)")
    vehicle_paths: Optional[List[Dict]] = Field(None, description="Path information for each vehicle, including path points, distance, capacity and color")
    min_vehicles_needed: Optional[int] = Field(None, description="Minimum number of vehicles needed based on capacity constraints", ge=2)

class ApiResponse(BaseModel):
    """Unified API response format"""
    success: bool = Field(..., description="Whether the request was successful")
    data: Optional[Any] = Field(None, description="Return data on success")
    error: Optional[str] = Field(None, description="Error message on failure")
    details: Optional[Any] = Field(None, description="Error details") 
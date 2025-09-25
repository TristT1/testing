"""
Storage Models
Permanent storage model design: Permanent storage + Group index
"""

from datetime import datetime
from typing import List, Dict, Optional, Any
from pydantic import BaseModel, Field

class TspPermanentPathRecord(BaseModel):
    """
    TSP Permanent Path Record - Complete information storage
    """
    id: str = Field(..., description="Path unique identifier")
    group_id: str = Field(..., description="Group identifier")
    path_type: str = Field(..., description="Path type (auto/custom)")
    created_at: datetime = Field(default_factory=datetime.now, description="Creation time")
    
    # Core path information
    path: List[str] = Field(..., description="Location ID sequence")
    distance: float = Field(..., description="Total path distance (km)")
    duration: float = Field(..., description="Estimated travel time (minutes)")
    
    # Extended information
    geojson: Optional[Dict[str, Any]] = Field(None, description="GeoJSON format path data")
    metadata: Optional[Dict[str, Any]] = Field(None, description="Algorithm or user operation metadata")

class TspGroupIndexRecord(BaseModel):
    """
    TSP Group Index Record - Path organization management
    """
    group_id: str = Field(..., description="Group identifier")
    path_type: str = Field(..., description="Path type (auto/custom)")
    path_ids: List[str] = Field(default_factory=list, description="List of path IDs contained in this group")
    created_at: datetime = Field(default_factory=datetime.now, description="Group creation time")
    last_updated: datetime = Field(default_factory=datetime.now, description="Last update time")

# ============= VRP Storage Models =============
class VrpPermanentPathRecord(BaseModel):
    """
    VRP Permanent Path Record - Complete information storage
    """
    id: str = Field(..., description="Path unique identifier")
    group_id: str = Field(..., description="Group identifier")
    path_type: str = Field(..., description="Path type (auto/custom)")
    created_at: datetime = Field(default_factory=datetime.now, description="Creation time")
    
    # Core path information
    path: List[str] = Field(..., description="Location ID sequence")
    distance: float = Field(..., description="Total path distance (km)")
    duration: float = Field(..., description="Estimated travel time (minutes)")
    
    # VRP specific information
    vehicle_count: Optional[int] = Field(None, description="Number of vehicles")
    max_capacity: Optional[int] = Field(None, description="Maximum capacity")
    min_vehicles_needed: Optional[int] = Field(None, description="Minimum vehicles required")
    vehicle_paths: Optional[List[Dict[str, Any]]] = Field(None, description="Vehicle path details")
    
    # Extended information
    geojson: Optional[Dict[str, Any]] = Field(None, description="GeoJSON format path data")
    metadata: Optional[Dict[str, Any]] = Field(None, description="Algorithm or user operation metadata")

class VrpGroupIndexRecord(BaseModel):
    """
    VRP Group Index Record - Path organization management
    """
    group_id: str = Field(..., description="Group identifier")
    path_type: str = Field(..., description="Path type (auto/custom)")
    path_ids: List[str] = Field(default_factory=list, description="List of path IDs contained in this group")
    created_at: datetime = Field(default_factory=datetime.now, description="Group creation time")
    last_updated: datetime = Field(default_factory=datetime.now, description="Last update time")

# ============= MTO Storage Models =============
class MtoPermanentPathRecord(BaseModel):
    """
    MTO Permanent Path Record - Complete information storage
    """
    id: str = Field(..., description="Path unique identifier")
    group_id: str = Field(..., description="Group identifier")
    path_type: str = Field(..., description="Path type (auto/custom)")
    created_at: datetime = Field(default_factory=datetime.now, description="Creation time")
    
    # Core path information
    path: List[str] = Field(..., description="Location ID sequence")
    distance: float = Field(..., description="Total path distance (km)")
    duration: float = Field(..., description="Estimated travel time (minutes)")
    
    # MTO specific information
    transport_modes: Optional[List[str]] = Field(None, description="Available transport modes")
    vehicle_count: Optional[int] = Field(None, description="Number of vehicles")
    max_capacity: Optional[int] = Field(None, description="Maximum capacity")
    min_vehicles_needed: Optional[int] = Field(None, description="Minimum vehicles required")
    vehicle_paths: Optional[List[Dict[str, Any]]] = Field(None, description="Vehicle path details")
    
    # Extended information
    geojson: Optional[Dict[str, Any]] = Field(None, description="GeoJSON format path data")
    metadata: Optional[Dict[str, Any]] = Field(None, description="Algorithm or user operation metadata")

class MtoGroupIndexRecord(BaseModel):
    """
    MTO Group Index Record - Path organization management
    """
    group_id: str = Field(..., description="Group identifier")
    path_type: str = Field(..., description="Path type (auto/custom)")
    path_ids: List[str] = Field(default_factory=list, description="List of path IDs contained in this group")
    created_at: datetime = Field(default_factory=datetime.now, description="Group creation time")
    last_updated: datetime = Field(default_factory=datetime.now, description="Last update time")

# ============= Legacy Models for Backward Compatibility =============
class PathRecord(BaseModel):
    """
    Legacy Path Record Model - Maintains backward compatibility
    """
    id: str
    group_id: str 
    module: str  
    created_at: datetime = Field(default_factory=datetime.now)
    path_type: str 
    path: List[str]  
    distance: float
    duration: Optional[float] = None
    metadata: Optional[Dict[str, Any]] = None 
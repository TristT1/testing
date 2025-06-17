"""
Path Record Model
Represents a complete path solution, including route information, distance, and metadata.
Used for both TSP (Traveling Salesman Problem) and VRP (Vehicle Routing Problem) solutions.
"""

from datetime import datetime
from typing import List, Dict, Optional, Any
from pydantic import BaseModel, Field

class PathRecord(BaseModel):
    """
    A path record containing route information and associated metadata.
    
    Attributes:
        id: Unique identifier for the path record
        group_id: Group identifier for organizing related paths
        module: Type of routing problem ('tsp' or 'vrp')
        created_at: Timestamp when the path was created
        path_type: Type of path ('user' for user-defined or 'system' for algorithm-generated)
        path: Sequence of location IDs representing the route
        distance: Total distance of the path in kilometers
        duration: Estimated travel time in hours (optional)
        metadata: Additional path information such as vehicle assignments for VRP (optional)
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
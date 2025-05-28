"""
Path Data Models
Defines the data structures used for path storage and management.
This module provides the core data models for path records.
"""

from datetime import datetime
from typing import List, Dict, Optional, Any
from pydantic import BaseModel, Field

class PathRecord(BaseModel):
   
    id: str
    group_id: str 
    module: str  
    created_at: datetime = Field(default_factory=datetime.now)
    path_type: str 
    path: List[str]  
    distance: float
    duration: Optional[float] = None
    metadata: Optional[Dict[str, Any]] = None 
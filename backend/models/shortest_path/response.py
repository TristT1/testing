"""
Shortest Path Response Models
Defines response structures for the shortest path module API endpoints.
"""

from pydantic import BaseModel
from typing import Optional, Any, Dict, List, Union


class ShortestPathResponse(BaseModel):
    """
    Standard response model for shortest path module endpoints.
    """
    success: bool
    message: Optional[str] = None
    data: Optional[Dict[str, Any]] = None
    error: Optional[str] = None


class AlgorithmInfo(BaseModel):
    """
    Information about an algorithm.
    """
    id: str
    name: str
    description: str
    complexity: str
    suitable_for: List[str]


class AlgorithmsResponse(BaseModel):
    """
    Response model for available algorithms endpoint.
    """
    success: bool
    algorithms: List[AlgorithmInfo]
    message: Optional[str] = None


class PathCalculationResponse(BaseModel):
    """
    Response model for path calculation endpoint.
    """
    success: bool
    path: List[int]
    cost: Union[float, str]
    algorithm: str
    execution_time: Optional[float] = None
    steps: Optional[List[Dict[str, Any]]] = None
    message: Optional[str] = None
    error: Optional[str] = None


class GraphDataResponse(BaseModel):
    """
    Response model for graph data endpoints.
    """
    success: bool
    graph: Dict[str, Any]
    message: Optional[str] = None


"""
Shortest Path Data Models
Defines various data structures used by shortest path algorithms.
This module provides the data models for graph representation and path calculation.
"""

from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any, Union


class Node(BaseModel):
    """
    Node model representing a vertex in the graph.
    Contains node identification and optional positioning information.
    """
    id: int
    label: str
    x: Optional[int] = None
    y: Optional[int] = None
    fixed: Optional[bool] = False


class Edge(BaseModel):
    """
    Edge model representing a connection between nodes.
    Contains source, target, and weight information.
    """
    from_: int = Field(..., description="Source node ID")
    to: int = Field(..., description="Target node ID")
    length: int = Field(..., description="Edge length/weight")
    label: str = Field(..., description="Edge label")


class ShortestPathRequest(BaseModel):
    """
    Shortest path calculation request model.
    Contains all necessary information for path calculation.
    """
    nodes: List[Node] = Field(..., description="All nodes in the graph")
    edges: List[Edge] = Field(..., description="All edges in the graph")
    start: int = Field(..., description="Starting node ID")
    end: int = Field(..., description="Target node ID")
    algorithm: Optional[str] = Field("dijkstra", description="Algorithm to use, defaults to Dijkstra's algorithm")


class PathResult(BaseModel):
    """
    Path calculation result model.
    Contains the calculated path and its associated cost.
    """
    path: List[int] = Field(..., description="Sequence of node IDs")
    cost: Union[float, str] = Field(..., description="Total path cost, 'Unreachable' if no path exists")
    algorithm: str = Field(..., description="Algorithm used for calculation")
    steps: Optional[List[Dict[str, Any]]] = Field(None, description="Step-by-step execution details")
    execution_time: Optional[float] = Field(None, description="Algorithm execution time in milliseconds")


class GraphData(BaseModel):
    """
    Graph data model for storing complete graph information.
    """
    nodes: List[Node] = Field(..., description="All nodes in the graph")
    edges: List[Edge] = Field(..., description="All edges in the graph")
    name: Optional[str] = Field(None, description="Graph name/identifier")
    description: Optional[str] = Field(None, description="Graph description")


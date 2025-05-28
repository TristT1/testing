"""
Shortest Path Router
Handles all API routes related to shortest path calculations.
This module defines the endpoints for shortest path algorithm operations.
"""

from fastapi import APIRouter, HTTPException
from typing import Dict, Any

from .shortest_path import ShortestPathRequest
from .response import LabResponse
from .shortest_path_service import ShortestPathService

# Create router
router = APIRouter(prefix="/shortest-path", tags=["Laboratory - Shortest Path"])

@router.post("", response_model=Dict[str, Any])
async def shortest_path(request: ShortestPathRequest):
    """
    Calculate shortest path
    
    Calculate the shortest path based on provided graph data and start/end points
    
    Args:
        nodes: All nodes in the graph
        edges: All edges in the graph
        start: Starting node ID
        end: Target node ID
        algorithm: Algorithm to use (optional, defaults to Dijkstra's algorithm)
        
    Returns:
        Result containing the path and total cost
    """
    # Call service layer to process request
    result = ShortestPathService.solve_shortest_path(request)
    return result

@router.get("/algorithms", response_model=LabResponse)
async def get_algorithms():
    """
    Get available shortest path algorithms
    
    Returns all available algorithms and their details
    """
    algorithms = ShortestPathService.get_available_algorithms()
    
    return LabResponse(
        success=True,
        data={"algorithms": algorithms}
    ) 
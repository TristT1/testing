"""
Shortest Path Router
Handles all API routes related to shortest path calculations.
This module defines the endpoints for shortest path algorithm operations.
"""

from fastapi import APIRouter, HTTPException
from typing import Dict, Any

from .shortest_path import ShortestPathRequest
from .response import ShortestPathResponse, AlgorithmsResponse, PathCalculationResponse, GraphDataResponse
from .shortest_path_service import ShortestPathService

# Create router
router = APIRouter(prefix="", tags=["Shortest Path"])

@router.post("/calculate", response_model=PathCalculationResponse)
async def calculate_shortest_path(request: ShortestPathRequest):
    """
    Calculate shortest path
    
    Calculate the shortest path based on provided graph data and start/end points
    
    Args:
        request: ShortestPathRequest containing nodes, edges, start, end, and algorithm
        
    Returns:
        PathCalculationResponse containing the calculated path and metadata
    """
    try:
        # Call service layer to process request
        result = ShortestPathService.solve_shortest_path(request)
        
        if result["success"]:
            return PathCalculationResponse(
                success=True,
                path=result["path"],
                cost=result["cost"],
                algorithm=result["algorithm"],
                execution_time=result.get("execution_time"),
                steps=result.get("steps"),
                message="Path calculated successfully"
            )
        else:
            return PathCalculationResponse(
                success=False,
                path=[],
                cost=0,
                algorithm=request.algorithm or "dijkstra",
                error=result["error"],
                message="Path calculation failed"
            )
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.get("/algorithms", response_model=AlgorithmsResponse)
async def get_algorithms():
    """
    Get available shortest path algorithms
    
    Returns all available algorithms and their details
    """
    try:
        algorithms_data = ShortestPathService.get_available_algorithms()
        
        # Convert to AlgorithmInfo objects
        algorithms = []
        for alg_id, alg_data in algorithms_data.items():
            algorithms.append({
                "id": alg_id,
                "name": alg_data["name"],
                "description": alg_data["description"],
                "complexity": alg_data["complexity"],
                "suitable_for": alg_data["suitable_for"]
            })
        
        return AlgorithmsResponse(
            success=True,
            algorithms=algorithms,
            message="Algorithms retrieved successfully"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.get("/sample-graphs", response_model=ShortestPathResponse)
async def get_sample_graphs():
    """
    Get sample graph data for testing and demonstration
    
    Returns predefined graph examples
    """
    try:
        sample_graphs = ShortestPathService.get_sample_graphs()
        
        # Convert to dictionary format
        graphs_dict = {}
        for key, graph_data in sample_graphs.items():
            graphs_dict[key] = {
                "name": graph_data.name,
                "description": graph_data.description,
                "nodes": [node.dict() for node in graph_data.nodes],
                "edges": [edge.dict() for edge in graph_data.edges]
            }
        
        return ShortestPathResponse(
            success=True,
            data={"graphs": graphs_dict},
            message="Sample graphs retrieved successfully"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@router.get("/health", response_model=ShortestPathResponse)
async def health_check():
    """
    Health check endpoint for the shortest path module
    
    Returns basic health status
    """
    return ShortestPathResponse(
        success=True,
        message="Shortest Path module is healthy",
        data={"status": "operational"}
    )

@router.get("/test")
async def test_endpoint():
    """
    Simple test endpoint to verify the module is working
    """
    return {"message": "Shortest Path module is working!", "status": "ok"}


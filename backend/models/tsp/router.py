from fastapi import APIRouter, HTTPException
from .models import TspRequest, ApiResponse
from .service import TspService
from .algorithms import get_algorithm_info, get_available_algorithms
import logging
from pydantic import BaseModel
from typing import List, Dict, Optional, Any

# Set up basic logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Create router
router = APIRouter(tags=["tsp"])

class TspPathRequest(BaseModel):
    """TSP path request"""
    path: List[str]
    distance: float

@router.post("/tsp/solve", response_model=ApiResponse)
async def solve_tsp(request: TspRequest):
    """
    Solve the Traveling Salesman Problem (TSP)
    
    - **group_id**: Request group ID
    - **locations**: List of locations
    - **start_id**: Starting point ID (optional)
    
    Returns path sequence, total distance, and path in GeoJSON format
    """
    # Log request data for debugging
    logger.info(f"Received TSP request: group_id={request.group_id}")
    logger.info(f"Location count: {len(request.params.locations)}")
    logger.info(f"Start ID: {request.params.start_id}")
    
    # Log first location information
    if request.params.locations:
        first_loc = request.params.locations[0]
        logger.info(f"First location: id={first_loc.id}, lat={first_loc.lat}, lng={first_loc.lng}")
    
    # Create service instance
    service = TspService()
    
    # Process request, passing group_id
    result = service.solve(request.params, group_id=request.group_id)
    
    # Return success response
    return {
        "success": True,
        "data": result
    }

@router.get("/tsp/algorithms", response_model=ApiResponse)
async def get_algorithms():
    """
    Get available TSP algorithm information
    
    Returns list and details of all available algorithms
    """
    # Get algorithm information
    algorithms = get_available_algorithms()
    algorithms_info = get_algorithm_info()
    
    # Return success response
    return {
        "success": True,
        "data": {
            "available_algorithms": algorithms,
            "algorithms_info": algorithms_info
        }
    }

# Session storage APIs
@router.post("/session/tsp/auto", response_model=ApiResponse)
async def save_tsp_auto_path(request: TspPathRequest):
    """
    Save TSP automatic path to session
    
    Args:
        path: Sequence of node IDs
        distance: Path distance
    """
    try:
        path_data = TspService.save_auto_path(
            path=request.path,
            distance=request.distance
        )
        
        return {
            "success": True,
            "data": path_data
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to save TSP auto path",
            "details": str(e)
        }

@router.post("/session/tsp/custom", response_model=ApiResponse)
async def save_tsp_custom_path(request: TspPathRequest):
    """
    Save TSP custom path to session
    
    Args:
        path: Sequence of node IDs
        distance: Path distance
    """
    try:
        path_data = TspService.save_custom_path(
            path=request.path,
            distance=request.distance
        )
        
        return {
            "success": True,
            "data": path_data
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to save TSP custom path",
            "details": str(e)
        }

@router.get("/session/tsp", response_model=ApiResponse)
async def get_tsp_session_paths():
    """Get all paths in TSP session"""
    try:
        paths = TspService.get_session_paths()
        
        return {
            "success": True,
            "data": paths
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to get TSP session paths",
            "details": str(e)
        }

@router.post("/session/tsp/clear", response_model=ApiResponse)
async def clear_tsp_session():
    """Clear TSP session data"""
    try:
        TspService.clear_session()
        return {
            "success": True,
            "data": {"cleared": True}
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to clear TSP session",
            "details": str(e)
        }

@router.post("/session/tsp/clear/auto", response_model=ApiResponse)
async def clear_tsp_auto_path():
    """Clear TSP automatic path"""
    try:
        TspService.clear_auto_path()
        return {
            "success": True,
            "data": {"cleared": True}
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to clear TSP auto path",
            "details": str(e)
        }

@router.post("/session/tsp/clear/custom", response_model=ApiResponse)
async def clear_tsp_custom_path():
    """Clear TSP custom path"""
    try:
        TspService.clear_custom_path()
        return {
            "success": True,
            "data": {"cleared": True}
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to clear TSP custom path",
            "details": str(e)
        } 
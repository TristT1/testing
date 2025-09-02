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

# ============= [Comment]API (Permanent Storage APIs) =============

@router.post("/tsp/save-custom-path", response_model=ApiResponse)
async def save_custom_path_to_permanent(request: TspPathRequest):
    """
    Save custom path to permanent storage
    
    Args:
        path: Sequence of node IDs
        distance: Path distance
    """
    try:
        # [Comment]group_id[Comment]
        import uuid
        group_id = f"tsp_{uuid.uuid4()}"
        
        path_data = TspService.save_custom_path(
            path=request.path,
            distance=request.distance,
            group_id=group_id  # [Comment]Save to permanent storage
        )
        
        return {
            "success": True,
            "data": path_data
        }
    except Exception as e:
        return {
            "success": False,
            "error": f"Failed to save custom path: {str(e)}"
        }

# ============= [Comment] (New Storage Architecture Endpoints) =============

@router.get("/storage/tsp/groups/{group_id}", response_model=ApiResponse)
async def get_group_paths(group_id: str):
    """Get all permanent path data for specified group"""
    try:
        group_data = TspService.get_permanent_paths_by_group(group_id)
        
        return {
            "success": True,
            "data": group_data
        }
    except Exception as e:
        return {
            "success": False,
            "error": f"Failed to get group paths for {group_id}"
        }

@router.delete("/storage/tsp/groups/{group_id}", response_model=ApiResponse)
async def delete_group_paths(group_id: str):
    """Delete all paths for specified group"""
    try:
        delete_result = TspService.delete_group_paths(group_id)
        
        return {
            "success": True,
            "data": delete_result
        }
    except Exception as e:
        return {
            "success": False,
            "error": f"Failed to delete group paths for {group_id}"
        }

@router.get("/storage/tsp/stats", response_model=ApiResponse)
async def get_storage_statistics():
    """"""
    try:
        stats = TspService.get_storage_statistics()
        
        return {
            "success": True,
            "data": stats
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to get storage statistics"
        } 
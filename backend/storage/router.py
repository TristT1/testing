"""
Storage API Service
Provides REST endpoints for managing route solutions and their storage.
Supports both TSP and VRP solutions with persistent storage capabilities.
"""

from fastapi import APIRouter, HTTPException, Body, Path
from pydantic import BaseModel
from typing import List, Dict, Optional, Any
from .models import PathRecord
from .service import PathService

# ===== Data Models =====
class ApiResponse(BaseModel):
    """
    Standard API response format.
    
    Attributes:
        success: Operation result status
        data: Response payload when successful
        error: Error message when operation fails
        details: Additional error information
    """
    success: bool
    data: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    details: Optional[str] = None

class SavePathRequest(BaseModel):
    """
    Route solution save request.
    
    Attributes:
        group_id: Group identifier for organizing related routes
        module: Route type ('tsp' or 'vrp')
        path: Sequence of location IDs defining the route
        distance: Total route distance in kilometers
        duration: Estimated travel time in hours (optional)
        metadata: Additional route information (optional)
    """
    group_id: str
    module: str
    path: List[str]
    distance: float
    duration: Optional[float] = None
    metadata: Optional[Dict[str, Any]] = None

class CompareRequest(BaseModel):
    """
    Route comparison request.
    
    Attributes:
        group_id: Group identifier for the routes to compare
        module: Route type ('tsp' or 'vrp'), defaults to 'tsp'
        user_path_id: User-defined route ID (optional)
        system_path_id: System-generated route ID (optional)
    """
    group_id: str
    module: str = "tsp"
    user_path_id: Optional[str] = None
    system_path_id: Optional[str] = None

# ===== Router Configuration =====
router = APIRouter(prefix="/storage", tags=["Storage Service"])

# ===== GET Routes =====
@router.get("/paths/{path_id}", response_model=ApiResponse)
async def get_path(path_id: str):
    """
    Retrieves a specific route solution.
    
    Args:
        path_id: Unique identifier of the route
        
    Returns:
        Route solution details including path sequence and metrics
    """
    try:
        record = PathService.get_path(path_id)
        if record:
            return {
                "success": True,
                "data": record.dict()
            }
        else:
            return {
                "success": False,
                "error": "Route not found",
                "details": f"No route found with ID {path_id}"
            }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to retrieve route",
            "details": str(e)
        }

@router.get("/paths/group/{group_id}", response_model=ApiResponse)
async def get_paths_by_group(group_id: str, module: str = "tsp"):
    """
    Retrieves all route solutions in a group.
    
    Args:
        group_id: Group identifier
        module: Route type ('tsp' or 'vrp'), defaults to 'tsp'
        
    Returns:
        Collection of route solutions organized by type (user-defined vs. system-generated)
    """
    try:
        records = PathService.get_paths_by_group(group_id, module)
        
        result = {}
        for path_type, type_records in records.items():
            result[path_type] = [record.dict() for record in type_records]
            
        return {
            "success": True,
            "data": result
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to retrieve routes",
            "details": str(e)
        }

# ===== POST Routes =====
@router.post("/paths", response_model=ApiResponse)
async def save_path(request: SavePathRequest):
    """
    Saves a user-defined route solution.
    
    Args:
        request: Route solution details including:
            - Group identifier
            - Route type ('tsp' or 'vrp')
            - Path sequence
            - Distance
            - Duration (optional)
            - Additional metadata (optional)
            
    Returns:
        Unique identifier of the saved route
    """
    try:
        path_id = PathService.save_user_path(
            group_id=request.group_id,
            module=request.module,
            path=request.path,
            distance=request.distance,
            duration=request.duration,
            metadata=request.metadata
        )
        
        return {
            "success": True,
            "data": {"path_id": path_id}
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to save route",
            "details": str(e)
        }

@router.post("/compare", response_model=ApiResponse)
async def compare_paths(request: CompareRequest):
    """
    Compares a user-defined route with a system-generated route.
    
    Args:
        request: Comparison details including:
            - Group identifier
            - Route type ('tsp' or 'vrp')
            - User route ID (optional)
            - System route ID (optional)
            
    Returns:
        Comparison metrics between the two routes
    """
    try:
        if not request.user_path_id or not request.system_path_id:
            paths = PathService.get_paths_by_group(request.group_id, request.module)
            if not paths["user"] or not paths["system"]:
                return {
                    "success": False,
                    "error": "Incomplete routes",
                    "details": "Both user-defined and system-generated routes must exist"
                }
            request.user_path_id = paths["user"][0].id
            request.system_path_id = paths["system"][0].id
        
        result = PathService.compare_paths(
            user_path=request.user_path_id,
            system_path=request.system_path_id
        )
        
        return {
            "success": True,
            "data": result
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to compare routes",
            "details": str(e)
        }

# ===== DELETE Routes =====
@router.delete("/paths/{path_id}", response_model=ApiResponse)
async def delete_path(path_id: str):
    """
    Deletes a specific route solution.
    
    Args:
        path_id: Unique identifier of the route to delete
        
    Returns:
        Confirmation of route deletion
    """
    try:
        success = PathService.delete_path(path_id)
        if success:
            return {
                "success": True,
                "data": {"deleted": True}
            }
        else:
            return {
                "success": False,
                "error": "Route not found",
                "details": f"No route found with ID {path_id}"
            }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to delete route",
            "details": str(e)
        }

@router.delete("/paths/group/{group_id}", response_model=ApiResponse)
async def delete_group(group_id: str, module: str = "tsp"):
    """
    Deletes all route solutions in a group.
    
    Args:
        group_id: Group identifier
        module: Route type ('tsp' or 'vrp'), defaults to 'tsp'
        
    Returns:
        Number of routes deleted
    """
    try:
        count = PathService.delete_group(group_id, module)
        return {
            "success": True,
            "data": {"deleted_count": count}
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to delete group",
            "details": str(e)
        } 
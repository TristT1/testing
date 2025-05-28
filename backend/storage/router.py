"""
Storage Router Module
Provides API endpoints for path storage and management.
This module handles both persistent storage and session-based path operations.
"""

from fastapi import APIRouter, HTTPException, Body, Path
from pydantic import BaseModel
from typing import List, Dict, Optional, Any
from .models import PathRecord
from .service import PathService

# Create router
router = APIRouter(prefix="/storage", tags=["Storage Service"])

class ApiResponse(BaseModel):
    """Unified API response format"""
    success: bool
    data: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    details: Optional[str] = None

class SavePathRequest(BaseModel):
    """Path save request"""
    group_id: str
    module: str
    path: List[str]
    distance: float
    duration: Optional[float] = None
    metadata: Optional[Dict[str, Any]] = None

class TspPathRequest(BaseModel):
    """TSP path request"""
    path: List[str]
    distance: float

class VrpPathRequest(BaseModel):
    """VRP path request"""
    path: List[str]
    distance: float
    vehiclePaths: Optional[Any] = None

@router.post("/paths", response_model=ApiResponse)
async def save_path(request: SavePathRequest):
    """
    Save user path
    
    Args:
        group_id: Group identifier
        module: Module type ("tsp", "vrp", etc.)
        path: Sequence of node IDs
        distance: Path distance
        duration: Path duration (optional)
        metadata: Additional information (optional)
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
            "error": "Failed to save path",
            "details": str(e)
        }

@router.get("/paths/{path_id}", response_model=ApiResponse)
async def get_path(path_id: str):
    """
    Get path record by ID
    
    Args:
        path_id: Path record ID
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
                "error": "Path not found",
                "details": f"No path with ID {path_id} found"
            }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to get path",
            "details": str(e)
        }

@router.delete("/paths/{path_id}", response_model=ApiResponse)
async def delete_path(path_id: str):
    """
    Delete path record
    
    Args:
        path_id: Path record ID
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
                "error": "Path not found",
                "details": f"No path with ID {path_id} found"
            }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to delete path",
            "details": str(e)
        }

@router.get("/paths/group/{group_id}", response_model=ApiResponse)
async def get_paths_by_group(group_id: str, module: str = "tsp"):
    """
    Get all path records for a group
    
    Args:
        group_id: Group identifier
        module: Module type ("tsp", "vrp", etc.), defaults to "tsp"
    """
    try:
        records = PathService.get_paths_by_group(group_id, module)
        
        # Convert path record objects to dictionaries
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
            "error": "Failed to get paths",
            "details": str(e)
        }

@router.delete("/paths/group/{group_id}", response_model=ApiResponse)
async def delete_group(group_id: str, module: str = "tsp"):
    """
    Delete all path records for a group
    
    Args:
        group_id: Group identifier
        module: Module type ("tsp", "vrp", etc.), defaults to "tsp"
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

# TSP session storage APIs
@router.post("/session/tsp/auto", response_model=ApiResponse)
async def save_tsp_auto_path(request: TspPathRequest):
    """
    Save TSP automatic path to session
    
    Args:
        path: Sequence of node IDs
        distance: Path distance
    """
    try:
        path_data = PathService.save_tsp_auto_path(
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
        path_data = PathService.save_tsp_custom_path(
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
        paths = PathService.get_tsp_session_paths()
        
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
        PathService.clear_tsp_session()
        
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
        PathService.clear_tsp_auto_path()
        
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
        PathService.clear_tsp_custom_path()
        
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

# VRP session storage APIs
@router.post("/session/vrp/auto", response_model=ApiResponse)
async def save_vrp_auto_path(request: VrpPathRequest):
    """
    Save VRP automatic path to session
    
    Args:
        path: Sequence of node IDs
        distance: Path distance
        vehiclePaths: Vehicle path information (optional)
    """
    try:
        path_data = PathService.save_vrp_auto_path(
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
            "error": "Failed to save VRP auto path",
            "details": str(e)
        }

@router.post("/session/vrp/custom", response_model=ApiResponse)
async def save_vrp_custom_path(request: VrpPathRequest):
    """
    Save VRP custom path to session
    
    Args:
        path: Sequence of node IDs
        distance: Path distance
        vehiclePaths: Vehicle path information (optional)
    """
    try:
        path_data = PathService.save_vrp_custom_path(
            path=request.path,
            distance=request.distance,
            vehicle_paths=request.vehiclePaths
        )
        
        return {
            "success": True,
            "data": path_data
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to save VRP custom path",
            "details": str(e)
        }

@router.get("/session/vrp", response_model=ApiResponse)
async def get_vrp_session_paths():
    """Get all paths in VRP session"""
    try:
        paths = PathService.get_vrp_session_paths()
        
        return {
            "success": True,
            "data": paths
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to get VRP session paths",
            "details": str(e)
        }

@router.post("/session/vrp/clear", response_model=ApiResponse)
async def clear_vrp_session():
    """Clear VRP session data"""
    try:
        success = PathService.clear_vrp_session()
        
        return {
            "success": True,
            "data": {"cleared": success}
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to clear VRP session",
            "details": str(e)
        }

@router.post("/session/vrp/clear/auto", response_model=ApiResponse)
async def clear_vrp_auto_path():
    """Clear VRP automatic path"""
    try:
        success = PathService.clear_vrp_auto_path()
        
        return {
            "success": True,
            "data": {"cleared": success}
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to clear VRP auto path",
            "details": str(e)
        }

@router.post("/session/vrp/clear/custom", response_model=ApiResponse)
async def clear_vrp_custom_path():
    """Clear VRP custom path"""
    try:
        success = PathService.clear_vrp_custom_path()
        
        return {
            "success": True,
            "data": {"cleared": success}
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to clear VRP custom path",
            "details": str(e)
        }

class CompareRequest(BaseModel):
    """Path comparison request"""
    group_id: str
    module: str = "tsp"  # Default to tsp
    user_path_id: Optional[str] = None
    system_path_id: Optional[str] = None

@router.post("/compare", response_model=ApiResponse)
async def compare_paths(request: CompareRequest):
    """
    Compare user path with system path
    
    Args:
        group_id: Group identifier
        module: Module type ("tsp", "vrp", etc.), defaults to "tsp"
        user_path_id: User path ID (optional)
        system_path_id: System path ID (optional)
    """
    try:
        # Get the latest paths if IDs are not provided
        if not request.user_path_id or not request.system_path_id:
            paths = PathService.get_paths_by_group(request.group_id, request.module)
            if not paths["user"] or not paths["system"]:
                return {
                    "success": False,
                    "error": "No paths to compare",
                    "details": "Both user and system paths must exist"
                }
            request.user_path_id = paths["user"][0].id
            request.system_path_id = paths["system"][0].id
        
        result = PathService.compare_paths(request.user_path_id, request.system_path_id)
        
        return {
            "success": True,
            "data": result
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to compare paths",
            "details": str(e)
        } 
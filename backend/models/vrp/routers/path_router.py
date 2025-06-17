"""
VRP Path Router
Handles path-related endpoints.
"""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional, Any
from ..models import ApiResponse
from ..service import VrpService

# Create router
path_router = APIRouter()

class VrpPathRequest(BaseModel):
    """VRP path request"""
    path: List[str]
    distance: float
    vehiclePaths: Optional[Any] = None

@path_router.post("/session/vrp/auto", response_model=ApiResponse)
async def save_vrp_auto_path(request: VrpPathRequest):
    """
    Save VRP automatic path to session
    
    Args:
        path: Sequence of node IDs
        distance: Path distance
    """
    try:
        path_data = VrpService.save_auto_path(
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

@path_router.post("/session/vrp/custom", response_model=ApiResponse)
async def save_vrp_custom_path(request: VrpPathRequest):
    """
    Save VRP custom path to session
    
    Args:
        path: Sequence of node IDs
        distance: Path distance
        vehiclePaths: Vehicle path information (optional)
    """
    try:
        path_data = VrpService.save_custom_path(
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
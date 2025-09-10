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
    """Save VRP auto path to session"""
    path_data = VrpService.save_auto_path(
        path=request.path,
        distance=request.distance
    )
    
    if path_data:
        return {"success": True, "data": path_data}
    else:
        return {"success": False, "error": "Auto path save didn't work"}

@path_router.post("/session/vrp/custom", response_model=ApiResponse)
async def save_vrp_custom_path(request: VrpPathRequest):
    """Save VRP custom path to session"""
    try:
        path_data = VrpService.save_custom_path(
            path=request.path,
            distance=request.distance,
            vehicle_paths=request.vehiclePaths
        )
        return {"success": True, "data": path_data}
    except ValueError as ve:
        return {"success": False, "error": f"Bad data: {ve}"}
    except Exception:
        return {"success": False, "error": "Something went wrong saving custom path"} 
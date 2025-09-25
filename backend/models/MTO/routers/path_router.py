"""
MTO Path Router
Handles path-related endpoints for MTO (Multi-modal Transport Optimization).
"""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional, Any
from ..models import ApiResponse
from ..service import MtoService

# Create router
path_router = APIRouter()

class MtoPathRequest(BaseModel):
    """MTO path request"""
    path: List[str]
    distance: float
    vehiclePaths: Optional[Any] = None

@path_router.post("/session/mto/auto", response_model=ApiResponse)
async def save_mto_auto_path(request: MtoPathRequest):
    """Save MTO auto path to session"""
    path_data = MtoService.save_auto_path(
        path=request.path,
        distance=request.distance
    )
    
    if path_data:
        return {"success": True, "data": path_data}
    else:
        return {"success": False, "error": "Auto path save didn't work"}

@path_router.post("/session/mto/custom", response_model=ApiResponse)
async def save_mto_custom_path(request: MtoPathRequest):
    """Save MTO custom path to session"""
    try:
        path_data = MtoService.save_custom_path(
            path=request.path,
            distance=request.distance,
            vehicle_paths=request.vehiclePaths
        )
        return {"success": True, "data": path_data}
    except ValueError as ve:
        return {"success": False, "error": f"Bad data: {ve}"}
    except Exception:
        return {"success": False, "error": "Something went wrong saving custom path"} 
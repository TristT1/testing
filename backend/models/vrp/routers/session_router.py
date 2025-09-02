"""
VRP Session Router
Handles session management endpoints.
"""

from fastapi import APIRouter
from ..models import ApiResponse
from ..service import VrpService

# Create router
session_router = APIRouter()

@session_router.get("/session/vrp", response_model=ApiResponse)
async def get_vrp_session_paths():
    """Get all paths in VRP session"""
    try:
        paths = VrpService.get_session_paths()
        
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

@session_router.post("/session/vrp/clear", response_model=ApiResponse)
async def clear_vrp_session():
    """Clear VRP session data"""
    try:
        VrpService.clear_session()
        return {
            "success": True,
            "data": {"cleared": True}
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to clear VRP session",
            "details": str(e)
        }

@session_router.post("/session/vrp/clear/auto", response_model=ApiResponse)
async def clear_vrp_auto_path():
    """Clear VRP automatic path"""
    try:
        VrpService.clear_auto_path()
        return {
            "success": True,
            "data": {"cleared": True}
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to clear VRP auto path",
            "details": str(e)
        }

@session_router.post("/session/vrp/clear/custom", response_model=ApiResponse)
async def clear_vrp_custom_path():
    """Clear VRP custom path"""
    try:
        VrpService.clear_custom_path()
        return {
            "success": True,
            "data": {"cleared": True}
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to clear VRP custom path",
            "details": str(e)
        } 
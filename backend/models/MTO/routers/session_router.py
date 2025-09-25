"""
MTO Session Router
Handles session management endpoints for MTO (Multi-modal Transport Optimization).
"""

from fastapi import APIRouter
from ..models import ApiResponse
from ..service import MtoService

# Create router
session_router = APIRouter()

@session_router.get("/session/mto", response_model=ApiResponse)
async def get_mto_session_paths():
    """Get all paths in MTO session"""
    try:
        paths = MtoService.get_session_paths()
        
        return {
            "success": True,
            "data": paths
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to get MTO session paths",
            "details": str(e)
        }

@session_router.post("/session/mto/clear", response_model=ApiResponse)
async def clear_mto_session():
    """Clear MTO session data"""
    try:
        MtoService.clear_session()
        return {
            "success": True,
            "data": {"cleared": True}
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to clear MTO session",
            "details": str(e)
        }

@session_router.post("/session/mto/clear/auto", response_model=ApiResponse)
async def clear_mto_auto_path():
    """Clear MTO automatic path"""
    try:
        MtoService.clear_auto_path()
        return {
            "success": True,
            "data": {"cleared": True}
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to clear MTO auto path",
            "details": str(e)
        }

@session_router.post("/session/mto/clear/custom", response_model=ApiResponse)
async def clear_mto_custom_path():
    """Clear MTO custom path"""
    try:
        MtoService.clear_custom_path()
        return {
            "success": True,
            "data": {"cleared": True}
        }
    except Exception as e:
        return {
            "success": False,
            "error": "Failed to clear MTO custom path",
            "details": str(e)
        } 
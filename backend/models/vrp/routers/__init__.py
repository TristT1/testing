"""
VRP Router Components
Provides modular router components for VRP functionality.
"""

from fastapi import APIRouter
from .vrp_router import vrp_router
from .path_router import path_router
from .session_router import session_router

# Create main router
router = APIRouter(tags=["vrp"])

# Include sub-routers
router.include_router(vrp_router)
router.include_router(path_router)
router.include_router(session_router)

__all__ = ['router'] 
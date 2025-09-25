"""
MTO Router Components
Provides modular router components for MTO (Multi-modal Transport Optimization) functionality.
"""

from fastapi import APIRouter
from .mto_router import mto_router
from .path_router import path_router
from .session_router import session_router

# Create main router
router = APIRouter(tags=["mto"])

# Include sub-routers
router.include_router(mto_router)
router.include_router(path_router)
router.include_router(session_router)

__all__ = ['router'] 
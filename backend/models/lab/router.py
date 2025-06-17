"""
Laboratory Module Router
Centralizes management of all laboratory module routes.
This module serves as the main entry point for all laboratory-related endpoints.
"""

from fastapi import APIRouter
from .shortest_path_router import router as shortest_path_router

# Create main laboratory module router
router = APIRouter(prefix="/lab", tags=["Laboratory"])

# Include sub-routers
router.include_router(shortest_path_router) 
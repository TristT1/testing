"""
Shortest Path Module Router
Centralizes management of all shortest path module routes.
This module serves as the main entry point for all shortest path-related endpoints.
"""

from fastapi import APIRouter
from .shortest_path_router import router as shortest_path_router

# Create main shortest path module router
router = APIRouter(prefix="/shortest-path", tags=["Shortest Path"])

# Include sub-routers
router.include_router(shortest_path_router)

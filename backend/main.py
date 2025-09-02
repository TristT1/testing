"""
Main Application Entry Point
Initializes and configures the FastAPI application with all necessary components.
This module serves as the central configuration point for the entire application.
"""

import sys
import os
from pathlib import Path

# Ensure current directory is added to Python path
BASE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE_DIR))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Import configurations
from config import settings

# Import middlewares
from common.middlewares import add_middlewares

# Import routers
from models.tsp.router import router as tsp_router
from models.vrp.router import router as vrp_router
from models.tp.router import router as tp_router
from storage.router import router as path_router
from models.lab.router import router as lab_router
from models.shortest_path.router import router as shortest_path_router

# Create FastAPI instance
app = FastAPI(
    title=settings.APP_NAME,
    debug=settings.DEBUG
)

# Add middlewares
add_middlewares(app)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(tsp_router, prefix=settings.API_PREFIX)
app.include_router(vrp_router, prefix=settings.API_PREFIX)
app.include_router(tp_router, prefix=settings.API_PREFIX)
app.include_router(path_router, prefix=settings.API_PREFIX)
app.include_router(lab_router, prefix=settings.API_PREFIX)
app.include_router(shortest_path_router, prefix=settings.API_PREFIX)

# Add debug endpoints - only enabled in debug mode
if settings.DEBUG and getattr(settings, "ENABLE_DEBUG_ENDPOINTS", False):
    from fastapi import Request
    
    @app.get("/debug/config")
    async def debug_config():
        """View current configuration (debug mode only)"""
        config_dict = {k: v for k, v in settings.dict().items() 
                      if not k.startswith("_") and k.isupper()}
        return {"config": config_dict}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        app, 
        host=settings.HOST, 
        port=settings.PORT,
        reload=settings.RELOAD
    )

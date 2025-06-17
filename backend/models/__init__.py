"""
Route Optimization Models
Provides comprehensive route optimization solutions:

Core Solutions:
- TSP (Traveling Salesman Problem): Single vehicle route optimization
- VRP (Vehicle Routing Problem): Multi-vehicle route optimization
- LAB: Experimental algorithms and demonstrations

Each module provides:
- Optimized routing algorithms
- Performance analysis
- Route visualization
"""

from .tsp import router as tsp_router
from .vrp import router as vrp_router
from .lab import router as lab_router

__all__ = [
    'tsp_router',
    'vrp_router',
    'lab_router'
] 
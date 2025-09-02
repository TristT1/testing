"""
Route Optimization Models
Provides comprehensive route optimization solutions:

Core Solutions:
- TSP (Traveling Salesman Problem): Single vehicle route optimization
- VRP (Vehicle Routing Problem): Multi-vehicle route optimization
- TP (Transportation Problem): Optimal transportation cost minimization
- LAB: Experimental algorithms and demonstrations

Each module provides:
- Optimized routing algorithms
- Performance analysis
- Route visualization
"""

from .tsp import router as tsp_router
from .vrp import router as vrp_router
from .tp import router as tp_router
from .lab import router as lab_router
from .shortest_path import router as shortest_path_router

__all__ = [
    'tsp_router',
    'vrp_router',
    'tp_router',
    'lab_router',
    'shortest_path_router'
] 
"""
Multiple Vehicle Route Optimization
Provides optimal route planning for multiple vehicle scenarios.

Features:
- Multi-vehicle route optimization
- Vehicle capacity constraints
- Load balancing between vehicles
- Route analysis and visualization
"""

from .router import router
from .service import VrpService
from .models import VrpRequest, ApiResponse, RouteResult, Location, VrpParams

__all__ = [
    'router',
    'VrpService',
    'VrpRequest',
    'ApiResponse',
    'RouteResult',
    'Location',
    'VrpParams'
] 
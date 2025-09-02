"""
Single Vehicle Route Optimization
Provides optimal route planning for single vehicle scenarios.

Features:
- Optimal route calculation
- Multiple optimization algorithms
- Route analysis and comparison
- Performance metrics
"""

from .router import router
from .service import TspService
from .models import TspRequest, ApiResponse, RouteResult, Location, TspParams

__all__ = [
    'router',
    'TspService',
    'TspRequest',
    'ApiResponse',
    'RouteResult',
    'Location',
    'TspParams'
] 
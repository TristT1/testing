"""
VRP Service
Main service class that coordinates VRP functionality.
"""

from typing import Dict, List, Any
from .models import VrpParams, RouteResult
from .services import VrpCoreService, VrpPathService, VrpSessionService

class VrpService:
    """VRP problem service class, handles business logic"""
    
    def __init__(self):
        self._core_service = VrpCoreService()
        self._path_service = VrpPathService()
        self._session_service = VrpSessionService()
    
    def solve(self, params: VrpParams, group_id: str = None) -> RouteResult:
        """
        Solve VRP problem and return result
        
        Args:
            params: VRP request parameters
            group_id: Group ID for saving path
            
        Returns:
            RouteResult: Contains path, distance, time and GeoJSON
            
        Raises:
            ValueError: When input data is invalid
        """
        return self._core_service.solve(params, group_id)
    
    @staticmethod
    def save_auto_path(path: List[str], distance: float, duration: float = 0.0,
                      vehicle_count: int = None, max_capacity: int = None,
                      min_vehicles_needed: int = None, vehicle_paths: Any = None,
                      geojson: Any = None, metadata: Any = None) -> Dict[str, Any]:
        """Save VRP automatic path to permanent storage"""
        return VrpSessionService.save_auto_path(
            path=path, 
            distance=distance, 
            duration=duration,
            vehicle_count=vehicle_count,
            max_capacity=max_capacity,
            min_vehicles_needed=min_vehicles_needed,
            vehicle_paths=vehicle_paths,
            geojson=geojson,
            metadata=metadata
        )
    
    @staticmethod
    def save_custom_path(path: List[str], distance: float, duration: float = 0.0,
                        vehicle_count: int = None, max_capacity: int = None,
                        min_vehicles_needed: int = None, vehicle_paths: Any = None,
                        geojson: Any = None, metadata: Any = None) -> Dict[str, Any]:
        """Save VRP custom path to permanent storage"""
        return VrpSessionService.save_custom_path(
            path=path, 
            distance=distance, 
            duration=duration,
            vehicle_count=vehicle_count,
            max_capacity=max_capacity,
            min_vehicles_needed=min_vehicles_needed,
            vehicle_paths=vehicle_paths,
            geojson=geojson,
            metadata=metadata
        )
    
    @staticmethod
    def get_session_paths() -> Dict[str, Any]:
        """Get all paths in VRP session"""
        return VrpSessionService.get_session_paths()
    
    @staticmethod
    def clear_session() -> bool:
        """Clear VRP session data"""
        return VrpSessionService.clear_session()
    
    @staticmethod
    def clear_auto_path() -> bool:
        """Clear VRP automatic path"""
        return VrpSessionService.clear_auto_path()
    
    @staticmethod
    def clear_custom_path() -> bool:
        """Clear VRP custom path"""
        return VrpSessionService.clear_custom_path() 
# MTO service class

from typing import Dict, List, Any
from .models import MtoParams, RouteResult
from .services import MtoSolver, MtoPathService, MtoSessionService

class MtoService:
    """MTO (Multi-modal Transport Optimization) service class for handling business logic."""
    
    def __init__(self):
        self._core_service = MtoSolver()
        self._path_service = MtoPathService()
        self._session_service = MtoSessionService()
    
    def solve(self, params: MtoParams, group_id: str = None) -> RouteResult:
        """Solve MTO problem and return result."""
        return self._core_service.solve(params, group_id)
    
    @staticmethod
    def save_auto_path(path: List[str], distance: float, duration: float = 0.0,
                      transport_modes: List[str] = None, vehicle_count: int = None, max_capacity: int = None,
                      min_vehicles_needed: int = None, vehicle_paths: Any = None,
                      geojson: Any = None, metadata: Any = None) -> Dict[str, Any]:
        """Save MTO automatic path to permanent storage"""
        return MtoSessionService.save_auto_path(
            path=path, 
            distance=distance, 
            duration=duration,
            transport_modes=transport_modes,
            vehicle_count=vehicle_count,
            max_capacity=max_capacity,
            min_vehicles_needed=min_vehicles_needed,
            vehicle_paths=vehicle_paths,
            geojson=geojson,
            metadata=metadata
        )
    
    @staticmethod
    def save_custom_path(path: List[str], distance: float, duration: float = 0.0,
                        transport_modes: List[str] = None, vehicle_count: int = None, max_capacity: int = None,
                        min_vehicles_needed: int = None, vehicle_paths: Any = None,
                        geojson: Any = None, metadata: Any = None) -> Dict[str, Any]:
        """Save MTO custom path to permanent storage"""
        return MtoSessionService.save_custom_path(
            path=path, 
            distance=distance, 
            duration=duration,
            transport_modes=transport_modes,
            vehicle_count=vehicle_count,
            max_capacity=max_capacity,
            min_vehicles_needed=min_vehicles_needed,
            vehicle_paths=vehicle_paths,
            geojson=geojson,
            metadata=metadata
        )
    
    @staticmethod
    def get_session_paths() -> Dict[str, Any]:
        """Get all paths in MTO session"""
        return MtoSessionService.get_session_paths()
    
    @staticmethod
    def clear_session() -> bool:
        """Clear MTO session data"""
        return MtoSessionService.clear_session()
    
    @staticmethod
    def clear_auto_path() -> bool:
        """Clear MTO automatic path"""
        return MtoSessionService.clear_auto_path()
    
    @staticmethod
    def clear_custom_path() -> bool:
        """Clear MTO custom path"""
        return MtoSessionService.clear_custom_path() 
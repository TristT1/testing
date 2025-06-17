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
    def save_auto_path(path: List[str], distance: float) -> Dict[str, Any]:
        """Save VRP automatic path to session"""
        return VrpSessionService.save_auto_path(path, distance)
    
    @staticmethod
    def save_custom_path(path: List[str], distance: float, vehicle_paths: Any = None) -> Dict[str, Any]:
        """Save VRP custom path to session"""
        return VrpSessionService.save_custom_path(path, distance, vehicle_paths)
    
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
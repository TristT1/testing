"""
VRP Session Management Service
Handles session-based path storage and retrieval.
"""

from typing import List, Dict, Any
from storage.session_storage import VrpSessionStorage

class VrpSessionService:
    """Handles VRP session management"""
    
    @staticmethod
    def save_auto_path(path: List[str], distance: float) -> Dict[str, Any]:
        """
        Save VRP automatic path to session
        
        Args:
            path: Sequence of node IDs
            distance: Path distance
            
        Returns:
            Saved path data
        """
        path_data = {
            "path": path,
            "distance": distance
        }
        VrpSessionStorage.save_auto_path(path_data)
        return path_data
    
    @staticmethod
    def save_custom_path(path: List[str], distance: float, vehicle_paths: Any = None) -> Dict[str, Any]:
        """
        Save VRP custom path to session
        
        Args:
            path: Sequence of node IDs
            distance: Path distance
            vehicle_paths: Optional vehicle path data
            
        Returns:
            Saved path data
        """
        path_data = {
            "path": path,
            "distance": distance
        }
        if vehicle_paths:
            path_data["vehiclePaths"] = vehicle_paths
            
        VrpSessionStorage.save_custom_path(path_data)
        return path_data
    
    @staticmethod
    def get_session_paths() -> Dict[str, Any]:
        """
        Get all paths in VRP session
        
        Returns:
            Dictionary containing automatic and custom paths
        """
        return {
            "auto": VrpSessionStorage.get_auto_path(),
            "custom": VrpSessionStorage.get_custom_path()
        }
    
    @staticmethod
    def clear_session() -> bool:
        """Clear VRP session data"""
        VrpSessionStorage.clear_session()
        return True
    
    @staticmethod
    def clear_auto_path() -> bool:
        """Clear VRP automatic path"""
        VrpSessionStorage.clear_auto_path()
        return True
    
    @staticmethod
    def clear_custom_path() -> bool:
        """Clear VRP custom path"""
        VrpSessionStorage.clear_custom_path()
        return True 
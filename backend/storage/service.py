"""
Path Service Module
Provides services for saving, retrieving, and comparing path data.
This module handles both persistent storage and session-based path management.
"""

import uuid
from typing import List, Dict, Optional, Any, Union
from datetime import datetime
from .models import PathRecord
from .file_storage import FilePathStorage
from .session_storage import TspSessionStorage, VrpSessionStorage

class PathService:
    """
    Path Service
    Handles path saving, retrieval, and comparison operations.
    Provides both persistent storage and session-based management.
    """
    
    @staticmethod
    def save_user_path(group_id: str, module: str, path: List[str], 
                      distance: float, duration: Optional[float] = None,
                      metadata: Optional[Dict[str, Any]] = None) -> str:
        """
        Save user-defined path
        
        Args:
            group_id: Group identifier
            module: Module type ("tsp", "vrp", etc.)
            path: Sequence of node IDs
            distance: Path distance
            duration: Path duration (optional)
            metadata: Additional information (optional)
            
        Returns:
            Path record ID
        """
        record = PathRecord(
            id=f"path_{uuid.uuid4()}",
            group_id=group_id,
            module=module,
            path_type="user",
            path=path,
            distance=distance,
            duration=duration,
            metadata=metadata or {}
        )
        return FilePathStorage.save_path(record)
    
    @staticmethod
    def save_system_path(group_id: str, module: str, path: List[str],
                        distance: float, duration: Optional[float] = None,
                        metadata: Optional[Dict[str, Any]] = None) -> str:
        """
        Save system-calculated path
        
        Args:
            group_id: Group identifier
            module: Module type ("tsp", "vrp", etc.)
            path: Sequence of node IDs
            distance: Path distance
            duration: Path duration (optional)
            metadata: Additional information (optional)
            
        Returns:
            Path record ID
        """
        record = PathRecord(
            id=f"path_{uuid.uuid4()}",
            group_id=group_id,
            module=module,
            path_type="system",
            path=path,
            distance=distance,
            duration=duration,
            metadata=metadata or {}
        )
        return FilePathStorage.save_path(record)
    
    @staticmethod
    def get_path(path_id: str) -> Optional[PathRecord]:
        """
        Get path record by ID
        
        Args:
            path_id: Path record ID
            
        Returns:
            Path record or None if not found
        """
        return FilePathStorage.get_path(path_id)
    
    @staticmethod
    def get_paths_by_group(group_id: str, module: str = "tsp") -> Dict[str, List[PathRecord]]:
        """
        Get all paths for a group, grouped by type
        
        Args:
            group_id: Group identifier
            module: Module type ("tsp", "vrp", etc.)
            
        Returns:
            Dictionary of path records grouped by path_type
        """
        records = FilePathStorage.get_paths_by_group(group_id, module)
        
        # Group by path_type
        result = {"user": [], "system": []}
        for record in records:
            if record.path_type in result:
                result[record.path_type].append(record)
            
        # Sort by time
        for path_type in result:
            result[path_type].sort(key=lambda x: x.created_at, reverse=True)
            
        return result
    
    @staticmethod
    def delete_path(path_id: str) -> bool:
        """
        Delete path record
        
        Args:
            path_id: Path record ID
            
        Returns:
            True if successfully deleted
        """
        return FilePathStorage.delete_path(path_id)
    
    @staticmethod
    def delete_group(group_id: str, module: str = "tsp") -> int:
        """
        Delete all records for a group
        
        Args:
            group_id: Group identifier
            module: Module type ("tsp", "vrp", etc.)
            
        Returns:
            Number of records deleted
        """
        return FilePathStorage.delete_group(group_id, module)
    
    @staticmethod
    def compare_paths(user_path: Union[str, PathRecord], system_path: Union[str, PathRecord]) -> Dict[str, Any]:
        """
        Compare user path with system path
        
        Args:
            user_path: User path ID or PathRecord object
            system_path: System path ID or PathRecord object
            
        Returns:
            Dictionary containing comparison results
        """
        # If IDs are provided, get records
        if isinstance(user_path, str):
            user_path = FilePathStorage.get_path(user_path)
        if isinstance(system_path, str):
            system_path = FilePathStorage.get_path(system_path)
            
        if not user_path or not system_path:
            raise ValueError("Both user and system paths must be provided")
            
        # Calculate difference percentage
        diff_percent = abs(user_path.distance - system_path.distance) / system_path.distance * 100
        
        # Calculate path overlap rate (simplified implementation)
        common_nodes = set(user_path.path).intersection(set(system_path.path))
        overlap_rate = len(common_nodes) / max(len(user_path.path), len(system_path.path))
        
        # Calculate score (0-100), higher score for paths closer to system path
        score = max(0, 100 - diff_percent)
        
        return {
            "user_path_id": user_path.id,
            "system_path_id": system_path.id,
            "user_distance": user_path.distance,
            "system_distance": system_path.distance,
            "difference_percent": round(diff_percent, 2),
            "overlap_rate": round(overlap_rate, 2),
            "score": round(score)
        }

    # Session storage related methods
    @staticmethod
    def save_tsp_auto_path(path: List[str], distance: float) -> Dict[str, Any]:
        """
        Save TSP automatic path to session
        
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
        TspSessionStorage.save_auto_path(path_data)
        return path_data
    
    @staticmethod
    def save_tsp_custom_path(path: List[str], distance: float) -> Dict[str, Any]:
        """
        Save TSP custom path to session
        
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
        TspSessionStorage.save_custom_path(path_data)
        return path_data
    
    @staticmethod
    def get_tsp_session_paths() -> Dict[str, Any]:
        """
        Get all paths in TSP session
        
        Returns:
            Dictionary containing automatic and custom paths
        """
        return {
            "auto": TspSessionStorage.get_auto_path(),
            "custom": TspSessionStorage.get_custom_path()
        }
    
    @staticmethod
    def clear_tsp_session():
        """Clear TSP session data"""
        TspSessionStorage.clear_session()
    
    @staticmethod
    def clear_tsp_auto_path():
        """Clear TSP automatic path"""
        TspSessionStorage.clear_auto_path()
    
    @staticmethod
    def clear_tsp_custom_path():
        """Clear TSP custom path"""
        TspSessionStorage.clear_custom_path()
    
    @staticmethod
    def save_vrp_auto_path(path: List[str], distance: float) -> Dict[str, Any]:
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
    def save_vrp_custom_path(path: List[str], distance: float, vehicle_paths: Any = None) -> Dict[str, Any]:
        """
        Save VRP custom path to session
        
        Args:
            path: Sequence of node IDs
            distance: Path distance
            vehicle_paths: Vehicle path information (optional)
            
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
    def get_vrp_session_paths() -> Dict[str, Any]:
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
    def clear_vrp_session() -> bool:
        """
        Clear VRP session data
        
        Returns:
            True if successfully cleared
        """
        VrpSessionStorage.clear_session()
        return True
    
    @staticmethod
    def clear_vrp_auto_path() -> bool:
        """
        Clear VRP automatic path
        
        Returns:
            True if successfully cleared
        """
        VrpSessionStorage.clear_auto_path()
        return True
    
    @staticmethod
    def clear_vrp_custom_path() -> bool:
        """
        Clear VRP custom path
        
        Returns:
            True if successfully cleared
        """
        VrpSessionStorage.clear_custom_path()
        return True 
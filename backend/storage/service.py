"""
Route Management Service
Provides core functionality for managing and analyzing route solutions.
Supports persistent storage, route comparison, and performance analysis.
"""

import uuid
from typing import List, Dict, Optional, Any, Union
from datetime import datetime
from .models import PathRecord
from .file_storage import FilePathStorage

class PathService:
    """
    Route Solution Manager
    
    Provides comprehensive route management capabilities:
    - Storage of user-defined and system-generated routes
    - Route retrieval and organization
    - Performance comparison and analysis
    - Group-based route management
    """
    
    @staticmethod
    def save_user_path(group_id: str, module: str, path: List[str], 
                      distance: float, duration: Optional[float] = None,
                      metadata: Optional[Dict[str, Any]] = None) -> str:
        """
        Stores a user-defined route solution.
        
        Args:
            group_id: Group identifier for organizing related routes
            module: Route type ('tsp' or 'vrp')
            path: Sequence of location IDs defining the route
            distance: Total route distance in kilometers
            duration: Estimated travel time in hours (optional)
            metadata: Additional route information (optional)
            
        Returns:
            Unique identifier of the saved route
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
        Stores a system-generated optimal route solution.
        
        Args:
            group_id: Group identifier for organizing related routes
            module: Route type ('tsp' or 'vrp')
            path: Sequence of location IDs defining the route
            distance: Total route distance in kilometers
            duration: Estimated travel time in hours (optional)
            metadata: Additional route information (optional)
            
        Returns:
            Unique identifier of the saved route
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
        Retrieves a specific route solution.
        
        Args:
            path_id: Unique identifier of the route
            
        Returns:
            Route solution if found, None otherwise
        """
        return FilePathStorage.get_path(path_id)
    
    @staticmethod
    def get_paths_by_group(group_id: str, module: str = "tsp") -> Dict[str, List[PathRecord]]:
        """
        Retrieves all route solutions in a group, organized by type.
        
        Args:
            group_id: Group identifier
            module: Route type ('tsp' or 'vrp'), defaults to 'tsp'
            
        Returns:
            Dictionary containing:
            - 'user': List of user-defined routes
            - 'system': List of system-generated routes
            Each list is sorted by creation time (newest first)
        """
        records = FilePathStorage.get_paths_by_group(group_id, module)
        
        result = {"user": [], "system": []}
        for record in records:
            if record.path_type in result:
                result[record.path_type].append(record)
            
        for path_type in result:
            result[path_type].sort(key=lambda x: x.created_at, reverse=True)
            
        return result
    
    @staticmethod
    def delete_path(path_id: str) -> bool:
        """
        Deletes a specific route solution.
        
        Args:
            path_id: Unique identifier of the route to delete
            
        Returns:
            True if the route was successfully deleted
        """
        return FilePathStorage.delete_path(path_id)
    
    @staticmethod
    def delete_group(group_id: str, module: str = "tsp") -> int:
        """
        Deletes all route solutions in a group.
        
        Args:
            group_id: Group identifier
            module: Route type ('tsp' or 'vrp'), defaults to 'tsp'
            
        Returns:
            Number of routes deleted
        """
        return FilePathStorage.delete_group(group_id, module)
    
    @staticmethod
    def compare_paths(user_path: Union[str, PathRecord], system_path: Union[str, PathRecord]) -> Dict[str, Any]:
        """
        Analyzes the performance of a user-defined route against a system-generated optimal route.
        
        Args:
            user_path: User-defined route (ID or route object)
            system_path: System-generated route (ID or route object)
            
        Returns:
            Performance metrics including:
            - Route identifiers
            - Distance comparison
            - Percentage difference from optimal
            - Path overlap rate
            - Overall performance score (0-100)
        """
        if isinstance(user_path, str):
            user_path = FilePathStorage.get_path(user_path)
        if isinstance(system_path, str):
            system_path = FilePathStorage.get_path(system_path)
            
        if not user_path or not system_path:
            raise ValueError("Both user-defined and system-generated routes must be provided")
            
        diff_percent = abs(user_path.distance - system_path.distance) / system_path.distance * 100
        
        common_nodes = set(user_path.path).intersection(set(system_path.path))
        overlap_rate = len(common_nodes) / max(len(user_path.path), len(system_path.path))
        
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
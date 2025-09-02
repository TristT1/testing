from typing import Dict, List, Any
from .models import TspParams, RouteResult
from .algorithms import get_algorithm, create_geojson_path
from config import settings


from storage.tsp_file_storage import TspFileStorage
from storage.models import TspPermanentPathRecord

class TspService:
    """TSP problem service class, handles business logic"""
    
    def solve(self, params: TspParams, group_id: str = None) -> RouteResult:
        """
        Solve TSP problem and return result
        
        Args:
            params: TSP request parameters
            group_id: Group ID for saving path
            
        Returns:
            RouteResult: Contains path, distance, time and GeoJSON
            
        Raises:
            ValueError: When input data is invalid
        """
        # Parameter validation is handled by Pydantic model
        
        # Get specified algorithm or use default
        algorithm_name = params.algorithm or settings.TSP_DEFAULT_ALGORITHM
        algorithm = get_algorithm(algorithm_name)
        
        # Calculate path using algorithm
        path_ids, total_distance = algorithm.solve(
            params.locations, 
            params.start_id
        )
        
        # Calculate duration (using configured average speed)
        duration = total_distance / settings.TSP_AVERAGE_SPEED * 60  # Convert to minutes
        
        # Create GeoJSON
        geojson = create_geojson_path(params.locations, path_ids)
        
        # Add property information to GeoJSON
        geojson["properties"].update({
            "distance": round(total_distance, 2),
            "duration": round(duration, 2),
            "algorithm": algorithm_name
        })
        
        # Create result
        result = RouteResult(
            path=path_ids,
            distance=round(total_distance, 2),
            duration=round(duration, 2),
            geojson=geojson
        )
        
        # If group_id is provided, save to new permanent storage
        if group_id:
            # Save to new permanent storage architecture
            permanent_record = TspPermanentPathRecord(
                id=TspFileStorage.generate_path_id(),
                group_id=group_id,
                path_type="auto",  # Algorithm-generated automatic path
                path=path_ids,
                distance=round(total_distance, 2),
                duration=round(duration, 2),
                geojson=geojson,
                metadata={"algorithm": algorithm_name}
            )
            TspFileStorage.save_auto_permanent_path(permanent_record)
            
            # Note: Old PathService storage has been removed, now only uses new TspFileStorage
        
        return result 

    @staticmethod
    def save_auto_path(path: List[str], distance: float) -> Dict[str, Any]:
        """
        Save TSP automatic path to session - Using new storage architecture
        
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
        
        # Generate path ID (pure memory state, no session storage needed)
        import uuid
        path_id = f"path_{uuid.uuid4().hex[:16]}"
        

        
        return {**path_data, "id": path_id}
    
    @staticmethod
    def save_custom_path(path: List[str], distance: float, group_id: str = None, 
                        geojson: Dict = None, metadata: Dict = None) -> Dict[str, Any]:
        """
        Save TSP custom path to session and optionally to permanent storage
        
        Args:
            path: Sequence of node IDs
            distance: Path distance
            group_id: Optional group ID for permanent storage
            geojson: Optional GeoJSON data
            metadata: Optional metadata
            
        Returns:
            Saved path data
        """
        path_data = {
            "path": path,
            "distance": distance
        }
        
        # Generate path ID (pure memory state, no session storage needed)
        import uuid
        path_id = f"path_{uuid.uuid4().hex[:16]}"
        
        # If group_id is provided, also save to permanent storage
        if group_id:
            permanent_record = TspPermanentPathRecord(
                id=path_id,
                group_id=group_id,
                path_type="custom",  # User-defined path
                path=path,
                distance=distance,
                duration=distance / settings.TSP_AVERAGE_SPEED * 60,  # Estimated time
                geojson=geojson,
                metadata=metadata or {"source": "user_defined"}
            )
            TspFileStorage.save_custom_permanent_path(permanent_record)
        

        
        return {**path_data, "id": path_id}
    

    
    # ============= New permanent storage management methods =============
    
    @staticmethod
    def get_permanent_paths_by_group(group_id: str) -> Dict[str, Any]:
        """Get all permanent path data for specified group"""
        path_ids = TspFileStorage.get_group_paths(group_id)
        auto_paths = []
        custom_paths = []
        
        for path_id in path_ids:
            auto_path = TspFileStorage.get_auto_permanent_path(path_id)
            if auto_path:
                auto_paths.append(auto_path.dict())
            
            custom_path = TspFileStorage.get_custom_permanent_path(path_id)
            if custom_path:
                custom_paths.append(custom_path.dict())
        
        return {
            "group_id": group_id,
            "auto_paths": auto_paths,
            "custom_paths": custom_paths,
            "total_paths": len(auto_paths) + len(custom_paths)
        }
    
    @staticmethod
    def delete_group_paths(group_id: str) -> Dict[str, Any]:
        """Delete all paths for specified group"""
        deleted_count = TspFileStorage.delete_group(group_id)
        return {
            "group_id": group_id,
            "deleted_count": deleted_count,
            "success": deleted_count > 0
        }
    
    @staticmethod
    def get_storage_statistics() -> Dict[str, Any]:
        """Get storage system statistics"""
        return TspFileStorage.get_storage_stats() 
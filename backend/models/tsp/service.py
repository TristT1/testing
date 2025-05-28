from typing import Dict
from .models import TspParams, RouteResult
# Explicitly use the new modular algorithm structure
from .algorithms import get_algorithm, create_geojson_path
import sys
import os

# Import configuration
from config import settings

# Add project root directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
# We will create this service later
from storage.service import PathService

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
        
        # Estimate time (using configured average speed)
        avg_speed = settings.TSP_AVERAGE_SPEED  # km/h
        duration = total_distance / avg_speed * 60  # Convert to minutes
        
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
        
        # If group_id is provided, save system path
        if group_id:
            PathService.save_system_path(
                group_id=group_id,
                module="tsp",
                path=path_ids,
                distance=round(total_distance, 2),
                duration=round(duration, 2),
                metadata={"algorithm": algorithm_name}
            )
        
        return result 
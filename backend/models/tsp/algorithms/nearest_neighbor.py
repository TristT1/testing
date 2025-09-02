from typing import List, Tuple, Optional, Dict
import numpy as np
from .base import TspAlgorithm, calculate_distance
from ..models import Location

class NearestNeighborAlgorithm(TspAlgorithm):
    """
    Nearest Neighbor Algorithm Implementation
    Starting from the initial point, always choose the nearest unvisited point
    """
    
    def solve(self, locations: List[Location], start_id: Optional[str] = None) -> Tuple[List[str], float]:
        """
        Solve TSP using Nearest Neighbor algorithm
        
        Args:
            locations: List of locations
            start_id: Starting point ID (optional)
            
        Returns:
            path_ids: Sequence of path IDs
            total_distance: Total distance in kilometers
        """
        if len(locations) < 2:
            return [locations[0].id] if locations else [], 0
        
        # Create ID to location mapping    
        id_to_location = {loc.id: loc for loc in locations}
        
        # Determine starting point
        if start_id and start_id in id_to_location:
            start_location = id_to_location[start_id]
        else:
            start_location = locations[0]
            start_id = start_location.id
        
        # Execute Nearest Neighbor algorithm
        current_id = start_id
        path_ids = [current_id]
        unvisited_ids = set(id_to_location.keys()) - {current_id}
        total_distance = 0
        
        while unvisited_ids:
            current_location = id_to_location[current_id]
            
            # Find nearest unvisited point
            nearest_id = min(
                unvisited_ids,
                key=lambda loc_id: calculate_distance(
                    current_location.lat, current_location.lng,
                    id_to_location[loc_id].lat, id_to_location[loc_id].lng
                )
            )
            
            # Calculate distance and add to total
            next_location = id_to_location[nearest_id]
            distance = calculate_distance(
                current_location.lat, current_location.lng,
                next_location.lat, next_location.lng
            )
            total_distance += distance
            
            # Update current position and unvisited set
            current_id = nearest_id
            path_ids.append(current_id)
            unvisited_ids.remove(current_id)
        
        # If return to start is needed, add the following code
        if len(path_ids) > 1:
            # Calculate distance from last point back to start
            last_location = id_to_location[path_ids[-1]]
            first_location = id_to_location[path_ids[0]]
            return_distance = calculate_distance(
                last_location.lat, last_location.lng,
                first_location.lat, first_location.lng
            )
            total_distance += return_distance
            path_ids.append(path_ids[0])  # Return to start
        
        return path_ids, total_distance 
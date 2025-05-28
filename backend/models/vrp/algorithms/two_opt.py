from typing import List, Tuple, Optional, Dict
import numpy as np
from .base import TspAlgorithm, calculate_distance
from ..models import Location
from .nearest_neighbor import NearestNeighborAlgorithm

class TwoOptAlgorithm(TspAlgorithm):
    """
    2-opt Algorithm Implementation
    Optimizes path by swapping two edges in the path
    First uses Nearest Neighbor algorithm to build initial solution, then applies 2-opt optimization
    """
    
    def solve(self, locations: List[Location], start_id: Optional[str] = None) -> Tuple[List[str], float]:
        """
        Solve TSP using 2-opt algorithm
        
        Args:
            locations: List of locations
            start_id: Starting point ID (optional)
            
        Returns:
            path_ids: Sequence of path IDs
            total_distance: Total distance in kilometers
        """
        if len(locations) < 2:
            return [locations[0].id] if locations else [], 0
        
        # Get initial solution using Nearest Neighbor algorithm
        nn_algorithm = NearestNeighborAlgorithm()
        path_ids, total_distance = nn_algorithm.solve(locations, start_id)
        
        # If path is too short, no need for optimization
        if len(path_ids) <= 3:
            return path_ids, total_distance
        
        # Create ID to location mapping
        id_to_location = {loc.id: loc for loc in locations}
        
        # Remove last node (return to start) for optimization, add back later
        if path_ids[0] == path_ids[-1]:
            path_ids.pop()
        
        # Calculate total path distance
        def calculate_path_distance(path):
            distance = 0
            for i in range(len(path) - 1):
                loc1 = id_to_location[path[i]]
                loc2 = id_to_location[path[i + 1]]
                distance += calculate_distance(loc1.lat, loc1.lng, loc2.lat, loc2.lng)
            
            # Add distance from end back to start
            loc1 = id_to_location[path[-1]]
            loc2 = id_to_location[path[0]]
            distance += calculate_distance(loc1.lat, loc1.lng, loc2.lat, loc2.lng)
            
            return distance
            
        # 2-opt optimization
        # Continuously look for edge swaps that improve the path
        improved = True
        max_iterations = 100  # Limit number of iterations
        iteration = 0
        
        while improved and iteration < max_iterations:
            improved = False
            iteration += 1
            best_distance = calculate_path_distance(path_ids)
            
            # Try all possible 2-opt swaps
            for i in range(1, len(path_ids) - 1):
                for j in range(i + 1, len(path_ids)):
                    # Create new path: keep 0 to i-1 unchanged, reverse i to j, keep j+1 to end unchanged
                    new_path = path_ids[:i] + path_ids[i:j+1][::-1] + path_ids[j+1:]
                    new_distance = calculate_path_distance(new_path)
                    
                    # If better path found, update current path
                    if new_distance < best_distance:
                        path_ids = new_path
                        best_distance = new_distance
                        improved = True
                        break  # Adopt improvement immediately
                
                if improved:
                    break  # Adopt improvement immediately
        
        # Add back return to start
        path_ids.append(path_ids[0])
        
        # Calculate final path distance
        final_distance = 0
        for i in range(len(path_ids) - 1):
            loc1 = id_to_location[path_ids[i]]
            loc2 = id_to_location[path_ids[i + 1]]
            final_distance += calculate_distance(loc1.lat, loc1.lng, loc2.lat, loc2.lng)
        
        return path_ids, final_distance 
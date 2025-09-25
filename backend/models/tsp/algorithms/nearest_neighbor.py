from typing import List, Tuple, Optional, Dict
import numpy as np
from .base import TspAlgorithm, calculate_distance
from ..models import Location

class NearestNeighborAlgorithm(TspAlgorithm):
    """Nearest Neighbor algorithm - greedy approach starting from initial point"""
    
    def solve(self, locations: List[Location], start_id: Optional[str] = None) -> Tuple[List[str], float]:
        # Handle edge cases
        if len(locations) < 2:
            return [locations[0].id] if locations else [], 0
        
        # Performance consideration for large datasets
        if len(locations) > 50:
            print(f"Warning: Processing {len(locations)} points may take longer than expected")
        
        location_map = {loc.id: loc for loc in locations}  # ID to location mapping
        
        # Determine starting point
        if start_id and start_id in location_map:
            current_loc = location_map[start_id]
        else:
            # Use first location if no start point specified
            current_loc = locations[0]
            start_id = current_loc.id
        
        current_id = start_id
        path_ids = [current_id]
        remaining = set(location_map.keys()) - {current_id}
        total_dist = 0
        
        # Nearest neighbor algorithm main loop
        while remaining:
            curr_pos = location_map[current_id]
            
            nearest_id = min(
                remaining,
                key=lambda loc_id: calculate_distance(
                    curr_pos.lat, curr_pos.lng,
                    location_map[loc_id].lat, location_map[loc_id].lng
                )
            )
            
            next_loc = location_map[nearest_id]
            dist = calculate_distance(
                curr_pos.lat, curr_pos.lng,
                next_loc.lat, next_loc.lng
            )
            total_dist += dist
            
            current_id = nearest_id
            path_ids.append(current_id)
            remaining.remove(current_id)
        
        # Go back to start point
        if len(path_ids) > 1:
            last_loc = location_map[path_ids[-1]]
            first_loc = location_map[path_ids[0]]
            return_dist = calculate_distance(
                last_loc.lat, last_loc.lng,
                first_loc.lat, first_loc.lng
            )
            total_dist += return_dist
            path_ids.append(path_ids[0])
        
        return path_ids, total_dist 
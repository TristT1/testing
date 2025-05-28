from typing import List, Tuple, Dict, Optional, Set
import numpy as np
from .base import VrpAlgorithm, calculate_distance
from .nearest_neighbor import NearestNeighborAlgorithm
from ..models import Location

class ClusterFirstRouteSecondAlgorithm(VrpAlgorithm):
    """
    Cluster First Route Second Algorithm
    First divides all locations into vehicle_count clusters, then generates an optimal path for each cluster
    
    Each cluster starts from the starting point, can only contain unassigned locations, and can only appear in one path after assignment
    Goal is to minimize total path distance
    """
    
    def solve(self, locations: List[Location], start_id: Optional[str] = None, vehicle_count: int = 2) -> Tuple[List[List[str]], float]:
        """
        Solve VRP problem using Cluster First Route Second algorithm
        
        Args:
            locations: List of locations
            start_id: Starting point ID (optional)
            vehicle_count: Number of vehicles
            
        Returns:
            vehicle_paths: List of path ID sequences for each vehicle
            total_distance: Total distance in kilometers
        """
        if len(locations) < 2:
            return [[locations[0].id]] if locations else [], 0
        
        # Create ID to location mapping
        id_to_location = {loc.id: loc for loc in locations}
        
        # Determine starting point
        if start_id and start_id in id_to_location:
            start_location = id_to_location[start_id]
        else:
            start_location = locations[0]
            start_id = start_location.id
        
        # Ensure reasonable vehicle count
        vehicle_count = min(vehicle_count, len(locations) - 1) if len(locations) > 1 else 1
        
        # 1. Clustering phase: Assign remaining locations to different vehicles based on angle from start point
        # Exclude start point
        remaining_locations = [loc for loc in locations if loc.id != start_id]
        
        # Adjust vehicle count if number of locations is less than vehicle count
        if len(remaining_locations) < vehicle_count:
            vehicle_count = len(remaining_locations)
        
        # Calculate angle of each location relative to start point
        points_with_angle = []
        for loc in remaining_locations:
            # Calculate bearing angle relative to start point (polar coordinates with start as pole)
            angle = np.arctan2(
                loc.lat - start_location.lat,
                loc.lng - start_location.lng
            )
            # Convert to 0-360 degrees
            angle_deg = (np.degrees(angle) + 360) % 360
            points_with_angle.append((loc, angle_deg))
        
        # Sort by angle
        points_with_angle.sort(key=lambda x: x[1])
        
        # Evenly distribute points to vehicles
        clusters = [[] for _ in range(vehicle_count)]
        for i, (loc, _) in enumerate(points_with_angle):
            cluster_idx = i % vehicle_count
            clusters[cluster_idx].append(loc)
        
        # 2. Routing phase: Apply TSP algorithm to each cluster
        vehicle_paths = []
        total_distance = 0
        
        # Create TSP solver
        tsp_solver = NearestNeighborAlgorithm()
        
        for cluster in clusters:
            # Skip if cluster is empty
            if not cluster:
                continue
                
            # Add start point to each cluster
            cluster_with_start = [start_location] + cluster
            
            # Use TSP algorithm to find optimal path within cluster
            cluster_path_ids, cluster_distance = tsp_solver.solve(cluster_with_start, start_id)
            
            # Add to vehicle paths and total distance
            vehicle_paths.append(cluster_path_ids)
            total_distance += cluster_distance
        
        return vehicle_paths, total_distance
    
    def _improve_paths(self, vehicle_paths: List[List[str]], id_to_location: Dict[str, Location]) -> Tuple[List[List[str]], float]:
        """
        Optimize multi-vehicle path assignment
        Try moving points between different vehicle paths to improve total distance
        
        Args:
            vehicle_paths: Initial list of vehicle paths
            id_to_location: Mapping from location ID to Location object
            
        Returns:
            improved_paths: Improved list of vehicle paths
            total_distance: Total distance
        """
        improved = True
        max_iterations = 10
        iterations = 0
        
        current_paths = [path[:] for path in vehicle_paths]
        total_distance = self._calculate_total_distance(current_paths, id_to_location)
        
        while improved and iterations < max_iterations:
            improved = False
            iterations += 1
            
            # Try moving one point from each path to other paths
            for i, path_i in enumerate(current_paths):
                if len(path_i) <= 2:  # Skip if path is too short (only start point and one point)
                    continue
                    
                # Try moving each point in path_i (except start point)
                for j in range(1, len(path_i) - 1):  # Skip start and end points
                    point_id = path_i[j]
                    
                    # Try inserting point into other paths
                    for k, path_k in enumerate(current_paths):
                        if i == k:  # Skip same path
                            continue
                            
                        # Try inserting point at each possible position in path_k
                        for insert_pos in range(1, len(path_k)):
                            # Create new paths
                            new_path_i = path_i[:j] + path_i[j+1:]
                            new_path_k = path_k[:insert_pos] + [point_id] + path_k[insert_pos:]
                            
                            new_paths = []
                            for idx, path in enumerate(current_paths):
                                if idx == i:
                                    new_paths.append(new_path_i)
                                elif idx == k:
                                    new_paths.append(new_path_k)
                                else:
                                    new_paths.append(path)
                            
                            # Calculate new total distance
                            new_distance = self._calculate_total_distance(new_paths, id_to_location)
                            
                            # Adopt if new path is better
                            if new_distance < total_distance:
                                current_paths = new_paths
                                total_distance = new_distance
                                improved = True
                                break
                        
                        if improved:
                            break
                            
                    if improved:
                        break
        
        return current_paths, total_distance
    
    def _calculate_total_distance(self, vehicle_paths: List[List[str]], id_to_location: Dict[str, Location]) -> float:
        """
        Calculate total distance of multi-vehicle paths
        
        Args:
            vehicle_paths: List of vehicle paths
            id_to_location: Mapping from location ID to Location object
            
        Returns:
            Total distance
        """
        total_distance = 0
        
        for path in vehicle_paths:
            path_distance = 0
            for i in range(len(path) - 1):
                loc1 = id_to_location[path[i]]
                loc2 = id_to_location[path[i + 1]]
                path_distance += calculate_distance(loc1.lat, loc1.lng, loc2.lat, loc2.lng)
            total_distance += path_distance
            
        return total_distance 
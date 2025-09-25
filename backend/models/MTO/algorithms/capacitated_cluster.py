from typing import List, Tuple, Dict, Optional, Set
import numpy as np
from .base import MtoAlgorithm, calculate_distance
from .nearest_neighbor import NearestNeighborAlgorithm
from ..models import Location

class CapacitatedClusterAlgorithm(MtoAlgorithm):
    """Cluster locations by capacity then optimize routes"""
    
    def solve(self, locations: List[Location], start_id: Optional[str] = None, 
              vehicle_count: int = 2, max_capacity: int = 0, transport_modes: Optional[List[str]] = None) -> Tuple[List[List[str]], float]:
        """Solve CVRP using cluster-first route-second approach"""
        if len(locations) < 2:
            self.path_metadata = []
            self.min_vehicles_needed = 0
            return [[locations[0].id]] if locations else [], 0
        
        # Create ID to location mapping
        id_to_location = {loc.id: loc for loc in locations}
        
        # Determine starting point (depot)
        if start_id and start_id in id_to_location:
            start_location = id_to_location[start_id]
        else:
            start_location = locations[0]
            start_id = start_location.id
        
        # separate depot from customers
        customers = [loc for loc in locations if loc.id != start_id]
        
        # edge case: no customers to route
        if not customers:
            self.path_metadata = []
            self.min_vehicles_needed = 0
            return [[start_id]], 0
        
        # handle capacity settings
        if max_capacity <= 0:
            max_capacity = len(customers)  # unlimited basically
            unlimited_capacity = True
        else:
            unlimited_capacity = False
        
        # Calculate minimum number of vehicles needed based on capacity
        min_vehicles_needed = (len(customers) + max_capacity - 1) // max_capacity
        
        # Ensure min_vehicles_needed is at least 1
        min_vehicles_needed = max(min_vehicles_needed, 1)
        
        # Adjust vehicle count to be at least the minimum needed
        vehicle_count = max(vehicle_count, min_vehicles_needed)
        
        # 1. Clustering phase: Assign remaining locations to different vehicles
        # Calculate distances from depot to each customer
        depot_distances = {}
        for loc in customers:
            depot_distances[loc.id] = calculate_distance(
                start_location.lat, start_location.lng, loc.lat, loc.lng
            )
        
        # Sort customers by distance from depot (farthest first)
        sorted_customers = sorted(
            customers, 
            key=lambda x: depot_distances[x.id],
            reverse=True
        )
        
        # Initialize clusters (one for each vehicle)
        clusters = [[] for _ in range(vehicle_count)]
        cluster_capacities = [0] * vehicle_count
        
        # Assign customers to clusters
        for customer in sorted_customers:
            # Find cluster with lowest capacity that can accommodate customer
            best_cluster_idx = -1
            min_capacity = float('inf')
            
            for i in range(vehicle_count):
                # Check if adding customer to this cluster would exceed capacity
                if unlimited_capacity or cluster_capacities[i] + 1 <= max_capacity:
                    # Choose cluster with least current capacity
                    if cluster_capacities[i] < min_capacity:
                        min_capacity = cluster_capacities[i]
                        best_cluster_idx = i
            
            # If no suitable cluster found, create a new one
            if best_cluster_idx == -1:
                clusters.append([])
                cluster_capacities.append(0)
                vehicle_count += 1
                best_cluster_idx = vehicle_count - 1
            
            # Add customer to best cluster
            clusters[best_cluster_idx].append(customer)
            cluster_capacities[best_cluster_idx] += 1
        
        # 2. Routing phase: Apply TSP algorithm to each cluster
        vehicle_paths = []
        total_distance = 0
        
        # Create TSP solver
        tsp_solver = NearestNeighborAlgorithm()
        
        # Process each non-empty cluster
        for i, cluster in enumerate(clusters):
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
        
        # Prepare vehicle path metadata for frontend
        vehicle_paths_metadata = []
        for i, path in enumerate(vehicle_paths):
            # Calculate path distance
            path_distance = 0
            for j in range(len(path) - 1):
                from_id = path[j]
                to_id = path[j+1]
                from_loc = id_to_location.get(from_id)
                to_loc = id_to_location.get(to_id)
                if from_loc and to_loc:
                    path_distance += calculate_distance(
                        from_loc.lat, from_loc.lng, to_loc.lat, to_loc.lng
                    )
            
            # Add vehicle path metadata
            vehicle_paths_metadata.append({
                "vehicle_id": i + 1,
                "path": path,
                "distance": path_distance,
                "capacity": len(path) - 2,  # Exclude start and end depot
                "max_capacity": max_capacity
            })
        
        self.path_metadata = vehicle_paths_metadata
        self.min_vehicles_needed = min_vehicles_needed
        return vehicle_paths, total_distance 
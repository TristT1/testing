from typing import List, Tuple, Dict, Optional, Set
import numpy as np
from collections import defaultdict
from .base import VrpAlgorithm, calculate_distance
from ..models import Location

class SavingsAlgorithm(VrpAlgorithm):
    """
    Clarke-Wright Savings Algorithm
    
    This is a classic algorithm for solving vehicle routing problems, based on the "savings" principle:
    1. First create individual paths from depot to each customer
    2. Calculate savings from merging paths
    3. Merge paths based on savings values from highest to lowest
    
    Each path starts and ends at the depot, and each customer can only appear in one path
    """
    
    def solve(self, locations: List[Location], start_id: Optional[str] = None, vehicle_count: int = 2) -> Tuple[List[List[str]], float]:
        """
        Solve VRP problem using Clarke-Wright Savings algorithm
        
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
        
        # Exclude depot from other locations
        customers = [loc for loc in locations if loc.id != start_id]
        
        # Return directly if no customers
        if not customers:
            return [[start_id]], 0
        
        # Ensure reasonable vehicle count - cannot exceed number of customers
        vehicle_count = min(vehicle_count, len(customers))
        
        # 1. Calculate distance matrix (depot -> i, depot -> j, i -> j)
        depot = start_location
        distances = {}
        for i in locations:
            for j in locations:
                if i.id != j.id:
                    distances[(i.id, j.id)] = calculate_distance(
                        i.lat, i.lng, j.lat, j.lng
                    )
        
        # 2. Calculate savings matrix
        savings = {}
        for i in customers:
            for j in customers:
                if i.id != j.id:
                    # Savings = d(depot,i) + d(depot,j) - d(i,j)
                    savings[(i.id, j.id)] = (
                        distances[(depot.id, i.id)] + 
                        distances[(depot.id, j.id)] - 
                        distances[(i.id, j.id)]
                    )
        
        # 3. Sort savings values (highest to lowest)
        sorted_savings = sorted(
            savings.items(), 
            key=lambda item: item[1], 
            reverse=True
        )
        
        # 4. Initialize individual routes for each customer
        routes = []
        for customer in customers:
            routes.append([start_id, customer.id, start_id])
        
        # Track which route each point belongs to
        point_to_route = {}
        for i, route in enumerate(routes):
            point_to_route[route[1]] = i  # Middle point is customer
        
        # 5. Merge routes based on savings
        for (i, j), saving in sorted_savings:
            # Skip if i or j not in routes (may have been merged)
            if i not in point_to_route or j not in point_to_route:
                continue
            
            # Get route indices for i and j
            route_i = point_to_route[i]
            route_j = point_to_route[j]
            
            # Skip if i and j in same route
            if route_i == route_j:
                continue
            
            # Ensure i is near end of its route, j is near start of its route
            route_i_position = routes[route_i].index(i)
            route_j_position = routes[route_j].index(j)
            
            can_merge = False
            
            # i should be second to last in route_i (before end depot)
            if route_i_position == len(routes[route_i]) - 2:
                # j should be second in route_j (after start depot)
                if route_j_position == 1:
                    can_merge = True
            
            # If can merge
            if can_merge:
                # Create new route: [...route_i without depot] + [...route_j without first depot]
                new_route = routes[route_i][:-1] + routes[route_j][1:]
                
                # Remove old routes
                if route_i < route_j:
                    del routes[route_j]
                    del routes[route_i]
                else:
                    del routes[route_i]
                    del routes[route_j]
                
                # Add new route
                routes.append(new_route)
                
                # Update point to route mapping
                point_to_route = {}
                for r_idx, route in enumerate(routes):
                    for point in route[1:-1]:  # Skip start and end depots
                        point_to_route[point] = r_idx
                
                # Stop merging if route count equals vehicle count
                if len(routes) <= vehicle_count:
                    break
        
        # 6. Ensure route count doesn't exceed vehicle count
        while len(routes) > vehicle_count:
            # Find shortest route
            min_len = float('inf')
            min_route_idx = 0
            
            for i, route in enumerate(routes):
                route_len = len(route)
                if route_len < min_len:
                    min_len = route_len
                    min_route_idx = i
            
            # Remove shortest route
            shortest_route = routes.pop(min_route_idx)
            
            # Distribute points from this route to other routes
            for point in shortest_route[1:-1]:  # Skip depots
                min_increase = float('inf')
                best_route_idx = 0
                best_insert_pos = 0
                
                # Find route and position that minimizes distance increase
                for i, route in enumerate(routes):
                    for j in range(1, len(route)):
                        # Calculate distance increase from inserting point
                        prev_point = route[j-1]
                        next_point = route[j]
                        
                        orig_dist = distances.get((prev_point, next_point), 0)
                        new_dist = (
                            distances.get((prev_point, point), 0) + 
                            distances.get((point, next_point), 0)
                        )
                        increase = new_dist - orig_dist
                        
                        if increase < min_increase:
                            min_increase = increase
                            best_route_idx = i
                            best_insert_pos = j
                
                # Insert at best position
                routes[best_route_idx].insert(best_insert_pos, point)
        
        # 7. Calculate total distance
        total_distance = 0
        for route in routes:
            route_distance = 0
            for i in range(len(route) - 1):
                route_distance += distances.get((route[i], route[i+1]), 0)
            total_distance += route_distance
        
        return routes, total_distance 
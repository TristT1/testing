from typing import List, Tuple, Dict, Optional, Set
import numpy as np
from collections import defaultdict
from .base import VrpAlgorithm, calculate_distance
from ..models import Location

class CapacitatedSavingsAlgorithm(VrpAlgorithm):
    """
    Capacitated Clarke-Wright Savings Algorithm
    
    Extension of the classic savings algorithm to include vehicle capacity constraints:
    1. Each location has a unit demand (1 unit of capacity)
    2. Each vehicle has a maximum capacity (maximum number of points it can visit)
    3. The algorithm dynamically determines the minimum number of vehicles needed based on capacity
    
    Key steps:
    1. Create individual routes for each customer
    2. Calculate savings from merging routes
    3. Merge routes based on savings values, respecting capacity constraints
    4. Determine minimum number of vehicles needed to serve all customers
    """
    
    def solve(self, locations: List[Location], start_id: Optional[str] = None, 
              vehicle_count: int = 2, max_capacity: int = 0) -> Tuple[List[List[str]], float]:
        """
        Solve CVRP problem using Capacitated Clarke-Wright Savings algorithm
        
        Args:
            locations: List of locations
            start_id: Starting point/depot ID (optional)
            vehicle_count: Initial number of vehicles (will be adjusted based on capacity)
            max_capacity: Maximum number of points each vehicle can visit (excluding depot)
                          If 0 or not specified, will default to unlimited capacity
            
        Returns:
            vehicle_paths: List of path ID sequences for each vehicle
            total_distance: Total distance in kilometers
        """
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
        
        # Exclude depot from other locations (customers)
        customers = [loc for loc in locations if loc.id != start_id]
        
        # Return directly if no customers
        if not customers:
            self.path_metadata = []
            self.min_vehicles_needed = 0
            return [[start_id]], 0
        
        # Set default max capacity if not specified
        if max_capacity <= 0:
            # Default capacity is all customers (unlimited capacity)
            max_capacity = len(customers)
            # Flag to indicate unlimited capacity mode
            unlimited_capacity = True
        else:
            unlimited_capacity = False
            # Ensure max_capacity is valid - cannot exceed customer count
            max_capacity = min(max_capacity, len(customers))
            print(f"Using max capacity: {max_capacity} for {len(customers)} customers")
        
        # Calculate minimum number of vehicles needed based on capacity
        min_vehicles_needed = (len(customers) + max_capacity - 1) // max_capacity
        
        # Ensure min_vehicles_needed is at least 2 (VRP requirement)
        min_vehicles_needed = max(min_vehicles_needed, 2)
        
        # Log key parameters for debugging
        print(f"Capacitated algorithm parameters: customers={len(customers)}, max_capacity={max_capacity}, min_vehicles_needed={min_vehicles_needed}")
        
        # Adjust vehicle count to be at least the minimum needed
        vehicle_count = max(vehicle_count, min_vehicles_needed)
        
        # Calculate distance matrix (depot -> i, depot -> j, i -> j)
        depot = start_location
        distances = {}
        for i in locations:
            for j in locations:
                if i.id != j.id:
                    distances[(i.id, j.id)] = calculate_distance(
                        i.lat, i.lng, j.lat, j.lng
                    )
        
        # Calculate savings matrix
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
        
        # Sort savings values (highest to lowest)
        sorted_savings = sorted(
            savings.items(), 
            key=lambda item: item[1], 
            reverse=True
        )
        
        # Initialize individual routes for each customer
        routes = []
        for customer in customers:
            routes.append([start_id, customer.id, start_id])
        
        # Track which route each point belongs to
        point_to_route = {}
        for i, route in enumerate(routes):
            point_to_route[route[1]] = i  # Middle point is customer
            
        # Track route capacities (number of customers in each route)
        route_capacities = [1] * len(routes)  # Each route starts with 1 customer
        
        # Merge routes based on savings, respecting capacity constraints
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
                    # Check capacity constraint - sum of customers should not exceed max capacity
                    # Skip capacity check if in unlimited capacity mode
                    total_capacity = route_capacities[route_i] + route_capacities[route_j]
                    if unlimited_capacity or total_capacity <= max_capacity:
                        can_merge = True
            
            # If can merge
            if can_merge:
                # Create new route: [...route_i without depot] + [...route_j without first depot]
                new_route = routes[route_i][:-1] + routes[route_j][1:]
                
                # Update capacity for new route
                new_capacity = route_capacities[route_i] + route_capacities[route_j]
                
                # Remove old routes and capacities
                if route_i < route_j:
                    del routes[route_j]
                    del routes[route_i]
                    del route_capacities[route_j]
                    del route_capacities[route_i]
                else:
                    del routes[route_i]
                    del routes[route_j]
                    del route_capacities[route_i]
                    del route_capacities[route_j]
                
                # Add new route and capacity
                routes.append(new_route)
                route_capacities.append(new_capacity)
                
                # Update point to route mapping
                point_to_route = {}
                for r_idx, route in enumerate(routes):
                    for point in route[1:-1]:  # Skip start and end depots
                        point_to_route[point] = r_idx
                
                # Stop merging if route count equals minimum vehicles needed
                if len(routes) <= min_vehicles_needed:
                    break
        
        # Sort routes by capacity (descending) for better visualization
        routes_with_capacity = [(routes[i], route_capacities[i]) for i in range(len(routes))]
        routes_with_capacity.sort(key=lambda x: x[1], reverse=True)
        routes = [r[0] for r in routes_with_capacity]
        
        # Calculate total distance
        total_distance = 0
        for route in routes:
            route_distance = 0
            for i in range(len(route) - 1):
                route_distance += distances.get((route[i], route[i+1]), 0)
            total_distance += route_distance
            
        # Prepare vehicle path metadata for frontend
        vehicle_paths = []
        for i, route in enumerate(routes):
            # Calculate route distance
            route_distance = 0
            for j in range(len(route) - 1):
                route_distance += distances.get((route[j], route[j+1]), 0)
                
            # Add vehicle path metadata
            vehicle_paths.append({
                "vehicle_id": i + 1,
                "path": route,
                "distance": route_distance,
                "capacity": len(route) - 2,  # Exclude start and end depot
                "max_capacity": max_capacity
            })
            
        self.path_metadata = vehicle_paths
        self.min_vehicles_needed = min_vehicles_needed
        return routes, total_distance 
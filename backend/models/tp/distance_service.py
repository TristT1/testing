# Distance service for transportation problem

from typing import List, Tuple, Dict, Any, Optional
import logging
from dataclasses import dataclass

logger = logging.getLogger(__name__)

@dataclass
class Location:
    """Location point data class"""
    latitude: float
    longitude: float
    name: Optional[str] = None
    
    def to_tuple(self) -> Tuple[float, float]:
        return (self.latitude, self.longitude)

class DistanceService:
    """Distance calculation service"""
    
    def __init__(self):
        logger.info("Initialized distance service")
        
    def calculate_distance_matrix(self, locations: List[Location]) -> List[List[float]]:
        """Calculate distance matrix between locations"""
        n = len(locations)
        distance_matrix = [[0.0] * n for _ in range(n)]
        
        for i in range(n):
            for j in range(n):
                if i == j:
                    distance_matrix[i][j] = 0.0
                else:
                    distance = self._calculate_distance(locations[i], locations[j])
                    distance_matrix[i][j] = distance
                    
        logger.info(f"Calculated {n}x{n} distance matrix")
        return distance_matrix
    
    def calculate_route_paths(self, locations: List[Location], allocations: List[List[float]], actual_supply_count: int = None, actual_demand_count: int = None) -> List[dict]:
        """Calculate route information for allocations
        
        Args:
            locations: List of real location points (supply + demand)
            allocations: Allocation matrix (may include virtual supplies/demands)
            actual_supply_count: Number of real supply locations
            actual_demand_count: Number of real demand locations
        """
        routes = []
        
        try:
            supply_count = len(allocations)
            demand_count = len(allocations[0]) if supply_count > 0 else 0
            
            # If not provided, assume all locations are real
            if actual_supply_count is None:
                # Try to infer from locations array structure
                # Locations are ordered as: [supply1, supply2, ..., demand1, demand2, ...]
                actual_supply_count = len(locations) // 2 if len(locations) % 2 == 0 else (len(locations) + 1) // 2
            if actual_demand_count is None:
                actual_demand_count = len(locations) - actual_supply_count
            
            # Calculate routes for each supply-demand pair with transport quantity
            for i in range(supply_count):
                for j in range(demand_count):
                    quantity = allocations[i][j]
                    if quantity > 0:  # Only calculate routes with transport quantity
                        try:
                            # Check if this is a virtual supply or demand
                            is_virtual_supply = i >= actual_supply_count
                            is_virtual_demand = j >= actual_demand_count
                            
                            if is_virtual_supply or is_virtual_demand:
                                # Handle virtual supply/demand routes
                                if is_virtual_supply and not is_virtual_demand:
                                    # Virtual supply to real demand
                                    demand_idx = actual_supply_count + j
                                    if demand_idx < len(locations):
                                        demand_location = locations[demand_idx]
                                        to_location_name = demand_location.name or f"Demand {j+1}"
                                    else:
                                        to_location_name = f"Demand {j+1}"
                                    
                                    route_info = {
                                        'from_location': f"Virtual Supply {i - actual_supply_count + 1}",
                                        'to_location': to_location_name,
                                        'supply_index': i,
                                        'demand_index': j,
                                        'quantity': quantity,
                                        'distance': 0.0,  # Virtual supplies have no transport distance
                                        'path_coordinates': []  # No path for virtual routes
                                    }
                                elif not is_virtual_supply and is_virtual_demand:
                                    # Real supply to virtual demand  
                                    if i < len(locations):
                                        supply_location = locations[i]
                                        from_location_name = supply_location.name or f"Supply {i+1}"
                                    else:
                                        from_location_name = f"Supply {i+1}"
                                    
                                    route_info = {
                                        'from_location': from_location_name,
                                        'to_location': f"Virtual Demand {j - actual_demand_count + 1}",
                                        'supply_index': i,
                                        'demand_index': j,
                                        'quantity': quantity,
                                        'distance': 0.0,  # Virtual demands have no transport distance
                                        'path_coordinates': []  # No path for virtual routes
                                    }
                                else:
                                    # Virtual supply to virtual demand (should not happen in balanced problems)
                                    route_info = {
                                        'from_location': f"Virtual Supply {i - actual_supply_count + 1}",
                                        'to_location': f"Virtual Demand {j - actual_demand_count + 1}",
                                        'supply_index': i,
                                        'demand_index': j,
                                        'quantity': quantity,
                                        'distance': 0.0,
                                        'path_coordinates': []
                                    }
                            else:
                                # Real supply to real demand - with boundary checks
                                if i < len(locations):
                                    supply_location = locations[i]
                                    supply_name = supply_location.name or f"Supply {i+1}"
                                else:
                                    raise Exception(f"Supply index {i} out of range, locations length: {len(locations)}")
                                
                                demand_idx = actual_supply_count + j
                                if demand_idx < len(locations):
                                    demand_location = locations[demand_idx]
                                    demand_name = demand_location.name or f"Demand {j+1}"
                                else:
                                    raise Exception(f"Demand index {demand_idx} out of range, locations length: {len(locations)}")
                                
                                # Calculate distance
                                distance = self._calculate_distance(supply_location, demand_location)
                                
                                # Create path coordinates
                                path_coords = [
                                    [supply_location.latitude, supply_location.longitude],
                                    [demand_location.latitude, demand_location.longitude]
                                ]
                                
                                route_info = {
                                    'from_location': supply_name,
                                    'to_location': demand_name,
                                    'supply_index': i,
                                    'demand_index': j,
                                    'quantity': quantity,
                                    'distance': distance,
                                    'path_coordinates': path_coords
                                }
                            
                            routes.append(route_info)
                            logger.info(f"Calculated route: {route_info['from_location']} → {route_info['to_location']}, quantity: {quantity}, distance: {route_info['distance']:.1f}m")
                            
                        except Exception as e:
                            logger.warning(f"Route calculation failed {i}->{j}: {e}")
                            
        except Exception as e:
            logger.error(f"Error in route calculation process: {e}")
            
        logger.info(f"Total calculated {len(routes)} transportation routes")
        return routes
    
    def get_shortest_path(self, start: Location, end: Location) -> List[Tuple[float, float]]:
        """Get path between two points"""
        try:
            # Return straight line path
            path_coords = [
                (start.latitude, start.longitude),
                (end.latitude, end.longitude)
            ]
            
            return path_coords
            
        except Exception as e:
            logger.error(f"Failed to calculate path: {e}")
            return []
    
    def _calculate_distance(self, loc1: Location, loc2: Location) -> float:
        """Calculate Manhattan distance between two points"""
        # Convert to approximate meters using degree differences
        lat_diff = abs(loc2.latitude - loc1.latitude)
        lng_diff = abs(loc2.longitude - loc1.longitude)
        
        # Approximate conversion: 1 degree ≈ 111,000 meters
        lat_meters = lat_diff * 111000
        lng_meters = lng_diff * 111000
        
        # Manhattan distance
        distance = lat_meters + lng_meters
        
        return distance

def create_distance_service() -> DistanceService:
    return DistanceService()

def calculate_distance_matrix(locations: List[Location]) -> List[List[float]]:
    service = DistanceService()
    return service.calculate_distance_matrix(locations)


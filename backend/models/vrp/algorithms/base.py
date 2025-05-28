from abc import ABC, abstractmethod
from typing import List, Tuple, Dict, Optional, Union
import numpy as np
from ..models import Location

class TspAlgorithm(ABC):
    """
    TSP Algorithm Base Class
    All TSP solving algorithms should inherit from this class
    """
    @abstractmethod
    def solve(self, locations: List[Location], start_id: Optional[str] = None) -> Tuple[List[str], float]:
        """
        Solve TSP problem
        
        Args:
            locations: List of locations
            start_id: Starting point ID (optional)
            
        Returns:
            path_ids: Sequence of path IDs
            total_distance: Total distance in kilometers
        """
        pass

class VrpAlgorithm(ABC):
    """
    VRP Algorithm Base Class
    All VRP solving algorithms (multi-vehicle routing problem) should inherit from this class
    """
    @abstractmethod
    def solve(self, locations: List[Location], start_id: Optional[str] = None, vehicle_count: int = 2) -> Tuple[List[List[str]], float]:
        """
        Solve VRP problem
        
        Args:
            locations: List of locations
            start_id: Starting point ID (optional)
            vehicle_count: Number of vehicles
            
        Returns:
            vehicle_paths: List of path ID sequences for each vehicle
            total_distance: Total distance in kilometers
        """
        pass

def calculate_distance(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """
    Calculate distance between two points (Haversine distance)
    
    Args:
        lat1, lng1: Latitude and longitude of first point
        lat2, lng2: Latitude and longitude of second point
        
    Returns:
        Distance in kilometers
    """
    # Convert to radians
    lat1_rad = np.radians(lat1)
    lng1_rad = np.radians(lng1)
    lat2_rad = np.radians(lat2)
    lng2_rad = np.radians(lng2)
    
    # Calculate differences
    dlat = lat2_rad - lat1_rad
    dlng = lng2_rad - lng1_rad
    
    # Haversine formula
    a = np.sin(dlat/2)**2 + np.cos(lat1_rad) * np.cos(lat2_rad) * np.sin(dlng/2)**2
    c = 2 * np.arcsin(np.sqrt(a))
    r = 6371  # Earth radius in kilometers
    
    return c * r

def create_geojson_path(locations: List[Location], path_ids: Union[List[str], List[List[str]]]) -> Dict:
    """
    Create GeoJSON format path from path IDs
    Supports both single path and multi-vehicle paths
    
    Args:
        locations: List of locations
        path_ids: Path ID sequence or list of path ID sequences
        
    Returns:
        GeoJSON object
    """
    # Create ID to location mapping
    id_to_location = {loc.id: loc for loc in locations}
    
    # Check if it's a multi-vehicle path
    is_multi_vehicle = isinstance(path_ids, list) and len(path_ids) > 0 and isinstance(path_ids[0], list)
    
    # Assign different colors for different vehicles
    vehicle_colors = [
        "#4285F4",  # Google Blue
        "#EA4335",  # Google Red
        "#FBBC05",  # Google Yellow
        "#34A853",  # Google Green
        "#8AB4F8",  # Light Blue
        "#F6AEA9",  # Light Red
        "#FDD663",  # Light Yellow
        "#81C995",  # Light Green
        "#5F6368",  # Grey
        "#DADCE0"   # Light Grey
    ]
    
    if is_multi_vehicle:
        # Multiple paths case, create FeatureCollection
        features = []
        total_distance = 0
        
        for i, vehicle_path in enumerate(path_ids):
            coordinates = []
            for loc_id in vehicle_path:
                loc = id_to_location.get(loc_id)
                if loc:
                    coordinates.append([loc.lng, loc.lat])  # GeoJSON format is [longitude, latitude]
            
            if coordinates:
                # Calculate distance for this vehicle path
                vehicle_distance = 0
                for j in range(len(vehicle_path) - 1):
                    loc1 = id_to_location.get(vehicle_path[j])
                    loc2 = id_to_location.get(vehicle_path[j+1])
                    if loc1 and loc2:
                        vehicle_distance += calculate_distance(loc1.lat, loc1.lng, loc2.lat, loc2.lng)
                
                total_distance += vehicle_distance
                
                # Create Feature for this vehicle path
                color_index = i % len(vehicle_colors)
                feature = {
                    "type": "Feature",
                    "geometry": {
                        "type": "LineString",
                        "coordinates": coordinates
                    },
                    "properties": {
                        "vehicle_id": i + 1,
                        "path_ids": vehicle_path,
                        "distance": round(vehicle_distance, 2),
                        "color": vehicle_colors[color_index],
                        "start_point": vehicle_path[0] if vehicle_path else None,
                        "end_point": vehicle_path[-1] if vehicle_path else None
                    }
                }
                features.append(feature)
        
        # Create FeatureCollection
        geojson = {
            "type": "FeatureCollection",
            "features": features,
            "properties": {
                "total_distance": round(total_distance, 2),
                "vehicle_count": len(features),
                "is_vrp": True
            }
        }
    else:
        # Single path case, create single Feature
        coordinates = []
        for loc_id in path_ids:
            loc = id_to_location.get(loc_id)
            if loc:
                coordinates.append([loc.lng, loc.lat])  # GeoJSON format is [longitude, latitude]
        
        # Calculate path distance
        total_distance = 0
        for i in range(len(path_ids) - 1):
            loc1 = id_to_location.get(path_ids[i])
            loc2 = id_to_location.get(path_ids[i+1])
            if loc1 and loc2:
                total_distance += calculate_distance(loc1.lat, loc1.lng, loc2.lat, loc2.lng)
        
        # Put single path in FeatureCollection to maintain consistent format
        geojson = {
            "type": "FeatureCollection",
            "features": [{
                "type": "Feature",
                "geometry": {
                    "type": "LineString",
                    "coordinates": coordinates
                },
                "properties": {
                    "vehicle_id": 1,
                    "path_ids": path_ids,
                    "distance": round(total_distance, 2),
                    "color": vehicle_colors[0],
                    "start_point": path_ids[0] if path_ids else None,
                    "end_point": path_ids[-1] if path_ids else None
                }
            }],
            "properties": {
                "total_distance": round(total_distance, 2),
                "vehicle_count": 1,
                "is_vrp": False
            }
        }
    
    return geojson 
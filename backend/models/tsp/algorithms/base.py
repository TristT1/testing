from abc import ABC, abstractmethod
from typing import List, Tuple, Dict, Optional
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

def create_geojson_path(locations: List[Location], path_ids: List[str]) -> Dict:
    """
    Create GeoJSON format path from path IDs
    
    Args:
        locations: List of locations
        path_ids: Sequence of path IDs
        
    Returns:
        GeoJSON object
    """
    # Create ID to location mapping
    id_to_location = {loc.id: loc for loc in locations}
    
    # Create coordinate sequence
    coordinates = []
    for loc_id in path_ids:
        loc = id_to_location.get(loc_id)
        if loc:
            coordinates.append([loc.lng, loc.lat])  # GeoJSON format is [longitude, latitude]
    
    # Create GeoJSON object
    geojson = {
        "type": "Feature",
        "geometry": {
            "type": "LineString",
            "coordinates": coordinates
        },
        "properties": {}
    }
    
    return geojson 
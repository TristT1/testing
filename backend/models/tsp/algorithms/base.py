from abc import ABC, abstractmethod
from typing import List, Tuple, Dict, Optional
import numpy as np
from ..models import Location

class TspAlgorithm(ABC):
    """Base class for TSP algorithms."""
    @abstractmethod
    def solve(self, locations: List[Location], start_id: Optional[str] = None) -> Tuple[List[str], float]:
        """Solve TSP and return path IDs and distance."""
        pass

def calculate_distance(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Calculate Manhattan distance between two points"""
    # Convert degree differences to approximate kilometers
    # 1 degree latitude ≈ 111 km
    # 1 degree longitude ≈ 111 km (at equator, varies by latitude but we simplify)
    lat_diff = abs(lat2 - lat1)
    lng_diff = abs(lng2 - lng1)
    
    # Convert to kilometers using degree-to-km conversion
    lat_km = lat_diff * 111.0
    lng_km = lng_diff * 111.0
    
    # Manhattan distance in kilometers
    manhattan_distance = lat_km + lng_km
    
    return manhattan_distance

def create_geojson_path(locations: List[Location], path_ids: List[str]) -> Dict:
    """
    Create GeoJSON format path from path IDs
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
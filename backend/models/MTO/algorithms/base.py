from abc import ABC, abstractmethod
from typing import List, Tuple, Dict, Optional, Union
import numpy as np
from ..models import Location

class TspAlgorithm(ABC):
    """Base class for TSP algorithms."""
    @abstractmethod
    def solve(self, locations: List[Location], start_id: Optional[str] = None) -> Tuple[List[str], float]:
        """Solve TSP and return path IDs and total distance."""
        pass

class MtoAlgorithm(ABC):
    """Base class for MTO algorithms"""
    @abstractmethod
    def solve(self, locations: List[Location], start_id: Optional[str] = None, vehicle_count: int = 2, transport_modes: Optional[List[str]] = None) -> Tuple[List[List[str]], float]:
        """Solve MTO and return vehicle paths + total distance"""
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

def create_geojson_path(locations: List[Location], path_ids: Union[List[str], List[List[str]]]) -> Dict:
    """Create GeoJSON from path IDs - handles single or multi-vehicle paths"""
    # Create ID to location mapping
    id_to_location = {loc.id: loc for loc in locations}
    
    # Check if it's a multi-vehicle path
    is_multi_vehicle = isinstance(path_ids, list) and len(path_ids) > 0 and isinstance(path_ids[0], list)
    
    # Note: Colors are now managed by frontend for better UI consistency and accessibility
    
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
                
                # Create Feature for this vehicle path (color will be assigned by frontend)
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
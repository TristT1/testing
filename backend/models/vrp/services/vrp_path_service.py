"""
VRP Path Processing Service
Handles path calculations and location data processing.
"""

from typing import List, Dict, Any
from ..models import VrpParams, Location
import logging

class VrpPathService:
    """Handles VRP path calculations and location data processing"""
    
    @staticmethod
    def calculate_path_distance(path: List[str], locations: List) -> float:
        """
        Calculate path distance
        
        Args:
            path: Sequence of path IDs
            locations: List of locations
            
        Returns:
            Path distance in kilometers
        """
        if not path or len(path) < 2:
            return 0
            
        # Create ID to location mapping
        id_to_location = {loc.id: loc for loc in locations}
        
        # Calculate path distance
        total_distance = 0
        for i in range(len(path) - 1):
            loc1 = id_to_location.get(path[i])
            loc2 = id_to_location.get(path[i+1])
            
            if loc1 and loc2:
                from ..algorithms.base import calculate_distance
                dist = calculate_distance(loc1.lat, loc1.lng, loc2.lat, loc2.lng)
                total_distance += dist
                
        return total_distance
    
    @staticmethod
    def get_locations_from_params(params: VrpParams) -> List[Location]:
        """
        Get location list from request parameters, supports both standard list and GeoJSON format
        
        Args:
            params: VRP request parameters
            
        Returns:
            Location list
        """
        logger = logging.getLogger(__name__)
        
        # If standard locations list provided, use directly
        if params.locations:
            logger.info(f"Using standard location list, {len(params.locations)} points")
            return params.locations
            
        # If providing GeoJSON format location data, convert to Location object list
        if params.locations_geojson:
            features = params.locations_geojson.get('features', [])
            logger.info(f"Using GeoJSON format location data, {len(features)} features")
            
            locations = []
            invalid_features = 0
            
            for i, feature in enumerate(features):
                properties = feature.get('properties', {})
                geometry = feature.get('geometry', {})
                
                # Check required properties
                if 'id' not in properties:
                    logger.warning(f"Feature {i+1} missing required id property, skipped")
                    invalid_features += 1
                    continue
                    
                if geometry.get('type') != 'Point':
                    logger.warning(f"Feature {i+1} geometry type is not Point, skipped")
                    invalid_features += 1
                    continue
                
                # Check coordinates
                coordinates = geometry.get('coordinates', None)
                if not coordinates or len(coordinates) != 2:
                    logger.warning(f"Feature {i+1} has invalid coordinates, should be [longitude, latitude] format, skipped")
                    invalid_features += 1
                    continue
                
                try:
                    # GeoJSON is [longitude, latitude] order
                    lng, lat = coordinates
                    
                    location = Location(
                        id=properties.get('id'),
                        lng=float(lng),
                        lat=float(lat),
                        name=properties.get('name', f"Point {i+1}")
                    )
                    locations.append(location)
                except Exception as e:
                    logger.error(f"Error processing feature {i+1}: {str(e)}")
                    invalid_features += 1
            
            if invalid_features > 0:
                logger.warning(f"{invalid_features} invalid features skipped in GeoJSON")
            
            if not locations:
                logger.error("No valid locations created from GeoJSON")
                raise ValueError("Could not create valid location list from GeoJSON")
                
            logger.info(f"Created {len(locations)} valid locations from GeoJSON")
            return locations
            
        # If neither format provided, return error (validator should prevent this)
        logger.error("No location data provided")
        raise ValueError("Must provide location data: locations or locations_geojson") 
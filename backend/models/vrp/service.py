from typing import Dict, List
from .models import VrpParams, RouteResult, Location
# Explicitly use new modular algorithm structure
from .algorithms import get_algorithm, is_vrp_algorithm, create_geojson_path
from .algorithms.base import calculate_distance
from .algorithms.info import ALGORITHM_INFO
import sys
import os

# Import configuration
from config import settings

# Add project root directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
# We will create this service later
from storage.service import PathService

class VrpService:
    """VRP problem service class, handles business logic"""
    
    def solve(self, params: VrpParams, group_id: str = None) -> RouteResult:
        """
        Solve VRP problem and return result
        
        Args:
            params: VRP request parameters
            group_id: Group ID for saving path
            
        Returns:
            RouteResult: Contains path, distance, time and GeoJSON
            
        Raises:
            ValueError: When input data is invalid
        """
        import logging
        logger = logging.getLogger(__name__)
        
        try:
            # Default to using GeoJSON format
            use_geojson = True
            
            # Parameter validation already done by Pydantic model
            logger.info(f"Starting VRP problem: algorithm={params.algorithm}, vehicle_count={params.vehicle_count}")
            
            # Check location data format being used
            if params.locations:
                logger.info(f"Using standard location data: {len(params.locations)} points")
            elif params.locations_geojson:
                features = params.locations_geojson.get('features', [])
                logger.info(f"Using GeoJSON location data: {len(features)} features")
            else:
                logger.error("No location data provided")
                raise ValueError("Must provide location data: locations or locations_geojson")
            
            # Process location data - supports GeoJSON format
            locations = self._get_locations_from_params(params)
            
            # Validate location count
            if len(locations) < 2:
                logger.error(f"Insufficient locations: only {len(locations)} points, minimum 2 required")
                raise ValueError(f"Insufficient locations: minimum 2 points required, current count is {len(locations)}")
            
            # Validate start ID (if provided)
            if params.start_id:
                start_loc = next((loc for loc in locations if loc.id == params.start_id), None)
                if not start_loc:
                    logger.error(f"Specified start ID ({params.start_id}) not in location list")
                    raise ValueError(f"Specified start ID ({params.start_id}) not in location list")
                logger.info(f"Using specified start point: ID={params.start_id}, coordinates=({start_loc.lat},{start_loc.lng})")
            else:
                logger.info("No start point specified, algorithm will choose")
            
            # Get specified algorithm or use default
            algorithm_name = params.algorithm or settings.VRP_DEFAULT_ALGORITHM
            algorithm = get_algorithm(algorithm_name)
            logger.info(f"Using algorithm: {algorithm_name}")
            
            # Check if it's a VRP algorithm
            is_vrp = is_vrp_algorithm(algorithm_name)
            logger.info(f"Is VRP algorithm: {is_vrp}, vehicle count: {params.vehicle_count}")
            
            # Get max capacity from parameters, default to 0 (unlimited)
            max_capacity = params.max_capacity if params.max_capacity is not None else 0
            
            # Print debug info about max capacity
            logger.info(f"Max capacity parameter: {max_capacity}, Algorithm: {algorithm_name}")
            
            # Calculate path using algorithm
            if is_vrp:
                # Check if algorithm supports capacity constraints
                supports_capacity = ALGORITHM_INFO.get(algorithm_name, {}).get('capacity_support', False)
                logger.info(f"Algorithm {algorithm_name} supports capacity constraints: {supports_capacity}")
                
                # Use VRP algorithm (multi-vehicle path)
                if supports_capacity:
                    # Call algorithm with capacity constraints
                    logger.info(f"Using capacity constraints with max_capacity={max_capacity}")
                    vehicle_paths, total_distance = algorithm.solve(
                        locations, 
                        params.start_id,
                        params.vehicle_count,
                        max_capacity
                    )
                    
                    # Access additional metadata from algorithm object
                    path_metadata = getattr(algorithm, 'path_metadata', [])
                    min_vehicles_needed = getattr(algorithm, 'min_vehicles_needed', params.vehicle_count)
                    
                    # Log the min_vehicles_needed value
                    logger.info(f"Algorithm calculated min_vehicles_needed: {min_vehicles_needed}")
                    
                    # Use dynamically calculated vehicle count
                    actual_vehicle_count = min_vehicles_needed
                else:
                    # Use standard VRP algorithm without capacity constraints
                    vehicle_paths, total_distance = algorithm.solve(
                        locations, 
                        params.start_id,
                        params.vehicle_count
                    )
                    
                    # Use provided vehicle count (no capacity constraints)
                    actual_vehicle_count = params.vehicle_count
                    
                    # For non-capacity algorithms, use number of vehicle paths as min_vehicles_needed
                    min_vehicles_needed = len(vehicle_paths)
                    logger.info(f"Using non-capacity algorithm, setting min_vehicles_needed to: {min_vehicles_needed}")
                    
                    # Create basic path metadata
                    path_metadata = []
                    for i, vp in enumerate(vehicle_paths):
                        path_distance = 0
                        for j in range(len(vp) - 1):
                            from_loc = next((loc for loc in locations if loc.id == vp[j]), None)
                            to_loc = next((loc for loc in locations if loc.id == vp[j+1]), None)
                            if from_loc and to_loc:
                                from .algorithms.base import calculate_distance
                                path_distance += calculate_distance(from_loc.lat, from_loc.lng, to_loc.lat, to_loc.lng)
                        
                        path_metadata.append({
                            "vehicle_id": i + 1,
                            "path": vp,
                            "distance": path_distance
                        })
                
                # Merge all vehicle paths into single path (for backward compatibility)
                # This is only for backward compatibility, new frontend should use vehicle_paths
                path_ids = []
                for vehicle_path in vehicle_paths:
                    # Skip duplicate start points (each path starts with start point)
                    if path_ids and vehicle_path and vehicle_path[0] == path_ids[-1]:
                        path_ids.extend(vehicle_path[1:])
                    else:
                        path_ids.extend(vehicle_path)
            else:
                # Use traditional TSP algorithm (single vehicle path)
                path_ids, total_distance = algorithm.solve(
                    locations, 
                    params.start_id
                )
                
                # For TSP, vehicle count is always 1
                actual_vehicle_count = 1
                
                # Create basic path metadata for single vehicle
                path_metadata = [{
                    "vehicle_id": 1,
                    "path": path_ids,
                    "distance": total_distance
                }]
            
            # Estimate time (using configured average speed)
            avg_speed = settings.VRP_AVERAGE_SPEED  # km/h
            duration = total_distance / avg_speed * 60  # Convert to minutes
            
            # Create standardized GeoJSON
            if is_vrp:
                # 确保我们有path_ids定义
                path_ids = []
                for vehicle_path in vehicle_paths:
                    if not path_ids:
                        path_ids.extend(vehicle_path)  # 第一个路径全部添加
                    else:
                        # 避免重复起点
                        if vehicle_path and vehicle_path[0] == path_ids[-1]:
                            path_ids.extend(vehicle_path[1:])
                        else:
                            path_ids.extend(vehicle_path)
                            
                geojson = create_geojson_path(locations, vehicle_paths)
            else:
                geojson = create_geojson_path(locations, path_ids)
            
            # Add algorithm and time information to GeoJSON properties
            geojson["properties"].update({
                "algorithm": algorithm_name,
                "duration": round(duration, 2),
            })
            
            # Get total distance (may have been calculated in create_geojson_path)
            if "total_distance" in geojson["properties"]:
                total_distance = geojson["properties"]["total_distance"]
            
            # Create vehicle path information (extracted from GeoJSON features)
            if is_vrp:
                vehicle_path_data = []
                for feature in geojson["features"]:
                    if "vehicle_id" in feature["properties"] and "path_ids" in feature["properties"]:
                        vehicle_path_data.append({
                            "vehicle_id": feature["properties"]["vehicle_id"],
                            "path": feature["properties"]["path_ids"],
                            "distance": feature["properties"]["distance"],
                            "color": feature["properties"]["color"]
                        })
            else:
                # For backward compatibility, create single vehicle path data
                if geojson["features"] and "path_ids" in geojson["features"][0]["properties"]:
                    vehicle_path_data = [{
                        "vehicle_id": 1,
                        "path": geojson["features"][0]["properties"]["path_ids"],
                        "distance": geojson["features"][0]["properties"]["distance"],
                        "color": geojson["features"][0]["properties"]["color"]
                    }]
                else:
                    vehicle_path_data = [{
                        "vehicle_id": 1,
                        "path": path_ids,
                        "distance": total_distance,
                        "color": "#4285F4"  # Default blue
                    }]
            
            # Create result object
            # For non-GeoJSON API
            if not use_geojson:
                result = RouteResult(
                    path=path_ids,
                    distance=total_distance,
                    duration=duration,
                    geojson={},
                    vehicle_count=actual_vehicle_count,
                    max_capacity=max_capacity,
                    min_vehicles_needed=min_vehicles_needed if 'min_vehicles_needed' in locals() else None
                )
            # For GeoJSON API
            else:
                # Build full result with GeoJSON
                result = RouteResult(
                    path=path_ids,
                    distance=total_distance,
                    duration=duration,
                    geojson=geojson,
                    vehicle_count=actual_vehicle_count,
                    max_capacity=max_capacity,
                    vehicle_paths=path_metadata,
                    min_vehicles_needed=min_vehicles_needed if 'min_vehicles_needed' in locals() else None
                )
            
            # Log result model fields for debugging
            logger.info(f"Result object created with: vehicle_count={result.vehicle_count}, min_vehicles_needed={result.min_vehicles_needed}")
            
            # If group_id provided, save system path
            if group_id:
                PathService.save_system_path(
                    group_id=group_id,
                    module="vrp",
                    path=path_ids,
                    distance=round(total_distance, 2),
                    duration=round(duration, 2),
                    metadata={
                        "algorithm": algorithm_name,
                        "vehicle_count": params.vehicle_count,
                        "is_vrp": is_vrp,
                        "vehicle_paths": vehicle_path_data
                    }
                )
            
            # Add log output for VRP solution results
            import json
            print("\n====== VRP Solution Results ======")
            print(f"Algorithm: {algorithm_name}, Is VRP: {is_vrp}, Vehicle count: {params.vehicle_count}")
            print(f"Total distance: {round(total_distance, 2)}km, Total time: {round(duration, 2)} minutes")
            print(f"Number of vehicle paths: {len(vehicle_path_data)}")
            
            # Log min_vehicles_needed if available
            if 'min_vehicles_needed' in locals():
                print(f"Minimum vehicles needed (based on capacity): {min_vehicles_needed}")
            
            # Log actual result object fields
            print(f"Result object fields: vehicle_count={result.vehicle_count}, min_vehicles_needed={result.min_vehicles_needed}")
            
            # Output details for each vehicle's path
            for i, vp in enumerate(vehicle_path_data):
                print(f"Vehicle {i+1}(ID:{vp['vehicle_id']}): {len(vp['path'])} points, distance {vp['distance']}km")
                if len(vp['path']) <= 10:  # Only print details if less than 10 points
                    print(f"  - Path details: {' -> '.join(vp['path'])}")
                else:
                    print(f"  - Start: {vp['path'][0]}, through {len(vp['path'])-2} points, end: {vp['path'][-1]}")
            
            # Output GeoJSON structure information
            print("GeoJSON data structure:")
            print(f"- Type: {geojson['type']}")
            print(f"- Feature count: {len(geojson['features'])}")
            print(f"- Properties: {json.dumps(geojson['properties'], ensure_ascii=False)}")
            
            # Check if GeoJSON structure matches expectations
            if is_vrp and len(geojson['features']) != params.vehicle_count:
                print(f"Warning: VRP algorithm returned feature count ({len(geojson['features'])}) doesn't match vehicle count ({params.vehicle_count})!")
            
            # Analyze correspondence between vehicle paths and GeoJSON features
            if is_vrp and len(geojson['features']) > 0:
                print("Vehicle paths vs GeoJSON features:")
                for i, feature in enumerate(geojson['features']):
                    feature_vehicle_id = feature['properties'].get('vehicle_id', 'unknown')
                    feature_path_length = len(feature['properties'].get('path_ids', []))
                    feature_distance = feature['properties'].get('distance', 0)
                    print(f"  Feature {i+1}: vehicle_id={feature_vehicle_id}, "
                          f"path points={feature_path_length}, distance={feature_distance}km")
            
            print("========================\n")
            
            return result
        except Exception as e:
            import traceback
            error_stack = traceback.format_exc()
            logger.error(f"Error processing VRP problem: {str(e)}")
            logger.error(f"Error stack trace: {error_stack}")
            print(f"\n====== VRP ERROR ======")
            print(f"Error type: {type(e).__name__}")
            print(f"Error message: {str(e)}")
            print(f"Error occurred in algorithm: {algorithm_name}, max_capacity: {max_capacity}")
            if 'min_vehicles_needed' in locals():
                print(f"min_vehicles_needed was: {min_vehicles_needed}")
            print(f"======================\n")
            raise ValueError(f"Error processing VRP problem: {str(e)}")
    
    def _calculate_path_distance(self, path: List[str], locations: List) -> float:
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
                from .algorithms.base import calculate_distance
                dist = calculate_distance(loc1.lat, loc1.lng, loc2.lat, loc2.lng)
                total_distance += dist
                
        return total_distance
    
    def _get_locations_from_params(self, params: VrpParams) -> List[Location]:
        """
        Get location list from request parameters, supports both standard list and GeoJSON format
        
        Args:
            params: VRP request parameters
            
        Returns:
            Location list
        """
        import logging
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
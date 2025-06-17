"""
VRP Core Service
Handles core VRP problem solving and result generation.
"""

import sys
import os
import json
import logging
from typing import Dict, List, Any, Tuple

from ..models import VrpParams, RouteResult, Location
from ..algorithms import get_algorithm, is_vrp_algorithm, create_geojson_path
from ..algorithms.info import ALGORITHM_INFO
from storage.service import PathService
from .vrp_path_service import VrpPathService

# Import configuration
from config import settings

class VrpCoreService:
    """Core VRP problem solving service"""
    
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
        logger = logging.getLogger(__name__)
        
        try:
            # Default to using GeoJSON format
            use_geojson = True
            
            # Parameter validation already done by Pydantic model
            logger.info(f"Starting VRP problem: algorithm={params.algorithm}, vehicle_count={params.vehicle_count}")
            
            # Process location data - supports GeoJSON format
            locations = VrpPathService.get_locations_from_params(params)
            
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
                vehicle_paths, total_distance, path_metadata, min_vehicles_needed = self._solve_vrp(
                    algorithm, algorithm_name, locations, params
                )
                path_ids = self._merge_vehicle_paths(vehicle_paths)
            else:
                path_ids, total_distance = algorithm.solve(locations, params.start_id)
                actual_vehicle_count = 1
                min_vehicles_needed = 1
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
            
            # Create vehicle path information
            vehicle_path_data = self._create_vehicle_path_data(geojson, is_vrp, path_ids, total_distance)
            
            # Create result object
            result = self._create_result_object(
                use_geojson, path_ids, total_distance, duration, geojson,
                params.vehicle_count, max_capacity, path_metadata, min_vehicles_needed
            )
            
            # Log result model fields for debugging
            logger.info(f"Result object created with: vehicle_count={result.vehicle_count}, min_vehicles_needed={result.min_vehicles_needed}")
            
            # If group_id provided, save system path
            if group_id:
                self._save_system_path(
                    group_id, path_ids, total_distance, duration,
                    algorithm_name, params.vehicle_count, is_vrp, vehicle_path_data
                )
            
            # Log solution results
            self._log_solution_results(
                algorithm_name, is_vrp, params.vehicle_count,
                total_distance, duration, vehicle_path_data,
                min_vehicles_needed, result, geojson
            )
            
            return result
            
        except Exception as e:
            self._handle_error(e, algorithm_name, max_capacity, min_vehicles_needed if 'min_vehicles_needed' in locals() else None)
            raise ValueError(f"Error processing VRP problem: {str(e)}")
    
    def _solve_vrp(self, algorithm, algorithm_name: str, locations: List[Location], params: VrpParams) -> Tuple[List, float, List, int]:
        """Handle VRP algorithm solving"""
        logger = logging.getLogger(__name__)
        
        # Check if algorithm supports capacity constraints
        supports_capacity = ALGORITHM_INFO.get(algorithm_name, {}).get('capacity_support', False)
        logger.info(f"Algorithm {algorithm_name} supports capacity constraints: {supports_capacity}")
        
        if supports_capacity:
            # Call algorithm with capacity constraints
            logger.info(f"Using capacity constraints with max_capacity={params.max_capacity}")
            vehicle_paths, total_distance = algorithm.solve(
                locations, 
                params.start_id,
                params.vehicle_count,
                params.max_capacity
            )
            
            # Access additional metadata from algorithm object
            path_metadata = getattr(algorithm, 'path_metadata', [])
            min_vehicles_needed = getattr(algorithm, 'min_vehicles_needed', params.vehicle_count)
            
            logger.info(f"Algorithm calculated min_vehicles_needed: {min_vehicles_needed}")
        else:
            # Use standard VRP algorithm without capacity constraints
            vehicle_paths, total_distance = algorithm.solve(
                locations, 
                params.start_id,
                params.vehicle_count
            )
            
            min_vehicles_needed = len(vehicle_paths)
            logger.info(f"Using non-capacity algorithm, setting min_vehicles_needed to: {min_vehicles_needed}")
            
            # Create basic path metadata
            path_metadata = []
            for i, vp in enumerate(vehicle_paths):
                path_distance = VrpPathService.calculate_path_distance(vp, locations)
                path_metadata.append({
                    "vehicle_id": i + 1,
                    "path": vp,
                    "distance": path_distance
                })
        
        return vehicle_paths, total_distance, path_metadata, min_vehicles_needed
    
    def _merge_vehicle_paths(self, vehicle_paths: List[List[str]]) -> List[str]:
        """Merge multiple vehicle paths into a single path"""
        path_ids = []
        for vehicle_path in vehicle_paths:
            if path_ids and vehicle_path and vehicle_path[0] == path_ids[-1]:
                path_ids.extend(vehicle_path[1:])
            else:
                path_ids.extend(vehicle_path)
        return path_ids
    
    def _create_vehicle_path_data(self, geojson: Dict, is_vrp: bool, path_ids: List[str], total_distance: float) -> List[Dict]:
        """Create vehicle path information from GeoJSON"""
        if is_vrp:
            return [
                {
                    "vehicle_id": feature["properties"]["vehicle_id"],
                    "path": feature["properties"]["path_ids"],
                    "distance": feature["properties"]["distance"],
                    "color": feature["properties"]["color"]
                }
                for feature in geojson["features"]
                if "vehicle_id" in feature["properties"] and "path_ids" in feature["properties"]
            ]
        else:
            if geojson["features"] and "path_ids" in geojson["features"][0]["properties"]:
                return [{
                    "vehicle_id": 1,
                    "path": geojson["features"][0]["properties"]["path_ids"],
                    "distance": geojson["features"][0]["properties"]["distance"],
                    "color": geojson["features"][0]["properties"]["color"]
                }]
            else:
                return [{
                    "vehicle_id": 1,
                    "path": path_ids,
                    "distance": total_distance,
                    "color": "#4285F4"  # Default blue
                }]
    
    def _create_result_object(self, use_geojson: bool, path_ids: List[str], total_distance: float,
                            duration: float, geojson: Dict, vehicle_count: int, max_capacity: int,
                            path_metadata: List[Dict], min_vehicles_needed: int) -> RouteResult:
        """Create the result object"""
        if not use_geojson:
            return RouteResult(
                path=path_ids,
                distance=total_distance,
                duration=duration,
                geojson={},
                vehicle_count=vehicle_count,
                max_capacity=max_capacity,
                min_vehicles_needed=min_vehicles_needed
            )
        else:
            return RouteResult(
                path=path_ids,
                distance=total_distance,
                duration=duration,
                geojson=geojson,
                vehicle_count=vehicle_count,
                max_capacity=max_capacity,
                vehicle_paths=path_metadata,
                min_vehicles_needed=min_vehicles_needed
            )
    
    def _save_system_path(self, group_id: str, path_ids: List[str], total_distance: float,
                         duration: float, algorithm_name: str, vehicle_count: int,
                         is_vrp: bool, vehicle_path_data: List[Dict]):
        """Save the path to the system"""
        PathService.save_system_path(
            group_id=group_id,
            module="vrp",
            path=path_ids,
            distance=round(total_distance, 2),
            duration=round(duration, 2),
            metadata={
                "algorithm": algorithm_name,
                "vehicle_count": vehicle_count,
                "is_vrp": is_vrp,
                "vehicle_paths": vehicle_path_data
            }
        )
    
    def _log_solution_results(self, algorithm_name: str, is_vrp: bool, vehicle_count: int,
                            total_distance: float, duration: float, vehicle_path_data: List[Dict],
                            min_vehicles_needed: int, result: RouteResult, geojson: Dict):
        """Log detailed solution results"""
        print("\n====== VRP Solution Results ======")
        print(f"Algorithm: {algorithm_name}, Is VRP: {is_vrp}, Vehicle count: {vehicle_count}")
        print(f"Total distance: {round(total_distance, 2)}km, Total time: {round(duration, 2)} minutes")
        print(f"Number of vehicle paths: {len(vehicle_path_data)}")
        print(f"Minimum vehicles needed (based on capacity): {min_vehicles_needed}")
        print(f"Result object fields: vehicle_count={result.vehicle_count}, min_vehicles_needed={result.min_vehicles_needed}")
        
        for i, vp in enumerate(vehicle_path_data):
            print(f"Vehicle {i+1}(ID:{vp['vehicle_id']}): {len(vp['path'])} points, distance {vp['distance']}km")
            if len(vp['path']) <= 10:
                print(f"  - Path details: {' -> '.join(vp['path'])}")
            else:
                print(f"  - Start: {vp['path'][0]}, through {len(vp['path'])-2} points, end: {vp['path'][-1]}")
        
        print("GeoJSON data structure:")
        print(f"- Type: {geojson['type']}")
        print(f"- Feature count: {len(geojson['features'])}")
        print(f"- Properties: {json.dumps(geojson['properties'], ensure_ascii=False)}")
        
        if is_vrp and len(geojson['features']) != vehicle_count:
            print(f"Warning: VRP algorithm returned feature count ({len(geojson['features'])}) doesn't match vehicle count ({vehicle_count})!")
        
        if is_vrp and len(geojson['features']) > 0:
            print("Vehicle paths vs GeoJSON features:")
            for i, feature in enumerate(geojson['features']):
                feature_vehicle_id = feature['properties'].get('vehicle_id', 'unknown')
                feature_path_length = len(feature['properties'].get('path_ids', []))
                feature_distance = feature['properties'].get('distance', 0)
                print(f"  Feature {i+1}: vehicle_id={feature_vehicle_id}, "
                      f"path points={feature_path_length}, distance={feature_distance}km")
        
        print("========================\n")
    
    def _handle_error(self, error: Exception, algorithm_name: str, max_capacity: int, min_vehicles_needed: int = None):
        """Handle and log errors"""
        import traceback
        logger = logging.getLogger(__name__)
        
        error_stack = traceback.format_exc()
        logger.error(f"Error processing VRP problem: {str(error)}")
        logger.error(f"Error stack trace: {error_stack}")
        
        print(f"\n====== VRP ERROR ======")
        print(f"Error type: {type(error).__name__}")
        print(f"Error message: {str(error)}")
        print(f"Error occurred in algorithm: {algorithm_name}, max_capacity: {max_capacity}")
        if min_vehicles_needed is not None:
            print(f"min_vehicles_needed was: {min_vehicles_needed}")
        print(f"======================\n") 
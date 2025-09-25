"""
Core MTO Router
Handles main MTO (Multi-modal Transport Optimization) problem solving endpoints.
"""

from fastapi import APIRouter
from ..models import MtoRequest, ApiResponse
from ..service import MtoService
from ..algorithms import get_algorithm_info, get_available_algorithms
import logging

# Set up logging
logger = logging.getLogger(__name__)

# Create router
mto_router = APIRouter()

@mto_router.post("/mto/solve", response_model=ApiResponse)
async def solve_mto(request: MtoRequest):
    """
    Solve Multi-modal Transport Optimization (MTO) Problem
    
    - **group_id**: Request group ID
    - **params.locations**: List of locations (optional, not needed if using GeoJSON)
    - **params.locations_geojson**: Location data in GeoJSON format (optional, not needed if using locations)
    - **params.start_id**: Starting point ID (optional)
    - **params.algorithm**: Algorithm name (optional, defaults to configured algorithm)
    - **params.transport_modes**: Available transport modes (optional, defaults to ['road', 'rail'])
    - **params.vehicle_count**: Number of vehicles (optional, defaults to 2)
    
    Returns path sequence, total distance, time and path in GeoJSON format
    """
    try:
        # Print request data for debugging
        logger.info(f"Received MTO request: group_id={request.group_id}")
        
        # Check if data source is locations or locations_geojson
        if request.params.locations:
            location_count = len(request.params.locations)
            logger.info(f"Location count (array): {location_count}")
            # Print first location info
            if location_count > 0:
                first_loc = request.params.locations[0]
                logger.info(f"First location: id={first_loc.id}, lat={first_loc.lat}, lng={first_loc.lng}")
        elif request.params.locations_geojson:
            features = request.params.locations_geojson.get("features", [])
            logger.info(f"Location count (GeoJSON): {len(features)}")
            # Print first location info
            if features:
                first_feature = features[0]
                feature_props = first_feature.get("properties", {})
                feature_geom = first_feature.get("geometry", {})
                coords = feature_geom.get("coordinates", [0, 0])
                logger.info(f"First location: id={feature_props.get('id')}, coords={coords}")
        else:
            logger.warning("No locations data provided in either format!")
            return {
                "success": False,
                "error": "No location data provided",
                "details": "Must provide either locations or locations_geojson field"
            }
            
        logger.info(f"Start ID: {request.params.start_id}")
        logger.info(f"Algorithm: {request.params.algorithm}")
        logger.info(f"Transport modes: {request.params.transport_modes}")
        logger.info(f"Vehicle count: {request.params.vehicle_count}")
        
        # Create service instance
        service = MtoService()
        
        # Process request, passing group_id
        result = service.solve(request.params, group_id=request.group_id)
        
        # Return success response
        return {
            "success": True,
            "data": result
        }
        
    except ValueError as e:
        # Catch validation errors
        logger.error(f"MTO request parameter error: {str(e)}")
        return {
            "success": False,
            "error": f"Request parameter error: {str(e)}",
            "details": None
        }
        
    except Exception as e:
        # Catch other errors
        logger.error(f"Error processing MTO request: {str(e)}")
        return {
            "success": False,
            "error": "Server error processing request",
            "details": str(e)
        }

@mto_router.get("/mto/algorithms", response_model=ApiResponse)
async def get_algorithms():
    """
    Get available MTO algorithm information
    
    Returns list and detailed information of all available algorithms, categorized by algorithm type
    """
    # Get all algorithm information
    all_algorithms = get_available_algorithms()
    mto_algorithms = get_available_algorithms(mto_only=True)
    algorithms_info = get_algorithm_info()
    
    # Return success response
    return {
        "success": True,
        "data": {
            "all_algorithms": all_algorithms,
            "mto_algorithms": mto_algorithms,
            "algorithms_info": algorithms_info
        }
    } 
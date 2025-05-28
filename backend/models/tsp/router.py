from fastapi import APIRouter, HTTPException
from .models import TspRequest, ApiResponse
from .service import TspService
from .algorithms import get_algorithm_info, get_available_algorithms
import logging

# Set up basic logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Create router
router = APIRouter(tags=["tsp"])

@router.post("/tsp/solve", response_model=ApiResponse)
async def solve_tsp(request: TspRequest):
    """
    Solve the Traveling Salesman Problem (TSP)
    
    - **group_id**: Request group ID
    - **locations**: List of locations
    - **start_id**: Starting point ID (optional)
    
    Returns path sequence, total distance, and path in GeoJSON format
    """
    # Log request data for debugging
    logger.info(f"Received TSP request: group_id={request.group_id}")
    logger.info(f"Location count: {len(request.params.locations)}")
    logger.info(f"Start ID: {request.params.start_id}")
    
    # Log first location information
    if request.params.locations:
        first_loc = request.params.locations[0]
        logger.info(f"First location: id={first_loc.id}, lat={first_loc.lat}, lng={first_loc.lng}")
    
    # Create service instance
    service = TspService()
    
    # Process request, passing group_id
    result = service.solve(request.params, group_id=request.group_id)
    
    # Return success response
    return {
        "success": True,
        "data": result
    }

@router.get("/tsp/algorithms", response_model=ApiResponse)
async def get_algorithms():
    """
    Get available TSP algorithm information
    
    Returns list and details of all available algorithms
    """
    # Get algorithm information
    algorithms = get_available_algorithms()
    algorithms_info = get_algorithm_info()
    
    # Return success response
    return {
        "success": True,
        "data": {
            "available_algorithms": algorithms,
            "algorithms_info": algorithms_info
        }
    } 
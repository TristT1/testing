# Algorithm module exports
from .base import TspAlgorithm, calculate_distance, create_geojson_path
from .nearest_neighbor import NearestNeighborAlgorithm
from .two_opt import TwoOptAlgorithm
from .info import get_algorithm_info, get_available_algorithms, get_algorithm_names_display, ALGORITHM_INFO

# Algorithm dictionary for selecting algorithms by name
ALGORITHMS = {
    "nearest_neighbor": NearestNeighborAlgorithm(),
    "two_opt": TwoOptAlgorithm()
}

def get_algorithm(name: str) -> TspAlgorithm:
    """
    Get algorithm instance by name
    Returns default algorithm (nearest neighbor) if not found
    """
    if name not in ALGORITHMS:
        return ALGORITHMS["nearest_neighbor"]
    return ALGORITHMS[name]

# Export all public APIs
__all__ = [
    "TspAlgorithm",
    "calculate_distance",
    "create_geojson_path",
    "NearestNeighborAlgorithm",
    "TwoOptAlgorithm",
    "get_algorithm",
    "ALGORITHMS",
    "get_algorithm_info",
    "get_available_algorithms",
    "get_algorithm_names_display",
    "ALGORITHM_INFO"
] 
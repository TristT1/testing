# Algorithm module exports
from .base import TspAlgorithm, VrpAlgorithm, calculate_distance, create_geojson_path
from .nearest_neighbor import NearestNeighborAlgorithm
from .two_opt import TwoOptAlgorithm
from .cluster_first_route_second import ClusterFirstRouteSecondAlgorithm
from .savings import SavingsAlgorithm
from .capacitated_savings import CapacitatedSavingsAlgorithm
from .capacitated_cluster import CapacitatedClusterAlgorithm
from .info import get_algorithm_info, get_available_algorithms, get_algorithm_names_display, ALGORITHM_INFO

# Algorithm dictionary for selecting algorithms by name
ALGORITHMS = {
    "nearest_neighbor": NearestNeighborAlgorithm(),
    "two_opt": TwoOptAlgorithm(),
    "cluster_first_route_second": ClusterFirstRouteSecondAlgorithm(),
    "savings": SavingsAlgorithm(),
    "capacitated_savings": CapacitatedSavingsAlgorithm(),
    "capacitated_cluster": CapacitatedClusterAlgorithm()
}

# Categorized algorithm dictionary by algorithm type
ALGORITHM_TYPES = {
    "tsp": ["nearest_neighbor", "two_opt"],
    "vrp": ["capacitated_savings", "capacitated_cluster"]
}

def get_algorithm(name: str) -> TspAlgorithm:
    """
    Get algorithm instance by name
    Returns default algorithm (nearest neighbor) if not found
    """
    if name not in ALGORITHMS:
        return ALGORITHMS["nearest_neighbor"]
    return ALGORITHMS[name]

def is_vrp_algorithm(name: str) -> bool:
    """
    Check if algorithm supports multi-vehicle routing problem (VRP)
    
    Args:
        name: Algorithm name
        
    Returns:
        Whether algorithm supports VRP
    """
    if name not in ALGORITHMS:
        return False
    return name in ALGORITHM_TYPES["vrp"]

# Export all public APIs
__all__ = [
    "TspAlgorithm",
    "VrpAlgorithm",
    "calculate_distance",
    "create_geojson_path",
    "NearestNeighborAlgorithm",
    "TwoOptAlgorithm",
    "ClusterFirstRouteSecondAlgorithm",
    "SavingsAlgorithm",
    "CapacitatedSavingsAlgorithm",
    "CapacitatedClusterAlgorithm",
    "get_algorithm",
    "is_vrp_algorithm",
    "ALGORITHMS",
    "ALGORITHM_TYPES",
    "get_algorithm_info",
    "get_available_algorithms",
    "get_algorithm_names_display",
    "ALGORITHM_INFO"
] 
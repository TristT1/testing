# Algorithm configurations for TSP
ALGORITHM_INFO = {
    "nearest_neighbor": {
        "name": "Nearest Neighbor",
        "description": "Always visit the nearest unvisited point",
        "category": "Greedy"
    },
    "two_opt": {
        "name": "2-opt Optimization",
        "description": "Optimizes path by swapping two edges",
        "category": "Local Search"
    }
}

def get_algorithm_info(algorithm_name=None):
    """Get algorithm information"""
    return ALGORITHM_INFO.get(algorithm_name) if algorithm_name else ALGORITHM_INFO

def get_available_algorithms():
    """Get list of available algorithm names"""
    return list(ALGORITHM_INFO.keys()) 
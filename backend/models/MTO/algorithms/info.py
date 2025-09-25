"""
VRP Algorithm Information Module
Contains names, descriptions and principles of all available algorithms
For frontend display
"""

# Algorithm information dictionary
ALGORITHM_INFO = {
    "nearest_neighbor": {
        "name": "Nearest Neighbor Algorithm",
        "short_name": "Nearest Neighbor",
        "description": "Visit the nearest unvisited point each time",
        "principle": "Greedy algorithm that visits the nearest unvisited point at each step.",
        "vrp_support": False
    },
    "two_opt": {
        "name": "2-opt Optimization Algorithm",
        "short_name": "2-opt",
        "description": "Optimize path by swapping two edges in the path",
        "principle": "Local optimization algorithm that improves paths by swapping edges.",
        "vrp_support": False
    },
    "cluster_first_route_second": {
        "name": "Cluster First Route Second Algorithm",
        "short_name": "Cluster Route",
        "description": "First group locations, then plan routes for each group",
        "principle": "Divide locations into clusters, then solve TSP for each cluster.",
        "vrp_support": True
    },
    "savings": {
        "name": "Clarke-Wright Savings Algorithm",
        "short_name": "Savings",
        "description": "Optimize multi-vehicle routes based on savings from path merging",
        "principle": "Merge routes based on calculated savings to optimize multi-vehicle paths.",
        "vrp_support": True
    },
    "capacitated_savings": {
        "name": "Capacitated CW Savings Algorithm",
        "short_name": "CVRP Savings",
        "description": "Optimize multi-vehicle routes with capacity constraints",
        "principle": "Savings algorithm with vehicle capacity constraints.",
        "vrp_support": True,
        "capacity_support": True,
        "auto_vehicles": True
    },
    "capacitated_cluster": {
        "name": "Capacitated Cluster First Route Second Algorithm",
        "short_name": "CVRP Cluster",
        "description": "Cluster locations with capacity constraints, then optimize routes",
        "principle": "Clustering algorithm with vehicle capacity constraints.",
        "vrp_support": True,
        "capacity_support": True,
        "auto_vehicles": True
    }
    # Can add more algorithm information in the future
    # "genetic": {
    #     "name": "Genetic Algorithm",
    #     "short_name": "Genetic",
    #     "description": "Random search method simulating biological evolution",
    #     "principle": "Evolve better solutions by simulating natural selection and genetic mechanisms.",
    #     "vrp_support": True
    # }
}

def get_algorithm_info(algorithm_name=None):
    """Get algorithm information by name or all if None."""
    if algorithm_name is None:
        return ALGORITHM_INFO
    
    return ALGORITHM_INFO.get(algorithm_name, None)

def get_available_algorithms(vrp_only=False):
    """Get list of available algorithm names."""
    if vrp_only:
        return [alg_id for alg_id, info in ALGORITHM_INFO.items() if info.get('vrp_support', False)]
    return list(ALGORITHM_INFO.keys())

def get_algorithm_names_display(vrp_only=False):
    """Get mapping of algorithm names to display names."""
    if vrp_only:
        return {alg_id: info['name'] for alg_id, info in ALGORITHM_INFO.items() if info.get('vrp_support', False)}
    return {alg_id: info['name'] for alg_id, info in ALGORITHM_INFO.items()} 
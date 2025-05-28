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
        "principle": "Starting from the initial point, at each step choose the nearest unvisited point as the next point to visit, until all points are visited. This is a greedy algorithm, simple to implement and fast to compute, but usually doesn't produce globally optimal solutions. Suitable for cases with fewer points.",
        "time_complexity": "O(n²)",
        "space_complexity": "O(n)",
        "category": "Greedy Algorithm",
        "vrp_support": False
    },
    "two_opt": {
        "name": "2-opt Optimization Algorithm",
        "short_name": "2-opt",
        "description": "Optimize path by swapping two edges in the path",
        "principle": "First use Nearest Neighbor algorithm to generate initial path, then continuously look for improvements: if deleting two edges in the path and reconnecting can make the path shorter, execute this swap. Repeat until no better swaps can be found or iteration limit is reached. This algorithm can effectively eliminate path crossings and achieve local optimal solutions.",
        "time_complexity": "O(n²•i), where i is number of iterations",
        "space_complexity": "O(n)",
        "category": "Local Search Algorithm",
        "vrp_support": False
    },
    "cluster_first_route_second": {
        "name": "Cluster First Route Second Algorithm",
        "short_name": "Cluster Route",
        "description": "First group locations, then plan routes for each group",
        "principle": "First divide all locations into specified number of clusters (same as number of vehicles) based on location distribution, then apply TSP algorithm to find shortest path within each cluster. Suitable for scenarios where locations have obvious cluster characteristics, fast computation, can effectively handle multi-vehicle routing problems.",
        "time_complexity": "O(n²)",
        "space_complexity": "O(n)",
        "category": "Clustering Algorithm",
        "vrp_support": True
    },
    "savings": {
        "name": "Clarke-Wright Savings Algorithm",
        "short_name": "Savings",
        "description": "Optimize multi-vehicle routes based on savings from path merging",
        "principle": "First create individual round-trip paths (depot-customer-depot) for each customer, then calculate savings from merging two paths, try merging in order of savings from highest to lowest until all possible merges are considered. This algorithm is specifically designed for multi-vehicle routing problems, results usually close to optimal.",
        "time_complexity": "O(n²log(n))",
        "space_complexity": "O(n²)",
        "category": "Greedy Algorithm",
        "vrp_support": True
    },
    "capacitated_savings": {
        "name": "Capacitated CW Savings Algorithm",
        "short_name": "CVRP Savings",
        "description": "Optimize multi-vehicle routes with capacity constraints",
        "principle": "Extension of Clarke-Wright Savings algorithm that includes vehicle capacity constraints. Each vehicle has a maximum number of points it can visit. The algorithm automatically determines the minimum number of vehicles needed based on the capacity constraints and total demand. Suitable for realistic vehicle routing problems where vehicles have limited capacity.",
        "time_complexity": "O(n²log(n))",
        "space_complexity": "O(n²)",
        "category": "Constrained Optimization",
        "vrp_support": True,
        "capacity_support": True,
        "auto_vehicles": True
    },
    "capacitated_cluster": {
        "name": "Capacitated Cluster First Route Second Algorithm",
        "short_name": "CVRP Cluster",
        "description": "Cluster locations with capacity constraints, then optimize routes",
        "principle": "Extension of Cluster First Route Second algorithm with capacity constraints. First calculates the minimum number of vehicles needed based on capacity. Then assigns customers to clusters while ensuring no cluster exceeds vehicle capacity. Finally optimizes routes within each cluster. Balances geographical proximity with capacity constraints for efficient routing.",
        "time_complexity": "O(n²)",
        "space_complexity": "O(n)",
        "category": "Constrained Clustering",
        "vrp_support": True,
        "capacity_support": True,
        "auto_vehicles": True
    }
    # Can add more algorithm information in the future
    # "genetic": {
    #     "name": "Genetic Algorithm",
    #     "short_name": "Genetic",
    #     "description": "Random search method simulating biological evolution",
    #     "principle": "Evolve better solutions by simulating natural selection and genetic mechanisms (crossover, mutation). Initially randomly generate multiple feasible solutions to form a population, then continuously evolve through fitness evaluation, selection, crossover and mutation operations, finally converge to better solutions.",
    #     "time_complexity": "Related to iteration count and population size",
    #     "space_complexity": "O(p*n), where p is population size",
    #     "category": "Evolutionary Algorithm",
    #     "vrp_support": True
    # }
}

def get_algorithm_info(algorithm_name=None):
    """
    Get algorithm information
    
    Args:
        algorithm_name: Algorithm name, if None returns information for all algorithms
        
    Returns:
        Dictionary of specified algorithm information or all algorithm information
    """
    if algorithm_name is None:
        return ALGORITHM_INFO
    
    return ALGORITHM_INFO.get(algorithm_name, None)

def get_available_algorithms(vrp_only=False):
    """
    Get list of all available algorithm names
    
    Args:
        vrp_only: Whether to only return algorithms that support VRP
        
    Returns:
        List of algorithm names
    """
    if vrp_only:
        return [alg_id for alg_id, info in ALGORITHM_INFO.items() if info.get('vrp_support', False)]
    return list(ALGORITHM_INFO.keys())

def get_algorithm_names_display(vrp_only=False):
    """
    Get mapping of algorithm names to display names
    Suitable for frontend use
    
    Args:
        vrp_only: Whether to only return algorithms that support VRP
        
    Returns:
        Dictionary mapping algorithm names to display names
    """
    if vrp_only:
        return {alg_id: info['name'] for alg_id, info in ALGORITHM_INFO.items() if info.get('vrp_support', False)}
    return {alg_id: info['name'] for alg_id, info in ALGORITHM_INFO.items()} 
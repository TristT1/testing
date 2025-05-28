"""
TSP Algorithm Information Module
Contains names, descriptions and principles of all available algorithms
For frontend display and information
"""

# Algorithm information dictionary
ALGORITHM_INFO = {
    "nearest_neighbor": {
        "name": "Nearest Neighbor Algorithm",
        "short_name": "Nearest Neighbor",
        "description": "Always visit the nearest unvisited point",
        "principle": "Starting from the initial point, at each step choose the nearest unvisited point as the next point to visit, until all points are visited. This is a greedy algorithm, simple to implement and fast to compute, but usually doesn't produce globally optimal solutions. Suitable for cases with fewer points.",
        "time_complexity": "O(n²)",
        "space_complexity": "O(n)",
        "category": "Greedy Algorithm"
    },
    "two_opt": {
        "name": "2-opt Optimization Algorithm",
        "short_name": "2-opt",
        "description": "Optimizes path by swapping two edges in the path",
        "principle": "First uses Nearest Neighbor algorithm to generate initial path, then continuously looks for improvements: if removing two edges and reconnecting can make the path shorter, execute this swap. Repeat until no better swaps can be found or iteration limit is reached. This algorithm can effectively eliminate path crossings and achieve local optimal solutions.",
        "time_complexity": "O(n²•i), where i is number of iterations",
        "space_complexity": "O(n)",
        "category": "Local Search Algorithm"
    }
    # Future algorithms can be added here
    # "genetic": {
    #     "name": "Genetic Algorithm",
    #     "short_name": "Genetic",
    #     "description": "Random search method simulating biological evolution",
    #     "principle": "Evolves better solutions by simulating natural selection and genetic mechanisms (crossover, mutation). Initially generates multiple feasible solutions to form a population, then continuously evolves through fitness evaluation, selection, crossover and mutation operations, eventually converging to better solutions.",
    #     "time_complexity": "Depends on iteration count and population size",
    #     "space_complexity": "O(p*n), where p is population size",
    #     "category": "Evolutionary Algorithm"
    # }
}

def get_algorithm_info(algorithm_name=None):
    """
    Get algorithm information
    
    Args:
        algorithm_name: Algorithm name, if None returns all algorithm information
        
    Returns:
        Dictionary of specified algorithm information or all algorithm information
    """
    if algorithm_name is None:
        return ALGORITHM_INFO
    
    return ALGORITHM_INFO.get(algorithm_name, None)

def get_available_algorithms():
    """
    Get list of all available algorithm names
    
    Returns:
        List of algorithm names
    """
    return list(ALGORITHM_INFO.keys())

def get_algorithm_names_display():
    """
    Get mapping of algorithm names to display names
    Suitable for frontend use
    
    Returns:
        Dictionary mapping algorithm names to display names
    """
    return {alg_id: info['name'] for alg_id, info in ALGORITHM_INFO.items()} 
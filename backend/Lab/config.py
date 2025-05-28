"""
Laboratory Module Configuration
Manages algorithm-related configuration parameters.
This module defines the configuration for various algorithms used in the laboratory.
"""

# Shortest path algorithm configurations
SHORTEST_PATH_ALGORITHMS = {
    "dijkstra": {
        "name": "Dijkstra Algorithm",
        "description": "A greedy algorithm for solving single-source shortest path problems",
        "complexity": "O((V+E)logV)"
    },
    # More algorithms can be added in the future
    "bellman_ford": {
        "name": "Bellman-Ford Algorithm",
        "description": "Single-source shortest path algorithm that can handle negative weight edges",
        "complexity": "O(VE)"
    },
    "a_star": {
        "name": "A* Algorithm",
        "description": "Shortest path algorithm that combines heuristic search",
        "complexity": "Depends on heuristic function",
        "implemented": False
    }
}

def get_implemented_algorithms(algorithm_type):
    """
    Get the list of implemented algorithms for a specific type.
    
    Args:
        algorithm_type: Type of algorithm, e.g., 'shortest_path'
        
    Returns:
        Dict: Dictionary containing information about implemented algorithms
    """
    if algorithm_type == "shortest_path":
        return {k: v for k, v in SHORTEST_PATH_ALGORITHMS.items() 
                if not v.get("implemented") == False}
    
    return {} 
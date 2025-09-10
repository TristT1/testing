# Lab module algorithm configurations

# Shortest path algorithm configurations
SHORTEST_PATH_ALGORITHMS = {
    "dijkstra": {
        "name": "Dijkstra Algorithm",
        "description": "A greedy algorithm for solving single-source shortest path problems",
    },
    "bellman_ford": {
        "name": "Bellman-Ford Algorithm",
        "description": "Single-source shortest path algorithm that can handle negative weight edges",
    },
    "a_star": {
        "name": "A* Algorithm",
        "description": "Shortest path algorithm with heuristics",
        "implemented": False
    }
}

def get_implemented_algorithms(algorithm_type):
    """Get implemented algorithms for given type."""
    if algorithm_type == "shortest_path":
        return {k: v for k, v in SHORTEST_PATH_ALGORITHMS.items() 
                if not v.get("implemented") == False}
    
    return {} 
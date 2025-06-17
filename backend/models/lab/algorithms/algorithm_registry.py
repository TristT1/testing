"""
Algorithm Registry Module
Provides a list of available algorithms to the frontend and maps them to their implementations.
This module serves as a central registry for all shortest path algorithms in the system.
"""

from typing import Dict, List, Tuple, Callable, Any
from .shortest_path import dijkstra_shortest_path
from .bellman_ford import bellman_ford_shortest_path


# Algorithm registry: mapping of algorithm IDs to their implementations
ALGORITHM_REGISTRY = {
    'dijkstra': dijkstra_shortest_path,
    'bellman_ford': bellman_ford_shortest_path,
}

# Mapping of algorithm IDs to display names (for frontend use)
ALGORITHM_DISPLAY_NAMES = {
    'dijkstra': 'Dijkstra Algorithm',
    'bellman_ford': 'Bellman-Ford Algorithm',
}

def get_available_algorithms() -> Dict[str, str]:
    """
    Get all available algorithm IDs and their display names.
    
    Returns:
        Dict[str, str]: Mapping of algorithm IDs to display names
    """
    return ALGORITHM_DISPLAY_NAMES

def get_algorithm(algorithm_id: str) -> Callable:
    """
    Get the algorithm implementation for a given algorithm ID.
    
    Args:
        algorithm_id: The ID of the algorithm to retrieve
        
    Returns:
        Callable: The algorithm implementation function
        
    Raises:
        ValueError: If the algorithm ID does not exist
    """
    if algorithm_id not in ALGORITHM_REGISTRY:
        raise ValueError(f"Unknown algorithm ID: {algorithm_id}")
    
    return ALGORITHM_REGISTRY[algorithm_id] 
"""
Bellman-Ford Shortest Path Algorithm Implementation
Handles graphs with negative weight edges and can detect negative weight cycles.
This implementation provides both the shortest path calculation and path reconstruction.
"""

from typing import Dict, List, Tuple, Optional


def bellman_ford_shortest_path(
    graph: Dict[int, List[Tuple[int, int]]],
    start: int,
    end: int,
    nodes_ids: List[int]
) -> Tuple[Dict[int, float], Dict[int, Optional[int]], bool]:
    """
    Calculate the shortest path from start to end using the Bellman-Ford algorithm.
    
    Args:
        graph: Graph represented as an adjacency list, format: {node_id: [(neighbor_id, weight), ...]}
        start: Starting node ID
        end: Target node ID
        nodes_ids: List of all node IDs
        
    Returns:
        distances: Dictionary mapping each node to its shortest distance from start
        previous: Dictionary mapping each node to its predecessor in the shortest path
        has_negative_cycle: Boolean indicating if a negative weight cycle exists
    """
    # Initialize distances and previous nodes
    distances = {node_id: float("inf") for node_id in nodes_ids}
    previous = {}
    
    # Distance from start to itself is 0
    distances[start] = 0
    
    # Create list of edges for Bellman-Ford algorithm
    edges = []
    for u in graph:
        for v, weight in graph[u]:
            edges.append((u, v, weight))
    
    # Bellman-Ford main loop: perform |V|-1 relaxation operations
    for _ in range(len(nodes_ids) - 1):
        for u, v, weight in edges:
            if distances[u] != float("inf") and distances[u] + weight < distances[v]:
                distances[v] = distances[u] + weight
                previous[v] = u
    
    # Check for negative weight cycles
    has_negative_cycle = False
    for u, v, weight in edges:
        if distances[u] != float("inf") and distances[u] + weight < distances[v]:
            has_negative_cycle = True
            break
    
    return distances, previous, has_negative_cycle


def reconstruct_path(
    previous: Dict[int, int],
    start: int,
    end: int
) -> List[int]:
    """
    Reconstruct the path from start to end using the predecessor information.
    
    Args:
        previous: Dictionary mapping each node to its predecessor in the shortest path
        start: Starting node ID
        end: Target node ID
        
    Returns:
        path: List of nodes representing the path from start to end
    """
    path = []
    current = end
    
    # Backtrack from end to start
    while current != start:
        path.insert(0, current)
        current = previous.get(current)
        
        # If no predecessor is found, there is no valid path
        if current is None:
            return []
            
    # Add the start node
    path.insert(0, start)
    
    return path 
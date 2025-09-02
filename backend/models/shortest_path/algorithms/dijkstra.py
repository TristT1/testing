"""
Dijkstra's Algorithm Implementation
Backend implementation of Dijkstra's shortest path algorithm.
"""

import heapq
import time
from typing import Dict, List, Tuple, Optional, Any


def dijkstra_shortest_path(
    graph: Dict[int, List[Tuple[int, int]]],
    start: int,
    end: int,
    nodes_ids: List[int]
) -> Tuple[Dict[int, float], Dict[int, Optional[int]], List[Dict[str, Any]]]:
    """
    Calculate the shortest path from start to end using Dijkstra's algorithm.
    
    Args:
        graph: Graph represented as an adjacency list, format: {node_id: [(neighbor_id, weight), ...]}
        start: Starting node ID
        end: Target node ID
        nodes_ids: List of all node IDs
        
    Returns:
        distances: Dictionary mapping each node to its shortest distance from start
        previous: Dictionary mapping each node to its predecessor in the shortest path
        steps: List of dictionaries containing step-by-step calculation information
    """
    # Initialize distances and previous nodes
    distances = {node_id: float("inf") for node_id in nodes_ids}
    previous = {}
    
    # Distance from start to itself is 0
    distances[start] = 0
    
    # Use priority queue (min heap) to store nodes to process, format: (distance, node_id)
    queue = [(0, start)]
    
    # List to store steps for visualization
    steps = []
    
    # Dijkstra's algorithm main loop
    while queue:
        # Get the node with minimum distance
        curr_dist, curr = heapq.heappop(queue)
        
        # Record current step state
        step = {
            "step": len(steps) + 1,
            "current_node": curr,
            "distances": {str(node): (dist if dist != float("inf") else "Infinity") for node, dist in distances.items()},
            "previous": {str(node): prev for node, prev in previous.items()},
            "queue": [{"node": node, "distance": dist} for dist, node in queue]
        }
        steps.append(step)
        
        # If we reached the end node, we can stop
        if curr == end:
            break
            
        # Process all neighbors of current node
        neighbors_updated = []
        for neighbor, weight in graph[curr]:
            # Calculate new distance through current node
            new_dist = curr_dist + weight
            
            # If we found a shorter path, update distance and predecessor
            if new_dist < distances[neighbor]:
                distances[neighbor] = new_dist
                previous[neighbor] = curr
                heapq.heappush(queue, (new_dist, neighbor))
                neighbors_updated.append({"node": neighbor, "new_distance": new_dist})
        
        # Add information about updated neighbors to the current step
        step["neighbors_updated"] = neighbors_updated
    
    # Add final state if not already added
    if steps and steps[-1]["current_node"] != end and end in previous:
        final_step = {
            "step": len(steps) + 1,
            "current_node": end,
            "distances": {str(node): (dist if dist != float("inf") else "Infinity") for node, dist in distances.items()},
            "previous": {str(node): prev for node, prev in previous.items()},
            "queue": [],
            "neighbors_updated": [],
            "final": True
        }
        steps.append(final_step)
    
    return distances, previous, steps


def reconstruct_path(
    previous: Dict[int, int],
    start: int,
    end: int
) -> List[int]:
    """
    Reconstruct the shortest path from start to end using the previous dictionary.
    
    Args:
        previous: Dictionary mapping each node to its predecessor
        start: Starting node ID
        end: Target node ID
        
    Returns:
        List of node IDs representing the shortest path from start to end
    """
    path = []
    current = end
    
    while current is not None:
        path.append(current)
        current = previous.get(current)
    
    # Reverse the path to get start to end order
    path.reverse()
    
    # Check if path actually starts from start node
    if path and path[0] == start:
        return path
    else:
        return []  # No path found


def execute_dijkstra(
    nodes: List[Dict[str, Any]],
    edges: List[Dict[str, Any]],
    start: int,
    end: int
) -> Dict[str, Any]:
    """
    Execute Dijkstra's algorithm with timing and result formatting.
    
    Args:
        nodes: List of node dictionaries
        edges: List of edge dictionaries
        start: Starting node ID
        end: Target node ID
        
    Returns:
        Dictionary containing algorithm results and metadata
    """
    start_time = time.time()
    
    # Build graph
    graph = {}
    node_ids = [node["id"] for node in nodes]
    
    # Initialize adjacency list for each node
    for node_id in node_ids:
        graph[node_id] = []
    
    # Add edge information (undirected graph)
    for edge in edges:
        graph[edge["from_"]].append((edge["to"], edge["length"]))
        graph[edge["to"]].append((edge["from_"], edge["length"]))
    
    # Execute algorithm
    distances, previous, steps = dijkstra_shortest_path(graph, start, end, node_ids)
    
    # Reconstruct path
    path = reconstruct_path(previous, start, end)
    
    # Calculate execution time
    execution_time = (time.time() - start_time) * 1000  # Convert to milliseconds
    
    # Determine cost
    if path:
        cost = distances[end]
    else:
        cost = "Unreachable"
    
    return {
        "path": path,
        "cost": cost,
        "algorithm": "dijkstra",
        "execution_time": execution_time,
        "steps": steps,
        "success": len(path) > 0
    }


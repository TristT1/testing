"""
Shortest Path Service
Handles the business logic for shortest path algorithms.
This service acts as a bridge between the frontend requests and algorithm implementations.
"""

from typing import Dict, List, Any, Tuple, Optional, Union
from .shortest_path import ShortestPathRequest, Node, Edge, PathResult
from .algorithms.shortest_path import reconstruct_path
from .algorithms.algorithm_registry import get_algorithm, get_available_algorithms
from .config import get_implemented_algorithms


class ShortestPathService:
    """
    Shortest Path Service
    Provides business logic processing related to shortest path algorithms.
    """
    
    @staticmethod
    def get_available_algorithms() -> Dict[str, Dict[str, Any]]:
        """
        Get the list of available shortest path algorithms.
        
        Returns:
            Dict[str, Dict[str, Any]]: Mapping of algorithm IDs to their display names
        """
        # Use algorithm information from config and names from registry
        algorithms = get_implemented_algorithms("shortest_path")
        algorithm_names = get_available_algorithms()
        
        # Merge information
        result = {}
        for alg_id, alg_display_name in algorithm_names.items():
            if alg_id in algorithms:
                result[alg_id] = alg_display_name
        
        return result
    
    @staticmethod
    def build_graph(nodes: List[Node], edges: List[Edge]) -> Dict[int, List[Tuple[int, int]]]:
        """
        Build a graph represented as an adjacency list.
        
        Args:
            nodes: List of nodes
            edges: List of edges
            
        Returns:
            Dict[int, List[Tuple[int, int]]]: Graph represented as an adjacency list
        """
        graph = {}
        
        # Initialize adjacency list for each node
        for node in nodes:
            graph[node.id] = []
        
        # Add edge information (undirected graph)
        for edge in edges:
            graph[edge.from_].append((edge.to, edge.length))
            graph[edge.to].append((edge.from_, edge.length))
            
        return graph
    
    @staticmethod
    def solve_shortest_path(request: ShortestPathRequest) -> Dict[str, Any]:
        """
        Solve the shortest path problem.
        
        Args:
            request: Shortest path request containing graph data and parameters
            
        Returns:
            Dict[str, Any]: Result containing path, cost, and algorithm information
        """
        # Get available algorithms
        available_algorithms = ShortestPathService.get_available_algorithms()
        algorithm = request.algorithm or "dijkstra"
        
        # Check if requested algorithm is available
        if algorithm not in available_algorithms:
            return {
                "success": False,
                "error": f"Algorithm '{algorithm}' is not available",
                "path": [],
                "cost": "Algorithm unavailable"
            }
        
        # Build graph
        graph = ShortestPathService.build_graph(request.nodes, request.edges)
        
        # Get all node IDs
        node_ids = [node.id for node in request.nodes]
        
        try:
            # Get algorithm implementation
            algorithm_impl = get_algorithm(algorithm)
            
            # Call appropriate implementation based on algorithm type
            if algorithm == "dijkstra":
                distances, previous, steps = algorithm_impl(
                    graph, 
                    request.start, 
                    request.end, 
                    node_ids
                )
                has_negative_cycle = False
            elif algorithm == "bellman_ford":
                # TODO: Update Bellman-Ford implementation to include step-by-step visualization
                distances, previous, has_negative_cycle = algorithm_impl(
                    graph, 
                    request.start, 
                    request.end, 
                    node_ids
                )
                steps = []  # Empty list until step visualization is implemented
            else:
                # Other algorithms, maintain same interface as Dijkstra for now
                distances, previous = algorithm_impl(
                    graph, 
                    request.start, 
                    request.end, 
                    node_ids
                )
                has_negative_cycle = False
                steps = []  # Placeholder for now
            
            # Check for negative weight cycles
            if has_negative_cycle:
                return {
                    "success": False,
                    "error": "Graph contains negative weight cycle, cannot determine shortest path",
                    "path": [],
                    "cost": "Contains negative cycle"
                }
            
            # Reconstruct path
            path = reconstruct_path(previous, request.start, request.end)
            
            # Create result
            if not path:
                result = {
                    "success": True,
                    "path": [],
                    "cost": "Unreachable",
                    "algorithm": algorithm,
                    "steps": steps
                }
            else:
                result = {
                    "success": True,
                    "path": path,
                    "cost": distances[request.end],
                    "algorithm": algorithm,
                    "steps": steps
                }
                
            return result
            
        except Exception as e:
            # Handle exceptions that may occur during algorithm execution
            return {
                "success": False,
                "error": f"Algorithm execution error: {str(e)}",
                "path": [],
                "cost": "Execution error"
            } 
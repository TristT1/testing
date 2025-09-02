"""
Shortest Path Service
Handles the business logic for shortest path algorithms.
This service acts as a bridge between the frontend requests and algorithm implementations.
"""

from typing import Dict, List, Any, Tuple, Optional, Union
from .shortest_path import ShortestPathRequest, Node, Edge, PathResult, GraphData
from .algorithms import execute_dijkstra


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
            Dict[str, Dict[str, Any]]: Mapping of algorithm IDs to their details
        """
        return {
            "dijkstra": {
                "name": "Dijkstra's Algorithm",
                "description": "Finds shortest path in weighted graphs with non-negative weights",
                "complexity": "O((V + E) log V)",
                "suitable_for": ["Positive weights", "Single source", "Optimal path"]
            }
        }
    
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
        
        # Validate input parameters
        validation_result = ShortestPathService.validate_request(request)
        if not validation_result["is_valid"]:
            return {
                "success": False,
                "error": validation_result["error"],
                "path": [],
                "cost": "Invalid input"
            }
        
        try:
            # Convert nodes and edges to dictionaries for algorithm
            nodes_dict = [node.dict() for node in request.nodes]
            edges_dict = [edge.dict() for edge in request.edges]
            
            # Execute algorithm based on selection
            if algorithm == "dijkstra":
                result = execute_dijkstra(nodes_dict, edges_dict, request.start, request.end)
            else:
                return {
                    "success": False,
                    "error": f"Algorithm '{algorithm}' not implemented",
                    "path": [],
                    "cost": "Not implemented"
                }
            
            return result
            
        except Exception as e:
            return {
                "success": False,
                "error": f"Algorithm execution failed: {str(e)}",
                "path": [],
                "cost": "Execution error"
            }
    
    @staticmethod
    def validate_request(request: ShortestPathRequest) -> Dict[str, Any]:
        """
        Validate the shortest path request.
        
        Args:
            request: Shortest path request to validate
            
        Returns:
            Dict[str, Any]: Validation result with success status and error message
        """
        # Check if nodes exist
        if not request.nodes:
            return {"is_valid": False, "error": "No nodes provided"}
        
        if not request.edges:
            return {"is_valid": False, "error": "No edges provided"}
        
        # Check if start and end nodes are specified
        if request.start is None or request.end is None:
            return {"is_valid": False, "error": "Start and end nodes must be specified"}
        
        # Check if start and end nodes are different
        if request.start == request.end:
            return {"is_valid": False, "error": "Start and end nodes must be different"}
        
        # Check if start and end nodes exist in the graph
        node_ids = [node.id for node in request.nodes]
        if request.start not in node_ids:
            return {"is_valid": False, "error": f"Start node {request.start} not found in graph"}
        
        if request.end not in node_ids:
            return {"is_valid": False, "error": f"End node {request.end} not found in graph"}
        
        # Check for negative edge weights (not supported by Dijkstra)
        for edge in request.edges:
            if edge.length < 0:
                return {"is_valid": False, "error": "Negative edge weights are not supported"}
        
        return {"is_valid": True, "error": None}
    
    @staticmethod
    def get_sample_graphs() -> Dict[str, GraphData]:
        """
        Get sample graph data for testing and demonstration.
        
        Returns:
            Dict[str, GraphData]: Dictionary of sample graphs
        """
        return {
            "simple": GraphData(
                name="Simple 4-Node Graph",
                description="Basic example for testing shortest path algorithms",
                nodes=[
                    Node(id=1, label="A", x=100, y=100),
                    Node(id=2, label="B", x=300, y=100),
                    Node(id=3, label="C", x=100, y=300),
                    Node(id=4, label="D", x=300, y=300)
                ],
                edges=[
                    Edge(from_=1, to=2, length=4, label="A-B"),
                    Edge(from_=1, to=3, length=2, label="A-C"),
                    Edge(from_=2, to=4, length=3, label="B-D"),
                    Edge(from_=3, to=4, length=5, label="C-D"),
                    Edge(from_=2, to=3, length=1, label="B-C")
                ]
            ),
            "complex": GraphData(
                name="Complex 6-Node Graph",
                description="More challenging example with multiple paths",
                nodes=[
                    Node(id=1, label="A", x=80, y=80),
                    Node(id=2, label="B", x=250, y=80),
                    Node(id=3, label="C", x=420, y=80),
                    Node(id=4, label="D", x=80, y=250),
                    Node(id=5, label="E", x=250, y=250),
                    Node(id=6, label="F", x=420, y=250)
                ],
                edges=[
                    Edge(from_=1, to=2, length=7, label="A-B"),
                    Edge(from_=1, to=4, length=9, label="A-D"),
                    Edge(from_=2, to=3, length=10, label="B-C"),
                    Edge(from_=2, to=5, length=15, label="B-E"),
                    Edge(from_=3, to=6, length=11, label="C-F"),
                    Edge(from_=4, to=5, length=10, label="D-E"),
                    Edge(from_=5, to=6, length=2, label="E-F"),
                    Edge(from_=1, to=5, length=14, label="A-E"),
                    Edge(from_=2, to=4, length=15, label="B-D")
                ]
            )
        }

